// Local coaching hints only. Never turn an estimate into a scored violation.
type Point = { x: number; y: number };
type Shape = { categoryName: string; score: number };
type Box = { class: string; score: number; bbox: number[] };
export type Gaze = "forward" | "down" | "away" | "unknown";

export function gazeFromEyes(points: Point[], shapes: Shape[]): Gaze {
  const left = points[33], right = points[263], nose = points[1];
  if (!left || !right || !nose) return "unknown";
  const span = right.x - left.x;
  if (span < 0.12 || Math.abs(left.y - right.y) > span * 0.4) return "unknown";
  const scores = new Map(shapes.map(s => [s.categoryName, s.score]));
  const read = (key: string) => scores.get("eye" + key) ?? NaN;
  const blink = Math.max(read("BlinkLeft"), read("BlinkRight"));
  const down = Math.min(read("LookDownLeft"), read("LookDownRight"));
  const side = Math.max(
    Math.min(read("LookOutLeft"), read("LookInRight")),
    Math.min(read("LookInLeft"), read("LookOutRight"))
  );
  const up = Math.min(read("LookUpLeft"), read("LookUpRight"));
  const yaw = Math.abs((nose.x - left.x) / span - 0.5);
  if (![blink, down, side, up, yaw].every(Number.isFinite) || blink > 0.45) return "unknown";
  if (yaw > 0.27 || side > 0.55 || up > 0.55) return "away";
  if (down > 0.55) return "down";
  return yaw < 0.18 && Math.max(side, down, up) < 0.32 ? "forward" : "unknown";
}

export function attentionTracker() {
  let last = -Infinity, previous: Gaze = "unknown", streak = 0, phones = 0, edge = 0, aligned = 0;
  return (now: number, gaze: Gaze, boxes: Box[] | null, height: number, eyeY?: number) => {
    if (now - last > 4500 || now <= last) streak = phones = edge = aligned = 0;
    last = now;
    streak = previous === gaze ? streak + 1 : 1;
    previous = gaze;
    const devices = boxes?.filter(b => b.class === "cell phone" && b.score >= 0.50) ?? [];
    phones = devices.length ? phones + 1 : 0;
    edge = boxes?.some(b => b.class === "possible phone") ? edge + 1 : 0;
    const below = eyeY !== undefined && height > 0 &&
      devices.some(({bbox: [, y, , h]}) => (y + h / 2) / height > eyeY + 0.08);
    aligned = below && gaze === "down" ? aligned + 1 : 0;
    if (aligned >= 3) return "Possibly looking at phone";
    const label = gaze === "unknown" ? "Gaze unclear" : streak < 3 ? "Checking gaze" :
      gaze === "forward" ? "Likely facing screen" : gaze === "down" ? "Looking down" : "Looking away";
    return label + (phones >= 2 ? " · Phone visible" : edge >= 2 ? " · Possible phone at frame edge" : boxes === null ? " · Phone check unavailable" : "");
  };
}
