import { TrackSidebar } from "@/components/TrackSidebar";
import { LessonShell } from "@/components/LessonShell";
import { RECURRENT_TRACK, RECURRENT_TOTAL, RECURRENT_DONE } from "@/lib/recurrentTrack";

export default function RecurrentNetworksLayout({ children }: { children: React.ReactNode }) {
  return (
    <LessonShell
      sidebar={
        <TrackSidebar
          track={RECURRENT_TRACK}
          title="Recurrent networks"
          accent="var(--c-regression)"
          done={RECURRENT_DONE}
          total={RECURRENT_TOTAL}
        />
      }
    >
      {children}
    </LessonShell>
  );
}
