import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/functions-and-growth. Recomputed in scripts/alg_cases/func.py.
const r = String.raw;

export const FUNCTION_PROBLEMS: Problem[] = [
  {
    id: "fn-a1", band: 1,
    statement: <>What is the smallest number you may put into <M>{r`\dfrac{\sqrt{x - 2}}{x - 5}`}</M>, and which larger number is forbidden?</>,
    answer: r`2,\ \ 5`, verify: "2, 5",
    solution: (
      <Solve
        idea={<>The <strong>domain</strong> is the set of numbers you may put in. Two things are forbidden with real numbers: a negative number under a square root, and a 0 below a fraction line. So write down both conditions.</>}
        steps={[
          { do: <>Under the root there must be 0 or more.</>, math: r`x - 2 \ge 0 \quad\Rightarrow\quad x \ge 2`, why: <>So the smallest allowed number is 2.</> },
          { do: <>The bottom must not be 0.</>, math: r`x - 5 \ne 0 \quad\Rightarrow\quad x \ne 5`, why: <>5 is larger than 2, so it’s the forbidden number inside the allowed range.</> },
        ]}
        check={<>Try 2 itself: <M>{r`\tfrac{\sqrt 0}{2 - 5} = \tfrac{0}{-3} = 0`}</M>. That’s fine: a 0 on top is no problem, only below. And at 1 you’d need <M>{r`\sqrt{-1}`}</M>.</>}
      />
    ),
  },
  {
    id: "fn-a2", band: 1,
    statement: <><M>{r`f(x) = x^2 + 1`}</M> and <M>{r`g(x) = 2x - 3`}</M>. Find <M>{r`f(g(2))`}</M> and <M>{r`g(f(2))`}</M>.</>,
    answer: r`2,\ \ 7`, verify: "2, 7",
    solution: (
      <Solve
        idea={<><M>{r`f(g(2))`}</M> is read <strong>from the inside out</strong>: first <M>{r`g`}</M> works on 2, and then <M>{r`f`}</M> works on the result. In <M>{r`g(f(2))`}</M> it’s the other way round. The order usually changes the result.</>}
        steps={[
          { do: <><M>{r`f(g(2))`}</M>: first the inside.</>, math: r`g(2) = 2 \cdot 2 - 3 = 1` },
          { do: <>Then put that 1 into <M>{r`f`}</M>.</>, math: r`f(1) = 1^2 + 1 = 2` },
          { do: <><M>{r`g(f(2))`}</M>: first the inside.</>, math: r`f(2) = 2^2 + 1 = 5` },
          { do: <>Then put that 5 into <M>{r`g`}</M>.</>, math: r`g(5) = 2 \cdot 5 - 3 = 7` },
        ]}
        check={<>Write the formulas out: <M>{r`f(g(x)) = (2x - 3)^2 + 1`}</M> is <M>{r`1 + 1 = 2`}</M> at 2. <M>{r`g(f(x)) = 2(x^2 + 1) - 3 = 2x^2 - 1`}</M> is <M>{r`8 - 1 = 7`}</M>. Two different functions.</>}
      />
    ),
  },
  {
    id: "fn-a3", band: 1, many: true,
    statement: <>Which of these functions are odd?</>,
    options: opts(<M>{r`x^3 - x`}</M>, <M>{r`x^2\sin x`}</M>, <M>{r`|x|`}</M>, <><M>{r`\ln\dfrac{1 + x}{1 - x}`}</M> on <M>{r`(-1, 1)`}</M></>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<><strong>Odd</strong> means <M>{r`f(-x) = -f(x)`}</M>: turn the sign of the input, and the sign of the output turns too. <strong>Even</strong> means <M>{r`f(-x) = f(x)`}</M>: nothing changes. Odd powers and the sine are odd. For products count like with signs: even times odd is odd, odd times odd is even.</>}
        choices={[
          <>Put in <M>{r`-x`}</M>: <M>{r`(-x)^3 - (-x) = -x^3 + x = -(x^3 - x)`}</M>. The whole function gets a minus, so it’s odd.</>,
          <><M>{r`x^2`}</M> is even and <M>{r`\sin x`}</M> is odd. Even times odd is odd: <M>{r`(-x)^2\sin(-x) = -x^2\sin x`}</M>.</>,
          <>Put in <M>{r`-x`}</M>: <M>{r`|-x| = |x|`}</M>. Nothing changes, so the function is even.</>,
          <>Putting in <M>{r`-x`}</M> gives <M>{r`\ln\tfrac{1 - x}{1 + x}`}</M>, the fraction upside down. And <M>{r`\ln\tfrac1u = -\ln u`}</M>. So the sign turns: odd.</>,
        ]}
        right="A, B, D"
        check={<>An odd function that’s defined at 0 must be 0 there, because <M>{r`f(0) = -f(0)`}</M>. A: <M>{r`0 - 0 = 0`}</M>. B: 0. D: <M>{r`\ln 1 = 0`}</M>. All fit. And try D at <M>{r`x = 0.5`}</M>: <M>{r`\ln 3`}</M>. At <M>{r`-0.5`}</M>: <M>{r`\ln\tfrac13 = -\ln 3`}</M>.</>}
      />
    ),
  },
  {
    id: "fn-a4", band: 1,
    statement: <>Find <M>{r`\lfloor 2.7 \rfloor + \lfloor -2.7 \rfloor`}</M>. For how many whole numbers <M>x</M> is <M>{r`\lfloor x/3 \rfloor = 4`}</M>?</>,
    answer: r`-1,\ \ 3`, verify: "-1, 3",
    solution: (
      <Solve
        idea={<><M>{r`\lfloor u \rfloor`}</M>, the <strong>floor</strong>, is the largest whole number that isn’t above <M>{r`u`}</M>. On the number line: go down (to the left) to the next whole number. For negative numbers that’s not the same as cutting off the decimals.</>}
        steps={[
          { do: <>The floor goes down to the next whole number. 2.7 goes down to 2.</>, math: r`\lfloor 2.7 \rfloor = 2` },
          { do: <><M>{r`-2.7`}</M> goes down to <M>{r`-3`}</M>, not to <M>{r`-2`}</M>, because <M>{r`-2`}</M> is above <M>{r`-2.7`}</M>.</>, math: r`\lfloor -2.7 \rfloor = -3` },
          { do: <>Add them.</>, math: r`2 + (-3) = -1` },
          { do: <><M>{r`\lfloor x/3 \rfloor = 4`}</M> means that <M>{r`x/3`}</M> is at least 4 and still below 5.</>, math: r`4 \le \frac x3 < 5 \quad\Rightarrow\quad 12 \le x < 15` },
          { do: <>List the whole numbers.</>, math: r`12, 13, 14 \quad\Rightarrow\quad 3 \text{ numbers}` },
        ]}
        check={<><M>{r`12/3 = 4`}</M>, <M>{r`13/3 = 4.33`}</M> and <M>{r`14/3 = 4.67`}</M> all go down to 4. <M>{r`15/3 = 5`}</M> doesn’t, and <M>{r`11/3 = 3.67`}</M> goes down to 3.</>}
      />
    ),
  },
  {
    id: "fn-a5", band: 1,
    statement: <>Solve <M>{r`|2x - 3| = 7`}</M> (smaller solution first). What is the smallest value of <M>{r`|x - 3| + |x - 7|`}</M>?</>,
    answer: r`-2,\ \ 5,\ \ 4`, verify: "-2, 5, 4",
    solution: (
      <Solve
        idea={<><M>{r`|u|`}</M> is the size of <M>{r`u`}</M> without its sign. So <M>{r`|u| = 7`}</M> has two solutions, <M>{r`u = 7`}</M> and <M>{r`u = -7`}</M>. And <M>{r`|x - 3|`}</M> can be read as a <strong>distance</strong>: how far <M>{r`x`}</M> is from 3 on the number line.</>}
        steps={[
          { do: <>The first equation splits into two.</>, math: r`2x - 3 = 7 \Rightarrow x = 5, \qquad 2x - 3 = -7 \Rightarrow x = -2` },
          { do: <>The smaller one first.</>, math: r`-2, \quad 5` },
          { do: <>The sum <M>{r`|x - 3| + |x - 7|`}</M> is the way from <M>{r`x`}</M> to 3 plus the way from <M>{r`x`}</M> to 7. If <M>{r`x`}</M> stands between them, the two ways together are exactly the distance from 3 to 7.</>, math: r`7 - 3 = 4` },
          { do: <>If <M>{r`x`}</M> stands outside, you walk a piece twice, so it’s more. The smallest value is 4.</> },
        ]}
        check={<>Test a few: at <M>{r`x = 3`}</M> it’s <M>{r`0 + 4 = 4`}</M>, at 5 it’s <M>{r`2 + 2 = 4`}</M>, at 8 it’s <M>{r`5 + 1 = 6`}</M>. And the first equation: <M>{r`|10 - 3| = 7`}</M> and <M>{r`|-4 - 3| = 7`}</M>.</>}
      />
    ),
  },
  {
    id: "fn-b1", band: 2,
    statement: <><M>{r`f(x) = x^3 + x + 1`}</M>. Find <M>{r`f^{-1}(11)`}</M> and <M>{r`f^{-1}(1)`}</M>.</>,
    answer: r`2,\ \ 0`, verify: "2, 0",
    solution: (
      <Solve
        idea={<>The inverse answers the question backwards: <M>{r`f^{-1}(11)`}</M> is the <M>{r`x`}</M> for which <M>{r`f(x) = 11`}</M>. You don’t need a formula for the inverse. Try small whole numbers.</>}
        steps={[
          { do: <>Look for an <M>{r`x`}</M> with <M>{r`x^3 + x + 1 = 11`}</M>.</>, math: r`f(1) = 3, \qquad f(2) = 8 + 2 + 1 = 11`, why: <>So <M>{r`f^{-1}(11) = 2`}</M>.</> },
          { do: <>Look for an <M>{r`x`}</M> with <M>{r`x^3 + x + 1 = 1`}</M>.</>, math: r`f(0) = 0 + 0 + 1 = 1`, why: <>So <M>{r`f^{-1}(1) = 0`}</M>.</> },
        ]}
        check={<>Could there be a second <M>{r`x`}</M> with the same value? No: <M>{r`x^3`}</M> and <M>{r`x`}</M> both rise, so <M>{r`f`}</M> only rises, and each height is passed exactly once. That’s also why the inverse exists. And don’t confuse it with <M>{r`\tfrac{1}{f(11)}`}</M>.</>}
      />
    ),
  },
  {
    id: "fn-b2", band: 2,
    statement: <>Find the period of <M>{r`\sin 3x`}</M> and of <M>{r`\sin 2x + \cos 3x`}</M>, to four decimal places.</>,
    answer: r`2.0944,\ \ 6.2832`, verify: "2.0944, 6.2832",
    solution: (
      <Solve
        idea={<>The <strong>period</strong> is the shortest step after which everything repeats. <M>{r`\sin x`}</M> repeats after <M>{r`2\pi`}</M>. In <M>{r`\sin 3x`}</M> everything runs 3 times as fast, so it repeats after a third of that. A sum repeats when <strong>both</strong> parts are back at their start at the same time.</>}
        steps={[
          { do: <><M>{r`\sin 3x`}</M> runs three times as fast. So its period is a third of <M>{r`2\pi`}</M>.</>, math: r`\frac{2\pi}{3} \approx 2.0944` },
          { do: <>In the sum, <M>{r`\sin 2x`}</M> repeats after</>, math: r`\frac{2\pi}{2} = \pi` },
          { do: <>and <M>{r`\cos 3x`}</M> after <M>{r`\tfrac{2\pi}{3}`}</M>. Look for the shortest length that holds a whole number of both.</>, math: r`2 \cdot \pi = 2\pi, \qquad 3 \cdot \frac{2\pi}{3} = 2\pi` },
          { do: <>So the sum repeats after</>, math: r`2\pi \approx 6.2832` },
        ]}
        check={<>Would <M>{r`\pi`}</M> be enough? <M>{r`\sin 2x`}</M> is back by then. But <M>{r`\cos 3(x + \pi) = \cos(3x + 3\pi) = -\cos 3x`}</M>. It has turned into its opposite, so no.</>}
      />
    ),
  },
  {
    id: "fn-b3", band: 2, many: true,
    statement: <>Which of these grow faster than <M>{r`x^2`}</M> in the long run (the ratio to <M>{r`x^2`}</M> goes to infinity)?</>,
    options: opts(<M>{r`1.01^x`}</M>, <M>{r`x^2\ln x`}</M>, <M>{r`100x^2`}</M>, <M>{r`x^{2.1}`}</M>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>To compare growth, divide by <M>{r`x^2`}</M> and look at what’s left. If that grows without limit, the function is faster. If it settles on a number, both grow at the same speed. The order to remember: logarithms, then powers, then exponentials.</>}
        choices={[
          <>An exponential with a base above 1 beats every power, even with 1.01. The ratio goes to infinity.</>,
          <>The ratio is <M>{r`\ln x`}</M>. That grows slowly, but without limit.</>,
          <>The ratio is 100 for ever. A constant factor doesn’t make the growth faster.</>,
          <>Divide it by <M>{r`x^2`}</M>, and <M>{r`x^{0.1}`}</M> is left. That grows very slowly, but without any limit. So in the end <M>{r`x^{2.1}`}</M> wins.</>,
        ]}
        right="A, B, D"
        check={<>Be patient with A. At <M>{r`x = 1000`}</M>, <M>{r`1.01^x`}</M> is about 21,000 while <M>{r`x^2`}</M> is a million, so it’s still far behind. At <M>{r`x = 2000`}</M> it’s about 440 million against 4 million. “In the long run” can take a while.</>}
      />
    ),
  },
  {
    id: "fn-b4", band: 2,
    statement: <>Solve <M>{r`4^x - 6 \cdot 2^x + 8 = 0`}</M>, smaller solution first. Then solve <M>{r`\log_2 x + \log_2(x - 2) = 3`}</M>.</>,
    answer: r`1,\ \ 2,\ \ 4`, verify: "1, 2, 4",
    solution: (
      <Solve
        idea={<>Look for a hidden quadratic equation. <M>{r`4^x = (2^2)^x = (2^x)^2`}</M>, so with <M>{r`u = 2^x`}</M> the first is an ordinary one. For the second, put the two logarithms together: a sum of logs is the log of the product. At the end test the solutions, because a logarithm only takes positive numbers.</>}
        steps={[
          { do: <>Put <M>{r`u = 2^x`}</M> into the first equation.</>, math: r`u^2 - 6u + 8 = (u - 2)(u - 4) = 0 \quad\Rightarrow\quad u = 2 \text{ or } u = 4` },
          { do: <>Both solutions for <M>{r`u`}</M> are positive. Go back from <M>{r`u = 2^x`}</M> to <M>{r`x`}</M>.</>, math: r`2^x = 2 \Rightarrow x = 1, \qquad 2^x = 4 \Rightarrow x = 2` },
          { do: <>Put the logs of the second one together.</>, math: r`\log_2\big(x(x - 2)\big) = 3 \quad\Rightarrow\quad x(x - 2) = 2^3 = 8` },
          { do: <>Solve <M>{r`x^2 - 2x - 8 = 0`}</M>. Product <M>{r`-8`}</M> and sum 2:</>, math: r`(x - 4)(x + 2) = 0 \quad\Rightarrow\quad x = 4 \text{ or } x = -2` },
          { do: <><M>{r`-2`}</M> can’t go into <M>{r`\log_2 x`}</M>. Only 4 is left.</>, math: r`x = 4` },
        ]}
        check={<>First: <M>{r`4^1 - 6 \cdot 2 + 8 = 0`}</M> and <M>{r`4^2 - 6 \cdot 4 + 8 = 0`}</M>. Second: <M>{r`\log_2 4 + \log_2 2 = 2 + 1 = 3`}</M>.</>}
      />
    ),
  },
  {
    id: "fn-b5", band: 2,
    statement: <>Find the smallest and the largest value of <M>{r`\dfrac{x}{x^2 + 1}`}</M>.</>,
    answer: r`-\tfrac12,\ \ \tfrac12`, verify: "-1/2, 1/2",
    solution: (
      <Solve
        idea={<>Turn the question round: for which heights <M>{r`y`}</M> is there an <M>{r`x`}</M> with <M>{r`\tfrac{x}{x^2 + 1} = y`}</M>? That gives a quadratic equation for <M>{r`x`}</M> with <M>{r`y`}</M> in it. It has a real solution only if the number under the root isn’t negative. The <M>{r`y`}</M> that pass this test are exactly the values the function takes.</>}
        steps={[
          { do: <>Multiply by <M>{r`x^2 + 1`}</M> and bring everything to one side.</>, math: r`yx^2 - x + y = 0` },
          { do: <>The number under the root is <M>{r`b^2 - 4ac`}</M>, with <M>{r`a = y`}</M>, <M>{r`b = -1`}</M>, <M>{r`c = y`}</M>.</>, math: r`1 - 4y^2 \ge 0` },
          { do: <>The number under the root is <M>{r`1 - 4y^2`}</M>, and it may not be negative.</>, math: r`y^2 \le \frac14 \quad\Rightarrow\quad -\frac12 \le y \le \frac12` },
        ]}
        check={<>Both ends are reached: at <M>{r`x = 1`}</M> it’s <M>{r`\tfrac12`}</M> and at <M>{r`x = -1`}</M> it’s <M>{r`-\tfrac12`}</M>. Around it: at 2 it’s <M>{r`\tfrac25`}</M> and at 0.5 it’s <M>{r`0.4`}</M>, both smaller. The function is odd, so the range had to be symmetric.</>}
      />
    ),
  },
  {
    id: "fn-b6", band: 2, many: true,
    statement: <>Which are one to one on all real numbers?</>,
    options: opts(<M>{r`x^3 + x`}</M>, <M>{r`x^2`}</M>, <M>{r`e^{-x}`}</M>, <M>{r`x + \sin x`}</M>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<><strong>One to one</strong> means: different inputs always give different outputs. In a picture, no horizontal line meets the graph twice. A function that only rises, or only falls, has this property for sure. To rule one out, find two inputs with the same output.</>}
        choices={[
          <>Both <M>{r`x^3`}</M> and <M>{r`x`}</M> only rise from left to right, so their sum does too. A function that only rises never takes a value twice.</>,
          <><M>{r`3^2 = 9`}</M> and <M>{r`(-3)^2 = 9`}</M>. Two inputs with the same output.</>,
          <><M>{r`e^{-x}`}</M> falls all the way from left to right. A function that only falls never comes back to a height it has already had. So no value is taken twice.</>,
          <>The slope is <M>{r`1 + \cos x`}</M>, and it’s never negative. It’s 0 only at single points (<M>{r`x = \pi`}</M>, <M>{r`3\pi`}</M>, and so on), where the graph is flat for a moment and rises again. It never comes back to an old height.</>,
        ]}
        right="A, C, D"
        check={<>For D try the neighbourhood of a flat point: at 3 it’s <M>{r`3 + 0.1411 = 3.1411`}</M>, at <M>{r`\pi`}</M> it’s <M>{r`3.1416`}</M> and at 3.3 it’s <M>{r`3.3 - 0.1577 = 3.1423`}</M>. Slow, but always rising.</>}
      />
    ),
  },
  {
    id: "fn-b7", band: 2, many: true,
    statement: <><M>f</M> and <M>g</M> have inverses. Which are always true?</>,
    options: opts(<>The graph of <M>{r`f^{-1}`}</M> is the graph of <M>f</M> mirrored in the line <M>{r`y = x`}</M>.</>, <M>{r`f^{-1}(x) = \tfrac1{f(x)}`}</M>, <>If <M>f</M> is increasing, so is <M>{r`f^{-1}`}</M>.</>, <M>{r`(f \circ g)^{-1} = f^{-1} \circ g^{-1}`}</M>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>The inverse undoes the function: if <M>{r`f`}</M> takes <M>{r`a`}</M> to <M>{r`b`}</M>, then <M>{r`f^{-1}`}</M> takes <M>{r`b`}</M> back to <M>{r`a`}</M>. So every pair <M>{r`(a, b)`}</M> becomes <M>{r`(b, a)`}</M>. And the <M>{r`-1`}</M> in <M>{r`f^{-1}`}</M> isn’t an exponent. To undo two steps, undo the <strong>last</strong> one first.</>}
        choices={[
          <>The pair <M>{r`(a, b)`}</M> becomes <M>{r`(b, a)`}</M>. In a picture that’s the mirror image in the line <M>{r`y = x`}</M>.</>,
          <>That confuses two meanings of <M>{r`-1`}</M>. For <M>{r`f(x) = 2x`}</M> the inverse is <M>{r`\tfrac x2`}</M>, while <M>{r`\tfrac{1}{f(x)} = \tfrac{1}{2x}`}</M>.</>,
          <>If <M>{r`f`}</M> rises, larger outputs came from larger inputs. So the inverse rises as well.</>,
          <>The order is wrong. In <M>{r`f \circ g`}</M> first <M>{r`g`}</M> works and then <M>{r`f`}</M>. So <M>{r`f`}</M> has to be undone first: <M>{r`(f \circ g)^{-1} = g^{-1} \circ f^{-1}`}</M>.</>,
        ]}
        right="A, C"
        check={<>Test D with <M>{r`f(x) = 2x`}</M> and <M>{r`g(x) = x + 1`}</M>. <M>{r`f(g(x)) = 2x + 2`}</M>, with the inverse <M>{r`\tfrac x2 - 1`}</M>. The wrong order gives <M>{r`f^{-1}(g^{-1}(x)) = \tfrac{x - 1}{2}`}</M>, and the right one <M>{r`g^{-1}(f^{-1}(x)) = \tfrac x2 - 1`}</M>.</>}
      />
    ),
  },
  {
    id: "fn-c1", band: 3,
    statement: <>For every <M>{r`x \ne 0`}</M>, <M>{r`f(x) + 2f\!\left(\tfrac1x\right) = 3x`}</M>. Find <M>{r`f(2)`}</M>.</>,
    hints: [<span key="1">The equation holds for every <M>x</M>. Which other <M>x</M> brings in the same two unknown values?</span>, <span key="2">Put in <M>{r`x = 2`}</M> and <M>{r`x = \tfrac12`}</M>.</span>],
    answer: r`-1`, verify: "-1",
    technique: "use the equation twice, and get two equations for two unknowns",
    solution: (
      <Solve
        idea={<>The equation links the value at 2 with the value at <M>{r`\tfrac12`}</M>. If you put in <M>{r`x = 2`}</M>, you get one equation with two unknowns. Put in <M>{r`x = \tfrac12`}</M> as well, and the same two unknowns appear again, because <M>{r`\tfrac{1}{1/2} = 2`}</M>. Two equations for two unknowns.</>}
        steps={[
          { do: <>Put in <M>{r`x = 2`}</M>, and then <M>{r`x = \tfrac12`}</M>. Call the unknowns <M>{r`p = f(2)`}</M> and <M>{r`q = f\left(\tfrac12\right)`}</M>.</>, math: r`\begin{cases}p + 2q = 6 & \quad(1)\\ q + 2p = \tfrac32 & \quad(2)\end{cases}` },
          { do: <>Take 2 times (2) minus (1). The <M>{r`q`}</M> cancels.</>, math: r`4p - p = 3 - 6 \quad\Rightarrow\quad 3p = -3` },
          { do: <><M>{r`p`}</M> was <M>{r`f(2)`}</M>. So</>, math: r`f(2) = p = -1` },
        ]}
        check={<>Find <M>{r`q`}</M> as well: from (1), <M>{r`q = \tfrac{6 + 1}{2} = \tfrac72`}</M>. Test (2): <M>{r`\tfrac72 + 2 \cdot (-1) = \tfrac32`}</M>. Both equations hold.</>}
      />
    ),
  },
  {
    id: "fn-c2", band: 3,
    statement: <>How many real solutions does <M>{r`2^x = x^2`}</M> have? What is the sum of the positive ones?</>,
    hints: [<span key="1">You can&rsquo;t solve it with algebra. Sketch both, and count crossings.</span>, <span key="2">Who is ahead at −1, 0, 1, 3 and 5? Each change of leader is a crossing.</span>],
    answer: r`3,\ \ 6`, verify: "3, 6",
    technique: "count changes of leader",
    solution: (
      <Solve
        idea={<>No formula solves <M>{r`2^x = x^2`}</M>. But you can count crossings: work out both sides at a few places, and look where the lead changes. Each change of the lead means that the graphs have crossed.</>}
        steps={[
          { do: <>Compare the two sides at some places, and watch where the larger one changes.</>, why: <><RowTable cols="x 2ˣ x²" rows="−1 1/2 1 | 0 1 0 | 1 2 1 | 3 8 9 | 5 32 25" /></> },
          { do: <>From <M>{r`-1`}</M> to 0 the lead changes from the square to the exponential. From 1 to 3 it changes back. From 3 to 5 it changes again. After that the exponential stays ahead.</>, math: r`3 \text{ solutions}` },
          { do: <>The positive ones lie between 1 and 3, and between 3 and 5. Try 2 and 4.</>, math: r`2^2 = 4 = 2^2, \qquad 2^4 = 16 = 4^2` },
          { do: <>The two positive solutions are 2 and 4. Add them.</>, math: r`2 + 4 = 6` },
        ]}
        check={<>On the left of 0 there can be only one crossing: the square falls and the exponential rises as you walk to the right. It’s near <M>{r`-0.767`}</M>: <M>{r`2^{-0.767} = 0.588`}</M> and <M>{r`0.767^2 = 0.588`}</M>. That’s the solution people forget.</>}
      />
    ),
  },
  {
    id: "fn-c3", band: 3,
    statement: <>Find <M>{r`\lfloor\sqrt1\rfloor + \lfloor\sqrt2\rfloor + \cdots + \lfloor\sqrt{100}\rfloor`}</M>.</>,
    hints: [<span key="1">Don&rsquo;t add 100 terms. How often does each value appear?</span>, <span key="2">The value <M>m</M> appears from <M>{r`m^2`}</M> up to <M>{r`(m+1)^2 - 1`}</M>.</span>],
    answer: r`625`, verify: "625",
    technique: "group by value instead of by position",
    solution: (
      <Solve
        idea={<>The floor of the root stays the same for a long stretch. It’s 1 for 1, 2, 3. It’s 2 for 4 up to 8. It’s <M>{r`m`}</M> from <M>{r`m^2`}</M> up to just before <M>{r`(m + 1)^2`}</M>. So count how often each value appears, and add “value times how often”.</>}
        steps={[
          { do: <>How many numbers are there from <M>{r`m^2`}</M> up to <M>{r`(m + 1)^2 - 1`}</M>?</>, math: r`(m + 1)^2 - m^2 = 2m + 1` },
          { do: <>So for <M>{r`m`}</M> from 1 to 9 each value appears <M>{r`2m + 1`}</M> times. The value 10 appears once, for the number 100.</>, math: r`\sum_{m=1}^{9} m(2m + 1) + 10 = 2\sum_{m=1}^{9} m^2 + \sum_{m=1}^{9} m + 10` },
          { do: <>Use the formulas for the two sums.</>, math: r`\sum_{m=1}^{9} m^2 = \frac{9 \cdot 10 \cdot 19}{6} = 285, \qquad \sum_{m=1}^{9} m = \frac{9 \cdot 10}{2} = 45` },
          { do: <>Put in 285 and 45, and add the 10 from <M>{r`\sqrt{100}`}</M>.</>, math: r`570 + 45 + 10 = 625` },
        ]}
        check={<>Do the numbers 1 to 8 by hand: <M>{r`1 + 1 + 1 + 2 + 2 + 2 + 2 + 2 = 13`}</M>, and the formula says <M>{r`1 \cdot 3 + 2 \cdot 5 = 13`}</M>. For all 100 numbers, the average is 6.25. The average of <M>{r`\sqrt x`}</M> is about 6.7, and cutting off the decimals takes away about a half.</>}
      />
    ),
  },
  {
    id: "fn-c4", band: 3,
    statement: <>For which <M>x</M> is <M>{r`|x - 1| + |x - 2| + \cdots + |x - 9|`}</M> smallest, and what is the smallest value?</>,
    hints: [<span key="1">Pair up the first and the last term. When is that pair smallest?</span>, <span key="2">You solved <M>{r`|x - 3| + |x - 7|`}</M> above. Every pair can be made smallest at once.</span>],
    answer: r`5,\ \ 20`, verify: "5, 20",
    technique: "pair the distances, and stand in the middle",
    solution: (
      <Solve
        idea={<>Read it as distances again: the sum of the ways from <M>{r`x`}</M> to nine houses at 1, 2, up to 9. Pair the outermost houses, 1 and 9. As long as <M>{r`x`}</M> stands between them, their two ways add up to 8. The same works for 2 and 8, 3 and 7, 4 and 6. So stand where you’re inside all pairs at once.</>}
        steps={[
          { do: <>The smallest values of the pairs are their distances.</>, math: r`9 - 1 = 8, \qquad 8 - 2 = 6, \qquad 7 - 3 = 4, \qquad 6 - 4 = 2` },
          { do: <>To be inside all four pairs, <M>{r`x`}</M> must lie between 4 and 6. The house in the middle, 5, is left over. Its distance is 0 only at 5.</>, math: r`x = 5` },
          { do: <>At <M>{r`x = 5`}</M> all four pairs are at their smallest, and the middle one gives 0. Add everything.</>, math: r`8 + 6 + 4 + 2 + 0 = 20` },
        ]}
        check={<>Directly at 5: <M>{r`4 + 3 + 2 + 1 + 0 + 1 + 2 + 3 + 4 = 20`}</M>. One step aside, at 6: <M>{r`5 + 4 + 3 + 2 + 1 + 0 + 1 + 2 + 3 = 21`}</M>. The number 5 is the <strong>median</strong> of the nine, and the median always makes the total distance smallest.</>}
      />
    ),
  },
];
