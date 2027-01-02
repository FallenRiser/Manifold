import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { Backlinks } from "@/components/Backlinks";
import { FastRoute } from "@/components/FastRoute";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { GATE_PROBLEMS } from "@/content/language/gates";

export const metadata = {
  title: "Gates by hand — Manifold",
  description:
    "One step of an LSTM and of a GRU, from scores to gates to memory, counting their weights, and how long a memory lasts with a given bias. Four worked examples, then fourteen problems in three bands with complete solutions.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function GatesByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Practice"]}
        title={<>Gates by hand</>}
        intro={<>Behind the frightening diagram there are five small sums. Do them once with your own pencil, and an LSTM is a memory with three taps.</>}
      />

      <div className="lesson">
        <h2>Four lines to know by heart</h2>
        <p>A gate is a sigmoid, so it lies between 0 and 1. For logarithms it&rsquo;s easy to work out:</p>
        <MathBlock>{r`\sigma(z) = \frac{1}{1 + e^{-z}}, \qquad \sigma(0) = \tfrac12, \qquad \sigma(\ln 3) = \tfrac34, \qquad \sigma(-z) = 1 - \sigma(z)`}</MathBlock>
        <p>The LSTM keeps a share of the old and adds a share of the new. What it shows is a third step:</p>
        <MathBlock>{r`c_t = f\,c_{t-1} + i\,\tilde c, \qquad h_t = o\,\tanh(c_t)`}</MathBlock>
        <p>The GRU has one gate for both, so the result is a weighted mean:</p>
        <MathBlock>{r`h_t = z\,h_{t-1} + (1 - z)\,\tilde h`}</MathBlock>
        <p>And the number of weights, for words of e numbers and a state of d, is a number of equal parts:</p>
        <MathBlock>{r`\text{one part} = e\,d + d^2 + d, \qquad \text{plain }1,\quad \text{GRU }3,\quad \text{LSTM }4`}</MathBlock>

        <FastRoute
          accent={BLUE}
          moves={[
            [<>&ldquo;One step of an LSTM&rdquo;</>, <>Keep, add, then show. Three lines, always in this order.</>],
            [<>&ldquo;One step of a GRU&rdquo;</>, <>A weighted mean. If your result doesn&rsquo;t lie between the old state and the offer, there&rsquo;s a mistake.</>],
            [<>&ldquo;How far is the gate open?&rdquo;</>, <>If the score is a logarithm: <M>{r`\sigma(\ln a) = \frac{a}{a + 1}`}</M>. So ln 4 gives four fifths, ln 9 nine tenths.</>],
            [<>&ldquo;Which bias gives this gate?&rdquo;</>, <>The logarithm of &ldquo;open over shut&rdquo;. For 0.9 that&rsquo;s ln 9.</>],
            [<>&ldquo;How many weights?&rdquo;</>, <><M>{r`d\,(e + d + 1)`}</M> for one part. Times 1, 3 or 4.</>],
            [<>&ldquo;How much of the gradient gets through?&rdquo;</>, <>Along the memory, the product of the forget gates.</>],
          ]}
          heart={[<>A forget gate of 1 forgets nothing.</>, <><M>{r`\sigma(0) = \tfrac12`}</M>, and <M>{r`\sigma(-z) = 1 - \sigma(z)`}</M>.</>]}
          careful={[<>Don&rsquo;t squash the memory before storing it. Only what&rsquo;s shown is squashed.</>, <>&ldquo;73% open&rdquo; means 73% at <em>each</em> step.</>]}
        />

        <h2>Four worked examples</h2>

        <Worked
          n={1} accent={BLUE} verify="2, 0.482"
          title="One step of an LSTM"
          technique="first the memory, then what's shown"
          given={<>A memory cell holds 3. At this word the forget gate is &frac12;, the input gate is 1, the new content is &frac12;, and the output gate is &frac12;. What does the cell hold afterwards, and what does it show? (<M>{r`\tanh 2 = 0.964`}</M>)</>}
          read={<>All gates are given, so only the last two lines of the LSTM are needed.</>}
          plan={<>Two separate sums. The memory comes first, because what&rsquo;s shown is made from the <em>new</em> memory, not from the old one.</>}
          steps={[
            { do: <>Keep half of the old memory.</>, math: r`\tfrac12\cdot 3 = 1.5` },
            { do: <>Let in all of the new content, and add.</>, math: r`c = 1.5 + 1\cdot\tfrac12 = 2` },
            { do: <>Squash the new memory and show half of it.</>, math: r`h = \tfrac12\cdot\tanh(2) = \tfrac12\cdot 0.964 = 0.482` },
          ]}
          answer={<>It holds 2 and shows 0.482.</>}
          check={<>The memory may be larger than 1, what&rsquo;s shown may not. With an output gate of &frac12;, it can&rsquo;t be more than 0.5.</>}
          trap={<>Don&rsquo;t squash the memory before you store it. The next step starts from 2, not from 0.964.</>}
        />

        <Worked
          n={2} accent={BLUE} verify="3/4, 1/4, 2.5"
          title="From scores to gates to memory"
          technique="logarithms turn sigmoids into fractions"
          given={<>The layers give a score of <M>{r`\ln 3`}</M> for the forget gate and <M>{r`-\ln 3`}</M> for the input gate. The memory holds 4, and the new content is &minus;2 (scaled, so it may be larger than 1 here). How far are the two gates open, and what does the memory hold afterwards?</>}
          read={<>One step earlier than in the first example: the gates have to be worked out.</>}
          plan={<>Put each score into the sigmoid. Because the scores are logarithms, the powers of e become plain numbers.</>}
          steps={[
            { do: <>The forget gate: e to the minus ln 3 is one third.</>, math: r`f = \frac{1}{1 + \frac13} = \frac34` },
            { do: <>The input gate has the opposite score, so it&rsquo;s what&rsquo;s missing to 1.</>, math: r`i = 1 - \tfrac34 = \tfrac14` },
            { do: <>Keep three quarters of the 4, add a quarter of the &minus;2.</>, math: r`c = \tfrac34\cdot 4 + \tfrac14\cdot(-2) = 3 - 0.5 = 2.5` },
          ]}
          answer={<>&frac34;, &frac14;, and a memory of 2.5.</>}
          check={<>Here the two gates happen to add up to 1. So this step is exactly what a GRU does with <M>{r`z = \tfrac34`}</M>, and the result lies between &minus;2 and 4. In an LSTM, nothing forces them to.</>}
        />

        <Worked
          n={3} accent={BLUE} verify="2480, 1860, 620"
          title="Counting the weights"
          technique="count one part and multiply"
          given={<>Words have 10 numbers and the state has 20. How many weights has an LSTM layer? A GRU layer? A plain one? (One bias for each number of each part, no layer for the answer.)</>}
          read={<>The three differ only in the number of equal parts.</>}
          plan={<>A gate and an offer have the same tables. Count one of them.</>}
          steps={[
            { do: <>One part: from the word, from the old state, and the bias.</>, math: r`10\cdot 20 + 20\cdot 20 + 20 = 620` },
            { do: <>Four parts for the LSTM.</>, math: r`4\cdot 620 = 2480` },
            { do: <>Three for the GRU, one for the plain cell.</>, math: r`3\cdot 620 = 1860, \qquad 620` },
          ]}
          answer={<>2,480, 1,860 and 620.</>}
          check={<>Doubling the state to 40 gives <M>{r`400 + 1600 + 40 = 2040`}</M> for one part. That&rsquo;s more than three times as much. The table from state to state grows with the square and soon outweighs everything else.</>}
        />

        <Worked
          n={4} accent={BLUE} verify="0.731, 0.0436, 0.615"
          title="How long does a memory last?"
          technique="sigmoid for one step, a power for many"
          given={<>Before training, only the bias of the forget gate counts. It&rsquo;s set to 1. How far is the gate open, and what share of the memory is left after 10 steps? What share would it be with a bias of 3?</>}
          read={<>The same gate at every step, so the shares are multiplied.</>}
          plan={<>One sigmoid, then a power of ten. Then the same again with the other bias.</>}
          steps={[
            { do: <>The gate for a bias of 1.</>, math: r`\sigma(1) = \frac{1}{1 + e^{-1}} = \frac{1}{1.368} = 0.731` },
            { do: <>Ten steps.</>, math: r`0.731^{10} = 0.0436` },
            { do: <>With a bias of 3, the gate stands at 0.9526.</>, math: r`0.9526^{10} = 0.615` },
          ]}
          answer={<>0.731, then 4.4%, and with a bias of 3 about 61.5%.</>}
          check={<>From 73% to 95% sounds like a small change. After ten steps, it&rsquo;s the difference between a twentieth and more than half. Small changes near 1 make a large difference if they&rsquo;re repeated.</>}
          trap={<>&ldquo;The gate is 73% open&rdquo; doesn&rsquo;t mean that 73% is left at the end. It means that at <em>each</em> step.</>}
        />

        <h2>Practice</h2>
        <Practice accent={BLUE} problems={GATE_PROBLEMS} />

        <Backlinks items={[{ label: "The three gates of the LSTM", href: `${R}/the-lstm` }, { label: "Sigmoid and saturation", href: "/learn/activation-functions" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/the-gru", label: "The GRU" }} next={{ href: "/learn/recurrent-networks/which-one", label: "RNN, GRU or LSTM, measured" }} />
    </article>
  );
}
