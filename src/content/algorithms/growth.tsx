import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for programming-and-algorithms/growth-rates-and-recurrences. scripts/math_check.py runs
// the code in every `code` field and solves the recurrences by computing them.
const r = String.raw;

export const GROWTH_PROBLEMS: Problem[] = [
  {
    id: "g-a1", band: 1,
    statement: <>Which of these grows fastest as <M>n</M> gets large?</>,
    options: opts(<M>{r`n\log n`}</M>, <M>{r`n^{1.5}`}</M>, <M>{r`n(\log n)^2`}</M>, <M>{r`100n`}</M>),
    verify: "B",
    solution: (
      <>
        <p>Divide all four by <M>n</M>: <M>{r`\log n`}</M>, <M>{r`\sqrt n`}</M>, <M>{r`(\log n)^2`}</M> and 100. Any positive power of <M>n</M> beats any power
          of <M>{r`\log n`}</M> in the end.</p>
        <p><strong>Check:</strong> &ldquo;in the end&rdquo; matters. At <M>{r`n = 1000`}</M>, <M>{r`(\log_2 n)^2 \approx 99`}</M> is still bigger than{" "}
          <M>{r`\sqrt n \approx 32`}</M>.</p>
      </>
    ),
  },
  {
    id: "g-a2", band: 1,
    statement: <>What are the two numbers printed?</>,
    code: `def count(n):
    c = 0
    for i in range(n):
        for j in range(i):
            c += 1
    return c

print(count(10), count(100))`,
    answer: r`45,\ \ 4950`, verify: "45, 4950",
    solution: (
      <>
        <p>The inner loop runs <M>i</M> times, so the total is <M>{r`0 + 1 + \cdots + (n-1) = n(n-1)/2`}</M>.</p>
        <p><strong>Check:</strong> it counts pairs with <M>{r`j < i`}</M>, so it&rsquo;s <M>{r`\binom{10}2 = 45`}</M>. Ten times the input, about a hundred times
          the work: <M>{r`\Theta(n^2)`}</M>.</p>
      </>
    ),
  },
  {
    id: "g-a3", band: 1, many: true,
    statement: <>Which are true of <M>{r`3n^2 + 5n\log n + 7`}</M>?</>,
    options: opts(<>it is <M>{r`O(n^2)`}</M></>, <>it is <M>{r`O(n^3)`}</M></>, <>it is <M>{r`\Theta(n^2)`}</M></>, <>it is <M>{r`O(n\log n)`}</M></>),
    verify: "A, B, C",
    solution: (
      <>
        <p>Big O is an upper limit, so anything that&rsquo;s <M>{r`O(n^2)`}</M> is also <M>{r`O(n^3)`}</M>, just less usefully. <M>{r`\Theta`}</M> is the tight
          answer.</p>
        <p><strong>Check:</strong> divide by <M>{r`n^2`}</M> and the limit is 3, a positive number. That&rsquo;s the test for <M>{r`\Theta(n^2)`}</M>.</p>
      </>
    ),
  },
  {
    id: "g-a4", band: 1,
    statement: <>A method does a fixed amount of work and then calls itself once on half the input: <M>{r`T(n) = T(n/2) + c`}</M>. How does it grow?</>,
    options: opts(<M>{r`\Theta(1)`}</M>, <M>{r`\Theta(\log n)`}</M>, <M>{r`\Theta(n)`}</M>, <M>{r`\Theta(n\log n)`}</M>),
    verify: "B",
    solution: (
      <>
        <p>Every level costs <M>c</M>, and there are <M>{r`\log_2 n`}</M> levels before the input runs out.</p>
        <p><strong>Check:</strong> doubling <M>n</M> adds exactly one more step. This is binary search.</p>
      </>
    ),
  },
  {
    id: "g-a5", band: 1,
    statement: <>What number is printed?</>,
    code: `i, c = 1, 0
while i < 1000:
    i *= 3
    c += 1
print(c)`,
    answer: r`7`, verify: "7",
    solution: (
      <>
        <p>After <M>c</M> rounds, <M>{r`i = 3^c`}</M>. It stops at the first power that&rsquo;s at least 1000: <M>{r`3^6 = 729`}</M>, <M>{r`3^7 = 2187`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`\log_3 1000 = 6.29`}</M>, rounded up.</p>
      </>
    ),
  },
  {
    id: "g-b1", band: 2,
    statement: <><M>{r`T(n) = 3T(n/2) + n`}</M> grows like <M>{r`n^p`}</M>. What is <M>p</M>, to two decimal places?</>,
    answer: r`1.58`, verify: "1.58",
    solution: (
      <>
        <p>Each level has 3 times as many calls on half the size, so the work is multiplied by <M>{r`3/2`}</M> each time. It grows on the way down, so the bottom
          level decides.</p>
        <MathBlock>{r`\text{leaves} = 3^{\log_2 n} = n^{\log_2 3} = n^{1.58}.`}</MathBlock>
        <p><strong>Check:</strong> four half-size calls would give <M>{r`n^2`}</M>, and two would give <M>{r`n\log n`}</M>. Three sits in between.</p>
      </>
    ),
  },
  {
    id: "g-b2", band: 2,
    statement: <>If <M>{r`S(n) = S(n-1) + n`}</M> with <M>{r`S(0) = 0`}</M>, what is <M>{r`S(100)`}</M>? If <M>{r`T(n) = 2T(n-1) + 1`}</M> with{" "}
      <M>{r`T(0) = 0`}</M>, what is <M>{r`T(10)`}</M>?</>,
    answer: r`5050,\ \ 1023`, verify: "5050, 1023",
    solution: (
      <>
        <p>The first is <M>{r`1 + 2 + \cdots + 100 = 5050`}</M>, which is quadratic. The second goes 0, 1, 3, 7, …, <M>{r`2^n - 1`}</M>, which is
          exponential.</p>
        <p><strong>Check:</strong> both shrink the problem by one. What makes the second explode is the 2 in front.</p>
      </>
    ),
  },
  {
    id: "g-b3", band: 2,
    statement: <>What number is printed?</>,
    code: `n, c = 64, 0
for i in range(n):
    j = 1
    while j < n:
        j *= 2
        c += 1
print(c)`,
    answer: r`384`, verify: "384",
    solution: (
      <>
        <p>The inner loop doubles from 1 to 64: 6 rounds, whatever <M>i</M> is. So <M>{r`64 \times 6 = 384`}</M>.</p>
        <p><strong>Check:</strong> the inner loop doesn&rsquo;t depend on the outer one, so you may multiply. That&rsquo;s <M>{r`\Theta(n\log n)`}</M>.</p>
      </>
    ),
  },
  {
    id: "g-b4", band: 2, many: true,
    statement: <>Which of these are <M>{r`\Theta(n\log n)`}</M>?</>,
    options: opts(<M>{r`T(n) = 2T(n/2) + n`}</M>, <M>{r`T(n) = T(n/2) + n`}</M>, <M>{r`T(n) = 2T(n/2) + 1`}</M>, <>an <M>{r`n\log n`}</M> sort, followed by one pass over the list</>),
    verify: "A, D",
    solution: (
      <>
        <p><strong>A:</strong> every level costs <M>n</M>, over <M>{r`\log n`}</M> levels. <strong>B:</strong> the levels cost <M>n</M>,{" "}
          <M>{r`n/2`}</M>, <M>{r`n/4`}</M>, …, which add to less than <M>{r`2n`}</M>: linear. <strong>C:</strong> the levels cost 1, 2, 4, …, <M>n</M>: linear too.{" "}
          <strong>D:</strong> the extra <M>n</M> is swallowed.</p>
        <p><strong>Check:</strong> A, B and C differ in one symbol each. Always work out what happens from one level to the next.</p>
      </>
    ),
  },
  {
    id: "g-b5", band: 2,
    statement: <>A program takes 2 seconds on 1,000 rows. How many seconds would you expect on 5,000 rows if it&rsquo;s <M>{r`\Theta(n^2)`}</M>? And on 2,000 rows if
      it&rsquo;s <M>{r`\Theta(n^3)`}</M>?</>,
    answer: r`50,\ \ 16`, verify: "50, 16",
    solution: (
      <>
        <MathBlock>{r`2 \times 5^2 = 50, \qquad 2 \times 2^3 = 16.`}</MathBlock>
        <p>Only the <em>ratio</em> of the sizes matters, so you never need the constant.</p>
        <p><strong>Check:</strong> it works backwards as well. Time a program at <M>n</M> and <M>{r`2n`}</M>, and the ratio tells you the power.</p>
      </>
    ),
  },
  {
    id: "g-c1", band: 3,
    statement: <>How does the number of times the inner line runs grow with <M>n</M>?</>,
    code: `def count(n):
    c = 0
    for i in range(1, n + 1):
        for j in range(0, n, i):
            c += 1
    return c

print(count(12))`,
    options: opts(<M>{r`\Theta(n)`}</M>, <M>{r`\Theta(n\log n)`}</M>, <M>{r`\Theta(n\sqrt n)`}</M>, <M>{r`\Theta(n^2)`}</M>),
    hints: [<span key="1">Two nested loops, but the inner one takes bigger and bigger steps. How long is it for a given <M>i</M>?</span>, <span key="2">About <M>{r`n/i`}</M>. Take <M>n</M> out of the sum and look at what&rsquo;s left.</span>],
    verify: "B",
    technique: "the sum 1 + 1/2 + 1/3 + … + 1/n grows like the logarithm of n",
    solution: (
      <>
        <MathBlock>{r`\sum_{i=1}^{n}\frac ni = n\left(1 + \tfrac12 + \tfrac13 + \cdots + \tfrac1n\right) \approx n\ln n.`}</MathBlock>
        <p>&ldquo;Two nested loops&rdquo; doesn&rsquo;t mean <M>{r`n^2`}</M>. Add up the actual lengths.</p>
        <p><strong>Check:</strong> for <M>{r`n = 12`}</M> it prints 41, far below 144. The sieve for prime numbers has this shape.</p>
      </>
    ),
  },
  {
    id: "g-c2", band: 3,
    statement: <><M>{r`T(n) = 4T(n/2) + n^2`}</M> with <M>{r`T(1) = 1`}</M>. What is <M>{r`T(16)`}</M> exactly?</>,
    hints: [<span key="1">Don&rsquo;t substitute five times. Work out the cost of each level.</span>, <span key="2">Level <M>k</M> has <M>{r`4^k`}</M> calls on size <M>{r`16/2^k`}</M>. What do they cost together?</span>],
    answer: r`1280`, verify: "1280",
    technique: "add by levels: when they all cost the same, the answer is one level times the number of levels",
    solution: (
      <>
        <MathBlock>{r`4^k \times \left(\frac{16}{2^k}\right)^2 = 4^k \times \frac{256}{4^k} = 256.`}</MathBlock>
        <p>Every level costs 256, and sizes 16, 8, 4, 2, 1 make five levels: <M>{r`5 \times 256 = 1280`}</M>.</p>
        <p><strong>Check:</strong> from the bottom: <M>{r`T(2) = 8`}</M>, <M>{r`T(4) = 48`}</M>, <M>{r`T(8) = 256`}</M>, <M>{r`T(16) = 1280`}</M>.</p>
      </>
    ),
  },
  {
    id: "g-c3", band: 3,
    statement: <>A growing array doubles its space when it&rsquo;s full, copying everything across. What number is printed?</>,
    code: `space, used, copied = 1, 0, 0
for _ in range(1000):
    if used == space:
        copied += used
        space *= 2
    used += 1
print(copied)`,
    hints: [<span key="1">Most rounds copy nothing. At which sizes does a copy happen?</span>, <span key="2">At 1, 2, 4, 8, … Add up the ones below 1000.</span>],
    answer: r`1023`, verify: "1023",
    technique: "spread the rare expensive steps over the many cheap ones",
    solution: (
      <>
        <MathBlock>{r`1 + 2 + 4 + \cdots + 512 = 1023.`}</MathBlock>
        <p>That&rsquo;s about one copy per item added. Single appends are sometimes slow, but <M>n</M> of them cost <M>{r`\Theta(n)`}</M> in total. This is
          why Python can call <code>append</code> cheap.</p>
        <p><strong>Check:</strong> if the space grew by 1 each time instead, the copies would add to <M>{r`1 + 2 + \cdots + 999 = 499\,500`}</M>.</p>
      </>
    ),
  },
  {
    id: "g-c4", band: 3,
    statement: <>What are the two numbers printed?</>,
    code: `def count(n):
    c = 0
    while n > 0:
        for _ in range(n):
            c += 1
        n //= 2
    return c

print(count(64), count(1000))`,
    hints: [<span key="1">Add the lengths of the inner loop: <M>n</M>, then half of it, then half again.</span>, <span key="2">For a power of 2 the sum is <M>{r`2n - 1`}</M>. For 1000, remember to round down at each step.</span>],
    answer: r`127,\ \ 1994`, verify: "127, 1994",
    technique: "a halving sum never reaches twice its first term",
    solution: (
      <>
        <MathBlock>{r`\begin{gathered} 64 + 32 + 16 + 8 + 4 + 2 + 1 = 127, \\ 1000 + 500 + 250 + 125 + 62 + 31 + 15 + 7 + 3 + 1 = 1994. \end{gathered}`}</MathBlock>
        <p>Both are just under <M>{r`2n`}</M>, so this is linear, in spite of the loop inside a loop.</p>
        <p><strong>Check:</strong> the shortfall from 2000 is 6, and 1000 has six 1s in binary. That&rsquo;s no accident: the sum is always{" "}
          <M>{r`2n`}</M> minus the number of 1s. For 64 it&rsquo;s <M>{r`128 - 1`}</M>.</p>
      </>
    ),
  },
];
