import { afterEach, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import InterviewReport from "@/pages/InterviewReport";
import { apiFetch } from "@/lib/api";

vi.mock("@/components/DashboardLayout", () => ({ default: ({ children }: {children: React.ReactNode}) => children }));
vi.mock("@/lib/api", () => ({ apiFetch: vi.fn() }));
afterEach(() => { cleanup(); sessionStorage.clear(); vi.clearAllMocks(); });

async function visit(text: string, seconds = 2, terminated = false) {
  const log = [{ role: "interviewer", text: "Please describe a feature you built." }];
  if (text) log.push({ role: "user", text });
  sessionStorage.setItem("interviewConversation", JSON.stringify(log));
  sessionStorage.setItem("interviewMetrics", JSON.stringify({ totals: { words: 5, speakingSec: seconds } }));
  sessionStorage.setItem("interviewIntegrity", JSON.stringify({ terminated }));
  sessionStorage.setItem("interviewSessionId", "a".repeat(24));
  render(<MemoryRouter><InterviewReport /></MemoryRouter>);
  expect(await screen.findByText("Interview incomplete")).toBeTruthy();
  expect(screen.queryByText("Overall Performance")).toBeNull();
}

test.each(["", "[silence]", " ... ", "No speech detected."])("skip analysis for %j", async text => {
  await visit(text);
  expect(apiFetch).not.toHaveBeenCalled();
});
test("zero speaking time vetoes a transcript", async () => {
  await visit("Sample transcript", 0);
  expect(apiFetch).not.toHaveBeenCalled();
});
test("terminated interviews are unscored", async () => {
  await visit("Some text", 2, true);
  expect(apiFetch).not.toHaveBeenCalled();
});
test("the server can reject a locally eligible session", async () => {
  vi.mocked(apiFetch).mockResolvedValueOnce(new Response(null, {status: 422}));
  await visit("I added tests for errors");
  expect(apiFetch).toHaveBeenCalledWith("/ai/interview-analyze", expect.objectContaining({
    body: JSON.stringify({sessionId: "a".repeat(24)}),
  }));
});
