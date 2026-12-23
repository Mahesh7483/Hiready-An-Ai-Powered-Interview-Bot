import { eyeMonitor } from "@/lib/eyeMonitor";
import { useEffect, useRef, useState, useCallback } from "react";
import { openCamera, playCamera, cameraMessage } from "@/lib/camera";
import { objectMonitor } from "@/lib/objectMonitor";
import { loadFace } from "@/lib/detectionModels";
import { sendProctorLog, type ProctorEvent } from "@/lib/proctorLogger";
import { registerWebcamStream, captureWebcamSnapshot } from "@/lib/webcamSnap";

const DETECTION_INTERVAL_MS = 1500;
/** Same violation type is persisted at most once per window (prevents DB spam every 1.5s) */
const LOG_DEDUPE_MS = 10000;

export type WarningType =
  | "no_face_detected"
  | "multiple_faces_detected"
  | "multiple_people_detected"
  | "camera_permission_denied";

export const WARNING_MESSAGES: Record<WarningType, string> = {
  no_face_detected: "Face not detected. Please stay in front of the camera.",
  multiple_faces_detected: "Multiple people detected in frame.",
  multiple_people_detected: "Another person detected in the frame.",
  camera_permission_denied: "Camera access is required for the interview.",
};

export interface ProctoringState {
  status: string;
  attention: string;
  warnings: WarningType[];
  logs: ProctorEvent[];
  cameraDenied: boolean;
  retry: () => void;
  modelsLoading: boolean;
  modelError: string | null;
  videoRef: React.RefObject<HTMLVideoElement>;
}

export function useProctoringDetection(sessionId: string, mode: "full" | "coding" | "assessment" = "full"): ProctoringState {
  const [attention, setAttention] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null!);
  const [status, setStatus] = useState("Initializing camera...");
  const [warnings, setWarnings] = useState<WarningType[]>([]);
  const [logs, setLogs] = useState<ProctorEvent[]>([]);
  const [cameraDenied, setCameraDenied] = useState(false);
  const [modelsLoading, setModelsLoading] = useState(true);
  const [modelError, setModelError] = useState<string | null>(null);

  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => {
    setAttention("");
    setCameraDenied(false);
    setWarnings([]);
    setModelError(null);
    setModelsLoading(true);
    setAttempt(n => n + 1);
  }, []);
  const lastLoggedRef = useRef<Record<string, number>>({});

  // --------------- helpers ---------------

  const logEvent = useCallback(
    (event: WarningType) => {
      if (mode !== "full") return;
      const now = Date.now();
      if (now - (lastLoggedRef.current[event] ?? 0) < LOG_DEDUPE_MS) return;
      lastLoggedRef.current[event] = now;
      const entry: ProctorEvent = {
        event,
        timestamp: new Date().toISOString(),
        sessionId,
        // Evidence snapshot at the moment of the violation (admin evidence gallery)
        snapshot: captureWebcamSnapshot() ?? undefined,
      };
      setLogs((prev) => [...prev, entry]);
      sendProctorLog(entry);
    },
    [sessionId, mode]
  );

  useEffect(() => {
    const video = videoRef.current;
    let eyes: ReturnType<typeof eyeMonitor> | undefined;
    let stopped = false;
    let stream: MediaStream | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let watchdog: ReturnType<typeof setTimeout> | undefined;
    let face: Awaited<ReturnType<typeof loadFace>> | undefined;
    let people: ReturnType<typeof objectMonitor> | undefined;
    let faceFailed = false;
    function attentionLabel(label: string) {
      return people?.failed ? label : label.replace("Phone check unavailable", "Loading phone check");
    }

    function stop() {
      if (stopped) return;
      stopped = true;
      eyes?.close();
      people?.close();
      clearTimeout(timer);
      clearTimeout(watchdog);
      if (stream) {
        stream.getTracks().forEach(track => {
          track.removeEventListener("ended", disconnected);
          track.stop();
        });
        if (video?.srcObject === stream) video.srcObject = null;
        if (mode !== "coding") registerWebcamStream(null, null);
      }
    }

    function fail(error: unknown, permission = false) {
      if (stopped) return;
      stop();
      setModelsLoading(false);
      setCameraDenied(true);
      setStatus(cameraMessage(error));
      setWarnings(permission ? ["camera_permission_denied"] : []);
      if (permission) logEvent("camera_permission_denied");
    }

    function disconnected() {
      fail(new DOMException("Disconnected", "AbortError"));
    }

    async function detect() {
      if (stopped) return;
      const track = stream?.getVideoTracks()[0];
      if (!track || track.readyState === "ended") return disconnected();
      if (!video || track.muted || video.paused || video.readyState < 2 || !video.videoWidth || !video.videoHeight) {
        setAttention(eyes?.reset() ?? "");
        setWarnings([]);
        setModelError("Waiting for camera frames.");
      } else if (mode !== "full") {
        const objects = await people?.detect(video) ?? null;
        if (stopped) return;
        setAttention(attentionLabel((track.muted ? eyes?.reset() : eyes?.sample(video, objects)) ?? ""));
        setModelError(people?.failed ? "Phone check unavailable." : null);
      } else if (face || people?.ready) {
        // Run sequentially because COCO temporarily changes TensorFlow backends.
        const faces = face ? await face.estimateFaces(video, false).catch(() => null) : null;
        if (stopped) return;
        const persons = await people?.detect(video) ?? null;
        if (stopped) return;
        if (!track.muted && track.readyState === "live" && video.readyState >= 2 && !video.paused) {
          setAttention(attentionLabel(eyes?.sample(video, persons, faces?.length === 1) ?? ""));
          const next: WarningType[] = [];
          if (faces?.length === 0) next.push("no_face_detected");
          if (faces && faces.length > 1) next.push("multiple_faces_detected");
          if (persons && persons.filter(p => p.class === "person").length > 1) next.push("multiple_people_detected");
          next.forEach(logEvent);
          setWarnings(next);
          setModelsLoading(false);
          const message = next.map(w => WARNING_MESSAGES[w]).join(" | ");
          setStatus(message || (faces ? "Face detected" : "Waiting for face detection."));
          const problems = [];
          if (faces === null && (face || faceFailed)) problems.push("Face detection unavailable.");
          if (persons === null && people?.failed) problems.push("Phone and person detector unavailable.");
          setModelError(problems.length ? [message, ...problems].filter(Boolean).join(" ") : null);
        }
      } else if (faceFailed && people?.failed) {
        setModelsLoading(false);
        setModelError("Detection models unavailable.");
      }
      if (!stopped) timer = setTimeout(detect, DETECTION_INTERVAL_MS);
    }

    async function start() {
      setStatus("Initializing camera...");
      let acquired: MediaStream;
      try {
        acquired = await openCamera();
      } catch (error) {
        fail(error, (error as Error)?.name === "NotAllowedError");
        return;
      }
      if (stopped) {
        acquired.getTracks().forEach(track => track.stop());
        return;
      }
      stream = acquired;
      const track = stream.getVideoTracks()[0];
      if (!video || !track) return disconnected();
      track.addEventListener("ended", disconnected);
      watchdog = setTimeout(disconnected, 15000);
      try {
        await playCamera(video, stream);
      } catch {
        fail(new Error("Playback failed"));
        return;
      }
      if (stopped) return;
      clearTimeout(watchdog);
      if (mode === "full") registerWebcamStream(stream, video);
      if (mode === "assessment") registerWebcamStream(stream);
      eyes = eyeMonitor();
      setStatus("Loading detection models...");
      if (mode === "full") void loadFace().then(model => { face = model; }, () => { faceFailed = true; });
      people = objectMonitor();
      watchdog = setTimeout(() => {
        if (!face) faceFailed = true;
      }, 20000);
      void detect();
    }
    void start();
    return stop;
  }, [attempt, logEvent, mode]);

  return { attention, status, warnings, logs, cameraDenied, modelsLoading, modelError, videoRef, retry };
}
