import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/maxima-and-minima. Recomputed in scripts/alg_cases/peaks.py.
const r = String.raw;

export const MAXIMA_PROBLEMS: Problem[] = [
  {
    id: "mx-a1", band: 1,
    statement: <>Where does <M>{r`x^2 - 8x + 3`}</M> have its minimum, and what is its value there?</>,
    answer: r`4,\ \ -13`, verify: "4, -13",
    solution: (
      <Solve
        idea={<>At the lowest point of a smooth curve the slope is 0: the curve has stopped falling and hasn’t begun to rise. So differentiate, set the slope to 0, solve, and then put the <M>{r`x`}</M> back into the <strong>original</strong> function to get the value.</>}
        steps={[
          { do: <>First the slope of the function.</>, math: r`f'(x) = 2x - 8` },
          { do: <>At the lowest point the slope is 0. Solve for <M>{r`x`}</M>.</>, math: r`2x = 8 \quad\Rightarrow\quad x = 4` },
          { do: <>Put 4 into the function to get the value there.</>, math: r`4^2 - 8 \cdot 4 + 3 = 16 - 32 + 3 = -13` },
        ]}
        check={<>Complete the square: <M>{r`x^2 - 8x + 3 = (x - 4)^2 - 13`}</M>. A square is never negative, so the smallest value is <M>{r`-13`}</M>, at <M>{r`x = 4`}</M>. It’s a minimum and not a maximum, because the parabola opens upwards.</>}
      />
    ),
  },
  {
    id: "mx-a2", band: 1,
    statement: <>Where does <M>{r`x e^{-x}`}</M> have its maximum, and what is the value, to four decimal places?</>,
    answer: r`1,\ \ 0.3679`, verify: "1, 0.3679",
    solution: (
      <Solve
        idea={<>Set the slope to 0. The function is a product, so use the product rule, and remember that <M>{r`e^{-x}`}</M> has the slope <M>{r`-e^{-x}`}</M>. Then take <M>{r`e^{-x}`}</M> out: it’s never 0, so the other factor has to be.</>}
        steps={[
          { do: <>It’s a product, so differentiate one factor at a time, and take out <M>{r`e^{-x}`}</M>.</>, math: r`1 \cdot e^{-x} + x \cdot (-e^{-x}) = e^{-x}(1 - x)` },
          { do: <><M>{r`e^{-x}`}</M> is never 0. So the bracket has to be.</>, math: r`1 - x = 0 \quad\Rightarrow\quad x = 1` },
          { do: <>Put 1 into the function.</>, math: r`1 \cdot e^{-1} \approx 0.3679` },
        ]}
        check={<>Before 1 the bracket <M>{r`1 - x`}</M> is positive, so the function rises. After 1 it’s negative, so it falls. That’s a maximum. And the neighbours: at 0.9 it’s 0.3659 and at 1.1 it’s 0.3662, both lower.</>}
      />
    ),
  },
  {
    id: "mx-a3", band: 1, many: true,
    statement: <>Which are true for <M>{r`f(x) = x^4 - 4x^3`}</M>?</>,
    options: opts(<>Its critical points are 0 and 3.</>, <>It has a local minimum at 3.</>, <>It has a local maximum at 0.</>, <>It has inflection points at 0 and 2.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>The first derivative finds the flat places (critical points), and its <strong>change of sign</strong> says what they are: minus to plus is a minimum, plus to minus a maximum, no change is neither. The second derivative tells how the curve bends. Where it changes its sign, there’s an inflection point.</>}
        steps={[
          { do: <>The first derivative, factored.</>, math: r`f'(x) = 4x^3 - 12x^2 = 4x^2(x - 3)` },
          { do: <>The second derivative, also factored, shows where the curve bends which way.</>, math: r`f''(x) = 12x^2 - 24x = 12x(x - 2)` },
        ]}
        choices={[
          <><M>{r`4x^2(x - 3)`}</M> is 0 at <M>{r`x = 0`}</M> and at <M>{r`x = 3`}</M>, and nowhere else.</>,
          <>Just left of 3 the slope is negative, just right of it it’s positive. From falling to rising is a minimum.</>,
          <>Near 0 the factor <M>{r`x^2`}</M> is positive on both sides, and <M>{r`x - 3`}</M> is negative. So the function falls before 0 <strong>and</strong> after it. It only pauses there.</>,
          <><M>{r`12x(x - 2)`}</M> is positive for <M>{r`x < 0`}</M>, negative between 0 and 2, and positive after 2. So the sign changes at both.</>,
        ]}
        right="A, B, D"
        check={<>Work out some heights: <M>{r`f(-1) = 5`}</M>, <M>{r`f(0) = 0`}</M>, <M>{r`f(1) = -3`}</M>, <M>{r`f(3) = -27`}</M>, <M>{r`f(4) = 0`}</M>. It goes down through 0 without turning, and the bottom is at 3.</>}
      />
    ),
  },
  {
    id: "mx-a4", band: 1,
    statement: <>For <M>{r`x > 0`}</M>, where is <M>{r`x + \dfrac9x`}</M> smallest, and how small is it?</>,
    answer: r`3,\ \ 6`, verify: "3, 6",
    solution: (
      <Solve
        idea={<>Two things pull against each other. <M>{r`x`}</M> grows, while <M>{r`\tfrac9x`}</M> shrinks. The sum is smallest where the gain of one just makes up for the loss of the other, and that’s where the slope is 0.</>}
        steps={[
          { do: <>The slope. <M>{r`\tfrac9x`}</M> is <M>{r`9x^{-1}`}</M>, with the slope <M>{r`-9x^{-2}`}</M>.</>, math: r`1 - \frac{9}{x^2}` },
          { do: <>Set it to 0.</>, math: r`\frac{9}{x^2} = 1 \quad\Rightarrow\quad x^2 = 9 \quad\Rightarrow\quad x = 3`, why: <>Only the positive solution counts, since <M>{r`x > 0`}</M>.</> },
          { do: <>Put 3 into the function.</>, math: r`3 + \frac93 = 3 + 3 = 6` },
        ]}
        check={<>The two parts are always numbers with the product 9, and a sum with a fixed product is smallest when both are equal. Here they’re 3 and 3. The neighbours: at 2 it’s 6.5 and at 4 it’s 6.25.</>}
      />
    ),
  },
  {
    id: "mx-a5", band: 1,
    statement: <>Where does <M>{r`2x^3 - 3x^2 - 36x + 7`}</M> have its local maximum? Its local minimum?</>,
    answer: r`-2,\ \ 3`, verify: "-2, 3",
    solution: (
      <Solve
        idea={<>Find the places with slope 0, and then ask how the curve bends there. A negative second derivative means that it bends down, like a hilltop: a maximum. A positive one means that it bends up, like a valley: a minimum.</>}
        steps={[
          { do: <>The slope, with 6 taken out.</>, math: r`6x^2 - 6x - 36 = 6(x^2 - x - 6)` },
          { do: <>Product <M>{r`-6`}</M> and sum 1 (the opposite of <M>{r`-1`}</M>): that’s 3 and <M>{r`-2`}</M>.</>, math: r`6(x + 2)(x - 3) = 0 \quad\Rightarrow\quad x = -2 \text{ or } x = 3` },
          { do: <>The second derivative tells valley from hilltop.</>, math: r`f''(x) = 12x - 6` },
          { do: <>Put both places in.</>, math: r`f''(-2) = -30, \qquad f''(3) = 30`, why: <>So the maximum is at <M>{r`-2`}</M> and the minimum at 3.</> },
        ]}
        check={<>Compare the heights: <M>{r`f(-2) = -16 - 12 + 72 + 7 = 51`}</M> and <M>{r`f(3) = 54 - 27 - 108 + 7 = -74`}</M>. A cubic with a positive number in front of <M>{r`x^3`}</M> climbs, dips and climbs again, so the maximum comes first.</>}
      />
    ),
  },
  {
    id: "mx-b1", band: 2,
    statement: <><M>{r`f(x) = x^3 + ax^2 + bx`}</M> has local extremes at 1 and at 3. Find <M>a</M> and <M>b</M>.</>,
    answer: r`-6,\ \ 9`, verify: "-6, 9",
    solution: (
      <Solve
        idea={<>At both extremes the slope is 0. The slope of a cubic is a quadratic, and if you know its two zeros and the number in front, you know all of it. So write the slope twice, once with <M>{r`a`}</M> and <M>{r`b`}</M>, once with its zeros, and compare.</>}
        steps={[
          { do: <>The slope with the letters.</>, math: r`f'(x) = 3x^2 + 2ax + b` },
          { do: <>The slope with its zeros 1 and 3. The number in front is 3.</>, math: r`f'(x) = 3(x - 1)(x - 3) = 3(x^2 - 4x + 3) = 3x^2 - 12x + 9` },
          { do: <>Compare the numbers in front of <M>{r`x`}</M>.</>, math: r`2a = -12 \quad\Rightarrow\quad a = -6` },
          { do: <>Now compare the constants.</>, math: r`b = 9` },
        ]}
        check={<><M>{r`f'(1) = 3 - 12 + 9 = 0`}</M> and <M>{r`f'(3) = 27 - 36 + 9 = 0`}</M>. The zeros are simple, so the slope really changes its sign at both, and both are extremes.</>}
      />
    ),
  },
  {
    id: "mx-b2", band: 2,
    statement: <>Where does <M>{r`\dfrac{\ln x}{x}`}</M> have its maximum, and how large is it? Give four decimal places for both.</>,
    answer: r`2.7183,\ \ 0.3679`, verify: "2.7183, 0.3679",
    solution: (
      <Solve
        idea={<>It’s a fraction, so use the quotient rule. The result is 0 when its top is 0. Then solve with the logarithm: <M>{r`\ln x = 1`}</M> means <M>{r`x = e`}</M>.</>}
        steps={[
          { do: <>Quotient rule: the top <M>{r`\ln x`}</M> has the slope <M>{r`\tfrac1x`}</M>, the bottom <M>{r`x`}</M> has the slope 1.</>, math: r`\frac{\frac1x \cdot x - \ln x \cdot 1}{x^2} = \frac{1 - \ln x}{x^2}` },
          { do: <>The slope is 0 where the top, <M>{r`1 - \ln x`}</M>, is 0.</>, math: r`\ln x = 1 \quad\Rightarrow\quad x = e \approx 2.7183` },
          { do: <>Put <M>{r`e`}</M> into the function.</>, math: r`\frac{\ln e}{e} = \frac1e \approx 0.3679` },
        ]}
        check={<>Before <M>{r`e`}</M> the logarithm is below 1, so the slope is positive. After <M>{r`e`}</M> it’s negative. So it’s a maximum. There’s a nice use: which is larger, <M>{r`e^\pi`}</M> or <M>{r`\pi^e`}</M>? Since <M>{r`\tfrac{\ln\pi}{\pi} < \tfrac{\ln e}{e}`}</M>, you get <M>{r`e\ln\pi < \pi`}</M>, so <M>{r`\pi^e < e^\pi`}</M>.</>}
      />
    ),
  },
  {
    id: "mx-b3", band: 2, many: true,
    statement: <><M>{r`f'(c) = 0`}</M> and <M>{r`f''(c) = 0`}</M>. What can happen at <M>c</M>?</>,
    options: opts(<>a local maximum</>, <>a local minimum</>, <>neither</>, <>It has to be an inflection point.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>If the second derivative is 0 at a flat point, the test with <M>{r`f''`}</M> says <strong>nothing</strong>. That doesn’t mean that nothing happens there. Anything can. The best way to see it is to collect simple examples, all at <M>{r`c = 0`}</M>. If you need an answer, look at the sign of the slope on both sides.</>}
        choices={[
          <><M>{r`-x^4`}</M>. Its slope <M>{r`-4x^3`}</M> goes from plus to minus: a maximum.</>,
          <>Take <M>{r`x^4`}</M>. Its slope is <M>{r`4x^3`}</M>, below 0 on the left and above 0 on the right. So the function falls and then rises, and that’s a minimum.</>,
          <>Take <M>{r`x^3`}</M>. Its slope is <M>{r`3x^2`}</M>, above 0 on both sides. So the function goes on rising, and it’s neither a hilltop nor a valley.</>,
          <><M>{r`x^4`}</M> again: its second derivative is <M>{r`12x^2`}</M>, which is positive on both sides. The curve bends upwards all the way, so there’s no inflection point, although <M>{r`f''(0) = 0`}</M>.</>,
        ]}
        right="A, B, C"
        check={<>All three examples have <M>{r`f'(0) = 0`}</M> and <M>{r`f''(0) = 0`}</M>: for <M>{r`x^4`}</M> these are <M>{r`4 \cdot 0`}</M> and <M>{r`12 \cdot 0`}</M>, for <M>{r`x^3`}</M> <M>{r`3 \cdot 0`}</M> and <M>{r`6 \cdot 0`}</M>. Same numbers, three different outcomes. So the two numbers can’t decide.</>}
      />
    ),
  },
  {
    id: "mx-b4", band: 2,
    statement: <>Where are the two inflection points of the bell curve <M>{r`e^{-x^2/2}`}</M>?</>,
    answer: r`-1,\ \ 1`, verify: "-1, 1",
    solution: (
      <Solve
        idea={<>An <strong>inflection point</strong> is where the curve changes from bending up to bending down, or the other way. There the second derivative changes its sign. So differentiate twice and find where the result is 0.</>}
        steps={[
          { do: <>First derivative: the inside <M>{r`-\tfrac{x^2}{2}`}</M> has the slope <M>{r`-x`}</M>.</>, math: r`f'(x) = -x\,e^{-x^2/2}` },
          { do: <>Second derivative, with the product rule.</>, math: r`f''(x) = -e^{-x^2/2} + (-x)(-x)e^{-x^2/2} = (x^2 - 1)\,e^{-x^2/2}` },
          { do: <>The exponential is never 0, so the bracket decides.</>, math: r`x^2 = 1 \quad\Rightarrow\quad x = -1 \text{ or } x = 1` },
          { do: <>Does the sign change? For <M>{r`x`}</M> between <M>{r`-1`}</M> and 1 the bracket is negative, outside it’s positive. Yes.</> },
        ]}
        check={<>This is the shape of the bell curve with standard deviation 1. So the inflection points lie exactly <strong>one standard deviation</strong> from the middle. You can read <M>{r`\sigma`}</M> off any bell curve that way: it’s where the curve is steepest.</>}
      />
    ),
  },
  {
    id: "mx-b5", band: 2,
    statement: <>How many critical points does <M>{r`|x^2 - 4x + 3|`}</M> have, and what is its value at the local maximum?</>,
    answer: r`3,\ \ 1`, verify: "3, 1",
    solution: (
      <Solve
        idea={<>The absolute value folds everything below the axis upwards. So first draw the parabola inside, and then fold. A <strong>critical point</strong> is a place with slope 0, <strong>or a corner</strong>, where there is no slope at all. Folding makes corners where the parabola crosses the axis.</>}
        steps={[
          { do: <>First forget the bars. Where does the parabola cross the axis?</>, math: r`x^2 - 4x + 3 = (x - 1)(x - 3) = 0 \quad\Rightarrow\quad x = 1, \ x = 3` },
          { do: <>Its lowest point is halfway, at 2.</>, math: r`4 - 8 + 3 = -1` },
          { do: <>Fold. At 1 and 3 there are corners now, at height 0. The bottom at 2 becomes a hilltop with the height 1.</>, math: r`\text{critical points: } 1, 2, 3 \quad\Rightarrow\quad 3` },
          { do: <>The local maximum is at 2.</>, math: r`|-1| = 1` },
        ]}
        check={<>Some values of <M>{r`|x^2 - 4x + 3|`}</M>: at 0 it’s 3, at 1 it’s 0, at 2 it’s 1, at 3 it’s 0, at 4 it’s 3. Down, up, down, up: a W. That has three turning points.</>}
      />
    ),
  },
  {
    id: "mx-b6", band: 2, many: true,
    statement: <><M>{r`f'(x) = (x - 1)^2(x - 2)(x - 3)^3`}</M>. Which are true?</>,
    options: opts(<>There&rsquo;s no extreme at 1.</>, <>There&rsquo;s a local maximum at 2.</>, <>There&rsquo;s a local minimum at 3.</>, <><M>f</M> is increasing on all real numbers.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>Nobody gives you <M>{r`f`}</M>, only its slope. That’s enough: where the slope is positive, <M>{r`f`}</M> rises. A factor with an <strong>even</strong> power doesn’t change its sign at its zero, a factor with an <strong>odd</strong> power does. So find the sign of <M>{r`f'`}</M> on each stretch.</>}
        steps={[
          { do: <>Far to the right, say at 4, all factors are positive. So <M>{r`f`}</M> rises beyond 3.</>, math: r`+` },
          { do: <>Going left past 3, the factor <M>{r`(x - 3)^3`}</M> has an odd power, so the sign turns. Between 2 and 3:</>, math: r`-` },
          { do: <>Past 2 the factor <M>{r`(x - 2)`}</M> turns it again. Between 1 and 2:</>, math: r`+` },
          { do: <>Past 1 the factor <M>{r`(x - 1)^2`}</M> has an even power. Nothing turns. Below 1:</>, math: r`+` },
        ]}
        choices={[
          <>The slope is positive on both sides of 1. <M>{r`f`}</M> only pauses there.</>,
          <>From plus to minus at 2: rising, then falling. A maximum.</>,
          <>From minus to plus at 3: falling, then rising. A minimum.</>,
          <>Between 2 and 3, <M>{r`(x - 1)^2`}</M> and <M>{r`x - 2`}</M> are positive, but <M>{r`(x - 3)^3`}</M> is negative. So <M>{r`f'`}</M> is negative there, and <M>{r`f`}</M> falls.</>,
        ]}
        right="A, B, C"
        check={<>Test one number in each stretch. At 0: <M>{r`1 \cdot (-2) \cdot (-27) = 54`}</M>, plus. At 1.5: <M>{r`0.25 \cdot (-0.5) \cdot (-3.375)`}</M>, plus. At 2.5: <M>{r`2.25 \cdot 0.5 \cdot (-0.125)`}</M>, minus. At 4: <M>{r`9 \cdot 2 \cdot 1 = 18`}</M>, plus.</>}
      />
    ),
  },
  {
    id: "mx-b7", band: 2,
    statement: <>How many real roots does <M>{r`3x^4 - 4x^3 - 12x^2 + 6`}</M> have? And <M>{r`3x^4 - 4x^3 - 12x^2 + 4`}</M>?</>,
    answer: r`2,\ \ 4`, verify: "2, 4",
    solution: (
      <Solve
        idea={<>You don’t have to find the roots. Find the hills and valleys, and look at whether each lies above or below 0. Every time the height changes its sign between two neighbouring turning points, there’s one root in between. The constant only lifts the whole graph.</>}
        steps={[
          { do: <>The slope.</>, math: r`12x^3 - 12x^2 - 24x = 12x(x^2 - x - 2) = 12x(x - 2)(x + 1)`, why: <>Turning points at <M>{r`-1`}</M>, 0 and 2.</> },
          { do: <>The heights without the constant.</>, math: r`-1: 3 + 4 - 12 = -5, \qquad 0: 0, \qquad 2: 48 - 32 - 48 = -32` },
          { do: <>With <M>{r`+6`}</M> the heights are 1, 6 and <M>{r`-26`}</M>. Far out on both sides the function goes to <M>{r`+\infty`}</M>. Read the signs from left to right: <M>{r`+, +, +, -, +`}</M>.</>, math: r`2 \text{ changes, so 2 roots}` },
          { do: <>With <M>{r`+4`}</M> they are <M>{r`-1`}</M>, 4 and <M>{r`-28`}</M>. The signs: <M>{r`+, -, +, -, +`}</M>.</>, math: r`4 \text{ changes, so 4 roots}` },
        ]}
        check={<>What decides is the left valley with the height <M>{r`-5`}</M>. A constant below 5 leaves it under water, and there are two extra roots. With exactly 5 it just touches the axis. 6 is above 5, and 4 is below.</>}
      />
    ),
  },
  {
    id: "mx-b8", band: 2, many: true,
    statement: <><M>f</M> is differentiable everywhere and has exactly one critical point, and it&rsquo;s a local minimum. Which must be true?</>,
    options: opts(<>It&rsquo;s the smallest value of <M>f</M> anywhere.</>, <><M>f</M> has no local maximum.</>, <><M>{r`f''(x) > 0`}</M> for every <M>x</M>.</>, <><M>f</M> goes to infinity on both sides.</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>Think of a walk along the graph. The only place where it’s flat is a valley. To get anywhere lower than the valley, you’d have to climb out of it and then come down again, and for that you’d have to turn on a hilltop. But a hilltop would be a second flat place.</>}
        choices={[
          <>To be lower somewhere else, <M>{r`f`}</M> would first have to rise and then fall. The turning point would be a second critical point.</>,
          <>A maximum would be a critical point too, and there’s only one.</>,
          <>Take <M>{r`-e^{-x^2/2}`}</M>, an upside-down bell. Its only critical point is the valley at 0. But beyond 1 and <M>{r`-1`}</M> it bends downwards.</>,
          <>A function can flatten out. <M>{r`-\tfrac{1}{1 + x^2}`}</M> has its only critical point at 0, a minimum. But far out it comes close to 0 and never gets above it.</>,
        ]}
        right="A, B"
        check={<>For the upside-down bell: at 0 it’s <M>{r`-1`}</M>, at 1 it’s <M>{r`-0.607`}</M>, at 3 it’s <M>{r`-0.011`}</M>. A single valley, rising on both sides, and flattening out below 0. A and B hold, C and D don’t. (With two variables A can fail as well: there you can walk round a hill.)</>}
      />
    ),
  },
  {
    id: "mx-c1", band: 3,
    statement: <>For which <M>c</M> is <M>{r`(2 - c)^2 + (3 - c)^2 + (7 - c)^2 + (12 - c)^2`}</M> smallest, and what is the smallest value?</>,
    hints: [<span key="1">You needn&rsquo;t multiply out. What is the slope as a function of <M>c</M>?</span>, <span key="2">It&rsquo;s 0 when the distances above and below cancel. Which average does that?</span>],
    answer: r`6,\ \ 62`, verify: "6, 62",
    technique: "the slope is a sum of distances, so the best c is the mean",
    solution: (
      <Solve
        idea={<>The unknown is <M>{r`c`}</M>, and the numbers 2, 3, 7 and 12 are fixed. Each bracket is a distance from <M>{r`c`}</M>. Differentiate with respect to <M>{r`c`}</M> and set the slope to 0. You’ll find that the best <M>{r`c`}</M> is something you know well.</>}
        steps={[
          { do: <>The slope of <M>{r`(2 - c)^2`}</M> in <M>{r`c`}</M> is <M>{r`-2(2 - c)`}</M>. The others look the same.</>, math: r`-2\big((2 - c) + (3 - c) + (7 - c) + (12 - c)\big) = 0` },
          { do: <>The big bracket must be 0.</>, math: r`24 - 4c = 0 \quad\Rightarrow\quad c = 6`, why: <>That’s the <strong>mean</strong> of the four numbers.</> },
          { do: <>So <M>{r`c = 6`}</M>, the mean. Put it in.</>, math: r`(-4)^2 + (-3)^2 + 1^2 + 6^2 = 16 + 9 + 1 + 36 = 62` },
        ]}
        check={<>The second derivative is <M>{r`2 \cdot 4 = 8`}</M>, positive, so it’s a minimum. The neighbours: with <M>{r`c = 5`}</M> you get <M>{r`9 + 4 + 4 + 49 = 66`}</M>, and with <M>{r`c = 7`}</M> it’s <M>{r`25 + 16 + 0 + 25 = 66`}</M>. Both are higher. This is why least squares always leads to means.</>}
      />
    ),
  },
  {
    id: "mx-c2", band: 3,
    statement: <>A cubic has a local maximum with value 4 at <M>{r`x = -1`}</M> and a local minimum with value 0 at <M>{r`x = 1`}</M>. What is its value at 2?</>,
    hints: [<span key="1">Four unknown coefficients and four conditions, or something much shorter.</span>, <span key="2">You know the two zeros of the slope. And what does a minimum with value 0 say about the root there?</span>],
    answer: r`4`, verify: "4",
    technique: "build the slope from its zeros, or the cubic from its double root",
    solution: (
      <Solve
        idea={<>You know both places with slope 0, so you know the slope up to a factor: <M>{r`f'(x) = k(x + 1)(x - 1)`}</M>. Go back from the slope to the function. Then the two heights fix the factor and the constant.</>}
        steps={[
          { do: <>The slope is 0 at <M>{r`-1`}</M> and at 1. So it’s a multiple of <M>{r`(x + 1)(x - 1)`}</M>.</>, math: r`f'(x) = k(x^2 - 1)` },
          { do: <>A function with this slope.</>, math: r`f(x) = k\left(\frac{x^3}{3} - x\right) + d` },
          { do: <>The bracket is <M>{r`\tfrac23`}</M> at <M>{r`-1`}</M> and <M>{r`-\tfrac23`}</M> at 1. The heights there are 4 and 0.</>, math: r`\begin{cases}\tfrac23k + d = 4 & \quad(1)\\ -\tfrac23k + d = 0 & \quad(2)\end{cases}` },
          { do: <>Add both: <M>{r`2d = 4`}</M>. Then subtract.</>, math: r`d = 2, \qquad k = 3` },
          { do: <>So <M>{r`f(x) = x^3 - 3x + 2`}</M>. Put in 2.</>, math: r`8 - 6 + 2 = 4` },
        ]}
        check={<><M>{r`f(-1) = -1 + 3 + 2 = 4`}</M> and <M>{r`f(1) = 1 - 3 + 2 = 0`}</M>, as given. And <M>{r`f(2) = 4`}</M> is the height of the hilltop again. That’s true for every cubic: it gets back to its hilltop’s height one more step beyond the valley, as far as the inflection point is before it.</>}
      />
    ),
  },
  {
    id: "mx-c3", band: 3,
    statement: <>For which whole number <M>{r`n \ge 1`}</M> is <M>{r`\sqrt[n]{n}`}</M> largest, and what is it, to four decimal places?</>,
    hints: [<span key="1">You can&rsquo;t differentiate a sequence. Which function passes through its values?</span>, <span key="2">Take the log of <M>{r`x^{1/x}`}</M>. You&rsquo;ve met it in this set.</span>],
    answer: r`3,\ \ 1.4422`, verify: "3, 1.4422",
    technique: "take the log, find the peak, then compare the two whole neighbours",
    solution: (
      <Solve
        idea={<>You can’t differentiate with respect to a whole number. So replace <M>{r`n`}</M> by a real <M>{r`x`}</M>, find the peak of that function, and then compare the whole numbers on both sides. The logarithm helps: <M>{r`\ln x^{1/x} = \tfrac{\ln x}{x}`}</M>, and where the logarithm is largest, the function is too.</>}
        steps={[
          { do: <>The slope of <M>{r`\tfrac{\ln x}{x}`}</M>.</>, math: r`\frac{1 - \ln x}{x^2} = 0 \quad\Rightarrow\quad x = e \approx 2.718`, why: <>It rises before <M>{r`e`}</M> and falls after it.</> },
          { do: <>So the best whole number is one of the neighbours, 2 or 3.</>, math: r`\sqrt 2 \approx 1.4142, \qquad \sqrt[3]{3} \approx 1.4422` },
          { do: <>Compare <M>{r`\sqrt2 \approx 1.4142`}</M> and <M>{r`\sqrt[3]3 \approx 1.4422`}</M>. The larger one is</>, math: r`n = 3` },
        ]}
        check={<>Compare without a calculator: raise both to the power 6. <M>{r`\left(\sqrt2\right)^6 = 2^3 = 8`}</M> and <M>{r`\left(\sqrt[3]3\right)^6 = 3^2 = 9`}</M>. So 3 wins. And <M>{r`\sqrt[4]{4} = \sqrt 2`}</M>, the same as for 2.</>}
      />
    ),
  },
  {
    id: "mx-c4", band: 3,
    statement: <>For which <M>{r`k > 0`}</M> does <M>{r`e^x = kx`}</M> have exactly one real solution (four decimal places)? How many solutions are there for <M>{r`k = 3`}</M>?</>,
    hints: [<span key="1">Get <M>k</M> alone on one side.</span>, <span key="2">Where is <M>{r`\tfrac{e^x}{x}`}</M> smallest for <M>{r`x > 0`}</M>?</span>],
    answer: r`2.7183,\ \ 2`, verify: "2.7183, 2",
    technique: "isolate the parameter and look at the range of the other side",
    solution: (
      <Solve
        idea={<>Bring the unknown <M>{r`k`}</M> to one side: <M>{r`k = \tfrac{e^x}{x}`}</M>. Now the question is: how often does the function <M>{r`\tfrac{e^x}{x}`}</M> take the height <M>{r`k`}</M>? For that you only need its shape. (For <M>{r`x < 0`}</M> the function is negative, and <M>{r`k`}</M> is positive, so only <M>{r`x > 0`}</M> matters.)</>}
        steps={[
          { do: <>The slope of <M>{r`\tfrac{e^x}{x}`}</M> by the quotient rule.</>, math: r`\frac{e^x \cdot x - e^x}{x^2} = \frac{e^x(x - 1)}{x^2}` },
          { do: <>It’s 0 at <M>{r`x = 1`}</M>. Before that the function falls, after it it rises. The lowest height is</>, math: r`\frac{e^1}{1} = e \approx 2.7183` },
          { do: <>A horizontal line at exactly this height touches the curve once.</>, math: r`k = e \approx 2.7183: \quad 1 \text{ solution}` },
          { do: <><M>{r`3`}</M> is above <M>{r`e`}</M>, so the line cuts both arms of the curve.</>, math: r`k = 3: \quad 2 \text{ solutions}` },
        ]}
        check={<>For <M>{r`k = 3`}</M> look at <M>{r`e^x - 3x`}</M>: at 0 it’s 1, at 1 it’s <M>{r`-0.28`}</M>, at 2 it’s 1.39. Two changes of sign, so two solutions. In a picture: <M>{r`y = ex`}</M> is the tangent to <M>{r`e^x`}</M> at 1. A steeper line through the origin cuts the curve twice, a flatter one misses it.</>}
      />
    ),
  },
];
