import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { FastRoute } from "@/components/FastRoute";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { VECTOR_PROBLEMS } from "@/content/language/vectors";

export const metadata = {
  title: "Word vectors by hand — Manifold",
  description:
    "Windows, surprises, softmax probabilities, one step of negative sampling, and a word sum, all with numbers small enough for paper. Four worked examples, then fourteen problems in three bands with complete solutions.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/text-as-numbers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function VectorsByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Language & sequences", "Practice"]}
        title={<>Word vectors by hand</>}
        intro={<>Two words, a few counts, two numbers for each vector. That&rsquo;s enough to do by hand what a program does with billions of words.</>}
      />

      <div className="lesson">
        <h2>The four things you need</h2>
        <p>
          <strong>1. The surprise of a pair.</strong> Out of <M>N</M> pairs of neighbours, one word is in <M>a</M>, the other in <M>b</M>, and together they&rsquo;re in <M>k</M>. Compare with chance:
        </p>
        <MathBlock>{r`\text{expected} = \frac{a\,b}{N}, \qquad \text{surprise} = \log_2\frac{k}{\text{expected}}`}</MathBlock>
        <p>
          <strong>2. The guess of a neighbour.</strong> Take the dot product of the centre word with every candidate, raise e to it, and divide by the sum of all of them. The loss is minus the logarithm of the probability that the true neighbour got.
        </p>
        <p>
          <strong>3. A yes-or-no question.</strong> With wrong pairs, each pair gets <M>{r`p = 1/(1 + e^{-c\cdot o})`}</M>. The error is <M>{r`p - 1`}</M> for a true pair and <M>p</M> for a made-up one. Then both vectors move by minus the learning rate, times the error, times <em>the other vector</em>:
        </p>
        <MathBlock>{r`o \leftarrow o - \eta\,(p - t)\,c, \qquad c \leftarrow c - \eta\,(p - t)\,o \qquad (t = 1 \text{ if real, else } 0)`}</MathBlock>
        <p>
          <strong>4. Comparing directions.</strong> The cosine, as with counts. But now numbers may be negative, so it can go down to &minus;1.
        </p>

        <FastRoute
          accent={BLUE}
          moves={[
            [<>&ldquo;Do these two words belong together?&rdquo;</>, <>First the expected number, <M>{r`ab/N`}</M>. Then count the doublings from there to what was counted.</>],
            [<>&ldquo;Which probability does the model give?&rdquo;</>, <>e to the dot products, add up, divide. Dot products like <M>{r`\ln 3`}</M> are there to make it easy.</>],
            [<>&ldquo;What happens in one step?&rdquo;</>, <>A true pair is pulled together, a wrong pair pushed apart, each by its error times the other vector.</>],
            [<>&ldquo;a is to b as c is to&hellip;&rdquo;</>, <><M>{r`b - a + c`}</M>, then the largest cosine.</>],
          ]}
          heart={[<>A dot product of 0 gives <M>{r`p = \tfrac12`}</M>.</>, <>At most d vectors with d numbers can be pairwise at right angles.</>]}
          careful={[<>Use the old values of both vectors for a step, not one that has already moved.</>, <>Close vectors mean &ldquo;used alike&rdquo;, and opposites are used alike.</>]}
        />

        <h2>Four worked examples</h2>

        <Worked
          n={1} accent={BLUE} verify="2, 3"
          title="Butter and bread"
          technique="count the doublings from chance to what you saw"
          given={<>A text gives 1,024 pairs of neighbours. <em>Butter</em> is in 64 of them, <em>bread</em> in 32, and the two stand together 16 times. How often would they meet by chance, and how large is the surprise?</>}
          read={<>A plain use of the first formula.</>}
          plan={<>Work out the expected number first. It&rsquo;s the one that people forget, and without it the 16 says nothing.</>}
          steps={[
            { do: <>The expected number is the product of the two totals, divided by all pairs.</>, math: r`\frac{64 \cdot 32}{1024} = \frac{2048}{1024} = 2` },
            { do: <>They really met 16 times. Divide by the expected number.</>, math: r`\frac{16}{2} = 8` },
            { do: <>Take the logarithm: 8 is three doublings.</>, math: r`\log_2 8 = 3` },
          ]}
          answer={<>2 meetings by chance, and a surprise of 3 bits.</>}
          check={<>Half of all the pairs with <em>bread</em> are with <em>butter</em> (16 of 32). In the whole text, <em>butter</em> is only in 1 of 16 pairs. From 1/16 to 1/2 it takes three doublings.</>}
          trap={<>Don&rsquo;t divide 16 by 1,024 and call that the strength of the pair. That share is small for every pair in the world.</>}
        />

        <Worked
          n={2} accent={BLUE} verify="1/4, 2"
          title="What the model expects next to tea"
          technique="e to the dot products, divided by their sum"
          given={<>The centre word <em>tea</em> has these dot products: 0 with <em>engine</em>, <M>{r`\ln 2`}</M> with <em>cup</em>, <M>{r`\ln 5`}</M> with <em>hot</em>. No other words exist. The true neighbour in the text was <em>cup</em>. Which probability had the model given to it, and how large is the loss in bits?</>}
          read={<>One guess of a skip-gram model with a vocabulary of three.</>}
          plan={<>Softmax first, then the surprise at the true one. The other two matter only through the sum.</>}
          steps={[
            { do: <>Raise e to each of the three dot products.</>, math: r`e^0 = 1, \qquad e^{\ln 2} = 2, \qquad e^{\ln 5} = 5` },
            { do: <>Add them up, and divide the one for <em>cup</em> by the sum.</>, math: r`\frac{2}{1 + 2 + 5} = \frac28 = \frac14` },
            { do: <>The loss is the surprise at an event with probability 1/4.</>, math: r`-\log_2\tfrac14 = 2` },
          ]}
          answer={<>Probability 1/4, loss 2 bits.</>}
          check={<>The model&rsquo;s favourite was <em>hot</em> with 5/8. If <em>hot</em> had been the true neighbour, the loss would have been only <M>{r`\log_2(8/5) \approx 0.68`}</M>. Being wrong about something you rated low costs more.</>}
        />

        <Worked
          n={3} accent={BLUE} verify="0.2, 1, 1, -0.2"
          title="One step of learning, with one wrong pair"
          technique="move by the error times the other vector"
          given={<>The centre word is <M>{r`c = (1, 0)`}</M>. Its true neighbour is <M>{r`o = (0, 1)`}</M>, and a made-up one is <M>{r`n = (0, 2)`}</M>. The learning rate is 0.4. Where are <M>o</M> and <M>c</M> after one step? (Give the two numbers of <M>o</M>, then those of <M>c</M>.)</>}
          read={<>One step of negative sampling, with old values on the right-hand sides.</>}
          plan={<>You need two probabilities, two errors, and then three moves. The centre word is pulled by its true neighbour <em>and</em> pushed by the wrong one, so its two moves are added up. Never use an already moved vector.</>}
          parts={[
            { title: <>The errors</>, steps: [
              { do: <>Both dot products are 0, because c has only a first number and the others only a second one.</>, math: r`c\cdot o = 0, \qquad c\cdot n = 0` },
              { do: <>So the model says one half for both pairs.</>, math: r`p_o = p_n = \frac{1}{1 + e^0} = \frac12` },
              { do: <>The true pair should be 1, the wrong one 0.</>, math: r`p_o - 1 = -\tfrac12, \qquad p_n - 0 = \tfrac12` },
            ], so: <>The errors are &minus;0.5 and 0.5.</> },
            { title: <>The moves</>, steps: [
              { do: <>The true neighbour moves by minus the rate, times its error, times c.</>, math: r`o = (0, 1) - 0.4\cdot(-0.5)\cdot(1, 0) = (0, 1) + (0.2, 0) = (0.2,\ 1)` },
              { do: <>For the centre word, first add up the two errors, each times its vector.</>, math: r`-0.5\cdot(0, 1) + 0.5\cdot(0, 2) = (0, -0.5) + (0, 1) = (0,\ 0.5)` },
              { do: <>Then take the step.</>, math: r`c = (1, 0) - 0.4\cdot(0,\ 0.5) = (1,\ -0.2)` },
            ], so: <>o is now (0.2, 1), and c is (1, &minus;0.2).</> },
          ]}
          answer={<><M>{r`o = (0.2, 1)`}</M> and <M>{r`c = (1, -0.2)`}</M>.</>}
          check={<>Both true and wrong neighbour lie in the same direction, straight up. The wrong one is longer, so its push is stronger than the pull, and c moves <em>down</em>, away from both. That looks odd for the true pair. But o has moved towards c, and in the next steps the two wrong and right directions separate.</>}
          trap={<>If you first move o and then use the new o for c, you get slightly different numbers. All three moves belong to the same moment.</>}
        />

        <Worked
          n={4} accent={BLUE} verify="4, 3, 0.9995, 0.922"
          title="A word sum, and who really wins it"
          technique="b minus a plus c, then compare directions"
          given={<>In two dimensions: <em>walk</em> <M>{r`= (1, 1)`}</M>, <em>walked</em> <M>{r`= (1, 3)`}</M>, <em>jump</em> <M>{r`= (4, 1)`}</M>, <em>jumped</em> <M>{r`= (5, 4)`}</M>. Work out <em>walked</em> &minus; <em>walk</em> + <em>jump</em>. What&rsquo;s its cosine with <em>jumped</em>, and with <em>jump</em>?</>}
          read={<>The famous sum with numbers you can check, and a look at the closest rival.</>}
          plan={<>Add and subtract number by number. Then compute both cosines, because the answer is the word with the larger one. The word <em>jump</em> went into the sum, so it&rsquo;s bound to be close.</>}
          steps={[
            { do: <>Take the arrow from <em>walk</em> to <em>walked</em> and attach it to <em>jump</em>.</>, math: r`(1, 3) - (1, 1) + (4, 1) = (0, 2) + (4, 1) = (4, 3)` },
            { do: <>The cosine with <em>jumped</em>:</>, math: r`\frac{4\cdot 5 + 3\cdot 4}{5\cdot\sqrt{41}} = \frac{32}{5\sqrt{41}} \approx 0.9995` },
            { do: <>The cosine with <em>jump</em>:</>, math: r`\frac{4\cdot 4 + 3\cdot 1}{5\cdot\sqrt{17}} = \frac{19}{5\sqrt{17}} \approx 0.922` },
          ]}
          answer={<>The result is (4, 3). It fits <em>jumped</em> with 0.9995 and <em>jump</em> with 0.922, so <em>jumped</em> wins.</>}
          check={<>Look at the slopes: the result rises 3 for every 4 to the right, that&rsquo;s 0.75, and <em>jumped</em> rises 0.8. For <em>jump</em> it&rsquo;s 0.25. So <em>jumped</em> has to be closer.</>}
          trap={<>The result doesn&rsquo;t have to <em>equal</em> any word. You always take the nearest one, and there is always a nearest one, even if the sum makes no sense at all. So look at the cosine too, and not only at the winner.</>}
        />

        <Callout color={BLUE} title="If you only remember one line">
          <p style={{ marginBottom: 0 }}>
            Counting with surprises, squeezing, and predicting with wrong pairs are three roads to the same thing: vectors whose dot product says how much more often two words meet than chance would have it. The argument is on the page about <Link href={`${R}/wrong-pairs`} style={link}>wrong pairs</Link>.
          </p>
        </Callout>

        <Practice problems={VECTOR_PROBLEMS} accent={BLUE} />
      </div>

      <PrevNext prev={{ href: "/learn/text-as-numbers/sums-with-words", label: "Sums with words, honestly" }} next={{ href: "/learn/text-as-numbers/the-embedding-layer", label: "The embedding layer" }} />
    </article>
  );
}
