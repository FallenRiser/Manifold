import { TrackSidebar } from "@/components/TrackSidebar";
import { LessonShell } from "@/components/LessonShell";
import { INF_TRACK, INF_TOTAL, INF_DONE } from "@/lib/inferenceTrack";

export default function StatisticalInferenceLayout({ children }: { children: React.ReactNode }) {
  return (
    <LessonShell
      sidebar={
        <TrackSidebar
          track={INF_TRACK}
          title="Statistical inference"
          accent="var(--c-fundamentals)"
          done={INF_DONE}
          total={INF_TOTAL}
        />
      }
    >
      {children}
    </LessonShell>
  );
}
