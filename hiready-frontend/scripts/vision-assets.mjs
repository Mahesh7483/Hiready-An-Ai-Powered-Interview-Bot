// Keep the detector on the app's origin. An offline build still has the remote fallback.
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
const url = "https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite";
const dest = "public/vision/efficientdet-lite0-4b591000.tflite";
const valid = data => createHash("sha256").update(data).digest("hex") === "4b59100025bea1235a84c1038879a6cccc9f6c49f5e41144e91e74d99e780993";
const cached = await readFile(dest).catch(() => null);
if (cached && !valid(cached)) throw new Error("Invalid cached detector");
if (!cached) {
  const response = await fetch(url, { signal: AbortSignal.timeout(45000) }).catch(() => null);
  if (response?.ok) {
    const model = Buffer.from(await response.arrayBuffer());
    if (!valid(model)) throw new Error("Unexpected detector contents");
    await mkdir("public/vision", { recursive: true });
    await writeFile(dest, model);
    console.log("Verified and bundled EfficientDet Lite0");
  } else {
    console.warn("Detector download failed. Client will use remote fallback.");
  }
}
