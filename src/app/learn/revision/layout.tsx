import { TrackSidebar } from "@/components/TrackSidebar";
import { LessonShell } from "@/components/LessonShell";
import { REV_TRACK, REV_TOTAL, REV_DONE } from "@/lib/revisionTrack";

export default function RevisionLayout({ children }: { children: React.ReactNode }) {
  return (
    <LessonShell sidebar={<TrackSidebar track={REV_TRACK} title="Revision" accent="var(--c-fundamentals)" done={REV_DONE} total={REV_TOTAL} />}>
      {children}
    </LessonShell>
  );
}
