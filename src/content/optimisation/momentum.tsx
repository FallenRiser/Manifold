import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for optimisation/momentum-by-hand. Recomputed in scripts/alg_cases/ball.py.
const r = String.raw;
const RULE = <>Use <M>{r`v \leftarrow \beta v - \eta g`}</M> and then <M>{r`w \leftarrow w + v`}</M>.</>;

export const MOMENTUM_PROBLEMS: Problem[] = [
  {
    id: "mo-a1", band: 1,
    statement: <>{RULE} At the moment <M>{r`w = 10`}</M> and the speed is <M>{r`v = 2`}</M>. The slope here is 4, <M>{r`\beta = 0.9`}</M> and <M>{r`\eta = 0.5`}</M>. What are the new speed and the new weight?</>,
    answer: r`-0.2,\ \ 9.8`, verify: "-0.2, 9.8",
    solution: (
      <Solve
        idea={<>A step with momentum has <strong>two halves</strong>. First the speed changes: a part of the old one stays, and the slope gives a push against itself. Then the weight moves by the <em>new</em> speed.</>}
        steps={[
          { do: <>Keep nine tenths of the old speed, and subtract step size times slope.</>, math: r`v = 0.9 \cdot 2 - 0.5 \cdot 4 = 1.8 - 2 = -0.2` },
          { do: <>Move the weight by the new speed.</>, math: r`w = 10 + (-0.2) = 9.8` },
        ]}
        check={<>Without momentum, the step would have been &minus;2, to 8. The ball was still rolling to the right, with speed 2, and the slope pushed it to the left. The two nearly cancelled. In the next step it will really go left.</>}
      />
    ),
  },
  {
    id: "mo-a2", band: 1,
    statement: <>The slope stays the same for a long time. How many times as large as a single push does the speed become with <M>{r`\beta = 0.95`}</M>? And with <M>{r`\beta = 0.8`}</M>?</>,
    answer: r`20,\ \ 5`, verify: "20, 5",
    solution: (
      <Solve
        idea={<>In each step the ball loses a share of its speed and gets the same push again. It gets faster until <strong>loss and push are equal</strong>. From then on the speed stays. You find it by asking when the speed no longer changes.</>}
        steps={[
          { do: <>Write p for the push and set old and new speed equal.</>, math: r`v = \beta v + p \quad\Rightarrow\quad (1 - \beta)\,v = p \quad\Rightarrow\quad v = \frac{p}{1 - \beta}` },
          { do: <>Put in 0.95.</>, math: r`\frac{1}{1 - 0.95} = \frac{1}{0.05} = 20` },
          { do: <>And 0.8.</>, math: r`\frac{1}{1 - 0.8} = \frac{1}{0.2} = 5` },
        ]}
        check={<>Another way: the pushes of the past add up as <M>{r`1 + \beta + \beta^2 + \dots`}</M>. For 0.8 that&rsquo;s 1 + 0.8 + 0.64 + 0.51 + 0.41 + &hellip;, and it creeps up to 5. A geometric series has the sum <M>{r`\frac{1}{1 - \beta}`}</M>, the same formula.</>}
      />
    ),
  },
  {
    id: "mo-a3", band: 1,
    statement: <>PyTorch writes momentum differently: <M>{r`v \leftarrow \beta v + g`}</M> and then <M>{r`w \leftarrow w - \eta v`}</M>. Now <M>{r`w = 1`}</M>, <M>{r`v = 3`}</M>, <M>{r`g = 2`}</M>, <M>{r`\beta = 0.5`}</M> and <M>{r`\eta = 0.1`}</M>. What are the new <M>v</M> and the new <M>w</M>?</>,
    answer: r`3.5,\ \ 0.65`, verify: "3.5, 0.65",
    solution: (
      <Solve
        idea={<>Here the <M>v</M> is a <strong>sum of slopes</strong>, not a speed. The step size comes in only at the end, and so does the minus sign. The idea is the same: part of the old value stays, and the new slope is added.</>}
        steps={[
          { do: <>Keep half of the old value and add the slope.</>, math: r`v = 0.5 \cdot 3 + 2 = 3.5` },
          { do: <>Now the step: minus step size times v.</>, math: r`w = 1 - 0.1 \cdot 3.5 = 0.65` },
        ]}
        check={<>Translate it into the other form. There, the speed is &minus;0.1 times this v, so it was &minus;0.3. New speed: <M>{r`0.5\cdot(-0.3) - 0.1\cdot 2 = -0.35`}</M>. The weight goes from 1 to 0.65. The same step, written down in another way.</>}
      />
    ),
  },
  {
    id: "mo-a4", band: 1, many: true,
    statement: <>What&rsquo;s true about momentum?</>,
    options: opts(<>In a narrow valley, the pushes across largely cancel, and those along the floor add up.</>, <>It&rsquo;s faster than plain descent in every landscape.</>, <>With <M>{r`\beta = 0`}</M> it&rsquo;s plain descent.</>, <>The ball can roll past the lowest point.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>Think of a <strong>heavy ball</strong>. What does speed do for it when the pushes always point the same way? What if they change sides? And what happens when it reaches the lowest point while it&rsquo;s still fast?</>}
        choices={[
          <>True. Across, the slope changes its sign again and again, so pushes to the left and to the right cancel. Along the floor it keeps its sign, so the speed builds up.</>,
          <>False. In a round bowl nothing has to cancel, and plain descent with a good step size is quick. The ball overshoots there, and in our lab it needed 79 steps against 12.</>,
          <>True. With 0 nothing of the old speed is kept, so the step is just minus step size times slope.</>,
          <>True. At the lowest point the slope is 0, but the speed isn&rsquo;t. The ball rolls on, up the other side, and comes back.</>,
        ]}
        right="A, C, D"
        check={<>B is what many people believe. The test is easy: look for a landscape where the repair has nothing to repair. A good question for every optimiser is &ldquo;when is it worse?&rdquo;, and if nobody can answer it, nobody has looked.</>}
      />
    ),
  },
  {
    id: "mo-a5", band: 1,
    statement: <>You have 10,000 training examples and use batches of 40. How many steps does one epoch have? How many do you take in 5 epochs?</>,
    answer: r`250,\ \ 1250`, verify: "250, 1250",
    solution: (
      <Solve
        idea={<>An <strong>epoch</strong> is one walk through all the examples. A <strong>step</strong> uses one batch. So the number of steps in an epoch is the number of batches that fit into the data.</>}
        steps={[
          { do: <>Divide the examples by the size of a batch.</>, math: r`\frac{10\,000}{40} = 250` },
          { do: <>Five walks have five times as many.</>, math: r`5 \cdot 250 = 1250` },
        ]}
        check={<>Go backwards: 1,250 steps with 40 examples each are 50,000 examples, that&rsquo;s five times 10,000. If you double the batch, an epoch has only half as many steps. That&rsquo;s easy to forget when you compare two runs &ldquo;after 5 epochs&rdquo;.</>}
      />
    ),
  },
  {
    id: "mo-b1", band: 2,
    statement: <>{RULE} The slope changes its sign in every step: 1, &minus;1, 1, &minus;1 and so on. With <M>{r`\beta = 0.5`}</M>, <M>{r`\eta = 1`}</M> and speed 0 at the start, what&rsquo;s the speed after the second step, and after the third? And which size does it settle at in the long run?</>,
    answer: r`\tfrac12,\ \ -\tfrac34,\ \ \tfrac23`, verify: "1/2, -3/4, 2/3",
    solution: (
      <Solve
        idea={<>That&rsquo;s the direction <strong>across</strong> the valley: left, right, left, right. Each push partly cancels what&rsquo;s left of the one before. In the long run the speed keeps its size and only flips its sign. Use that to find it.</>}
        steps={[
          { do: <>First step: the slope is 1, so the push is &minus;1.</>, math: r`v_1 = 0.5\cdot 0 - 1 = -1` },
          { do: <>Second step: the slope is &minus;1, so the push is +1.</>, math: r`v_2 = 0.5\cdot(-1) + 1 = \tfrac12` },
          { do: <>Third step: the push is &minus;1 again.</>, math: r`v_3 = 0.5\cdot\tfrac12 - 1 = -\tfrac34` },
          { do: <>In the long run the speed goes from s to &minus;s with a push of the size 1.</>, math: r`s = -0.5\,s + 1 \quad\Rightarrow\quad 1.5\,s = 1 \quad\Rightarrow\quad s = \tfrac23` },
        ]}
        check={<>With pushes that always agree, the speed would settle at <M>{r`1/(1 - 0.5) = 2`}</M>. With pushes that alternate, at <M>{r`1/(1 + 0.5) = \tfrac23`}</M>. So momentum makes the floor of the valley three times as fast as the walls. With 0.9 it&rsquo;s 10 against 0.53, nineteen times.</>}
      />
    ),
  },
  {
    id: "mo-b2", band: 2,
    statement: <>The ball starts at rest, and the slope stays the same. After how many steps does it have at least 90% of its top speed with <M>{r`\beta = 0.9`}</M>? And with <M>{r`\beta = 0.99`}</M>?</>,
    answer: r`22,\ \ 230`, verify: "22, 230",
    solution: (
      <Solve
        idea={<>After n steps the speed has reached the share <M>{r`1 - \beta^n`}</M> of its top speed. What&rsquo;s still missing shrinks by the factor <M>{r`\beta`}</M> each time. So ask when the <strong>missing part</strong> falls to a tenth.</>}
        steps={[
          { do: <>The missing part has to be at most 0.1.</>, math: r`\beta^n \le 0.1 \quad\Rightarrow\quad n \ge \frac{\ln 0.1}{\ln\beta}` },
          { do: <>For 0.9:</>, math: r`\frac{\ln 0.1}{\ln 0.9} \approx \frac{-2.303}{-0.1054} \approx 21.9 \ \to\ 22` },
          { do: <>For 0.99:</>, math: r`\frac{\ln 0.1}{\ln 0.99} \approx \frac{-2.303}{-0.01005} \approx 229.1 \ \to\ 230` },
        ]}
        check={<>A rule of thumb: the memory reaches back about <M>{r`1/(1 - \beta)`}</M> steps, that&rsquo;s 10 and 100. For 90% you need about 2.3 times that, 23 and 230. A memory of 0.99 makes the ball ten times as fast, but it takes hundreds of steps to get going, and as many to stop.</>}
      />
    ),
  },
  {
    id: "mo-b3", band: 2,
    statement: <>A valley has the condition number 100. By which factor does plain descent shrink the distance in each step, with the best step size? And momentum, with the best step size and the best <M>{r`\beta`}</M>?</>,
    answer: r`\tfrac{99}{101},\ \ \tfrac{9}{11}`, verify: "99/101, 9/11",
    solution: (
      <Solve
        idea={<>Both have the same formula, <M>{r`\frac{k - 1}{k + 1}`}</M>. For plain descent, k is the condition number itself. For momentum it&rsquo;s its <strong>square root</strong>. That&rsquo;s the whole gain.</>}
        steps={[
          { do: <>Plain descent:</>, math: r`\frac{100 - 1}{100 + 1} = \frac{99}{101} \approx 0.980` },
          { do: <>For momentum, take the root first.</>, math: r`\sqrt{100} = 10, \qquad \frac{10 - 1}{10 + 1} = \frac{9}{11} \approx 0.818` },
        ]}
        check={<>How many steps is that for a tenth of the distance? <M>{r`\ln 0.1/\ln\tfrac{99}{101} \approx 115`}</M> against <M>{r`\ln 0.1/\ln\tfrac{9}{11} \approx 11.5`}</M>. Ten times fewer, the root of 100. In practice you get less, because nobody tells you the best values.</>}
      />
    ),
  },
  {
    id: "mo-b4", band: 2, many: true,
    statement: <>You train with small random batches and a constant step size. Which statements are true?</>,
    options: opts(<>The slope of a batch is right on average.</>, <>In the end the weights come to rest exactly at the lowest point.</>, <>With a smaller step size, the weights wander less in the end.</>, <>With a batch four times as large, the slope&rsquo;s error is a quarter as large.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>A batch is a random <strong>sample</strong>. So everything you know about sample means holds: right on average, with an error that falls like the square root. And an error that never vanishes pushes the weights around for ever.</>}
        choices={[
          <>True. Every example has the same chance of being drawn, so the mean over all possible batches is the exact slope.</>,
          <>False. At the lowest point the exact slope is 0, but the slope of a batch usually isn&rsquo;t. So the next step leads away again.</>,
          <>True. Each push is multiplied by the step size. Smaller steps make a smaller circle around the lowest point, and that&rsquo;s why the step size is lowered towards the end.</>,
          <>False. It&rsquo;s only half as large. The error falls with the root of the batch, and the root of 4 is 2.</>,
        ]}
        right="A, C"
        check={<>In the lab with one example in each batch, the final height was 0.41 with step size 0.05 and 0.058 with 0.01. Smaller steps, smaller circle. But neither of them reached 0, and more steps wouldn&rsquo;t have changed that.</>}
      />
    ),
  },
  {
    id: "mo-b5", band: 2,
    statement: <>You can afford to look at 6,400 examples in all. With batches of 1, that gives 6,400 steps. How many steps are there with batches of 64? And how many times smaller is the error of each slope?</>,
    answer: r`100,\ \ 8`, verify: "100, 8",
    solution: (
      <Solve
        idea={<>The budget is the number of examples you look at. A larger batch buys <strong>better slopes</strong> and pays with <strong>fewer steps</strong>. The steps fall in proportion, the error only with the root.</>}
        steps={[
          { do: <>Divide the budget by the batch.</>, math: r`\frac{6400}{64} = 100` },
          { do: <>The error falls with the root of the batch.</>, math: r`\sqrt{64} = 8` },
        ]}
        check={<>64 times fewer steps for slopes that are 8 times better. That&rsquo;s a poor deal, as long as you count examples. But a computer can work on 64 examples at the same time, so 100 steps may take far less time than 6,400. What&rsquo;s cheap depends on what you&rsquo;re short of.</>}
      />
    ),
  },
  {
    id: "mo-c1", band: 3,
    statement: <>A ball reaches a completely flat plain with the speed 5. From here on, all slopes are 0. How far does it still roll with <M>{r`\beta = 0.9`}</M>, if you wait long enough? And with <M>{r`\beta = 0.5`}</M>?</>,
    answer: r`45,\ \ 5`, verify: "45, 5",
    solution: (
      <Solve
        idea={<>Don&rsquo;t follow the ball for hundreds of steps. Without pushes, each step is the last one times <M>{r`\beta`}</M>. The total distance is a <strong>geometric series</strong>, and you know its sum. Look carefully at the first term: before the ball moves, the speed has already been multiplied once.</>}
        steps={[
          { do: <>List the steps from here on.</>, math: r`5\beta + 5\beta^2 + 5\beta^3 + \dots` },
          { do: <>Take the first term out, and add up the rest.</>, math: r`5\beta\,(1 + \beta + \beta^2 + \dots) = \frac{5\beta}{1 - \beta}` },
          { do: <>Put in both values.</>, math: r`\frac{5\cdot 0.9}{0.1} = 45, \qquad \frac{5\cdot 0.5}{0.5} = 5` },
        ]}
        check={<>For 0.5 you can add it up: 2.5 + 1.25 + 0.625 + &hellip; creeps up to 5. This is why momentum gets across plateaus where plain descent stops dead. It&rsquo;s also why it rolls so far past the goal.</>}
      />
    ),
  },
  {
    id: "mo-c2", band: 3,
    statement: <>One program uses <M>{r`v \leftarrow 0.9v - \eta g`}</M> and <M>{r`w \leftarrow w + v`}</M>. Another uses the fading mean <M>{r`m \leftarrow 0.9m + 0.1g`}</M> and <M>{r`w \leftarrow w - \eta' m`}</M>. Both start at 0. If the second program uses <M>{r`\eta' = 0.1`}</M>, which <M>{r`\eta`}</M> makes the first one take exactly the same steps? And if the first uses <M>{r`\eta = 0.02`}</M>, which <M>{r`\eta'`}</M> do you need?</>,
    answer: r`0.01,\ \ 0.2`, verify: "0.01, 0.2",
    solution: (
      <Solve
        idea={<>Two programs take the same steps if one can be <strong>rewritten</strong> into the other. Try <M>{r`v = -\eta' m`}</M> and see whether the rule for m turns into the rule for v. Then you can read off the step size.</>}
        steps={[
          { do: <>Multiply the rule for m by <M>{r`-\eta'`}</M>.</>, math: r`-\eta' m \leftarrow 0.9\,(-\eta' m) - 0.1\,\eta'\,g` },
          { do: <>That&rsquo;s the rule for v, if the factors in front of g agree.</>, math: r`\eta = 0.1\,\eta'` },
          { do: <>For <M>{r`\eta' = 0.1`}</M>:</>, math: r`\eta = 0.1\cdot 0.1 = 0.01` },
          { do: <>And the other way round, for <M>{r`\eta = 0.02`}</M>:</>, math: r`\eta' = \frac{0.02}{0.1} = 0.2` },
        ]}
        check={<>With a slope that&rsquo;s always 1, the first program reaches the speed <M>{r`\eta/0.1`}</M>, that&rsquo;s 0.1 for 0.01. The mean m reaches 1, so the second program steps by 0.1 as well. If you carry a step size over from one program to another without this factor of 10, you wonder for days why it doesn&rsquo;t train.</>}
      />
    ),
  },
  {
    id: "mo-c3", band: 3,
    statement: <>Momentum with <M>{r`\beta = 0.81`}</M> swings around the lowest point of a bowl. You know that it&rsquo;s swinging, but neither the curvature nor the step size. By which factor does the width of the swings shrink in each step? After how many steps is it below 1% of the start?</>,
    answer: r`0.9,\ \ 44`, verify: "0.9, 44",
    solution: (
      <Solve
        idea={<>It sounds as if something were missing. But look at the equation behind momentum, <M>{r`\lambda^2 - (1 + \beta - \eta c)\lambda + \beta = 0`}</M>. If the ball <strong>swings</strong>, the two solutions are complex and equally large. Their product is the last term, <M>{r`\beta`}</M>. So each has the size <M>{r`\sqrt\beta`}</M>, whatever the curvature and the step size are.</>}
        steps={[
          { do: <>Take the root.</>, math: r`\sqrt{0.81} = 0.9` },
          { do: <>Ask when this factor, applied n times, falls below 0.01.</>, math: r`0.9^{\,n} < 0.01 \quad\Rightarrow\quad n > \frac{\ln 0.01}{\ln 0.9} \approx 43.7` },
          { do: <>Round up.</>, math: r`n = 44` },
        ]}
        check={<>With the usual 0.9 the factor is <M>{r`\sqrt{0.9} \approx 0.949`}</M>, and 1% takes 88 steps. That&rsquo;s why the ball with 0.9 needed roughly 80 to 90 steps in the lab, in the round bowl and in the narrow valley, for nearly every step size.</>}
      />
    ),
  },
  {
    id: "mo-c4", band: 3,
    statement: <>One single batch was crazy, and its slope was 1,000 instead of the usual 1. With <M>{r`\beta = 0.9`}</M>, its push fades by a factor of 0.9 in every step. After how many steps is what&rsquo;s left of it smaller than one ordinary push?</>,
    answer: r`66`, verify: "66",
    solution: (
      <Solve
        idea={<>Momentum remembers good slopes <strong>and bad ones</strong>. The push from k steps ago still counts with the weight <M>{r`\beta^k`}</M>. So one crazy batch doesn&rsquo;t spoil one step, it spoils many. Ask how long.</>}
        steps={[
          { do: <>After k steps, this is left of the crazy push, compared with an ordinary one.</>, math: r`1000 \cdot 0.9^{\,k}` },
          { do: <>It should be below 1.</>, math: r`0.9^{\,k} < \frac{1}{1000} \quad\Rightarrow\quad k > \frac{\ln 1000}{-\ln 0.9} \approx \frac{6.9078}{0.10536} \approx 65.6` },
          { do: <>Round up.</>, math: r`k = 66` },
        ]}
        check={<>And how far has the ball been pushed off in all? By <M>{r`1000/(1 - 0.9) = 10\,000`}</M> ordinary pushes. That&rsquo;s a strong reason to clip the slope <em>before</em> it goes into the memory. With a limit of 5, the same batch would have done as much harm as five ordinary ones.</>}
      />
    ),
  },
];
