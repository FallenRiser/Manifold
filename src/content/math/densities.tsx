import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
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
      <Solve
        idea={<>For a continuous variable, probability is <strong>area</strong> under the density. The whole area must be 1, and that fixes the number <M>{r`c`}</M>. Then a probability such as <M>{r`P(X < 1)`}</M> is the area up to 1.</>}
        steps={[
          { do: <>The whole area without <M>{r`c`}</M>.</>, math: r`\int_0^3 x^2\,dx = \left[\frac{x^3}{3}\right]_0^3 = \frac{27}{3} = 9` },
          { do: <>The whole area has to be 1. That gives <M>{r`c`}</M>.</>, math: r`9c = 1 \quad\Rightarrow\quad c = \frac19` },
          { do: <>For <M>{r`P(X < 1)`}</M>, take the area from 0 to 1.</>, math: r`\int_0^1 \frac{x^2}{9}\,dx = \frac19 \cdot \frac13 = \frac{1}{27}` },
        ]}
        check={<>The CDF is <M>{r`\left(\tfrac x3\right)^3`}</M>. At 3 it’s 1 and at 1 it’s <M>{r`\tfrac{1}{27}`}</M>. A small number is right: the density grows with <M>{r`x`}</M>, so most of the area lies near 3.</>}
      />
    ),
  },
  {
    id: "de-a2", band: 1,
    statement: <><M>{r`F(x) = \tfrac{x^2}{16}`}</M> for <M>{r`0 \le x \le 4`}</M>. Find <M>{r`P(1 < X < 2)`}</M> and the density at 2.</>,
    answer: r`\tfrac3{16},\ \ \tfrac14`, verify: "3/16, 1/4",
    solution: (
      <Solve
        idea={<>The CDF <M>{r`F(x)`}</M> is the area up to <M>{r`x`}</M>. So a probability between two numbers is the difference of two values of <M>{r`F`}</M>. And the density is the <strong>slope</strong> of <M>{r`F`}</M>, because it says how fast the area grows.</>}
        steps={[
          { do: <>Between 1 and 2: the CDF at the upper end minus the CDF at the lower one.</>, math: r`F(2) - F(1) = \frac{4}{16} - \frac{1}{16} = \frac{3}{16}` },
          { do: <>The slope of <M>{r`\tfrac{x^2}{16}`}</M>.</>, math: r`f(x) = \frac{2x}{16} = \frac x8` },
          { do: <>Put in <M>{r`x = 2`}</M>.</>, math: r`f(2) = \frac28 = \frac14` },
        ]}
        check={<>Between 1 and 2 the density climbs from <M>{r`\tfrac18`}</M> to <M>{r`\tfrac14`}</M>, with the average <M>{r`\tfrac{3}{16}`}</M>. Over a width of 1 that’s the area <M>{r`\tfrac{3}{16}`}</M>. It fits. And <M>{r`F(4) = 1`}</M>, as it must.</>}
      />
    ),
  },
  {
    id: "de-a3", band: 1, many: true,
    statement: <>Which of these are densities (0 outside the range given)?</>,
    options: opts(<><M>{r`\tfrac12`}</M> on <M>{r`(0, 2)`}</M></>, <><M>{r`3x^2`}</M> on <M>{r`(0, 1)`}</M></>, <><M>{r`x - \tfrac12`}</M> on <M>{r`(0, 2)`}</M></>, <><M>{r`e^{-x}`}</M> on <M>{r`(0, 1)`}</M></>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>A density has to pass two tests: it’s <strong>never negative</strong>, and its whole area is <strong>1</strong>. It may be larger than 1 in places, because it’s a height and not a probability.</>}
        choices={[
          <>A density needs two things. It’s never negative, and that holds. And the area is 1: the rectangle has the width 2 and the height <M>{r`\tfrac12`}</M>, so <M>{r`\tfrac12 \cdot 2 = 1`}</M>.</>,
          <>Never negative, and the area is <M>{r`\left[x^3\right]_0^1 = 1`}</M>. At 1 the height is 3, and that’s allowed.</>,
          <>The area is <M>{r`\left[\tfrac{x^2}{2} - \tfrac x2\right]_0^2 = 2 - 1 = 1`}</M>. But below <M>{r`\tfrac12`}</M> it’s negative.</>,
          <>Never negative, but the area on 0 to 1 is only <M>{r`1 - e^{-1} = 0.632`}</M>. On the whole half-line it would be 1.</>,
        ]}
        right="A, B"
        check={<>C and D each break a different rule, so testing only one of them isn’t enough. D could be repaired by dividing by 0.632.</>}
      />
    ),
  },
  {
    id: "de-a4", band: 1,
    statement: <>The density of <M>X</M> is <M>x</M> on 0 to 1 and <M>{r`2 - x`}</M> on 1 to 2. Find <M>{r`P(X < 1.5)`}</M> and the mean.</>,
    answer: r`\tfrac78,\ \ 1`, verify: "7/8, 1",
    solution: (
      <Solve
        idea={<>Draw it: the density rises from 0 to 1 and falls back to 0. That’s a triangle, so you don’t need integrals, only areas of triangles. For <M>{r`P(X < 1.5)`}</M> the opposite is easier: the small triangle at the right end.</>}
        steps={[
          { do: <>The whole triangle: 2 wide, 1 high.</>, math: r`\frac12 \cdot 2 \cdot 1 = 1` },
          { do: <>Beyond 1.5 there’s a small triangle. It’s 0.5 wide, and at 1.5 the height is <M>{r`2 - 1.5 = 0.5`}</M>.</>, math: r`\frac12 \cdot 0.5 \cdot 0.5 = \frac18` },
          { do: <>So below 1.5 lies everything else:</>, math: r`1 - \frac18 = \frac78` },
          { do: <>The triangle is symmetric about 1, and that’s the mean.</>, math: r`1` },
        ]}
        check={<>This is the density of the sum of two random numbers between 0 and 1. Each has the mean <M>{r`\tfrac12`}</M>, so the sum has the mean 1. And the sum is above 1.5 in a small corner of the unit square with the area <M>{r`\tfrac18`}</M>.</>}
      />
    ),
  },
  {
    id: "de-a5", band: 1,
    statement: <>The density of <M>X</M> is <M>{r`3x^2`}</M> on 0 to 1. Find its mean and its median. Give four decimal places.</>,
    answer: r`0.75,\ \ 0.7937`, verify: "0.75, 0.7937",
    solution: (
      <Solve
        idea={<>The <strong>mean</strong> is the balance point: integrate <M>{r`x`}</M> times the density. The <strong>median</strong> is the point with half of the area on each side: solve <M>{r`F(m) = \tfrac12`}</M>. For a lopsided density the two differ.</>}
        steps={[
          { do: <>For the mean, multiply <M>{r`x`}</M> by the density, and integrate.</>, math: r`\int_0^1 x \cdot 3x^2\,dx = \left[\frac{3x^4}{4}\right]_0^1 = \frac34` },
          { do: <>The CDF is the area from 0 up to <M>{r`x`}</M>.</>, math: r`F(x) = x^3` },
          { do: <>At the median, half of the area is on the left.</>, math: r`m^3 = \frac12 \quad\Rightarrow\quad m = \sqrt[3]{0.5} \approx 0.7937` },
        ]}
        check={<>Most of the area lies near 1, and a thin tail reaches to the left. A tail pulls the mean more than the median, so the mean must be smaller: <M>{r`0.75 < 0.794`}</M>.</>}
      />
    ),
  },
  {
    id: "de-b1", band: 2,
    statement: <>The density of <M>X</M> is <M>{r`a + bx`}</M> on 0 to 1, and the mean is 0.6. Find <M>a</M> and <M>b</M>.</>,
    answer: r`0.4,\ \ 1.2`, verify: "0.4, 1.2",
    solution: (
      <Solve
        idea={<>Two unknowns need two equations. The first: the whole area is 1. The second: the mean is 0.6. Both are simple integrals of a straight line.</>}
        steps={[
          { do: <>The area under a density must be 1.</>, math: r`\int_0^1 (a + bx)\,dx = a + \frac b2 = 1` },
          { do: <>The mean: multiply by <M>{r`x`}</M> first.</>, math: r`\int_0^1 (ax + bx^2)\,dx = \frac a2 + \frac b3 = 0.6` },
          { do: <>Take half of the first away from the second. The <M>{r`a`}</M> disappears.</>, math: r`\frac b3 - \frac b4 = 0.6 - 0.5 \quad\Rightarrow\quad \frac{b}{12} = 0.1 \quad\Rightarrow\quad b = 1.2` },
          { do: <>Go back to the first equation with <M>{r`b = 1.2`}</M>.</>, math: r`a = 1 - 0.6 = 0.4` },
        ]}
        check={<>Is it a real density? It runs from 0.4 at 0 to 1.6 at 1, never negative. And the mean is above a half, because there’s more weight on the right. Test it: <M>{r`\tfrac{0.4}{2} + \tfrac{1.2}{3} = 0.2 + 0.4 = 0.6`}</M>.</>}
      />
    ),
  },
  {
    id: "de-b2", band: 2,
    statement: <><M>X</M> is spread evenly over 0 to 1, and <M>{r`Y = -\ln X`}</M>. Find <M>{r`P(Y > 2)`}</M> and the density of <M>Y</M> at 1, to four
      decimal places.</>,
    answer: r`0.1353,\ \ 0.3679`, verify: "0.1353, 0.3679",
    solution: (
      <Solve
        idea={<>To find the distribution of a new variable <M>{r`Y = g(X)`}</M>, turn the question about <M>{r`Y`}</M> into one about <M>{r`X`}</M>. Here <M>{r`Y > y`}</M> means <M>{r`-\ln X > y`}</M>, so <M>{r`\ln X < -y`}</M>, so <M>{r`X < e^{-y}`}</M>. And for a uniform <M>{r`X`}</M> on 0 to 1, <M>{r`P(X < t)`}</M> is just <M>{r`t`}</M>.</>}
        steps={[
          { do: <><M>{r`-\ln X`}</M> is above <M>{r`y`}</M> exactly if <M>{r`X`}</M> is below <M>{r`e^{-y}`}</M>. Translate it that way.</>, math: r`P(Y > y) = P(X < e^{-y}) = e^{-y}` },
          { do: <>Put in <M>{r`y = 2`}</M>.</>, math: r`e^{-2} \approx 0.1353` },
          { do: <>The CDF is <M>{r`1 - e^{-y}`}</M>, and its slope is the density.</>, math: r`f(y) = e^{-y}` },
          { do: <>Put in <M>{r`y = 1`}</M>.</>, math: r`e^{-1} \approx 0.3679` },
        ]}
        check={<>So <M>{r`Y`}</M> is exponential with mean 1. This is how a computer makes random waiting times: it draws a uniform number and takes minus its logarithm. A plausibility test: <M>{r`Y > 2`}</M> needs <M>{r`X`}</M> below 0.135, and that has the chance 0.135.</>}
      />
    ),
  },
  {
    id: "de-b3", band: 2, many: true,
    statement: <><M>X</M> has a continuous density <M>f</M>. Which are always true?</>,
    options: opts(<><M>{r`f(x)`}</M> may be larger than 1</>, <M>{r`P(X = 3) = f(3)`}</M>, <M>{r`P(X \le 3) = P(X < 3)`}</M>, <>the density of <M>{r`2X`}</M> at <M>{r`2x`}</M> is <M>{r`\tfrac12 f(x)`}</M></>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>The density is a <strong>height</strong>, and a probability is an <strong>area</strong>. A single point has no width, so its area is 0. And if you stretch a distribution, its height must fall so that the area stays 1.</>}
        choices={[
          <>A narrow distribution has to be tall. The uniform on 0 to 0.1 has the height 10.</>,
          <><M>{r`P(X = 3) = 0`}</M>, since one point has no area. <M>{r`f(3)`}</M> is a height.</>,
          <>The two differ only by the point 3, and that has probability 0.</>,
          <>Doubling spreads the same area over twice the width, so the height is halved.</>,
        ]}
        right="A, C, D"
        check={<>For D take the uniform on 0 to 1 with the height 1. <M>{r`2X`}</M> is uniform on 0 to 2, with the height <M>{r`\tfrac12`}</M>. The value at <M>{r`2x`}</M> is half of the value at <M>{r`x`}</M>.</>}
      />
    ),
  },
  {
    id: "de-b4", band: 2,
    statement: <>The density of <M>X</M> is <M>{r`\tfrac12e^{-|x|}`}</M> for every real <M>x</M>. Find <M>{r`P(|X| > 1)`}</M> to four decimal places, and the
      variance.</>,
    answer: r`0.3679,\ \ 2`, verify: "0.3679, 2",
    solution: (
      <Solve
        idea={<><M>{r`|x|`}</M> makes the density symmetric about 0: two exponential halves back to back. So work out the right half and double it. The mean is 0 by symmetry, and then the variance is simply <M>{r`E[X^2]`}</M>.</>}
        steps={[
          { do: <>The density is the same on both sides. So take the right side twice.</>, math: r`2\int_1^\infty \frac12e^{-x}\,dx = \left[-e^{-x}\right]_1^\infty = e^{-1} \approx 0.3679` },
          { do: <><M>{r`E[X^2]`}</M>, again twice the right half.</>, math: r`\int_0^\infty x^2e^{-x}\,dx = 2! = 2` },
          { do: <>The mean is 0, so the variance is</>, math: r`2 - 0^2 = 2` },
        ]}
        check={<><M>{r`|X|`}</M> has the density <M>{r`e^{-x}`}</M> on the positive half, so it’s exponential with mean 1. For that one <M>{r`P(> 1) = e^{-1}`}</M> and <M>{r`E[\text{square}] = 2`}</M>. Both agree. This density is called the Laplace distribution, and it’s behind the lasso.</>}
      />
    ),
  },
  {
    id: "de-b5", band: 2,
    statement: <>The density of <M>X</M> is <M>{r`2x`}</M> on 0 to 1. Find <M>{r`P(X > \tfrac12 \mid X > \tfrac14)`}</M>. Given that{" "}
      <M>{r`X < \tfrac12`}</M>, what is its mean?</>,
    answer: r`\tfrac45,\ \ \tfrac13`, verify: "4/5, 1/3",
    solution: (
      <Solve
        idea={<>A condition cuts the density off and rescales what’s left so that its area is 1 again. For a probability, just divide: area of what you want by area of what you know. The CDF here is <M>{r`F(x) = x^2`}</M>.</>}
        steps={[
          { do: <><M>{r`P(X > \tfrac12)`}</M> and <M>{r`P(X > \tfrac14)`}</M>.</>, math: r`1 - \frac14 = \frac34, \qquad 1 - \frac{1}{16} = \frac{15}{16}` },
          { do: <>Above <M>{r`\frac12`}</M> is a part of above <M>{r`\frac14`}</M>. So divide the two chances.</>, math: r`\frac34 : \frac{15}{16} = \frac34 \cdot \frac{16}{15} = \frac45` },
          { do: <>Given <M>{r`X < \tfrac12`}</M>: the area there is <M>{r`\tfrac14`}</M>. Divide the density by it.</>, math: r`2x : \frac14 = 8x \quad \text{on } 0 \text{ to } \frac12` },
          { do: <>For the mean, multiply <M>{r`x`}</M> by the new density, <M>{r`8x`}</M>, and integrate.</>, math: r`\int_0^{1/2} x \cdot 8x\,dx = \left[\frac{8x^3}{3}\right]_0^{1/2} = \frac83 \cdot \frac18 = \frac13` },
        ]}
        check={<>The density <M>{r`8x`}</M> on 0 to <M>{r`\tfrac12`}</M> is a triangle that rises to the right. A triangle like that balances two thirds of the way along: <M>{r`\tfrac23 \cdot \tfrac12 = \tfrac13`}</M>.</>}
      />
    ),
  },
  {
    id: "de-b6", band: 2, many: true,
    statement: <>Which of these are the CDF of some random variable? (Each is 0 to the left of 0.)</>,
    options: opts(<><M>{r`1 - e^{-x^2}`}</M> for <M>{r`x \ge 0`}</M></>, <><M>{r`\dfrac{x}{1 + x}`}</M> for <M>{r`x \ge 0`}</M></>, <><M>{r`x(3 - 2x)`}</M> for <M>{r`0 \le x \le 1`}</M>, and then 1</>, <><M>{r`\sin x`}</M> for <M>{r`0 \le x \le \tfrac\pi2`}</M>, and then 1</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>A CDF collects probability from left to right. So it starts at 0, <strong>never goes down</strong>, and ends at 1. It may take for ever to get to 1. To test “never goes down”, look at the slope: it mustn’t be negative anywhere.</>}
        choices={[
          <>It’s 0 at 0, the slope <M>{r`2xe^{-x^2}`}</M> is never negative, and it goes to 1.</>,
          <>It’s 0 at 0, the slope <M>{r`\tfrac{1}{(1 + x)^2}`}</M> is positive, and it creeps up to 1.</>,
          <>At 1 it’s <M>{r`1 \cdot (3 - 2) = 1`}</M>, fine. But the slope <M>{r`3 - 4x`}</M> is negative beyond <M>{r`\tfrac34`}</M>. At <M>{r`\tfrac34`}</M> it has reached <M>{r`\tfrac34 \cdot \tfrac32 = 1.125`}</M>, and then it comes back down.</>,
          <>A CDF starts at 0, never falls and ends at 1. The sine rises from 0 to 1 between 0 and <M>{r`\tfrac\pi2`}</M>, and after that it stays at 1. So it is one.</>,
        ]}
        right="A, B, D"
        check={<>A value of 1.125 alone rules C out: no probability is above 1. The slope of a CDF is the density, and a density can’t be negative.</>}
      />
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
      <Solve
        idea={<>The longer piece is at least half of the stick and at most all of it. Every length in that range is equally likely, because it comes from two break points, one near each end. So it’s uniform on <M>{r`\tfrac12`}</M> to 1. For the second question, look directly at where the break must be.</>}
        steps={[
          { do: <>The average of a uniform is the middle.</>, math: r`\frac12\left(\frac12 + 1\right) = \frac34` },
          { do: <>One piece is more than twice as long as the other if the shorter one is below <M>{r`\tfrac13`}</M>. So the break is in the first third or in the last third.</>, math: r`\frac13 + \frac13 = \frac23` },
        ]}
        check={<>Get the second from the first: “longer than <M>{r`\tfrac23`}</M>” for a uniform on <M>{r`\tfrac12`}</M> to 1. The good part is <M>{r`\tfrac13`}</M> long, the whole range <M>{r`\tfrac12`}</M>: <M>{r`\tfrac13 : \tfrac12 = \tfrac23`}</M>.</>}
      />
    ),
  },
  {
    id: "de-c2", band: 3,
    statement: <><M>{r`P(X > x) = \dfrac{1}{(1 + x)^3}`}</M> for <M>{r`x \ge 0`}</M>. Find the mean and the variance of <M>X</M>.</>,
    hints: [<span key="1">You can get both without ever finding the density.</span>, <span key="2">For a variable that can&rsquo;t be negative, <M>{r`E[X] = \int P(X > x)\,dx`}</M> and <M>{r`E[X^2] = \int 2x\,P(X > x)\,dx`}</M>.</span>],
    answer: r`\tfrac12,\ \ \tfrac34`, verify: "1/2, 3/4",
    technique: "integrate the tail, not the density",
    solution: (
      <Solve
        idea={<>You’re given the <strong>tail</strong> <M>{r`P(X > x)`}</M>, and for positive variables there’s a short way: the mean is the integral of the tail. For the square there’s a similar one: <M>{r`E[X^2] = \int_0^\infty 2x\,P(X > x)\,dx`}</M>. So you never need the density.</>}
        steps={[
          { do: <>For a variable that’s never negative, the mean is the area under <M>{r`P(X > x)`}</M>.</>, math: r`\int_0^\infty \frac{1}{(1 + x)^3}\,dx = \left[-\frac{1}{2(1 + x)^2}\right]_0^\infty = \frac12` },
          { do: <>For the square, put <M>{r`u = 1 + x`}</M>, so <M>{r`x = u - 1`}</M>, with <M>{r`u`}</M> from 1 on.</>, math: r`\int_1^\infty \frac{2(u - 1)}{u^3}\,du = \int_1^\infty \left(\frac{2}{u^2} - \frac{2}{u^3}\right)du` },
          { do: <>Put in the ends and subtract.</>, math: r`2 - 1 = 1` },
          { do: <>The variance is the mean of the square minus the squared mean.</>, math: r`1 - \left(\frac12\right)^2 = \frac34` },
        ]}
        check={<>Where does the rule for the mean come from? <M>{r`X`}</M> is the length from 0 to <M>{r`X`}</M>. Add up all tiny steps <M>{r`dx`}</M>, each counted only if <M>{r`X`}</M> gets beyond it, and take the average: that’s <M>{r`\int P(X > x)\,dx`}</M>. For a check, the exponential with tail <M>{r`e^{-x}`}</M> gives <M>{r`\int e^{-x}dx = 1`}</M>, its mean.</>}
      />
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
      <Solve
        idea={<>Don’t look for the density. Ask for the tail: when is the point more than <M>{r`d`}</M> away from every side? Then it lies in a smaller square, with a border of width <M>{r`d`}</M> cut off all round. Its side is <M>{r`1 - 2d`}</M>.</>}
        steps={[
          { do: <>The tail is the area of the small square.</>, math: r`P(D > d) = (1 - 2d)^2, \qquad 0 \le d \le \frac12` },
          { do: <>The mean is the integral of the tail.</>, math: r`\int_0^{1/2} (1 - 2d)^2\,dd = \left[-\frac{(1 - 2d)^3}{6}\right]_0^{1/2} = \frac16` },
          { do: <>The median: set the tail to one half.</>, math: r`1 - 2m = \frac{1}{\sqrt2} = 0.70711 \quad\Rightarrow\quad m = \frac{1 - 0.70711}{2} \approx 0.1464` },
        ]}
        check={<>The largest possible distance is <M>{r`\tfrac12`}</M>, in the middle. But most of a square’s area is close to the edge, so both numbers should be small. A border of 0.1464 leaves a square with side 0.7071 and area 0.5. Right.</>}
      />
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
      <Solve
        idea={<>Symmetric about 2 means that the left side is the mirror image of the right side. So everything balances at 2, and each side has half of the area. But symmetry says nothing about <strong>where the hill is</strong>: there can be two hills, left and right.</>}
        choices={[
          <>Every value on one side is balanced by its mirror image on the other. The balance point is 2.</>,
          <>A median splits the area into two halves. Left of 2 and right of 2 there’s the same area, one half each. So 2 is a median.</>,
          <>Take two equal hills, one at 0 and one at 4. That’s symmetric about 2, and 2 is the lowest place between them.</>,
          <>The area to the left of <M>{r`2 - t`}</M> equals the area to the right of <M>{r`2 + t`}</M>, so <M>{r`F(2 - t) = 1 - F(2 + t)`}</M>.</>,
        ]}
        right="A, B, D"
        check={<>Put <M>{r`t = 0`}</M> into D: <M>{r`2F(2) = 1`}</M>, so <M>{r`F(2) = \tfrac12`}</M>. That’s B. And the uniform on 1 to 3 passes A, B and D, but has no single highest point at all.</>}
      />
    ),
  },
];
