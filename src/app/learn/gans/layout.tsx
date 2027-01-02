import { TrackSidebar } from "@/components/TrackSidebar";
import { LessonShell } from "@/components/LessonShell";
import { GAN_TRACK, GAN_TOTAL, GAN_DONE } from "@/lib/ganTrack";

export default function GansLayout({ children }: { children: React.ReactNode }) {
  return (
    <LessonShell
      sidebar={
        <TrackSidebar
          track={GAN_TRACK}
          title="GANs"
          accent="var(--c-dimred)"
          done={GAN_DONE}
          total={GAN_TOTAL}
        />
      }
    >
      {children}
    </LessonShell>
  );
}
