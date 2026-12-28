import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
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
      <Solve
        idea={<><strong>Uniform</strong> means that the density is flat between two ends. So the mean is the middle, the variance is <M>{r`\tfrac{(\text{width})^2}{12}`}</M>, and a probability is simply “length you want divided by whole length”.</>}
        steps={[
          { do: <>The mean of a uniform variable is the middle.</>, math: r`\frac{3 + 9}{2} = 6` },
          { do: <>Its variance is the squared width divided by 12. The width is 6.</>, math: r`\frac{6^2}{12} = 3` },
          { do: <>From 7 to 9 is a length of 2.</>, math: r`\frac{2}{6} = \frac13` },
        ]}
        check={<>The standard deviation is <M>{r`\sqrt3 \approx 1.73`}</M>. The furthest you can be from the middle is 3, and the typical distance should be a bit more than half of that. It fits.</>}
      />
    ),
  },
  {
    id: "ue-a2", band: 1,
    statement: <><M>T</M> is exponential with rate 0.5 per hour. Find its mean, its standard deviation, and <M>{r`P(T < 2)`}</M> to four decimal places.</>,
    answer: r`2,\ \ 2,\ \ 0.6321`, verify: "2, 2, 0.6321",
    solution: (
      <Solve
        idea={<>The <strong>exponential</strong> describes a wait for something that happens at random moments with a constant rate <M>{r`\lambda`}</M>. Mean and standard deviation are both <M>{r`\tfrac1\lambda`}</M>. The chance to wait longer than <M>{r`t`}</M> is <M>{r`e^{-\lambda t}`}</M>, and everything else follows from it.</>}
        steps={[
          { do: <>The mean, and also the standard deviation.</>, math: r`\frac{1}{0.5} = 2` },
          { do: <>The chance to last longer than <M>{r`t`}</M> is <M>{r`e^{-\lambda t}`}</M>. Put in the rate 0.5 and <M>{r`t = 2`}</M>.</>, math: r`P(T > 2) = e^{-0.5 \cdot 2} = e^{-1} \approx 0.3679` },
          { do: <>“Shorter than 2” is the opposite.</>, math: r`1 - 0.3679 = 0.6321` },
        ]}
        check={<>2 hours is the mean itself. Every exponential, whatever its rate, is below its mean 63% of the time. That’s because a few very long waits pull the mean up.</>}
      />
    ),
  },
  {
    id: "ue-a3", band: 1, many: true,
    statement: <><M>T</M> is exponential with rate <M>{r`\lambda`}</M>. Which are true?</>,
    options: opts(<>Its mean equals its standard deviation.</>, <>Its median is smaller than its mean.</>, <>Its density is highest at 0.</>, <><M>T</M> is longer than its mean half of the time.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>The exponential starts at its highest point and falls from there, with a long tail to the right. The tail pulls the mean up, but the median hardly notices it. So the mean lies above the median.</>}
        choices={[
          <>Both are <M>{r`\tfrac1\lambda`}</M>. That’s special to the exponential.</>,
          <>The median solves <M>{r`e^{-\lambda m} = \tfrac12`}</M>, so <M>{r`m = \tfrac{\ln 2}{\lambda} = \tfrac{0.693}{\lambda}`}</M>. That’s smaller than <M>{r`\tfrac1\lambda`}</M>.</>,
          <>The density <M>{r`\lambda e^{-\lambda t}`}</M> starts at <M>{r`\lambda`}</M> and only falls.</>,
          <><M>{r`P\left(T > \tfrac1\lambda\right) = e^{-1} = 0.368`}</M>. Half of the time belongs to the <strong>median</strong>.</>,
        ]}
        right="A, B, C"
        check={<>B and D are the same fact seen from two sides: if the mean lies above the median, fewer than half of the values are above the mean.</>}
      />
    ),
  },
  {
    id: "ue-a4", band: 1,
    statement: <>A uniform variable has mean 5 and variance 3. Between which two numbers does it lie?</>,
    answer: r`2,\ \ 8`, verify: "2, 8",
    solution: (
      <Solve
        idea={<>The variance of a uniform depends only on its width: <M>{r`\tfrac{(\text{width})^2}{12}`}</M>. So the variance gives the width, and the mean says where the middle is.</>}
        steps={[
          { do: <>The variance is the squared width divided by 12. Solve for the width.</>, math: r`\frac{w^2}{12} = 3 \quad\Rightarrow\quad w^2 = 36 \quad\Rightarrow\quad w = 6` },
          { do: <>Half of it on each side of the middle.</>, math: r`5 - 3 = 2, \qquad 5 + 3 = 8` },
        ]}
        check={<>From 2 to 8: the middle is <M>{r`\tfrac{2 + 8}{2} = 5`}</M>, and the variance <M>{r`\tfrac{6^2}{12} = 3`}</M>.</>}
      />
    ),
  },
  {
    id: "ue-a5", band: 1,
    statement: <>Half of all lamps of one kind have failed after 3 years, and their lifetimes are exponential. What share still works after 9 years? What is the mean
      lifetime, to three decimal places?</>,
    answer: r`\tfrac18,\ \ 4.328`, verify: "1/8, 4.328",
    solution: (
      <Solve
        idea={<>“No memory” means: whatever the age, the same share fails in the next 3 years. So every 3 years halves what’s left. For the mean, use the link between median and mean: <M>{r`\text{median} = \text{mean} \cdot \ln 2`}</M>.</>}
        steps={[
          { do: <>9 years are three times 3 years.</>, math: r`\frac12 \cdot \frac12 \cdot \frac12 = \frac18` },
          { do: <>For an exponential time, the median is <M>{r`\ln 2`}</M> times the mean. And the median is 3.</>, math: r`\mu \cdot \ln 2 = 3` },
          { do: <>Divide by <M>{r`\ln 2`}</M>.</>, math: r`\mu = \frac{3}{0.693147} \approx 4.328` },
        ]}
        check={<>With the mean: <M>{r`e^{-9/4.328} = e^{-2.0795} = 0.125 = \tfrac18`}</M>. The same. And the mean is larger than the median, as always for an exponential.</>}
      />
    ),
  },
  {
    id: "ue-b1", band: 2,
    statement: <>A battery lasts an exponential time with a mean of 10 hours. Yours has already run for 10. What is the chance that it runs at least 5 hours more? What
      is the chance that a new one lasts at least 15? Give four decimal places.</>,
    answer: r`0.6065,\ \ 0.2231`, verify: "0.6065, 0.2231",
    solution: (
      <Solve
        idea={<>Two questions that sound alike. “It has already run for 10, how likely are 5 more?” The battery doesn’t remember, so only the 5 hours ahead count. “How likely is it that a new one lasts 15?” There all 15 hours count.</>}
        steps={[
          { do: <>5 more hours, with a mean of 10.</>, math: r`e^{-5/10} = e^{-0.5} \approx 0.6065` },
          { do: <>For a new battery, 15 hours count from the start.</>, math: r`e^{-15/10} = e^{-1.5} \approx 0.2231` },
        ]}
        check={<>They fit together: to last 15 hours, it has to last 10 first, and then 5 more. <M>{r`e^{-1} \cdot e^{-0.5} = 0.3679 \cdot 0.6065 = 0.2231`}</M>. So having survived 10 hours is good news compared with the start, but it doesn’t make the battery any better or worse.</>}
      />
    ),
  },
  {
    id: "ue-b2", band: 2,
    statement: <>Messages arrive as a Poisson stream at 6 an hour. How many minutes until the second one, on average? What is the chance that the second takes more
      than 20 minutes? Give four decimal places.</>,
    answer: r`20,\ \ 0.4060`, verify: "20, 0.4060",
    solution: (
      <Solve
        idea={<>The wait for the second message is two gaps, one after the other. Each gap averages 10 minutes. For the probability, turn the question round: “the second comes after 20 minutes” means “in the first 20 minutes there was <strong>at most one</strong>”. That’s a Poisson count.</>}
        steps={[
          { do: <>At 6 an hour, one gap takes 10 minutes on average. You wait for two.</>, math: r`10 + 10 = 20 \text{ minutes}` },
          { do: <>The rate for 20 minutes, a third of an hour.</>, math: r`6 \cdot \frac13 = 2` },
          { do: <>No message or one message.</>, math: r`e^{-2}(1 + 2) = 3 \cdot 0.135335 \approx 0.4060` },
        ]}
        check={<>20 minutes is the mean, and the chance to be above the mean is 0.406. For a single gap it’s 0.368. Adding waits makes the distribution more symmetric, so the chance moves towards a half.</>}
      />
    ),
  },
  {
    id: "ue-b3", band: 2, many: true,
    statement: <><M>A</M> and <M>B</M> are independent exponential waits with rates <M>a</M> and <M>b</M>. Which are true?</>,
    options: opts(<><M>{r`\min(A, B)`}</M> is exponential with rate <M>{r`a + b`}</M>.</>, <M>{r`P(A < B) = \tfrac{a}{a+b}`}</M>, <><M>{r`\max(A, B)`}</M> is exponential.</>, <>Knowing which one came first tells you nothing about when it came.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Two independent waits run side by side. The first event of either kind comes at the <strong>joint rate</strong> <M>{r`a + b`}</M>. Which of them it is, is decided in proportion to the rates. And the time of the first event and its kind have nothing to do with each other.</>}
        choices={[
          <>Longer than <M>{r`t`}</M> means that both are: <M>{r`e^{-at} \cdot e^{-bt} = e^{-(a + b)t}`}</M>.</>,
          <>The first event comes at the joint rate <M>{r`a + b`}</M>. It’s of kind A in proportion to its share of that rate, so with the chance <M>{r`\tfrac{a}{a+b}`}</M>.</>,
          <>For the larger one to be close to 0, both must be. So its density starts at 0, while that of an exponential starts at its peak.</>,
          <>Think of one stream at rate <M>{r`a + b`}</M> whose events are coloured at random. The colours don’t know the times.</>,
        ]}
        right="A, B, D"
        check={<>For C with <M>{r`a = b = 1`}</M>: <M>{r`P(\max < t) = (1 - e^{-t})^2`}</M>. For <M>{r`t = 0.1`}</M> that’s 0.009. An exponential with the same mean, 1.5, would have 0.064.</>}
      />
    ),
  },
  {
    id: "ue-b4", band: 2,
    statement: <><M>U</M> is uniform on 0 to 1, and <M>{r`Y = 3 + 4U`}</M>. Find the variance of <M>Y</M> and <M>{r`P(Y^2 < 25)`}</M>.</>,
    answer: r`\tfrac43,\ \ \tfrac12`, verify: "4/3, 1/2",
    solution: (
      <Solve
        idea={<>Multiplying by 4 stretches the range from 0 to 1 into 0 to 4, and adding 3 moves it to 3 to 7. It stays uniform. In the variance the factor counts squared and the shift not at all.</>}
        steps={[
          { do: <>Put the smallest and the largest value of <M>{r`U`}</M> into <M>{r`3 + 4U`}</M>.</>, math: r`3 + 4 \cdot 0 = 3, \qquad 3 + 4 \cdot 1 = 7` },
          { do: <><M>{r`Y`}</M> is uniform with the width 4. Square it, and divide by 12.</>, math: r`\frac{4^2}{12} = \frac{16}{12} = \frac43` },
          { do: <><M>{r`Y^2 < 25`}</M> means <M>{r`Y < 5`}</M>, since <M>{r`Y`}</M> is positive. That’s this share of the range:</>, math: r`\frac{5 - 3}{7 - 3} = \frac12` },
        ]}
        check={<>The variance of <M>{r`U`}</M> is <M>{r`\tfrac{1}{12}`}</M>, and <M>{r`4^2 \cdot \tfrac{1}{12} = \tfrac43`}</M>. For the second part go back to <M>{r`U`}</M>: <M>{r`3 + 4U < 5`}</M> means <M>{r`U < \tfrac12`}</M>.</>}
      />
    ),
  },
  {
    id: "ue-b5", band: 2, many: true,
    statement: <>For which waits is <M>{r`P(T > s + t \mid T > s) = P(T > t)`}</M> for all whole numbers <M>s</M> and <M>t</M>?</>,
    options: opts(<>exponential</>, <>uniform on 0 to 20</>, <>the number of coin flips up to the first head</>, <>exactly 7 minutes, every time</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>“No memory” means: however long you’ve waited, the time still to go has the same distribution as at the start. Test it by asking what you know after a long wait.</>}
        choices={[
          <>Yes: <M>{r`\tfrac{e^{-\lambda(s + t)}}{e^{-\lambda s}} = e^{-\lambda t}`}</M>.</>,
          <>After 19 minutes there’s at most one minute left. The past matters.</>,
          <>After <M>{r`s`}</M> tails, the coin doesn’t know about them. You’re back at the start.</>,
          <>At the start you have to wait 7 minutes. After 6 minutes you know that exactly 1 is left. So how long you’ve waited does matter.</>,
        ]}
        right="A, C"
        check={<>Put numbers into B with <M>{r`s = t = 10`}</M>: <M>{r`P(T > 20 \mid T > 10) = 0`}</M>, but <M>{r`P(T > 10) = \tfrac12`}</M>. For C: <M>{r`P(T > 5 \mid T > 3) = \tfrac{1/32}{1/8} = \tfrac14 = P(T > 2)`}</M>. The geometric is the exponential, rounded up to whole numbers.</>}
      />
    ),
  },
  {
    id: "ue-b6", band: 2, many: true,
    statement: <><M>T</M> is exponential with mean 1. Which are true?</>,
    options: opts(<><M>T</M> rounded up is geometric with success chance <M>{r`1 - \tfrac1e`}</M>.</>, <><M>{r`2T`}</M> is exponential with mean 2.</>, <><M>{r`T^2`}</M> is exponential.</>, <><M>{r`e^{-T}`}</M> is uniform on 0 to 1.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Use the tail <M>{r`P(T > t) = e^{-t}`}</M> for everything. For a new variable, turn the question into one about <M>{r`T`}</M> and see whether the result has the form that’s claimed.</>}
        choices={[
          <>Rounded up is more than <M>{r`k`}</M> exactly if <M>{r`T > k`}</M>: <M>{r`e^{-k} = (e^{-1})^k`}</M>. That’s <M>{r`k`}</M> failures in a row, each with the chance <M>{r`\tfrac1e`}</M>.</>,
          <><M>{r`P(2T > t) = P\left(T > \tfrac t2\right) = e^{-t/2}`}</M>. Exponential with mean 2.</>,
          <><M>{r`P(T^2 > t) = P(T > \sqrt t) = e^{-\sqrt t}`}</M>. That’s not of the form <M>{r`e^{-ct}`}</M>.</>,
          <><M>{r`P(e^{-T} < u) = P(T > -\ln u) = e^{\ln u} = u`}</M>. That’s the uniform distribution.</>,
        ]}
        right="A, B, D"
        check={<>For C compare mean and standard deviation: an exponential has them equal. <M>{r`E[T^2] = 2`}</M>, and <M>{r`E[T^4] = 24`}</M>, so the variance of <M>{r`T^2`}</M> is <M>{r`24 - 4 = 20`}</M> and the standard deviation 4.47. Not equal.</>}
      />
    ),
  },
  {
    id: "ue-b7", band: 2,
    statement: <>Two repairs begin together. Each takes an independent exponential time with a mean of 6 hours. How long until the first is finished, on average? Until
      both are?</>,
    answer: r`3,\ \ 9`, verify: "3, 9",
    solution: (
      <Solve
        idea={<>The first of two waits ends at the joint rate. After that, the other repair is still running, and since it has no memory, it needs another full average time. So the second answer is the first plus 6.</>}
        steps={[
          { do: <>With a mean of 6 hours, each has the rate <M>{r`\frac16`}</M>. Side by side, the rates add.</>, math: r`\frac16 + \frac16 = \frac13` },
          { do: <>The first is finished after</>, math: r`\frac{1}{1/3} = 3 \text{ hours}` },
          { do: <>The other one is as good as new at that moment.</>, math: r`3 + 6 = 9 \text{ hours}` },
        ]}
        check={<>The shorter and the longer time together are just both times: <M>{r`3 + 9 = 12 = 6 + 6`}</M>. A tempting wrong answer for the second question is 6. But waiting for both takes longer than waiting for one.</>}
      />
    ),
  },
  {
    id: "ue-c1", band: 3,
    statement: <><M>X</M> and <M>Y</M> are independent exponential waits with mean 1. What is <M>{r`P(X + Y < 1)`}</M>? Give four decimal places.</>,
    hints: [<span key="1">You could integrate over a triangle. Or ask what <M>{r`X + Y`}</M> is the time <em>of</em>.</span>, <span key="2">In a stream with rate 1, it&rsquo;s when the second event comes. When is that before time 1?</span>],
    answer: r`0.2642`, verify: "0.2642",
    technique: "swap a sum of waits for a count of events",
    solution: (
      <Solve
        idea={<>Read the two waits as gaps in a Poisson stream with rate 1. <M>{r`X + Y`}</M> is then the time of the <strong>second</strong> event. It comes before time 1 exactly if at least two events fall into the first unit of time.</>}
        steps={[
          { do: <>The count in one unit of time is Poisson with rate 1. No event:</>, math: r`e^{-1} \approx 0.367879` },
          { do: <>Exactly one event has the same chance here.</>, math: r`1 \cdot e^{-1} \approx 0.367879` },
          { do: <>“At least two” is everything except none and one.</>, math: r`1 - 2 \cdot 0.367879 \approx 0.2642` },
        ]}
        check={<>With an integral: given <M>{r`X = x`}</M>, <M>{r`Y`}</M> must be below <M>{r`1 - x`}</M>. <M>{r`\int_0^1 e^{-x}(1 - e^{-(1 - x)})\,dx = (1 - e^{-1}) - e^{-1}`}</M>. The same. And the mean of <M>{r`X + Y`}</M> is 2, so being below 1 should be fairly rare.</>}
      />
    ),
  },
  {
    id: "ue-c2", band: 3,
    statement: <>You add random numbers, each uniform on 0 to 1, until the total passes 1. How many numbers do you use on average? Give four decimal places.</>,
    hints: [<span key="1">For an average count, add up <M>{r`P(N > n)`}</M> for <M>{r`n = 0, 1, 2, \ldots`}</M></span>, <span key="2"><M>{r`N > n`}</M> means that the first <M>n</M> numbers add to at most 1. What share of the unit square is that for two numbers? Of the cube for three?</span>],
    answer: r`2.7183`, verify: "2.7183",
    technique: "tail sum, with each tail a volume",
    solution: (
      <Solve
        idea={<>Let <M>{r`N`}</M> be the number of draws. The average of a count is <M>{r`\sum P(N > n)`}</M>. And <M>{r`N > n`}</M> means: after <M>{r`n`}</M> numbers the total is still at most 1. For two numbers that’s a triangle in the square, with the area <M>{r`\tfrac12`}</M>. For three it’s a corner of the cube, with <M>{r`\tfrac16`}</M>. In general <M>{r`\tfrac{1}{n!}`}</M>.</>}
        steps={[
          { do: <>The chances that <M>{r`n`}</M> numbers aren’t enough.</>, math: r`P(N > 0) = 1, \quad P(N > 1) = 1, \quad P(N > 2) = \frac12, \quad P(N > 3) = \frac16` },
          { do: <>Add them all, beginning with <M>{r`n = 0`}</M>. That’s the series for <M>{r`e`}</M>.</>, math: r`1 + 1 + \frac{1}{2!} + \frac{1}{3!} + \cdots = e \approx 2.7183` },
        ]}
        check={<>One number is never enough, so it’s at least 2. Two are enough half of the time. More than 4 are needed with the chance <M>{r`\tfrac{1}{24}`}</M>. So an average of 2.7 is believable. It’s a funny way to measure <M>{r`e`}</M>.</>}
      />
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
      <Solve
        idea={<>Go step by step. First, the alarm with rate 1 must win against all three. Then, since the waits have no memory, the race between the other two starts anew. The third one is then last by itself.</>}
        steps={[
          { do: <>The one with rate 1 is first of three.</>, math: r`\frac{1}{1 + 2 + 3} = \frac16` },
          { do: <>Then the alarm with rate 2 has to beat the one with rate 3.</>, math: r`\frac{2}{2 + 3} = \frac25` },
          { do: <>Both must happen, one after the other. So multiply.</>, math: r`\frac16 \cdot \frac25 = \frac{2}{30} = \frac{1}{15}` },
        ]}
        check={<>The slowest comes first and the fastest last, so this should be the least likely of the six orders. It is: the opposite order has <M>{r`\tfrac36 \cdot \tfrac23 = \tfrac13`}</M>. If all rates were equal, each order would have <M>{r`\tfrac16`}</M>.</>}
      />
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
      <Solve
        idea={<>Four random moments cut the hour into <strong>five</strong> gaps: before the first, three in between, and after the last. None of them is special, so on average they’re all equally long. (To see it, bend the hour into a circle and mark the seam as a fifth random point.)</>}
        steps={[
          { do: <>Four moments cut the hour into five gaps, and on average all are equally long.</>, math: r`\frac{60}{5} = 12` },
          { do: <>The first arrival comes after one gap.</>, math: r`12` },
          { do: <>Between the first and the last there are three gaps.</>, math: r`3 \cdot 12 = 36` },
        ]}
        check={<>With the tail: the first arrival is later than <M>{r`t`}</M> if all four are, <M>{r`\left(\tfrac{60 - t}{60}\right)^4`}</M>. The integral from 0 to 60 is <M>{r`\tfrac{60}{5} = 12`}</M>. And the last arrival comes at <M>{r`12 + 36 = 48`}</M> on average, 12 minutes before the end. Symmetric, as it should be.</>}
      />
    ),
  },
];
