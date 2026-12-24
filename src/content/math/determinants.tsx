import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/determinants. Recomputed in scripts/alg_cases/det.py.
const r = String.raw;

export const DETERMINANT_PROBLEMS: Problem[] = [
  {
    id: "dt-a1", band: 1,
    statement: <>What&rsquo;s the determinant of <M>{r`\begin{pmatrix}2&-1\\3&4\end{pmatrix}`}</M>? The matrix moves every point of a drawing with area 5. What&rsquo;s the area afterwards?</>,
    answer: r`11,\ \ 55`, verify: "11, 55",
    solution: (
      <>
        <MathBlock>{r`2 \cdot 4 - (-1) \cdot 3 = 11, \qquad 5 \cdot 11 = 55.`}</MathBlock>
        <p><strong>Check:</strong> from the first column <M>{r`(2, 3)`}</M> to the second <M>{r`(-1, 4)`}</M> you turn left. So the sign has to be plus.</p>
      </>
    ),
  },
  {
    id: "dt-a2", band: 1,
    statement: <>A slanted box has the edges <M>{r`(4, 0, 3)`}</M>, <M>{r`(7, -2, 5)`}</M> and <M>{r`(1, 0, 2)`}</M>. Write them as the columns of a matrix, in this order. What&rsquo;s its determinant, and what&rsquo;s the
      volume of the box?</>,
    answer: r`-10,\ \ 10`, verify: "-10, 10",
    solution: (
      <>
        <p>The second row is almost empty, so expand along it. The place in the middle has a plus:</p>
        <MathBlock>{r`\begin{vmatrix}4&7&1\\0&-2&0\\3&5&2\end{vmatrix} = -2\begin{vmatrix}4&1\\3&2\end{vmatrix} = -2 \cdot 5 = -10.`}</MathBlock>
        <p>The volume is the size without the sign: 10.</p>
        <p><strong>Check:</strong> list two of the edges in the other order, and the determinant is 10. The box is still the same, so its volume can&rsquo;t depend on the sign.</p>
      </>
    ),
  },
  {
    id: "dt-a3", band: 1, many: true,
    statement: <>The columns <M>{r`\mathbf a, \mathbf b, \mathbf c`}</M> have three entries each, and <M>{r`\det(\mathbf a, \mathbf b, \mathbf c) = 6`}</M>. Which of these are 6 as well?</>,
    options: opts(<M>{r`\det(\mathbf b, \mathbf c, \mathbf a)`}</M>, <M>{r`\det(\mathbf c, \mathbf b, \mathbf a)`}</M>, <M>{r`\det(\mathbf a, \mathbf b, 2\mathbf c)`}</M>, <M>{r`\det(\mathbf a, \mathbf b + 4\mathbf a, \mathbf c)`}</M>),
    verify: "A, D",
    solution: (
      <>
        <p>A takes two swaps: first <M>{r`\mathbf a`}</M> with <M>{r`\mathbf b`}</M>, then <M>{r`\mathbf a`}</M> with <M>{r`\mathbf c`}</M>. The sign changes twice. D is a slide, and a slide changes nothing.</p>
        <p><strong>B</strong> is a single swap, so it&rsquo;s −6.</p>
        <p><strong>C</strong> is 12, because one edge is twice as long.</p>
        <p><strong>Check:</strong> moving three columns round in a circle is two swaps. With four columns it&rsquo;s three swaps, and then the sign does change.</p>
      </>
    ),
  },
  {
    id: "dt-a4", band: 1,
    statement: <>For columns with three entries, <M>{r`\det(\mathbf a, \mathbf b, \mathbf c) = 2`}</M> and <M>{r`\det(\mathbf a, \mathbf b, \mathbf d) = 5`}</M>. Find <M>{r`\det(\mathbf a, \mathbf b, \mathbf c + \mathbf d)`}</M>, then{" "}
      <M>{r`\det(\mathbf a, \mathbf b, 3\mathbf c - \mathbf d)`}</M>, and then <M>{r`\det(\mathbf d, \mathbf b, \mathbf a)`}</M>.</>,
    answer: r`7,\ \ 1,\ \ -5`, verify: "7, 1, -5",
    solution: (
      <>
        <p>Two columns stay fixed, so the determinant is linear in the third:</p>
        <MathBlock>{r`2 + 5 = 7, \qquad 3 \cdot 2 - 5 = 1.`}</MathBlock>
        <p>The last one is the second determinant with <M>{r`\mathbf a`}</M> and <M>{r`\mathbf d`}</M> swapped: −5.</p>
        <p><strong>Check:</strong> <M>{r`\det(\mathbf a + \mathbf c, \mathbf b, \mathbf d)`}</M> can&rsquo;t be found from these two. It needs <M>{r`\det(\mathbf c, \mathbf b, \mathbf d)`}</M>, and nobody told you that.</p>
      </>
    ),
  },
  {
    id: "dt-a5", band: 1, many: true,
    statement: <>Which of these are right?</>,
    options: opts(<M>{r`\begin{vmatrix}2&7&1\\0&3&9\\0&0&5\end{vmatrix} = 30`}</M>, <M>{r`\begin{vmatrix}0&0&2\\0&3&0\\4&0&0\end{vmatrix} = 24`}</M>, <M>{r`\begin{vmatrix}1&2&3\\4&5&6\\2&4&6\end{vmatrix} = 0`}</M>, <M>{r`\begin{vmatrix}2&4\\6&8\end{vmatrix} = 2\begin{vmatrix}1&2\\3&4\end{vmatrix}`}</M>),
    verify: "A, C",
    solution: (
      <>
        <p>A is triangular: <M>{r`2 \cdot 3 \cdot 5 = 30`}</M>. In C the third row is twice the first, so the rows are dependent.</p>
        <p><strong>B</strong> is −24. Swap the first and the third row, and the diagonal is <M>{r`4, 3, 2`}</M>. That was one swap, so there&rsquo;s a minus.</p>
        <p><strong>D</strong> takes the 2 out of only one row, and there are two. Left <M>{r`16 - 24 = -8`}</M>, right <M>{r`2 \cdot (-2) = -4`}</M>.</p>
        <p><strong>Check:</strong> the slanted diagonal in B brings a minus for size 2 and size 3, but a plus for size 4. There it takes two swaps.</p>
      </>
    ),
  },
  {
    id: "dt-b1", band: 2,
    statement: <>Find the determinant of <M>{r`\begin{pmatrix}0&0&5&1\\1&2&7&9\\0&0&2&3\\3&4&8&5\end{pmatrix}`}</M>.</>,
    answer: "26", verify: "26",
    solution: (
      <>
        <p>There&rsquo;s a 2 by 2 block of zeros, only in pieces. Swap rows 1 and 2. Then swap rows 2 and 4. Then swap the last two:</p>
        <MathBlock>{r`-\begin{vmatrix}1&2&7&9\\3&4&8&5\\0&0&5&1\\0&0&2&3\end{vmatrix} = -\begin{vmatrix}1&2\\3&4\end{vmatrix} \cdot \begin{vmatrix}5&1\\2&3\end{vmatrix} = -(-2) \cdot 13 = 26.`}</MathBlock>
        <p>Three swaps make one minus.</p>
        <p><strong>Check:</strong> you could stop after the second swap. Then the lower block is <M>{r`\begin{vmatrix}2&3\\5&1\end{vmatrix} = -13`}</M>, and two swaps bring no minus: <M>{r`(-2)(-13) = 26`}</M>.</p>
      </>
    ),
  },
  {
    id: "dt-b2", band: 2,
    statement: <>For which two values of <M>k</M> are the columns of <M>{r`\begin{pmatrix}1&2&0&1\\2&5&1&3\\0&1&k&2\\1&1&1&k\end{pmatrix}`}</M> dependent? Give the smaller one first.</>,
    answer: r`-1,\ \ 2`, verify: "-1, 2",
    solution: (
      <>
        <p>Dependent means determinant 0. <M>{r`R_2 - 2R_1`}</M> and <M>{r`R_4 - R_1`}</M> clear the first column. Then use the new second row, <M>{r`(0, 1, 1, 1)`}</M>, to clear the second:</p>
        <MathBlock>{r`\begin{vmatrix}1&2&0&1\\0&1&1&1\\0&0&k-1&1\\0&0&2&k\end{vmatrix} = \begin{vmatrix}k-1&1\\2&k\end{vmatrix} = k^2 - k - 2 = (k + 1)(k - 2).`}</MathBlock>
        <p><strong>Check:</strong> for <M>{r`k = 2`}</M> you can name the dependence between the rows: <M>{r`R_4 = 7R_1 - 3R_2 + 2R_3`}</M>.</p>
      </>
    ),
  },
  {
    id: "dt-b3", band: 2,
    statement: <>A triangle has the corners <M>{r`(1, 2)`}</M>, <M>{r`(5, 3)`}</M> and <M>{r`(3, 8)`}</M>. What&rsquo;s its area? And what&rsquo;s the area after moving every point with{" "}
      <M>{r`\begin{pmatrix}0&2\\1&3\end{pmatrix}`}</M>?</>,
    answer: r`11,\ \ 22`, verify: "11, 22",
    solution: (
      <>
        <p>Two sides that start at the first corner: <M>{r`(4, 1)`}</M> and <M>{r`(2, 6)`}</M>.</p>
        <MathBlock>{r`\tfrac12\begin{vmatrix}4&2\\1&6\end{vmatrix} = \tfrac12 \cdot 22 = 11.`}</MathBlock>
        <p>The matrix has determinant −2. Areas double, and the triangle is turned over.</p>
        <p><strong>Check:</strong> put a 4 by 6 rectangle round the triangle and cut off three corners: <M>{r`24 - 2 - 5 - 6 = 11`}</M>.</p>
      </>
    ),
  },
  {
    id: "dt-b4", band: 2, many: true,
    statement: <><M>A</M> and <M>B</M> are 3 by 3 matrices, and both have an inverse. Which are always true?</>,
    options: opts(<M>{r`\det(-A) = \det A`}</M>, <M>{r`\det(A + B) = \det A + \det B`}</M>, <M>{r`\det(A^{-1}BA) = \det B`}</M>, <>If all entries of <M>A</M> are whole numbers and <M>{r`\det A = -1`}</M>, then all entries of <M>{r`A^{-1}`}</M> are whole numbers.</>),
    verify: "C, D",
    solution: (
      <>
        <p>C: the factors are plain numbers, and <M>{r`\tfrac1{\det A} \cdot \det B \cdot \det A = \det B`}</M>.</p>
        <p>D: the adjugate is made of products and sums of entries, so it has whole numbers. You only divide by −1.</p>
        <p><strong>A</strong> fails for <M>{r`A = I`}</M>: <M>{r`\det(-I) = -1`}</M>. A minus comes out of each of the three rows.</p>
        <p><strong>B</strong> fails for <M>{r`A = B = I`}</M>. Left <M>{r`\det(2I) = 8`}</M>, right 2.</p>
        <p><strong>Check:</strong> A would be right for 4 by 4 matrices, or any even size.</p>
      </>
    ),
  },
  {
    id: "dt-b5", band: 2,
    statement: <><M>{r`A = \begin{pmatrix}1&2&0\\3&1&4\\2&5&1\end{pmatrix}`}</M>. Find the entry of <M>{r`A^{-1}`}</M> in row 2 and column 3, and find <M>{r`\det(\operatorname{adj}A)`}</M>.</>,
    answer: r`\tfrac49,\ \ 81`, verify: "4/9, 81",
    solution: (
      <>
        <p>Along the first row: <M>{r`\det A = 1(1 - 20) - 2(3 - 8) = -9`}</M>. For row 2, column 3 of the inverse, cross out <em>row 3 and column 2</em> of <M>A</M>. That place has a minus:</p>
        <MathBlock>{r`C_{32} = -\begin{vmatrix}1&0\\3&4\end{vmatrix} = -4, \qquad \frac{-4}{-9} = \frac49, \qquad \det(\operatorname{adj}A) = (-9)^2 = 81.`}</MathBlock>
        <p><strong>Check:</strong> the whole third column of the inverse is <M>{r`-\tfrac19(8, -4, -5)`}</M>. The first row of <M>A</M> times it gives <M>{r`-\tfrac19(8 - 8 + 0) = 0`}</M>, as it should. If you got{" "}
          <M>{r`\tfrac19`}</M>, you crossed out row 2 and column 3.</p>
      </>
    ),
  },
  {
    id: "dt-b6", band: 2, many: true,
    statement: <><M>M</M> is 4 by 4, with <M>x</M> on the diagonal and 1 everywhere else. Which are true?</>,
    options: opts(<>For <M>{r`x = 0`}</M> it has no inverse.</>, <>For <M>{r`x = -3`}</M> its columns are dependent.</>, <>For <M>{r`x = 2`}</M> its determinant is 5.</>, <>For <M>{r`x = 1`}</M> its rank is 1.</>),
    verify: "B, C, D",
    solution: (
      <>
        <p>The pattern gives <M>{r`\det M = (x - 1)^3(x + 3)`}</M>. For −3 that&rsquo;s 0, and for 2 it&rsquo;s <M>{r`1 \cdot 5`}</M>. For 1 all four rows are <M>{r`(1, 1, 1, 1)`}</M>, so there&rsquo;s only one independent row.</p>
        <p><strong>A</strong> is wrong: <M>{r`(-1)^3 \cdot 3 = -3`}</M> isn&rsquo;t 0. Zeros on the diagonal don&rsquo;t make a determinant 0.</p>
        <p><strong>Check:</strong> B works without the formula. For <M>{r`x = -3`}</M> each row adds up to 0, and that means the four columns add up to the zero column.</p>
      </>
    ),
  },
  {
    id: "dt-b7", band: 2, many: true,
    statement: <>Which of these are 0, whatever <M>a</M>, <M>b</M> and <M>c</M> are?</>,
    options: opts(<M>{r`\begin{vmatrix}1&a&a^2\\1&b&b^2\\1&c&c^2\end{vmatrix}`}</M>, <M>{r`\begin{vmatrix}0&a&b\\-a&0&c\\-b&-c&0\end{vmatrix}`}</M>, <M>{r`\begin{vmatrix}1&a&b+c\\1&b&c+a\\1&c&a+b\end{vmatrix}`}</M>, <M>{r`\begin{vmatrix}0&a\\-a&0\end{vmatrix}`}</M>),
    verify: "B, C",
    solution: (
      <>
        <p>B is skew-symmetric of odd size. In C, add the second column to the third. Then <M>{r`a + b + c`}</M> stands in every row, and that&rsquo;s a multiple of the first column.</p>
        <p><strong>A</strong> is <M>{r`(b - a)(c - a)(c - b)`}</M>. For <M>{r`0, 1, 2`}</M> that&rsquo;s <M>{r`1 \cdot 2 \cdot 1 = 2`}</M>.</p>
        <p><strong>D</strong> is <M>{r`a^2`}</M>, so it&rsquo;s 1 for <M>{r`a = 1`}</M>. Skew-symmetric, but of even size.</p>
        <p><strong>Check:</strong> expand B along its first row: <M>{r`-a(0 + bc) + b(ac - 0) = 0`}</M>.</p>
      </>
    ),
  },
  {
    id: "dt-b8", band: 2,
    statement: <>The <M>{r`n \times n`}</M> matrix <M>{r`A_n`}</M> has 3 on the diagonal, 1 directly above the diagonal, 2 directly below it, and 0 elsewhere. Find its determinant for <M>{r`n = 2`}</M>, <M>{r`n = 3`}</M> and{" "}
      <M>{r`n = 6`}</M>.</>,
    answer: r`7,\ \ 15,\ \ 127`, verify: "7, 15, 127",
    solution: (
      <>
        <p>With <M>{r`a = 3`}</M> and <M>{r`bc = 2`}</M> the recursion is <M>{r`D_n = 3D_{n-1} - 2D_{n-2}`}</M>. It starts with <M>{r`D_1 = 3`}</M> and <M>{r`D_2 = 9 - 2 = 7`}</M>.</p>
        <MathBlock>{r`3 \cdot 7 - 2 \cdot 3 = 15, \qquad 3 \cdot 15 - 2 \cdot 7 = 31, \qquad 93 - 30 = 63, \qquad 189 - 62 = 127.`}</MathBlock>
        <p><strong>Check:</strong> they&rsquo;re all one less than a power of 2: <M>{r`D_n = 2^{n+1} - 1`}</M>. And that fits the recursion: <M>{r`3(2^n - 1) - 2(2^{n-1} - 1) = 2^{n+1} - 1`}</M>.</p>
      </>
    ),
  },
  {
    id: "dt-c1", band: 3,
    statement: <>Write the numbers 1 to 9 row by row into a 3 by 3 grid, and change the 9 to a 10. What&rsquo;s the determinant? Now do the same with 1 to 16 in a 4 by 4 grid, and change the 16 to a 17. What&rsquo;s the determinant now?</>,
    hints: [<span key="1">What was the determinant before the change? Compare the differences between neighbouring rows.</span>, <span key="2">Only one entry grows by 1. If you expand along its row, what does that add?</span>],
    answer: r`-3,\ \ 0`, verify: "-3, 0",
    technique: "changing one entry adds that change times its cofactor",
    solution: (
      <>
        <p>In the untouched grid, each row is the one above plus the same number everywhere. So <M>{r`R_2 - R_1 = R_3 - R_2`}</M>, the rows are dependent, and the determinant is 0.</p>
        <p>The corner entry appears in the expansion once, times its cofactor. Raise it by 1, and exactly this cofactor is added:</p>
        <MathBlock>{r`\begin{vmatrix}1&2\\4&5\end{vmatrix} = -3, \qquad \begin{vmatrix}1&2&3\\5&6&7\\9&10&11\end{vmatrix} = 0.`}</MathBlock>
        <p>The second one is 0 for the same reason as before: equal differences between its rows.</p>
        <p><strong>Check:</strong> the small one directly: <M>{r`1(50 - 48) - 2(40 - 42) + 3(32 - 35) = 2 + 4 - 9 = -3`}</M>.</p>
      </>
    ),
  },
  {
    id: "dt-c2", band: 3,
    statement: <><M>A</M> and <M>B</M> are 4 by 4, with <M>{r`\det A = 2`}</M>, <M>{r`\det B = -3`}</M> and <M>{r`\det(A + B) = 12`}</M>. Find <M>{r`\det(A^{-1} + B^{-1})`}</M> and <M>{r`\det(AB^{-1} + I)`}</M>.</>,
    hints: [<span key="1">There&rsquo;s no rule for the determinant of a sum. So turn each sum into a product.</span>, <span key="2">What do you get when you multiply out <M>{r`A^{-1}(A + B)B^{-1}`}</M>?</span>],
    answer: r`-2,\ \ -4`, verify: "-2, -4",
    technique: "factor the sum, and then take determinants",
    solution: (
      <>
        <MathBlock>{r`A^{-1}(A + B)B^{-1} = (I + A^{-1}B)B^{-1} = B^{-1} + A^{-1}`}</MathBlock>
        <p>So the first is <M>{r`\tfrac12 \cdot 12 \cdot \left(-\tfrac13\right) = -2`}</M>.</p>
        <p>In the second, <M>{r`B^{-1}`}</M> comes out on the right: <M>{r`AB^{-1} + I = (A + B)B^{-1}`}</M>. That gives <M>{r`12 \cdot \left(-\tfrac13\right) = -4`}</M>.</p>
        <p><strong>Check:</strong> for plain numbers the first line is the rule you know for fractions: <M>{r`\tfrac1a + \tfrac1b = \tfrac{a + b}{ab}`}</M>.</p>
      </>
    ),
  },
  {
    id: "dt-c3", band: 3,
    statement: <>All entries of a matrix are 1 or −1. What&rsquo;s the largest determinant it can have if it&rsquo;s 3 by 3? And what&rsquo;s the largest number that divides the determinant of <em>every</em> 5 by 5 matrix of this kind?</>,
    hints: [<span key="1">There are 512 such 3 by 3 matrices, and you don&rsquo;t want to try them. Which slides leave only 0, 2 and −2 below the first row?</span>, <span key="2">Add or subtract the first row. Then take a 2 out of every other row.</span>],
    answer: r`4,\ \ 16`, verify: "4, 16",
    technique: "make zeros, and see which factor comes out",
    solution: (
      <>
        <p>Add the first row to every other row, or subtract it, so that the first entry becomes 0. All entries of that row are then 0, 2 or −2, and you can take out a 2. With <M>{r`n - 1`}</M> such rows the
          determinant is <M>{r`2^{n-1}`}</M> times a whole number.</p>
        <p>For 3 by 3 it&rsquo;s a multiple of 4. The expansion has 6 products, each 1 or −1, so it&rsquo;s at most 6. That leaves 4. For 5 by 5 it&rsquo;s a multiple of 16.</p>
        <p>Both are reached by ones with −1 in all but the first place of the diagonal. For instance <M>{r`\begin{vmatrix}1&1&1\\1&-1&1\\1&1&-1\end{vmatrix} = (-2)^2 = 4`}</M>, and for 5 by 5 it&rsquo;s{" "}
          <M>{r`(-2)^4 = 16`}</M>.</p>
        <p><strong>Check:</strong> for 2 by 2 the same argument gives multiples of 2, and <M>{r`ad - bc`}</M> with entries 1 and −1 is indeed always −2, 0 or 2.</p>
      </>
    ),
  },
  {
    id: "dt-c4", band: 3,
    statement: <>The corners of a triangle lie on the curve <M>{r`y = x^2`}</M>, at <M>{r`x = 101`}</M>, <M>{r`x = 104`}</M> and <M>{r`x = 110`}</M>. What&rsquo;s its area? And if they have the same three values of <M>x</M>, but lie on{" "}
      <M>{r`y = 2x^2 + 5x + 7`}</M>?</>,
    hints: [<span key="1">You don&rsquo;t need the square of 101. Write the area as half of a 3 by 3 determinant.</span>, <span key="2">The rows are <M>{r`(1, x, x^2)`}</M>. For the second curve, which column moves turn <M>{r`2x^2 + 5x + 7`}</M> back into <M>{r`x^2`}</M>?</span>],
    answer: r`81,\ \ 162`, verify: "81, 162",
    technique: "rows of 1, x, x²: only the differences matter",
    solution: (
      <>
        <p>Half of the determinant with the rows <M>{r`(1, x, x^2)`}</M> is half of the product of the differences:</p>
        <MathBlock>{r`\tfrac12(104 - 101)(110 - 101)(110 - 104) = \tfrac12 \cdot 3 \cdot 9 \cdot 6 = 81.`}</MathBlock>
        <p>On the second curve, the last column holds <M>{r`2x^2 + 5x + 7`}</M>. Subtract 5 times the second column and 7 times the first. What&rsquo;s left is <M>{r`2x^2`}</M>, and the 2 comes out:{" "}
          <M>{r`2 \cdot 81 = 162`}</M>.</p>
        <p><strong>Check:</strong> the long way, with the sides <M>{r`(3, 615)`}</M> and <M>{r`(9, 1899)`}</M>: <M>{r`\tfrac12(3 \cdot 1899 - 9 \cdot 615) = \tfrac12 \cdot 162 = 81`}</M>.</p>
      </>
    ),
  },
];
