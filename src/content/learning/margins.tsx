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
      <>
        <MathBlock>{r`|\mathbf w| = 5, \qquad \frac2{|\mathbf w|} = 0.4, \qquad \frac{|9 + 4 - 5|}5 = \frac85 = 1.6.`}</MathBlock>
        <p><strong>Check:</strong> the point has the value 8, and an edge has the value 1. So it&rsquo;s 8 times as far from the middle as the edge is, and the edge is 0.2 away.</p>
      </>
    ),
  },
  {
    id: "sm-a2", band: 1,
    statement: <>There&rsquo;s one positive point, (6, 2), and one negative point, (0, 2). How wide is the widest street? Find its <M>{r`\mathbf w`}</M> (both entries) and <M>b</M>, with the edges at ±1.</>,
    answer: r`6,\ \ (\tfrac13, 0),\ \ -1`, verify: "6, 1/3, 0, -1",
    solution: (
      <>
        <p>The widest street stands across the connection of the two points, so it&rsquo;s 6 wide. <M>{r`\mathbf w`}</M> points from the negative to the positive point, and its length is <M>{r`\tfrac26 = \tfrac13`}</M>.</p>
        <p>In the middle, at (3, 2), the value must be 0: <M>{r`1 + b = 0`}</M>.</p>
        <p><strong>Check:</strong> at (6, 2) it&rsquo;s <M>{r`2 - 1 = 1`}</M>, and at (0, 2) it&rsquo;s −1.</p>
      </>
    ),
  },
  {
    id: "sm-a3", band: 1, many: true,
    statement: <>A line separates two classes, and you find the widest street (no violations allowed). Which are true?</>,
    options: opts(<>Every support vector lies on an edge of the street.</>, <>If you delete all points that aren&rsquo;t support vectors, the street stays the same.</>, <>There&rsquo;s always exactly one support vector in each class.</>, <>No training point lies inside the street.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A and D: every point must have at least the value 1 on its own side, and the support vectors are those with exactly 1. B: the others have weight 0 in <M>{r`\mathbf w`}</M>, and their conditions aren&rsquo;t tight.</p>
        <p><strong>C</strong>: often one point faces two points of the other class, or more. For the positive points (0, 1) and (4, 1) and the negative (2, 0), all three hold the street.</p>
        <p><strong>Check:</strong> there&rsquo;s at least one in each class, though. If only one side were held, you could push the street over to the other and widen it.</p>
      </>
    ),
  },
  {
    id: "sm-a4", band: 1,
    statement: <>Three points have the values <M>{r`f(\mathbf x) = 1.5`}</M>, 0.2 and 0.5. The first two are positive, the third is negative. What&rsquo;s the slack of each, that is, <M>{r`\max(0,\ 1 - y\,f(\mathbf x))`}</M>?</>,
    answer: r`0,\ \ 0.8,\ \ 1.5`, verify: "0, 0.8, 1.5",
    solution: (
      <>
        <MathBlock>{r`1 - 1.5 < 0 \to 0, \qquad 1 - 0.2 = 0.8, \qquad 1 - (-1)(0.5) = 1.5.`}</MathBlock>
        <p><strong>Check:</strong> the second point is on the right side, but inside the street. The third one is on the wrong side. That&rsquo;s what a slack above 1 means.</p>
      </>
    ),
  },
  {
    id: "sm-a5", band: 1, many: true,
    statement: <>In <M>{r`\tfrac12|\mathbf w|^2 + C\sum\xi_i`}</M>, you raise <M>C</M>. Which are true?</>,
    options: opts(<>Violations become more expensive.</>, <>The street never gets wider.</>, <>More training points stand inside the street.</>, <>If a line separates the classes, then for large enough <M>C</M> you get the street without violations.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A is what <M>C</M> does. B: slack is dearer now, so the best answer has less slack and pays for it with a longer <M>{r`\mathbf w`}</M>, which means a narrower street (or the same one). D: at some price, no violation is worth it any more.</p>
        <p><strong>C</strong> is what happens when you <em>lower</em> <M>C</M>. Then a wide street is worth a few violations.</p>
        <p><strong>Check:</strong> <M>C</M> works the other way round than <M>{r`\lambda`}</M> in ridge regression. A large <M>C</M> means little regularisation.</p>
      </>
    ),
  },
  {
    id: "sm-b1", band: 2,
    statement: <>The negative points are (0, 0) and (3, 0), and the positive one is (1, 2). Find the width of the widest street, <M>{r`\mathbf w`}</M> (both entries), <M>b</M>, and the dual weights <M>{r`\alpha`}</M> of (0, 0), (3, 0) and (1, 2).</>,
    answer: r`2,\ \ (0, 1),\ \ -1,\ \ \tfrac13,\ \tfrac16,\ \tfrac12`, verify: "2, 0, 1, -1, 1/3, 1/6, 1/2",
    solution: (
      <>
        <p>The nearest place to (1, 2) on the connection of the two negatives is straight below, at (1, 0). So the street is 2 wide and lies level. <M>{r`\mathbf w`}</M> points up with the length <M>{r`\tfrac22 = 1`}</M>, and the middle is at height 1, so <M>{r`b = -1`}</M>.</p>
        <p>The positive point has <M>{r`\alpha = 2/2^2 = \tfrac12`}</M>. The negatives share the same amount. (1, 0) is <M>{r`\tfrac23(0, 0) + \tfrac13(3, 0)`}</M>, so they get <M>{r`\tfrac23 \cdot \tfrac12 = \tfrac13`}</M> and <M>{r`\tfrac13 \cdot \tfrac12 = \tfrac16`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`\mathbf w = \tfrac12(1, 2) - \tfrac13(0, 0) - \tfrac16(3, 0) = (0, 1)`}</M>, and all three add up to 1, which is <M>{r`|\mathbf w|^2`}</M>.</p>
      </>
    ),
  },
  {
    id: "sm-b2", band: 2,
    statement: <>The dual weights are <M>{r`\tfrac12`}</M> for the positive points (0, 4) and (4, 0), 1 for the negative point (1, 1), and 0 for all others. Find <M>{r`\mathbf w`}</M> (both entries), <M>b</M>, and the squared width of the street.</>,
    answer: r`(1, 1),\ \ -3,\ \ 2`, verify: "1, 1, -3, 2",
    solution: (
      <>
        <MathBlock>{r`\mathbf w = \tfrac12(0, 4) + \tfrac12(4, 0) - 1 \cdot (1, 1) = (1, 1).`}</MathBlock>
        <p>A support vector has the value ±1. For (0, 4): <M>{r`4 + b = 1`}</M>, so <M>{r`b = -3`}</M>. The width is <M>{r`2/\sqrt2`}</M>, squared 2.</p>
        <p><strong>Check:</strong> (1, 1) gives <M>{r`2 - 3 = -1`}</M>. And the weights add up to <M>{r`\tfrac12 + \tfrac12 + 1 = 2 = |\mathbf w|^2`}</M>, as they always do.</p>
      </>
    ),
  },
  {
    id: "sm-b3", band: 2, many: true,
    statement: <>Which of these are valid kernels, so <M>{r`K(\mathbf x, \mathbf z)`}</M> is a dot product <M>{r`\varphi(\mathbf x) \cdot \varphi(\mathbf z)`}</M> in some space?</>,
    options: opts(<M>{r`\mathbf x \cdot \mathbf z`}</M>, <M>{r`(\mathbf x \cdot \mathbf z + 1)^3`}</M>, <M>{r`-\mathbf x \cdot \mathbf z`}</M>, <M>{r`2\,\mathbf x \cdot \mathbf z + e^{-|\mathbf x - \mathbf z|^2}`}</M>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: <M>{r`\varphi(\mathbf x) = \mathbf x`}</M>. B: sums, products and positive multiples of kernels are kernels, and so is the constant 1. D: twice a kernel, plus the Gaussian one.</p>
        <p><strong>C</strong>: for <M>{r`\mathbf z = \mathbf x`}</M> it&rsquo;s <M>{r`-|\mathbf x|^2`}</M>. A dot product of a vector with itself is never negative.</p>
        <p><strong>Check:</strong> the general test: for any points, the matrix of all <M>{r`K(\mathbf x_i, \mathbf x_j)`}</M> must be symmetric and positive semidefinite. For C, even the 1 by 1 matrix fails.</p>
      </>
    ),
  },
  {
    id: "sm-b4", band: 2,
    statement: <>Let <M>{r`K(\mathbf x, \mathbf z) = (\mathbf x \cdot \mathbf z)^2`}</M>, <M>{r`\mathbf x = (1, 2)`}</M> and <M>{r`\mathbf z = (3, 1)`}</M>. Find <M>{r`K(\mathbf x, \mathbf z)`}</M>, and the squared distance of the two points in the space of the kernel.</>,
    answer: r`25,\ \ 75`, verify: "25, 75",
    solution: (
      <>
        <p><M>{r`\mathbf x \cdot \mathbf z = 5`}</M>, so <M>{r`K = 25`}</M>. For the distance, multiply out, and every dot product is a <M>K</M>:</p>
        <MathBlock>{r`|\varphi(\mathbf x) - \varphi(\mathbf z)|^2 = K(\mathbf x, \mathbf x) - 2K(\mathbf x, \mathbf z) + K(\mathbf z, \mathbf z) = 25 - 50 + 100 = 75.`}</MathBlock>
        <p><strong>Check:</strong> here you can also write <M>{r`\varphi`}</M> down, <M>{r`(x_1^2, \sqrt2x_1x_2, x_2^2)`}</M>. That&rsquo;s <M>{r`(1, 2\sqrt2, 4)`}</M> and <M>{r`(9, 3\sqrt2, 1)`}</M>, and <M>{r`64 + 2 + 9 = 75`}</M>.</p>
      </>
    ),
  },
  {
    id: "sm-b5", band: 2,
    statement: <>The negative point is (0, 0), and the positive ones are (4, 0) and (6, 0). How wide is the widest street? Then (4, 0) moves to (8, 0). How wide is it now? Then it moves to (5, 3). What&rsquo;s the squared width now?</>,
    answer: r`4,\ \ 6,\ \ 32.4`, verify: "4, 6, 32.4",
    solution: (
      <>
        <p>First, (4, 0) is the nearest: 4. After the move, (6, 0) is the nearest: 6. The other one doesn&rsquo;t matter.</p>
        <p>With (5, 3) and (6, 0), look at the segment between them. It lies on <M>{r`3x + y = 18`}</M>, at the distance <M>{r`18/\sqrt{10}`}</M> from the origin. Squared, that&rsquo;s <M>{r`\tfrac{324}{10} = 32.4`}</M>.</p>
        <p><strong>Check:</strong> the foot of the perpendicular is (5.4, 1.8), between the two points. The street is now held by both, and it&rsquo;s a bit narrower than 6: <M>{r`\sqrt{32.4} \approx 5.7`}</M>.</p>
      </>
    ),
  },
  {
    id: "sm-b6", band: 2, many: true,
    statement: <>In the solution with slack, every point has a dual weight <M>{r`0 \le \alpha_i \le C`}</M>. Which are true?</>,
    options: opts(<>A point strictly outside the street, on its right side, has <M>{r`\alpha_i = 0`}</M>.</>, <>A point with <M>{r`0 < \alpha_i < C`}</M> lies exactly on its edge of the street.</>, <>Every point with <M>{r`\alpha_i = C`}</M> is on the wrong side of the middle line.</>, <>The weights of the positive points add up to as much as those of the negative points.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: it doesn&rsquo;t hold the street. B: it holds it, and hasn&rsquo;t reached the limit, so it needs no slack. D is the condition <M>{r`\sum\alpha_iy_i = 0`}</M>.</p>
        <p><strong>C</strong>: it may also stand inside the street on the right side, with a slack between 0 and 1.</p>
        <p><strong>Check:</strong> so <M>C</M> is the most that a single point may pull. That&rsquo;s why one wild outlier can&rsquo;t turn the whole street when <M>C</M> is small.</p>
      </>
    ),
  },
  {
    id: "sm-b7", band: 2,
    statement: <>There are two candidates. P has <M>{r`|\mathbf w| = 2`}</M> and no slack. Q has <M>{r`|\mathbf w| = 1`}</M> and the total slack 1.2. The goal is to make <M>{r`\tfrac12|\mathbf w|^2 + C\sum\xi_i`}</M> small. What does each cost for <M>{r`C = 1`}</M>, P first? For which <M>C</M> do both
      cost the same?</>,
    answer: r`2,\ \ 1.7,\ \ 1.25`, verify: "2, 1.7, 1.25",
    solution: (
      <>
        <MathBlock>{r`P:\ \tfrac12 \cdot 4 = 2, \qquad Q:\ \tfrac12 + 1.2 = 1.7, \qquad 2 = 0.5 + 1.2C \;\Rightarrow\; C = 1.25.`}</MathBlock>
        <p><strong>Check:</strong> Q&rsquo;s street is twice as wide, 2 instead of 1. For <M>{r`C < 1.25`}</M> that&rsquo;s worth the slack, and for larger <M>C</M> it isn&rsquo;t.</p>
      </>
    ),
  },
  {
    id: "sm-b8", band: 2,
    statement: <>A machine with the Gaussian kernel <M>{r`K(x, z) = e^{-\gamma(x - z)^2}`}</M> and <M>{r`\gamma = \ln 2`}</M> has two support vectors on a line: <M>{r`x = 0`}</M> (positive) and <M>{r`x = 2`}</M> (negative). Both have <M>{r`\alpha = 1`}</M>, and <M>{r`b = 0`}</M>. Find <M>f</M> at 1, at 0
      and at 3.</>,
    answer: r`0,\ \ \tfrac{15}{16},\ \ -\tfrac{255}{512}`, verify: "0, 15/16, -255/512",
    solution: (
      <>
        <p>With this <M>{r`\gamma`}</M>, <M>{r`K = 2^{-(x - z)^2}`}</M>, and <M>{r`f(x) = 2^{-x^2} - 2^{-(x - 2)^2}`}</M>:</p>
        <MathBlock>{r`f(1) = \tfrac12 - \tfrac12 = 0, \qquad f(0) = 1 - \tfrac1{16}, \qquad f(3) = \tfrac1{512} - \tfrac12 = -\tfrac{255}{512}.`}</MathBlock>
        <p><strong>Check:</strong> each support vector is loud nearby and silent far away. At <M>{r`x = 100`}</M>, <M>f</M> is almost 0: the machine has no opinion there except <M>b</M>.</p>
      </>
    ),
  },
  {
    id: "sm-c1", band: 3,
    statement: <>The positive points are (3, 3), (5, 2) and (2, 5), and the negative ones (0, 0), (1, −1) and (−1, 1). Find the squared width of the widest street, <M>{r`\mathbf w`}</M> (both entries) and <M>b</M>.</>,
    hints: [<span key="1">Draw the points. In which direction do the two groups face each other?</span>, <span key="2">Work out <M>{r`x + y`}</M> for each of the six. If your guess gives a gap, and the nearest points face each other squarely, it&rsquo;s the best one.</span>],
    answer: r`18,\ \ (\tfrac13, \tfrac13),\ \ -1`, verify: "18, 1/3, 1/3, -1",
    technique: "guess the direction, then prove it with one pair",
    solution: (
      <>
        <p><M>{r`x + y`}</M> is 6, 7 and 7 for the positive points, and 0 for all three negative ones. The nearest pair is (3, 3) and (0, 0), and their connection points exactly in the direction (1, 1). No street can be wider than the distance of two opposite points, <M>{r`\sqrt{18}`}</M>, and
          this one is that wide.</p>
        <p>So <M>{r`\mathbf w = \frac{2(3, 3)}{18} = (\tfrac13, \tfrac13)`}</M>, and at (0, 0) the value must be −1.</p>
        <p><strong>Check:</strong> (3, 3) gives <M>{r`2 - 1 = 1`}</M>, and the other two positives <M>{r`\tfrac73 - 1 = \tfrac43`}</M>. All three negatives give −1, but the street would be the same with (0, 0) alone.</p>
      </>
    ),
  },
  {
    id: "sm-c2", band: 3,
    statement: <>The widest street for some data is 6 wide. Now you multiply all coordinates by 2. How wide is the new street? What are the new length of <M>{r`\mathbf w`}</M> and the new sum of all <M>{r`\alpha_i`}</M>?</>,
    hints: [<span key="1">You don&rsquo;t need the data. Both other numbers follow from the width.</span>, <span key="2"><M>{r`|\mathbf w| = 2/\text{width}`}</M>, and the <M>{r`\alpha_i`}</M> add up to <M>{r`|\mathbf w|^2`}</M>.</span>],
    answer: r`12,\ \ \tfrac16,\ \ \tfrac1{36}`, verify: "12, 1/6, 1/36",
    technique: "everything follows from the width",
    solution: (
      <>
        <p>The picture is enlarged, so the street is 12 wide. Then <M>{r`|\mathbf w| = \tfrac2{12} = \tfrac16`}</M>, and the sum of the weights is <M>{r`\tfrac1{36}`}</M>.</p>
        <p><strong>Check:</strong> before, they were <M>{r`\tfrac13`}</M> and <M>{r`\tfrac19`}</M>. So <M>{r`\mathbf w`}</M> was halved, and the weights were divided by 4. If you stretch only <em>one</em> feature, none of this holds, and the street can turn. So scale the features first.</p>
      </>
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
      <>
        <p>A: the old street still satisfies all conditions, and nothing better was possible before. C: the old street is still allowed, so the best one is at least as wide.</p>
        <p><strong>B</strong>: whatever is allowed with the new point was allowed without it. So the width can only fall or stay.</p>
        <p><strong>D</strong>: take the negative points (0, 0), (0, 2), (0, 4) and the positive one (3, 2). All three negatives lie on the edge. Delete (0, 0) and (0, 4), or only (0, 2), and the street stays where it is.</p>
        <p><strong>Check:</strong> in general position, the edges hold no spare points, and then deleting one does widen the street. &ldquo;Always&rdquo; is the word that makes D false.</p>
      </>
    ),
  },
  {
    id: "sm-c4", band: 3,
    statement: <>The positive points are (1, 1) and (−1, −1), the negative ones (1, −1) and (−1, 1). No line separates them. With the kernel <M>{r`(\mathbf x \cdot \mathbf z)^2`}</M> it works, and all four dual weights are equal. How large are they? And what&rsquo;s <M>f</M> at the point (2, 3)?</>,
    hints: [<span key="1">Write down <M>{r`\varphi(\mathbf x) = (x_1^2, \sqrt2x_1x_2, x_2^2)`}</M> for the four points. In which entry do they differ?</span>, <span key="2">Only in the middle one: <M>{r`\sqrt2`}</M> for the positives, <M>{r`-\sqrt2`}</M> for the negatives. So how wide is the street there?</span>],
    answer: r`\tfrac18,\ \ 6`, verify: "1/8, 6",
    technique: "find the one new feature that separates",
    solution: (
      <>
        <p>In the new space the two classes stand at <M>{r`\pm\sqrt2`}</M> along the middle axis, and nothing else differs. So the street is <M>{r`2\sqrt2`}</M> wide, <M>{r`|\mathbf w| = \tfrac2{2\sqrt2} = \tfrac1{\sqrt2}`}</M>, and the four weights add up to <M>{r`|\mathbf w|^2 = \tfrac12`}</M>. Each is <M>{r`\tfrac18`}</M>.</p>
        <p><M>{r`f(\mathbf x) = \tfrac1{\sqrt2} \cdot \sqrt2x_1x_2 = x_1x_2`}</M>, and that&rsquo;s 6 at (2, 3).</p>
        <p><strong>Check:</strong> with the kernel directly: <M>{r`\tfrac18(5^2 + 5^2 - 1^2 - 1^2) = \tfrac{48}8 = 6`}</M>. Two ways, one answer, and the second one never leaves the plane.</p>
      </>
    ),
  },
];
