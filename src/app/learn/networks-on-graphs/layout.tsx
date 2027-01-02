import { TrackSidebar } from "@/components/TrackSidebar";
import { LessonShell } from "@/components/LessonShell";
import { GRAPH_TRACK, GRAPH_TOTAL, GRAPH_DONE } from "@/lib/graphTrack";

export default function NetworksOnGraphsLayout({ children }: { children: React.ReactNode }) {
  return (
    <LessonShell
      sidebar={
        <TrackSidebar
          track={GRAPH_TRACK}
          title="Networks on graphs"
          accent="var(--c-neural)"
          done={GRAPH_DONE}
          total={GRAPH_TOTAL}
        />
      }
    >
      {children}
    </LessonShell>
  );
}
