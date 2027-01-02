import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for optimisation/descent-by-hand. Recomputed in scripts/alg_cases/gdesc.py.
const r = String.raw;

export const DESCENT_PROBLEMS: Problem[] = [
  {
    id: "gd-a1", band: 1,
    statement: <>The loss is <M>{r`L(w) = (w - 2)^2`}</M>. You start at <M>{r`w = 6`}</M> with step size 0.25. Where are you after one step, and where after two?</>,
    answer: r`4,\ \ 3`, verify: "4, 3",
    solution: (
      <Solve
        idea={<>Each step does the same three things: work out the <strong>slope</strong> at the place where you are, multiply it by the step size, and subtract. After every step you&rsquo;re somewhere else, so the slope has to be worked out <strong>again</strong>.</>}
        steps={[
          { do: <>Take the derivative of the loss. It tells you the slope at any place.</>, math: r`L'(w) = 2(w - 2)` },
          { do: <>At 6 the slope is 8. Subtract a quarter of it.</>, math: r`6 - 0.25 \cdot 2(6 - 2) = 6 - 0.25 \cdot 8 = 4` },
          { do: <>Now you&rsquo;re at 4, where the slope is only 4.</>, math: r`4 - 0.25 \cdot 2(4 - 2) = 4 - 0.25 \cdot 4 = 3` },
        ]}
        check={<>The lowest point is at 2. The distance to it went from 4 to 2 to 1, so it halves each time. That fits the factor <M>{r`1 - 0.25 \cdot 2 = 0.5`}</M>, because the curvature is 2.</>}
      />
    ),
  },
  {
    id: "gd-a2", band: 1,
    statement: <>The loss is <M>{r`L(x, y) = x^2 + 3y^2`}</M>. You&rsquo;re at (1, 1) and take one step with step size 0.1. Where do you land, and how high is the loss there?</>,
    answer: r`(0.8,\ 0.4),\ \ L = 1.12`, verify: "0.8, 0.4, 1.12",
    solution: (
      <Solve
        idea={<>With two weights, the <strong>gradient</strong> has two numbers, one slope for each. All weights move at the same moment. So first work out both slopes at the old place, and then change both weights.</>}
        steps={[
          { do: <>Take the derivative for each weight, treating the other one as a fixed number.</>, math: r`\nabla L = (2x,\ 6y) = (2,\ 6)` },
          { do: <>Subtract a tenth of each slope from its weight.</>, math: r`x = 1 - 0.1\cdot 2 = 0.8, \qquad y = 1 - 0.1 \cdot 6 = 0.4` },
          { do: <>Put the new place into the loss.</>, math: r`0.8^2 + 3\cdot 0.4^2 = 0.64 + 0.48 = 1.12` },
        ]}
        check={<>Before the step, the loss was <M>{r`1 + 3 = 4`}</M>. The steep direction y moved three times as far as x, as it should. The step points at the steepest way down and not at the goal: from (1, 1) the goal (0, 0) lies exactly along the diagonal.</>}
      />
    ),
  },
  {
    id: "gd-a3", band: 1,
    statement: <>For the loss <M>{r`L(w) = 5w^2`}</M>, at which step size does plain descent start to fly off? And with which step size does it arrive in a single step?</>,
    answer: r`\tfrac15,\ \ \tfrac1{10}`, verify: "1/5, 1/10",
    solution: (
      <Solve
        idea={<>In a bowl, one step multiplies the distance to the lowest point by <M>{r`1 - \eta c`}</M>, where c is the <strong>curvature</strong>, the second derivative. If that factor is 0, you&rsquo;re there. If it&rsquo;s below &minus;1, you land further away than before.</>}
        steps={[
          { do: <>Differentiate twice to get the curvature. Careful: it&rsquo;s 10 and not 5.</>, math: r`L'(w) = 10w, \qquad L''(w) = 10 = c` },
          { do: <>The edge is where the factor becomes &minus;1.</>, math: r`1 - 10\eta = -1 \quad\Rightarrow\quad \eta = \tfrac{2}{10} = \tfrac15` },
          { do: <>One step is enough where the factor is 0.</>, math: r`1 - 10\eta = 0 \quad\Rightarrow\quad \eta = \tfrac1{10}` },
        ]}
        check={<>Try both from <M>{r`w = 3`}</M>. With 1/10: <M>{r`3 - \tfrac1{10}\cdot 30 = 0`}</M>. With 1/5: <M>{r`3 - \tfrac15\cdot 30 = -3`}</M>, the mirror image, and from there back to 3. That&rsquo;s the edge: neither better nor worse.</>}
      />
    ),
  },
  {
    id: "gd-a4", band: 1, many: true,
    statement: <>What&rsquo;s true about minus the gradient?</>,
    options: opts(<>It&rsquo;s the direction in which the loss falls fastest for a tiny step.</>, <>It always points at the lowest point.</>, <>It&rsquo;s zero at the lowest point of a smooth loss.</>, <>If it&rsquo;s zero, you&rsquo;ve reached the lowest point.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>The gradient knows only the ground <strong>under your feet</strong>. Everything it says holds for the place where you are and for very small steps. Whatever lies further away it can&rsquo;t know.</>}
        choices={[
          <>True. That&rsquo;s what the gradient is made for: of all directions of the same tiny length, this one lowers the loss most.</>,
          <>False. In a narrow valley it points at the nearest wall&rsquo;s foot, almost at right angles to the goal. It only points at the goal in a perfectly round bowl.</>,
          <>True. If there were a slope left at the lowest point, a small step against it would lead even lower.</>,
          <>False. The slope is also zero on a saddle, on a plateau and at the top of a hill. That&rsquo;s why a flat loss curve isn&rsquo;t proof that training is finished.</>,
        ]}
        right="A, C"
        check={<>C and D look alike, but they&rsquo;re opposite directions of one arrow. &ldquo;Lowest point, so slope zero&rdquo; is right. &ldquo;Slope zero, so lowest point&rdquo; isn&rsquo;t. Take <M>{r`L(w) = w^3`}</M>: the slope at 0 is 0, and it goes on downhill to the left.</>}
      />
    ),
  },
  {
    id: "gd-a5", band: 1,
    statement: <>A network has 11 layers. On its way back, the gradient is multiplied by 0.5 in each step from one layer to the one before. Which share of the last layer&rsquo;s gradient reaches the first? And with a factor of 2?</>,
    answer: r`\tfrac{1}{1024},\ \ 1024`, verify: "1/1024, 1024",
    solution: (
      <Solve
        idea={<>The gradient goes through the layers one after the other, and the factors <strong>multiply</strong>. With the same factor every time, that&rsquo;s a power. Count the steps between the layers, not the layers themselves.</>}
        steps={[
          { do: <>From layer 11 back to layer 1 it takes 10 steps.</>, math: r`11 - 1 = 10` },
          { do: <>Multiply ten times by one half.</>, math: r`0.5^{10} = \frac{1}{1024}` },
          { do: <>With the factor 2, it&rsquo;s the same number upside down.</>, math: r`2^{10} = 1024` },
        ]}
        check={<>Ten halvings: 1/2, 1/4, 1/8, 1/16, 1/32, 1/64, 1/128, 1/256, 1/512, 1/1024. About a thousandth. A useful rule of thumb: ten doublings are a thousand. The factor doesn&rsquo;t have to be extreme, ten layers are enough.</>}
      />
    ),
  },
  {
    id: "gd-b1", band: 2,
    statement: <>A valley has curvature 1 along the floor and 9 across. Which step size makes both directions shrink equally fast? By which factor does the distance shrink in each step then? And after how many steps is it below a tenth of the start?</>,
    answer: r`\tfrac15,\ \ \tfrac45,\ \ 11`, verify: "1/5, 4/5, 11",
    solution: (
      <Solve
        idea={<>Each direction has a factor of its own, <M>{r`1 - \eta c`}</M>. A larger step size helps the flat direction and hurts the steep one. The best compromise is where both factors have the <strong>same size</strong>: the flat one is still positive, and the steep one is already negative.</>}
        steps={[
          { do: <>Set the two sizes equal. The steep factor is negative, so turn its sign round.</>, math: r`1 - \eta = -(1 - 9\eta) \quad\Rightarrow\quad 2 = 10\eta \quad\Rightarrow\quad \eta = \tfrac15` },
          { do: <>Put it in to get the common factor.</>, math: r`1 - \tfrac15 = \tfrac45, \qquad 1 - \tfrac95 = -\tfrac45` },
          { do: <>Now ask when four fifths to the power n falls below a tenth.</>, math: r`n > \frac{\ln 0.1}{\ln 0.8} \approx 10.3 \quad\Rightarrow\quad n = 11` },
        ]}
        check={<>The formula <M>{r`\frac{\kappa - 1}{\kappa + 1}`}</M> gives <M>{r`\frac{8}{10}`}</M>, the same. And by powers: <M>{r`0.8^{10} \approx 0.107`}</M> is still above a tenth, and <M>{r`0.8^{11} \approx 0.086`}</M> is below it.</>}
      />
    ),
  },
  {
    id: "gd-b2", band: 2,
    statement: <>The gradient is (6, 8). Clip it to length 5. What do you get? And what do you get if you clip by value with the limit 5? (Give both numbers of the first result, then both of the second.)</>,
    answer: r`(3,\ 4),\ \ (5,\ 5)`, verify: "3, 4, 5, 5",
    solution: (
      <Solve
        idea={<>Clipping by <strong>length</strong> multiplies the whole arrow by one factor, so its direction stays. Clipping by <strong>value</strong> cuts each number for itself, so the direction changes as soon as the numbers are cut by different amounts.</>}
        steps={[
          { do: <>Measure the length of the gradient.</>, math: r`\sqrt{6^2 + 8^2} = \sqrt{100} = 10` },
          { do: <>It&rsquo;s twice the limit, so multiply everything by one half.</>, math: r`\tfrac{5}{10}\cdot(6,\ 8) = (3,\ 4)` },
          { do: <>By value, each number that&rsquo;s above 5 becomes 5. Both are.</>, math: r`(6,\ 8) \to (5,\ 5)` },
        ]}
        check={<>Compare the slopes of the arrows: 8 to 6 is the same as 4 to 3, so the first result points the same way. 5 to 5 is the diagonal, so the second one doesn&rsquo;t. And its length is <M>{r`\sqrt{50} \approx 7.1`}</M>, more than 5: a limit for values isn&rsquo;t a limit for the length.</>}
      />
    ),
  },
  {
    id: "gd-b3", band: 2,
    statement: <>The loss is <M>{r`L(w) = 2w^2`}</M> and the step size is 0.6. By which number is <M>w</M> multiplied in each step? You start at 1. Where are you after three steps?</>,
    answer: r`-1.4,\ \ -2.744`, verify: "-1.4, -2.744",
    solution: (
      <Solve
        idea={<>In a bowl, every step multiplies by the same number, <M>{r`1 - \eta c`}</M>. So you don&rsquo;t have to work through the steps one by one: three steps are the third <strong>power</strong>. The sign tells you whether you jump over the lowest point, and the size whether you come closer.</>}
        steps={[
          { do: <>The curvature is the second derivative.</>, math: r`L'(w) = 4w, \qquad c = 4` },
          { do: <>Put it into the factor.</>, math: r`1 - 0.6 \cdot 4 = 1 - 2.4 = -1.4` },
          { do: <>Three steps from 1.</>, math: r`(-1.4)^3 = -2.744` },
        ]}
        check={<>Step by step: <M>{r`1 \to -1.4 \to 1.96 \to -2.744`}</M>. The sign flips each time, and the distance grows. The edge is at <M>{r`2/4 = 0.5`}</M>, and 0.6 lies above it. So it had to fly off.</>}
      />
    ),
  },
  {
    id: "gd-b4", band: 2, many: true,
    statement: <>A deep network doesn&rsquo;t learn. The gradient of the last layer has size 0.1, that of the first layer 0.0000001. Which statements are right?</>,
    options: opts(<>The gradient fades on its way back.</>, <>A larger step size for all layers repairs it.</>, <>Another activation function or another start can repair it.</>, <>Clipping the gradient to length 1 repairs it.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>First read what the numbers say: the first layer gets a <strong>millionth</strong> of what the last one gets. Then ask of each repair whether it changes this <em>ratio</em>. If it treats all layers alike, it can&rsquo;t.</>}
        choices={[
          <>True. It loses a factor of a million between the last and the first layer. That&rsquo;s the definition of a vanishing gradient.</>,
          <>False. To move the first layer you&rsquo;d need a step size a million times larger. With it, the last layer would explode at once. One step size can&rsquo;t serve both.</>,
          <>True. ReLU and its relatives pass the gradient on with slope 1, and a matching start keeps the factor in each layer near 1. Then the ratio itself becomes healthy.</>,
          <>False. Clipping only shortens gradients that are too long. Here the longest is 0.1, so nothing would be clipped at all.</>,
        ]}
        right="A, C"
        check={<>In our experiment, a network of ten sigmoid layers stayed at guessing with plain descent. With ReLU and a matching start, and the same plain descent, it read 94% of the digits. The optimiser hadn&rsquo;t changed.</>}
      />
    ),
  },
  {
    id: "gd-b5", band: 2,
    statement: <>The slope from a single random example has a typical error of 6. How large is the typical error with a batch of 9? And how large must the batch be for an error of 0.5?</>,
    answer: r`2,\ \ 144`, verify: "2, 144",
    solution: (
      <Solve
        idea={<>A batch gives an average over random examples. The error of an average falls with the <strong>square root</strong> of the number of examples, not with the number itself.</>}
        steps={[
          { do: <>Divide the error of one example by the root of the batch.</>, math: r`\frac{6}{\sqrt 9} = \frac63 = 2` },
          { do: <>For the second question, solve for the batch. The error has to become 12 times smaller.</>, math: r`\sqrt{B} = \frac{6}{0.5} = 12` },
          { do: <>Square it.</>, math: r`B = 12^2 = 144` },
        ]}
        check={<>From 9 to 144 examples is 16 times as many, and the error went from 2 to 0.5, a quarter. The root of 16 is 4, so it fits. For half the error you always pay four times the price.</>}
      />
    ),
  },
  {
    id: "gd-c1", band: 3,
    statement: <>You don&rsquo;t know the loss, only that it&rsquo;s a bowl with its lowest point at 0. With step size 0.5, one step took you from <M>{r`w = 8`}</M> to <M>{r`w = -2`}</M>. How large is the curvature? And with which step size would you have landed exactly at 0?</>,
    answer: r`\tfrac52,\ \ \tfrac25`, verify: "5/2, 2/5",
    solution: (
      <Solve
        idea={<>One step already tells you <strong>everything about a bowl</strong>. You know where you were, where you landed and the step size. From these three you get the factor, from the factor the curvature, and from the curvature the perfect step size. You never need the loss itself.</>}
        steps={[
          { do: <>The step multiplied by the factor <M>{r`1 - \eta c`}</M>. Read the factor off the two places.</>, math: r`\frac{-2}{8} = -\tfrac14` },
          { do: <>Solve for the curvature with the step size 0.5.</>, math: r`1 - 0.5\,c = -\tfrac14 \quad\Rightarrow\quad 0.5\,c = \tfrac54 \quad\Rightarrow\quad c = \tfrac52` },
          { do: <>One step is enough where the factor is 0.</>, math: r`\eta = \frac1c = \tfrac25` },
        ]}
        check={<>The slope at 8 was <M>{r`2.5 \cdot 8 = 20`}</M>. With 0.5 you move by 10, from 8 to &minus;2. With 0.4 you&rsquo;d move by 8, right to 0. Some optimisers use exactly this idea: they watch how the slope changes from one step to the next and guess the curvature from it.</>}
      />
    ),
  },
  {
    id: "gd-c2", band: 3,
    statement: <>A model predicts <M>{r`w\,x`}</M>, with the squared error as its loss. The feature <M>x</M> was a distance in kilometres. Now somebody writes it in metres, so all its values are 1,000 times as large. By which factor does the slope for <M>w</M> grow at <M>{r`w = 0`}</M>? And by which factor must the best step size be divided?</>,
    answer: r`1000,\ \ 1\,000\,000`, verify: "1000, 1000000",
    solution: (
      <Solve
        idea={<>Nothing about the problem has changed, only a unit. But the optimiser <strong>feels units</strong>. Follow the factor 1,000 through the slope and through the curvature. Each time x appears, it brings one factor along.</>}
        steps={[
          { do: <>Write the loss for one example, and its slope.</>, math: r`L = (wx - y)^2, \qquad L'(w) = 2(wx - y)\,x` },
          { do: <>At <M>{r`w = 0`}</M> the slope is <M>{r`-2yx`}</M>. It holds x once.</>, math: r`x \to 1000x \quad\Rightarrow\quad \text{slope} \to 1000 \cdot \text{slope}` },
          { do: <>The curvature is the second derivative. It holds x twice.</>, math: r`L''(w) = 2x^2 \quad\Rightarrow\quad 1000^2 = 1\,000\,000` },
          { do: <>The best step size is one over the curvature, so it has to be divided by the same number.</>, math: r`\eta = \frac{1}{c} \ \to\ \frac{\eta}{1\,000\,000}` },
        ]}
        check={<>The best weight itself becomes 1,000 times smaller, because x is larger. The step is slope times step size: 1,000 times the slope with a millionth of the step size gives a thousandth of the old step. That&rsquo;s exactly what a goal that&rsquo;s 1,000 times nearer needs. If you scale the features first, none of this can happen.</>}
      />
    ),
  },
  {
    id: "gd-c3", band: 3,
    statement: <>Somebody multiplies the loss by 4. By which factor must you multiply the step size so that training takes exactly the same steps as before? And by which factor, if the gradient is clipped to length 1 and is much longer than that at every step, before and after?</>,
    answer: r`\tfrac14,\ \ 1`, verify: "1/4, 1",
    solution: (
      <Solve
        idea={<>Don&rsquo;t look at the loss, look at the <strong>step</strong>. A step is step size times what the optimiser takes for the gradient. Ask in both cases what happens to that second factor.</>}
        steps={[
          { do: <>Without clipping, four times the loss means four times the gradient.</>, math: r`\eta' \cdot 4g = \eta \cdot g \quad\Rightarrow\quad \eta' = \tfrac14\,\eta` },
          { do: <>With clipping that always acts, the gradient is shortened to length 1. Its direction is the same as before.</>, math: r`\frac{4g}{|4g|} = \frac{g}{|g|}` },
          { do: <>So the clipped gradient hasn&rsquo;t changed, and the step size may stay.</>, math: r`\eta' = 1 \cdot \eta` },
        ]}
        check={<>That&rsquo;s the sign of a clipping that acts at every step: the optimiser no longer notices how large the slope is. It takes steps of a fixed length. The same happens in Adam, which divides by the usual size of the slope. For Adam too, multiplying the loss by 4 changes nothing.</>}
      />
    ),
  },
  {
    id: "gd-c4", band: 3,
    statement: <>A saddle: <M>{r`L(x, y) = x^2 - y^2`}</M>. You start at (1, 0.01) with step size 0.1. By which factor does <M>x</M> change in each step, and by which <M>y</M>? After how many steps is <M>y</M> larger than <M>x</M> for the first time?</>,
    answer: r`\tfrac45,\ \ \tfrac65,\ \ 12`, verify: "4/5, 6/5, 12",
    solution: (
      <Solve
        idea={<>On a saddle, one direction pulls you <strong>in</strong> and the other pushes you <strong>out</strong>. Both do it by a fixed factor. You don&rsquo;t need to follow the steps. Look at the <em>ratio</em> of y to x: it grows by a fixed factor as well.</>}
        steps={[
          { do: <>The slope for x is 2x, so x shrinks.</>, math: r`x \leftarrow x - 0.1\cdot 2x = 0.8\,x` },
          { do: <>The slope for y is &minus;2y, so y grows.</>, math: r`y \leftarrow y + 0.1\cdot 2y = 1.2\,y` },
          { do: <>So the ratio y/x is multiplied by 1.5 in each step. It starts at 0.01.</>, math: r`\frac{1.2}{0.8} = 1.5, \qquad 0.01 \cdot 1.5^{\,n} > 1` },
          { do: <>Solve for n.</>, math: r`n > \frac{\ln 100}{\ln 1.5} \approx 11.4 \quad\Rightarrow\quad n = 12` },
        ]}
        check={<>After 12 steps, <M>{r`x = 0.8^{12} \approx 0.069`}</M> and <M>{r`y = 0.01\cdot 1.2^{12} \approx 0.089`}</M>. For all 12 steps, the ball has mostly run <em>towards</em> the saddle. With a start at y = 0.0001 it would have been 23 steps. The closer to the ridge, the longer the wait, but only as the logarithm.</>}
      />
    ),
  },
];
