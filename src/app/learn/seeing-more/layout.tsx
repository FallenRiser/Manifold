import { TrackSidebar } from "@/components/TrackSidebar";
import { LessonShell } from "@/components/LessonShell";
import { SEEING_TRACK, SEEING_TOTAL, SEEING_DONE } from "@/lib/seeingTrack";

export default function SeeingMoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <LessonShell
      sidebar={
        <TrackSidebar
          track={SEEING_TRACK}
          title="Seeing more than a label"
          accent="var(--c-clustering)"
          done={SEEING_DONE}
          total={SEEING_TOTAL}
        />
      }
    >
      {children}
    </LessonShell>
  );
}
