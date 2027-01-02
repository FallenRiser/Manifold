import { TrackSidebar } from "@/components/TrackSidebar";
import { LessonShell } from "@/components/LessonShell";
import { AUTOENCODER_TRACK, AUTOENCODER_TOTAL, AUTOENCODER_DONE } from "@/lib/autoencoderTrack";

export default function AutoencodersLayout({ children }: { children: React.ReactNode }) {
  return (
    <LessonShell
      sidebar={
        <TrackSidebar
          track={AUTOENCODER_TRACK}
          title="Autoencoders & VAEs"
          accent="var(--c-dimred)"
          done={AUTOENCODER_DONE}
          total={AUTOENCODER_TOTAL}
        />
      }
    >
      {children}
    </LessonShell>
  );
}
