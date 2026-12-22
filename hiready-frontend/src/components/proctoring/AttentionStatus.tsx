import { useProctoringDetection } from "@/hooks/useProctoringDetection";

// Compact variant for pages without a camera tile. No second stream or AI log.
export function AttentionStatus({ assessment = false }: { assessment?: boolean }) {
  const { videoRef, attention, status, modelError, cameraDenied, retry } =
    useProctoringDetection("", assessment ? "assessment" : "coding");
  return (
    <span className="text-xs text-muted-foreground" title="Local estimates only. Gaze and phone hints do not change your score.">
      <video ref={videoRef} muted playsInline className="sr-only" aria-hidden="true" />
      {cameraDenied ? <>{status} <button type="button" className="underline" onClick={retry}>Retry</button></> :
        attention || "Checking camera…"}
      {!cameraDenied && modelError && <button type="button" className="underline ml-1" onClick={retry}>Retry</button>}
    </span>
  );
}
