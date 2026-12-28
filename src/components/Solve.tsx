import type { WorkedStep } from "@/components/Worked";
import { Steps } from "@/components/Worked";

// The solution of a practice problem, written as a lesson: for a reader who got stuck, or who guessed.
//
//   IDEA     the rule this problem needs, taught from the start, with the reason it holds
//   STEPS    the whole thing by hand, one move per step, nothing left to "it follows that"
//   CHOICES  for a question with choices: why each one is right or wrong, the wrong ones too
//   CHECK    a second route to the same answer
//
// `scripts/solutions_check.cjs` looks that every solution has them, and that `right` still says what `verify` says.

export function Solve({ idea, steps, choices, right = "", check }: {
  idea: React.ReactNode;
  steps?: WorkedStep[];
  /** one for each choice, in their order */
  choices?: React.ReactNode[];
  /** the letters of the right choices, as in `verify` */
  right?: string;
  check: React.ReactNode;
}) {
  return (
    <div className="solve">
      <Part label="The idea">{idea}</Part>
      {steps && <Part label="Step by step"><Steps steps={steps} /></Part>}
      {choices && (
        <Part label={steps ? "So, one choice at a time" : "One choice at a time"}>
          <ul className="solve-choices">
            {choices.map((c, i) => {
              const yes = right.includes("ABCDEFGH"[i]);
              return (
                <li key={i} className={yes ? "good" : "bad"}>
                  <span><b>{"ABCDEFGH"[i]}</b> {yes ? "right" : "wrong"}</span>
                  <div>{c}</div>
                </li>
              );
            })}
          </ul>
        </Part>
      )}
      <Part label="Check it another way">{check}</Part>
    </div>
  );
}

function Part({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="solve-part">
      <div className="font-display">{label}</div>
      <div>{children}</div>
    </div>
  );
}
