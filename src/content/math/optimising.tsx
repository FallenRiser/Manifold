import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/optimising-on-an-interval. Recomputed in scripts/alg_cases/interval.py.
const r = String.raw;

export const OPTIMISING_PROBLEMS: Problem[] = [
  {
    id: "op-a1", band: 1,
    statement: <>Find the smallest and the largest value of <M>{r`x^2 - 6x + 5`}</M> on 0 to 4, ends included.</>,
    answer: r`-4,\ \ 5`, verify: "-4, 5",
    solution: (
      <Solve
        idea={<>On an interval with its ends, the largest and the smallest value can only be in two kinds of places: where the slope is 0, or <strong>at an end</strong>. So make a list of all candidates, work out the height of each, and compare. No second derivative needed.</>}
        steps={[
          { do: <>The slope.</>, math: r`2x - 6 = 0 \quad\Rightarrow\quad x = 3`, why: <>It’s inside 0 to 4, so it’s a candidate.</> },
          { do: <>The heights of all three candidates.</>, math: r`f(3) = 9 - 18 + 5 = -4, \qquad f(0) = 5, \qquad f(4) = 16 - 24 + 5 = -3` },
          { do: <>Pick the smallest and the largest.</>, math: r`-4 \quad \text{and} \quad 5` },
        ]}
        check={<>Complete the square: <M>{r`(x - 3)^2 - 4`}</M>. The bottom is at 3, and the value grows with the distance from 3. The end 0 is 3 away and the end 4 only 1 away. So 0 wins, with <M>{r`9 - 4 = 5`}</M>.</>}
      />
    ),
  },
  {
    id: "op-a2", band: 1,
    statement: <>Find the largest and the smallest value of <M>{r`x^3 - 12x`}</M> on −3 to 5, ends included.</>,
    answer: r`65,\ \ -16`, verify: "65, -16",
    solution: (
      <Solve
        idea={<>The same recipe: slope 0 inside, plus both ends. Work out all heights, and only then decide. Don’t trust a local maximum before you’ve looked at the ends.</>}
        steps={[
          { do: <>First find the places inside where the slope is 0.</>, math: r`3x^2 - 12 = 0 \quad\Rightarrow\quad x^2 = 4 \quad\Rightarrow\quad x = -2 \text{ or } x = 2` },
          { do: <>Now compare the heights at these places and at both ends.</>, math: r`\begin{gathered}f(-3) = -27 + 36 = 9\\ f(-2) = -8 + 24 = 16\\ f(2) = 8 - 24 = -16\\ f(5) = 125 - 60 = 65\end{gathered}` },
          { do: <>The largest and the smallest.</>, math: r`65 \quad \text{and} \quad -16` },
        ]}
        check={<>The hilltop at <M>{r`-2`}</M> has the height 16, and the end at 5 is four times as high. Far to the right a cubic runs away, so there the end wins. If you had only solved “slope = 0”, you’d have answered 16.</>}
      />
    ),
  },
  {
    id: "op-a3", band: 1, many: true,
    statement: <>Which functions are convex on all real numbers?</>,
    options: opts(<M>{r`e^{-x}`}</M>, <M>{r`x^4`}</M>, <M>{r`|x|`}</M>, <M>{r`x^3`}</M>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<><strong>Convex</strong> means bowl-shaped: the straight line between any two points of the graph never runs below the graph. If there’s a second derivative, the test is that it’s <strong>never negative</strong>. It may be 0 at some points. And a function with a corner can be convex as well, so then use the line test.</>}
        choices={[
          <>Differentiate twice, and you get <M>{r`e^{-x}`}</M> again. That’s positive everywhere, so the function is convex.</>,
          <>The second derivative is <M>{r`12x^2`}</M>, never negative. It’s 0 at 0, and that’s allowed.</>,
          <>A V shape. There’s a corner at 0, but every line between two of its points stays on or above it.</>,
          <>The second derivative is <M>{r`6x`}</M>, which is negative for <M>{r`x < 0`}</M>. On the left it bends down.</>,
        ]}
        right="A, B, C"
        check={<>Test D with a line: from <M>{r`x = -2`}</M> (height <M>{r`-8`}</M>) to <M>{r`x = 0`}</M> (height 0). Halfway the line is at <M>{r`-4`}</M>, but the curve is at <M>{r`-1`}</M>, above the line. So it isn’t convex. For C: from <M>{r`-1`}</M> to 1 the line runs at height 1, and the V is below it.</>}
      />
    ),
  },
  {
    id: "op-a4", band: 1,
    statement: <>You have 100 metres of fence for a rectangular field along a straight river. The river side needs no fence. What is the largest area you can enclose, in square metres?</>,
    answer: r`1250`, verify: "1250",
    solution: (
      <Solve
        idea={<>Two unknown sides, but the fence links them, so there’s really just one. Write the area as a function of one side, and find where its slope is 0. Careful with the river: only <strong>three</strong> sides need a fence.</>}
        steps={[
          { do: <>Let <M>{r`x`}</M> be the length of the two sides that run away from the river. What’s left of the fence is the third side.</>, math: r`100 - 2x` },
          { do: <>The area is the one side times the other.</>, math: r`A = x(100 - 2x) = 100x - 2x^2` },
          { do: <>At the largest area, the slope is 0.</>, math: r`100 - 4x = 0 \quad\Rightarrow\quad x = 25` },
          { do: <>The third side and the area.</>, math: r`100 - 50 = 50, \qquad 25 \cdot 50 = 1250` },
        ]}
        check={<>Mirror the field in the river. You get a full rectangle with 200 metres of fence, and the largest rectangle with a given fence is a square: 50 by 50, so 2500. Your field is half of it, 1250. The square field with three sides of 33.3 metres has only about 1109 and would be worse.</>}
      />
    ),
  },
  {
    id: "op-a5", band: 1, many: true,
    statement: <>Which functions have a largest value on 0 to 1, with both ends left out?</>,
    options: opts(<M>{r`x`}</M>, <M>{r`x(1 - x)`}</M>, <>the constant 5</>, <M>{r`\tfrac1x`}</M>),
    verify: "B, C",
    solution: (
      <Solve
        idea={<>A <strong>largest value</strong> must really be reached at some point. If the ends are left out, the function may come closer and closer to a height without ever getting there. Then there’s no largest value. A continuous function has one for sure only if the ends are included.</>}
        choices={[
          <>It comes as close to 1 as you like: 0.9, 0.99, 0.999. But 1 itself is left out. For every value there’s a larger one.</>,
          <>The parabola has its highest point at <M>{r`\tfrac12`}</M>, with the height <M>{r`\tfrac12 \cdot \tfrac12 = \tfrac14`}</M>. That’s inside the interval, so the largest value is reached.</>,
          <>The value is 5 everywhere, so it’s reached at every point.</>,
          <>Close to 0 it grows without limit: at 0.001 it’s already 1000.</>,
        ]}
        right="B, C"
        check={<>For B, write <M>{r`x(1 - x) = \tfrac14 - (x - \tfrac12)^2`}</M>. Nothing is above <M>{r`\tfrac14`}</M>, and <M>{r`\tfrac12`}</M> reaches it. With the ends included, A would have a largest value, 1, and D still wouldn’t, since it isn’t defined at 0.</>}
      />
    ),
  },
  {
    id: "op-b1", band: 2,
    statement: <>Which point of the curve <M>{r`y = \sqrt x`}</M> is closest to <M>{r`(4, 0)`}</M>? Give its <M>x</M>, and the distance to four decimal places.</>,
    answer: r`3.5,\ \ 1.9365`, verify: "3.5, 1.9365",
    solution: (
      <Solve
        idea={<>The distance has a square root in it, and that makes the derivative ugly. But where the distance is smallest, the <strong>squared</strong> distance is smallest too. So minimise the square, and take the root only at the end.</>}
        steps={[
          { do: <>A point on the curve is <M>{r`(x, \sqrt x)`}</M>. Its squared distance to <M>{r`(4, 0)`}</M>:</>, math: r`(x - 4)^2 + (\sqrt x)^2 = x^2 - 8x + 16 + x = x^2 - 7x + 16` },
          { do: <>The slope of the squared distance is <M>{r`2x - 7`}</M>. Set it to 0.</>, math: r`2x - 7 = 0 \quad\Rightarrow\quad x = 3.5` },
          { do: <>The squared distance there.</>, math: r`(3.5 - 4)^2 + 3.5 = 0.25 + 3.5 = 3.75` },
          { do: <>That was the squared distance. So take the root.</>, math: r`\sqrt{3.75} \approx 1.9365` },
        ]}
        check={<>The point straight above <M>{r`(4, 0)`}</M> is <M>{r`(4, 2)`}</M>, and it’s 2 away: a little further. And the shortest way must hit the curve at a right angle. The slope of the curve at 3.5 is <M>{r`\tfrac{1}{2\sqrt{3.5}} = 0.267`}</M>, and the slope of the way is <M>{r`\tfrac{1.871}{-0.5} = -3.742`}</M>. Their product is <M>{r`-1.00`}</M>.</>}
      />
    ),
  },
  {
    id: "op-b2", band: 2,
    statement: <>A closed can must hold <M>{r`16\pi`}</M> cubic centimetres. Which radius and which height need the least metal?</>,
    answer: r`2,\ \ 4`, verify: "2, 4",
    solution: (
      <Solve
        idea={<>The volume is fixed, so radius and height are linked. Use the volume to get rid of the height. Then the surface is a function of the radius alone, and you can set its slope to 0. “Closed” means that there’s a lid <strong>and</strong> a bottom.</>}
        steps={[
          { do: <>From the volume <M>{r`\pi r^2h = 16\pi`}</M>:</>, math: r`h = \frac{16}{r^2}` },
          { do: <>The surface: two circles and the side.</>, math: r`2\pi r^2 + 2\pi rh = 2\pi\left(r^2 + \frac{16}{r}\right)` },
          { do: <>Set the slope of the bracket to 0.</>, math: r`2r - \frac{16}{r^2} = 0 \quad\Rightarrow\quad 2r^3 = 16 \quad\Rightarrow\quad r^3 = 8` },
          { do: <><M>{r`r^3 = 8`}</M>, and the height follows from the volume.</>, math: r`r = 2, \qquad h = \frac{16}{4} = 4` },
        ]}
        check={<>The height equals the diameter, <M>{r`2r = 4`}</M>. That’s always so for the best can: it’s as high as it’s wide. Compare the bracket with neighbours: at 2 it’s <M>{r`4 + 8 = 12`}</M>, at 1.5 it’s <M>{r`2.25 + 10.67 = 12.92`}</M>, and at 2.5 it’s <M>{r`6.25 + 6.4 = 12.65`}</M>.</>}
      />
    ),
  },
  {
    id: "op-b3", band: 2,
    statement: <>A rectangle has its base on the <M>x</M> axis and its two upper corners on the parabola <M>{r`y = 12 - x^2`}</M>. How large can its area be?</>,
    answer: r`32`, verify: "32",
    solution: (
      <Solve
        idea={<>The parabola is symmetric, so the best rectangle is too. If its upper right corner is at <M>{r`x`}</M>, the base runs from <M>{r`-x`}</M> to <M>{r`x`}</M> and is <M>{r`2x`}</M> wide. The height is the height of the parabola there. Then it’s a function of one variable.</>}
        steps={[
          { do: <>The base is <M>{r`2x`}</M> wide, and the height is that of the parabola.</>, math: r`A = 2x(12 - x^2) = 24x - 2x^3` },
          { do: <>Take the slope, and set it to 0.</>, math: r`24 - 6x^2 = 0 \quad\Rightarrow\quad x^2 = 4 \quad\Rightarrow\quad x = 2` },
          { do: <>Put <M>{r`x = 2`}</M> into the width and into the height.</>, math: r`2 \cdot 2 = 4, \qquad 12 - 4 = 8` },
          { do: <>Multiply the two.</>, math: r`4 \cdot 8 = 32` },
        ]}
        check={<>The <M>{r`x`}</M> can run from 0 to <M>{r`\sqrt{12} \approx 3.46`}</M>, and at both ends the area is 0: no width, or no height. In between, at 1 it’s <M>{r`2 \cdot 11 = 22`}</M> and at 3 it’s <M>{r`6 \cdot 3 = 18`}</M>. Both are below 32.</>}
      />
    ),
  },
  {
    id: "op-b4", band: 2,
    statement: <><M>f</M> is convex and differentiable, with <M>{r`f(0) = 4`}</M>, <M>{r`f(10) = 2`}</M> and <M>{r`f'(0) = -1`}</M>. What is the largest value that <M>{r`f(5)`}</M> can have?
      Below which value can it certainly not fall?</>,
    answer: r`3,\ \ -1`, verify: "3, -1",
    solution: (
      <Solve
        idea={<>Convexity gives two limits without any formula. The graph lies <strong>below</strong> the straight line between two of its points. And it lies <strong>above</strong> each of its tangents. So use the points you know, and the tangent at 0.</>}
        steps={[
          { do: <>The line between <M>{r`(0, 4)`}</M> and <M>{r`(10, 2)`}</M>, halfway at 5:</>, math: r`\frac{4 + 2}{2} = 3`, why: <>So <M>{r`f(5) \le 3`}</M>.</> },
          { do: <>The tangent at 0 starts at height 4 and has the slope <M>{r`-1`}</M>. At 5:</>, math: r`4 - 1 \cdot 5 = -1`, why: <>So <M>{r`f(5) \ge -1`}</M>.</> },
        ]}
        check={<>Both make sense in a picture: a bowl hangs under the line between its two rims, and it can’t dip below the line that touches it. The straight line <M>{r`4 - 0.2x`}</M> gives exactly 3 at 5, but it has the slope <M>{r`-0.2`}</M> at 0. So a real <M>{r`f`}</M> with slope <M>{r`-1`}</M> stays a bit below 3, and still 3 is the limit you can come close to.</>}
      />
    ),
  },
  {
    id: "op-b5", band: 2, many: true,
    statement: <><M>f</M> is convex and continuous on 0 to 10, ends included. Which are always true?</>,
    options: opts(<>The largest value is at 0 or at 10.</>, <>The smallest value is at 0 or at 10.</>, <>If <M>{r`f(2) = f(8) = 1`}</M>, then <M>{r`f(5) \le 1`}</M>.</>, <>If <M>{r`f(2) = f(8) = 1`}</M>, then <M>{r`f(10) \ge 1`}</M>.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>Between two points a convex graph lies on or below the straight line that joins them. Beyond the two points it lies on or <strong>above</strong> that line. Put the points 2 and 8 with equal heights into this picture, and you can read off the rest.</>}
        choices={[
          <>Every point inside lies on or below the line between the two ends. And that line is never higher than its higher end.</>,
          <>The bottom of a bowl is usually inside: <M>{r`(x - 5)^2`}</M> is smallest at 5.</>,
          <>5 lies between 2 and 8. The line there runs at height 1, and the graph is on or below it.</>,
          <>Suppose <M>{r`f(10)`}</M> were below 1. Then the line from 2 to 10 would run below 1 at 8, and <M>{r`f(8) = 1`}</M> would lie above it. A convex graph can’t do that.</>,
        ]}
        right="A, C, D"
        check={<>Try it with a real bowl through both points: <M>{r`\tfrac19(x - 5)^2`}</M> is 1 at 2 and at 8. At 5 it’s 0, below 1, and at 10 it’s <M>{r`\tfrac{25}{9} \approx 2.8`}</M>, above 1.</>}
      />
    ),
  },
  {
    id: "op-b6", band: 2,
    statement: <>Newton&rsquo;s step for solving <M>{r`g(x) = 0`}</M> is <M>{r`x \leftarrow x - \tfrac{g(x)}{g'(x)}`}</M>. Use it on <M>{r`x^2 - 7`}</M>, starting at 3. What do you have after one step and after
      two? Give four decimal places.</>,
    answer: r`2.6667,\ \ 2.6458`, verify: "2.6667, 2.6458",
    solution: (
      <Solve
        idea={<><strong>Newton’s step</strong> replaces the curve by its tangent and goes to where the tangent is 0. For <M>{r`g(x) = x^2 - 7`}</M> the zero is <M>{r`\sqrt 7`}</M>, so this is a way to calculate a square root. Put the formula in, simplify it once, and then use it twice.</>}
        steps={[
          { do: <><M>{r`g(x) = x^2 - 7`}</M> and <M>{r`g'(x) = 2x`}</M>.</>, math: r`x - \frac{x^2 - 7}{2x} = \frac{2x^2 - x^2 + 7}{2x} = \frac12\left(x + \frac7x\right)`, why: <>In words: take the average of <M>{r`x`}</M> and <M>{r`\tfrac7x`}</M>.</> },
          { do: <>The first step starts at 3.</>, math: r`\frac12\left(3 + \frac73\right) = \frac12 \cdot 5.33333 \approx 2.6667` },
          { do: <>Second step, from <M>{r`\tfrac83`}</M>.</>, math: r`\frac12\left(\frac83 + \frac{21}{8}\right) = \frac12(2.666667 + 2.625) \approx 2.6458` },
        ]}
        check={<>Square it: <M>{r`2.6458^2 = 7.0003`}</M>. After two steps you already have four correct digits, since <M>{r`\sqrt 7 = 2.64575`}</M>. The average works because if <M>{r`x`}</M> is too large, <M>{r`\tfrac7x`}</M> is too small, and the truth lies in between.</>}
      />
    ),
  },
  {
    id: "op-b7", band: 2,
    statement: <>At a price of <M>p</M> you sell <M>{r`200 - 4p`}</M> pieces, and each costs you 10. Which price gives the largest profit, and how large is it?</>,
    answer: r`30,\ \ 1600`, verify: "30, 1600",
    solution: (
      <Solve
        idea={<>Profit is “gain per piece times number of pieces”. A higher price earns more per piece, but sells fewer. Written as a function of the price it’s a parabola that opens downwards. Its top is exactly halfway between its two zeros.</>}
        steps={[
          { do: <>The gain per piece is <M>{r`p - 10`}</M>, and you sell <M>{r`200 - 4p`}</M>.</>, math: r`(p - 10)(200 - 4p)` },
          { do: <>The profit is a parabola in <M>{r`p`}</M>. Find where it’s 0:</>, math: r`p = 10 \text{ (no gain)}, \qquad p = 50 \text{ (no buyers)}` },
          { do: <>A parabola has its highest point halfway between its zeros.</>, math: r`\frac{10 + 50}{2} = 30` },
          { do: <>Put the price 30 into the profit.</>, math: r`(30 - 10)(200 - 120) = 20 \cdot 80 = 1600` },
        ]}
        check={<>With calculus: <M>{r`(p - 10)(200 - 4p) = -4p^2 + 240p - 2000`}</M>, with the slope <M>{r`-8p + 240`}</M>. That’s 0 at <M>{r`p = 30`}</M>. The neighbours: at 29 it’s <M>{r`19 \cdot 84 = 1596`}</M>, and at 31 it’s <M>{r`21 \cdot 76 = 1596`}</M>.</>}
      />
    ),
  },
  {
    id: "op-b8", band: 2, many: true,
    statement: <>Gradient descent on <M>{r`f(x) = x^2`}</M> starts at 1 and uses the step <M>{r`x \leftarrow x - \eta f'(x)`}</M>. For which <M>{r`\eta`}</M> does it approach the minimum?</>,
    options: opts(<>0.1</>, <>0.5</>, <>0.9</>, <>1</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>Put the slope <M>{r`2x`}</M> into the step: <M>{r`x - \eta \cdot 2x = (1 - 2\eta)x`}</M>. So every step multiplies <M>{r`x`}</M> by the same number, <M>{r`1 - 2\eta`}</M>. If you multiply again and again by a number that’s smaller than 1 <strong>in size</strong>, you go to 0. If its size is 1 or more, you don’t.</>}
        choices={[
          <>The factor is <M>{r`1 - 0.2 = 0.8`}</M>. It creeps in: 1, 0.8, 0.64, 0.512.</>,
          <>The factor is <M>{r`1 - 1 = 0`}</M>. It lands on the minimum in a single step.</>,
          <>The factor is <M>{r`1 - 1.8 = -0.8`}</M>. It jumps from side to side, but the jumps shrink: 1, <M>{r`-0.8`}</M>, 0.64, <M>{r`-0.512`}</M>.</>,
          <>The factor is <M>{r`1 - 2 = -1`}</M>. It jumps between 1 and <M>{r`-1`}</M> for ever.</>,
        ]}
        right="A, B, C"
        check={<>The limit is where the factor reaches <M>{r`-1`}</M>: <M>{r`1 - 2\eta = -1`}</M> gives <M>{r`\eta = 1`}</M>. In general it’s <M>{r`\eta < \tfrac{2}{f''}`}</M>, and here <M>{r`f'' = 2`}</M>. Above it the jumps grow: with 1.1 the factor is <M>{r`-1.2`}</M>.</>}
      />
    ),
  },
  {
    id: "op-c1", band: 3,
    statement: <>Find the smallest value of <M>{r`x^2 + y^2`}</M> for all <M>x</M> and <M>y</M> with <M>{r`x + 2y = 5`}</M>.</>,
    hints: [<span key="1">What does <M>{r`x^2 + y^2`}</M> measure in a picture?</span>, <span key="2">It&rsquo;s the squared distance from the origin to a line.</span>],
    answer: r`5`, verify: "5",
    technique: "read it as the distance from a point to a line",
    solution: (
      <Solve
        idea={<><M>{r`x^2 + y^2`}</M> is the squared distance from the origin to the point <M>{r`(x, y)`}</M>. And <M>{r`x + 2y = 5`}</M> is a line. So the question is: how far is the line from the origin? The shortest way to a line hits it at a right angle, so it runs along the normal, <M>{r`(1, 2)`}</M>.</>}
        steps={[
          { do: <>The nearest point is a multiple of the normal.</>, math: r`(x, y) = t(1, 2) = (t, 2t)` },
          { do: <>The point has to lie on the line. So put <M>{r`(t, 2t)`}</M> into its equation.</>, math: r`t + 2 \cdot 2t = 5t = 5 \quad\Rightarrow\quad t = 1` },
          { do: <>So the point is <M>{r`(1, 2)`}</M>. Square both entries, and add.</>, math: r`1^2 + 2^2 = 5` },
        ]}
        check={<>With one variable: <M>{r`x = 5 - 2y`}</M>, so minimise <M>{r`(5 - 2y)^2 + y^2 = 25 - 20y + 5y^2`}</M>. The slope is <M>{r`-20 + 10y`}</M>, which is 0 at <M>{r`y = 2`}</M>, with the value <M>{r`25 - 40 + 20 = 5`}</M>.</>}
      />
    ),
  },
  {
    id: "op-c2", band: 3,
    statement: <>Where on 0 to 10 is <M>{r`x^3(10 - x)^2`}</M> largest, and what is the largest value?</>,
    hints: [<span key="1">Don&rsquo;t multiply out. Take the log first: the peak stays where it is.</span>, <span key="2"><M>{r`\tfrac3x = \tfrac{2}{10 - x}`}</M></span>],
    answer: r`6,\ \ 3456`, verify: "6, 3456",
    technique: "maximise the log of a product",
    solution: (
      <Solve
        idea={<>A product of powers is easier after taking the logarithm: products become sums, and exponents become factors. The logarithm only rises, so the function and its logarithm are largest at the same place.</>}
        steps={[
          { do: <>The logarithm has its maximum at the same place and turns the product into a sum.</>, math: r`3\ln x + 2\ln(10 - x)` },
          { do: <>Differentiate and set it to 0. The inside slope of <M>{r`10 - x`}</M> is <M>{r`-1`}</M>.</>, math: r`\frac3x - \frac{2}{10 - x} = 0` },
          { do: <>Multiply crosswise.</>, math: r`3(10 - x) = 2x \quad\Rightarrow\quad 30 = 5x \quad\Rightarrow\quad x = 6` },
          { do: <>Put 6 into the original function.</>, math: r`6^3 \cdot 4^2 = 216 \cdot 16 = 3456` },
        ]}
        check={<>At the ends, 0 and 10, the value is 0, so the top is inside. The neighbours: <M>{r`5^3 \cdot 5^2 = 3125`}</M> and <M>{r`7^3 \cdot 3^2 = 3087`}</M>. The 10 is shared out in the ratio of the exponents, 3 to 2: 6 and 4. In the same way <M>{r`p^k(1 - p)^{n - k}`}</M> is largest at <M>{r`p = \tfrac kn`}</M>.</>}
      />
    ),
  },
  {
    id: "op-c3", band: 3,
    statement: <>Two villages lie on the same side of a straight river, 3 km and 5 km from it. Along the river they&rsquo;re 6 km apart. A pipe runs from the first village to a point on the river and on to the
      second. How long must it be at least?</>,
    hints: [<span key="1">With one variable you get a sum of two square roots. There&rsquo;s a way without calculus.</span>, <span key="2">Mirror one village in the river. How do the lengths change?</span>],
    answer: r`10`, verify: "10",
    technique: "reflect one point, and the shortest way is a straight line",
    solution: (
      <Solve
        idea={<>The pipe makes a bend at the river, and two square roots with an unknown bending point are unpleasant. The trick is to <strong>mirror</strong> one village in the river. The way from the mirror image to any point of the river is just as long as from the real village. And from the image to the other village, the shortest way is a straight line.</>}
        steps={[
          { do: <>Mirror the first village: it’s now 3 km on the other side. Together with the 5 km on this side, the distance across is</>, math: r`3 + 5 = 8` },
          { do: <>Along the river it’s 6 km. The straight line is the long side of a right triangle.</>, math: r`\sqrt{6^2 + 8^2} = \sqrt{36 + 64} = 10` },
        ]}
        check={<>Where does it cross the river? After <M>{r`\tfrac38`}</M> of the way, so 2.25 km along. The two pieces are <M>{r`\sqrt{3^2 + 2.25^2} = 3.75`}</M> and <M>{r`\sqrt{5^2 + 3.75^2} = 6.25`}</M>. Together 10. If you cross in the middle, at 3 km, it’s <M>{r`\sqrt{18} + \sqrt{34} = 4.24 + 5.83 = 10.07`}</M>, a bit longer.</>}
      />
    ),
  },
  {
    id: "op-c4", band: 3,
    statement: <>For which <M>x</M> is the larger of the two numbers <M>{r`2x + 1`}</M> and <M>{r`7 - x`}</M> as small as possible, and how small is it?</>,
    hints: [<span key="1">Sketch both lines, and trace the upper one of the two.</span>, <span key="2">One rises and the other falls. Where is the lowest point of that path?</span>],
    answer: r`2,\ \ 5`, verify: "2, 5",
    technique: "the best worst case is where the two are equal",
    solution: (
      <Solve
        idea={<>The larger of two functions: draw both lines and always follow the upper one. <M>{r`7 - x`}</M> falls and <M>{r`2x + 1`}</M> rises. So the upper path first falls, and then rises. Its lowest point is where the lines cross. There’s a <strong>corner</strong> there, and no slope 0.</>}
        steps={[
          { do: <>One rises and the other falls. So the best place is where they cross.</>, math: r`2x + 1 = 7 - x \quad\Rightarrow\quad 3x = 6 \quad\Rightarrow\quad x = 2` },
          { do: <>The height there, from either line.</>, math: r`2 \cdot 2 + 1 = 5` },
        ]}
        check={<>One step to the left, at 1: the two are 3 and 6, so the larger is 6. One step to the right, at 3: 7 and 4, so 7. Both are above 5. If you’d set a derivative to 0, you’d have found nothing, because the slopes are only <M>{r`-1`}</M> and 2.</>}
      />
    ),
  },
];
