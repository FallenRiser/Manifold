import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/integrals. Recomputed in scripts/alg_cases/area.py, by sympy and by strips.
const r = String.raw;

export const INTEGRAL_PROBLEMS: Problem[] = [
  {
    id: "in-a1", band: 1,
    statement: <>Find <M>{r`\int_1^3 \left(2x + \tfrac1x\right)dx`}</M> to four decimal places.</>,
    answer: r`9.0986`, verify: "9.0986",
    solution: (
      <Solve
        idea={<>An integral is the area under a curve, and you find it by going <strong>backwards</strong> from a slope to a function. For each part ask: which function has this as its slope? Then put in the upper end, put in the lower end, and subtract.</>}
        steps={[
          { do: <>Which function has the slope <M>{r`2x`}</M>? That’s <M>{r`x^2`}</M>. And which has the slope <M>{r`\tfrac1x`}</M>? That’s <M>{r`\ln x`}</M>.</>, math: r`F(x) = x^2 + \ln x` },
          { do: <>Put in the upper end, 3.</>, math: r`F(3) = 9 + \ln 3` },
          { do: <>Put in the lower end, 1. Remember that <M>{r`\ln 1 = 0`}</M>.</>, math: r`F(1) = 1 + 0 = 1` },
          { do: <>The integral is the upper value minus the lower one.</>, math: r`9 + 1.0986 - 1 = 9.0986` },
        ]}
        check={<>The curve starts at height <M>{r`2 + 1 = 3`}</M> and ends at <M>{r`6 + \tfrac13 \approx 6.3`}</M>. Over a width of 2, the area must lie between 6 and 12.7. An average height of <M>{r`9.1 : 2 = 4.55`}</M> fits.</>}
      />
    ),
  },
  {
    id: "in-a2", band: 1,
    statement: <>Find <M>{r`\int_0^\infty 5e^{-5x}dx`}</M>, and the part of it from <M>{r`x = \tfrac15`}</M> on, to four decimal places.</>,
    answer: r`1,\ \ 0.3679`, verify: "1, 0.3679",
    solution: (
      <Solve
        idea={<>When you go backwards from <M>{r`e^{-5x}`}</M>, the chain rule bites: the slope of <M>{r`e^{-5x}`}</M> is <M>{r`-5e^{-5x}`}</M>. So the function with the slope <M>{r`5e^{-5x}`}</M> is <M>{r`-e^{-5x}`}</M>. And “up to infinity” means: see where the function goes when <M>{r`x`}</M> gets huge. Here <M>{r`e^{-5x}`}</M> goes to 0.</>}
        steps={[
          { do: <>The function to put the ends into.</>, math: r`F(x) = -e^{-5x}` },
          { do: <>From 0 to infinity. At infinity it’s 0, and at 0 it’s <M>{r`-e^0 = -1`}</M>.</>, math: r`0 - (-1) = 1` },
          { do: <>From <M>{r`\tfrac15`}</M> to infinity. At <M>{r`\tfrac15`}</M> the exponent is <M>{r`-1`}</M>.</>, math: r`0 - (-e^{-1}) = e^{-1} \approx 0.3679` },
        ]}
        check={<>The two pieces must add up to 1. From 0 to <M>{r`\tfrac15`}</M> it’s <M>{r`-e^{-1} + 1 = 0.6321`}</M>, and <M>{r`0.6321 + 0.3679 = 1`}</M>. This is the exponential distribution with rate 5: the chance of waiting longer than the average is always 37%.</>}
      />
    ),
  },
  {
    id: "in-a3", band: 1,
    statement: <>What is the area enclosed by <M>{r`y = x^2`}</M> and the line <M>{r`y = 4`}</M>?</>,
    answer: r`\tfrac{32}3`, verify: "32/3",
    solution: (
      <Solve
        idea={<>The area <strong>between</strong> two curves is the integral of “upper minus lower”. First find where they meet: that’s where the region starts and ends. Then integrate the gap. If the region is symmetric, work out one half and double it.</>}
        steps={[
          { do: <>The area begins and ends where the two curves meet.</>, math: r`x^2 = 4 \quad\Rightarrow\quad x = -2 \text{ and } x = 2` },
          { do: <>In between, the line is on top. At 0 it’s 4 against 0. So the gap is</>, math: r`4 - x^2` },
          { do: <>It’s the same left and right of 0, so double the right half.</>, math: r`2\int_0^2 (4 - x^2)\,dx = 2\left[4x - \frac{x^3}{3}\right]_0^2` },
          { do: <>Put in 2. At 0 everything is 0.</>, math: r`2\left(8 - \frac83\right) = 2 \cdot \frac{16}{3} = \frac{32}{3}` },
        ]}
        check={<>Put a box round the region: 4 wide and 4 high, so 16. <M>{r`\tfrac{32}{3}`}</M> is two thirds of it. That’s true for every parabola cut off by a horizontal line, and it’s a good number to know.</>}
      />
    ),
  },
  {
    id: "in-a4", band: 1, many: true,
    statement: <>Which of these are finite?</>,
    options: opts(<M>{r`\int_1^\infty \frac{dx}{x^{3/2}}`}</M>, <M>{r`\int_0^1 \frac{dx}{\sqrt x}`}</M>, <M>{r`\int_1^\infty \frac{dx}{\sqrt x}`}</M>, <M>{r`\int_0^1 \frac{dx}{x^2}`}</M>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>Two dangers. Going to <strong>infinity</strong>, the curve must fall fast enough. Near <strong>0</strong>, the curve shoots up, and it mustn’t do so too fast. For <M>{r`\tfrac{1}{x^p}`}</M> the border is <M>{r`p = 1`}</M> both times, but the sides are swapped: at infinity you need <M>{r`p > 1`}</M>, near 0 you need <M>{r`p < 1`}</M>.</>}
        choices={[
          <>To infinity with <M>{r`p = \tfrac32`}</M>, above 1. It’s <M>{r`\left[-\tfrac{2}{\sqrt x}\right]_1^\infty = 0 + 2 = 2`}</M>.</>,
          <>Near 0 with <M>{r`p = \tfrac12`}</M>, below 1. It’s <M>{r`\left[2\sqrt x\right]_0^1 = 2`}</M>.</>,
          <>To infinity with <M>{r`p = \tfrac12`}</M>, too small. Up to <M>{r`b`}</M> it’s <M>{r`2\sqrt b - 2`}</M>, and that grows for ever.</>,
          <>Near 0 with <M>{r`p = 2`}</M>, too large. From <M>{r`\varepsilon`}</M> on it’s <M>{r`\tfrac1\varepsilon - 1`}</M>, and that explodes as <M>{r`\varepsilon \to 0`}</M>.</>,
        ]}
        right="A, B"
        check={<>Put numbers in. C up to <M>{r`b = 10000`}</M> is already <M>{r`200 - 2 = 198`}</M>. D from <M>{r`\varepsilon = 0.001`}</M> is 999. A up to 10000 is <M>{r`2 - \tfrac{2}{100} = 1.98`}</M>, close to its limit.</>}
      />
    ),
  },
  {
    id: "in-a5", band: 1,
    statement: <>Find <M>{r`\int_{-2}^{2} (x^3 + 3x^2)\,dx`}</M>.</>,
    answer: r`16`, verify: "16",
    solution: (
      <Solve
        idea={<>The interval from <M>{r`-2`}</M> to 2 is symmetric about 0. Then look for symmetry in the function. An <strong>odd</strong> part (<M>{r`x^3`}</M>) has as much area below the axis on the left as above it on the right, so it cancels to 0. An <strong>even</strong> part (<M>{r`3x^2`}</M>) is the same on both sides, so take the right half twice.</>}
        steps={[
          { do: <><M>{r`x^3`}</M> is odd: what’s below the axis on the left is above it on the right. That cancels.</>, math: r`\int_{-2}^{2} x^3\,dx = 0` },
          { do: <><M>{r`3x^2`}</M> is even: left and right are the same. So take one side twice.</>, math: r`\int_{-2}^{2} 3x^2\,dx = 2\int_0^2 3x^2\,dx` },
          { do: <>Which function has the slope <M>{r`3x^2`}</M>? That’s <M>{r`x^3`}</M>.</>, math: r`2\left[x^3\right]_0^2 = 2 \cdot 8 = 16` },
        ]}
        check={<>The long way: <M>{r`\left[\tfrac{x^4}{4} + x^3\right]_{-2}^{2} = (4 + 8) - (4 - 8) = 12 + 4 = 16`}</M>. The same, with more chances for a wrong sign.</>}
      />
    ),
  },
  {
    id: "in-b1", band: 2,
    statement: <>Find <M>{r`\int_0^1 x(1 - x)^5dx`}</M>.</>,
    answer: r`\tfrac1{42}`, verify: "1/42",
    solution: (
      <Solve
        idea={<>Multiplying out <M>{r`(1 - x)^5`}</M> gives six terms. But you may read an area from right to left: replacing <M>{r`x`}</M> by <M>{r`1 - x`}</M> on 0 to 1 doesn’t change the integral. Then the fifth power sits on the plain <M>{r`x`}</M>, and there’s almost nothing to multiply.</>}
        steps={[
          { do: <>Replace <M>{r`x`}</M> by <M>{r`1 - x`}</M>. The factor <M>{r`x`}</M> becomes <M>{r`1 - x`}</M>, and <M>{r`(1 - x)^5`}</M> becomes <M>{r`x^5`}</M>.</>, math: r`\int_0^1 x(1 - x)^5\,dx = \int_0^1 (1 - x)x^5\,dx` },
          { do: <>Multiply out: <M>{r`(1 - x)x^5`}</M>.</>, math: r`\int_0^1 (x^5 - x^6)\,dx` },
          { do: <>Go backwards and put in the ends.</>, math: r`\left[\frac{x^6}{6} - \frac{x^7}{7}\right]_0^1 = \frac16 - \frac17 = \frac{7 - 6}{42} = \frac{1}{42}` },
        ]}
        check={<>Is a small number believable? The function is 0 at both ends. Its peak is at <M>{r`x = \tfrac16`}</M>, where it’s <M>{r`\tfrac16 \cdot \left(\tfrac56\right)^5 \approx 0.067`}</M>. So the area is well below 0.067, and <M>{r`\tfrac{1}{42} \approx 0.024`}</M> fits.</>}
      />
    ),
  },
  {
    id: "in-b2", band: 2,
    statement: <>Find <M>{r`\int_0^1 x\,e^x dx`}</M> and <M>{r`\int_1^e \ln x\,dx`}</M>.</>,
    answer: r`1,\ \ 1`, verify: "1, 1",
    solution: (
      <Solve
        idea={<><strong>Integration by parts</strong> is the product rule read backwards: <M>{r`\int u\,v' = uv - \int u'v`}</M>. It moves the derivative from one factor to the other. Choose as <M>{r`u`}</M> the factor that gets simpler when you differentiate it. For <M>{r`\ln x`}</M> alone, use a trick: write it as <M>{r`\ln x \cdot 1`}</M>.</>}
        steps={[
          { do: <>First: <M>{r`u = x`}</M> (its slope is just 1) and <M>{r`v' = e^x`}</M>, so <M>{r`v = e^x`}</M>.</>, math: r`\int_0^1 xe^x\,dx = \left[xe^x\right]_0^1 - \int_0^1 1 \cdot e^x\,dx` },
          { do: <>Work out both parts, and subtract.</>, math: r`(e - 0) - (e - 1) = 1` },
          { do: <>Second: <M>{r`u = \ln x`}</M> (its slope is <M>{r`\tfrac1x`}</M>) and <M>{r`v' = 1`}</M>, so <M>{r`v = x`}</M>.</>, math: r`\int_1^e \ln x\,dx = \left[x\ln x\right]_1^e - \int_1^e \frac1x \cdot x\,dx` },
          { do: <>The last integral is just the width, <M>{r`e - 1`}</M>. And <M>{r`\ln 1 = 0`}</M>.</>, math: r`(e - 0) - (e - 1) = 1` },
        ]}
        check={<>Test the two antiderivatives by differentiating. <M>{r`(xe^x - e^x)' = e^x + xe^x - e^x = xe^x`}</M>, right. <M>{r`(x\ln x - x)' = \ln x + 1 - 1 = \ln x`}</M>, right.</>}
      />
    ),
  },
  {
    id: "in-b3", band: 2,
    statement: <>For which <M>c</M> is <M>{r`\int_0^\infty c\,x\,e^{-x/2}dx = 1`}</M>? With that <M>c</M>, find{" "}
      <M>{r`\int_0^\infty c\,x^2e^{-x/2}dx`}</M>.</>,
    answer: r`\tfrac14,\ \ 4`, verify: "1/4, 4",
    solution: (
      <Solve
        idea={<>There’s a formula worth knowing: <M>{r`\int_0^\infty x^ne^{-ax}\,dx = \tfrac{n!}{a^{n + 1}}`}</M>. It comes from integrating by parts <M>{r`n`}</M> times. Here <M>{r`a = \tfrac12`}</M>. The first integral fixes <M>{r`c`}</M>, and the second uses it.</>}
        steps={[
          { do: <>The rule is <M>{r`\int_0^\infty x^n e^{-ax}\,dx = \frac{n!}{a^{n + 1}}`}</M>. Here <M>{r`a = \frac12`}</M>, and first <M>{r`n = 1`}</M>.</>, math: r`\int_0^\infty xe^{-x/2}\,dx = \frac{1!}{(1/2)^2} = 1 : \frac14 = 4` },
          { do: <>With <M>{r`c`}</M> in front it should be 1.</>, math: r`4c = 1 \quad\Rightarrow\quad c = \frac14` },
          { do: <>The second integral has <M>{r`x^2`}</M>, so <M>{r`n = 2`}</M>.</>, math: r`\int_0^\infty x^2e^{-x/2}\,dx = \frac{2!}{(1/2)^3} = 2 \cdot 8 = 16` },
          { do: <>Don’t forget the <M>{r`c`}</M> in front.</>, math: r`\frac14 \cdot 16 = 4` },
        ]}
        check={<>Get the first by parts, with <M>{r`u = x`}</M> and <M>{r`v = -2e^{-x/2}`}</M>: <M>{r`\left[-2xe^{-x/2}\right]_0^\infty + 2\int_0^\infty e^{-x/2}\,dx = 0 + 2 \cdot 2 = 4`}</M>. What you’ve found is a density and its mean: the waiting time for two events with an average of 2 each, so 4 in all.</>}
      />
    ),
  },
  {
    id: "in-b4", band: 2,
    statement: <>Integrate <M>{r`x + y`}</M> over the square <M>{r`0 < x < 1,\ 0 < y < 1`}</M>, and then over the part where{" "}
      <M>{r`x + y < 1`}</M>.</>,
    answer: r`1,\ \ \tfrac13`, verify: "1, 1/3",
    solution: (
      <Solve
        idea={<>A double integral adds up the function over a region. Do it in two rounds: fix <M>{r`x`}</M>, add along <M>{r`y`}</M>, and then add the results along <M>{r`x`}</M>. What makes the second one harder is the region: in the triangle, <M>{r`y`}</M> may only go up to <M>{r`1 - x`}</M>.</>}
        steps={[
          { do: <>Over the square, <M>{r`y`}</M> always goes from 0 to 1. Fix <M>{r`x`}</M> and add along <M>{r`y`}</M>.</>, math: r`\int_0^1 (x + y)\,dy = x + \frac12` },
          { do: <>What’s left depends only on <M>{r`x`}</M>. Integrate it from 0 to 1.</>, math: r`\int_0^1 \left(x + \frac12\right)dx = \frac12 + \frac12 = 1` },
          { do: <>In the triangle, <M>{r`y`}</M> stops at <M>{r`1 - x`}</M>.</>, math: r`\int_0^{1 - x}(x + y)\,dy = x(1 - x) + \frac{(1 - x)^2}{2}` },
          { do: <>Multiply it out: <M>{r`x - x^2 + \tfrac12 - x + \tfrac{x^2}{2} = \tfrac12 - \tfrac{x^2}{2}`}</M>. Then along <M>{r`x`}</M>.</>, math: r`\int_0^1 \left(\frac12 - \frac{x^2}{2}\right)dx = \frac12 - \frac16 = \frac13` },
        ]}
        check={<>Use averages. On the square the average of <M>{r`x + y`}</M> is <M>{r`\tfrac12 + \tfrac12 = 1`}</M> and the area is 1. The triangle has its centre at <M>{r`\left(\tfrac13, \tfrac13\right)`}</M>, so the average is <M>{r`\tfrac23`}</M>, and its area is <M>{r`\tfrac12`}</M>: <M>{r`\tfrac23 \cdot \tfrac12 = \tfrac13`}</M>.</>}
      />
    ),
  },
  {
    id: "in-b5", band: 2, many: true,
    statement: <>Which hold for all continuous <M>f</M> and <M>g</M>?</>,
    options: opts(<M>{r`\int_a^b f = -\int_b^a f`}</M>, <M>{r`\int_0^a f(x)\,dx = \int_0^a f(a - x)\,dx`}</M>, <M>{r`\int_0^1 fg = \int_0^1 f \cdot \int_0^1 g`}</M>, <>If <M>{r`\int_0^1 f = 0`}</M>, then <M>f</M> is zero on <M>{r`(0, 1)`}</M></>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>Think in areas for the rules, and test the suspicious ones with a simple function, such as <M>{r`f = x`}</M>. Adding works with integrals. Multiplying doesn’t.</>}
        choices={[
          <>With <M>{r`F`}</M> as antiderivative, the left side is <M>{r`F(b) - F(a)`}</M> and the right side <M>{r`-(F(a) - F(b))`}</M>. The same.</>,
          <><M>{r`f(a - x)`}</M> is the same graph, read from right to left. The area stays.</>,
          <>Take <M>{r`f = g = x`}</M>. The left side is <M>{r`\int_0^1 x^2\,dx = \tfrac13`}</M>, the right side <M>{r`\tfrac12 \cdot \tfrac12 = \tfrac14`}</M>.</>,
          <>Take <M>{r`f = x - \tfrac12`}</M>. The part below the axis cancels the part above it, so the integral is 0, and <M>{r`f`}</M> isn’t.</>,
        ]}
        right="A, B"
        check={<>D becomes true if you also know that <M>{r`f`}</M> is never negative: then nothing can cancel. For B try <M>{r`f = x`}</M> on 0 to 2: <M>{r`\int_0^2 x\,dx = 2`}</M> and <M>{r`\int_0^2 (2 - x)\,dx = 4 - 2 = 2`}</M>.</>}
      />
    ),
  },
  {
    id: "in-b6", band: 2, many: true,
    statement: <>Which of these are zero?</>,
    options: opts(<M>{r`\int_{-1}^{1} x\,e^{x^2}dx`}</M>, <M>{r`\int_0^{2\pi} \sin x\,dx`}</M>, <M>{r`\int_{-1}^{1} |x|\,x^2dx`}</M>, <M>{r`\int_{-3}^{3} \frac{x^3}{1 + x^4}\,dx`}</M>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Don’t integrate. Look for symmetry. If the interval is symmetric about 0 and the function is <strong>odd</strong>, the left half cancels the right half. For products count like with signs: odd times even is odd, even times even is even.</>}
        choices={[
          <><M>{r`x`}</M> is odd and <M>{r`e^{x^2}`}</M> is even, so the product is odd. The interval <M>{r`-1`}</M> to 1 is symmetric. So it’s 0.</>,
          <>One full wave of the sine: a hill from 0 to <M>{r`\pi`}</M> and an equally large valley from <M>{r`\pi`}</M> to <M>{r`2\pi`}</M>.</>,
          <><M>{r`|x|`}</M> is even and <M>{r`x^2`}</M> is even, so the product is even, and it’s never negative. It’s <M>{r`2\int_0^1 x^3\,dx = 2 \cdot \tfrac14 = \tfrac12`}</M>.</>,
          <><M>{r`x^3`}</M> is odd and <M>{r`1 + x^4`}</M> is even, so the quotient is odd, on a symmetric interval.</>,
        ]}
        right="A, B, D"
        check={<>For D put in 1 and <M>{r`-1`}</M>: <M>{r`\tfrac12`}</M> and <M>{r`-\tfrac12`}</M>. They cancel. For C put in the same: 1 and 1. They add up.</>}
      />
    ),
  },
  {
    id: "in-b7", band: 2, many: true,
    statement: <>A region lies under the curve <M>{r`y = x^2`}</M>, above the <M>x</M> axis, between <M>{r`x = 0`}</M> and <M>{r`x = 1`}</M>. Which give the integral of{" "}
      <M>{r`f(x, y)`}</M> over it?</>,
    options: opts(<M>{r`\int_0^1\!\int_0^{x^2} f\,dy\,dx`}</M>, <M>{r`\int_0^1\!\int_{\sqrt y}^{1} f\,dx\,dy`}</M>, <M>{r`\int_0^1\!\int_0^{\sqrt y} f\,dx\,dy`}</M>, <M>{r`\int_0^{x^2}\!\int_0^1 f\,dx\,dy`}</M>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>You can scan a region with <strong>vertical</strong> strips (fix <M>{r`x`}</M>, let <M>{r`y`}</M> run) or with <strong>horizontal</strong> ones (fix <M>{r`y`}</M>, let <M>{r`x`}</M> run). For each, ask: where does the strip enter the region, and where does it leave? The outer limits must be plain numbers.</>}
        choices={[
          <>Vertical strips: at a fixed <M>{r`x`}</M>, <M>{r`y`}</M> runs from the axis at 0 up to the curve at <M>{r`x^2`}</M>. Then <M>{r`x`}</M> runs from 0 to 1.</>,
          <>Horizontal strips: at a height <M>{r`y`}</M> you enter at the curve, where <M>{r`x = \sqrt y`}</M>, and leave at the right edge <M>{r`x = 1`}</M>. Then <M>{r`y`}</M> runs from 0 to 1.</>,
          <>This runs from <M>{r`x = 0`}</M> to the curve. That’s the part to the <strong>left</strong> of the curve, so above it, the wrong side.</>,
          <>The outer limit contains <M>{r`x`}</M>. Then the result would still depend on <M>{r`x`}</M>, and an area is just a number.</>,
        ]}
        right="A, B"
        check={<>Take <M>{r`f = 1`}</M>, so that you get the area, <M>{r`\tfrac13`}</M>. A: <M>{r`\int_0^1 x^2\,dx = \tfrac13`}</M>. B: <M>{r`\int_0^1 (1 - \sqrt y)\,dy = 1 - \tfrac23 = \tfrac13`}</M>. C: <M>{r`\int_0^1 \sqrt y\,dy = \tfrac23`}</M>, the other part of the square.</>}
      />
    ),
  },
  {
    id: "in-c1", band: 3,
    statement: <>Find <M>{r`\displaystyle\int_0^4 \frac{\sqrt x}{\sqrt x + \sqrt{4 - x}}\,dx`}</M>.</>,
    hints: [<span key="1">Don&rsquo;t look for an antiderivative. What does the function look like when you read it from right to left?</span>, <span key="2">Add the integral to its flipped version. The two tops add up to the bottom.</span>],
    answer: r`2`, verify: "2",
    technique: "add the integral to its own reflection",
    solution: (
      <Solve
        idea={<>This has no nice antiderivative that you’d find quickly. But there’s a symmetry. Reading the interval backwards (replace <M>{r`x`}</M> by <M>{r`4 - x`}</M>) leaves the area the same and swaps the two roots. Add the two versions, and the fraction becomes 1.</>}
        steps={[
          { do: <>Call the integral <M>{r`I`}</M>. Replace <M>{r`x`}</M> by <M>{r`4 - x`}</M>.</>, math: r`I = \int_0^4 \frac{\sqrt{4 - x}}{\sqrt{4 - x} + \sqrt x}\,dx` },
          { do: <>Add this to the original. The bottoms are the same, so add the tops.</>, math: r`2I = \int_0^4 \frac{\sqrt x + \sqrt{4 - x}}{\sqrt x + \sqrt{4 - x}}\,dx = \int_0^4 1\,dx = 4` },
          { do: <>That was twice the integral. So halve it.</>, math: r`I = 2` },
        ]}
        check={<>The function is 0 at <M>{r`x = 0`}</M>, exactly <M>{r`\tfrac12`}</M> in the middle at 2, and 1 at <M>{r`x = 4`}</M>. What’s missing on the left is extra on the right. So the average height is <M>{r`\tfrac12`}</M> over a width of 4, and that’s 2.</>}
      />
    ),
  },
  {
    id: "in-c2", band: 3,
    statement: <>Let <M>{r`G(x) = \int_0^{x^2} e^{-t}\cos(\pi t)\,dt`}</M>. Find <M>{r`G'(1)`}</M> to four decimal places.</>,
    hints: [<span key="1">You don&rsquo;t need the integral. You need how fast it grows.</span>, <span key="2">The area grows at the height of the curve at its right end. How fast is the right end moving?</span>],
    answer: r`-0.7358`, verify: "-0.7358",
    technique: "differentiate the area: height at the moving end times the speed of that end",
    solution: (
      <Solve
        idea={<>You needn’t integrate. The <strong>fundamental theorem</strong> says: if you move the upper end of an integral, the area grows by the height of the curve at that end. Here the upper end is <M>{r`x^2`}</M> and not <M>{r`x`}</M>, so the chain rule adds the speed at which the end moves, <M>{r`2x`}</M>.</>}
        steps={[
          { do: <>The height of the curve at the upper end, <M>{r`t = x^2`}</M>.</>, math: r`e^{-x^2}\cos(\pi x^2)` },
          { do: <>Times the slope of the upper end.</>, math: r`G'(x) = e^{-x^2}\cos(\pi x^2) \cdot 2x` },
          { do: <>Put in 1. <M>{r`\cos\pi = -1`}</M>.</>, math: r`e^{-1} \cdot (-1) \cdot 2 = -2 \cdot 0.367879 \approx -0.7358` },
        ]}
        check={<>At <M>{r`t = 1`}</M> the curve is below the axis, since the cosine is <M>{r`-1`}</M> there. So moving the end to the right adds a piece that counts as negative, and <M>{r`G`}</M> falls. The sign is right.</>}
      />
    ),
  },
  {
    id: "in-c3", band: 3,
    statement: <>Find <M>{r`\displaystyle\int_0^1\!\int_y^1 e^{x^2}dx\,dy`}</M> to four decimal places.</>,
    hints: [<span key="1">The inner integral has no antiderivative you can write down. Do you have to start with that one?</span>, <span key="2">Sketch the region, and slice it the other way.</span>],
    answer: r`0.8591`, verify: "0.8591",
    technique: "swap the order, and the missing factor appears",
    solution: (
      <Solve
        idea={<><M>{r`e^{x^2}`}</M> has no antiderivative that you can write down, so the inner integral can’t be done as it stands. <strong>Swap the order.</strong> For that, read the region off the limits: <M>{r`x`}</M> runs from <M>{r`y`}</M> to 1, and <M>{r`y`}</M> from 0 to 1. That’s the triangle <M>{r`0 < y < x < 1`}</M>.</>}
        steps={[
          { do: <>Now fix <M>{r`x`}</M> first. In the triangle, <M>{r`y`}</M> then runs from 0 to <M>{r`x`}</M>.</>, math: r`\int_0^1\!\int_0^x e^{x^2}\,dy\,dx` },
          { do: <>The inside doesn’t depend on <M>{r`y`}</M>, so the inner integral is just “height times length”.</>, math: r`\int_0^1 x\,e^{x^2}\,dx` },
          { do: <>This one works: the slope of <M>{r`e^{x^2}`}</M> is <M>{r`2x\,e^{x^2}`}</M>, so take half of it.</>, math: r`\frac12\left[e^{x^2}\right]_0^1 = \frac{e - 1}{2} \approx 0.8591` },
        ]}
        check={<>The triangle has the area <M>{r`\tfrac12`}</M>, and on it the function lies between <M>{r`e^0 = 1`}</M> and <M>{r`e^1 = 2.718`}</M>. So the answer must lie between 0.5 and 1.36. It does.</>}
      />
    ),
  },
  {
    id: "in-c4", band: 3,
    statement: <>Find <M>{r`\int_0^\infty x^3e^{-x^2}dx`}</M> and <M>{r`\int_{-\infty}^{\infty} x^2e^{-x^2/2}\,\tfrac{1}{\sqrt{2\pi}}\,dx`}</M>.</>,
    hints: [<span key="1">For the first, one factor of <M>x</M> belongs to the substitution. What&rsquo;s left?</span>, <span key="2">For the second, split <M>{r`x^2 e^{-x^2/2}`}</M> as <M>x</M> times <M>{r`x\,e^{-x^2/2}`}</M> and go by parts. You already know the area under the bell.</span>],
    answer: r`\tfrac12,\ \ 1`, verify: "1/2, 1",
    technique: "keep one x for the substitution; by parts, down to an integral you know",
    solution: (
      <Solve
        idea={<>The first: look for something whose slope is already there. The slope of <M>{r`x^2`}</M> is <M>{r`2x`}</M>, and one <M>{r`x`}</M> can be split off from <M>{r`x^3`}</M>. So substitute <M>{r`u = x^2`}</M>. The second: split <M>{r`x^2`}</M> into <M>{r`x \cdot x`}</M>, because <M>{r`x\,e^{-x^2/2}`}</M> has an easy antiderivative, and then use parts.</>}
        steps={[
          { do: <>First: with <M>{r`u = x^2`}</M> and <M>{r`x\,dx = \tfrac12\,du`}</M>.</>, math: r`\int_0^\infty x^2 \cdot e^{-x^2} \cdot x\,dx = \frac12\int_0^\infty u\,e^{-u}\,du` },
          { do: <>You know that <M>{r`\int_0^\infty u\,e^{-u}\,du = 1! = 1`}</M>.</>, math: r`\frac12` },
          { do: <>Second: take <M>{r`u = x`}</M> and <M>{r`v' = x\,e^{-x^2/2}`}</M>, so <M>{r`v = -e^{-x^2/2}`}</M>.</>, math: r`\int x \cdot x\,e^{-x^2/2}\,dx = \left[-x\,e^{-x^2/2}\right]_{-\infty}^{\infty} + \int_{-\infty}^{\infty} e^{-x^2/2}\,dx` },
          { do: <>The bracket is 0 at both ends. The last integral is the famous one, <M>{r`\sqrt{2\pi}`}</M>. Divide by <M>{r`\sqrt{2\pi}`}</M>.</>, math: r`\frac{0 + \sqrt{2\pi}}{\sqrt{2\pi}} = 1` },
        ]}
        check={<>The second integral has a meaning. <M>{r`\tfrac{1}{\sqrt{2\pi}}e^{-x^2/2}`}</M> is the standard normal density with mean 0, and the average of <M>{r`x^2`}</M> is its variance. That’s 1 by definition.</>}
      />
    ),
  },
];
