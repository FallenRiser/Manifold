import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/shares-and-overlaps. Recounted by brute force in
// scripts/math_cases.py.
const r = String.raw;

export const SHARES_PROBLEMS: Problem[] = [
  {
    id: "s-a1", band: 1,
    statement: <>Twelve identical sweets are shared between 3 children. In how many ways can that be done? In how many ways
      if every child gets at least one?</>,
    answer: r`91,\ \ 55`, verify: "91, 55",
    solution: (
      <>
        <p>Twelve stars and 2 bars. With zeros allowed there are 14 places, and the bars take 2 of them. With at least one
          each, the bars go into different gaps among the 11 between stars:</p>
        <MathBlock>{r`\binom{14}2 = 91, \qquad \binom{11}2 = 55.`}</MathBlock>
        <p><strong>Check:</strong> hand out one sweet each first. That leaves 9 to share freely: <M>{r`\binom{11}2 = 55`}</M>.</p>
      </>
    ),
  },
  {
    id: "s-a2", band: 1,
    statement: <>A set has 8 elements. How many subsets does it have? How many of size 3? How many that aren&rsquo;t empty?</>,
    answer: r`256,\ \ 56,\ \ 255`, verify: "256, 56, 255",
    solution: (
      <>
        <p>Each element is in or out: <M>{r`2^8 = 256`}</M>. Size 3 is a plain choice: <M>{r`\binom83 = 56`}</M>. Only one
          subset is empty, so 255 aren&rsquo;t.</p>
        <p><strong>Check:</strong> the sizes give 1, 8, 28, 56, 70, 56, 28, 8, 1, which add to 256.</p>
      </>
    ),
  },
  {
    id: "s-a3", band: 1,
    statement: <>Of 100 students, 60 know Python, 45 know SQL and 25 know both. How many know at least one? How many know
      neither?</>,
    answer: r`80,\ \ 20`, verify: "80, 20",
    solution: (
      <>
        <MathBlock>{r`60 + 45 - 25 = 80, \qquad 100 - 80 = 20.`}</MathBlock>
        <p><strong>Check:</strong> Python only is 35, SQL only is 20, both is 25: <M>{r`35 + 20 + 25 = 80`}</M>.</p>
      </>
    ),
  },
  {
    id: "s-a4", band: 1, many: true,
    statement: <>Which of these equal <M>{r`2^n`}</M>?</>,
    options: opts(<>the number of subsets of a set of <M>n</M> things</>, <>the number of strings of <M>n</M> bits</>, <M>{r`\binom n0 + \binom n1 + \cdots + \binom nn`}</M>, <>the number of ways to pick 2 of <M>n</M> things, in order</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A, B and C are the same count. A bit string is a list of in-or-out answers, and C adds up the subsets by size.
          D is <M>{r`n(n-1)`}</M>.</p>
        <p><strong>Check:</strong> for <M>{r`n = 3`}</M> the first three give 8 and D gives 6.</p>
      </>
    ),
  },
  {
    id: "s-a5", band: 1,
    statement: <>How many solutions does <M>{r`x + y + z = 7`}</M> have, if all three are whole numbers from 0 up?</>,
    answer: r`36`, verify: "36",
    solution: (
      <>
        <p>It&rsquo;s seven identical things shared between three people: <M>{r`\binom{7 + 2}{2} = \binom92 = 36`}</M>.</p>
        <p><strong>Check:</strong> if <M>{r`x = 0`}</M> there are 8 choices of <M>y</M>, then 7, down to 1:{" "}
          <M>{r`8 + 7 + \cdots + 1 = 36`}</M>.</p>
      </>
    ),
  },
  {
    id: "s-b1", band: 2,
    statement: <>How many whole-number solutions does <M>{r`x_1 + x_2 + x_3 + x_4 = 15`}</M> have, with{" "}
      <M>{r`x_1 \ge 2`}</M>, <M>{r`x_2 \ge 3`}</M> and the others at least 0?</>,
    answer: r`286`, verify: "286",
    solution: (
      <>
        <p>Pay the minimums first. That uses 5, leaving 10 to share freely between four:</p>
        <MathBlock>{r`\binom{10 + 3}{3} = \binom{13}3 = 286.`}</MathBlock>
        <p><strong>Check:</strong> writing <M>{r`y_1 = x_1 - 2`}</M> and <M>{r`y_2 = x_2 - 3`}</M> turns it into{" "}
          <M>{r`y_1 + y_2 + x_3 + x_4 = 10`}</M> with everything at least 0.</p>
      </>
    ),
  },
  {
    id: "s-b2", band: 2,
    statement: <>Three newsletters have 40, 35 and 30 readers. 12 read the first and second, 10 the first and third, 8 the
      second and third, and 5 of those read all three. How many people read at least one? Exactly one?</>,
    answer: r`80,\ \ 60`, verify: "80, 60",
    solution: (
      <>
        <MathBlock>{r`40 + 35 + 30 - (12 + 10 + 8) + 5 = 80.`}</MathBlock>
        <p>Exactly two is <M>{r`(12 - 5) + (10 - 5) + (8 - 5) = 15`}</M>, and exactly three is 5. So exactly one is{" "}
          <M>{r`80 - 15 - 5 = 60`}</M>.</p>
        <p><strong>Check:</strong> only the first: <M>{r`40 - 12 - 10 + 5 = 23`}</M>. Only the second: 20. Only the third: 17.
          Those add to 60.</p>
      </>
    ),
  },
  {
    id: "s-b3", band: 2,
    statement: <>A string of 8 bits is chosen at random. What is the chance it has at least two 1s? Give four decimal places.</>,
    answer: r`0.9648`, verify: "0.9648",
    solution: (
      <>
        <p>The opposite is no 1s (1 string) or one 1 (8 strings):</p>
        <MathBlock>{r`1 - \frac{1 + 8}{2^8} = 1 - \frac{9}{256} = 0.9648.`}</MathBlock>
        <p><strong>Check:</strong> the direct route adds seven terms. When a question says &ldquo;at least&rdquo;, look at the
          opposite first.</p>
      </>
    ),
  },
  {
    id: "s-b4", band: 2,
    statement: <>How many whole-number solutions, all at least 0, does <M>{r`x + y + z \le 6`}</M> have?</>,
    answer: r`84`, verify: "84",
    solution: (
      <>
        <p>Give the leftover a name. Let <M>{r`w = 6 - x - y - z`}</M>, which is at least 0. Now it&rsquo;s an equation with
          four unknowns:</p>
        <MathBlock>{r`x + y + z + w = 6 \;\Rightarrow\; \binom{9}{3} = 84.`}</MathBlock>
        <p><strong>Check:</strong> add the totals 0 to 6 one by one: <M>{r`1 + 3 + 6 + 10 + 15 + 21 + 28 = 84`}</M>.</p>
      </>
    ),
  },
  {
    id: "s-b5", band: 2, many: true,
    statement: <>Five balls go into three boxes labelled 1, 2 and 3. Which statements are true?</>,
    options: opts(<>If the balls are identical, there are 21 different results.</>, <>If the balls are identical and no box is empty, there are 6.</>, <>If each ball is thrown into a random box, all 21 results are equally likely.</>, <>If the balls are all different, there are 243 results.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p><strong>A:</strong> <M>{r`\binom72 = 21`}</M>. <strong>B:</strong> <M>{r`\binom42 = 6`}</M>.{" "}
          <strong>D:</strong> <M>{r`3^5 = 243`}</M>.</p>
        <p><strong>C is false.</strong> Throwing makes the 243 labelled results equally likely, not the 21. &ldquo;All five in box
          1&rdquo; happens one way out of 243. &ldquo;2, 2 and 1&rdquo; happens 30 ways.</p>
        <p><strong>Check:</strong> this is the trap in every stars-and-bars probability question. Ask what&rsquo;s equally
          likely before you divide.</p>
      </>
    ),
  },
  {
    id: "s-b6", band: 2,
    statement: <>Five people leave a party and each takes a coat at random. In how many ways does nobody get their own? In how
      many does exactly one person get their own?</>,
    answer: r`44,\ \ 45`, verify: "44, 45",
    solution: (
      <>
        <MathBlock>{r`D_5 = 120\left(1 - 1 + \tfrac12 - \tfrac16 + \tfrac1{24} - \tfrac1{120}\right) = 60 - 20 + 5 - 1 = 44.`}</MathBlock>
        <p>For exactly one, choose who gets it right (5 ways). The other four must all be wrong, and <M>{r`D_4 = 9`}</M>:{" "}
          <M>{r`5 \times 9 = 45`}</M>.</p>
        <p><strong>Check:</strong> go on in the same way. Two right: <M>{r`10 \times 2 = 20`}</M>. Three right:{" "}
          <M>{r`10 \times 1 = 10`}</M>. Four right is impossible, and all five is 1. In total{" "}
          <M>{r`44 + 45 + 20 + 10 + 0 + 1 = 120`}</M>.</p>
      </>
    ),
  },
  {
    id: "s-c1", band: 3,
    statement: <>How many whole-number solutions does <M>{r`x_1 + x_2 + x_3 = 10`}</M> have if each is between 0 and 5?</>,
    hints: [<span key="1">Forget the upper limit, then remove what broke it.</span>, <span key="2">If one of them is 6 or more, pay it 6 first. Can two break the limit at once?</span>],
    answer: r`21`, verify: "21",
    technique: "ignore the cap, then subtract the solutions that break it by paying the excess up front",
    solution: (
      <>
        <p>Without the cap: <M>{r`\binom{12}2 = 66`}</M>. If <M>{r`x_1 \ge 6`}</M>, take 6 off it and 4 remain to share:{" "}
          <M>{r`\binom62 = 15`}</M>. The same for the other two. Two of them can&rsquo;t both reach 6, because that needs 12.</p>
        <MathBlock>{r`66 - 3 \times 15 = 21.`}</MathBlock>
        <p><strong>Check:</strong> swap each <M>x</M> for its room to spare, <M>{r`y = 5 - x`}</M>. Then the <M>y</M>&rsquo;s add
          to 5, and no cap can bite: <M>{r`\binom72 = 21`}</M>. That&rsquo;s the quicker route.</p>
      </>
    ),
  },
  {
    id: "s-c2", band: 3,
    statement: <>How many ways are there to choose two subsets <M>A</M> and <M>B</M> of <M>{r`\{1, 2, 3, 4, 5\}`}</M> so that{" "}
      <M>A</M> is inside <M>B</M>? (They may be equal, and either may be empty.)</>,
    hints: [<span key="1">Don&rsquo;t choose <M>B</M> and then count its subsets. Ask one element at a time.</span>, <span key="2">Where can the number 1 be? It has three possible fates.</span>],
    answer: r`243`, verify: "243",
    technique: "let each element choose: count the fates of one, then raise to the power",
    solution: (
      <>
        <p>Each element is in both sets, in <M>B</M> only, or in neither. It can&rsquo;t be in <M>A</M> alone. That&rsquo;s 3
          fates, chosen independently by 5 elements:</p>
        <MathBlock>{r`3^5 = 243.`}</MathBlock>
        <p><strong>Check:</strong> the long way adds over the size of <M>B</M>:{" "}
          <M>{r`\sum_k \binom5k 2^k = 1 + 10 + 40 + 80 + 80 + 32 = 243`}</M>.</p>
      </>
    ),
  },
  {
    id: "s-c3", band: 3,
    statement: <>How many strings of length 4 made from the letters a, b and c use all three letters?</>,
    hints: [<span key="1">Count strings that miss a letter.</span>, <span key="2">Missing a: <M>{r`2^4`}</M>. But &ldquo;aaaa&rdquo; misses both b and c.</span>],
    answer: r`36`, verify: "36",
    technique: "inclusion–exclusion on 'which letters are missing'",
    solution: (
      <>
        <MathBlock>{r`3^4 - 3 \times 2^4 + 3 \times 1^4 = 81 - 48 + 3 = 36.`}</MathBlock>
        <p>The strings with only one letter were taken away twice, so they come back once.</p>
        <p><strong>Check:</strong> one letter must appear twice. Choose it (3), place the pair (6), arrange the other two (2):{" "}
          <M>{r`3 \times 6 \times 2 = 36`}</M>.</p>
      </>
    ),
  },
  {
    id: "s-c4", band: 3,
    statement: <>A non-empty subset of <M>{r`\{1, 2, \ldots, 10\}`}</M> is chosen at random, and its elements are multiplied
      together. In how many subsets is the product a multiple of 10? What is the chance of that, to four places?</>,
    hints: [<span key="1">A multiple of 10 needs a factor 2 and a factor 5. Which subsets fail?</span>, <span key="2">It fails with no even number, or with no 5 and no 10. Some subsets fail both ways.</span>],
    answer: r`752,\ \ 0.7351`, verify: "752, 0.7351",
    technique: "describe failure, then correct for the overlap between two ways to fail",
    solution: (
      <>
        <p>No even number: subsets of the 5 odd numbers, <M>{r`2^5 = 32`}</M>. No 5 or 10: subsets of the other 8,{" "}
          <M>{r`2^8 = 256`}</M>. Both failures: subsets of 1, 3, 7 and 9, <M>{r`2^4 = 16`}</M>.</p>
        <MathBlock>{r`1024 - (32 + 256 - 16) = 752, \qquad \frac{752}{1023} = 0.7351.`}</MathBlock>
        <p>The empty set is one of the failures already removed, so it only changes the bottom.</p>
        <p><strong>Check:</strong> with 10 inside, any other choice works: 512. Without 10 you need the 5 and at least one of
          2, 4, 6, 8: <M>{r`15 \times 2^4 = 240`}</M>. And <M>{r`512 + 240 = 752`}</M>.</p>
      </>
    ),
  },
];
