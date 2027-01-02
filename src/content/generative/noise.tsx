import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Ruining and repairing single numbers. Recomputed in scripts/alg_cases/ruined.py.
const r = String.raw;

export const NOISE_PROBLEMS: Problem[] = [
  {
    id: "gn-a1", band: 1,
    statement: <>Two steps of ruin with &beta; = 0.1 and &beta; = 0.5. What share of the picture&rsquo;s variance is left after both? With which factor is the picture itself multiplied (two decimals)?</>,
    answer: r`0.45,\ 0.67`, verify: "0.45, 0.67",
    solution: (
      <Solve
        idea={<>In each step, the share <M>{r`\alpha = 1 - \beta`}</M> of the variance <strong>stays</strong>. Several steps one after another: multiply. The picture itself gets multiplied by the <em>root</em>, because a variance is a square.</>}
        steps={[
          { do: <>What stays in each step.</>, math: r`1 - 0.1 = 0.9, \qquad 1 - 0.5 = 0.5` },
          { do: <>Both together.</>, math: r`\bar\alpha_2 = 0.9\cdot 0.5 = 0.45` },
          { do: <>The factor in front of the picture.</>, math: r`\sqrt{0.45} = 0.67` },
        ]}
        check={<>Adding up the &beta;s would give 0.6 lost and 0.4 left. That&rsquo;s wrong, because the second step takes half of what&rsquo;s <em>still there</em>, so half of 0.9.</>}
      />
    ),
  },
  {
    id: "gn-a2", band: 1,
    statement: <>At step t, <M>{r`\bar\alpha_t`}</M> = 0.64. The clean pixel is <M>{"x_0"}</M> = &minus;1, the noise is &epsilon; = 2. What does the network see?</>,
    answer: r`0.4`, verify: "0.4",
    solution: (
      <Solve
        idea={<>Jump straight there: the picture times <M>{r`\sqrt{\bar\alpha_t}`}</M> plus the noise times <M>{r`\sqrt{1-\bar\alpha_t}`}</M>.</>}
        steps={[
          { do: <>The two shares.</>, math: r`\sqrt{0.64} = 0.8, \qquad \sqrt{0.36} = 0.6` },
          { do: <>Mix.</>, math: r`x_t = 0.8\cdot(-1) + 0.6\cdot 2 = 0.4` },
        ]}
        check={<>0.8&sup2; + 0.6&sup2; = 1, so the shares are right. A dark pixel (&minus;1) has become a rather light one because the noise was strong.</>}
      />
    ),
  },
  {
    id: "gn-a3", band: 1,
    statement: <>The network sees <M>{"x_t"}</M> = 0.4 at <M>{r`\bar\alpha_t`}</M> = 0.64 and guesses the noise &epsilon; = 1.5. What clean pixel does it believe in? The true noise was 2. How far off is the pixel from the true one, &minus;1?</>,
    answer: r`-0.625,\ 0.375`, verify: "-0.625, 0.375",
    solution: (
      <Solve
        idea={<>Turn the mixture round: take the guessed noise away with its share and divide by the share of the picture.</>}
        steps={[
          { do: <>Take the noise away.</>, math: r`0.4 - 0.6\cdot 1.5 = -0.5` },
          { do: <>Divide by the picture&rsquo;s share.</>, math: r`\hat x_0 = -0.5/0.8 = -0.625` },
          { do: <>The distance from the truth.</>, math: r`-0.625 - (-1) = 0.375` },
        ]}
        check={<>The noise was off by 0.5. In the picture, that becomes 0.5 &middot; 0.6/0.8 = 0.375. With more noise, the factor 0.6/0.8 would be larger, and so would the mistake.</>}
      />
    ),
  },
  {
    id: "gn-a4", band: 1,
    statement: <>With the order &ldquo;a cat&rdquo;, the network guesses a noise of 0.3 at one pixel, without an order 0.1. Which value is used with the push w = 0, with w = 2 and with w = 5?</>,
    answer: r`0.3,\ 0.7,\ 1.3`, verify: "0.3, 0.7, 1.3",
    solution: (
      <Solve
        idea={<>Start with the guess <em>with</em> the order and add w times the <strong>difference</strong> between the two. The difference is what&rsquo;s special about the order.</>}
        steps={[
          { do: <>The difference.</>, math: r`0.3 - 0.1 = 0.2` },
          { do: <>w = 0: no push.</>, math: r`0.3 + 0 = 0.3` },
          { do: <>w = 2.</>, math: r`0.3 + 2\cdot 0.2 = 0.7` },
          { do: <>w = 5.</>, math: r`0.3 + 5\cdot 0.2 = 1.3` },
        ]}
        check={<>All of them lie on a straight line through 0.1 and 0.3, further and further out. At w = &minus;1 you&rsquo;d be at 0.1, so without an order.</>}
      />
    ),
  },
  {
    id: "gn-a5", band: 1, many: true,
    statement: <>Which statements about training a diffusion model are true?</>,
    options: opts(<>For a training example, you have to go through all the steps up to t one by one.</>, <>The way of ruining has no weights that get learned.</>, <>The network learns with a squared error between the guessed and the true noise.</>, <>There&rsquo;s a separate network for each step.</>),
    verify: "B, C",
    solution: (
      <Solve
        idea={<>Go through the loop in your head: take a picture, draw a random time, mix in noise <strong>in one jump</strong>, let the one network guess, compare.</>}
        choices={[
          <>No. The jump formula leads to every step directly, because many small noises together are one large one.</>,
          <>Yes. How it&rsquo;s ruined is fixed beforehand by the schedule.</>,
          <>Yes. Squared error between the noise that was mixed in and the noise it guesses: that&rsquo;s the whole loss.</>,
          <>No. A single network gets the time as an additional input.</>,
        ]}
        right="B, C"
        check={<>B is what sets it apart from a VAE, whose way into the hidden space has to be learned.</>}
      />
    ),
  },
  {
    id: "gn-b1", band: 2,
    statement: <>All steps have the same &beta; = 0.02. After how many steps is less than 1% of the picture&rsquo;s variance left?</>,
    answer: r`228`, verify: "228",
    solution: (
      <Solve
        idea={<>After t steps, <M>{r`0.98^t`}</M> is left. Look for the first t at which that&rsquo;s <strong>below 0.01</strong>. An unknown in the exponent: take logarithms.</>}
        steps={[
          { do: <>What&rsquo;s wanted.</>, math: r`0.98^t < 0.01` },
          { do: <>Logarithms. Dividing by the negative ln 0.98 turns the sign round.</>, math: r`t > \frac{\ln 0.01}{\ln 0.98} = \frac{-4.6052}{-0.020203} = 227.9` },
          { do: <>The next whole number.</>, math: r`t = 228` },
        ]}
        check={<>A rule of thumb: for a small &beta;, <M>{r`(1-\beta)^t \approx e^{-\beta t}`}</M>. Then &beta;t has to be about 4.6, so t &asymp; 230. That fits.</>}
      />
    ),
  },
  {
    id: "gn-b2", band: 2,
    statement: <>&beta;<sub>t</sub> = 0.36 and <M>{r`\bar\alpha_t`}</M> = 0.36. You see <M>{"x_t"}</M> = 2, and the guessed noise is &epsilon; = 1. Where&rsquo;s the middle of the way back, <M>{r`\mu`}</M> (four decimals)?</>,
    answer: r`1.9375`, verify: "1.9375",
    solution: (
      <Solve
        idea={<>Take away the part of the noise that was added in <strong>this one step</strong>, <M>{r`\beta_t/\sqrt{1-\bar\alpha_t}`}</M> times the guess, and undo the shrinking of this step by dividing by <M>{r`\sqrt{\alpha_t}`}</M>.</>}
        steps={[
          { do: <>The single step: &alpha; = 1 &minus; 0.36.</>, math: r`\sqrt{\alpha_t} = \sqrt{0.64} = 0.8` },
          { do: <>All steps together.</>, math: r`\sqrt{1-\bar\alpha_t} = \sqrt{0.64} = 0.8` },
          { do: <>What gets taken away.</>, math: r`\frac{0.36}{0.8}\cdot 1 = 0.45` },
          { do: <>The middle.</>, math: r`\mu = \frac{2 - 0.45}{0.8} = 1.9375` },
        ]}
        check={<>Both 0.8s come from different things: the one from this step alone, the other from all of them. It&rsquo;s a coincidence of the numbers here, so keep them apart.</>}
      />
    ),
  },
  {
    id: "gn-b3", band: 2,
    statement: <>You&rsquo;re at <M>{r`\bar\alpha`}</M> = 0.36 with x = 1.4. The guessed noise is &epsilon; = 1. Jump to <M>{r`\bar\alpha`}</M> = 0.64 without dice, and from there, in another jump, to the end (<M>{r`\bar\alpha`}</M> = 1), where the network guesses 1.2 this time. Where are you after each jump?</>,
    answer: r`1.4,\ 0.85`, verify: "1.4, 0.85",
    solution: (
      <Solve
        idea={<>For each jump, first <strong>look behind the noise</strong>, then mix again with the shares of the goal and the same noise. At the end, no noise is mixed in any more.</>}
        steps={[
          { do: <>Jump 1, the clean pixel.</>, math: r`\hat x_0 = \frac{1.4 - 0.8\cdot 1}{0.6} = 1` },
          { do: <>Jump 1, mixed again.</>, math: r`0.8\cdot 1 + 0.6\cdot 1 = 1.4` },
          { do: <>Jump 2, the clean pixel, with the new guess.</>, math: r`\hat x_0 = \frac{1.4 - 0.6\cdot 1.2}{0.8} = 0.85` },
          { do: <>At the end, the shares are 1 and 0.</>, math: r`1\cdot 0.85 + 0 = 0.85` },
        ]}
        check={<>After the first jump, the number is the same as before, 1.4, but it&rsquo;s made of something else: 0.8 picture and 0.6 noise instead of 0.6 and 0.8. And the belief about the clean pixel has moved from 1 to 0.85.</>}
      />
    ),
  },
  {
    id: "gn-b4", band: 2,
    statement: <>Before a step, <M>{r`\bar\alpha_{t-1}`}</M> = 0.8, and then &beta;<sub>t</sub> = 0.25 follows. What&rsquo;s <M>{r`\bar\alpha_t`}</M>? How large is the variance <M>{r`\tilde\beta_t`}</M> of the exact way back?</>,
    answer: r`0.6,\ 0.125`, verify: "0.6, 0.125",
    solution: (
      <Solve
        idea={<>The share left gets multiplied by 1 &minus; &beta;. The variance of the way back is &beta;, but <strong>made smaller</strong> by the ratio of the noise before and after the step.</>}
        steps={[
          { do: <>What&rsquo;s left after the step.</>, math: r`\bar\alpha_t = 0.8\cdot 0.75 = 0.6` },
          { do: <>The ratio of the noises.</>, math: r`\frac{1-\bar\alpha_{t-1}}{1-\bar\alpha_t} = \frac{0.2}{0.4} = 0.5` },
          { do: <>The variance of the way back.</>, math: r`\tilde\beta_t = 0.5\cdot 0.25 = 0.125` },
        ]}
        check={<>It has to be smaller than &beta;, because you know the clean picture and so have an additional clue. And for the very first step, <M>{r`\bar\alpha_0 = 1`}</M>, it&rsquo;s 0: then you know exactly where you came from.</>}
      />
    ),
  },
  {
    id: "gn-b5", band: 2,
    statement: <>A straight path from the noise point &epsilon; = (2, &minus;2) to the data point x = (0, 4). Where are you at t = 0.75? What speed should the network give there?</>,
    answer: r`(0.5,\ 2.5),\ (-2,\ 6)`, verify: "0.5, 2.5, -2, 6",
    solution: (
      <Solve
        idea={<>On the straight path, the noise fades with 1 &minus; t and the data comes with t. The speed is the whole way divided by the whole time, so simply <strong>x &minus; &epsilon;</strong>, at every t.</>}
        steps={[
          { do: <>The place.</>, math: r`0.25\,(2,-2) + 0.75\,(0,4) = (0.5,\ 2.5)` },
          { do: <>The speed.</>, math: r`(0,4) - (2,-2) = (-2,\ 6)` },
        ]}
        check={<>Walk on for the remaining time of 0.25: (0.5, 2.5) + 0.25 &middot; (&minus;2, 6) = (0, 4). Arrived.</>}
      />
    ),
  },
  {
    id: "gn-c1", band: 3,
    statement: <>At one place and time, two straight paths cross. One has the speed (3, 1), the other (&minus;1, 1). Both are equally probable. Which speed does a network with a squared error learn there? How large is its mean squared error at this place, however well it&rsquo;s trained?</>,
    answer: r`(1, 1),\ 4`, verify: "1, 1, 4",
    solution: (
      <Solve
        idea={<>With the same input, the network can give only <strong>one</strong> answer. The squared error is smallest at the mean of the possible answers, and what&rsquo;s left over is their variance.</>}
        steps={[
          { do: <>The mean of the two.</>, math: r`\tfrac12\big((3,1) + (-1,1)\big) = (1, 1)` },
          { do: <>The squared distance to each.</>, math: r`(3-1)^2 + 0 = 4, \qquad (-1-1)^2 + 0 = 4` },
          { do: <>Their mean.</>, math: r`\tfrac12(4 + 4) = 4` },
        ]}
        check={<>So the loss of a perfectly trained model isn&rsquo;t 0. That&rsquo;s why you can&rsquo;t judge such models by their loss alone. And the crowd still arrives correctly, although nobody walks at (3, 1) or (&minus;1, 1) here.</>}
      />
    ),
  },
  {
    id: "gn-c2", band: 3,
    statement: <>A pixel is always 1 or &minus;1, with equal probability. At <M>{r`\bar\alpha`}</M> = 0.5, you see x = 1. How probable is it that the clean pixel was 1? What clean pixel does the best network (squared error) guess? (Three decimals.)</>,
    answer: r`0.944,\ 0.888`, verify: "0.944, 0.888",
    solution: (
      <Solve
        idea={<>Bayes: compare how well each of the two origins explains what you see. The network learns the <strong>mean</strong> of the possible pixels, weighted with these probabilities.</>}
        steps={[
          { do: <>From +1, you&rsquo;d expect 0.7071, from &minus;1 you&rsquo;d expect &minus;0.7071. The variance is 0.5 each time.</>, math: r`e^{-(1-0.7071)^2/(2\cdot 0.5)} = e^{-0.0858}, \qquad e^{-(1+0.7071)^2/(2\cdot 0.5)} = e^{-2.9142}` },
          { do: <>The ratio of the two.</>, math: r`e^{-0.0858 + 2.9142} = e^{2.8284} = 16.92` },
          { do: <>The probability of +1.</>, math: r`\frac{16.92}{17.92} = 0.9442` },
          { do: <>The mean pixel.</>, math: r`0.9442\cdot 1 + 0.0558\cdot(-1) = 0.888` },
        ]}
        check={<>0.888 isn&rsquo;t a pixel that exists in this world, only 1 and &minus;1 do. That&rsquo;s the grey smear at the start of the way back. The fewer possibilities are left, the closer it gets to 1.</>}
      />
    ),
  },
  {
    id: "gn-c3", band: 3,
    statement: <>All the data lies at a single point, <M>{"x_0"}</M> = 3. At <M>{r`\bar\alpha`}</M> = 0.64, you&rsquo;re at x = 1.8. What&rsquo;s the score there, so the slope of the log density? What noise should the network guess?</>,
    answer: r`\tfrac53,\ -1`, verify: "5/3, -1",
    solution: (
      <Solve
        idea={<>The noisy density is a single bell curve around <M>{r`\sqrt{\bar\alpha}\cdot 3`}</M> with the variance <M>{r`1-\bar\alpha`}</M>. The slope of its logarithm is <strong>&minus;(x &minus; middle)/variance</strong>.</>}
        steps={[
          { do: <>Middle and variance.</>, math: r`0.8\cdot 3 = 2.4, \qquad 1 - 0.64 = 0.36` },
          { do: <>The score.</>, math: r`-\frac{1.8 - 2.4}{0.36} = \frac{0.6}{0.36} = \frac53` },
          { do: <>The noise from the mixture: 1.8 = 2.4 + 0.6&epsilon;.</>, math: r`\varepsilon = \frac{1.8 - 2.4}{0.6} = -1` },
        ]}
        check={<>The rule from the page on arrows: score = &minus;&epsilon;/&radic;(1 &minus; &alpha;&#772;) = 1/0.6 = 5/3. The noise pushed to the left, so the arrow points to the right, towards 2.4.</>}
      />
    ),
  },
  {
    id: "gn-c4", band: 3,
    statement: <>A picture of 64 by 64 pixels gets noise with a spread of 1 on every pixel. You look at it from far away, so that each block of 8 by 8 pixels melts into its mean. What&rsquo;s the spread of the noise in a block? The picture was made larger from 8 by 8, so each block has one clean value. What share <M>{r`\bar\alpha`}</M> is needed so that a <em>block</em> has a signal-to-noise ratio of 1, if the clean blocks have a variance of 1?</>,
    answer: r`\tfrac18,\ \tfrac{1}{65}`, verify: "1/8, 1/65",
    solution: (
      <Solve
        idea={<>In the mean of n independent noises, the variance falls to <strong>1/n</strong>. The clean value stays what it is, because all the pixels of the block share it.</>}
        steps={[
          { do: <>64 pixels per block.</>, math: r`\text{variance } \tfrac{1}{64}, \qquad \text{spread } \tfrac18` },
          { do: <>Signal and noise in a block, with the shares.</>, math: r`\frac{\bar\alpha\cdot 1}{(1-\bar\alpha)/64} = 1` },
          { do: <>Solve.</>, math: r`64\,\bar\alpha = 1 - \bar\alpha \;\Rightarrow\; \bar\alpha = \tfrac{1}{65}` },
        ]}
        check={<>In a picture that really has only 8 by 8 pixels, the same point would be reached at <M>{r`\bar\alpha = 1/2`}</M>. So the large picture has to be ruined far more before its rough shape disappears. That&rsquo;s why large pictures need more noise.</>}
      />
    ),
  },
];
