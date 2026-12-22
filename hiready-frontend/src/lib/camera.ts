// Both monitoring paths use muted inline video. Permission prompts are left to the browser.
export async function openCamera() {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new DOMException("Camera unavailable", "NotSupportedError");
  }
  try {
    return await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 320 }, height: { ideal: 240 }, facingMode: { ideal: "user" } },
      audio: false,
    });
  } catch (error) {
    if ((error as Error)?.name !== "OverconstrainedError") throw error;
    return navigator.mediaDevices.getUserMedia({ video: true, audio: false });
  }
}

export function cameraMessage(error: unknown) {
  switch ((error as Error)?.name) {
    case "NotAllowedError": return "Allow camera access in your browser settings.";
    case "NotFoundError": return "No camera found. Connect a webcam.";
    case "NotReadableError": return "Camera unavailable. Close other camera apps.";
    case "NotSupportedError": return "Use HTTPS and a browser with camera support.";
    case "SecurityError": return "Camera use is blocked by browser policy.";
    case "AbortError": return "Camera disconnected. Check your device.";
    default: return "Camera could not start. Check your device.";
  }
}

export function playCamera(video: HTMLVideoElement, stream: MediaStream) {
  video.muted = true;
  video.playsInline = true;
  video.srcObject = stream;
  return video.play();
}
