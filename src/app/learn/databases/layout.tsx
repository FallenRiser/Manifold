import { TrackSidebar } from "@/components/TrackSidebar";
import { LessonShell } from "@/components/LessonShell";
import { DB_TRACK, DB_TOTAL, DB_DONE } from "@/lib/databasesTrack";

export default function DatabasesLayout({ children }: { children: React.ReactNode }) {
  return (
    <LessonShell
      sidebar={
        <TrackSidebar
          track={DB_TRACK}
          title="Databases"
          accent="var(--c-metrics)"
          done={DB_DONE}
          total={DB_TOTAL}
        />
      }
    >
      {children}
    </LessonShell>
  );
}
