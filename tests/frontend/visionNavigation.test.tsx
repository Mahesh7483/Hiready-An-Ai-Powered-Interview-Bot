import { expect, test, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import Interview from "@/pages/Interview";
import VoiceInterview from "@/pages/VoiceInterview";
import CodingInterview from "@/pages/CodingInterview";

vi.mock("@/components/DashboardLayout", () => ({ default: ({ children }: {children: React.ReactNode}) => children }));
vi.mock("@/lib/deviceGuard", () => ({detectDevice: () => ({allowed: true})}));
vi.mock("@/hooks/useAuth", () => ({useAuth: () => ({ user: {name: "Demo"} })}));
vi.mock("@/lib/api", () => ({ apiFetch: async () => ({ok:true, json: async () => ({questions:[]})}) }));
vi.mock("@/lib/llm", () => ({ llmService: {configure: vi.fn()} }));
vi.mock("@/lib/deepgram", () => ({deepgramService:{}}));
vi.mock("@/components/proctoring/CandidateWebcamMonitor", () => ({default: () => null}));
vi.mock("@/components/proctoring/AttentionStatus", () => ({AttentionStatus: () => null}));

function visit(path: string) {
  vi.stubGlobal("matchMedia", () => ({matches:true,addEventListener:vi.fn(),removeEventListener:vi.fn()}));
  render(<MemoryRouter initialEntries={[path]}>
    <Routes>
      <Route path="/practice" element={<h1>Practice hub</h1>} />
      <Route path="/practice/coding" element={<CodingInterview />} />
      <Route path="/practice/interview" element={<Interview />} />
      <Route path="/practice/interview/live" element={<VoiceInterview />} />
    </Routes>
  </MemoryRouter>);
}
const click = (name: RegExp) => fireEvent.click(screen.getByRole("button",{name}));

test("coding setup returns to practice", () => {
  visit("/practice/coding");
  click(/back to practice/i);
  expect(screen.getByText("Practice hub")).toBeTruthy();
});

test("interview setup retains practice mode and role when returning from instructions", () => {
  visit("/practice/interview/live");
  click(/QA Engineer/i);
  click(/Practice Relaxed/i);
  click(/Continue to Instructions/i);
  click(/Back to setup/i);
  click(/Continue to Instructions/i);
  expect(JSON.parse(sessionStorage.getItem("interviewConfig")!)).toMatchObject({role:"QA Engineer",mode:"practice"});
  click(/Back to setup/i);
  click(/Back to instructions/i);
  click(/Back to practice/i);
  expect(screen.getByText("Practice hub")).toBeTruthy();
});
