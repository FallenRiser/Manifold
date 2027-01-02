import { TrackSidebar } from "@/components/TrackSidebar";
import { LessonShell } from "@/components/LessonShell";
import { DIFFUSION_TRACK, DIFFUSION_TOTAL, DIFFUSION_DONE } from "@/lib/diffusionTrack";

export default function DiffusionLayout({ children }: { children: React.ReactNode }) {
  return (
    <LessonShell
      sidebar={
        <TrackSidebar
          track={DIFFUSION_TRACK}
          title="Diffusion & flows"
          accent="var(--c-dimred)"
          done={DIFFUSION_DONE}
          total={DIFFUSION_TOTAL}
        />
      }
    >
      {children}
    </LessonShell>
  );
}
