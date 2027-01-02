import { TrackSidebar } from "@/components/TrackSidebar";
import { LessonShell } from "@/components/LessonShell";
import { CONV_TRACK, CONV_TOTAL, CONV_DONE } from "@/lib/convTrack";

export default function ConvolutionalNetworksLayout({ children }: { children: React.ReactNode }) {
  return (
    <LessonShell
      sidebar={
        <TrackSidebar
          track={CONV_TRACK}
          title="Convolutional networks"
          accent="var(--c-clustering)"
          done={CONV_DONE}
          total={CONV_TOTAL}
        />
      }
    >
      {children}
    </LessonShell>
  );
}
