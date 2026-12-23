// Mirror the server guard for immediate feedback before requesting analysis.
const marker = /^\s*[[(<]?\s*(?:silence|silent|inaudible|no speech(?: detected)?|no response|no answer|music|noise|background noise|unintelligible)\s*[\])>]?\s*[.!?]*\s*$/i;
export function hasAnswer(log: unknown, totals?: { words?: number; speakingSec?: number }) {
  return (totals?.words === undefined || totals.words > 0) &&
    (totals?.speakingSec === undefined || totals.speakingSec > 0) &&
    Array.isArray(log) && log.some(turn => turn?.role === "user" &&
      typeof turn.text === "string" && /[\p{L}\p{N}]/u.test(turn.text) && !marker.test(turn.text));
}
