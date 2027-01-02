import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { FastRoute } from "@/components/FastRoute";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { Counts } from "@/components/textDraw";
import { COUNT_PROBLEMS } from "@/content/language/counting";

export const metadata = {
  title: "Counting by hand — Manifold",
  description:
    "Rows of counts, rarity weights, cosines, pairs of words and sparse tables, with pencil and paper. Four worked examples, then fourteen problems in three bands with complete solutions.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/text-as-numbers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function CountingByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Language & sequences", "Practice"]}
        title={<>Counting by hand</>}
        intro={<>Four short texts, a pencil, and everything from this chapter: rows, weights, angles. If you can do it for four texts, you know what your library does for four million.</>}
      />

      <div className="lesson">
        <h2>From four texts to an angle</h2>
        <p>Take the texts &ldquo;hot soup&rdquo;, &ldquo;hot hot tea&rdquo;, &ldquo;cold soup&rdquo; and &ldquo;hot cold tea&rdquo;. First the counts, one column for each word:</p>
        <Counts cols={["cold", "hot", "soup", "tea"]} rows={[{ name: "1  hot soup", cells: [0, 1, 1, 0] }, { name: "2  hot hot tea", cells: [0, 2, 0, 1] }, { name: "3  cold soup", cells: [1, 0, 1, 0] }, { name: "4  hot cold tea", cells: [1, 1, 0, 1] }]} caption="Counts in four texts" />
        <p>
          <strong>Rarity.</strong> Count for each word in how many <em>texts</em> it stands. <em>Hot</em> is in three of the four, although it comes up four times. The other words are in two texts each:
        </p>
        <MathBlock>{r`\text{hot}: \log_2\tfrac43 \approx 0.42, \qquad \text{cold, soup, tea}: \log_2\tfrac42 = 1`}</MathBlock>
        <p>
          <strong>Weights.</strong> Multiply each count by the rarity of its column. Text 1 becomes <M>{r`(0,\ 0.42,\ 1,\ 0)`}</M>, and text 3 becomes <M>{r`(1,\ 0,\ 1,\ 0)`}</M>.
        </p>
        <p>
          <strong>Angle.</strong> The two share only <em>soup</em>. So the dot product is 1, and
        </p>
        <MathBlock>{r`\cos\theta = \frac{1}{\sqrt{0.42^2 + 1^2}\cdot\sqrt{1^2 + 1^2}} = \frac{1}{1.085 \cdot 1.414} \approx 0.65.`}</MathBlock>

        <FastRoute
          accent={BLUE}
          moves={[
            [<>&ldquo;Give the row for this text&rdquo;</>, <>Go column by column, not word by word. Words without a column are dropped.</>],
            [<>&ldquo;What&rsquo;s the TF-IDF weight?&rdquo;</>, <>Count in this text, times the logarithm of all texts over texts with the word.</>],
            [<>&ldquo;How similar are the texts?&rdquo;</>, <>First look for shared words. No shared word means 0, and you&rsquo;re done. Then dot product over both lengths.</>],
            [<>&ldquo;What changes if&hellip;?&rdquo;</>, <>Longer text: only the length of the arrow. More texts: only the rarity. Other base of the logarithm: no angle.</>],
          ]}
          heart={[<><M>{r`\log_2 2^k = k`}</M>: halve and count the steps.</>, <>For arrows of length 1: <M>{r`|a - b|^2 = 2 - 2\cos\theta`}</M>.</>]}
          careful={[<>Rarity counts texts, not hits.</>, <>A word that&rsquo;s in every text weighs 0.</>, <>n words in a row: one window fewer for each extra word.</>]}
        />

        <h2>Four worked examples</h2>

        <Worked
          n={1} accent={BLUE} verify="1.2, 0.769"
          title="Is this guest happy?"
          technique="add up the weights, then the sigmoid"
          given={<>A model for reviews has learned the weights <em>good</em> +1.5, <em>cold</em> &minus;2 and <em>slow</em> &minus;1.2. All other words have the weight 0, and the constant is 0.2. What&rsquo;s the score of &ldquo;the soup was good the cake was good the tea was cold&rdquo;? What probability of &ldquo;happy&rdquo; does that give?</>}
          read={<>Turn the text into counts, then use the formula of a straight-line model.</>}
          plan={<>Only words with a weight matter, so count those three and nothing else. The score goes into the sigmoid to become a probability.</>}
          steps={[
            { do: <>Count the words that have a weight. <em>Good</em> comes up twice, <em>cold</em> once, <em>slow</em> not at all.</>, math: r`x_{\text{good}} = 2, \qquad x_{\text{cold}} = 1, \qquad x_{\text{slow}} = 0` },
            { do: <>Multiply each count by its weight, and add the constant.</>, math: r`0.2 + 2\cdot 1.5 + 1\cdot(-2) + 0\cdot(-1.2) = 0.2 + 3 - 2 = 1.2` },
            { do: <>Put the score into the sigmoid.</>, math: r`\frac{1}{1 + e^{-1.2}} = \frac{1}{1 + 0.301} \approx 0.769` },
          ]}
          answer={<>The score is 1.2, and the model gives a probability of about 77% for a happy guest.</>}
          check={<>Two good things against one bad thing, so &ldquo;rather happy, but not sure&rdquo; is plausible. A score above 0 always gives more than 50%.</>}
          trap={<>Don&rsquo;t count <em>good</em> only once because it&rsquo;s the same word. The row holds how often it comes up.</>}
        />

        <Worked
          n={2} accent={BLUE} verify="12, 2, 0"
          title="Which word makes this message special?"
          technique="count times rarity, one word at a time"
          given={<>You have 64 messages. In one of them, <em>refund</em> stands 3 times, <em>please</em> twice and <em>the</em> 5 times. Over all messages, <em>refund</em> is in 4 of them, <em>please</em> in 32 and <em>the</em> in all 64. What are the three weights?</>}
          read={<>TF-IDF with numbers that are powers of two, so you don&rsquo;t need a calculator.</>}
          plan={<>For each word, halve 64 until you reach the number of messages that contain it. The number of steps is the rarity. Then multiply by the count.</>}
          steps={[
            { do: <><em>Refund</em>: from 64 to 4 it takes four halvings (32, 16, 8, 4).</>, math: r`3 \cdot \log_2\tfrac{64}{4} = 3 \cdot 4 = 12` },
            { do: <><em>Please</em>: one halving is enough.</>, math: r`2 \cdot \log_2\tfrac{64}{32} = 2 \cdot 1 = 2` },
            { do: <><em>The</em>: it&rsquo;s everywhere, so there&rsquo;s nothing to halve.</>, math: r`5 \cdot \log_2\tfrac{64}{64} = 5 \cdot 0 = 0` },
          ]}
          answer={<>12 for <em>refund</em>, 2 for <em>please</em>, and 0 for <em>the</em>.</>}
          check={<>Sort by count, and the order is the, refund, please. Sort by weight, and it&rsquo;s refund, please, the. If somebody asked you what this message is about, you&rsquo;d say refund.</>}
          trap={<>The rarity needs the number of <em>messages</em> with the word. That <em>refund</em> stands 3 times in this one message belongs to the count, and it must not enter the rarity as well.</>}
        />

        <Worked
          n={3} accent={BLUE} verify="sqrt(20), sqrt(2), 1, 0.8"
          title="The nearest text is the wrong one"
          technique="compare directions, not tips"
          given={<>A question has the counts <M>{r`q = (1, 2, 0)`}</M>. Two answers are on file: <M>{r`A = (3, 6, 0)`}</M> and <M>{r`B = (0, 2, 1)`}</M>. Work out both distances and both cosines. Which answer fits?</>}
          read={<>The same comparison in two ways, to see where they disagree.</>}
          plan={<>Distance is the obvious way. But look at A first: it&rsquo;s exactly 3 times q. So it must be about the same thing, only longer.</>}
          parts={[
            { title: <>Distances</>, steps: [
              { do: <>Subtract, square, add up, take the root. For A:</>, math: r`\sqrt{(3-1)^2 + (6-2)^2 + 0} = \sqrt{4 + 16} = \sqrt{20} \approx 4.47` },
              { do: <>For B:</>, math: r`\sqrt{(0-1)^2 + (2-2)^2 + (1-0)^2} = \sqrt{1 + 0 + 1} = \sqrt2 \approx 1.41` },
            ], so: <>By distance, B is far nearer.</> },
            { title: <>Cosines</>, steps: [
              { do: <>First the lengths of all three.</>, math: r`|q| = \sqrt{1 + 4} = \sqrt5, \qquad |A| = \sqrt{9 + 36} = \sqrt{45} = 3\sqrt5, \qquad |B| = \sqrt{4 + 1} = \sqrt5` },
              { do: <>For A:</>, math: r`\frac{1\cdot 3 + 2\cdot 6}{\sqrt5\cdot 3\sqrt5} = \frac{15}{15} = 1` },
              { do: <>For B:</>, math: r`\frac{0 + 2\cdot 2 + 0}{\sqrt5\cdot\sqrt5} = \frac45 = 0.8` },
            ], so: <>By angle, A is a perfect match.</> },
          ]}
          answer={<>Distances <M>{r`\sqrt{20}`}</M> and <M>{r`\sqrt2`}</M>, cosines 1 and 0.8. Answer A fits.</>}
          check={<>A uses the same two words as q in the same proportion, 1 to 2. B has lost the first word and brought a new one. The cosine sees that.</>}
          trap={<>A is &ldquo;far away&rdquo; only because it&rsquo;s longer. In a real help desk, answers are always longer than questions, so plain distance would prefer the shortest answers on file.</>}
        />

        <Worked
          n={4} accent={BLUE} verify="32, 36"
          title="Will it fit into memory?"
          technique="count filled places, not all places"
          given={<>You have 50,000 messages, a vocabulary of 80,000 words, and 60 different words in a typical message. How many gigabytes does the full table need, at 8 bytes for a number? And how many megabytes does the sparse one need, at 12 bytes for each place that isn&rsquo;t 0 (8 for the number, 4 for its column)?</>}
          read={<>A calculation you should do before you start any text project.</>}
          plan={<>The full table costs rows times columns. The sparse one costs rows times filled places, and the size of the vocabulary plays no part in it.</>}
          steps={[
            { do: <>Full table: rows times columns times 8 bytes. A gigabyte is a billion bytes.</>, math: r`50\,000 \cdot 80\,000 \cdot 8 = 32\,000\,000\,000 \ \to\ 32 \text{ GB}` },
            { do: <>Sparse table: rows times filled places times 12 bytes. A megabyte is a million bytes.</>, math: r`50\,000 \cdot 60 \cdot 12 = 36\,000\,000 \ \to\ 36 \text{ MB}` },
          ]}
          answer={<>32 gigabytes against 36 megabytes.</>}
          check={<>The full table has <M>{r`80\,000/60 \approx 1333`}</M> times as many places, and each costs 8 instead of 12 bytes. <M>{r`1333 \cdot 8/12 \approx 889`}</M>, and 32,000 divided by 36 is about 889 too.</>}
          trap={<>One command that turns the sparse table into a full one, and your program stops. It usually hides in a step that wants to subtract the mean.</>}
        />

        <Callout color={BLUE} title="Before you go on">
          <p style={{ marginBottom: 0 }}>
            The three answers worth knowing by heart: why rarity needs a logarithm (<Link href={`${R}/rare-words`} style={link}>halvings</Link>), why angles beat distances (<Link href={`${R}/the-angle`} style={link}>long texts</Link>), and what no amount of counting can see. That last one is the next chapter.
          </p>
        </Callout>

        <Practice problems={COUNT_PROBLEMS} accent={BLUE} />
      </div>

      <PrevNext prev={{ href: "/learn/text-as-numbers/the-angle", label: "The angle between two texts" }} next={{ href: "/learn/text-as-numbers/word-order", label: "Word order is gone" }} />
    </article>
  );
}
