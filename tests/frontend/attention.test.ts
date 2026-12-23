import { expect, test } from "vitest";
import { attentionTracker, gazeFromEyes } from "@/lib/attention";

const points = Array.from({length: 478}, () => ({x: .5, y: .4}));
points[33].x = .35;
points[263].x = .65;
const eyes = (down = 0, blink = 0, side = 0) =>
  ["Left","Right"].flatMap(s => Object.entries({
    LookDown: down, Blink: blink, LookUp: 0, LookOut: s === "Left" ? side : 0,
    LookIn: s === "Right" ? side : 0,
  }).map(([key,score]) => ({categoryName:"eye"+key+s,score})));
const phone = {class:"cell phone",score:.85,bbox:[85,150,30,60]};
const times = [1500,3000,4500];

test("both eyes give directional hints and closed eyes are unknown", () => {
  expect(gazeFromEyes(points, eyes())).toBe("forward");
  expect(gazeFromEyes(points, eyes(.7))).toBe("down");
  expect(gazeFromEyes(points, eyes(0,0,.7))).toBe("away");
  expect(gazeFromEyes(points, eyes(.9,.8))).toBe("unknown");
  expect(gazeFromEyes(points, [])).toBe("unknown");
  expect(gazeFromEyes([], eyes())).toBe("unknown");
});
test("only sustained downward gaze with a visible phone below the eyes suggests phone viewing", () => {
  const sample = attentionTracker();
  const results = times.map(t => sample(t,"down",[phone],240,.4));
  expect(results.slice(0,2)).toEqual(["Checking gaze","Checking gaze · Phone visible"]);
  expect(results[2]).toBe("Possibly looking at phone");
  expect(sample(6000,"down",[],240,.4)).toBe("Looking down");
});
test("a keyboard glance, weak prediction and high phone are distinct from phone viewing", () => {
  for (const boxes of [[],[{...phone, score:.4}],[{...phone, bbox:[5,0,20,30]}]]) {
    const sample = attentionTracker();
    const labels = times.map(t => sample(t,"down",boxes,240,.4));
    expect(labels[2]).toMatch(/^Looking down/);
  }
});
test("phone visibility is independent of gaze, and stale evidence expires", () => {
  const sample = attentionTracker();
  expect(times.map(t=>sample(t,"forward",[phone],240,.4))[2]).toBe("Likely facing screen · Phone visible");
  expect(sample(12000,"down",[phone],240,.4)).toBe("Checking gaze");
  expect(sample(13500,"unknown",null,240)).toBe("Gaze unclear · Phone check unavailable");
});

test("cropped device hints cannot establish phone use, even with downward gaze", () => {
  const sample = attentionTracker();
  const edge = [{...phone, class:"possible phone"}];
  expect(times.map(t=>sample(t,"down",edge,240,.4))[2]).toBe("Looking down · Possible phone at frame edge");
  expect(sample(6000,"down",[],240,.4)).toBe("Looking down");
});
