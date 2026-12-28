import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for support-vector-machines/by-hand. Recomputed in scripts/alg_cases/svm.py.
const r = String.raw;

export const MARGIN_PROBLEMS: Problem[] = [
  {
    id: "sm-a1", band: 1,
    statement: <>A street has <M>{r`\mathbf w = (3, 4)`}</M> and <M>{r`b = -5`}</M>, and its edges are at <M>{r`\mathbf w \cdot \mathbf x + b = \pm1`}</M>. How wide is it? And how far is the point (3, 1) from its middle line?</>,
    answer: r`0.4,\ \ 1.6`, verify: "0.4, 1.6",
    solution: (
      <Solve
        idea={<>The edges are where the expression <M>{r`\mathbf w \cdot \mathbf x + b`}</M> is +1 and −1. To turn values of the expression into <strong>distances</strong>, divide by the length of <M>{r`\mathbf w`}</M>. So the street is <M>{r`\frac{2}{|\mathbf w|}`}</M> wide.</>}
        steps={[
          { do: <>First the length of <M>{r`\mathbf w`}</M>.</>, math: r`|\mathbf w| = \sqrt{9 + 16} = 5` },
          { do: <>The two edges are <M>{r`\frac{2}{|\mathbf w|}`}</M> apart.</>, math: r`\frac25 = 0.4` },
          { do: <>The value at (3, 1), and its distance.</>, math: r`3 \cdot 3 + 4 \cdot 1 - 5 = 8, \qquad \frac85 = 1.6` },
        ]}
        check={<>An edge has the value 1, so the distance <M>{r`\frac15 = 0.2`}</M>. The point has the value 8, so it’s 8 times as far: 1.6. It fits.</>}
      />
    ),
  },
  {
    id: "sm-a2", band: 1,
    statement: <>There&rsquo;s one positive point, (6, 2), and one negative point, (0, 2). How wide is the widest street? Find its <M>{r`\mathbf w`}</M> (both entries) and <M>b</M>, with the edges at ±1.</>,
    answer: r`6,\ \ (\tfrac13, 0),\ \ -1`, verify: "6, 1/3, 0, -1",
    solution: (
      <Solve
        idea={<>With only one point in each class, the widest street stands <strong>across</strong> the connection of the two. So its width is their distance, <M>{r`\mathbf w`}</M> points from the negative to the positive point, and the middle lies halfway.</>}
        steps={[
          { do: <>With one point on each side, the street fills the whole distance between them.</>, math: r`6` },
          { do: <>The length of <M>{r`\mathbf w`}</M>.</>, math: r`\frac{2}{6} = \frac13 \quad\Rightarrow\quad \mathbf w = \left(\frac13, 0\right)` },
          { do: <>In the middle, at (3, 2), the value is 0.</>, math: r`\frac13 \cdot 3 + b = 0 \quad\Rightarrow\quad b = -1` },
        ]}
        check={<>At (6, 2): <M>{r`2 - 1 = 1`}</M>. At (0, 2): <M>{r`0 - 1 = -1`}</M>. Both points stand exactly on their edges.</>}
      />
    ),
  },
  {
    id: "sm-a3", band: 1, many: true,
    statement: <>A line separates two classes, and you find the widest street (no violations allowed). Which are true?</>,
    options: opts(<>Every support vector lies on an edge of the street.</>, <>If you delete all points that aren&rsquo;t support vectors, the street stays the same.</>, <>There&rsquo;s always exactly one support vector in each class.</>, <>No training point lies inside the street.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>The widest street is <strong>held</strong> by the points on its edges, the support vectors. The others stand further away and could be anywhere behind them. Look for each claim at which points really matter.</>}
        choices={[
          <>The street gets wider until it touches some points and can’t go on. The points it touches are the support vectors. So they lie exactly on its edges.</>,
          <>The others don’t hold anything. Their conditions aren’t tight.</>,
          <>Often one point faces two of the other class. For the positives (0, 1) and (4, 1) and the negative (2, 0) all three hold it.</>,
          <>No violations are allowed, so everybody stands on the edge or behind it.</>,
        ]}
        right="A, B, D"
        check={<>At least one in each class there always is. If only one side were held, you could push the street over to the other side and widen it.</>}
      />
    ),
  },
  {
    id: "sm-a4", band: 1,
    statement: <>Three points have the values <M>{r`f(\mathbf x) = 1.5`}</M>, 0.2 and 0.5. The first two are positive, the third is negative. What&rsquo;s the slack of each, that is, <M>{r`\max(0,\ 1 - y\,f(\mathbf x))`}</M>?</>,
    answer: r`0,\ \ 0.8,\ \ 1.5`, verify: "0, 0.8, 1.5",
    solution: (
      <Solve
        idea={<>The <strong>slack</strong> says by how much a point misses its condition <M>{r`y \cdot f(\mathbf x) \ge 1`}</M>. First multiply the value by the label, then see what’s missing to 1. If nothing is missing, it’s 0.</>}
        steps={[
          { do: <>Multiply each value by its label. What’s missing to 1 is the slack.</>, why: <><RowTable cols="label f y·f missing slack" rows="+ 1.5 1.5 nothing 0 | + 0.2 0.2 0.8 0.8 | − 0.5 -0.5 1.5 1.5" /><MathBlock tight>{r`0, \quad 0.8, \quad 1.5`}</MathBlock></> },
        ]}
        check={<>The first is behind its edge. The second is on the right side, but <strong>inside</strong> the street. The third is on the wrong side: that’s what a slack above 1 means.</>}
      />
    ),
  },
  {
    id: "sm-a5", band: 1, many: true,
    statement: <>In <M>{r`\tfrac12|\mathbf w|^2 + C\sum\xi_i`}</M>, you raise <M>C</M>. Which are true?</>,
    options: opts(<>Violations become more expensive.</>, <>The street never gets wider.</>, <>More training points stand inside the street.</>, <>If a line separates the classes, then for large enough <M>C</M> you get the street without violations.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>The goal has two parts: a wide street (short <M>{r`\mathbf w`}</M>) and little slack. C is the <strong>price of slack</strong>. If C rises, the balance moves towards fewer violations, at the cost of the width.</>}
        choices={[
          <>C is the price of one unit of slack. If the price goes up, every violation costs more, and the method tries harder to avoid them.</>,
          <>Less slack is paid for with a longer <M>{r`\mathbf w`}</M>, so a narrower street, or the same.</>,
          <>That’s what happens when you <strong>lower</strong> C. A slack gets cheaper then, so the method allows more points inside the street.</>,
          <>If a street without violations exists, its cost has no slack in it. Make C large enough, and every solution with slack is more expensive than that. So it wins.</>,
        ]}
        right="A, B, D"
        check={<>Careful, C works the other way round than <M>{r`\lambda`}</M> in ridge regression: a <strong>large</strong> C means little regularisation.</>}
      />
    ),
  },
  {
    id: "sm-b1", band: 2,
    statement: <>The negative points are (0, 0) and (3, 0), and the positive one is (1, 2). Find the width of the widest street, <M>{r`\mathbf w`}</M> (both entries), <M>b</M>, and the dual weights <M>{r`\alpha`}</M> of (0, 0), (3, 0) and (1, 2).</>,
    answer: r`2,\ \ (0, 1),\ \ -1,\ \ \tfrac13,\ \tfrac16,\ \tfrac12`, verify: "2, 0, 1, -1, 1/3, 1/6, 1/2",
    solution: (
      <Solve
        idea={<>The street is held by the nearest places of the two classes. The nearest place to (1, 2) on the connection of the two negatives is straight below, at (1, 0). So the street lies level. The dual weights then share out who holds how much.</>}
        steps={[
          { do: <>The negatives lie on the x axis, and the positive point is 2 above it. The widest street fills that gap.</>, math: r`2` },
          { do: <><M>{r`\mathbf w`}</M> points upwards with the length <M>{r`\frac22 = 1`}</M>. The middle is at height 1.</>, math: r`\mathbf w = (0, 1), \qquad b = -1` },
          { do: <>The positive point carries <M>{r`\frac{2}{\text{distance}^2}`}</M>.</>, math: r`\frac{2}{4} = \frac12` },
          { do: <>The negatives share the same amount. (1, 0) is <M>{r`\frac23`}</M> of (0, 0) and <M>{r`\frac13`}</M> of (3, 0).</>, math: r`\frac23 \cdot \frac12 = \frac13, \qquad \frac13 \cdot \frac12 = \frac16` },
        ]}
        check={<><M>{r`\mathbf w = \frac12 (1, 2) - \frac13 (0, 0) - \frac16 (3, 0) = (0, 1)`}</M>. And all three weights add up to 1, which is <M>{r`|\mathbf w|^2`}</M>. As it must be.</>}
      />
    ),
  },
  {
    id: "sm-b2", band: 2,
    statement: <>The dual weights are <M>{r`\tfrac12`}</M> for the positive points (0, 4) and (4, 0), 1 for the negative point (1, 1), and 0 for all others. Find <M>{r`\mathbf w`}</M> (both entries), <M>b</M>, and the squared width of the street.</>,
    answer: r`(1, 1),\ \ -3,\ \ 2`, verify: "1, 1, -3, 2",
    solution: (
      <Solve
        idea={<>From the dual weights you get <M>{r`\mathbf w`}</M> directly: add “weight times label times point” over all support vectors. Then b follows from any support vector, because its value is exactly +1 or −1.</>}
        steps={[
          { do: <>Add up the points, each with its dual weight and its label.</>, math: r`\frac12 (0, 4) + \frac12 (4, 0) - 1 \cdot (1, 1) = (2 - 1, 2 - 1) = (1, 1)` },
          { do: <>b, from (0, 4), whose value is 1.</>, math: r`0 + 4 + b = 1 \quad\Rightarrow\quad b = -3` },
          { do: <>The width is <M>{r`\frac{2}{|\mathbf w|}`}</M>, so its square is</>, math: r`\frac{4}{|\mathbf w|^2} = \frac42 = 2` },
        ]}
        check={<>The negative point (1, 1): <M>{r`1 + 1 - 3 = -1`}</M>. Right. And the weights add up to <M>{r`\frac12 + \frac12 + 1 = 2 = |\mathbf w|^2`}</M>.</>}
      />
    ),
  },
  {
    id: "sm-b3", band: 2, many: true,
    statement: <>Which of these are valid kernels, so <M>{r`K(\mathbf x, \mathbf z)`}</M> is a dot product <M>{r`\varphi(\mathbf x) \cdot \varphi(\mathbf z)`}</M> in some space?</>,
    options: opts(<M>{r`\mathbf x \cdot \mathbf z`}</M>, <M>{r`(\mathbf x \cdot \mathbf z + 1)^3`}</M>, <M>{r`-\mathbf x \cdot \mathbf z`}</M>, <M>{r`2\,\mathbf x \cdot \mathbf z + e^{-|\mathbf x - \mathbf z|^2}`}</M>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>A <strong>kernel</strong> must be a dot product in some space. So for <M>{r`\mathbf z = \mathbf x`}</M> it can never be negative: that’s a squared length. And from kernels you get new ones by adding, multiplying, and multiplying by positive numbers.</>}
        choices={[
          <>Take <M>{r`\varphi(\mathbf x) = \mathbf x`}</M>, so change nothing. Then the kernel is simply the dot product itself. That’s the linear kernel.</>,
          <>A sum with the constant 1, and a power: products of kernels.</>,
          <>For <M>{r`\mathbf z = \mathbf x`}</M> it’s <M>{r`-|\mathbf x|^2`}</M>. A squared length can’t be negative.</>,
          <>Twice a kernel is a kernel, and so is the sum of two kernels. The first part is twice the dot product, the second is the Gaussian kernel. So the sum is one as well.</>,
        ]}
        right="A, B, D"
        check={<>The general test: for any points, the matrix of all <M>{r`K(\mathbf x_i, \mathbf x_j)`}</M> must be symmetric and positive semidefinite. For C even the 1 by 1 matrix fails.</>}
      />
    ),
  },
  {
    id: "sm-b4", band: 2,
    statement: <>Let <M>{r`K(\mathbf x, \mathbf z) = (\mathbf x \cdot \mathbf z)^2`}</M>, <M>{r`\mathbf x = (1, 2)`}</M> and <M>{r`\mathbf z = (3, 1)`}</M>. Find <M>{r`K(\mathbf x, \mathbf z)`}</M>, and the squared distance of the two points in the space of the kernel.</>,
    answer: r`25,\ \ 75`, verify: "25, 75",
    solution: (
      <Solve
        idea={<>You don’t need to know the space. A squared distance can be multiplied out: <M>{r`|\varphi(\mathbf x) - \varphi(\mathbf z)|^2`}</M> consists only of dot products, and each of them is a value of K.</>}
        steps={[
          { do: <>Take the dot product, and square it.</>, math: r`\mathbf x \cdot \mathbf z = 3 + 2 = 5, \qquad K = 25` },
          { do: <>With themselves: <M>{r`\mathbf x \cdot \mathbf x = 5`}</M> and <M>{r`\mathbf z \cdot \mathbf z = 10`}</M>.</>, math: r`K(\mathbf x, \mathbf x) = 25, \qquad K(\mathbf z, \mathbf z) = 100` },
          { do: <>The squared distance in the new space: <M>{r`K(x, x) - 2K(x, z) + K(z, z)`}</M>.</>, math: r`25 - 2 \cdot 25 + 100 = 75` },
        ]}
        check={<>Here you can write <M>{r`\varphi`}</M> down: <M>{r`(x_1^2, \sqrt2 x_1 x_2, x_2^2)`}</M>. That’s <M>{r`(1, 2\sqrt2, 4)`}</M> and <M>{r`(9, 3\sqrt2, 1)`}</M>. The squared differences are 64, 2 and 9, together 75.</>}
      />
    ),
  },
  {
    id: "sm-b5", band: 2,
    statement: <>The negative point is (0, 0), and the positive ones are (4, 0) and (6, 0). How wide is the widest street? Then (4, 0) moves to (8, 0). How wide is it now? Then it moves to (5, 3). What&rsquo;s the squared width now?</>,
    answer: r`4,\ \ 6,\ \ 32.4`, verify: "4, 6, 32.4",
    solution: (
      <Solve
        idea={<>With a single negative point at the origin, the street is as wide as the distance from it to the <strong>nearest place</strong> of the positive class. That can be a point, or a place on the connection of two points.</>}
        steps={[
          { do: <>First: (4, 0) is the nearest.</>, math: r`4` },
          { do: <>After the move: (6, 0) is the nearest. The other one doesn’t matter.</>, math: r`6` },
          { do: <>With (5, 3) and (6, 0): the line through both is <M>{r`3x + y = 18`}</M>. Its distance from the origin, squared.</>, math: r`\frac{18^2}{3^2 + 1^2} = \frac{324}{10} = 32.4` },
        ]}
        check={<>Does the foot of the perpendicular lie <strong>between</strong> the two points? It’s <M>{r`\frac{18}{10} (3, 1) = (5.4, 1.8)`}</M>. Yes. So both points hold the street now, and it’s a bit narrower than 6: <M>{r`\sqrt{32.4} \approx 5.7`}</M>.</>}
      />
    ),
  },
  {
    id: "sm-b6", band: 2, many: true,
    statement: <>In the solution with slack, every point has a dual weight <M>{r`0 \le \alpha_i \le C`}</M>. Which are true?</>,
    options: opts(<>A point strictly outside the street, on its right side, has <M>{r`\alpha_i = 0`}</M>.</>, <>A point with <M>{r`0 < \alpha_i < C`}</M> lies exactly on its edge of the street.</>, <>Every point with <M>{r`\alpha_i = C`}</M> is on the wrong side of the middle line.</>, <>The weights of the positive points add up to as much as those of the negative points.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>The dual weight says how hard a point <strong>pulls</strong> on the street. It lies between 0 and C. Three cases: 0 (doesn’t touch it), in between (stands exactly on the edge), C (pulls as hard as it may, and usually has slack).</>}
        choices={[
          <>Such a point is on the right side and doesn’t touch the street. You could take it away, and the street would stay as it is. So it doesn’t pull, and its weight is 0.</>,
          <>It holds it, and hasn’t reached the limit. So it needs no slack.</>,
          <>It may also stand inside the street on the <strong>right</strong> side, with a slack below 1.</>,
          <>The solution has to fulfil <M>{r`\sum \alpha_i y_i = 0`}</M>. Positive points count with +1 and negative ones with −1, so both sides must add up to the same.</>,
        ]}
        right="A, B, D"
        check={<>So C is the most that a single point may pull. That’s why one wild outlier can’t turn the whole street when C is small.</>}
      />
    ),
  },
  {
    id: "sm-b7", band: 2,
    statement: <>There are two candidates. P has <M>{r`|\mathbf w| = 2`}</M> and no slack. Q has <M>{r`|\mathbf w| = 1`}</M> and the total slack 1.2. The goal is to make <M>{r`\tfrac12|\mathbf w|^2 + C\sum\xi_i`}</M> small. What does each cost for <M>{r`C = 1`}</M>, P first? For which <M>C</M> do both
      cost the same?</>,
    answer: r`2,\ \ 1.7,\ \ 1.25`, verify: "2, 1.7, 1.25",
    solution: (
      <Solve
        idea={<>Put both candidates into the goal: half the squared length of <M>{r`\mathbf w`}</M> plus C times the slack. P is strict and narrow, Q is wide and allows violations. Which is better depends on the price C.</>}
        steps={[
          { do: <>With C = 1, put both candidates into the goal.</>, math: r`P: \ \frac12 \cdot 4 + 0 = 2, \qquad Q: \ \frac12 \cdot 1 + 1.2 = 1.7` },
          { do: <>They cost the same where the two expressions are equal. Solve for C.</>, math: r`2 = 0.5 + 1.2C \quad\Rightarrow\quad C = \frac{1.5}{1.2} = 1.25` },
        ]}
        check={<>Q’s street is twice as wide: <M>{r`\frac21 = 2`}</M> against <M>{r`\frac22 = 1`}</M>. For C below 1.25 that’s worth the slack, above it isn’t. At C = 1 Q must win, and it does.</>}
      />
    ),
  },
  {
    id: "sm-b8", band: 2,
    statement: <>A machine with the Gaussian kernel <M>{r`K(x, z) = e^{-\gamma(x - z)^2}`}</M> and <M>{r`\gamma = \ln 2`}</M> has two support vectors on a line: <M>{r`x = 0`}</M> (positive) and <M>{r`x = 2`}</M> (negative). Both have <M>{r`\alpha = 1`}</M>, and <M>{r`b = 0`}</M>. Find <M>f</M> at 1, at 0
      and at 3.</>,
    answer: r`0,\ \ \tfrac{15}{16},\ \ -\tfrac{255}{512}`, verify: "0, 15/16, -255/512",
    solution: (
      <Solve
        idea={<>With a kernel, f is a sum over the support vectors: weight times label times K. Here <M>{r`\gamma = \ln 2`}</M> makes it easy: <M>{r`e^{-\ln 2 \cdot d^2} = 2^{-d^2}`}</M>. So each support vector is loud nearby and quickly silent.</>}
        steps={[
          { do: <>So <M>{r`f(x) = 2^{-x^2} - 2^{-(x - 2)^2}`}</M>.</> },
          { do: <>At 1, both support vectors are 1 away, so they cancel.</>, math: r`\frac12 - \frac12 = 0` },
          { do: <>At 0, the first is 0 away and the second 2.</>, math: r`1 - 2^{-4} = \frac{15}{16}` },
          { do: <>At 3, the first is 3 away and the second 1.</>, math: r`2^{-9} - 2^{-1} = \frac{1}{512} - \frac{256}{512} = -\frac{255}{512}` },
        ]}
        check={<>The signs fit: near the positive one it’s positive, near the negative one negative, and in the middle 0. At x = 100 it’s almost 0: far away, the machine has no opinion except b.</>}
      />
    ),
  },
  {
    id: "sm-c1", band: 3,
    statement: <>The positive points are (3, 3), (5, 2) and (2, 5), and the negative ones (0, 0), (1, −1) and (−1, 1). Find the squared width of the widest street, <M>{r`\mathbf w`}</M> (both entries) and <M>b</M>.</>,
    hints: [<span key="1">Draw the points. In which direction do the two groups face each other?</span>, <span key="2">Work out <M>{r`x + y`}</M> for each of the six. If your guess gives a gap, and the nearest points face each other squarely, it&rsquo;s the best one.</span>],
    answer: r`18,\ \ (\tfrac13, \tfrac13),\ \ -1`, verify: "18, 1/3, 1/3, -1",
    technique: "guess the direction, then prove it with one pair",
    solution: (
      <Solve
        idea={<>Look at the points before you calculate. The sum <M>{r`x + y`}</M> is 6, 7 and 7 for the positives, and 0 for all three negatives. So the direction (1, 1) separates them. The nearest pair is (3, 3) and (0, 0), and its connection points exactly that way.</>}
        steps={[
          { do: <>The squared width: no street can be wider than the distance of two opposite points, and this one is that wide.</>, math: r`3^2 + 3^2 = 18` },
          { do: <><M>{r`\mathbf w`}</M> is <M>{r`\frac{2}{18}`}</M> times the connection.</>, math: r`\frac{2}{18} (3, 3) = \left(\frac13, \frac13\right)` },
          { do: <>At (0, 0) the value is −1.</>, math: r`b = -1` },
        ]}
        check={<>(3, 3): <M>{r`2 - 1 = 1`}</M>. The other positives: <M>{r`\frac73 - 1 = \frac43`}</M>, further away. All three negatives give −1, but the street would be the same with (0, 0) alone.</>}
      />
    ),
  },
  {
    id: "sm-c2", band: 3,
    statement: <>The widest street for some data is 6 wide. Now you multiply all coordinates by 2. How wide is the new street? What are the new length of <M>{r`\mathbf w`}</M> and the new sum of all <M>{r`\alpha_i`}</M>?</>,
    hints: [<span key="1">You don&rsquo;t need the data. Both other numbers follow from the width.</span>, <span key="2"><M>{r`|\mathbf w| = 2/\text{width}`}</M>, and the <M>{r`\alpha_i`}</M> add up to <M>{r`|\mathbf w|^2`}</M>.</span>],
    answer: r`12,\ \ \tfrac16,\ \ \tfrac1{36}`, verify: "12, 1/6, 1/36",
    technique: "everything follows from the width",
    solution: (
      <Solve
        idea={<>Enlarge the picture by 2, and the street is twice as wide. The length of <M>{r`\mathbf w`}</M> is 2 divided by the width. And the sum of all dual weights is always <M>{r`|\mathbf w|^2`}</M>.</>}
        steps={[
          { do: <>If all coordinates double, all distances double too.</>, math: r`2 \cdot 6 = 12` },
          { do: <>The width is <M>{r`\frac{2}{|\mathbf w|}`}</M>. So the length is 2 divided by the width.</>, math: r`|\mathbf w| = \frac{2}{12} = \frac16` },
          { do: <>For the widest street, the dual weights add up to <M>{r`|\mathbf w|^2`}</M>.</>, math: r`\left(\frac16\right)^2 = \frac{1}{36}` },
        ]}
        check={<>Before they were <M>{r`\frac13`}</M> and <M>{r`\frac19`}</M>. So <M>{r`\mathbf w`}</M> was halved and the weights divided by 4. If you stretch only <strong>one</strong> feature, none of this holds, and the street can turn. So scale the features first.</>}
      />
    ),
  },
  {
    id: "sm-c3", band: 3, many: true,
    statement: <>You have the widest street without violations. Then one training point is added or deleted, and you compute it again (it still exists). Which are always true?</>,
    hints: [<span key="1">A new point is one more condition. A deleted one is one condition less. What does that do to the best possible width?</span>, <span key="2">For the last one, look for an edge of the street with more points on it than it needs.</span>],
    options: opts(<>A new point outside the street, on its own side, changes nothing.</>, <>A new point can make the street wider.</>, <>If a support vector is deleted, the street can&rsquo;t get narrower.</>, <>If a point on an edge of the street is deleted, the street changes.</>),
    verify: "A, C",
    technique: "more conditions can only cost, fewer can only help",
    solution: (
      <Solve
        idea={<>Each point is a <strong>condition</strong> on the street. More conditions can only make the best width smaller or leave it. Fewer can only make it larger or leave it. Test the claims with that.</>}
        choices={[
          <>The old street still satisfies everything, and nothing better was possible before.</>,
          <>A new point is one more condition: the street has to respect it as well. A condition more can leave the width as it is or make it smaller. It can never open up new space.</>,
          <>Now there’s one condition fewer. The old street is still allowed, and perhaps a wider one is too. So the width can’t get smaller.</>,
          <>Not always. With the negatives (0, 0), (0, 2), (0, 4) and the positive (3, 2) all three negatives stand on the edge. Delete (0, 2), and the street stays.</>,
        ]}
        right="A, C"
        check={<>In general position the edges hold no spare points, and then deleting one does widen the street. It’s the word “always” that makes D false.</>}
      />
    ),
  },
  {
    id: "sm-c4", band: 3,
    statement: <>The positive points are (1, 1) and (−1, −1), the negative ones (1, −1) and (−1, 1). No line separates them. With the kernel <M>{r`(\mathbf x \cdot \mathbf z)^2`}</M> it works, and all four dual weights are equal. How large are they? And what&rsquo;s <M>f</M> at the point (2, 3)?</>,
    hints: [<span key="1">Write down <M>{r`\varphi(\mathbf x) = (x_1^2, \sqrt2x_1x_2, x_2^2)`}</M> for the four points. In which entry do they differ?</span>, <span key="2">Only in the middle one: <M>{r`\sqrt2`}</M> for the positives, <M>{r`-\sqrt2`}</M> for the negatives. So how wide is the street there?</span>],
    answer: r`\tfrac18,\ \ 6`, verify: "1/8, 6",
    technique: "find the one new feature that separates",
    solution: (
      <Solve
        idea={<>The kernel <M>{r`(\mathbf x \cdot \mathbf z)^2`}</M> belongs to <M>{r`\varphi = (x_1^2, \sqrt2 x_1 x_2, x_2^2)`}</M>. Look where the four points go: they all have 1 in the first and last place, and in the middle <M>{r`+\sqrt2`}</M> (positives) or <M>{r`-\sqrt2`}</M> (negatives). So there they’re easy to separate.</>}
        steps={[
          { do: <>The street there is <M>{r`2\sqrt2`}</M> wide.</>, math: r`|\mathbf w| = \frac{2}{2\sqrt2} = \frac{1}{\sqrt2}, \qquad |\mathbf w|^2 = \frac12` },
          { do: <>The four equal weights add up to that.</>, math: r`\frac12 : 4 = \frac18` },
          { do: <><M>{r`f(\mathbf x) = \frac{1}{\sqrt2} \cdot \sqrt2 x_1 x_2 = x_1 x_2`}</M>.</>, math: r`f(2, 3) = 6` },
        ]}
        check={<>With the kernel directly: <M>{r`\frac18 (5^2 + 5^2 - 1^2 - 1^2) = \frac{48}{8} = 6`}</M>. The dot products of (2, 3) with the four points are 5, −5, −1 and 1. Two ways, one answer, and the second never leaves the plane.</>}
      />
    ),
  },
];
