import type { Detection, ObjectDetector } from "@mediapipe/tasks-vision";
import { loadPeople } from "./detectionModels";

type Box = { class: string; score: number; bbox: number[] };
type Detector = { detect: (video: HTMLVideoElement) => Promise<Box[]>; close: () => void };
const remote = "https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite";

function boxes(detections: Detection[]): Box[] {
  const results: Box[] = [];
  for (const { boundingBox: b, categories: [c] } of detections) {
    if (!b || !c) continue;
    results.push({ class: c.categoryName, score: c.score, bbox: [b.originX, b.originY, b.width, b.height] });
  }
  return results;
}

// Give objects cut off at the lower edge some neutral space. Never use this
// crop for counting people, logging violations or inferring phone use.
export function scan(detector: ObjectDetector, frame: HTMLCanvasElement, crop: HTMLCanvasElement) {
  const results = boxes(detector.detect(frame).detections)
    .filter(b => b.class === "person" ? b.score >= 0.70 : b.class === "cell phone" && b.score >= 0.50);
  if (results.some(b => b.class === "cell phone")) return results;
  const w = Math.round(frame.width * 2 / 3), h = Math.round(frame.height * 2 / 3);
  crop.width = w;
  crop.height = Math.round(h * 1.65);
  const ctx = crop.getContext("2d");
  if (!ctx) return results;
  ctx.fillStyle = "#999";
  ctx.fillRect(0, 0, w, crop.height);
  ctx.drawImage(frame, Math.floor((frame.width - w) / 2), frame.height - h, w, h, 0, 0, w, h);
  const partial = boxes(detector.detect(crop).detections).find(b => {
    const [, y, , height] = b.bbox;
    return b.class === "cell phone" && b.score >= 0.40 && y < h * .94 && y + height >= h * .89;
  });
  if (partial) results.push({ ...partial, class: "possible phone" });
  return results;
}

async function efficientDetector(): Promise<Detector> {
  const { ObjectDetector, FilesetResolver } = await import("@mediapipe/tasks-vision");
  const files = await FilesetResolver.forVisionTasks(import.meta.env.DEV
    ? "/node_modules/@mediapipe/tasks-vision/wasm" : "/vision/0.10.14");
  const model = await ObjectDetector.createFromOptions(files, {
    baseOptions: { modelAssetPath: import.meta.env.DEV ? remote : "/vision/efficientdet-lite0-4b591000.tflite", delegate: "CPU" },
    runningMode: "IMAGE", categoryAllowlist: ["person", "cell phone"], scoreThreshold: .38, maxResults: 12,
  });
  const frame = document.createElement("canvas"), crop = document.createElement("canvas");
  const ctx = frame.getContext("2d");
  if (!ctx) { model.close(); throw new Error("Camera canvas unavailable"); }
  return {
    close: () => model.close(),
    async detect(video) {
      frame.width = video.videoWidth;
      frame.height = video.videoHeight;
      ctx.drawImage(video, 0, 0);
      return scan(model, frame, crop);
    },
  };
}

// Switch engines after a failed load, stalled download or repeated frame errors.
// Do not reset the camera or the independent face/gaze models.
export function objectMonitor() {
  let active: Detector | undefined;
  let closed = false, failed = false, generation = 0, errors = 0;
  let timeout: ReturnType<typeof setTimeout>;
  async function start(fallback: boolean) {
    const id = ++generation;
    const fail = () => {
      if (closed || id !== generation) return;
      clearTimeout(timeout);
      generation++;
      active?.close();
      active = undefined;
      if (fallback) failed = true;
      else void start(true);
    };
    timeout = setTimeout(fail, 20000);
    try {
      const engine: Detector = fallback
        ? await loadPeople().then(model => ({ detect: (v: HTMLVideoElement) => model.detect(v), close() { model.dispose?.(); } }))
        : await efficientDetector();
      if (closed || id !== generation) { engine.close(); return; }
      clearTimeout(timeout);
      errors = 0;
      active = {
        close: () => engine.close(),
        async detect(video) {
          try { const found = await engine.detect(video); errors = 0; return found; }
          catch (error) { if (++errors >= 2) fail(); throw error; }
        },
      };
    } catch { fail(); }
  }
  void start(false);
  return {
    get ready() { return !!active; },
    get failed() { return failed; },
    async detect(video: HTMLVideoElement) {
      return active ? active.detect(video).catch(() => null) : null;
    },
    close() { closed = true; clearTimeout(timeout); active?.close(); active = undefined; },
  };
}
