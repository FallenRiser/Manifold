import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/genFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { CodeListLab } from "@/components/labs/CodeListLab";

export const metadata = {
  title: "Codes from a fixed list (VQ) — Manifold",
  description:
    "Vector quantisation: each place of the code must be one entry from a learned list. How you train through a hard choice, why list entries die, what it costs in bits, and why this turned pictures into something language models can write.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/autoencoders";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const L = facts.list as unknown as Record<string, { error: number; used: number; bits: number }> & { "pca with one number": number };
const KS = ["4", "16", "64"];
const codeList = `import numpy as np

rng = np.random.default_rng(0)
truth = np.array([[0.0, 0.0], [4.0, 1.0], [1.0, 4.0]])
codes = truth[rng.integers(0, 3, 300)] + 0.4 * rng.normal(size=(300, 2))      # what the encoder says
book = np.array([[0.5, 0.5], [3.0, 2.0], [2.0, 3.0], [9.0, 9.0]])             # a list with four entries

for step in range(30):
    nearest = np.linalg.norm(codes[:, None] - book[None], axis=2).argmin(axis=1)
    for k in range(4):
        mine = codes[nearest == k]
        if len(mine):
            book[k] += 0.5 * (mine.mean(axis=0) - book[k])                    # entries move towards their codes

print("the list:\\n", book.round(1))
print("used by:", np.bincount(nearest, minlength=4))

# Backwards through a hard choice: pretend that the entry WAS the code
code, entry = codes[0], book[nearest[0]]
slope_at_entry = 2 * (entry - np.array([4.0, 0.0]))                           # say, from the decoder
print("code", code.round(2), "-> entry", entry.round(2), "| the slope", slope_at_entry.round(1), "goes to the code unchanged")`;
const outList = `the list:
 [[-0.  0.]
 [ 4.  1.]
 [ 1.  4.]
 [ 9.  9.]]
used by: [ 90  95 115   0]
code [0.96 3.68] -> entry [1.   3.95] | the slope [-6.   7.9] goes to the code unchanged`;

export default function AFixedListPage() {
  return (
    <article>
      <LessonHeader
        chips={["Autoencoders & VAEs", "Practitioner"]}
        title={<>Codes from a fixed list (VQ)</>}
        intro={<>Not &ldquo;a little to the left of 0.73&rdquo;, but &ldquo;number 12, number 3, number 12, number 7&rdquo;. A picture becomes a word with four letters.</>}
      />

      <div className="lesson">
        <h2>A list instead of a bell curve</h2>
        <p>
          Many things aren&rsquo;t a matter of degree. A letter is an A or a B, and there&rsquo;s nothing halfway. So let the code consist of <strong>choices</strong>. There&rsquo;s a list with, say, 16 entries, and each entry is a vector. The encoder gives four vectors for a digit. Each of them is replaced by the nearest entry of the list. Only the four <em>numbers</em> of these entries are the code.
        </p>
        <MathBlock>{String.raw`z_q = e_k \quad\text{with}\quad k = \arg\min_j \|z - e_j\|`}</MathBlock>
        <p>That&rsquo;s called <strong>vector quantisation</strong>, and the whole thing a <strong>VQ-VAE</strong>. If it reminds you of <Link href="/learn/k-means" style={link}>k-means</Link>, you&rsquo;re right: the entries are cluster centres, and they move towards the codes that chose them.</p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>Four places, each with one of 16 entries. How many bits does a digit take that way, and how many different pictures can be written?</>}
          options={["16 bits, 65,536 pictures", "64 bits, 64 pictures", "4 bits, 16 pictures"]}
          nudge="Locked in. Write a few of them yourself in the lab."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Take a digit, change one of its four entries and watch the picture. Does the whole digit change or only a part? Then try to turn a digit into another one with as few changes as possible.</>}
          insight={<>One entry changes a part of the digit, not all of it. Over the 40 digits in the lab, swapping one entry clearly changes a median of 12% of the pixels (3% to 24%). But the part isn&rsquo;t a fixed corner: each place is spread over the whole picture, because this encoder looks at the whole digit at once. In picture models with a grid of codes, each place does stand for one patch.</>}
        >
          <CodeListLab />
        </LabFrame>

        <h2>Training through a hard choice</h2>
        <p>
          &ldquo;Take the nearest&rdquo; has no slope. If you move the code a little, usually the same entry is still nearest, and nothing changes. So people cheat: forwards, the entry is used. Backwards, the slope of the entry is handed to the code, <strong>as if nothing had been replaced</strong>. This is called the <em>straight-through</em> trick. It&rsquo;s wrong, but usually in about the right direction. And two small additions keep code and entry close together, so that the lie stays small:
        </p>
        <MathBlock>{String.raw`L = \|x - \hat x\|^2 + \underbrace{\|\text{code}_{\text{fixed}} - e\|^2}_{\text{the entry comes to the code}} + \beta\,\underbrace{\|\text{code} - e_{\text{fixed}}\|^2}_{\text{the code stays with the entry}}`}</MathBlock>
        <CodeBlock setup={""} fromScratch={codeList} />
        <CodeOutput>{outList}</CodeOutput>
        <p>Look at the last entry. It started at (9, 9), far away from all codes. So it was never chosen, and it never moved. It&rsquo;s dead. The usual remedy: every now and then, put unused entries at the place of a real code.</p>

        <h2>How long should the list be?</h2>
        <Facts
          head={["Entries in the list", "Bits for a digit", "Mistake", "Entries used"]}
          nums={[0, 1, 2, 3]}
          rows={KS.map((k) => [k, L[k].bits.toFixed(0), L[k].error.toFixed(4), L[k].used.toFixed(0)])}
        />
        <p>Each time the list grows four times longer, a digit costs 8 bits more and the mistake falls: {L["4"].error.toFixed(3)}, {L["16"].error.toFixed(3)}, {L["64"].error.toFixed(3)}. Every entry was used, so none died in these runs. For comparison, PCA squeezed into one number makes a mistake of {L["pca with one number"].toFixed(3)}, more than twice that of the shortest list. Four small choices say more than one exact number.</p>

        <h2>Why it matters so much</h2>
        <p>
          With this, a picture is a <strong>text</strong>: a row of numbers from a fixed list, exactly like the <Link href="/learn/text-as-numbers/tokens" style={link}>tokens</Link> of a language model. So you can train a transformer to write pictures, one token after the other, and to mix them with words. Sound works the same way: today&rsquo;s speech models turn a second of voice into about 50 such numbers and carry on from there.
        </p>
        <p>
          And making something new? The map no longer has a simple shape from which you could draw. So a second model learns which rows of numbers are likely, for example a transformer. First the list, then the language.
        </p>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>A picture of 256 by 256 pixels becomes 32 by 32 places with a list of 1,024 entries. How many bits is that, against 24 bits for each pixel?</>,
            options: ["10,240 against 1,572,864", "1,024 against 65,536", "32,768 against 1,572,864"],
            answer: 0,
            explain: <>1,024 places times 10 bits, because 2<sup>10</sup> = 1,024. The picture has 65,536 pixels times 24 bits. That&rsquo;s 154 times less, and the decoder has to invent the fine details again.</>,
          }]}
        />

        <Backlinks items={[{ label: "k-means", href: "/learn/k-means" }, { label: "Tokens", href: "/learn/text-as-numbers/tokens" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/autoencoders/which-digit", label: "Which digit, please?" }} next={{ href: "/learn/autoencoders/when-to-use", label: "When to use which" }} />
    </article>
  );
}
