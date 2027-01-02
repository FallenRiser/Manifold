import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/seeFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { CollapseLab } from "@/components/labs/CollapseLab";

export const metadata = {
  title: "Why it doesn't collapse — Manifold",
  description:
    "Representation collapse: pulling twins together alone ends in a single point. Pushing prevents it, and so does something stranger: a small predictor with one side held still. Four recipes measured by spread and by usefulness.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/seeing-more";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type C = { spread: number; "right with 50 labels": number };
const Q = facts.collapse as unknown as Record<string, C>;
const ROWS = [["only pull", "only pull"], ["guess, both sides move", "with a predictor, both sides learn"], ["guess, one side held still", "with a predictor, one side held still"], ["push", "pull and push"]] as const;

export default function WhyNoCollapsePage() {
  return (
    <article>
      <LessonHeader
        chips={["Seeing more than a label", "Practitioner"]}
        title={<>Why it doesn&rsquo;t collapse</>}
        intro={<>&ldquo;Twins should lie together.&rdquo; There&rsquo;s a perfect solution for that: put everything in the same place. Loss zero, use zero. So what keeps the pictures apart?</>}
      />

      <div className="lesson">
        <h2>The cheapest solution</h2>
        <p>
          If the loss only says &ldquo;twins should be alike&rdquo;, then the network can say the same thing to every picture. All arrows point in the same direction. All twins agree perfectly. And the arrow says nothing at all about the picture. That&rsquo;s called <strong>collapse</strong>.
        </p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>There are methods without any pushing. They let one side <em>guess</em> what the other side will say, and the other side isn&rsquo;t allowed to learn from it. Does that prevent the collapse?</>}
          options={["No, without pushing everything collapses", "Yes, as long as one side is held still", "Yes, the guessing alone is enough"]}
          nudge="Locked in. The lab shows the spread of the arrows for all four recipes."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>Go through the four recipes. Compare the spread of the arrows with how useful they are. Is there a recipe that spreads them well and still isn&rsquo;t the most useful one?</>}
          insight={<>Three of the four recipes collapse. Only pulling gives a spread of {Q["only pull"].spread.toFixed(3)}, and {share(Q["only pull"]["right with 50 labels"], 1)} right with 50 labels, hardly more than guessing among ten digits. With a predictor, the spread stays near 0 as well ({Q["guess, both sides move"].spread.toFixed(3)} and {Q["guess, one side held still"].spread.toFixed(3)}), though a little knowledge survives: {share(Q["guess, both sides move"]["right with 50 labels"], 1)} and {share(Q["guess, one side held still"]["right with 50 labels"], 1)}. Only pull and push spreads the arrows ({Q.push.spread.toFixed(2)}) and gets {share(Q.push["right with 50 labels"], 1)}. So here, the recipe that spreads them well is also the most useful one.</>}
        >
          <CollapseLab />
        </LabFrame>

        <h2>Measured, three starts</h2>
        <p>Each recipe trained half as long as the network on the last page, so compare the rows with each other.</p>
        <Facts
          head={["Recipe", "Spread of the arrows (0: all the same, 1: evenly in all directions)", "Right with 50 labels"]}
          nums={[1, 2]}
          rows={ROWS.map(([k, n]) => [n, Q[k].spread.toFixed(2), share(Q[k]["right with 50 labels"])])}
        />
        <p>
          That isn&rsquo;t what the papers report. Methods with a predictor and one side held still, such as BYOL and SimSiam, do avoid collapse in practice. But they&rsquo;re known to be delicate. The predictor often has to learn faster than the rest, the held side is often a slowly moving copy, and normalisation has to sit in the right places. In this small setup, with half the training, they didn&rsquo;t get there. Pushing apart worked at the first attempt. If you build one yourself, measure the spread first: a number near 0 means the arrows say nothing.
        </p>

        <h2>Holding one side still</h2>
        <p>
          In the third recipe, both pictures run through the same network. Behind the one side comes a small extra network, the <em>predictor</em>, which is supposed to guess what the other side says. And the other side is <strong>held still</strong>: no gradient flows through it. In PyTorch, that&rsquo;s a single word, <code>detach()</code>.
        </p>
        <p>
          Why does that help? Both sides can&rsquo;t agree to meet in one place any more, since only one of them moves. The other one is a fixed target in every step. That it doesn&rsquo;t collapse <em>slowly</em> all the same isn&rsquo;t obvious, and it surprised people. By now, it&rsquo;s understood fairly well: the predictor learns the main directions of the arrows, and that keeps these directions alive.
        </p>

        <h2>Other ways to keep them apart</h2>
        <Facts
          head={["Way", "Idea"]}
          rows={[
            ["pushing (SimCLR, CLIP)", "everybody else in the heap is pushed away"],
            ["a slow copy (BYOL, DINO)", "the fixed side is an average of the last thousand steps"],
            ["a rule for the spread (VICReg)", "each of the numbers must vary by at least 1 over the heap"],
            ["no repetitions (Barlow Twins)", "two numbers of the arrow mustn’t say the same thing"],
            ["fill in what’s hidden", <Link key="a" href={`${R}/hide-most-of-it`} style={link}>there, saying the same every time would simply be wrong</Link>],
          ]}
        />

        <h2>How to notice it</h2>
        <p>
          The dangerous thing: during a collapse, the loss looks <strong>wonderful</strong>. So always look at a second number, the spread of each coordinate over the heap. If the arrows have length 1 and d numbers, then each number should have a spread of about 1/&radic;d. If it goes towards 0, stop.
        </p>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>Your loss falls to nearly 0 within a minute. The simple classifier on top gets 10% on ten digits. What&rsquo;s the matter?</>,
            options: ["Training too short", "Collapse: all pictures get the same arrow", "Too few labels"],
            answer: 1,
            explain: <>10% on ten kinds is guessing. The arrows contain nothing. Look at the spread, then check whether <code>detach()</code> is really there.</>,
          }]}
        />

        <Backlinks items={[{ label: "Two failures of the VAE", href: "/learn/autoencoders/two-failures" }, { label: "Stuck on one trick", href: "/learn/gans/one-trick" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/seeing-more/contrast-by-hand", label: "The contrastive loss by hand" }} next={{ href: "/learn/seeing-more/hide-most-of-it", label: "Hide most of it" }} />
    </article>
  );
}
