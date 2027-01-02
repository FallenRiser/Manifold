import { TrackSidebar } from "@/components/TrackSidebar";
import { LessonShell } from "@/components/LessonShell";
import { TEXT_TRACK, TEXT_TOTAL, TEXT_DONE } from "@/lib/textTrack";

export default function TextAsNumbersLayout({ children }: { children: React.ReactNode }) {
  return (
    <LessonShell
      sidebar={
        <TrackSidebar
          track={TEXT_TRACK}
          title="Text as numbers"
          accent="var(--c-regression)"
          done={TEXT_DONE}
          total={TEXT_TOTAL}
        />
      }
    >
      {children}
    </LessonShell>
  );
}
