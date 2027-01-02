import { TrackSidebar } from "@/components/TrackSidebar";
import { LessonShell } from "@/components/LessonShell";
import { LLM_TRACK, LLM_TOTAL, LLM_DONE } from "@/lib/llmTrack";

export default function LargeLanguageModelsLayout({ children }: { children: React.ReactNode }) {
  return (
    <LessonShell
      sidebar={
        <TrackSidebar
          track={LLM_TRACK}
          title="Large language models"
          accent="var(--c-regression)"
          done={LLM_DONE}
          total={LLM_TOTAL}
        />
      }
    >
      {children}
    </LessonShell>
  );
}
