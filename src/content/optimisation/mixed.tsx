import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Mixed set for optimisation/mixed-set, in no order. Recomputed in scripts/alg_cases/optmix.py.
const r = String.raw;
const at = (path: string, label: string) => ({ href: `/learn/optimisation/${path}`, label });
const EDGE = at("step-size", "Too short, too long, and the edge between"), ADA = at("adagrad", "Often and rarely used weights"), BALL = at("momentum", "A ball with weight"), CLIP = at("clipping", "Clipping: by value or by length");

export const MIXED_OPTIMISERS: Problem[] = [
  {
    id: "op-1", band: 1, from: EDGE,
    statement: <>The loss is <M>{r`L(x, y) = 2x^2 + \tfrac12y^2`}</M>. You start at (5, 10) with step size 0.3. Where are you after two steps?</>,
    answer: r`(0.2,\ 4.9)`, verify: "0.2, 4.9",
    solution: (
      <Solve
        idea={<>The two weights don&rsquo;t influence each other here, so you have <strong>two separate bowls</strong>. In each of them, a step multiplies the distance to 0 by <M>{r`1 - \eta c`}</M>. For two steps, square the factor.</>}
        steps={[
          { do: <>Differentiate twice to get the curvatures.</>, math: r`c_x = 4, \qquad c_y = 1` },
          { do: <>Work out the two factors.</>, math: r`1 - 0.3\cdot 4 = -0.2, \qquad 1 - 0.3 \cdot 1 = 0.7` },
          { do: <>Square them and multiply by the start.</>, math: r`5\cdot(-0.2)^2 = 0.2, \qquad 10 \cdot 0.7^2 = 4.9` },
        ]}
        check={<>Step by step for x: <M>{r`5 \to -1 \to 0.2`}</M>. It jumps over 0 each time and still gets closer quickly. For y: <M>{r`10 \to 7 \to 4.9`}</M>. The steep direction is nearly done and the flat one is still halfway, as in every valley.</>}
      />
    ),
  },
  {
    id: "op-2", band: 2, from: ADA,
    statement: <>A feature was present in 9 of the last 900 batches, another one in all 900. When a feature is present, its slope has the size 1. How many times as large is AdaGrad&rsquo;s next step for the rare one, compared with the common one? And how many times as often has the common weight been moved?</>,
    answer: r`10,\ \ 100`, verify: "10, 100",
    solution: (
      <Solve
        idea={<>AdaGrad divides by the root of the sum of squared slopes. If every slope has the size 1, that sum is simply <strong>how often the feature was present</strong>. So compare two roots.</>}
        steps={[
          { do: <>The divisors are the roots of the two counts.</>, math: r`\sqrt{9} = 3, \qquad \sqrt{900} = 30` },
          { do: <>The step is one over the divisor, so the rare one is larger by this factor.</>, math: r`\frac{1/3}{1/30} = 10` },
          { do: <>For the second question, only the counts matter.</>, math: r`\frac{900}{9} = 100` },
        ]}
        check={<>The rare weight is moved a hundred times less often, and each time ten times as far. So AdaGrad makes up for a part of the disadvantage, the root of it, and not for all. That&rsquo;s on purpose: three tests of something rare are still weak evidence.</>}
      />
    ),
  },
  {
    id: "op-3", band: 2, from: [CLIP, BALL],
    statement: <>The slope of a weight is 20 at every step. You clip it to 2, and the clipped slope goes into momentum with <M>{r`\beta = 0.9`}</M> and step size 0.01. How large does the speed get in the long run? And how large would it get without clipping?</>,
    answer: r`\tfrac15,\ \ 2`, verify: "1/5, 2",
    solution: (
      <Solve
        idea={<>Two parts, one after the other. First <strong>clipping</strong> changes the slope, then <strong>momentum</strong> builds up speed from it. In the long run, the speed is the push of a single step divided by <M>{r`1 - \beta`}</M>.</>}
        steps={[
          { do: <>With clipping, the push of one step is step size times 2.</>, math: r`0.01 \cdot 2 = 0.02` },
          { do: <>Momentum makes it ten times as large.</>, math: r`\frac{0.02}{1 - 0.9} = 0.2 = \tfrac15` },
          { do: <>Without clipping, the push is ten times larger.</>, math: r`\frac{0.01\cdot 20}{1 - 0.9} = \frac{0.2}{0.1} = 2` },
        ]}
        check={<>Clipping took a factor of 10 off the slope, and exactly this factor is missing in the end. So a limit on the slope is a limit on the speed too: it can never exceed step size times limit times 10. That&rsquo;s a promise you can rely on.</>}
      />
    ),
  },
  {
    id: "op-4", band: 1, from: at("warm-up-and-cooling", "Warm up, then cool down"),
    statement: <>12,800 examples, batches of 64, 5 epochs. The first 5% of the steps are warm-up. After that, ignore the warm-up: the step size follows half a cosine wave over the whole training, starting from 0.002. How many steps are there in all? How many of them are warm-up? And how large is the step size exactly in the middle of the training?</>,
    answer: r`1000,\ \ 50,\ \ 0.001`, verify: "1000, 50, 0.001",
    solution: (
      <Solve
        idea={<>First plan in <strong>steps</strong>, because schedules count steps and not epochs. Then put the middle into the formula <M>{r`\tfrac12(1 + \cos\tfrac{\pi t}{T})`}</M>.</>}
        steps={[
          { do: <>One epoch, then all of them.</>, math: r`\frac{12\,800}{64} = 200, \qquad 5\cdot 200 = 1000` },
          { do: <>Five per cent of that.</>, math: r`0.05 \cdot 1000 = 50` },
          { do: <>In the middle, <M>{r`t/T = \tfrac12`}</M>, and the cosine of a right angle is 0.</>, math: r`0.002 \cdot \tfrac12\Big(1 + \cos\frac{\pi}{2}\Big) = 0.002 \cdot \tfrac12 = 0.001` },
        ]}
        check={<>A cosine wave is symmetric, so the middle must be half. If you change the batch to 128 and forget the schedule, the training ends after 500 steps, in the middle of the wave, with half the step size still on. That&rsquo;s a mistake that happens often and is hard to see.</>}
      />
    ),
  },
  {
    id: "op-5", band: 2, many: true, from: at("exploding-gradients", "Gradients that blow up"),
    statement: <>A recurrent network trains well for 3,000 steps. Then the loss jumps from 1.2 to 900 in a single step, and after that it&rsquo;s <code>nan</code>. Which of these are sensible first reactions?</>,
    options: opts(<>Clip the length of the gradient, a bit above its usual value.</>, <>Look at the batch in which it happened.</>, <>Replace all activation functions by sigmoids.</>, <>Go back to the last good state and lower the step size a little.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>The timing gives it away. Something that goes well for 3,000 steps isn&rsquo;t wrong from the ground up. It was <strong>one huge gradient</strong>. So ask of each reaction: does it stop a single large step, or find its cause?</>}
        choices={[
          <>True. That&rsquo;s exactly what clipping is for: ordinary steps stay as they are, and the one in a thousand gets shortened.</>,
          <>True. Often it&rsquo;s a strange example, such as an endless line without a space, or a division by nearly zero. Then you can repair the cause.</>,
          <>False. Sigmoids make gradients fade. The network would never explode again and would hardly learn anything either. The cure would be worse than the disease.</>,
          <>True. During training the weights grow, and the edge moves closer. With a slightly smaller step size there&rsquo;s room again. And you don&rsquo;t have to start from the beginning.</>,
        ]}
        right="A, B, D"
        check={<>Compare with another picture: a loss that&rsquo;s <code>nan</code> from the third step on. There the start or the step size would be wrong, and clipping would only hide it. When something happens is as important as what happens.</>}
      />
    ),
  },
  {
    id: "op-6", band: 2, from: at("averaging", "The average of where you’ve been"),
    statement: <>An average of the weights follows by <M>{r`\bar w \leftarrow 0.9\,\bar w + 0.1\,w`}</M>. It starts at 10, while the weight itself is at 0 from now on. After how many steps is the average below 0.1? And roughly how many steps does an average with 0.999 look back?</>,
    answer: r`44,\ \ 1000`, verify: "44, 1000",
    solution: (
      <Solve
        idea={<>If w is 0, the second part adds nothing, and the average just <strong>shrinks by the factor 0.9</strong> each time. What&rsquo;s left is the memory of the start. And the reach of a fading mean is one over what it forgets in each step.</>}
        steps={[
          { do: <>After n steps, this is left.</>, math: r`10 \cdot 0.9^{\,n} < 0.1 \quad\Rightarrow\quad 0.9^{\,n} < 0.01` },
          { do: <>Take logarithms.</>, math: r`n > \frac{\ln 0.01}{\ln 0.9} \approx 43.7 \quad\Rightarrow\quad 44` },
          { do: <>For 0.999, a thousandth is forgotten in each step.</>, math: r`\frac{1}{1 - 0.999} = 1000` },
        ]}
        check={<>For 0.9 the reach is 10 steps, and until the start had practically vanished it took 44, about four and a half times that. So for 0.999, plan about 4,600 steps before you use the average. If you&rsquo;re only training for 2,000, that memory is too long.</>}
      />
    ),
  },
  {
    id: "op-7", band: 2, from: at("using-curvature", "Using the curvature"),
    statement: <>The loss is <M>{r`L(w) = w^4`}</M>. You start at <M>{r`w = 3`}</M> with Newton&rsquo;s method. Where are you after one jump, and where after two?</>,
    answer: r`2,\ \ \tfrac43`, verify: "2, 4/3",
    solution: (
      <Solve
        idea={<>Newton&rsquo;s method subtracts <strong>slope over curvature</strong>. Don&rsquo;t put in numbers yet. Write the jump with the letter w, and it becomes very simple.</>}
        steps={[
          { do: <>Take both derivatives.</>, math: r`L'(w) = 4w^3, \qquad L''(w) = 12w^2` },
          { do: <>Write the jump and shorten the fraction.</>, math: r`w - \frac{4w^3}{12w^2} = w - \frac w3 = \tfrac23\,w` },
          { do: <>So each jump multiplies by two thirds.</>, math: r`3 \cdot \tfrac23 = 2, \qquad 2\cdot\tfrac23 = \tfrac43` },
        ]}
        check={<>That&rsquo;s far slower than usual, where the number of right digits doubles in each jump. The reason: at the lowest point of <M>{r`w^4`}</M> the curvature is 0, and Newton&rsquo;s method divides by the curvature. In a proper bowl such as <M>{r`w^2`}</M>, one jump would be enough.</>}
      />
    ),
  },
  {
    id: "op-8", band: 2, from: at("case-wrong-labels", "Case 2: labels that are wildly wrong"),
    statement: <>A model with one weight sees a batch of 4 examples. Their slopes are 1, 1, 2 and &minus;100. The last label is nonsense. What do you get if you first take the mean and then clip it to 2? And if you first clip each one to 2 and then take the mean?</>,
    answer: r`-2,\ \ \tfrac12`, verify: "-2, 1/2",
    solution: (
      <Solve
        idea={<>The same two operations in a different <strong>order</strong>. Once the mean has been taken, the wild example is mixed in with the others, and nothing can take it out again. Cut first, and it gets no more than one normal vote.</>}
        steps={[
          { do: <>Mean first.</>, math: r`\frac{1 + 1 + 2 - 100}{4} = \frac{-96}{4} = -24` },
          { do: <>Then clip to 2. The size is fine now, but the sign comes from the nonsense.</>, math: r`-24 \to -2` },
          { do: <>The other way round, clip each one first. Only the last one changes.</>, math: r`1,\ 1,\ 2,\ -2` },
          { do: <>Now take the mean.</>, math: r`\frac{1 + 1 + 2 - 2}{4} = \tfrac12` },
        ]}
        check={<>Three honest examples say &ldquo;positive&rdquo;. The first way moves the weight in the <em>wrong</em> direction, and at full strength. The second way moves it in the right direction, a bit more carefully than without the wild one (that would have been 4/3).</>}
      />
    ),
  },
  {
    id: "op-9", band: 2, from: at("case-shares", "Case 3: weights that are shares"),
    statement: <>Three shares are <M>{r`\tfrac12, \tfrac14, \tfrac14`}</M>. Their slopes are 0, <M>{r`\ln 2`}</M> and <M>{r`-\ln 2`}</M>. Take one step of the multiplying rule with step size 1. What are the new shares?</>,
    answer: r`\tfrac49,\ \ \tfrac19,\ \ \tfrac49`, verify: "4/9, 1/9, 4/9",
    solution: (
      <Solve
        idea={<>Multiply each share by <M>{r`e^{-\eta g}`}</M>, then divide by the sum. A positive slope means &ldquo;less of this&rdquo;, so its factor is below 1. <strong>Dividing by the sum</strong> makes them shares again.</>}
        steps={[
          { do: <>Work out the three factors.</>, math: r`e^{0} = 1, \qquad e^{-\ln 2} = \tfrac12, \qquad e^{\ln 2} = 2` },
          { do: <>Multiply.</>, math: r`\tfrac12\cdot 1 = \tfrac12, \qquad \tfrac14\cdot\tfrac12 = \tfrac18, \qquad \tfrac14\cdot 2 = \tfrac12` },
          { do: <>Add them up.</>, math: r`\tfrac12 + \tfrac18 + \tfrac12 = \tfrac98` },
          { do: <>Divide each by the sum.</>, math: r`\tfrac12 \div \tfrac98 = \tfrac49, \qquad \tfrac18 \div \tfrac98 = \tfrac19, \qquad \tfrac49` },
        ]}
        check={<>They add up to 9/9, and none is negative. The first share got smaller, from 0.5 to 0.444, although its slope was 0. That&rsquo;s right. If the third one takes a larger piece of the cake, the others have to give something up.</>}
      />
    ),
  },
  {
    id: "op-10", band: 1, from: at("large-batches", "Very large batches"),
    statement: <>A layer has weights of length 20 and a slope of length 4. LARS uses <M>{r`\eta = 0.01`}</M> and the trust ratio. How long is the step? And by which single number is the slope multiplied?</>,
    answer: r`0.2,\ \ 0.05`, verify: "0.2, 0.05",
    solution: (
      <Solve
        idea={<>The <strong>trust ratio</strong> is the length of the weights over the length of the slope. It makes each layer move by the same percentage of its own size. With <M>{r`\eta = 0.01`}</M>, that&rsquo;s 1%.</>}
        steps={[
          { do: <>Work out the ratio.</>, math: r`\frac{|w|}{|g|} = \frac{20}{4} = 5` },
          { do: <>The slope is multiplied by step size times ratio.</>, math: r`0.01 \cdot 5 = 0.05` },
          { do: <>So the step has this length.</>, math: r`0.05 \cdot 4 = 0.2` },
        ]}
        check={<>1% of 20 is 0.2. The length of the slope has cancelled. If the slope were ten times as long, the ratio would be ten times as small, and the step would stay the same. It&rsquo;s the same trick as in Adam, but for a whole layer at once.</>}
      />
    ),
  },
  {
    id: "op-11", band: 3, from: at("fading-gradients", "Gradients that fade"),
    statement: <>Every layer passes on 90% of the gradient to the one before it. You want the first layer to get at least a tenth of what the last one gets. How many layers may the network have at most?</>,
    answer: r`22`, verify: "22",
    solution: (
      <Solve
        idea={<>With L layers, the gradient makes <strong>L minus 1</strong> steps from the last to the first. So the condition is about a power with that exponent. Watch out at the end: you&rsquo;re asked for layers, not for steps.</>}
        steps={[
          { do: <>Write the condition.</>, math: r`0.9^{\,L - 1} \ge 0.1` },
          { do: <>Take logarithms. The logarithm of 0.9 is negative, so the sign turns round.</>, math: r`L - 1 \le \frac{\ln 0.1}{\ln 0.9} \approx 21.85` },
          { do: <>So 21 steps at most, and one layer more.</>, math: r`L \le 22` },
        ]}
        check={<><M>{r`0.9^{21} \approx 0.109`}</M> is still above a tenth, and <M>{r`0.9^{22} \approx 0.098`}</M> is below. 90% sounds like almost nothing lost, and still 22 layers are the end. Networks with a hundred layers only work because skip connections lead the gradient past the layers.</>}
      />
    ),
  },
  {
    id: "op-12", band: 1, many: true, from: at("four-parts", "Four parts you can swap"),
    statement: <>Which descriptions are right?</>,
    options: opts(<>RMSProp is AdaGrad with a mean that fades in place of the sum.</>, <>Adam without the scaling is momentum with a fading mean.</>, <>AdamW scales the weight decay together with the slope.</>, <>With <M>{r`\beta = 0`}</M>, momentum becomes plain descent.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Take each optimiser apart into its <strong>four parts</strong>: which slope, what it remembers, how it scales, how the step changes. Then check whether the description names the right part.</>}
        choices={[
          <>True. Both divide by the root of squared slopes. AdaGrad adds them all up, RMSProp lets the old ones fade. Nothing else is different.</>,
          <>True. Leave out the division by the root, and what remains is the step size times the fading mean of the slopes, with its start corrected. That&rsquo;s momentum in another notation.</>,
          <>False. It does the opposite. The decay is taken <em>out</em> of the scaling and applied directly to the weight. The version with the scaling is Adam with an L2 penalty.</>,
          <>True. Nothing of the old speed is kept, so each step depends only on the slope right here.</>,
        ]}
        right="A, B, D"
        check={<>If you can say for each of them which <em>one</em> part to change to get to the next, you don&rsquo;t need to learn any formula by heart. From plain descent: add a memory, and it&rsquo;s momentum. Add scaling by all slopes, and it&rsquo;s AdaGrad. Let them fade, and it&rsquo;s RMSProp. Add the memory again, and it&rsquo;s Adam.</>}
      />
    ),
  },
  {
    id: "op-13", band: 3, from: at("one-weight-at-a-time", "One weight at a time"),
    statement: <>The loss is <M>{r`L(x, y) = \tfrac12(x^2 + y^2) + \tfrac12xy`}</M>. You start at (7, 4) and improve one weight at a time, first x, then y. Where are you after one round, and where after two?</>,
    answer: r`(-2,\ 1),\ \ (-\tfrac12,\ \tfrac14)`, verify: "-2, 1, -1/2, 1/4",
    solution: (
      <Solve
        idea={<>Hold y still and ask where the loss is lowest in x: that&rsquo;s where the <strong>slope for x is 0</strong>. You get a formula for the best x, given y. By symmetry, the same formula holds the other way round. Then it&rsquo;s only putting in numbers.</>}
        steps={[
          { do: <>Set the slope for x to 0.</>, math: r`x + \tfrac12y = 0 \quad\Rightarrow\quad x = -\tfrac12y` },
          { do: <>In the same way for y.</>, math: r`y = -\tfrac12x` },
          { do: <>First round, starting from y = 4. The 7 is never used.</>, math: r`x = -2, \qquad y = 1` },
          { do: <>Second round.</>, math: r`x = -\tfrac12, \qquad y = \tfrac14` },
        ]}
        check={<>From round to round, both numbers shrink to a quarter, the square of the overlap 1/2. And the 7 made no difference at all, because x is replaced at once by its best value. That&rsquo;s worth noticing before you start to calculate.</>}
      />
    ),
  },
  {
    id: "op-14", band: 3, from: at("proving-it", "Proving that it works"),
    statement: <>Your optimiser is tested against Adam on 10 fresh problems and wins at least 9 of them. If the two were in truth equally good, and each problem were a coin toss, how likely would such a result be?</>,
    answer: r`\tfrac{11}{1024} \approx 0.011`, verify: "11/1024",
    solution: (
      <Solve
        idea={<>Turn the question round, as in every <strong>test</strong>: assume there&rsquo;s no difference, and work out how often chance alone would give a result as good as this or better. &ldquo;At least 9&rdquo; means 9 or 10.</>}
        steps={[
          { do: <>All sequences of 10 coin tosses are equally likely. Count them.</>, math: r`2^{10} = 1024` },
          { do: <>Exactly 9 wins: the one defeat can be in any of the 10 places. Exactly 10 wins: one way.</>, math: r`10 + 1 = 11` },
          { do: <>Divide.</>, math: r`\frac{11}{1024} \approx 0.011` },
        ]}
        check={<>About 1%, so it&rsquo;s fairly convincing. But if you&rsquo;ve tried 50 ideas and report the best one, then a 1% accident is to be expected somewhere. The number only holds if you decided on the test <em>before</em> you saw the result.</>}
      />
    ),
  },
  {
    id: "op-15", band: 3, from: [at("adam", "Adam: memory and scale together"), BALL],
    statement: <>After a long time with slopes that alternate between 1 and &minus;1, how large are Adam&rsquo;s steps, compared with the step size? (<M>{r`\beta_1 = 0.9`}</M>, and the corrections have long become 1.)</>,
    answer: r`\tfrac1{19}`, verify: "1/19",
    solution: (
      <Solve
        idea={<>Look at the two means one at a time. The squares of 1 and &minus;1 are both 1, so the <strong>lower part</strong> is easy. The <strong>upper part</strong> is a fading mean of alternating numbers: in the long run it keeps its size and flips its sign in every step.</>}
        steps={[
          { do: <>All squares are 1, so their mean is 1 too, and so is its root.</>, math: r`\sqrt{\hat s} = 1` },
          { do: <>Let the mean have the size a. In one step it goes from &minus;a to a, with a slope of 1.</>, math: r`a = 0.9\cdot(-a) + 0.1\cdot 1` },
          { do: <>Solve for a.</>, math: r`1.9\,a = 0.1 \quad\Rightarrow\quad a = \tfrac{1}{19}` },
          { do: <>The step is the upper part over the lower one, times the step size.</>, math: r`\eta \cdot \frac{1/19}{1} = \tfrac{1}{19}\,\eta` },
        ]}
        check={<>With slopes that always agree, the step would be a full <M>{r`\eta`}</M>. With slopes that always contradict each other, it&rsquo;s 5% of that. Adam trusts agreement. RMSProp has no upper mean and would take full steps back and forth here.</>}
      />
    ),
  },
  {
    id: "op-16", band: 3, from: at("only-the-direction", "Only the direction counts"),
    statement: <>Sign descent on <M>{r`L(w) = w^2`}</M> starts at 1 with the constant step size 0.3. Where is the weight after 100 steps?</>,
    answer: r`-0.2`, verify: "-0.2",
    solution: (
      <Solve
        idea={<>Nobody takes 100 steps here. Take the first few, and look for the point where it starts to <strong>repeat itself</strong>. The size of the step never changes, only its sign, so a pattern has to come.</>}
        steps={[
          { do: <>As long as w is positive, it goes down by 0.3.</>, math: r`1 \to 0.7 \to 0.4 \to 0.1 \to -0.2` },
          { do: <>Now w is negative, so it goes up by 0.3.</>, math: r`-0.2 \to 0.1` },
          { do: <>And from 0.1 back to &minus;0.2. From here on it alternates.</>, math: r`\text{steps } 4, 6, 8, \dots: -0.2, \qquad \text{steps } 5, 7, 9, \dots: 0.1` },
          { do: <>100 is even.</>, math: r`w = -0.2` },
        ]}
        check={<>It never gets closer than 0.1, not after a million steps. With plain descent and the step size 0.3, the factor would be <M>{r`1 - 0.6 = 0.4`}</M>, and after 100 steps nothing would be left. Without cooling, sign descent stays about one step away from the goal.</>}
      />
    ),
  },
];
