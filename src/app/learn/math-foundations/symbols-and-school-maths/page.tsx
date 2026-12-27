import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { FastRoute } from "@/components/FastRoute";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { SumSignLab } from "@/components/labs/SumSignLab";
import { CALCULUS_SETUP } from "@/lib/runtimeSetup";
import { SCHOOL_PROBLEMS } from "@/content/math/school";

export const metadata = {
  title: "Symbols and school maths — Manifold",
  description:
    "How to read a formula aloud, and the school maths every later page leans on: the sum sign, powers and roots, logs, squares and quadratics, sine and cosine. A lab that counts out a sum, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function SymbolsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Math foundations", "Beginner"]}
        title={<>Symbols and school maths</>}
        intro={<>You open a page and there&rsquo;s a Σ, a hat on a y and three Greek letters. Nobody told you how to say them, let alone what they do. This page does.</>}
      />

      <div className="lesson">
        <p>
          Use it as a toolbox. Read it once, do the problems that look hard, and come back when a later page uses something you&rsquo;ve forgotten.
        </p>

        <h2>Read it aloud</h2>
        <p>A formula is a sentence. If you can say it, you&rsquo;re halfway to understanding it.</p>
        <Table head={["sign", "say", "for example"]} rows={SIGNS} />
        <p>And the Greek letters you&rsquo;ll meet most, with their usual job:</p>
        <Table head={["letter", "name", "usually stands for"]} rows={GREEK} />

        <h2>The sum sign is a loop</h2>
        <p>The Σ means &ldquo;add up&rdquo;. The rest says what, and for which numbers:</p>
        <MathBlock>{r`\sum_{i=1}^{4} i^2 = 1^2 + 2^2 + 3^2 + 4^2 = 30.`}</MathBlock>
        <p>
          Below the sign is the counter and where it starts. Above is where it stops, and that number still counts. Behind it is what you add in each step. In code it&rsquo;s{" "}
          <code>for i in range(1, 5): total += i**2</code>. If no numbers are given, as in <M>{r`\sum x_i`}</M>, take the whole list.
        </p>

        <PredictPrompt
          accent={LIME}
          prompt={<>What is <M>{r`\displaystyle\sum_{i=1}^{10} 3`}</M>?</>}
          options={["3", "30", "13", "55"]}
          nudge="Locked in. In the lab choose “add up 3”, and raise the top number one step at a time."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Raise the top number for &ldquo;add up 2i − 1&rdquo; and write down the totals. What kind of numbers are they? Press Rearrange to see why. Then do the same for &ldquo;add up i&rdquo;. Last, choose 3. There&rsquo;s no{" "}
            <M>i</M> in it, so what does the sign do?</>}
          insight={<>The totals are 1, 4, 9, 16: each odd number wraps round the square before it. The staircase of <M>{r`1 + 2 + \cdots + n`}</M> fits together with a copy of itself to a rectangle, <M>n</M> by{" "}
            <M>{r`n + 1`}</M>. And a 3 is simply added once in every step, so ten steps make 30.</>}
        >
          <SumSignLab />
        </LabFrame>

        <p>Three things you may do with a sum, because adding works in any order:</p>
        <ul>
          <li><strong>Split it.</strong> <M>{r`\sum(a_i + b_i) = \sum a_i + \sum b_i`}</M>.</li>
          <li><strong>Take a common factor out.</strong> <M>{r`\sum 5a_i = 5\sum a_i`}</M>.</li>
          <li><strong>Count a constant.</strong> From 1 to <M>n</M>, <M>{r`\sum c = nc`}</M>.</li>
        </ul>
        <p>
          You may <em>not</em> split a product. For the lists <M>{r`(1, 1)`}</M> and <M>{r`(1, 1)`}</M>, <M>{r`\sum a_ib_i = 1 + 1 = 2`}</M>, but <M>{r`\sum a_i \cdot \sum b_i = 2 \cdot 2 = 4`}</M>. Two sums are worth
          knowing by heart:
        </p>
        <MathBlock>{r`1 + 2 + \cdots + n = \frac{n(n + 1)}{2}, \qquad 1^2 + 2^2 + \cdots + n^2 = \frac{n(n + 1)(2n + 1)}{6}.`}</MathBlock>
        <p>
          A <M>{r`\prod`}</M> works in the same way, and multiplies: <M>{r`\prod_{i=1}^{4} i = 1 \cdot 2 \cdot 3 \cdot 4 = 24`}</M>.
        </p>

        <h2>Powers and roots</h2>
        <p>
          <M>{r`2^3 \cdot 2^4`}</M> is three twos times four twos, so seven of them: <M>{r`2^7`}</M>. Every rule for powers comes from counting like that:
        </p>
        <Table head={["rule", "with numbers"]} rows={[
          [<M key="a">{r`a^m \cdot a^n = a^{m+n}`}</M>, <M key="b">{r`2^3 \cdot 2^4 = 2^7 = 128`}</M>],
          [<M key="a">{r`(a^m)^n = a^{mn}`}</M>, <M key="b">{r`(2^3)^2 = 2^6 = 64`}</M>],
          [<M key="a">{r`(ab)^n = a^nb^n`}</M>, <M key="b">{r`6^2 = 2^2 \cdot 3^2 = 36`}</M>],
          [<M key="a">{r`a^0 = 1`}</M>, <span key="b">one factor less each time: <M>{r`2^2 = 4,\ 2^1 = 2,\ 2^0 = 1`}</M></span>],
          [<M key="a">{r`a^{-n} = \tfrac{1}{a^n}`}</M>, <span key="b">and on: <M>{r`2^{-1} = \tfrac12,\ 2^{-2} = \tfrac14`}</M></span>],
          [<M key="a">{r`a^{1/n} = \sqrt[n]{a}`}</M>, <span key="b"><M>{r`9^{1/2} = 3`}</M>, since <M>{r`9^{1/2} \cdot 9^{1/2} = 9^1`}</M></span>],
        ]} />
        <p>
          A power like <M>{r`8^{2/3}`}</M> is both at once. Take the root first, because it keeps the numbers small: <M>{r`\sqrt[3]{8} = 2`}</M>, and <M>{r`2^2 = 4`}</M>.
        </p>

        <h2>A log asks: which power?</h2>
        <p>
          <M>{r`\log_2 8`}</M> is the answer to &ldquo;2 to which power is 8?&rdquo;. That&rsquo;s 3. The small number is the base. In machine learning a log without a base, and <M>{r`\ln`}</M>, both have the base{" "}
          <M>{r`e \approx 2.718`}</M>. Since a log is an exponent, it inherits the rules for exponents:
        </p>
        <MathBlock>{r`\ln(ab) = \ln a + \ln b, \qquad \ln\frac ab = \ln a - \ln b, \qquad \ln(a^k) = k\ln a, \qquad \log_b a = \frac{\ln a}{\ln b}.`}</MathBlock>
        <p>
          The third one is the reason why logs are everywhere: it brings an exponent down, where you can get at it. To solve <M>{r`2^t = 10`}</M>, take the log on both sides. Then <M>{r`t\ln 2 = \ln 10`}</M>, and{" "}
          <M>{r`t = \tfrac{2.3026}{0.6931} = 3.32`}</M>. The last rule lets you find any log with the <M>{r`\ln`}</M> key alone. And <M>{r`\ln 1 = 0`}</M>, because <M>{r`e^0 = 1`}</M>.
        </p>

        <Quiz
          quick accent={LIME}
          questions={[
            { q: <>What is <M>{r`\log_3 \tfrac19`}</M>?</>, options: ["3", "−2", "1/3", "It doesn't exist"], answer: 1, explain: <><M>{r`3^{-2} = \tfrac19`}</M>. A log can be negative. What it can&rsquo;t do is take 0 or a negative number, because no power of 3 is 0 or less.</> },
            { q: <>Which one is <M>{r`\ln(x^2 + 1)`}</M>?</>, options: [<M key="a">{r`2\ln x + \ln 1`}</M>, <M key="b">{r`\ln x^2 \cdot \ln 1`}</M>, <>It can&rsquo;t be split</>], answer: 2, explain: <>Logs split products, never sums. Test it with <M>{r`x = 1`}</M>: the left is <M>{r`\ln 2`}</M>, and the first answer gives 0.</> },
          ]}
        />

        <h2>Squares, and equations with a square</h2>
        <MathBlock>{r`(a + b)^2 = a^2 + 2ab + b^2, \qquad (a - b)^2 = a^2 - 2ab + b^2, \qquad (a - b)(a + b) = a^2 - b^2.`}</MathBlock>
        <p>
          The middle term <M>{r`2ab`}</M> is the one that gets forgotten. The third formula is a trick for the head: <M>{r`101 \cdot 99 = 100^2 - 1^2 = 9999`}</M>.
        </p>
        <p>
          <strong>Completing the square</strong> uses the first formula backwards. In <M>{r`x^2 - 6x + 5`}</M>, half of −6 is −3. And <M>{r`(x - 3)^2`}</M> is <M>{r`x^2 - 6x + 9`}</M>, which is 4 too many:
        </p>
        <MathBlock>{r`x^2 - 6x + 5 = (x - 3)^2 - 4.`}</MathBlock>
        <p>
          Now you see everything at once. The lowest value is −4, at <M>{r`x = 3`}</M>. And it&rsquo;s 0 where <M>{r`(x - 3)^2 = 4`}</M>, so at 1 and 5. Do the same with letters, and you get the formula for{" "}
          <M>{r`ax^2 + bx + c = 0`}</M>:
        </p>
        <MathBlock>{r`x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}.`}</MathBlock>
        <p>
          If what&rsquo;s under the root is positive, there are two solutions. If it&rsquo;s 0, there&rsquo;s one, and if it&rsquo;s negative, there&rsquo;s none among the real numbers. When <M>{r`a = 1`}</M>, the two solutions{" "}
          <strong>add up to <M>{r`-b`}</M> and multiply to <M>c</M></strong>. So for <M>{r`x^2 - 7x + 12 = 0`}</M> look for two numbers with the sum 7 and the product 12. That&rsquo;s 3 and 4.
        </p>

        <h2>Sine and cosine</h2>
        <p>
          Walk round a circle with radius 1, starting on the right. After an angle <M>x</M> you&rsquo;re at a point. How far right it is, that&rsquo;s <M>{r`\cos x`}</M>. How high it is, that&rsquo;s <M>{r`\sin x`}</M>:
        </p>
        <Circle />
        <Table head={["angle", "in radians", "sin", "cos"]} rows={ANGLES.map(([d, q, s, c]) => [d, <M key="q">{q}</M>, <M key="s">{s}</M>, <M key="c">{c}</M>])} />
        <p>
          You don&rsquo;t have to memorise ten numbers. The sines are <M>{r`\tfrac{\sqrt0}{2}, \tfrac{\sqrt1}{2}, \tfrac{\sqrt2}{2}, \tfrac{\sqrt3}{2}, \tfrac{\sqrt4}{2}`}</M>, and the cosines are the same, backwards.
        </p>
        <ul>
          <li>
            <strong>Radians</strong> measure an angle by the way you walked on the circle. All the way round is <M>{r`2\pi`}</M>, so 180° is <M>{r`\pi`}</M>, and 1 radian is about 57°. Calculus uses only radians.
          </li>
          <li>
            <strong>Beyond 90°,</strong> look at the picture. Left of the middle the cosine is negative, and below it the sine is.
          </li>
          <li>
            <strong><M>{r`\sin^2x + \cos^2x = 1`}</M></strong>, always. It&rsquo;s Pythagoras for the point on the circle. (<M>{r`\sin^2x`}</M> means <M>{r`(\sin x)^2`}</M>.)
          </li>
          <li>
            <strong>Twice the angle:</strong> <M>{r`\sin 2x = 2\sin x\cos x`}</M> and <M>{r`\cos 2x = 1 - 2\sin^2x`}</M>.
          </li>
          <li><strong><M>{r`\tan x = \tfrac{\sin x}{\cos x}`}</M></strong>, the steepness of the line from the centre to the point.</li>
        </ul>

        <Callout color={LIME} title="What goes through a sum, and what doesn't">
          <p style={{ marginBottom: 0 }}>
            Most mistakes in algebra are one mistake: pulling something through a plus. <M>{r`\sqrt{9 + 16}`}</M> is 5, and <M>{r`\sqrt9 + \sqrt{16}`}</M> is 7. The same goes for squares, logs, sines and one-overs. Only multiplying by a
            number goes through: <M>{r`3(a + b) = 3a + 3b`}</M>. If you aren&rsquo;t sure about a rule, try it with two easy numbers. It takes ten seconds.
          </p>
        </Callout>

        <p>
          Here’s the ten-second test as a program. It puts 9 and 16 into both sides of a rule, and compares.
        </p>
        <CodeBlock setup={CALCULUS_SETUP} fromScratch={codeSchool} />
        <CodeOutput>{outSchool}</CodeOutput>
        <p>
          Three of the six rules are wrong, and one failure is enough to throw a rule away. (Passing the test with one pair of numbers proves nothing. But the wrong rules almost always fail it.)
        </p>

        <FastRoute
          accent={LIME}
          moves={[
            [<>A long sum with a formula in it</>, <>Split it, take the constants out, and use the two sums you know.</>],
            [<>A sum of differences, or fractions like <M>{r`\tfrac{1}{k(k+1)}`}</M></>, <>Write out the first three terms and the last. Neighbours usually cancel.</>],
            [<>The unknown is in an exponent</>, <>Take the log on both sides.</>],
            [<>The smallest or largest value of a quadratic</>, <>Complete the square, or go straight to <M>{r`x = -\tfrac{b}{2a}`}</M>.</>],
            [<>Something about both solutions, such as <M>{r`p^2 + q^2`}</M></>, <>Don&rsquo;t solve. Use their sum and their product.</>],
            [<>A difference of two squares</>, <><M>{r`(a - b)(a + b)`}</M>, in either direction.</>],
          ]}
          heart={[
            <span key="1"><M>{r`\sum i = \tfrac{n(n+1)}{2}`}</M>, <M>{r`\sum i^2 = \tfrac{n(n+1)(2n+1)}{6}`}</M></span>,
            <span key="2"><M>{r`\ln(ab) = \ln a + \ln b`}</M>, <M>{r`\ln a^k = k\ln a`}</M></span>,
            <span key="3"><M>{r`\sin 30° = \tfrac12`}</M>, <M>{r`\sin 45° = \tfrac{\sqrt2}{2}`}</M>, <M>{r`\sin 60° = \tfrac{\sqrt3}{2}`}</M>, <M>{r`\sin^2x + \cos^2x = 1`}</M></span>,
          ]}
          careful={[
            <span key="1"><M>{r`(a + b)^2`}</M> has a middle term.</span>,
            <span key="2">A minus in an exponent turns the number over. It doesn&rsquo;t make it negative.</span>,
            <span key="3">From 0 to <M>n</M> there are <M>{r`n + 1`}</M> steps, not <M>n</M>.</span>,
          ]}
        />

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="26/3"
          title="Read a formula aloud, then compute it"
          technique="one symbol at a time, from the inside out"
          given={<>For the numbers 2, 4 and 9, work out <M>{r`\displaystyle\frac1n\sum_{i=1}^{n}(x_i - \bar x)^2`}</M>.</>}
          read={<>Aloud: &ldquo;Take each number minus the average. Square it. Add up all of these. Divide by how many there are.&rdquo; It&rsquo;s called the variance.</>}
          plan={<>Start with what stands deepest inside, and work your way out.</>}
          steps={[
            { do: <>There are three numbers, so <M>{r`n = 3`}</M>. The x with a bar is their average.</>, math: r`\bar x = \frac{2 + 4 + 9}{3} = \frac{15}{3} = 5` },
            { do: <>Take each number minus the average.</>, math: r`2 - 5 = -3, \qquad 4 - 5 = -1, \qquad 9 - 5 = 4` },
            { do: <>Square each of these.</>, math: r`(-3)^2 = 9, \qquad (-1)^2 = 1, \qquad 4^2 = 16` },
            { do: <>The Σ says: add them up.</>, math: r`9 + 1 + 16 = 26` },
            { do: <>In front stands <M>{r`\tfrac1n`}</M>, so divide by 3.</>, math: r`\tfrac13 \cdot 26 = \tfrac{26}{3} \approx 8.67` },
          ]}
          answer={<><M>{r`\tfrac{26}{3}`}</M>.</>}
          check={<>The three distances −3, −1 and 4 add up to 0. With the right average they always do.</>}
          trap={<>Adding first and squaring afterwards. That gives <M>{r`0^2 = 0`}</M>, for any numbers at all.</>}
        />

        <Worked
          n={2}
          verify="590"
          title="Twenty terms without adding twenty numbers"
          technique="split the sum and take the constants out"
          given={<>Work out <M>{r`\displaystyle\sum_{i=1}^{20}(3i - 2)`}</M>.</>}
          read={<>The terms are 1, 4, 7 and so on, up to 58.</>}
          plan={<>You could add them one by one. But the term is made of an <M>i</M> and a constant, and you know the sum of each.</>}
          steps={[
            { do: <>Split it into two sums.</>, math: r`\sum_{i=1}^{20}(3i - 2) = \sum_{i=1}^{20}3i - \sum_{i=1}^{20}2` },
            { do: <>Take the 3 out of the first one.</>, math: r`= 3\sum_{i=1}^{20}i - \sum_{i=1}^{20}2` },
            { do: <>The sum of the numbers 1 to 20:</>, math: r`\sum_{i=1}^{20}i = \frac{20 \cdot 21}{2} = 210` },
            { do: <>In the second sum a 2 is added 20 times.</>, math: r`\sum_{i=1}^{20}2 = 20 \cdot 2 = 40` },
            { do: <>Put them together.</>, math: r`3 \cdot 210 - 40 = 630 - 40 = 590` },
          ]}
          answer={<>590.</>}
          check={<>The first term is 1 and the last is 58, so the average term is 29.5. Twenty of them make 590.</>}
          trap={<>Writing <M>{r`3 \cdot 210 - 2`}</M>. The 2 is taken away in every step, not once.</>}
        />

        <Worked
          n={3}
          verify="1.8634"
          title="An unknown in the exponent"
          technique="a log brings it down"
          given={<>Solve <M>{r`3^{2x - 1} = 20`}</M>. Give four decimal places.</>}
          read={<>3 to some power is 20. Since <M>{r`3^2 = 9`}</M> and <M>{r`3^3 = 27`}</M>, the exponent lies between 2 and 3.</>}
          plan={<>Taking the log of both sides brings the exponent down. After that it&rsquo;s an ordinary equation.</>}
          steps={[
            { do: <>Take <M>{r`\ln`}</M> on both sides.</>, math: r`\ln 3^{2x - 1} = \ln 20` },
            { do: <>The exponent comes down in front.</>, math: r`(2x - 1)\ln 3 = \ln 20` },
            { do: <>Divide by <M>{r`\ln 3`}</M>.</>, math: r`2x - 1 = \frac{\ln 20}{\ln 3} = \frac{2.99573}{1.09861} = 2.72683` },
            { do: <>Add 1, and divide by 2.</>, math: r`x = \frac{2.72683 + 1}{2} = 1.8634` },
          ]}
          answer={<><M>{r`x = 1.8634`}</M>.</>}
          check={<>The exponent, 2.727, lies between 2 and 3, as you expected.</>}
          trap={<>Writing <M>{r`\tfrac{\ln 20}{\ln 3} = \ln\tfrac{20}{3}`}</M>. The log of a quotient is a difference of logs. A quotient of logs stays a quotient.</>}
        />

        <Worked
          n={4}
          verify="5, 26"
          title="Which number is closest to all of them?"
          technique="multiply out, collect, complete the square"
          given={<>For which <M>c</M> is <M>{r`(2 - c)^2 + (4 - c)^2 + (9 - c)^2`}</M> smallest, and how small is it?</>}
          read={<>You look for one number that stands in for 2, 4 and 9, with the squared misses as small as possible in total.</>}
          plan={<>Multiplied out it&rsquo;s a quadratic in <M>c</M>. Completing the square shows its lowest point, without any calculus.</>}
          steps={[
            { do: <>Multiply out each square with <M>{r`(a - b)^2 = a^2 - 2ab + b^2`}</M>.</>, math: r`\begin{aligned}(2 - c)^2 &= 4 - 4c + c^2\\ (4 - c)^2 &= 16 - 8c + c^2\\ (9 - c)^2 &= 81 - 18c + c^2\end{aligned}` },
            { do: <>Add the three lines, column by column.</>, math: r`101 - 30c + 3c^2` },
            { do: <>Take the 3 out of the two terms with <M>c</M>.</>, math: r`3(c^2 - 10c) + 101` },
            { do: <>Half of −10 is −5. And <M>{r`(c - 5)^2 = c^2 - 10c + 25`}</M>, so <M>{r`c^2 - 10c`}</M> is that minus 25.</>, math: r`\begin{aligned}3\big((c - 5)^2 - 25\big) + 101 &= 3(c - 5)^2 - 75 + 101\\ &= 3(c - 5)^2 + 26\end{aligned}` },
            { do: <>A square is never negative. So the best you can do is to make the bracket 0.</>, math: r`c = 5, \qquad \text{and the value is } 26` },
          ]}
          answer={<><M>{r`c = 5`}</M>, with the value 26.</>}
          check={<>5 is the average of 2, 4 and 9, and 26 is the sum of squares from the first example.</>}
          trap={<>Forgetting that the 3 also multiplies the −25. Then you&rsquo;d get 76.</>}
        />
        <p>
          This is why averages are everywhere: the average is the number with the smallest total squared miss. Fitting a model with squared error is the same idea, with a line in place of a number.
        </p>

        <Proof title="the two sums, and the sines you know by heart" color={LIME}>
          <p>
            <strong>1 + 2 + … + n.</strong> Write the sum down twice, the second time backwards, and add what stands above each other. Every pair gives <M>{r`n + 1`}</M>, and there are <M>n</M> pairs:
          </p>
          <MathBlock>{r`\begin{aligned}S &= 1 + 2 + \cdots + n\\ S &= n + (n - 1) + \cdots + 1\\ 2S &= n(n + 1)\end{aligned}`}</MathBlock>
          <p>
            <strong>1² + 2² + … + n².</strong> Multiply out <M>{r`(i + 1)^3 - i^3 = 3i^2 + 3i + 1`}</M>, and add this up for <M>i</M> from 1 to <M>n</M>. On the left all neighbours cancel, and{" "}
            <M>{r`(n + 1)^3 - 1`}</M> is left. On the right is what you&rsquo;re looking for:
          </p>
          <MathBlock>{r`(n + 1)^3 - 1 = 3\sum i^2 + 3 \cdot \frac{n(n + 1)}{2} + n.`}</MathBlock>
          <p>Solve for <M>{r`\sum i^2`}</M>, and you get the formula.</p>
          <p>
            <strong>45°.</strong> There, the point on the circle is as far right as it is high. So <M>{r`2\sin^2x = 1`}</M>, and <M>{r`\sin x = \tfrac{1}{\sqrt2} = \tfrac{\sqrt2}{2}`}</M>.
          </p>
          <p>
            <strong>30° and 60°.</strong> Take a triangle with three sides of length 1. All its angles are 60°. Cut it in half from top to bottom. The base of a half is <M>{r`\tfrac12`}</M>, and that&rsquo;s{" "}
            <M>{r`\cos 60°`}</M>. By Pythagoras its height is <M>{r`\sqrt{1 - \tfrac14} = \tfrac{\sqrt3}{2}`}</M>, and that&rsquo;s <M>{r`\sin 60°`}</M>. The angle at the top is 30°, so there the two change places.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Not computing. Each of these looks like a hundred small calculations. Pair the terms up, or write each one as a difference, and nearly all of them cancel.
        </p>
        <Practice accent={LIME} problems={SCHOOL_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations", label: "Why the math, and how to read this" }}
          next={{ href: "/learn/math-foundations/vectors", label: "Vectors, spaces and subspaces" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: everywhere. The sum sign is in every average on the <Link href="/learn/math-foundations/expectation-and-variance" style={link}>expectation page</Link>, and logs turn the many small probabilities of{" "}
          <Link href="/learn/naive-bayes/log-space" style={link}>naive Bayes</Link> into numbers a computer can hold.
        </p>
      </div>
    </article>
  );
}

const cell: React.CSSProperties = { textAlign: "left", padding: "8px 20px 8px 0", verticalAlign: "top", lineHeight: 1.55 };
function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
      <table style={{ borderCollapse: "collapse", fontSize: 15 }}>
        <thead><tr>{head.map((h) => <th key={h} style={{ ...cell, color: "var(--muted)", fontWeight: 500, whiteSpace: "nowrap" }}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((row, i) => <tr key={i} style={{ borderTop: "1px solid var(--border)" }}>{row.map((v, j) => <td key={j} style={cell}>{v}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

const SIGNS: React.ReactNode[][] = [
  [<M key="a">{r`x_i`}</M>, "x i", <>the i-th number of a list. In (4, 7, 9), <M>{r`x_2 = 7`}</M></>],
  [<M key="a">{r`\bar x,\ \hat y`}</M>, "x bar, y hat", <>an average, and an estimate or prediction</>],
  [<M key="a">{r`|x|`}</M>, "size of x", <><M>{r`|-3| = 3`}</M></>],
  [<M key="a">{r`\lVert\mathbf v\rVert`}</M>, "length of v", <>for <M>{r`(3, 4)`}</M> it&rsquo;s 5</>],
  [<M key="a">{r`x \in A`}</M>, "x is in A", <><M>{r`2 \in \{1, 2, 3\}`}</M></>],
  [<M key="a">{r`\{x : x > 3\}`}</M>, "all x with x above 3", <>the colon says &ldquo;with&rdquo;, or &ldquo;such that&rdquo;</>],
  [<M key="a">{r`A \cap B,\ A \cup B`}</M>, "A and B, A or B", <>in both of them, and in at least one of them</>],
  [<M key="a">{r`\mathbb R,\ \mathbb R^3`}</M>, "the real numbers", <>all numbers on the line, and all lists of three of them</>],
  [<M key="a">{r`\Rightarrow`}</M>, "so", <><M>{r`x = 2 \Rightarrow x^2 = 4`}</M>. Not backwards: <M>x</M> could be −2</>],
  [<M key="a">{r`\iff`}</M>, "exactly when", <>works in both directions: <M>{r`2x = 6 \iff x = 3`}</M></>],
  [<M key="a">{r`\approx,\ \to`}</M>, "about, goes to", <><M>{r`\pi \approx 3.14`}</M>, and <M>{r`\tfrac1n \to 0`}</M> for growing <M>n</M></>],
  [<M key="a">{r`n!`}</M>, "n factorial", <><M>{r`4! = 4 \cdot 3 \cdot 2 \cdot 1 = 24`}</M></>],
];
const GREEK: React.ReactNode[][] = [
  [<M key="a">{r`\alpha,\ \beta`}</M>, "alpha, beta", "numbers you choose or look for"],
  [<M key="a">{r`\varepsilon,\ \delta`}</M>, "epsilon, delta", "something small"],
  [<M key="a">{r`\eta`}</M>, "eta", "the learning rate, the length of a step"],
  [<M key="a">{r`\theta`}</M>, "theta", "an angle, or all the parameters of a model"],
  [<M key="a">{r`\lambda`}</M>, "lambda", "an eigenvalue, a rate, or the strength of a penalty"],
  [<M key="a">{r`\mu,\ \sigma`}</M>, "mu, sigma", "a mean and a standard deviation"],
  [<M key="a">{r`\rho`}</M>, "rho", "a correlation"],
  [<M key="a">{r`\Sigma,\ \Pi`}</M>, "capital sigma, capital pi", "add up, multiply. A Σ can also be a covariance matrix"],
];
const ANGLES: [string, string, string, string][] = [
  ["0°", "0", "0", "1"],
  ["30°", r`\tfrac\pi6`, r`\tfrac12`, r`\tfrac{\sqrt3}{2} \approx 0.866`],
  ["45°", r`\tfrac\pi4`, r`\tfrac{\sqrt2}{2} \approx 0.707`, r`\tfrac{\sqrt2}{2}`],
  ["60°", r`\tfrac\pi3`, r`\tfrac{\sqrt3}{2}`, r`\tfrac12`],
  ["90°", r`\tfrac\pi2`, "1", "0"],
];

/** The unit circle, with one point's cosine along the ground and its sine as a height. */
function Circle() {
  const R = 104, cx = 150, cy = 132, a = (50 * Math.PI) / 180, r1 = (v: number) => Math.round(v * 10) / 10;
  const px = r1(cx + R * Math.cos(a)), py = r1(cy - R * Math.sin(a));
  const t = { fontSize: 15.5, fontWeight: 650 };
  return (
    <svg viewBox="0 0 320 264" role="img" aria-label="A circle with radius 1. A point at the angle x is cos x to the right of the centre and sin x above it." style={{ width: "100%", maxWidth: 360, height: "auto", display: "block", margin: "14px auto" }}>
      <path d={`M${cx - 122} ${cy}H${cx + 122}M${cx} ${cy + 122}V${cy - 122}`} stroke="var(--border-strong)" />
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--ink)" strokeWidth={2} />
      <path d={`M${cx} ${cy}L${px} ${py}`} stroke="var(--ink)" strokeWidth={2} />
      <path d={`M${cx + 30} ${cy}A30 30 0 0 0 ${r1(cx + 30 * Math.cos(a))} ${r1(cy - 30 * Math.sin(a))}`} fill="none" stroke="var(--ink)" strokeWidth={1.6} />
      <path d={`M${cx} ${cy}H${px}`} stroke="var(--mark-regression)" strokeWidth={5} />
      <path d={`M${px} ${cy}V${py}`} stroke="var(--mark-neural)" strokeWidth={5} />
      <circle cx={px} cy={py} r={6} fill="var(--mark-fundamentals)" stroke="var(--ink)" strokeWidth={1.5} />
      <text x={cx + 38} y={cy - 12} {...t} fill="var(--ink)">x</text>
      <text x={r1((cx + px) / 2)} y={cy + 20} {...t} textAnchor="middle" fill="var(--c-regression)">cos x</text>
      <text x={px + 9} y={r1((cy + py) / 2) + 5} {...t} fill="var(--c-neural)">sin x</text>
      <text x={cx + 112} y={cy + 19} fontSize={14} fill="var(--muted)">1</text>
      <text x={cx - 122} y={cy + 19} fontSize={14} fill="var(--muted)">−1</text>
    </svg>
  );
}

const codeSchool = `def test(rule, left, right):
    "do both sides of the rule give the same number?"
    if abs(left - right) < 0.000001:
        answer = "holds here"
    else:
        answer = "WRONG"
    print(rule, round(left, 3), "and", round(right, 3), answer)

a = 9
b = 16
root_a = math.sqrt(a)
root_b = math.sqrt(b)
test("root(ab) = root a times root b:   ", math.sqrt(a * b), root_a * root_b)
test("root(a + b) = root a + root b:    ", math.sqrt(a + b), root_a + root_b)
test("ln(ab) = ln a + ln b:             ", math.log(a * b), math.log(a) + math.log(b))
test("ln(a + b) = ln a + ln b:          ", math.log(a + b), math.log(a) + math.log(b))
test("(a + b)^2 = a^2 + b^2:            ", (a + b)**2, a**2 + b**2)
test("(a + b)^2 = a^2 + 2ab + b^2:      ", (a + b)**2, a**2 + 2 * a * b + b**2)

# the sum of 3i - 2 for i = 1 to 20, the way you'd read it aloud
total = 0
for i in range(1, 21):
    total = total + (3 * i - 2)
print("the sum:", total)`;

const outSchool = `root(ab) = root a times root b:    12.0 and 12.0 holds here
root(a + b) = root a + root b:     5.0 and 7.0 WRONG
ln(ab) = ln a + ln b:              4.97 and 4.97 holds here
ln(a + b) = ln a + ln b:           3.219 and 4.97 WRONG
(a + b)^2 = a^2 + b^2:             625 and 337 WRONG
(a + b)^2 = a^2 + 2ab + b^2:       625 and 625 holds here
the sum: 590`;
