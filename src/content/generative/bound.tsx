import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// KL of bell curves, the dice on the side, and the bound in small worlds. Recomputed in scripts/alg_cases/elbo.py.
const r = String.raw;

export const BOUND_PROBLEMS: Problem[] = [
  {
    id: "el-a1", band: 1,
    statement: <>A hidden number has &mu; = 2 and &sigma; = 1. What&rsquo;s the KL divergence to the standard bell curve? And with &mu; = &minus;2?</>,
    answer: r`2,\ \ 2`, verify: "2, 2",
    solution: (
      <Solve
        idea={<>With &sigma; = 1, the part for the spread is 0, because <M>{r`1 - 1 - \ln 1 = 0`}</M>. Only the <strong>shift</strong> costs something, and it costs half its square.</>}
        steps={[
          { do: <>Put &mu; = 2 in.</>, math: r`\tfrac12\cdot 2^2 = 2` },
          { do: <>And &mu; = &minus;2.</>, math: r`\tfrac12\cdot(-2)^2 = 2` },
        ]}
        check={<>Left or right makes no difference, only the distance from 0 counts. Twice as far costs four times as much: with &mu; = 4, it would be 8.</>}
      />
    ),
  },
  {
    id: "el-a2", band: 1,
    statement: <>The encoder gives &mu; = 0.5, <M>{r`\ln\sigma^2 = -2`}</M>, and the die shows &epsilon; = 1.5. What are &sigma; and z, each to two decimals?</>,
    answer: r`0.37,\ \ 1.05`, verify: "0.37, 1.05",
    solution: (
      <Solve
        idea={<>The encoder gives the logarithm of the <strong>variance</strong>. For the spread, you need the root, so half the logarithm goes into the exponent.</>}
        steps={[
          { do: <>The spread.</>, math: r`\sigma = e^{-2/2} = e^{-1} = 0.37` },
          { do: <>Stretch the die and shift it.</>, math: r`z = 0.5 + 0.368\cdot 1.5 = 1.05` },
        ]}
        check={<>If you had taken e<sup>&minus;2</sup> = 0.135 instead, that would have been the variance, and z would be 0.70. This mix-up is one of the most frequent bugs in home-made VAEs.</>}
      />
    ),
  },
  {
    id: "el-a3", band: 1,
    statement: <>For a picture, the mean of log p(x|z) under the guess is &minus;40, and the KL divergence is 6. What&rsquo;s the ELBO? What can you say about log p(x)?</>,
    options: opts(<>&minus;46, and log p(x) is at least &minus;46</>, <>&minus;34, and log p(x) is at least &minus;34</>, <>&minus;46, and log p(x) is at most &minus;46</>, <>&minus;46, and log p(x) is exactly &minus;46</>),
    verify: "A",
    solution: (
      <Solve
        idea={<>The KL part is a price, so it&rsquo;s <strong>subtracted</strong>. And the bound lies below the truth, never above.</>}
        choices={[
          <>Right. <M>{r`-40 - 6 = -46`}</M>, and log p(x) lies above it by exactly the KL divergence from the guess to the true causes.</>,
          <>No. Here the 6 was added. A larger price would then make the bound better, which would be absurd.</>,
          <>No. The number is right, but the direction isn&rsquo;t. A <em>lower</em> bound says: not lower than this.</>,
          <>No. That would only be so if the guess matched the true causes exactly. You don&rsquo;t know that.</>,
        ]}
        right="A"
        check={<>As a loss, you&rsquo;d use the negative, 46, and make it small. That turns the plus and minus round: rebuilding error 40 <em>plus</em> KL 6.</>}
      />
    ),
  },
  {
    id: "el-a4", band: 1,
    statement: <>Three hidden numbers have the pairs (&mu;, &sigma;): (0, 1), (1, 1) and (0, 2). What does each cost, and what do all three cost together? (Three decimals.)</>,
    answer: r`0,\ 0.5,\ 0.807,\ 1.307`, verify: "0, 0.5, 0.807, 1.307",
    solution: (
      <Solve
        idea={<>Hidden numbers that are guessed independently of each other have prices that simply <strong>add up</strong>. So work through them one at a time.</>}
        steps={[
          { do: <>The first is the standard bell curve itself.</>, math: r`0` },
          { do: <>The second is only shifted.</>, math: r`\tfrac12\cdot 1 = 0.5` },
          { do: <>The third is only wider.</>, math: r`\tfrac12(4 - 1 - \ln 4) = \tfrac12(3 - 1.386) = 0.807` },
          { do: <>Add up.</>, math: r`0 + 0.5 + 0.807 = 1.307` },
        ]}
        check={<>The first one is asleep: it says the same about every picture and costs nothing. If you see a KL of 0 for one of your hidden numbers, that&rsquo;s what has happened.</>}
      />
    ),
  },
  {
    id: "el-a5", band: 1, many: true,
    statement: <>Which statements about a variational autoencoder are true?</>,
    options: opts(<>For making new pictures, you don&rsquo;t need the encoder.</>, <>The KL part can become negative.</>, <>Without the dice, you&rsquo;d get an ordinary autoencoder with an extra penalty.</>, <>The encoder gives the same bell curve for every picture if training went well.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Go through the machine in your head: picture, encoder, bell curve, dice, decoder, picture. Ask for each statement <strong>which part</strong> it&rsquo;s about.</>}
        choices={[
          <>True. New pictures come from the dice and the decoder: draw z from the standard bell curve and let it draw.</>,
          <>False. A KL divergence is never below 0, and it&rsquo;s 0 only if both distributions are the same.</>,
          <>True. With &sigma; = 0, z = &mu;, a point as in an ordinary autoencoder. The part &mu;&sup2;/2 remains as a pull towards 0.</>,
          <>False. That would be the failure: the same bell curve for all means that the code says nothing about the picture.</>,
        ]}
        right="A, C"
        check={<>C explains why the dice matter so much. The pull towards 0 alone doesn&rsquo;t close the gaps in the map. It&rsquo;s the clouds that do it.</>}
      />
    ),
  },
  {
    id: "el-b1", band: 2,
    statement: <>&mu; = 1, &sigma; = 0.5, &epsilon; = &minus;1, and the loss is <M>{r`(z - 2)^2`}</M>. What are the slopes with respect to &mu; and &sigma;? A step with step size 0.1 against the slope: what are &mu; and &sigma; afterwards?</>,
    answer: r`-3,\ 3;\ \ 1.3,\ 0.2`, verify: "-3, 3, 1.3, 0.2",
    solution: (
      <Solve
        idea={<>The die is a fixed number. So z = &mu; + &sigma;&epsilon; is an ordinary formula, and the <strong>chain rule</strong> goes straight through it.</>}
        steps={[
          { do: <>The hidden number.</>, math: r`z = 1 + 0.5\cdot(-1) = 0.5` },
          { do: <>The slope at z.</>, math: r`2(z - 2) = 2\cdot(-1.5) = -3` },
          { do: <>For &mu; times 1, for &sigma; times the die.</>, math: r`\frac{\partial L}{\partial\mu} = -3, \qquad \frac{\partial L}{\partial\sigma} = -3\cdot(-1) = 3` },
          { do: <>One step.</>, math: r`\mu = 1 + 0.3 = 1.3, \qquad \sigma = 0.5 - 0.3 = 0.2` },
        ]}
        check={<>The goal is 2. &mu; moves towards it, good. And &sigma; shrinks, because this throw went the wrong way. With &epsilon; = +1, z would be 1.5, and &sigma; would have been pulled <em>up</em> a little. On average over many throws, it shrinks.</>}
      />
    ),
  },
  {
    id: "el-b2", band: 2,
    statement: <>What&rsquo;s the slope of the KL part <M>{r`\tfrac12(\mu^2 + \sigma^2 - 1 - \ln\sigma^2)`}</M> with respect to &mu; and to &sigma;? Give the values for &mu; = 0.8 and &sigma; = 0.5. For which &sigma; is the KL part smallest?</>,
    answer: r`\mu,\ \ \sigma - \tfrac1\sigma;\ \ 0.8,\ -1.5;\ \ 1`, verify: "0.8, -1.5, 1",
    solution: (
      <Solve
        idea={<>Differentiate term by term. For the logarithm, use <M>{r`\ln\sigma^2 = 2\ln\sigma`}</M> first, then its slope is <strong>2/&sigma;</strong>.</>}
        steps={[
          { do: <>With respect to &mu;.</>, math: r`\tfrac12\cdot 2\mu = \mu = 0.8` },
          { do: <>With respect to &sigma;.</>, math: r`\tfrac12\left(2\sigma - \frac{2}{\sigma}\right) = \sigma - \frac1\sigma = 0.5 - 2 = -1.5` },
          { do: <>Set it to 0.</>, math: r`\sigma = \frac1\sigma \;\Rightarrow\; \sigma^2 = 1 \;\Rightarrow\; \sigma = 1` },
        ]}
        check={<>The pull on &mu; grows evenly with the distance, like a spring. The one on &sigma; gets endlessly strong near 0, because of 1/&sigma;. So the clouds can never shrink to points entirely.</>}
      />
    ),
  },
  {
    id: "el-b3", band: 2,
    statement: <>A hidden cause is A with 70% and B with 30%. With A, you see &ldquo;red&rdquo; in 20% of the cases, with B in 90%. You see red. How likely is red altogether? How likely is it that the cause was B? How large is the KL divergence from the guess q = (0.5, 0.5) to the true causes, to three decimals?</>,
    answer: r`0.41,\ \ \tfrac{27}{41},\ \ 0.053`, verify: "0.41, 27/41, 0.053",
    solution: (
      <Solve
        idea={<>First add up over the causes, then turn round with Bayes. For the KL divergence, the <strong>guess stands in front</strong>: its chances are the weights.</>}
        steps={[
          { do: <>Red, both ways.</>, math: r`0.7\cdot 0.2 + 0.3\cdot 0.9 = 0.14 + 0.27 = 0.41` },
          { do: <>The shares of the two causes.</>, math: r`B: \frac{0.27}{0.41} = \frac{27}{41} = 0.659, \qquad A: \frac{14}{41} = 0.341` },
          { do: <>The KL divergence.</>, math: r`0.5\ln\frac{0.5}{0.341} + 0.5\ln\frac{0.5}{0.659} = 0.1912 - 0.1379 = 0.0533` },
        ]}
        check={<>B was rarer to begin with, but red speaks strongly for it. The guess half and half isn&rsquo;t bad, and the small KL says so. With q = (0.341, 0.659), it would be 0.</>}
      />
    ),
  },
  {
    id: "el-b4", band: 2,
    statement: <>The noise on the pixels has the spread s. The rebuilding part of the loss is the summed squared error divided by <M>{r`2s^2`}</M>. A digit has a summed squared error of 1.28. How large is the part for s = 0.4, and how large for s = 0.2? The KL is 5. In which case does the KL carry more weight, and what &beta; at s = 0.2 would give the same balance as &beta; = 1 at s = 0.4?</>,
    answer: r`4,\ \ 16;\ \ s = 0.4;\ \ \beta = 4`, verify: "4, 16, 4",
    solution: (
      <Solve
        idea={<>The balance between the two parts is a <strong>ratio</strong>. If one side becomes four times as large, the other has to as well, for the ratio to stay the same.</>}
        steps={[
          { do: <>s = 0.4.</>, math: r`\frac{1.28}{2\cdot 0.16} = \frac{1.28}{0.32} = 4` },
          { do: <>s = 0.2.</>, math: r`\frac{1.28}{2\cdot 0.04} = \frac{1.28}{0.08} = 16` },
          { do: <>The KL weighs more against 4 than against 16.</>, math: r`\frac54 > \frac{5}{16}` },
          { do: <>For the same balance at s = 0.2, the KL must become four times as heavy.</>, math: r`\beta = \frac{16}{4} = 4` },
        ]}
        check={<>So s and &beta; are the same dial, turned at two ends: <M>{r`\beta \propto 1/s^2`}</M> gives the same balance. Whoever sets s without thinking has already chosen a &beta;.</>}
      />
    ),
  },
  {
    id: "el-b5", band: 2,
    statement: <>A VQ-VAE turns a picture of 128 by 128 pixels with 24 bits each into 16 by 16 places. The list has 512 entries. How many bits does the code have? By what factor is that less, to the nearest whole number? What&rsquo;s changed if the list gets twice as many entries: how many more bits?</>,
    answer: r`2304,\ \ 171,\ \ 256`, verify: "2304, 171, 256",
    solution: (
      <Solve
        idea={<>Each place holds one of K entries, and to name one of K things, you need <strong>log&#8322; K</strong> bits. Multiply by the number of places.</>}
        steps={[
          { do: <>Bits for one place.</>, math: r`\log_2 512 = 9` },
          { do: <>For all of them.</>, math: r`16\cdot 16\cdot 9 = 2304` },
          { do: <>Against the picture.</>, math: r`\frac{128\cdot 128\cdot 24}{2304} = \frac{393\,216}{2304} \approx 171` },
          { do: <>Twice the list is one bit more for each place.</>, math: r`256\cdot 1 = 256` },
        ]}
        check={<>Doubling the list costs only 11% more bits. Doubling the number of places in both directions would cost four times as many. So a longer list is the cheap way to more detail, as long as all its entries get used.</>}
      />
    ),
  },
  {
    id: "el-c1", band: 3,
    statement: <>Derive the KL divergence from a bell curve with &mu; and &sigma; to the standard one, from <M>{r`\mathbb E_q[\ln q(z) - \ln p(z)]`}</M>. Which value does <M>{r`\mathbb E_q[z^2]`}</M> have for &mu; = 3 and &sigma; = 2, and what&rsquo;s the KL, to three decimals?</>,
    answer: r`13,\ \ 5.307`, verify: "13, 5.307",
    solution: (
      <Solve
        idea={<>Write down both logarithms. The constants cancel out, and what&rsquo;s left are means of squares, which you know: <M>{r`\mathbb E[(z-\mu)^2] = \sigma^2`}</M> and <M>{r`\mathbb E[z^2] = \mu^2 + \sigma^2`}</M>.</>}
        steps={[
          { do: <>The logarithms.</>, math: r`\ln q = -\ln\sigma - \tfrac12\ln 2\pi - \frac{(z-\mu)^2}{2\sigma^2}, \qquad \ln p = -\tfrac12\ln 2\pi - \frac{z^2}{2}` },
          { do: <>Subtract and take the mean.</>, math: r`-\ln\sigma - \frac{\sigma^2}{2\sigma^2} + \frac{\mu^2 + \sigma^2}{2} = \tfrac12\left(\mu^2 + \sigma^2 - 1 - \ln\sigma^2\right)` },
          { do: <>The mean of the squares here.</>, math: r`3^2 + 2^2 = 13` },
          { do: <>The KL.</>, math: r`\tfrac12(13 - 1 - \ln 4) = \tfrac12\cdot 10.614 = 5.307` },
        ]}
        check={<>For &mu; = 0 and &sigma; = 1, the formula gives <M>{r`\tfrac12(0 + 1 - 1 - 0) = 0`}</M>. And 4.5 of the 5.307 come from the shift alone.</>}
      />
    ),
  },
  {
    id: "el-c2", band: 3,
    statement: <>A picture has one pixel, x = 1. The story: z comes from the standard bell curve, and x = z plus noise with spread 1. How is x distributed altogether, so which variance has it? What are the middle and the variance of the true causes, given x = 1? What&rsquo;s log p(x = 1), to three decimals?</>,
    answer: r`2;\ \ \tfrac12,\ \tfrac12;\ \ -1.516`, verify: "2, 1/2, 1/2, -1.516",
    solution: (
      <Solve
        idea={<>Everything is a bell curve here. The sum of two independent ones is one again, with <strong>added variances</strong>. For the causes, multiply prior and story, and complete the square.</>}
        steps={[
          { do: <>The variance of x.</>, math: r`1 + 1 = 2` },
          { do: <>Prior times story, as a function of z.</>, math: r`-\frac{z^2}{2} - \frac{(1 - z)^2}{2} = -z^2 + z - \tfrac12 = -\left(z - \tfrac12\right)^2 - \tfrac14` },
          { do: <>Compare with a bell curve.</>, math: r`-\frac{(z - m)^2}{2v} \;\Rightarrow\; m = \tfrac12,\ v = \tfrac12` },
          { do: <>The density of a bell curve with variance 2 at 1.</>, math: r`-\tfrac12\ln(2\pi\cdot 2) - \frac{1}{2\cdot 2} = -1.266 - 0.25 = -1.516` },
        ]}
        check={<>The best guess for the cause lies halfway between 0, where causes usually are, and 1, what you saw. Both sources are equally reliable, so they meet in the middle.</>}
      />
    ),
  },
  {
    id: "el-c3", band: 3,
    statement: <>In the world of the last problem, you guess with a bell curve of middle m and variance &frac12;. Write the ELBO for x = 1 as a function of m. For which m is it largest, and how large is it there, to three decimals? What does this say about the gap?</>,
    answer: r`m = \tfrac12,\ \ -1.516`, verify: "1/2, -1.516",
    solution: (
      <Solve
        idea={<>Take the means under the guess: <M>{r`\mathbb E[(1-z)^2] = (1-m)^2 + \tfrac12`}</M>. The KL comes from the formula. Then look for the <strong>vertex</strong> of the parabola.</>}
        steps={[
          { do: <>The rebuilding part.</>, math: r`-\tfrac12\ln 2\pi - \tfrac12\left((1 - m)^2 + \tfrac12\right)` },
          { do: <>The KL part.</>, math: r`\tfrac12\left(m^2 + \tfrac12 - 1 - \ln\tfrac12\right)` },
          { do: <>Only the terms with m, differentiated.</>, math: r`(1 - m) - m = 0 \;\Rightarrow\; m = \tfrac12` },
          { do: <>Put it in.</>, math: r`-0.919 - \tfrac12\cdot 0.75 - \tfrac12\left(0.75 - 1 + 0.693\right) = -0.919 - 0.375 - 0.222 = -1.516` },
        ]}
        check={<>That&rsquo;s exactly log p(x) from the last problem. The gap is 0, because the guess has hit the true causes exactly. That&rsquo;s possible only because they really are a bell curve here.</>}
      />
    ),
  },
  {
    id: "el-c4", band: 3,
    statement: <>A hidden number could have &mu; = &plusmn;a and spread &sigma;, half of the pictures +a, half &minus;a. It then costs <M>{r`\tfrac12(a^2 + \sigma^2 - 1 - \ln\sigma^2)`}</M> for each picture. Suppose the codes of all pictures together should have variance 1, so <M>{r`a^2 + \sigma^2 = 1`}</M>. What&rsquo;s the price then, as a function of &sigma;? How large is it for &sigma; = 0.5, in nats and in bits, to three decimals? What does the number mean?</>,
    answer: r`-\ln\sigma;\ \ 0.693,\ \ 1`, verify: "0.693, 1",
    solution: (
      <Solve
        idea={<>With the condition, the first terms cancel out, and only the logarithm remains. Then remember that a KL is a number of <strong>nats</strong>, and a bit is ln 2 nats.</>}
        steps={[
          { do: <>Put the condition in.</>, math: r`\tfrac12(1 - 1 - \ln\sigma^2) = -\ln\sigma` },
          { do: <>For &sigma; = 0.5.</>, math: r`-\ln 0.5 = 0.693` },
          { do: <>In bits.</>, math: r`\frac{0.693}{0.693} = 1` },
        ]}
        check={<>One bit: exactly what you need to say &ldquo;left cloud or right cloud&rdquo;. Each halving of &sigma; costs one bit more, because you can tell twice as many places apart. So the KL is the <em>length of the message</em> that the code carries.</>}
      />
    ),
  },
];
