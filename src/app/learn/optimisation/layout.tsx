import { TrackSidebar } from "@/components/TrackSidebar";
import { LessonShell } from "@/components/LessonShell";
import { OPTIM_TRACK, OPTIM_TOTAL, OPTIM_DONE } from "@/lib/optimTrack";

export default function OptimisationLayout({ children }: { children: React.ReactNode }) {
  return (
    <LessonShell
      sidebar={
        <TrackSidebar
          track={OPTIM_TRACK}
          title="Optimisers"
          accent="var(--c-data)"
          done={OPTIM_DONE}
          total={OPTIM_TOTAL}
        />
      }
    >
      {children}
    </LessonShell>
  );
}
