import { TrackSidebar } from "@/components/TrackSidebar";
import { LessonShell } from "@/components/LessonShell";
import { PRACTICE_TRACK, PRACTICE_TOTAL, PRACTICE_DONE } from "@/lib/practiceTrack";

export default function DeepLearningInPracticeLayout({ children }: { children: React.ReactNode }) {
  return (
    <LessonShell
      sidebar={
        <TrackSidebar
          track={PRACTICE_TRACK}
          title="Deep learning in practice"
          accent="var(--c-neural)"
          done={PRACTICE_DONE}
          total={PRACTICE_TOTAL}
        />
      }
    >
      {children}
    </LessonShell>
  );
}
