import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/densities. Recomputed in scripts/alg_cases/dens.py.
const r = String.raw;

export const DENSITY_PROBLEMS: Problem[] = [
  {
    id: "de-a1", band: 1,
    statement: <>The density of <M>X</M> is <M>{r`c\,x^2`}</M> for <M>{r`0 < x < 3`}</M>. Find <M>c</M> and <M>{r`P(X < 1)`}</M>.</>,
    answer: r`\tfrac19,\ \ \tfrac1{27}`, verify: "1/9, 1/27",
    solution: (
      <>
        <MathBlock>{r`\int_0^3 x^2dx = 9 \;\Rightarrow\; c = \tfrac19, \qquad \int_0^1 \tfrac{x^2}{9}\,dx = \tfrac1{27}.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`F(x) = (x/3)^3`}</M>, and a third cubed is <M>{r`\tfrac1{27}`}</M>.</p>
      </>
    ),
  },
  {
    id: "de-a2", band: 1,
    statement: <><M>{r`F(x) = \tfrac{x^2}{16}`}</M> for <M>{r`0 \le x \le 4`}</M>. Find <M>{r`P(1 < X < 2)`}</M> and the density at 2.</>,
    answer: r`\tfrac3{16},\ \ \tfrac14`, verify: "3/16, 1/4",
    solution: (
      <>
        <MathBlock>{r`F(2) - F(1) = \tfrac{4 - 1}{16} = \tfrac3{16}, \qquad f(x) = \tfrac{x}{8}, \; f(2) = \tfrac14.`}</MathBlock>
        <p><strong>Check:</strong> between 1 and 2 the density goes from <M>{r`\tfrac18`}</M> to <M>{r`\tfrac14`}</M>. Its average there is{" "}
          <M>{r`\tfrac3{16}`}</M>, over a width of 1.</p>
      </>
    ),
  },
  {
    id: "de-a3", band: 1, many: true,
    statement: <>Which of these are densities (0 outside the range given)?</>,
    options: opts(<><M>{r`\tfrac12`}</M> on <M>{r`(0, 2)`}</M></>, <><M>{r`3x^2`}</M> on <M>{r`(0, 1)`}</M></>, <><M>{r`x - \tfrac12`}</M> on <M>{r`(0, 2)`}</M></>, <><M>{r`e^{-x}`}</M> on <M>{r`(0, 1)`}</M></>),
    verify: "A, B",
    solution: (
      <>
        <p>A and B are never negative and have area 1. B reaches a height of 3, and that&rsquo;s allowed.</p>
        <p><strong>C</strong> has area <M>{r`2 - 1 = 1`}</M>, but it&rsquo;s negative below <M>{r`\tfrac12`}</M>. <strong>D</strong> has area{" "}
          <M>{r`1 - e^{-1} = 0.632`}</M>. It needs the whole half-line.</p>
        <p><strong>Check:</strong> two rules, and C and D each break a different one.</p>
      </>
    ),
  },
  {
    id: "de-a4", band: 1,
    statement: <>The density of <M>X</M> is <M>x</M> on 0 to 1 and <M>{r`2 - x`}</M> on 1 to 2. Find <M>{r`P(X < 1.5)`}</M> and the mean.</>,
    answer: r`\tfrac78,\ \ 1`, verify: "7/8, 1",
    solution: (
      <>
        <p>It&rsquo;s a triangle with its peak at 1. The piece beyond 1.5 is a small triangle, 0.5 wide and 0.5 high, with area{" "}
          <M>{r`\tfrac18`}</M>. So the answer is <M>{r`\tfrac78`}</M>. The mean is the line of symmetry, 1.</p>
        <p><strong>Check:</strong> the whole triangle: <M>{r`\tfrac12 \times 2 \times 1 = 1`}</M>.</p>
      </>
    ),
  },
  {
    id: "de-a5", band: 1,
    statement: <>The density of <M>X</M> is <M>{r`3x^2`}</M> on 0 to 1. Find its mean and its median. Give four decimal places.</>,
    answer: r`0.75,\ \ 0.7937`, verify: "0.75, 0.7937",
    solution: (
      <>
        <MathBlock>{r`\int_0^1 3x^3dx = \tfrac34, \qquad m^3 = \tfrac12 \;\Rightarrow\; m = 0.7937.`}</MathBlock>
        <p><strong>Check:</strong> the tail is on the left, so the mean is pulled below the median.</p>
      </>
    ),
  },
  {
    id: "de-b1", band: 2,
    statement: <>The density of <M>X</M> is <M>{r`a + bx`}</M> on 0 to 1, and the mean is 0.6. Find <M>a</M> and <M>b</M>.</>,
    answer: r`0.4,\ \ 1.2`, verify: "0.4, 1.2",
    solution: (
      <>
        <MathBlock>{r`a + \tfrac b2 = 1, \qquad \tfrac a2 + \tfrac b3 = 0.6.`}</MathBlock>
        <p>Take half the first from the second: <M>{r`\tfrac b{12} = 0.1`}</M>, so <M>{r`b = 1.2`}</M> and <M>{r`a = 0.4`}</M>.</p>
        <p><strong>Check:</strong> the density goes from 0.4 to 1.6 and is never negative. A line like this can&rsquo;t push the mean past{" "}
          <M>{r`\tfrac23`}</M>, and 0.6 is below that.</p>
      </>
    ),
  },
  {
    id: "de-b2", band: 2,
    statement: <><M>X</M> is spread evenly over 0 to 1, and <M>{r`Y = -\ln X`}</M>. Find <M>{r`P(Y > 2)`}</M> and the density of <M>Y</M> at 1, to four
      decimal places.</>,
    answer: r`0.1353,\ \ 0.3679`, verify: "0.1353, 0.3679",
    solution: (
      <>
        <MathBlock>{r`P(Y > y) = P(\ln X < -y) = P(X < e^{-y}) = e^{-y}.`}</MathBlock>
        <p>So <M>{r`P(Y > 2) = e^{-2} = 0.1353`}</M>, and the density is <M>{r`e^{-y}`}</M>, which is 0.3679 at 1.</p>
        <p><strong>Check:</strong> by stretching: <M>{r`|g'(x)| = 1/x`}</M>, so <M>{r`f_Y = 1 \div (1/x) = x = e^{-y}`}</M>. This is how computers draw
          waiting times from uniform numbers.</p>
      </>
    ),
  },
  {
    id: "de-b3", band: 2, many: true,
    statement: <><M>X</M> has a continuous density <M>f</M>. Which are always true?</>,
    options: opts(<><M>{r`f(x)`}</M> may be larger than 1</>, <M>{r`P(X = 3) = f(3)`}</M>, <M>{r`P(X \le 3) = P(X < 3)`}</M>, <>the density of <M>{r`2X`}</M> at <M>{r`2x`}</M> is <M>{r`\tfrac12 f(x)`}</M></>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A: any narrow distribution has to be tall. C: one point has no area. D: doubling spreads the same area over twice the width.</p>
        <p><strong>B</strong> confuses height with area. <M>{r`P(X = 3) = 0`}</M>.</p>
        <p><strong>Check:</strong> for D, take the uniform on 0 to 1. Then <M>{r`2X`}</M> is uniform on 0 to 2, with height a half.</p>
      </>
    ),
  },
  {
    id: "de-b4", band: 2,
    statement: <>The density of <M>X</M> is <M>{r`\tfrac12e^{-|x|}`}</M> for every real <M>x</M>. Find <M>{r`P(|X| > 1)`}</M> to four decimal places, and the
      variance.</>,
    answer: r`0.3679,\ \ 2`, verify: "0.3679, 2",
    solution: (
      <>
        <p>Both halves are alike, so double the right one:</p>
        <MathBlock>{r`2\int_1^\infty \tfrac12e^{-x}dx = e^{-1} = 0.3679, \qquad E[X^2] = \int_0^\infty x^2e^{-x}dx = 2! = 2.`}</MathBlock>
        <p>The mean is 0 by symmetry, so the variance is 2.</p>
        <p><strong>Check:</strong> <M>{r`|X|`}</M> has density <M>{r`e^{-x}`}</M> on the positive half, and total area 1.</p>
      </>
    ),
  },
  {
    id: "de-b5", band: 2,
    statement: <>The density of <M>X</M> is <M>{r`2x`}</M> on 0 to 1. Find <M>{r`P(X > \tfrac12 \mid X > \tfrac14)`}</M>. Given that{" "}
      <M>{r`X < \tfrac12`}</M>, what is its mean?</>,
    answer: r`\tfrac45,\ \ \tfrac13`, verify: "4/5, 1/3",
    solution: (
      <>
        <MathBlock>{r`\frac{1 - \frac14}{1 - \frac1{16}} = \frac{3/4}{15/16} = \frac45.`}</MathBlock>
        <p>For the second, cut the density off at <M>{r`\tfrac12`}</M> and divide by the area that&rsquo;s left, <M>{r`\tfrac14`}</M>. The new density is{" "}
          <M>{r`8x`}</M> on 0 to <M>{r`\tfrac12`}</M>:</p>
        <MathBlock>{r`\int_0^{1/2} 8x^2dx = \tfrac83 \cdot \tfrac18 = \tfrac13.`}</MathBlock>
        <p><strong>Check:</strong> it&rsquo;s still a triangle, and it balances two thirds of the way along: <M>{r`\tfrac23 \cdot \tfrac12 = \tfrac13`}</M>.</p>
      </>
    ),
  },
  {
    id: "de-b6", band: 2, many: true,
    statement: <>Which of these are the CDF of some random variable? (Each is 0 to the left of 0.)</>,
    options: opts(<><M>{r`1 - e^{-x^2}`}</M> for <M>{r`x \ge 0`}</M></>, <><M>{r`\dfrac{x}{1 + x}`}</M> for <M>{r`x \ge 0`}</M></>, <><M>{r`x(3 - 2x)`}</M> for <M>{r`0 \le x \le 1`}</M>, and then 1</>, <><M>{r`\sin x`}</M> for <M>{r`0 \le x \le \tfrac\pi2`}</M>, and then 1</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A CDF starts at 0, never goes down, and ends at 1. A, B and D do. B takes for ever to get to 1, and that&rsquo;s fine.</p>
        <p><strong>C goes too high.</strong> Its slope is <M>{r`3 - 4x`}</M>, negative beyond <M>{r`\tfrac34`}</M>, where it has reached 1.125. Then it comes back
          down to 1.</p>
        <p><strong>Check:</strong> differentiate each one. The slope is the density, and a density can&rsquo;t be negative.</p>
      </>
    ),
  },
  {
    id: "de-c1", band: 3,
    statement: <>A stick of length 1 is broken at a point chosen evenly along it. What is the average length of the longer piece? What is the chance that the
      longer piece is more than twice as long as the shorter one?</>,
    hints: [<span key="1">You could find the density of the longer piece. Where can it lie, and is any length favoured?</span>, <span key="2">Draw the stick. For which break points is one side more than twice the other?</span>],
    answer: r`\tfrac34,\ \ \tfrac23`, verify: "3/4, 2/3",
    technique: "turn the event into a set of break points and measure it",
    solution: (
      <>
        <p>The longer piece is <M>{r`\max(U, 1 - U)`}</M>. Every length from <M>{r`\tfrac12`}</M> to 1 comes from two break points, so it&rsquo;s spread evenly
          there, with mean <M>{r`\tfrac34`}</M>.</p>
        <p>One piece is more than twice the other when the break is in the first third or the last third: probability <M>{r`\tfrac23`}</M>.</p>
        <p><strong>Check:</strong> the second again from the first: &ldquo;longer than <M>{r`\tfrac23`}</M>&rdquo; on an even spread from{" "}
          <M>{r`\tfrac12`}</M> to 1 is <M>{r`\tfrac{1/3}{1/2} = \tfrac23`}</M>.</p>
      </>
    ),
  },
  {
    id: "de-c2", band: 3,
    statement: <><M>{r`P(X > x) = \dfrac{1}{(1 + x)^3}`}</M> for <M>{r`x \ge 0`}</M>. Find the mean and the variance of <M>X</M>.</>,
    hints: [<span key="1">You can get both without ever finding the density.</span>, <span key="2">For a variable that can&rsquo;t be negative, <M>{r`E[X] = \int P(X > x)\,dx`}</M> and <M>{r`E[X^2] = \int 2x\,P(X > x)\,dx`}</M>.</span>],
    answer: r`\tfrac12,\ \ \tfrac34`, verify: "1/2, 3/4",
    technique: "integrate the tail, not the density",
    solution: (
      <>
        <MathBlock>{r`E[X] = \int_0^\infty \frac{dx}{(1+x)^3} = \frac12.`}</MathBlock>
        <p>For the square, put <M>{r`u = 1 + x`}</M>:</p>
        <MathBlock>{r`E[X^2] = \int_1^\infty \frac{2(u - 1)}{u^3}\,du = 2\left(1 - \tfrac12\right) = 1, \qquad \operatorname{Var}(X) = 1 - \tfrac14 = \tfrac34.`}</MathBlock>
        <p><strong>Check:</strong> the formula for the square comes from the same swap as the one for the mean, starting from{" "}
          <M>{r`x^2 = \int_0^x 2t\,dt`}</M>.</p>
      </>
    ),
  },
  {
    id: "de-c3", band: 3,
    statement: <>A point is chosen evenly inside a square with side 1. Let <M>D</M> be its distance to the nearest side. Find the mean of <M>D</M>, and its median
      to four decimal places.</>,
    hints: [<span key="1">What does the set of points with <M>{r`D > d`}</M> look like?</span>, <span key="2">It&rsquo;s a smaller square in the middle. How long is its side?</span>],
    answer: r`\tfrac16,\ \ 0.1464`, verify: "1/6, 0.1464",
    technique: "read the tail off a picture as an area",
    solution: (
      <>
        <p>The points farther than <M>d</M> from every side form a square with side <M>{r`1 - 2d`}</M>. So <M>{r`P(D > d) = (1 - 2d)^2`}</M> for{" "}
          <M>d</M> up to <M>{r`\tfrac12`}</M>.</p>
        <MathBlock>{r`E[D] = \int_0^{1/2}(1 - 2d)^2\,dd = \tfrac16, \qquad (1 - 2m)^2 = \tfrac12 \;\Rightarrow\; m = \tfrac12\left(1 - \tfrac1{\sqrt2}\right) = 0.1464.`}</MathBlock>
        <p><strong>Check:</strong> the largest possible distance is a half, and most of a square&rsquo;s area is near its edge, so both should be small.</p>
      </>
    ),
  },
  {
    id: "de-c4", band: 3, many: true,
    statement: <>A density <M>f</M> is symmetric about 2, which means <M>{r`f(2 + t) = f(2 - t)`}</M> for every <M>t</M>, and its mean exists. Which must be
      true?</>,
    options: opts(<>The mean is 2.</>, <>2 is a median.</>, <><M>f</M> is highest at 2.</>, <><M>{r`F(2 + t) + F(2 - t) = 1`}</M> for every <M>t</M></>),
    hints: [<span key="1">Which of these are about balance, and which one is about the shape in the middle?</span>, <span key="2">Imagine two hills with a valley between them.</span>],
    verify: "A, B, D",
    technique: "symmetry fixes the balance and the middle, and says nothing about the peak",
    solution: (
      <>
        <p>D: the area to the left of <M>{r`2 - t`}</M> equals the area to the right of <M>{r`2 + t`}</M>. Put <M>{r`t = 0`}</M> and you get B:{" "}
          <M>{r`F(2) = \tfrac12`}</M>. A: every value on one side is balanced by its mirror image.</p>
        <p><strong>C fails</strong> for two equal hills at 0 and at 4. The point 2 is then the lowest place between them.</p>
        <p><strong>Check:</strong> the uniform on 1 to 3 passes A, B and D, and has no single highest point at all.</p>
      </>
    ),
  },
];
