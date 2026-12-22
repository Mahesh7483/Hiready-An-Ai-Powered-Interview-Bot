import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import Monitor from "@/components/proctoring/CandidateWebcamMonitor";
import { openCamera } from "@/lib/camera";

const mock = vi.hoisted(() => ({
  camera: vi.fn(), face: vi.fn(), detect: vi.fn(), log: vi.fn(),
  backend: vi.fn(), faceLoad: vi.fn(), peopleLoad: vi.fn(),
}));
vi.mock("@mediapipe/tasks-vision", () => ({ FilesetResolver: { forVisionTasks: async () => { throw new Error("offline"); } } }));
vi.mock("@tensorflow/tfjs", () => ({ setBackend: mock.backend, ready: async () => {} }));
vi.mock("@tensorflow-models/blazeface", () => ({ load: mock.faceLoad }));
vi.mock("@tensorflow-models/coco-ssd", () => ({ load: mock.peopleLoad }));
vi.mock("@/lib/proctorLogger", () => ({ sendProctorLog: mock.log }));
vi.mock("@/lib/webcamSnap", () => ({ captureWebcamSnapshot: () => null, registerWebcamStream: vi.fn() }));

let track: EventTarget & {stop: ReturnType<typeof vi.fn>; readyState: string; muted: boolean};
beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  track = Object.assign(new EventTarget(), {stop: vi.fn(), readyState: "live", muted: false});
  Object.defineProperty(navigator,"mediaDevices",{configurable:true,value:{getUserMedia:mock.camera}});
  mock.camera.mockResolvedValue({getTracks:()=>[track],getVideoTracks:()=>[track]});
  mock.backend.mockImplementation(async name => name === "cpu");
  mock.faceLoad.mockResolvedValue({estimateFaces: mock.face});
  mock.peopleLoad.mockResolvedValue({detect:mock.detect});
  mock.face.mockResolvedValue([{}]);
  mock.detect.mockResolvedValue([]);
  vi.spyOn(HTMLMediaElement.prototype,"play").mockResolvedValue();
  vi.spyOn(HTMLMediaElement.prototype,"paused","get").mockReturnValue(false);
  vi.spyOn(HTMLMediaElement.prototype,"readyState","get").mockReturnValue(2);
  vi.spyOn(HTMLVideoElement.prototype,"videoWidth","get").mockReturnValue(320);
  vi.spyOn(HTMLVideoElement.prototype,"videoHeight","get").mockReturnValue(240);
});
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.useRealTimers();});
const tick = () => act(async()=>{ await vi.advanceTimersByTimeAsync(1600); });
const show = () => render(<Monitor sessionId="sample" candidateName="Student" />);

test("CPU fallback and failed face download never produce absence evidence", async()=>{
  mock.faceLoad.mockRejectedValueOnce(new Error("offline"));
  show(); await tick();
  expect(mock.backend.mock.calls.map(x=>x[0])).toEqual(["webgl","cpu"]);
  expect(mock.detect).toHaveBeenCalled();
  expect(screen.getByText(/Face detection unavailable/)).toBeTruthy();
  expect(mock.log).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText("Retry")); await tick();
  expect(screen.getByText("Face detected")).toBeTruthy();
});
test("device absence is not permission denial, retry reattaches and ends cleanly",async()=>{
  mock.camera.mockRejectedValueOnce(new DOMException("none","NotFoundError"));
  show();await tick();
  expect(screen.getByText(/No camera/)).toBeTruthy();
  expect(mock.log).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText("Retry"));await tick();
  expect(screen.getByText("Face detected")).toBeTruthy();
  act(()=>{track.dispatchEvent(new Event("ended"));});
  expect(screen.getByText(/disconnected/)).toBeTruthy();
  expect(track.stop).toHaveBeenCalled();
});
test("denied permission stays distinct",async()=>{
  mock.camera.mockRejectedValueOnce(new DOMException("denied","NotAllowedError"));
  show();await tick();
  expect(screen.getByText(/Allow camera/)).toBeTruthy();
  expect(mock.log).toHaveBeenCalledWith(expect.objectContaining({event:"camera_permission_denied"}));
});
test("muted tracks never generate absence events",async()=>{
  track.muted=true;show();await tick();
  expect(mock.face).not.toHaveBeenCalled();
  expect(mock.log).not.toHaveBeenCalled();
});
test("real empty detection and multiple faces or people retain original event types",async()=>{
  mock.face.mockResolvedValueOnce([]).mockResolvedValue([{},{}]);
  mock.detect.mockResolvedValue([{class:"person"},{class:"person"}]);
  show();await tick();await tick();
  expect(mock.log.mock.calls.map(([e])=>e.event)).toEqual(["no_face_detected","multiple_people_detected","multiple_faces_detected"]);
});
test("late permission resolution releases the stream after unmount",async()=>{
  const ui=show();ui.unmount();await tick();
  expect(track.stop).toHaveBeenCalled();
});
test("unusable camera constraints fall back to video only",async()=>{
  mock.camera.mockRejectedValueOnce(new DOMException("constraints","OverconstrainedError"));
  await openCamera();
  expect(mock.camera).toHaveBeenLastCalledWith({video:true,audio:false});
});
test("a failed frame does not count as a missing face",async()=>{
  mock.face.mockRejectedValueOnce(new Error("frame"));
  show();await tick();
  expect(mock.log).not.toHaveBeenCalled();
  await tick();expect(screen.getByText("Face detected")).toBeTruthy();
});

test("a sustained visible phone is a hint, never a violation", async () => {
  let frame = 0;
  vi.spyOn(HTMLMediaElement.prototype, "currentTime", "get").mockImplementation(() => ++frame);
  mock.detect.mockResolvedValue([{class:"cell phone",score:.92,bbox:[85,150,30,60]}]);
  show();
  await tick();
  expect(screen.queryByText(/Phone visible/)).toBeNull();
  await tick();
  await tick();
  expect(screen.getByText(/Phone visible/)).toBeTruthy();
  expect(mock.log).not.toHaveBeenCalled();
  track.muted = true;
  await tick();
  expect(screen.queryByText(/Phone visible/)).toBeNull();
});
