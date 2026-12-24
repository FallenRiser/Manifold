import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/uniform-and-exponential. Recomputed in scripts/alg_cases/expo.py.
const r = String.raw;

export const EXPONENTIAL_PROBLEMS: Problem[] = [
  {
    id: "ue-a1", band: 1,
    statement: <><M>X</M> is uniform on 3 to 9. Find its mean, its variance and <M>{r`P(X > 7)`}</M>.</>,
    answer: r`6,\ \ 3,\ \ \tfrac13`, verify: "6, 3, 1/3",
    solution: (
      <>
        <MathBlock>{r`\frac{3 + 9}{2} = 6, \qquad \frac{6^2}{12} = 3, \qquad \frac{9 - 7}{9 - 3} = \frac13.`}</MathBlock>
        <p><strong>Check:</strong> the standard deviation is 1.73, a bit more than half the distance from the middle to an end. That&rsquo;s right for a flat
          shape.</p>
      </>
    ),
  },
  {
    id: "ue-a2", band: 1,
    statement: <><M>T</M> is exponential with rate 0.5 per hour. Find its mean, its standard deviation, and <M>{r`P(T < 2)`}</M> to four decimal places.</>,
    answer: r`2,\ \ 2,\ \ 0.6321`, verify: "2, 2, 0.6321",
    solution: (
      <>
        <MathBlock>{r`\frac1{0.5} = 2 \text{ hours, twice over}, \qquad P(T < 2) = 1 - e^{-1} = 0.6321.`}</MathBlock>
        <p><strong>Check:</strong> 2 hours is the mean, and an exponential is below its mean 63% of the time, whatever its rate.</p>
      </>
    ),
  },
  {
    id: "ue-a3", band: 1, many: true,
    statement: <><M>T</M> is exponential with rate <M>{r`\lambda`}</M>. Which are true?</>,
    options: opts(<>Its mean equals its standard deviation.</>, <>Its median is smaller than its mean.</>, <>Its density is highest at 0.</>, <><M>T</M> is longer than its mean half of the time.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A: both are <M>{r`\tfrac1\lambda`}</M>. B: <M>{r`\tfrac{\ln 2}{\lambda} = \tfrac{0.693}{\lambda}`}</M>. C: the density starts at{" "}
          <M>{r`\lambda`}</M> and only falls.</p>
        <p><strong>D:</strong> <M>{r`P(T > \tfrac1\lambda) = e^{-1} = 0.368`}</M>. &ldquo;Half of the time&rdquo; belongs to the median.</p>
        <p><strong>Check:</strong> B and D are the same fact. If the mean is above the median, fewer than half the values are above the mean.</p>
      </>
    ),
  },
  {
    id: "ue-a4", band: 1,
    statement: <>A uniform variable has mean 5 and variance 3. Between which two numbers does it lie?</>,
    answer: r`2,\ \ 8`, verify: "2, 8",
    solution: (
      <>
        <MathBlock>{r`\frac{(b-a)^2}{12} = 3 \;\Rightarrow\; b - a = 6, \qquad 5 \pm 3.`}</MathBlock>
        <p><strong>Check:</strong> from 2 to 8, the middle is 5 and <M>{r`36/12 = 3`}</M>.</p>
      </>
    ),
  },
  {
    id: "ue-a5", band: 1,
    statement: <>Half of all lamps of one kind have failed after 3 years, and their lifetimes are exponential. What share still works after 9 years? What is the mean
      lifetime, to three decimal places?</>,
    answer: r`\tfrac18,\ \ 4.328`, verify: "1/8, 4.328",
    solution: (
      <>
        <p>Every 3 years halves what&rsquo;s left, whatever the age: <M>{r`\tfrac12 \cdot \tfrac12 \cdot \tfrac12 = \tfrac18`}</M>. The median is 3, so</p>
        <MathBlock>{r`\mu \ln 2 = 3 \;\Rightarrow\; \mu = \frac{3}{0.6931} = 4.328.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`e^{-9/4.328} = 0.125`}</M>. You never needed the mean for the first part.</p>
      </>
    ),
  },
  {
    id: "ue-b1", band: 2,
    statement: <>A battery lasts an exponential time with a mean of 10 hours. Yours has already run for 10. What is the chance that it runs at least 5 hours more? What
      is the chance that a new one lasts at least 15? Give four decimal places.</>,
    answer: r`0.6065,\ \ 0.2231`, verify: "0.6065, 0.2231",
    solution: (
      <>
        <MathBlock>{r`P(T > 15 \mid T > 10) = e^{-5/10} = 0.6065, \qquad P(T > 15) = e^{-1.5} = 0.2231.`}</MathBlock>
        <p>The first asks only about the 5 hours ahead. The second asks for all 15.</p>
        <p><strong>Check:</strong> <M>{r`P(T > 10) \times 0.6065 = 0.3679 \times 0.6065 = 0.2231`}</M>.</p>
      </>
    ),
  },
  {
    id: "ue-b2", band: 2,
    statement: <>Messages arrive as a Poisson stream at 6 an hour. How many minutes until the second one, on average? What is the chance that the second takes more
      than 20 minutes? Give four decimal places.</>,
    answer: r`20,\ \ 0.4060`, verify: "20, 0.4060",
    solution: (
      <>
        <p>Two gaps of 10 minutes each: 20 minutes. &ldquo;The second is later than 20 minutes&rdquo; means at most one message in 20 minutes, where the count has
          rate 2:</p>
        <MathBlock>{r`e^{-2}(1 + 2) = 0.4060.`}</MathBlock>
        <p><strong>Check:</strong> less than a half at the mean, as for a single gap, but closer to a half than 0.368. Adding waits makes them more symmetric.</p>
      </>
    ),
  },
  {
    id: "ue-b3", band: 2, many: true,
    statement: <><M>A</M> and <M>B</M> are independent exponential waits with rates <M>a</M> and <M>b</M>. Which are true?</>,
    options: opts(<><M>{r`\min(A, B)`}</M> is exponential with rate <M>{r`a + b`}</M>.</>, <M>{r`P(A < B) = \tfrac{a}{a+b}`}</M>, <><M>{r`\max(A, B)`}</M> is exponential.</>, <>Knowing which one came first tells you nothing about when it came.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A and B are the race. D: join the two streams. The times of the joined stream and the colours of its events are independent.</p>
        <p><strong>C fails.</strong> The largest is hardly ever close to 0, since both would have to be. An exponential is most often close to 0.</p>
        <p><strong>Check D:</strong> <M>{r`P(A < B,\ \min > t) = \int_t^\infty ae^{-as}e^{-bs}ds = \tfrac{a}{a+b}\,e^{-(a+b)t}`}</M>, a product.</p>
      </>
    ),
  },
  {
    id: "ue-b4", band: 2,
    statement: <><M>U</M> is uniform on 0 to 1, and <M>{r`Y = 3 + 4U`}</M>. Find the variance of <M>Y</M> and <M>{r`P(Y^2 < 25)`}</M>.</>,
    answer: r`\tfrac43,\ \ \tfrac12`, verify: "4/3, 1/2",
    solution: (
      <>
        <p><M>Y</M> is uniform on 3 to 7. So its variance is <M>{r`\tfrac{16}{12} = \tfrac43`}</M>, and <M>{r`Y^2 < 25`}</M> means <M>{r`Y < 5`}</M>, half of the
          range.</p>
        <p><strong>Check:</strong> <M>{r`4^2 \cdot \tfrac1{12} = \tfrac43`}</M>. The 3 only moves it.</p>
      </>
    ),
  },
  {
    id: "ue-b5", band: 2, many: true,
    statement: <>For which waits is <M>{r`P(T > s + t \mid T > s) = P(T > t)`}</M> for all whole numbers <M>s</M> and <M>t</M>?</>,
    options: opts(<>exponential</>, <>uniform on 0 to 20</>, <>the number of coin flips up to the first head</>, <>exactly 7 minutes, every time</>),
    verify: "A, C",
    solution: (
      <>
        <p>A for all <M>s</M> and <M>t</M>, whole or not. C: after <M>s</M> tails you&rsquo;re back where you started.</p>
        <p><strong>B and D remember.</strong> After 19 minutes the uniform wait has at most one minute left. After 6 minutes the fixed one has exactly 1.</p>
        <p><strong>Check:</strong> C is A rounded up to whole numbers.</p>
      </>
    ),
  },
  {
    id: "ue-b6", band: 2, many: true,
    statement: <><M>T</M> is exponential with mean 1. Which are true?</>,
    options: opts(<><M>T</M> rounded up is geometric with success chance <M>{r`1 - \tfrac1e`}</M>.</>, <><M>{r`2T`}</M> is exponential with mean 2.</>, <><M>{r`T^2`}</M> is exponential.</>, <><M>{r`e^{-T}`}</M> is uniform on 0 to 1.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: <M>{r`P(\lceil T \rceil > k) = P(T > k) = (e^{-1})^k`}</M>. B: <M>{r`P(2T > t) = e^{-t/2}`}</M>. D:{" "}
          <M>{r`P(e^{-T} < u) = P(T > -\ln u) = u`}</M>.</p>
        <p><strong>C:</strong> <M>{r`P(T^2 > t) = e^{-\sqrt t}`}</M>, which falls too slowly for large <M>t</M>.</p>
        <p><strong>Check C another way:</strong> <M>{r`E[T^2] = 2`}</M>, but its standard deviation is{" "}
          <M>{r`\sqrt{4! - 4} = 4.47`}</M>. For an exponential the two would be equal.</p>
      </>
    ),
  },
  {
    id: "ue-b7", band: 2,
    statement: <>Two repairs begin together. Each takes an independent exponential time with a mean of 6 hours. How long until the first is finished, on average? Until
      both are?</>,
    answer: r`3,\ \ 9`, verify: "3, 9",
    solution: (
      <>
        <p>The rates add to <M>{r`\tfrac16 + \tfrac16 = \tfrac13`}</M>, so the first is done after 3 hours on average. At that moment the other repair is as good as new
          and needs 6 more: 9.</p>
        <p><strong>Check:</strong> the smaller plus the larger is the sum of both, and <M>{r`3 + 9 = 6 + 6`}</M>.</p>
      </>
    ),
  },
  {
    id: "ue-c1", band: 3,
    statement: <><M>X</M> and <M>Y</M> are independent exponential waits with mean 1. What is <M>{r`P(X + Y < 1)`}</M>? Give four decimal places.</>,
    hints: [<span key="1">You could integrate over a triangle. Or ask what <M>{r`X + Y`}</M> is the time <em>of</em>.</span>, <span key="2">In a stream with rate 1, it&rsquo;s when the second event comes. When is that before time 1?</span>],
    answer: r`0.2642`, verify: "0.2642",
    technique: "swap a sum of waits for a count of events",
    solution: (
      <>
        <p>The second event comes before time 1 exactly when at least two events fall in the first unit of time:</p>
        <MathBlock>{r`1 - e^{-1} - e^{-1} = 1 - \tfrac2e = 0.2642.`}</MathBlock>
        <p><strong>Check:</strong> over the triangle: <M>{r`\int_0^1 e^{-x}\left(1 - e^{-(1-x)}\right)dx = (1 - e^{-1}) - e^{-1}`}</M>.</p>
      </>
    ),
  },
  {
    id: "ue-c2", band: 3,
    statement: <>You add random numbers, each uniform on 0 to 1, until the total passes 1. How many numbers do you use on average? Give four decimal places.</>,
    hints: [<span key="1">For an average count, add up <M>{r`P(N > n)`}</M> for <M>{r`n = 0, 1, 2, \ldots`}</M></span>, <span key="2"><M>{r`N > n`}</M> means that the first <M>n</M> numbers add to at most 1. What share of the unit square is that for two numbers? Of the cube for three?</span>],
    answer: r`2.7183`, verify: "2.7183",
    technique: "tail sum, with each tail a volume",
    solution: (
      <>
        <p>Two numbers add to at most 1 in half of the square. Three do in <M>{r`\tfrac16`}</M> of the cube, and <M>n</M> in <M>{r`\tfrac1{n!}`}</M>. So</p>
        <MathBlock>{r`E[N] = \sum_{n \ge 0} P(N > n) = 1 + 1 + \tfrac12 + \tfrac16 + \cdots = e = 2.7183.`}</MathBlock>
        <p><strong>Check:</strong> you always need at least 2, and rarely more than 4.</p>
      </>
    ),
  },
  {
    id: "ue-c3", band: 3,
    statement: <>Three independent alarms go off after exponential times with rates 1, 2 and 3 per hour. What is the chance that they go off in exactly that order: rate 1
      first, then rate 2, then rate 3?</>,
    hints: [<span key="1">Don&rsquo;t integrate over three variables. Look at one alarm at a time.</span>, <span key="2">After the first has gone off, the other two start again as if new.</span>],
    answer: r`\tfrac1{15}`, verify: "1/15",
    technique: "a race, then a smaller race",
    solution: (
      <>
        <MathBlock>{r`\frac{1}{1 + 2 + 3} \times \frac{2}{2 + 3} = \frac16 \times \frac25 = \frac1{15}.`}</MathBlock>
        <p><strong>Check:</strong> this is the least likely of the six orders. The opposite one has chance <M>{r`\tfrac36 \times \tfrac23 = \tfrac13`}</M>.</p>
      </>
    ),
  },
  {
    id: "ue-c4", band: 3,
    statement: <>Four people arrive at independent moments, each spread evenly over the same hour. How many minutes into the hour does the first one arrive, on average? How
      many minutes lie between the first arrival and the last, on average?</>,
    hints: [<span key="1">The four arrivals cut the hour into five pieces.</span>, <span key="2">Put a fifth point on a circle to mark the start of the hour. Is any piece special now?</span>],
    answer: r`12,\ \ 36`, verify: "12, 36",
    technique: "look at the gaps: they're all alike",
    solution: (
      <>
        <p>Bend the hour into a circle, joined at a fifth random point. Five random points on a circle leave five gaps, and nothing tells them apart. So each averages{" "}
          <M>{r`\tfrac{60}5 = 12`}</M> minutes. The first arrival comes after one gap, and between first and last there are three:{" "}
          <M>{r`3 \times 12 = 36`}</M>.</p>
        <p><strong>Check:</strong> with the tail: <M>{r`\int_0^{60}\left(\tfrac{60-t}{60}\right)^4dt = 12`}</M>.</p>
      </>
    ),
  },
];
