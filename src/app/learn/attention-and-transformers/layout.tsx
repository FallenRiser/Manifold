import { TrackSidebar } from "@/components/TrackSidebar";
import { LessonShell } from "@/components/LessonShell";
import { ATTENTION_TRACK, ATTENTION_TOTAL, ATTENTION_DONE } from "@/lib/attentionTrack";

export default function AttentionLayout({ children }: { children: React.ReactNode }) {
  return (
    <LessonShell
      sidebar={
        <TrackSidebar
          track={ATTENTION_TRACK}
          title="Attention & transformers"
          accent="var(--c-regression)"
          done={ATTENTION_DONE}
          total={ATTENTION_TOTAL}
        />
      }
    >
      {children}
    </LessonShell>
  );
}
