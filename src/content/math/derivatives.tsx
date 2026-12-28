import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/derivatives. Recomputed in scripts/alg_cases/deriv.py.
const r = String.raw;

export const DERIVATIVE_PROBLEMS: Problem[] = [
  {
    id: "dv-a1", band: 1,
    statement: <><M>{r`f(x) = 4x^3 - 2x^2 + 7x - 1`}</M>. What is its slope at 1, and what is it at 0?</>,
    answer: r`15,\ \ 7`, verify: "15, 7",
    solution: (
      <Solve
        idea={<>For a sum of powers you go term by term. In each term the exponent comes down as a factor, and the power drops by one: <M>{r`x^n`}</M> has the slope <M>{r`nx^{n - 1}`}</M>. A factor in front stays. A plain number has the slope 0, because it only moves the graph up or down.</>}
        steps={[
          { do: <>Differentiate term by term: the exponent comes to the front, and falls by 1.</>, math: r`(4x^3)' = 12x^2, \qquad (2x^2)' = 4x, \qquad (7x)' = 7, \qquad (1)' = 0` },
          { do: <>Put them together with their signs.</>, math: r`f'(x) = 12x^2 - 4x + 7` },
          { do: <>Put in 1, and then 0.</>, math: r`f'(1) = 12 - 4 + 7 = 15, \qquad f'(0) = 0 - 0 + 7 = 7` },
        ]}
        check={<>Take a small step from 1. <M>{r`f(1) = 4 - 2 + 7 - 1 = 8`}</M>, and <M>{r`f(1.01) = 4.121204 - 2.0402 + 7.07 - 1 = 8.151`}</M>. That’s 0.151 more for a step of 0.01, so a slope of about 15.</>}
      />
    ),
  },
  {
    id: "dv-a2", band: 1,
    statement: <>Take <M>{r`f(x) = \tfrac1x`}</M>. What is the average slope between 2 and 2.5? And what is the slope at 2, from the definition?</>,
    answer: r`-\tfrac15,\ \ -\tfrac14`, verify: "-1/5, -1/4",
    solution: (
      <Solve
        idea={<>The <strong>average slope</strong> between two points is “how much higher” divided by “how much further”. The <strong>slope at a point</strong> is what that becomes when the second point moves closer and closer to the first. So write it with a small step <M>{r`h`}</M>, tidy up until the <M>{r`h`}</M> below cancels, and only then let <M>{r`h`}</M> go to 0.</>}
        steps={[
          { do: <>The average between 2 and 2.5.</>, math: r`\frac{\frac{1}{2.5} - \frac12}{2.5 - 2} = \frac{0.4 - 0.5}{0.5} = -0.2` },
          { do: <>Now the slope at 2, with a step <M>{r`h`}</M>.</>, math: r`\frac{\frac{1}{2 + h} - \frac12}{h}` },
          { do: <>Put the two fractions on top together.</>, math: r`\frac{1}{2 + h} - \frac12 = \frac{2 - (2 + h)}{2(2 + h)} = \frac{-h}{2(2 + h)}` },
          { do: <>Divide by <M>{r`h`}</M>. It cancels.</>, math: r`\frac{-1}{2(2 + h)}` },
          { do: <>Now let <M>{r`h`}</M> go to 0. The bottom goes to <M>{r`2 \cdot 2 = 4`}</M>.</>, math: r`-\frac14` },
        ]}
        check={<>Put <M>{r`h = 0.5`}</M> into <M>{r`\tfrac{-1}{2(2 + h)}`}</M>: that’s <M>{r`\tfrac{-1}{5} = -0.2`}</M>, the average from before. The rule for powers agrees as well: <M>{r`x^{-1}`}</M> has the slope <M>{r`-x^{-2}`}</M>, and at 2 that’s <M>{r`-\tfrac14`}</M>.</>}
      />
    ),
  },
  {
    id: "dv-a3", band: 1,
    statement: <>Find three slopes: <M>{r`\sqrt x`}</M> at 9, <M>{r`\tfrac{1}{x^2}`}</M> at 2, and <M>{r`\ln x`}</M> at 5.</>,
    answer: r`\tfrac16,\ \ -\tfrac14,\ \ \tfrac15`, verify: "1/6, -1/4, 1/5",
    solution: (
      <Solve
        idea={<>Write each function as a power, and the same rule works for all of them: the exponent comes down, and the power drops by one. <M>{r`\sqrt x = x^{1/2}`}</M> and <M>{r`\tfrac{1}{x^2} = x^{-2}`}</M>. The logarithm is the exception: its slope is <M>{r`\tfrac1x`}</M>.</>}
        steps={[
          { do: <><M>{r`x^{1/2}`}</M> has the slope <M>{r`\tfrac12x^{-1/2}`}</M>, which is <M>{r`\tfrac{1}{2\sqrt x}`}</M>. At 9:</>, math: r`\frac{1}{2\sqrt 9} = \frac{1}{2 \cdot 3} = \frac16` },
          { do: <><M>{r`x^{-2}`}</M> has the slope <M>{r`-2x^{-3}`}</M>. One <strong>below</strong> <M>{r`-2`}</M> is <M>{r`-3`}</M>. At 2:</>, math: r`-\frac{2}{2^3} = -\frac28 = -\frac14` },
          { do: <><M>{r`\ln x`}</M> has the slope <M>{r`\tfrac1x`}</M>. At 5:</>, math: r`\frac15` },
        ]}
        check={<>Look at the signs. The root and the logarithm rise, so their slopes are positive. <M>{r`\tfrac{1}{x^2}`}</M> falls for positive <M>{r`x`}</M>, so its slope is negative. A step: <M>{r`\sqrt{9.06} \approx 3.00998`}</M>, and <M>{r`0.06 \cdot \tfrac16 = 0.01`}</M>.</>}
      />
    ),
  },
  {
    id: "dv-a4", band: 1, many: true,
    statement: <>Which of these are right?</>,
    options: opts(<M>{r`(\sin x)' = \cos x`}</M>, <M>{r`(\cos x)' = \sin x`}</M>, <M>{r`(e^x)' = x\,e^{x-1}`}</M>, <M>{r`(\ln x)' = \tfrac1x \text{ for } x > 0`}</M>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>Four slopes that you should know by heart. For the sine and cosine, a look at the graph tells you the sign. For <M>{r`e^x`}</M>, be careful which rule you use: in a power the <strong>base</strong> varies, in an exponential the <strong>exponent</strong> does.</>}
        choices={[
          <>The sine rises most steeply at 0, where the cosine is 1. At the top of the hill the slope is 0, and so is the cosine.</>,
          <>The sign is wrong. Just right of 0 the cosine falls, so its slope is negative, while the sine is positive there. It must be <M>{r`-\sin x`}</M>.</>,
          <>That’s the rule for powers, but here <M>{r`x`}</M> stands in the exponent. <M>{r`e^x`}</M> is its own slope.</>,
          <>For positive <M>{r`x`}</M> the logarithm always rises, steeply near 0 and more and more slowly further out. <M>{r`\tfrac1x`}</M> does just that.</>,
        ]}
        right="A, D"
        check={<>Test C at <M>{r`x = 0`}</M>: it would give the slope 0. But <M>{r`e^{0.01} = 1.01005`}</M> and <M>{r`e^0 = 1`}</M>, so the slope there is about 1, and that’s <M>{r`e^0`}</M>.</>}
      />
    ),
  },
  {
    id: "dv-a5", band: 1,
    statement: <>The tangent to <M>{r`y = x^2 + 1`}</M> at <M>{r`x = 3`}</M> is the line <M>{r`y = mx + b`}</M>. Find <M>m</M> and <M>b</M>.</>,
    answer: r`6,\ \ -8`, verify: "6, -8",
    solution: (
      <Solve
        idea={<>The <strong>tangent</strong> at a point is the straight line that touches the curve there: it goes through the point, and it has the slope of the curve. So you need two things, the point and the slope. Then write “height at the point, plus slope times the distance walked”.</>}
        steps={[
          { do: <>The tangent touches the curve at x = 3. So first find the height there.</>, math: r`3^2 + 1 = 10` },
          { do: <>The slope of <M>{r`x^2 + 1`}</M> is <M>{r`2x`}</M>. At 3 that’s</>, math: r`m = 6` },
          { do: <>The line through <M>{r`(3, 10)`}</M> with slope 6.</>, math: r`y = 10 + 6(x - 3) = 10 + 6x - 18 = 6x - 8`, why: <>So <M>{r`b = -8`}</M>.</> },
        ]}
        check={<>Subtract the line from the curve: <M>{r`x^2 + 1 - (6x - 8) = x^2 - 6x + 9 = (x - 3)^2`}</M>. That’s 0 only at 3, and positive elsewhere. So they touch at 3, and the curve stays above.</>}
      />
    ),
  },
  {
    id: "dv-a6", band: 1,
    statement: <>A stone has fallen <M>{r`5t^2`}</M> metres after <M>t</M> seconds. How fast is it falling at <M>{r`t = 2`}</M>? What is its average speed between seconds 2 and 3? (Both in metres per second.)</>,
    answer: r`20,\ \ 25`, verify: "20, 25",
    solution: (
      <Solve
        idea={<>The slope of a distance (over time) is a <strong>speed</strong>. The slope at one moment is the speed on the speedometer. The slope between two moments is the average speed: distance divided by time.</>}
        steps={[
          { do: <>The speed at a moment is the slope of <M>{r`5t^2`}</M>.</>, math: r`(5t^2)' = 10t, \qquad 10 \cdot 2 = 20` },
          { do: <>For the average, find both distances.</>, math: r`5 \cdot 2^2 = 20 \text{ metres}, \qquad 5 \cdot 3^2 = 45 \text{ metres}` },
          { do: <>Divide the distance by the time.</>, math: r`\frac{45 - 20}{3 - 2} = 25` },
        ]}
        check={<>At second 2 the stone falls at 20 metres per second, at second 3 at 30. The average, 25, lies right in the middle. That’s as it should be when the speed grows evenly.</>}
      />
    ),
  },
  {
    id: "dv-b1", band: 2,
    statement: <>At which two places does <M>{r`x^2e^x`}</M> have slope 0? Give the smaller one first.</>,
    answer: r`-2,\ \ 0`, verify: "-2, 0",
    solution: (
      <Solve
        idea={<><M>{r`x^2e^x`}</M> is a product of two functions that both depend on <M>{r`x`}</M>. The <strong>product rule</strong>: differentiate the first and keep the second, plus keep the first and differentiate the second. Then set the result to 0. A product is 0 only if one of its factors is, so <strong>factor before you solve</strong>.</>}
        steps={[
          { do: <>It’s a product, so differentiate one factor at a time.</>, math: r`(x^2)' \cdot e^x + x^2 \cdot (e^x)' = 2xe^x + x^2e^x` },
          { do: <>Take out what both terms share.</>, math: r`xe^x(2 + x)` },
          { do: <><M>{r`e^x`}</M> is never 0. So one of the others has to be.</>, math: r`x = 0 \quad \text{or} \quad x = -2` },
          { do: <>The smaller one first.</>, math: r`-2, \quad 0` },
        ]}
        check={<>Does the picture fit? The function is never negative, and it’s 0 at 0, so there’s a valley there. Far to the left it goes to 0 as well, so it has to have a hill in between. At <M>{r`-2`}</M> it’s <M>{r`4e^{-2} \approx 0.54`}</M>.</>}
      />
    ),
  },
  {
    id: "dv-b2", band: 2,
    statement: <>Take <M>{r`f(x) = \dfrac{2x + 1}{x - 3}`}</M>. What is its slope at 4? And at how many places is its slope 0?</>,
    answer: r`-7,\ \ 0`, verify: "-7, 0",
    solution: (
      <Solve
        idea={<>For a fraction there’s the <strong>quotient rule</strong>: “slope of the top times the bottom, minus the top times the slope of the bottom, over the bottom squared”. The order on top matters, because of the minus.</>}
        steps={[
          { do: <>The top <M>{r`2x + 1`}</M> has the slope 2, the bottom <M>{r`x - 3`}</M> has the slope 1.</>, math: r`f'(x) = \frac{2(x - 3) - (2x + 1) \cdot 1}{(x - 3)^2}` },
          { do: <>Multiply out the top. The <M>{r`2x`}</M> cancels.</>, math: r`2x - 6 - 2x - 1 = -7 \quad\Rightarrow\quad f'(x) = \frac{-7}{(x - 3)^2}` },
          { do: <>Put in 4.</>, math: r`\frac{-7}{1^2} = -7` },
          { do: <>Where is the slope 0? A fraction is 0 only if its top is. The top is <M>{r`-7`}</M>, always.</>, math: r`0 \text{ places}` },
        ]}
        check={<>Divide first: <M>{r`2x + 1 = 2(x - 3) + 7`}</M>, so <M>{r`f(x) = 2 + \tfrac{7}{x - 3}`}</M>. That’s the graph of <M>{r`\tfrac7x`}</M>, moved 3 to the right and 2 up. It falls everywhere, so its slope is never 0.</>}
      />
    ),
  },
  {
    id: "dv-b3", band: 2,
    statement: <>Where does <M>{r`x\ln x`}</M> have slope 0, and what is its value there? Give four decimal places.</>,
    answer: r`0.3679,\ \ -0.3679`, verify: "0.3679, -0.3679",
    solution: (
      <Solve
        idea={<>Slope 0 marks the lowest or highest points. <M>{r`x \ln x`}</M> is a product, so use the product rule. Then solve the equation with the logarithm: if <M>{r`\ln x = -1`}</M>, then <M>{r`x = e^{-1}`}</M>, because the logarithm asks for the exponent of <M>{r`e`}</M>.</>}
        steps={[
          { do: <>It’s a product, so differentiate one factor at a time.</>, math: r`1 \cdot \ln x + x \cdot \frac1x = \ln x + 1` },
          { do: <>Set the slope to 0, and use <M>{r`e`}</M> to undo the logarithm.</>, math: r`\ln x = -1 \quad\Rightarrow\quad x = e^{-1} \approx 0.3679` },
          { do: <>Put it into the function. <M>{r`\ln x`}</M> is <M>{r`-1`}</M> there.</>, math: r`e^{-1} \cdot (-1) \approx -0.3679` },
        ]}
        check={<>Between 0 and 1 the logarithm is negative, so the function lies below 0 there. It’s 0 at 1 and goes to 0 at 0. So there must be a lowest point in between. Compare the neighbours: at 0.3 it’s <M>{r`-0.3612`}</M> and at 0.4 it’s <M>{r`-0.3665`}</M>. Both are higher.</>}
      />
    ),
  },
  {
    id: "dv-b4", band: 2,
    statement: <>Find the slope of <M>{r`\dfrac{x^3 + 2x}{\sqrt x}`}</M> at 4.</>,
    answer: r`20.5`, verify: "41/2",
    solution: (
      <Solve
        idea={<>A fraction with a <strong>single term</strong> below doesn’t need the quotient rule. Divide each term on top first. Then you have a sum of powers, and the simple rule is enough. Remember that <M>{r`\sqrt x = x^{1/2}`}</M>, and that exponents are subtracted when you divide.</>}
        steps={[
          { do: <>Divide each term by the root. Exponents are subtracted.</>, math: r`\frac{x^3}{x^{1/2}} = x^{5/2}, \qquad \frac{2x}{x^{1/2}} = 2x^{1/2}` },
          { do: <>Now differentiate both powers.</>, math: r`\frac52x^{3/2} + 2 \cdot \frac12x^{-1/2} = \frac52x^{3/2} + \frac{1}{\sqrt x}` },
          { do: <>Put in 4. <M>{r`4^{3/2}`}</M> means: root first, then the third power, so <M>{r`2^3 = 8`}</M>.</>, math: r`\frac52 \cdot 8 + \frac12 = 20 + 0.5 = 20.5` },
        ]}
        check={<>At 4 the function is <M>{r`\tfrac{64 + 8}{2} = 36`}</M>. At 4.01 it’s <M>{r`\tfrac{64.4812 + 8.02}{2.0025} = 36.205`}</M>. That’s about 0.205 for a step of 0.01, so about 20.5.</>}
      />
    ),
  },
  {
    id: "dv-b5", band: 2,
    statement: <>You know only four numbers: <M>{r`u(2) = 3`}</M>, <M>{r`u'(2) = -1`}</M>, <M>{r`v(2) = 4`}</M> and <M>{r`v'(2) = 5`}</M>. Find the slopes of <M>{r`uv`}</M> and of <M>{r`\tfrac uv`}</M> at 2.</>,
    answer: r`11,\ \ -\tfrac{19}{16}`, verify: "11, -19/16",
    solution: (
      <Solve
        idea={<>You don’t need the functions themselves. The product rule and the quotient rule use only four numbers: both values and both slopes at that place. So put them in. In the quotient, start with the slope of the <strong>top</strong>.</>}
        steps={[
          { do: <>Product rule: <M>{r`u'v + uv'`}</M>.</>, math: r`(-1) \cdot 4 + 3 \cdot 5 = -4 + 15 = 11` },
          { do: <>Quotient rule: <M>{r`\tfrac{u'v - uv'}{v^2}`}</M>.</>, math: r`\frac{(-1) \cdot 4 - 3 \cdot 5}{4^2} = \frac{-4 - 15}{16} = -\frac{19}{16}` },
        ]}
        check={<>Make up two straight lines with these numbers: <M>{r`u = 3 - (x - 2)`}</M> and <M>{r`v = 4 + 5(x - 2)`}</M>. At 2.01 the product is <M>{r`2.99 \cdot 4.05 = 12.1095`}</M>, up from 12: about 0.11 for 0.01, so 11. The quotient is <M>{r`\tfrac{2.99}{4.05} = 0.7383`}</M>, down from 0.75: about <M>{r`-1.17`}</M> for each unit, near <M>{r`-\tfrac{19}{16} = -1.19`}</M>.</>}
      />
    ),
  },
  {
    id: "dv-b6", band: 2, many: true,
    statement: <><M>f</M> has a derivative everywhere. Which must be true?</>,
    options: opts(<>If <M>{r`f'(3) = 2`}</M>, then <M>{r`f(3.01)`}</M> is about <M>{r`f(3) + 0.02`}</M>.</>, <>If <M>{r`f(3) = 0`}</M>, then <M>{r`f'(3) = 0`}</M>.</>, <><M>{r`f(x)`}</M> and <M>{r`f(x) + 7`}</M> have the same slope at every place.</>, <>If the slope is 0 at every place, <M>f</M> is constant.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>Keep two things apart: the <strong>height</strong> <M>{r`f(3)`}</M>, and the <strong>slope</strong> <M>{r`f'(3)`}</M>. Knowing one tells you nothing about the other. What the slope does tell you: for a small step, the height changes by about “slope times step”.</>}
        choices={[
          <>Step 0.01 times slope 2 is 0.02. That’s what a slope means.</>,
          <><M>{r`f(x) = x - 3`}</M> is 0 at 3, and its slope there is 1. A graph can cross zero as steeply as it likes.</>,
          <>Adding 7 lifts the whole graph, and it doesn’t tilt anything. In formulas: <M>{r`(f + 7)' = f' + 0`}</M>.</>,
          <>If it never rises and never falls, it stays at the same height.</>,
        ]}
        right="A, C, D"
        check={<>Try each one on a straight line, the simplest function there is. <M>{r`f(x) = 2x`}</M>: A says <M>{r`f(3.01) \approx 6.02`}</M>, and that’s even exact. C: <M>{r`2x`}</M> and <M>{r`2x + 7`}</M> are parallel. D: the only straight lines with slope 0 are the flat ones.</>}
      />
    ),
  },
  {
    id: "dv-b7", band: 2,
    statement: <>You measure three points: <M>{r`(1, 2)`}</M>, <M>{r`(2, 3)`}</M> and <M>{r`(3, 7)`}</M>. Which <M>w</M> makes the line <M>{r`y = wx`}</M> fit best, so that the sum of the squared misses is smallest?</>,
    answer: r`\tfrac{29}{14}`, verify: "29/14",
    solution: (
      <Solve
        idea={<>This is what training a model means. The <strong>unknown is <M>{r`w`}</M></strong>, and the measured numbers are constants. For each point the miss is “measured minus predicted”, <M>{r`y - wx`}</M>. Add up the squares of the misses, and you have a function of <M>{r`w`}</M>. Its lowest point is where the slope is 0.</>}
        steps={[
          { do: <>The predictions are <M>{r`w`}</M>, <M>{r`2w`}</M> and <M>{r`3w`}</M>. So the misses are</>, math: r`2 - w, \qquad 3 - 2w, \qquad 7 - 3w` },
          { do: <>Multiply each square out.</>, math: r`\begin{gathered}(2 - w)^2 = 4 - 4w + w^2\\ (3 - 2w)^2 = 9 - 12w + 4w^2\\ (7 - 3w)^2 = 49 - 42w + 9w^2\end{gathered}` },
          { do: <>Add them.</>, math: r`62 - 58w + 14w^2` },
          { do: <>Take the slope in <M>{r`w`}</M> and set it to 0.</>, math: r`-58 + 28w = 0 \quad\Rightarrow\quad w = \frac{58}{28} = \frac{29}{14} \approx 2.07` },
        ]}
        check={<>The parabola opens upwards, because 14 is positive, so it’s the lowest point. Is 2.07 believable? The three points alone would ask for 2, 1.5 and 2.33. The answer lies between them. And there’s a short formula: <M>{r`\tfrac{\sum xy}{\sum x^2} = \tfrac{2 + 6 + 21}{1 + 4 + 9} = \tfrac{29}{14}`}</M>.</>}
      />
    ),
  },
  {
    id: "dv-b8", band: 2,
    statement: <>At which two places is the tangent to <M>{r`y = x^3 - 3x + 1`}</M> parallel to the line <M>{r`y = 9x + 2`}</M>? Give the smaller <M>x</M> first.</>,
    answer: r`-2,\ \ 2`, verify: "-2, 2",
    solution: (
      <Solve
        idea={<>Parallel lines have the same slope. The line <M>{r`y = 9x + 2`}</M> has slope 9. The slope of the tangent is the derivative. So the question is only: where is the derivative 9?</>}
        steps={[
          { do: <>First the slope of the curve.</>, math: r`(x^3 - 3x + 1)' = 3x^2 - 3` },
          { do: <>Parallel means the same slope. The line has the slope 9.</>, math: r`3x^2 - 3 = 9 \quad\Rightarrow\quad 3x^2 = 12 \quad\Rightarrow\quad x^2 = 4` },
          { do: <>Two numbers have the square 4.</>, math: r`x = -2 \quad \text{or} \quad x = 2` },
        ]}
        check={<>At both places the slope is <M>{r`3 \cdot 4 - 3 = 9`}</M>. The <M>{r`+1`}</M> in the curve and the <M>{r`+2`}</M> in the line only move things up, so they play no part in the slopes.</>}
      />
    ),
  },
  {
    id: "dv-c1", band: 3,
    statement: <>Find <M>{r`f'(1)`}</M> for <M>{r`f(x) = (x - 1)(x - 2)(x - 3) \cdots (x - 10)`}</M>.</>,
    hints: [
      <span key="h1">Multiplying out takes forever. You need the slope at one place only, and that place is special.</span>,
      <span key="h2">In the product rule each factor is differentiated once, and the other nine stay. Which of the ten terms still contain <M>{r`x - 1`}</M>?</span>,
    ],
    answer: r`-362880`, verify: "-362880",
    solution: (
      <Solve
        idea={<>Don’t multiply ten brackets out. By the product rule, the derivative is a sum of ten terms, and in each term <strong>one</strong> bracket has been differentiated (it becomes 1) while the other nine stay. Now put in <M>{r`x = 1`}</M>: every term that still contains <M>{r`(x - 1)`}</M> is 0.</>}
        steps={[
          { do: <>Only one term doesn’t contain <M>{r`(x - 1)`}</M>: the one in which that bracket was differentiated. What’s left are the other nine brackets.</>, math: r`f'(1) = (1 - 2)(1 - 3)(1 - 4) \cdots (1 - 10)` },
          { do: <>In that term, put 1 into all the other brackets.</>, math: r`(-1)(-2)(-3) \cdots (-9)` },
          { do: <>Nine minus signs make a minus, since nine is odd. The numbers multiply to <M>{r`9!`}</M>.</>, math: r`-9! = -362880` },
        ]}
        check={<>Try a small version: <M>{r`(x - 1)(x - 2)(x - 3)`}</M> should give <M>{r`(1 - 2)(1 - 3) = 2`}</M>. Multiplied out it’s <M>{r`x^3 - 6x^2 + 11x - 6`}</M>, with the slope <M>{r`3x^2 - 12x + 11`}</M>. At 1 that’s <M>{r`3 - 12 + 11 = 2`}</M>.</>}
      />
    ),
    technique: "at a root of a product, only the term that differentiates that factor survives",
  },
  {
    id: "dv-c2", band: 3,
    statement: <>Find <M>{r`\displaystyle\lim_{h \to 0}\frac{(2 + h)^{10} - 2^{10}}{h}`}</M>.</>,
    hints: [
      <span key="h1">You could expand the bracket. But you&rsquo;ve seen this fraction before.</span>,
      <span key="h2">Compare it with the definition of a slope. Which function is it, and at which place?</span>,
    ],
    answer: r`5120`, verify: "5120",
    solution: (
      <Solve
        idea={<>You could multiply <M>{r`(2 + h)^{10}`}</M> out. But read the expression first: it’s <M>{r`\tfrac{f(2 + h) - f(2)}{h}`}</M> with <M>{r`f(x) = x^{10}`}</M>. That’s the <strong>definition of the slope</strong> at 2, only in disguise. So take the derivative with the rule.</>}
        steps={[
          { do: <>Recognise the function and the place.</>, math: r`f(x) = x^{10}, \qquad \text{at } x = 2` },
          { do: <>So the limit is the slope of <M>{r`x^{10}`}</M>. Differentiate.</>, math: r`f'(x) = 10x^9` },
          { do: <>Put in 2.</>, math: r`10 \cdot 2^9 = 10 \cdot 512 = 5120` },
        ]}
        check={<>The long way agrees. In <M>{r`(2 + h)^{10}`}</M> the first two terms are <M>{r`2^{10} + 10 \cdot 2^9h`}</M>, and all others have <M>{r`h^2`}</M> or more. Take away <M>{r`2^{10}`}</M>, divide by <M>{r`h`}</M>, and only <M>{r`10 \cdot 2^9`}</M> stays when <M>{r`h`}</M> goes to 0.</>}
      />
    ),
    technique: "read a limit backwards as the slope of a function you know",
  },
  {
    id: "dv-c3", band: 3,
    statement: <>Two tangents to <M>{r`y = x^2`}</M> pass through the point <M>{r`(1, -3)`}</M>. At which <M>x</M> do they touch the curve? Give the smaller one first.</>,
    hints: [
      <span key="h1">The point isn&rsquo;t on the curve, so you can&rsquo;t put 1 into the slope. What don&rsquo;t you know?</span>,
      <span key="h2">Call the touching place <M>a</M>. Write down the tangent there, and ask when it passes through the point.</span>,
    ],
    answer: r`-1,\ \ 3`, verify: "-1, 3",
    solution: (
      <Solve
        idea={<>The point <M>{r`(1, -3)`}</M> isn’t on the curve, so you don’t know where the tangent touches. Give that place a name, <M>{r`a`}</M>. Write down the tangent at <M>{r`a`}</M>, and then demand that it passes through the given point. That’s an equation for <M>{r`a`}</M>.</>}
        steps={[
          { do: <>At <M>{r`x = a`}</M> the height is <M>{r`a^2`}</M> and the slope is <M>{r`2a`}</M>. The tangent is</>, math: r`y = a^2 + 2a(x - a)` },
          { do: <>It has to go through <M>{r`(1, -3)`}</M>. Put in <M>{r`x = 1`}</M> and <M>{r`y = -3`}</M>.</>, math: r`-3 = a^2 + 2a(1 - a) = 2a - a^2` },
          { do: <>Bring everything to one side.</>, math: r`a^2 - 2a - 3 = 0` },
          { do: <>Product <M>{r`-3`}</M> and sum 2: that’s 3 and <M>{r`-1`}</M>.</>, math: r`(a - 3)(a + 1) = 0 \quad\Rightarrow\quad a = -1 \text{ or } a = 3` },
        ]}
        check={<>The tangent at 3 is <M>{r`y = 9 + 6(x - 3) = 6x - 9`}</M>, and at <M>{r`x = 1`}</M> that’s <M>{r`-3`}</M>. The one at <M>{r`-1`}</M> is <M>{r`y = 1 - 2(x + 1) = -2x - 1`}</M>, and at 1 that’s <M>{r`-3`}</M> as well. A trap: the slope at <M>{r`x = 1`}</M> itself is 2, and it has nothing to do with this question.</>}
      />
    ),
    technique: "make the touching place the unknown",
  },
  {
    id: "dv-c4", band: 3,
    statement: <><M>f</M> has a derivative everywhere, it isn&rsquo;t 0 everywhere, and <M>{r`f(x + y) = f(x)\,f(y)`}</M> for all <M>x</M> and <M>y</M>. You also know that <M>{r`f'(0) = 2`}</M>. Find <M>{r`f(0)`}</M>, and <M>{r`f(1)`}</M> to four decimal places.</>,
    hints: [
      <span key="h1">There&rsquo;s no formula to differentiate. Go back to the definition, and use the rule on <M>{r`f(x + h)`}</M>.</span>,
      <span key="h2"><M>{r`f(x)`}</M> comes out of the fraction as a factor. What is the limit that&rsquo;s left?</span>,
    ],
    answer: r`1,\ \ 7.3891`, verify: "1, 7.3891",
    solution: (
      <Solve
        idea={<>You get a rule, not a formula. Put in special numbers first: <M>{r`y = 0`}</M> gives you <M>{r`f(0)`}</M>. Then put the rule into the definition of the slope. <M>{r`f(x + h) = f(x)f(h)`}</M> lets you take <M>{r`f(x)`}</M> out, and the slope everywhere depends on the slope at 0.</>}
        steps={[
          { do: <>Put in <M>{r`x = y = 0`}</M>.</>, math: r`f(0) = f(0) \cdot f(0) \quad\Rightarrow\quad f(0) = 0 \text{ or } 1` },
          { do: <>If it were 0, then <M>{r`f(x) = f(x + 0) = f(x) \cdot 0 = 0`}</M> for every <M>{r`x`}</M>. That was ruled out.</>, math: r`f(0) = 1` },
          { do: <>Now the slope at any <M>{r`x`}</M>. Take <M>{r`f(x)`}</M> out.</>, math: r`\frac{f(x + h) - f(x)}{h} = \frac{f(x)f(h) - f(x)}{h} = f(x) \cdot \frac{f(h) - 1}{h}` },
          { do: <>The last fraction goes to <M>{r`f'(0) = 2`}</M>.</>, math: r`f'(x) = 2f(x)`, why: <>The slope is always twice the height. The function that does this and starts at 1 is <M>{r`e^{2x}`}</M>.</> },
          { do: <>So <M>{r`f(x) = e^{2x}`}</M>. Put in 1.</>, math: r`f(1) = e^2 \approx 7.3891` },
        ]}
        check={<><M>{r`e^{2x}`}</M> fits the rule: <M>{r`e^{2(x + y)} = e^{2x} \cdot e^{2y}`}</M>. And its slope at 0 is <M>{r`2e^0 = 2`}</M>.</>}
      />
    ),
    technique: "no formula: put the given rule into the definition",
  },
];
