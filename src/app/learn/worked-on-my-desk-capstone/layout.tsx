import { TrackSidebar } from "@/components/TrackSidebar";
import { LessonShell } from "@/components/LessonShell";
import { DESK_TRACK, DESK_TOTAL, DESK_DONE } from "@/lib/deskCapstoneTrack";

export default function WorkedOnMyDeskLayout({ children }: { children: React.ReactNode }) {
  return (
    <LessonShell
      sidebar={
        <TrackSidebar
          track={DESK_TRACK}
          title="It worked on my desk"
          accent="var(--c-neural)"
          done={DESK_DONE}
          total={DESK_TOTAL}
        />
      }
    >
      {children}
    </LessonShell>
  );
}
