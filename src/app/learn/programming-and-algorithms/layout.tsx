import { TrackSidebar } from "@/components/TrackSidebar";
import { LessonShell } from "@/components/LessonShell";
import { ALG_TRACK, ALG_TOTAL, ALG_DONE } from "@/lib/algorithmsTrack";

export default function AlgorithmsLayout({ children }: { children: React.ReactNode }) {
  return (
    <LessonShell
      sidebar={
        <TrackSidebar
          track={ALG_TRACK}
          title="Programming & algorithms"
          accent="var(--c-metrics)"
          done={ALG_DONE}
          total={ALG_TOTAL}
        />
      }
    >
      {children}
    </LessonShell>
  );
}
