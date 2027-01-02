import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { Backlinks } from "@/components/Backlinks";
import { FastRoute } from "@/components/FastRoute";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { BlockSizeLab } from "@/components/labs/BlockSizeLab";
import { WEIGHT_PROBLEMS } from "@/content/language/weights";

export const metadata = {
  title: "Counting the weights — Manifold",
  description:
    "12 L d squared, plus the words: count the weights of a transformer from its four sizes, work out its memory, and see what heads, width, depth and vocabulary really cost. A calculator, four worked examples and fourteen problems, up to counting GPT-2 exactly.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function CountingWeightsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Practice"]}
        title={<>Counting the weights</>}
        intro={<>&ldquo;Seven billion parameters.&rdquo; Where are they? With one short formula you can take any transformer apart on the back of an envelope.</>}
      />

      <div className="lesson">
        <h2>Four sizes say it all</h2>
        <p>Four numbers decide how large a transformer is: the length of the vectors <M>d</M>, the number of blocks <M>L</M>, the number of words it knows <M>V</M>, and how many times wider the second half is, usually 4.</p>
        <p>In each block, attention has four tables from d to d, for queries, keys, values and the output. The second half has one table from d to 4d and one back:</p>
        <MathBlock>{r`\underbrace{4d^2}_{\text{attention}} + \underbrace{2\cdot 4d^2}_{\text{second half}} = 12\,d^2 \text{ for each block}`}</MathBlock>
        <p>Add the table of word vectors, and you have the whole model, except for half a percent of biases and norms:</p>
        <MathBlock>{r`\text{weights} \approx V\,d + 12\,L\,d^2`}</MathBlock>

        <LabFrame
          accent={BLUE}
          tryThis={<>Start with &ldquo;tiny&rdquo; and see where its weights are. Then take the size of GPT-2 and compare. After that, double d once and double L once. And what do the heads do?</>}
          insight={<>In the tiny model, 76% of the weights are word vectors. At the size of GPT-2 small, it&rsquo;s 31%, and the calculator says 123.5 million, close to the true 124.4. Doubling the width makes the blocks four times as large, doubling the depth only twice. The heads change nothing at all.</>}
        >
          <BlockSizeLab />
        </LabFrame>

        <FastRoute
          accent={BLUE}
          moves={[
            [<>&ldquo;How many weights?&rdquo;</>, <><M>{r`12\,L\,d^2 + V\,d`}</M>. Exact counts need biases (one for each number that comes out) and norms (2d each).</>],
            [<>&ldquo;How much memory?&rdquo;</>, <>Weights times bytes: 4 for full, 2 for half precision.</>],
            [<>&ldquo;Memory while writing?&rdquo;</>, <><M>{r`2\cdot L\cdot n\cdot d`}</M> numbers for keys and values of n words.</>],
            [<>&ldquo;What happens if I double&hellip;?&rdquo;</>, <>d: four times. L: twice. Heads: nothing. Text: no weights, but four times the scores.</>],
          ]}
          heart={[<><M>{r`12\,d^2`}</M> for each block, a third of it for attention.</>, <>A billion weights with 2 bytes each are 2 GB.</>]}
          careful={[<>Heads share out d. They don&rsquo;t multiply it.</>, <>Input and output often share one table of words. Then count it once.</>]}
        />

        <h2>Four worked examples</h2>

        <Worked
          n={1} accent={BLUE} verify="65536, 131072, 196608"
          title="One block"
          technique="four tables, then two"
          given={<>A block has d = 128, and its second half is four times as wide. How many weights are in the attention, in the second half, and in the whole block? (Without biases and norms.)</>}
          read={<>The number of heads isn&rsquo;t given, because it isn&rsquo;t needed.</>}
          plan={<>Work out d squared once and use it three times.</>}
          steps={[
            { do: <>The square.</>, math: r`128^2 = 16\,384` },
            { do: <>Attention: four of them.</>, math: r`4\cdot 16\,384 = 65\,536` },
            { do: <>The second half: 128 to 512 and back is eight of them.</>, math: r`2\cdot 128\cdot 512 = 131\,072` },
            { do: <>Together, twelve.</>, math: r`12\cdot 16\,384 = 196\,608` },
          ]}
          answer={<>65,536, 131,072 and 196,608.</>}
          check={<>One third and two thirds. That&rsquo;s so for every d, as long as the second half is four times as wide.</>}
        />

        <Worked
          n={2} accent={BLUE} verify="640000, 589824, 0.52"
          title="Where do the weights sit?"
          technique="words against blocks"
          given={<>A model knows 5,000 words, has d = 128 and 3 blocks. How many weights are word vectors, how many are in the blocks, and what share of all are the word vectors?</>}
          read={<>A small model, the kind you can train on a laptop.</>}
          plan={<>Two separate counts, then a share.</>}
          steps={[
            { do: <>Words times numbers.</>, math: r`5000\cdot 128 = 640\,000` },
            { do: <>Three blocks from the first example.</>, math: r`3\cdot 196\,608 = 589\,824` },
            { do: <>The share.</>, math: r`\frac{640\,000}{1\,229\,824} = 0.52` },
          ]}
          answer={<>640,000, 589,824, and 52%.</>}
          check={<>More than half of this &ldquo;transformer&rdquo; is a list of words. If you want it to become better, a smaller vocabulary of <Link href="/learn/text-as-numbers/pieces-of-words" style={link}>pieces of words</Link> sets weights free for a fourth and a fifth block.</>}
        />

        <Worked
          n={3} accent={BLUE} verify="18432000, 36.9"
          title="Memory while it writes"
          technique="two vectors for each word in each layer"
          given={<>A model with 12 blocks and d = 768 writes a text of 1,000 words. It keeps the key and the value of each word in each block. How many numbers are that? And how many megabytes, with 2 bytes each?</>}
          read={<>This isn&rsquo;t about weights. It&rsquo;s the memory that fills up during use.</>}
          plan={<>Multiply: 2 kinds, 12 blocks, 1,000 words, 768 numbers.</>}
          steps={[
            { do: <>Numbers.</>, math: r`2\cdot 12\cdot 1000\cdot 768 = 18\,432\,000` },
            { do: <>Bytes, and megabytes.</>, math: r`2\cdot 18\,432\,000 = 36\,864\,000 \approx 36.9\ \text{MB}` },
          ]}
          answer={<>18,432,000 numbers, 36.9 MB.</>}
          check={<>The model itself has 124 million weights, 249 MB. So one text of 1,000 words is a seventh of the model. Seven readers at the same time, and their texts need as much room as the model.</>}
          trap={<>Don&rsquo;t multiply by the heads. The 768 numbers are already all heads together.</>}
        />

        <Worked
          n={4} accent={BLUE} verify="786432, 3145728, 1572864"
          title="Wider or deeper?"
          technique="squares against multiples"
          given={<>One block has d = 256. How many weights is that? How many if you double d? How many if you take two blocks with d = 256 instead?</>}
          read={<>Both are &ldquo;twice as much&rdquo; of something.</>}
          plan={<>Use <M>{r`12\,d^2`}</M> three times.</>}
          steps={[
            { do: <>As it is.</>, math: r`12\cdot 256^2 = 786\,432` },
            { do: <>Twice the width.</>, math: r`12\cdot 512^2 = 3\,145\,728` },
            { do: <>Twice the depth.</>, math: r`2\cdot 786\,432 = 1\,572\,864` },
          ]}
          answer={<>786,432, then 3,145,728, then 1,572,864.</>}
          check={<>Width costs four times, depth twice. In practice, both are raised together. Very deep and narrow stacks are hard to train, and very wide and flat ones can&rsquo;t work step by step.</>}
        />

        <h2>Practice</h2>
        <Practice accent={BLUE} problems={WEIGHT_PROBLEMS} />

        <Backlinks items={[{ label: "Parameters and cost", href: "/learn/architecture-design/parameters-and-cost" }, { label: "Gates by hand", href: "/learn/recurrent-networks/gates-by-hand" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/before-or-after", label: "Norm before or after" }} next={{ href: "/learn/attention-and-transformers/the-encoder", label: "The encoder" }} />
    </article>
  );
}
