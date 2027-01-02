import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { SENTENCES_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/seqFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { SpacesLab } from "@/components/labs/SpacesLab";

export const metadata = {
  title: "Reading both ways — Manifold",
  description:
    "A second recurrent network that reads from the right, and one answer from the two: when that's allowed, what it brings, and why the right-hand reader alone is better here than the left-hand one. With a trained pair that puts spaces back into your own text.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const S = facts.spaces as unknown as Record<string, number> & Record<string, { mean: number; starts: number[]; size: number }>;
const one = (v: number) => share(v, 1);
const codeBoth = `rng = np.random.default_rng(0)
size = 3
left = {"W": rng.normal(size=(2, size)), "U": rng.normal(size=(size, size)) * 0.5}      # reads from the left
right = {"W": rng.normal(size=(2, size)), "U": rng.normal(size=(size, size)) * 0.5}     # reads from the right

def read(xs, net):
    h, notes = np.zeros(size), []
    for x in xs:
        h = np.tanh(x @ net["W"] + h @ net["U"])
        notes.append(h)
    return np.array(notes)

def both(xs):
    a = read(xs, left)
    b = read(xs[::-1], right)[::-1]              # read backwards, then turn the notes round again
    return np.concatenate([a, b], axis=1)        # for each step: what came before, what comes after

xs = rng.normal(size=(5, 2))
print("notes for each step:", both(xs).shape)

changed = xs.copy()
changed[4] = 0                                   # change only the last step
difference = np.abs(both(xs) - both(changed)).max(axis=1)
print("does step 1 notice?  from the left:", bool(np.abs(both(xs) - both(changed))[0, :3].max() > 0),
      " from the right:", bool(np.abs(both(xs) - both(changed))[0, 3:].max() > 0))`;
const outBoth = `notes for each step: (5, 6)
does step 1 notice?  from the left: False  from the right: True`;

export default function BothWaysPage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Core idea"]}
        title={<>Reading both ways</>}
        intro={<>&ldquo;Nowhere&rdquo; or &ldquo;now here&rdquo;? Up to the third letter, nobody can tell. The answer stands <em>behind</em> it. A network that reads only from the left never gets to see it in time.</>}
      />

      <div className="lesson">
        <h2>The future is sometimes already there</h2>
        <p>
          A recurrent network reads from left to right. Its state after step 3 knows steps 1 to 3 and nothing else. If somebody is typing, that&rsquo;s how it has to be. But if the whole text lies on the table, why shouldn&rsquo;t it look at what comes next?
        </p>
        <p>
          So take a second network of the same kind, with weights of its own, and let it read <strong>from the right</strong>. At each step, you then have two states: one knows everything before, the other everything after. Put them side by side and make the answer from both. That&rsquo;s a <strong>bidirectional</strong> network.
        </p>
        <MathBlock>{String.raw`\text{answer}_t = \text{layer}\big(\,[\ \overrightarrow{h}_t\ ,\ \overleftarrow{h}_t\ ]\,\big)`}</MathBlock>

        <h2>A job: put the spaces back</h2>
        <p>
          Here&rsquo;s a real job where it matters. Take text from the <Link href="/learn/text-as-numbers" style={link}>forum messages</Link>, remove all spaces, and ask at each letter: <em>does a word end here?</em> Chinese and Japanese are written like this all the time, and so are web addresses and hashtags.
        </p>
        <p>
          I trained three networks with the same number of weights, about {big(S.left.size)}: one that reads from the left, one that reads from the right, and a pair of smaller ones that do both.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>Only from the left, or only from the right: which of the two finds the ends of words better?</>}
          options={["From the left, that’s how we read", "From the right", "Both the same, by symmetry"]}
          nudge="Locked in. The numbers are below the lab."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Look at &ldquo;thisisnowhere&rdquo; with only the left reader, then only the right one, then both. At which gaps do the two disagree? Then type something of your own without spaces, and try to fool it.</>}
          insight={<>The left reader breaks it into &ldquo;t his is no w here&rdquo;. It cuts after <em>no</em>, because <em>no</em> could be a word, and it can&rsquo;t see that a <em>w</em> is coming. The right reader says &ldquo;this is nowhere&rdquo;, and so do both together. The lab shows the votes at each gap: in most places the orange bars, from the right, are the clearer ones.</>}
        >
          <SpacesLab />
        </LabFrame>

        <h2>Measured</h2>
        <p>
          The score is F1: how well the marked ends agree with the true ones. (Counting right letters would be misleading. A model that never marks anything has {share(1 - S.ends)} of the letters right.)
        </p>
        <Facts
          head={["Reads", "Weights", "F1 on new posts"]}
          nums={[1, 2]}
          rows={(["left", "right", "both"] as const).map((k) => [k === "both" ? "both ways" : `only from the ${k}`, big(S[k].size), one(S[k].mean)])}
        />
        <p>
          The pair wins, although each of its halves is smaller than the single networks. What surprises most people is the gap between the first two rows. Why is the right-hand reader so much better?
        </p>
        <p>
          Ask what each of them has seen when it must decide about the gap after a letter. The left reader knows the word so far: <em>t-o-g</em>. That could end here or go on for long. The right reader has seen what comes <em>next</em>, and it recognises the <strong>beginning of the following word</strong>. If &ldquo;whatever&rdquo; begins right behind the gap, then something must have ended there. (It also sees the letter itself, because it has just read it.)
        </p>

        <CodeBlock setup={SENTENCES_SETUP} fromScratch={codeBoth} />
        <CodeOutput>{outBoth}</CodeOutput>
        <p>
          The one line that goes wrong in practice is <code>[::-1]</code> at the end of <code>read(xs[::-1], right)</code>. The right-hand notes come out in the order in which they were read, last step first. Forget to turn them round, and you glue the note for step 1 to the one for step 5. Nothing crashes. It only learns badly.
        </p>

        <h2>When it&rsquo;s forbidden</h2>
        <ul>
          <li><strong>Guessing what comes next.</strong> The right reader has seen it. In training, the loss drops to almost nothing, and you&rsquo;ve built a machine that copies the answer.</li>
          <li><strong>Forecasts and alarms.</strong> Tomorrow isn&rsquo;t there yet.</li>
          <li><strong>Anything that must answer while it&rsquo;s still coming in</strong>, such as subtitles for a live speech. You can wait for a second or two and read that far ahead. That&rsquo;s a choice between quality and delay.</li>
        </ul>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>You need <em>one</em> answer for a whole text from a network that reads both ways. Which two states do you take?</>,
            options: ["Both at the last word", "The left reader’s at the last word, the right reader’s at the first word", "Both at the first word"],
            answer: 1,
            explain: <>Each has read everything only at the end of <em>its own</em> way. The right reader&rsquo;s state at the last word knows exactly one word.</>,
          }]}
        />

        <Callout color={BLUE} title="Is it worth a network at all?">
          <p style={{ marginBottom: 0 }}>
            For this job there&rsquo;s a rival with no training in the usual sense: a list of words with their counts. It gets {one(S["word list"])}, more than all three networks. The <Link href={`${R}/labelling`} style={link}>next page</Link> is about why, and about what happens when the two work together.
          </p>
        </Callout>

        <Backlinks items={[{ label: "One answer, or one per word", href: `${R}/one-answer-or-many` }, { label: "Precision, recall and F1", href: "/learn/evaluation" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/which-one", label: "RNN, GRU or LSTM, measured" }} next={{ href: "/learn/recurrent-networks/labelling", label: "Labelling every step" }} />
    </article>
  );
}
