import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// The free zone, the flattest line inside a tube, and predictions from support vectors. Recomputed in scripts/alg_cases/svrhand.py.
const r = String.raw;

export const SVR_PROBLEMS: Problem[] = [
  {
    id: "sv-a1", band: 1,
    statement: <>With &epsilon; = 0.5, a model misses four points by 0.3, &minus;0.7, 1.5 and &minus;0.5. What does each miss cost?</>,
    answer: r`0,\ \ 0.2,\ \ 1,\ \ 0`, verify: "0, 0.2, 1, 0",
    solution: (
      <Solve
        idea={<>The first half unit of every miss is a gift. Only what goes <strong>beyond</strong> &epsilon; has to be paid. And the sign doesn&rsquo;t matter: too high and too low cost the same.</>}
        steps={[
          { do: <>0.3 is smaller than 0.5, so it&rsquo;s free.</>, math: r`\max(0,\ 0.3 - 0.5) = 0` },
          { do: <>&minus;0.7 has the size 0.7.</>, math: r`0.7 - 0.5 = 0.2` },
          { do: <>1.5 is far outside.</>, math: r`1.5 - 0.5 = 1` },
          { do: <>&minus;0.5 lies exactly on the edge.</>, math: r`0.5 - 0.5 = 0` },
        ]}
        check={<>Added up, that&rsquo;s 1.2. The plain absolute misses add up to 3.0. The difference, 1.8, is what was forgiven: 0.3 + 0.5 + 0.5 + 0.5.</>}
      />
    ),
  },
  {
    id: "sv-a2", band: 1,
    statement: <>After the fit, five points miss by 0.1, 0.9, 1.0, &minus;1.4 and &minus;0.6. &epsilon; is 1. Which statements are true? Several may be.</>,
    options: opts(<>Three of the five points can be thrown away without changing the model</>, <>The point with the miss 1.0 may be a support vector</>, <>The point with 0.9 pulls on the line a little</>, <>The point with &minus;1.4 is a support vector</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>A point <strong>inside</strong> the tube costs nothing, and moving the line a tiny bit still costs nothing. So it has no say at all. Only points on the edge or outside hold the line in its place.</>}
        choices={[
          <>True. The misses 0.1, 0.9 and &minus;0.6 are all smaller than 1. Without them, the fit would come out exactly the same.</>,
          <>True. It lies exactly on the edge of the tube, and that&rsquo;s one of the two places where support vectors are found.</>,
          <>False. 0.9 is still inside. There&rsquo;s no &ldquo;a little&rdquo;: inside the tube, the pull is exactly zero, however close to the edge it is.</>,
          <>True. It lies outside the tube, so it pays for its miss, and it pulls with the full force C.</>,
        ]}
        right="A, B, D"
        check={<>Compare least squares: there, every single point pulls on the line, even one with a miss of 0.1. That&rsquo;s why kernel ridge has to keep all of its points.</>}
      />
    ),
  },
  {
    id: "sv-a3", band: 1,
    statement: <>Three misses: 1, 2 and 6. Add up their cost with squared error, with absolute error and with &epsilon; = 2. How many per cent of each sum comes from the 6?</>,
    answer: r`41,\ 9,\ 4;\ \ 88\%,\ 67\%,\ 100\%`, verify: "41, 9, 4, 88, 67, 100",
    solution: (
      <Solve
        idea={<>All three ways count the same misses. They differ in how loudly the large one speaks. Write down the cost of each miss first, then compare the share of the 6 in each sum.</>}
        steps={[
          { do: <>Squared.</>, math: r`1 + 4 + 36 = 41, \qquad 36/41 = 88\%` },
          { do: <>Absolute.</>, math: r`1 + 2 + 6 = 9, \qquad 6/9 = 67\%` },
          { do: <>With a free zone of 2, only the last one pays.</>, math: r`0 + 0 + 4 = 4, \qquad 4/4 = 100\%` },
        ]}
        check={<>100% sounds as if the 6 mattered most here. But look at its <em>pull</em>, the slope of the cost: 12 with squares, and 1 with the other two. If the 6 became 60, the pull would be 120, and still 1. That&rsquo;s what makes the method sturdy.</>}
      />
    ),
  },
  {
    id: "sv-a4", band: 1,
    statement: <>What&rsquo;s left of the &epsilon;-insensitive loss when you set &epsilon; = 0?</>,
    options: opts(<>The absolute error, and nearly every point becomes a support vector</>, <>The squared error, so it becomes kernel ridge</>, <>Nothing, all misses are free</>, <>The hinge loss of the SVM for classes</>),
    verify: "A",
    solution: (
      <Solve
        idea={<>Put 0 into the formula and read what it says. The cost is <M>{r`\max(0, |miss| - \varepsilon)`}</M>, so with &epsilon; = 0 you simply get the size of the miss.</>}
        choices={[
          <>Right. Without a free zone, the tube has no inside. Every point that isn&rsquo;t hit exactly lies outside and has a say.</>,
          <>No. Nothing here gets squared. Kernel ridge has the same kernel, but it counts a miss of 10 a hundred times as much as a miss of 1.</>,
          <>No, the other way round. All misses would be free if &epsilon; were huge. At 0, not even the smallest one is.</>,
          <>No. The hinge loss only punishes one side, points that are too close or on the wrong side. Here, too high and too low count alike.</>,
        ]}
        right="A"
        check={<>In the measured example on California&rsquo;s house prices, all 2,500 districts were kept with &epsilon; = 0, and only 1,490 with 20 thousand dollars.</>}
      />
    ),
  },
  {
    id: "sv-a5", band: 1,
    statement: <>The answers are 3, 5, 6 and 7, at four different x. From which &epsilon; on does the model become a flat line without any cost? At which height does it lie then?</>,
    answer: r`2,\ \ 5`, verify: "2, 5",
    solution: (
      <Solve
        idea={<>SVR looks for the <strong>flattest</strong> line that stays inside the tube. The flattest of all has slope 0. So ask: how thick must a level tube be to cover all four answers?</>}
        steps={[
          { do: <>From the lowest to the highest answer.</>, math: r`7 - 3 = 4` },
          { do: <>The tube reaches &epsilon; up and &epsilon; down, so half of that is enough.</>, math: r`\varepsilon = 4/2 = 2` },
          { do: <>The line lies in the middle.</>, math: r`(3 + 7)/2 = 5` },
        ]}
        check={<>The misses are &minus;2, 0, 1 and 2, all within 2. With &epsilon; larger than this, the model says the same for every x. That&rsquo;s the sign of a free zone that&rsquo;s far too wide.</>}
      />
    ),
  },
  {
    id: "sv-b1", band: 2,
    statement: <>Line A has slope 2 and no point outside the tube. Line B has slope 1, and what sticks out adds up to 1. SVR minimises <M>{r`\tfrac12 w^2 + C\cdot(\text{what sticks out})`}</M>. What do A and B cost for C = 1? And from which C on does A win?</>,
    answer: r`2,\ \ 1.5,\ \ 1.5`, verify: "2, 1.5, 1.5",
    solution: (
      <Solve
        idea={<>Two wishes pull against each other: be flat, and leave nobody outside. C is the exchange rate between them. Work out both sums as a formula in C, and see where they cross.</>}
        steps={[
          { do: <>Line A pays only for its slope.</>, math: r`\tfrac12\cdot 2^2 + 1\cdot 0 = 2` },
          { do: <>Line B is flatter and pays for the misses.</>, math: r`\tfrac12\cdot 1^2 + 1\cdot 1 = 1.5` },
          { do: <>With any C, B costs 0.5 + C. Set that equal to 2.</>, math: r`0.5 + C = 2 \ \Rightarrow\ C = 1.5` },
        ]}
        check={<>With C = 2, B costs 2.5 and A still 2. So a large C fits the points more closely, and a small one prefers calm lines. It&rsquo;s the reverse of &lambda; in ridge.</>}
      />
    ),
  },
  {
    id: "sv-b2", band: 2,
    statement: <>Two points, (0, 1) and (5, 11), and &epsilon; = 2. Nobody may lie outside. What&rsquo;s the flattest line?</>,
    answer: r`w = 1.2,\ \ b = 3`, verify: "1.2, 3",
    solution: (
      <Solve
        idea={<>To be as flat as possible, the line should start <strong>high</strong> at the low point and end <strong>low</strong> at the high one. It may use up the whole free zone at both ends.</>}
        steps={[
          { do: <>At x = 0, go up by &epsilon;.</>, math: r`b = 1 + 2 = 3` },
          { do: <>At x = 5, stay &epsilon; below.</>, math: r`5w + b = 11 - 2 = 9` },
          { do: <>So the slope is</>, math: r`w = \frac{9 - 3}{5} = 1.2` },
        ]}
        check={<>The line through both points would have the slope 2. The free zone has taken 4 off the climb of 10. Both points now lie exactly on the edge, so both are support vectors.</>}
      />
    ),
  },
  {
    id: "sv-b3", band: 2,
    statement: <>A fitted linear SVR has two support vectors: x = 1 with the weight &minus;0.5, and x = 3 with the weight +0.5. The point (3, 5) lies exactly on the upper edge of the tube, and &epsilon; = 1. What are w and b, and what does it say for x = 10?</>,
    answer: r`1,\ \ 1,\ \ 11`, verify: "1, 1, 11",
    solution: (
      <Solve
        idea={<>The support vectors <strong>are</strong> the model. Each one adds its weight times its x to the slope. And a point that lies exactly on the edge tells you b, because there you know how far off the line is.</>}
        steps={[
          { do: <>The slope is the weighted sum.</>, math: r`w = -0.5\cdot 1 + 0.5\cdot 3 = 1` },
          { do: <>The point is above the line by &epsilon;, so the line passes through 5 &minus; 1 = 4 there.</>, math: r`1\cdot 3 + b = 4 \ \Rightarrow\ b = 1` },
          { do: <>The new point.</>, math: r`1\cdot 10 + 1 = 11` },
        ]}
        check={<>The two weights add up to 0. That&rsquo;s always so in SVR: the pull upwards and the pull downwards balance, or the line would still be moving.</>}
      />
    ),
  },
  {
    id: "sv-b4", band: 2,
    statement: <>Now with the kernel <M>{r`e^{-0.5\,(x - z)^2}`}</M>. Support vectors: z = 0 with the weight 3, z = 2 with &minus;3, and b = 4. What does the model say at x = 0 (two decimals), at x = 1, and at x = 100?</>,
    answer: r`6.59,\ \ 4,\ \ 4`, verify: "6.59, 4, 4",
    solution: (
      <Solve
        idea={<>Every support vector says its weight, but the more quietly the further away you are. Work out how well x is heard by each one, multiply by the weights and add b.</>}
        steps={[
          { do: <>At 0: the first is heard fully, the second across a distance of 2. Its share, 3 times e to the power of &minus;2, is about 0.41.</>, math: r`3\cdot 1 - 3\cdot e^{-2} + 4 \approx 6.59` },
          { do: <>At 1 both are equally far away, so they cancel out.</>, math: r`3e^{-0.5} - 3e^{-0.5} + 4 = 4` },
          { do: <>At 100 nobody can be heard any more.</>, math: r`0 - 0 + 4 = 4` },
        ]}
        check={<>Far from all data, this kernel always answers b, whatever you ask. Remember that when somebody uses such a model beyond the range it has learned.</>}
      />
    ),
  },
  {
    id: "sv-b5", band: 2,
    statement: <>&epsilon; = 1 and C = 2. One point misses by 3. Then a typing error makes it miss by 30. What did it cost before and after? What would it cost with squared error, before and after?</>,
    answer: r`4,\ 58;\ \ 9,\ 900`, verify: "4, 58, 9, 900",
    solution: (
      <Solve
        idea={<>Beyond the edge, the cost grows in a <strong>straight line</strong>: C for every further unit. Squared error grows with the square, so ten times the miss is a hundred times the cost.</>}
        steps={[
          { do: <>Before.</>, math: r`2\cdot(3 - 1) = 4` },
          { do: <>After.</>, math: r`2\cdot(30 - 1) = 58` },
          { do: <>Squared error.</>, math: r`3^2 = 9, \qquad 30^2 = 900` },
        ]}
        check={<>What counts for the line is the pull. In SVR, it was C = 2 before and is C = 2 after: the typing error hasn&rsquo;t changed the line at all. With squares, the pull went from 6 to 60.</>}
      />
    ),
  },
  {
    id: "sv-c1", band: 3,
    statement: <>Three points: (0, 0), (2, 3) and (4, 10), with &epsilon; = 1. Is there a line with all three inside the tube? If so, find the flattest one.</>,
    answer: r`w = 2.5,\ \ b = -1`, verify: "2.5, -1",
    solution: (
      <Solve
        idea={<>Turn each point into a sentence about the line: its height there must lie within &epsilon; of the answer. Then look for the two sentences that <strong>force</strong> the slope to be large.</>}
        steps={[
          { do: <>The three conditions.</>, math: r`-1 \le b \le 1, \quad 2 \le 2w + b \le 4, \quad 9 \le 4w + b \le 11` },
          { do: <>From x = 2 to x = 4, the line must climb from at most 4 to at least 9.</>, math: r`2w \ge 9 - 4 = 5 \ \Rightarrow\ w \ge 2.5` },
          { do: <>Take w = 2.5. Then the middle condition says</>, math: r`5 + b \le 4 \ \Rightarrow\ b \le -1` },
          { do: <>And the first one says b &ge; &minus;1. So only one value is left.</>, math: r`b = -1` },
        ]}
        check={<>The line has the heights &minus;1, 4 and 9. The misses are 1, &minus;1 and 1: all three points lie exactly on the edge. With any &epsilon; below 1, no line at all would do.</>}
      />
    ),
  },
  {
    id: "sv-c2", band: 3,
    statement: <>A colleague fits prices in thousands with &epsilon; = 2 and C = 5. You have the same table, but the prices in hundreds, so every number is ten times as large. Which &epsilon; and which C give you the same curve, only ten times as high?</>,
    answer: r`20,\ \ 50`, verify: "20, 50",
    solution: (
      <Solve
        idea={<>&epsilon; is a price, so it grows with the prices. For C, write down what happens to both parts of the sum when everything becomes ten times as large. They don&rsquo;t grow equally fast.</>}
        steps={[
          { do: <>The free zone is measured in the unit of the answer.</>, math: r`\varepsilon = 2\cdot 10 = 20` },
          { do: <>The slope becomes ten times as large, so its square grows a hundredfold.</>, math: r`\tfrac12 w^2 \to 100\cdot\tfrac12 w^2` },
          { do: <>What sticks out only grows tenfold. So C must add the missing factor of 10.</>, math: r`C = 5\cdot 10 = 50` },
        ]}
        check={<>That&rsquo;s why advice like &ldquo;try C from 1 to 100&rdquo; makes no sense without the unit. Most people scale the answers first, so that such numbers mean the same thing everywhere.</>}
      />
    ),
  },
];
