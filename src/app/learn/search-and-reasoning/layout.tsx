import { TrackSidebar } from "@/components/TrackSidebar";
import { LessonShell } from "@/components/LessonShell";
import { SR_TRACK, SR_TOTAL, SR_DONE } from "@/lib/searchTrack";

export default function SearchLayout({ children }: { children: React.ReactNode }) {
  return (
    <LessonShell
      sidebar={
        <TrackSidebar
          track={SR_TRACK}
          title="Search & reasoning"
          accent="var(--c-theory)"
          done={SR_DONE}
          total={SR_TOTAL}
        />
      }
    >
      {children}
    </LessonShell>
  );
}
