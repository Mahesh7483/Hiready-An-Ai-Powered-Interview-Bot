import type { FaceLandmarker } from "@mediapipe/tasks-vision";
import { attentionTracker, gazeFromEyes, type Gaze } from "./attention";

type Objects = Parameters<ReturnType<typeof attentionTracker>>[2];

// One landmarker per live session. The existing COCO pass supplies phone boxes.
export function eyeMonitor() {
  let model: FaceLandmarker | undefined;
  let closed = false;
  let unavailable = false;
  let track = attentionTracker();
  let lastFrame = -1;
  const timer = setTimeout(() => { unavailable = true; }, 20000);
  void import("@mediapipe/tasks-vision").then(async ({ FilesetResolver, FaceLandmarker }) => {
    if (closed) return;
    const files = await FilesetResolver.forVisionTasks(
      import.meta.env.DEV ? "/node_modules/@mediapipe/tasks-vision/wasm" : "/vision/0.10.14"
    );
    if (closed) return;
    const detector = await FaceLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task" },
      runningMode: "VIDEO", numFaces: 2, outputFaceBlendshapes: true,
      minFaceDetectionConfidence: 0.65, minFacePresenceConfidence: 0.65,
    });
    clearTimeout(timer);
    if (closed) detector.close();
    else model = detector;
  }).catch(() => { unavailable = true; clearTimeout(timer); });

  function reset() {
    track = attentionTracker();
    return "Waiting for camera frames";
  }

  function sample(video: HTMLVideoElement, objects: Objects, single = true) {
    if (closed || document.hidden || video.paused || video.readyState < 2 ||
        !video.videoWidth || !video.videoHeight || video.currentTime === lastFrame) return reset();
    lastFrame = video.currentTime;
    const now = performance.now();
    let gaze: Gaze = "unknown";
    let eyeY: number | undefined;
    let error = false;
    if (model && single) {
      try {
        const result = model.detectForVideo(video, now);
        if (result.faceLandmarks.length === 1) {
          const points = result.faceLandmarks[0];
          gaze = gazeFromEyes(points, result.faceBlendshapes[0]?.categories ?? []);
          eyeY = points[33]?.y;
        }
      } catch { error = true; }
    }
    const label = track(now, gaze, objects, video.videoHeight, eyeY);
    if (!model || error) {
      return label.replace("Gaze unclear", unavailable || error ? "Gaze unavailable" : "Loading gaze check");
    }
    return label;
  }
  return { sample, reset, close() { closed = true; clearTimeout(timer); model?.close(); } };
}
