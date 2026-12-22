import * as tf from "@tensorflow/tfjs";
import * as blazeface from "@tensorflow-models/blazeface";
import * as cocoSsd from "@tensorflow-models/coco-ssd";

async function initializeBackend() {
  let accelerated = false;
  try {
    accelerated = await tf.setBackend("webgl");
    if (accelerated) await tf.ready();
  } catch {
    accelerated = false;
  }
  if (!accelerated) {
    if (!(await tf.setBackend("cpu"))) throw new Error("No TensorFlow backend available");
    await tf.ready();
  }
}

let backend: Promise<void> | undefined;
function ensureBackend() {
  backend ??= initializeBackend().catch(error => {
    backend = undefined;
    throw error;
  });
  return backend;
}
function cached<T>(load: () => Promise<T>) {
  let pending: Promise<T> | undefined;
  return () => {
    pending ??= ensureBackend().then(load).catch(error => {
      pending = undefined;
      throw error;
    });
    return pending;
  };
}

// A failed model download must not poison subsequent sessions or block the other detector.
export const loadFace = cached(() => blazeface.load());
export async function loadPeople() {
  await ensureBackend();
  return cocoSsd.load({ base: "lite_mobilenet_v2" });
}
