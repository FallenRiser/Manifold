import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// The game between forger and detective with small tables. Recomputed in scripts/alg_cases/ganplay.py.
const r = String.raw;

export const GAME_PROBLEMS: Problem[] = [
  {
    id: "gg-a1", band: 1,
    statement: <>Real pictures: A 50%, B 30%, C 20%. Forged: A 25%, B 30%, C 45%. What does the best detective say about each kind?</>,
    answer: r`\tfrac23,\ \tfrac12,\ \tfrac{4}{13}`, verify: "2/3, 1/2, 4/13",
    solution: (
      <Solve
        idea={<>At each kind, compare how often it turns up among the real ones and among the forged ones. The answer is the <strong>real share</strong> of the two together.</>}
        steps={[
          { do: <>A.</>, math: r`\frac{0.5}{0.5 + 0.25} = \frac23` },
          { do: <>B.</>, math: r`\frac{0.3}{0.3 + 0.3} = \frac12` },
          { do: <>C.</>, math: r`\frac{0.2}{0.2 + 0.45} = \frac{4}{13}` },
        ]}
        check={<>At B, both are equally frequent, so there&rsquo;s nothing to say except one half. A is rather real, C rather forged. The three numbers don&rsquo;t have to add up to 1: they&rsquo;re three separate verdicts.</>}
      />
    ),
  },
  {
    id: "gg-a2", band: 1,
    statement: <>A detective gives two real pictures 0.8 and 0.5 and two forged ones 0.5 and 0.2. What&rsquo;s the value of the game (natural logarithm, three decimals)?</>,
    answer: r`-0.916`, verify: "-0.916",
    solution: (
      <Solve
        idea={<>Mean of the log of D over the <strong>real</strong> ones, plus the mean of the log of 1 &minus; D over the <strong>forged</strong> ones.</>}
        steps={[
          { do: <>Real ones.</>, math: r`\tfrac12(\ln 0.8 + \ln 0.5) = \tfrac12(-0.2231 - 0.6931) = -0.4581` },
          { do: <>Forged ones: 1 &minus; D is 0.5 and 0.8.</>, math: r`\tfrac12(\ln 0.5 + \ln 0.8) = -0.4581` },
          { do: <>Together.</>, math: r`-0.4581 - 0.4581 = -0.9163` },
        ]}
        check={<>It lies between 0 (perfect detective) and &minus;1.386 (always one half). So this one has found something, but it&rsquo;s far from certain.</>}
      />
    ),
  },
  {
    id: "gg-a3", band: 1,
    statement: <>The detective gives a forged picture D = 0.1. How hard does log(1 &minus; D) push the forger, measured at the raw score, and how hard does &minus;log D? From which D on is the first one louder?</>,
    answer: r`0.1,\ 0.9;\ \ 0.5`, verify: "0.1, 0.9, 0.5",
    solution: (
      <Solve
        idea={<>With D = sigmoid of the raw score, the slope of log(1 &minus; D) is <strong>&minus;D</strong>, and the slope of &minus;log D is <strong>&minus;(1 &minus; D)</strong>. Take the sizes.</>}
        steps={[
          { do: <>The formula as it stands.</>, math: r`D = 0.1` },
          { do: <>The usual change.</>, math: r`1 - D = 0.9` },
          { do: <>Both equally loud.</>, math: r`D = 1 - D \;\Rightarrow\; D = 0.5` },
        ]}
        check={<>At the start of the training, D is close to 0 for forgeries. There, the usual loss is nine times as loud here, and at D = 0.01 even 99 times. That&rsquo;s the whole reason for the change.</>}
      />
    ),
  },
  {
    id: "gg-a4", band: 1,
    statement: <>Places 0, 1, 2 and 3 on a line. All real earth lies at 0. Forged heap 1 lies completely at 1, forged heap 2 completely at 3. How much earth has to be carried how far in each case? What does Jensen&ndash;Shannon say in each case, to three decimals?</>,
    answer: r`1,\ 3;\ \ 0.693,\ 0.693`, verify: "1, 3, 0.693, 0.693",
    solution: (
      <Solve
        idea={<>The earth to carry is amount times <strong>distance</strong>. Jensen&ndash;Shannon only asks whether both use the same places.</>}
        steps={[
          { do: <>One unit, one step, or three.</>, math: r`1\cdot 1 = 1, \qquad 1\cdot 3 = 3` },
          { do: <>No place in common, so the best detective is always certain.</>, math: r`\ln 2 = 0.693` },
        ]}
        check={<>For the forger, heap 1 would be clear progress over heap 2. Only the first measure tells it so. With Jensen&ndash;Shannon, both are &ldquo;completely wrong&rdquo;.</>}
      />
    ),
  },
  {
    id: "gg-a5", band: 1, many: true,
    statement: <>Which signs suggest that a forger is stuck on one trick?</>,
    options: opts(<>In 500 made-up faces, the same one keeps turning up with tiny differences.</>, <>The made-up pictures are slightly blurred.</>, <>Among 1,000 made-up digits, there isn&rsquo;t a single 4.</>, <>The detective is right in half of the cases.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Being stuck means a lack of <strong>variety</strong>, not of quality. So look for repetitions and for things that are missing.</>}
        choices={[
          <>Yes. Different random numbers lead to the same picture. That&rsquo;s exactly what getting stuck looks like.</>,
          <>No. That&rsquo;s a question of quality. Blurred pictures can still be very varied.</>,
          <>Yes. Among real digits, about 100 would be 4s. A whole kind has been forgotten.</>,
          <>No. That&rsquo;s the goal of the game. It can also mean that the detective is weak, but it says nothing about variety.</>,
        ]}
        right="A, C"
        check={<>You can see neither of the two in a single picture. That&rsquo;s why the detective, who judges pictures one by one, notices it so late.</>}
      />
    ),
  },
  {
    id: "gg-b1", band: 2,
    statement: <>Real: A 50%, B 50%. Forged: only A. What does the best detective say about A and B? What&rsquo;s the value of the game, and what&rsquo;s the Jensen&ndash;Shannon divergence? (Three decimals.) How often is the detective right?</>,
    answer: r`\tfrac13,\ 1;\ \ -0.955,\ 0.216;\ \ 0.75`, verify: "1/3, 1, -0.955, 0.216, 0.75",
    solution: (
      <Solve
        idea={<>First the detective at each kind, then the two means with their <strong>own weights</strong>. From the value, Jensen&ndash;Shannon follows by adding log 4 and halving.</>}
        steps={[
          { do: <>The detective.</>, math: r`A: \frac{0.5}{0.5 + 1} = \frac13, \qquad B: \frac{0.5}{0.5 + 0} = 1` },
          { do: <>Real ones, half A and half B.</>, math: r`0.5\ln\tfrac13 + 0.5\ln 1 = -0.5493` },
          { do: <>Forged ones, all A.</>, math: r`1\cdot\ln\tfrac23 = -0.4055` },
          { do: <>Value and divergence.</>, math: r`-0.9548, \qquad \tfrac12(-0.9548 + 1.3863) = 0.2158` },
          { do: <>Right: it calls A forged and B real.</>, math: r`\tfrac12(1 + 0.5) = 0.75` },
        ]}
        check={<>The forger makes flawless As, and yet the detective is right in 3 of 4 cases. It can&rsquo;t recognise a single forged A, but it knows that As are suspiciously frequent.</>}
      />
    ),
  },
  {
    id: "gg-b2", band: 2,
    statement: <>Places 0 to 4 on a line. Real: (0.2, 0.5, 0.3, 0, 0). Forged: (0, 0.1, 0.2, 0.3, 0.4). What&rsquo;s the earth mover&rsquo;s distance? Compare it with the difference of the two means.</>,
    answer: r`1.9,\ \ 1.9`, verify: "1.9, 1.9",
    solution: (
      <Solve
        idea={<>Walk from left to right with a wheelbarrow. After each place, its content is the difference of the two <strong>running sums</strong>, and it&rsquo;s pushed one step further.</>}
        steps={[
          { do: <>Running sums, real.</>, math: r`0.2,\ 0.7,\ 1,\ 1,\ 1` },
          { do: <>Running sums, forged.</>, math: r`0,\ 0.1,\ 0.3,\ 0.6,\ 1` },
          { do: <>Differences, added up.</>, math: r`0.2 + 0.6 + 0.7 + 0.4 + 0 = 1.9` },
          { do: <>The means.</>, math: r`\text{forged: } 0.1 + 0.4 + 0.9 + 1.6 = 3.0, \qquad \text{real: } 0.5 + 0.6 = 1.1` },
        ]}
        check={<>3.0 &minus; 1.1 = 1.9, the same. That&rsquo;s always so if everything has to go in the same direction. If some earth had to go left and some right, the distance would be larger than the difference of the means.</>}
      />
    ),
  },
  {
    id: "gg-b3", band: 2,
    statement: <>The smallest GAN: the truth is 0, the forger says &theta;, the detective is a line with slope &psi; without a sigmoid. The forger moves with <M>{r`\theta \leftarrow \theta - h\psi`}</M>, the detective with <M>{r`\psi \leftarrow \psi + h\theta`}</M>, both at the same time. Start: &theta; = 1, &psi; = 0, step h = 0.5. Where are they after two steps? By which factor does <M>{r`\theta^2 + \psi^2`}</M> grow in each step?</>,
    answer: r`(0.75,\ 1);\ \ 1.25`, verify: "0.75, 1, 1.25",
    solution: (
      <Solve
        idea={<>Use the <strong>old</strong> values of both for each step. For the factor, square the two new values and add them: the mixed terms cancel out.</>}
        steps={[
          { do: <>First step from (1, 0).</>, math: r`\theta = 1 - 0 = 1, \qquad \psi = 0 + 0.5 = 0.5` },
          { do: <>Second step from (1, 0.5).</>, math: r`\theta = 1 - 0.25 = 0.75, \qquad \psi = 0.5 + 0.5 = 1` },
          { do: <>The squares in general.</>, math: r`(\theta - h\psi)^2 + (\psi + h\theta)^2 = (1 + h^2)(\theta^2 + \psi^2)` },
          { do: <>With h = 0.5.</>, math: r`1 + 0.25 = 1.25` },
        ]}
        check={<>After two steps: 0.75&sup2; + 1&sup2; = 1.5625 = 1.25&sup2;. The factor is above 1 for <em>every</em> step size. Smaller steps only slow the drifting apart, they don&rsquo;t stop it.</>}
      />
    ),
  },
  {
    id: "gg-b4", band: 2,
    statement: <>The same game, but the detective pays for steepness: <M>{r`\psi \leftarrow \psi + h(\theta - \gamma\psi)`}</M>. With h = 0.5 and &gamma; = 1, starting at (1, 0): where are the two after two steps? How large is <M>{r`\theta^2 + \psi^2`}</M> then?</>,
    answer: r`(0.75,\ 0.75);\ \ 1.125`, verify: "0.75, 0.75, 1.125",
    solution: (
      <Solve
        idea={<>The forger does the same as before. The detective&rsquo;s slope now also gets <strong>pulled back</strong> towards 0, by h&gamma; = 0.5 of itself in each step.</>}
        steps={[
          { do: <>First step.</>, math: r`\theta = 1, \qquad \psi = 0 + 0.5(1 - 0) = 0.5` },
          { do: <>Second step.</>, math: r`\theta = 1 - 0.25 = 0.75, \qquad \psi = 0.5 + 0.5(1 - 0.5) = 0.75` },
          { do: <>The squares.</>, math: r`0.5625 + 0.5625 = 1.125` },
        ]}
        check={<>Without the penalty, it was 1.5625. It&rsquo;s still above 1 here, but keep going: after the next step you&rsquo;re at (0.375, 0.75), so 0.703, and from there it goes inwards.</>}
      />
    ),
  },
  {
    id: "gg-b5", band: 2,
    statement: <>Real features have mean 2 and spread 1, made-up ones mean 3 and spread 3. For one feature, the squared Fr&eacute;chet distance is <M>{r`(\mu_1-\mu_2)^2 + (\sigma_1 - \sigma_2)^2`}</M>. How large is it? Another generator has mean 2 and spread 0. Which one is better by this measure, and what does the second one do?</>,
    answer: r`5,\ \ 1`, verify: "5, 1",
    solution: (
      <Solve
        idea={<>Centre and spread are compared <strong>separately</strong>, and both differences are squared. A spread of 0 means that everything is the same.</>}
        steps={[
          { do: <>The first generator.</>, math: r`(2 - 3)^2 + (1 - 3)^2 = 1 + 4 = 5` },
          { do: <>The second one.</>, math: r`(2 - 2)^2 + (1 - 0)^2 = 1` },
        ]}
        check={<>By this number, the second is far better, although it makes the same picture again and again. With many features, its missing spread would add up in every direction and cost a lot. With one, it&rsquo;s cheap. A single number never tells you <em>what</em> is wrong.</>}
      />
    ),
  },
  {
    id: "gg-c1", band: 3,
    statement: <>Show that for a real density a and a forged density b, the best value D of <M>{r`a\ln D + b\ln(1 - D)`}</M> is <M>{r`\frac{a}{a+b}`}</M>. In the training, 80% of what the detective sees is real. Which D is best then for a = 0.3 and b = 0.6?</>,
    answer: r`\tfrac23`, verify: "2/3",
    solution: (
      <Solve
        idea={<>Differentiate with respect to D and set it to 0. If there are more real ones than forged ones, their part simply gets a larger <strong>weight</strong>.</>}
        steps={[
          { do: <>The slope is 0.</>, math: r`\frac aD - \frac{b}{1 - D} = 0 \;\Rightarrow\; a - aD = bD \;\Rightarrow\; D = \frac{a}{a + b}` },
          { do: <>With weights 0.8 and 0.2.</>, math: r`0.8a\ln D + 0.2b\ln(1 - D) \;\Rightarrow\; D = \frac{0.8a}{0.8a + 0.2b}` },
          { do: <>The numbers.</>, math: r`\frac{0.24}{0.24 + 0.12} = \frac23` },
        ]}
        check={<>With equal weights, it would be 0.3 / 0.9 = &#8531;. The same picture, another verdict, only because real ones are more frequent now. That&rsquo;s the base rate at work, as in Bayes&rsquo; rule.</>}
      />
    ),
  },
  {
    id: "gg-c2", band: 3,
    statement: <>Two even blocks of width 1: the real one from 0 to 1, the forged one from d to d + 1, with 0 &le; d &le; 1. Give the earth mover&rsquo;s distance and the Jensen&ndash;Shannon divergence as functions of d. What are they at d = 0.25 (three decimals)? What are the slopes, and what happens for d &gt; 1?</>,
    answer: r`d,\ d\ln 2;\ \ 0.25,\ 0.173`, verify: "0.25, 0.173",
    solution: (
      <Solve
        idea={<>Shift the whole block, then each grain moves by d. For Jensen&ndash;Shannon, cut the line into three pieces: only real, both, only forged. In the <strong>overlap</strong>, there&rsquo;s nothing to tell apart.</>}
        steps={[
          { do: <>Each grain moves by d.</>, math: r`W = d` },
          { do: <>Only real, length d: against the mean, the density is 1 to &frac12;.</>, math: r`d\cdot 1\cdot\ln\frac{1}{1/2} = d\ln 2` },
          { do: <>In the overlap both are equal, so it adds 0. The forged side adds the same as the real one.</>, math: r`\mathrm{JS} = \tfrac12(d\ln 2 + d\ln 2) = d\ln 2` },
          { do: <>At d = 0.25.</>, math: r`0.25, \qquad 0.25\cdot 0.693 = 0.173` },
        ]}
        check={<>The slopes are 1 and ln 2. For d &gt; 1, W goes on growing as d. JS stays at ln 2 = 0.693 with slope 0. That&rsquo;s exactly the point where the forger hears nothing any more.</>}
      />
    ),
  },
  {
    id: "gg-c3", band: 3,
    statement: <>A critic in a Wasserstein GAN is f(x) = wx on a line. The real numbers have mean 1, the forged ones 4. How large is <M>{r`\mathbb E_{\text{real}}[f] - \mathbb E_{\text{forged}}[f]`}</M> as a function of w? What&rsquo;s its largest value if f may nowhere be steeper than 1? With the penalty <M>{r`\lambda(|w| - 1)^2`}</M>, &lambda; = 10, instead of the hard limit: which w is best, and how large is the difference then?</>,
    answer: r`-3w;\ 3;\ \ -1.15,\ 3.45`, verify: "3, -1.15, 3.45",
    solution: (
      <Solve
        idea={<>The larger the slope, the larger the difference. The hard limit cuts it off at <strong>|w| = 1</strong>. The penalty lets the critic go a bit beyond that, until the extra gain is eaten up.</>}
        steps={[
          { do: <>The difference.</>, math: r`w\cdot 1 - w\cdot 4 = -3w` },
          { do: <>Largest for w = &minus;1.</>, math: r`3` },
          { do: <>With the penalty, for negative w, so |w| = v.</>, math: r`3v - 10(v - 1)^2 \;\Rightarrow\; 3 - 20(v - 1) = 0 \;\Rightarrow\; v = 1.15` },
          { do: <>The difference there.</>, math: r`3\cdot 1.15 = 3.45` },
        ]}
        check={<>The true distance is 3, the difference of the means. With a penalty, it&rsquo;s overestimated by 15%, and less with a larger &lambda;. That does no harm: the forger only needs the direction, and w tells it to go left.</>}
      />
    ),
  },
  {
    id: "gg-c4", band: 3,
    statement: <>You want to know whether made-up data can be told from real data, and train a classifier with equal shares of both. On 400 new examples, it&rsquo;s right in 222. By how many standard deviations is that above guessing? Is there evidence that the two differ? And which detective accuracy corresponds to an overlap of 95% between the two distributions?</>,
    answer: r`2.2;\ \ 0.525`, verify: "2.2, 0.525",
    solution: (
      <Solve
        idea={<>Under pure guessing, the number of hits is <strong>binomial</strong> with p = &frac12;. Compare the distance from the expected value with its spread.</>}
        steps={[
          { do: <>Expected hits and their spread.</>, math: r`400\cdot\tfrac12 = 200, \qquad \sqrt{400\cdot\tfrac12\cdot\tfrac12} = 10` },
          { do: <>The distance.</>, math: r`\frac{222 - 200}{10} = 2.2` },
          { do: <>With an overlap of 95%, the best detective can&rsquo;t do better than</>, math: r`1 - \frac{0.95}{2} = 0.525` },
        ]}
        check={<>2.2 standard deviations happen by chance in about 1.4% of the cases, so there&rsquo;s some evidence that they differ, but only a little: 55.5% hits aren&rsquo;t many. And to detect a difference of 52.5% against 50% reliably, you&rsquo;d need thousands of examples.</>}
      />
    ),
  },
];
