import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for programming-and-algorithms/operators-and-truth. scripts/alg_cases/ops.py runs every
// expression shown here, and tries many values where a question says "always".
const r = String.raw;

export const OPERATOR_PROBLEMS: Problem[] = [
  {
    id: "op-a1", band: 1,
    statement: <>What number is printed?</>,
    code: `print(17 - 2 * 3 ** 2 // 4)`,
    answer: r`13`, verify: "13",
    solution: (
      <>
        <p>Power first: <M>{r`3^2 = 9`}</M>. Then left to right: <M>{r`2 \times 9 = 18`}</M> and <M>{r`18 \mathbin{//} 4 = 4`}</M>. Then <M>{r`17 - 4 = 13`}</M>.</p>
        <p><strong>Check:</strong> the minus is the weakest here, so everything to its right is one block, worth 4.</p>
      </>
    ),
  },
  {
    id: "op-a2", band: 1, many: true,
    statement: <>Which of these are equal to 2?</>,
    options: opts(<code>{"14 // 5"}</code>, <code>{"-5 // 2"}</code>, <code>17 % 5</code>, <code>int(-2.9)</code>),
    verify: "A, C",
    solution: (
      <>
        <p><strong>A:</strong> 2.8 rounded down is 2. <strong>B:</strong> <M>{r`-2.5`}</M> rounded down is <M>{r`-3`}</M>. <strong>C:</strong> <M>{r`17 = 3 \times 5 + 2`}</M>.{" "}
          <strong>D:</strong> <code>int</code> cuts towards zero, so it&rsquo;s <M>{r`-2`}</M>.</p>
        <p><strong>Check:</strong> B and D go in opposite directions from a negative number. That&rsquo;s the difference between rounding down and cutting off.</p>
      </>
    ),
  },
  {
    id: "op-a3", band: 1,
    statement: <>What three numbers are printed?</>,
    code: `print(-13 // 4, -13 % 4, 13 % -4)`,
    answer: r`-4,\ \ 3,\ \ -3`, verify: "-4, 3, -3",
    solution: (
      <>
        <p><M>{r`-13/4 = -3.25`}</M>, down to <M>{r`-4`}</M>. The rest is <M>{r`-13 - 4 \times (-4) = 3`}</M>.</p>
        <p>For the last, <M>{r`13/(-4) = -3.25`}</M> goes down to <M>{r`-4`}</M> again, and <M>{r`13 - (-4)(-4) = -3`}</M>.</p>
        <p><strong>Check:</strong> the remainder always has the sign of the number you divide <em>by</em>.</p>
      </>
    ),
  },
  {
    id: "op-a4", band: 1, many: true,
    statement: <>Which of these count as true in an <code>if</code>?</>,
    options: opts(<code>[] or 0</code>, <code>&quot;0&quot;</code>, <code>not (3 and 0)</code>, <code>0.0 or &quot;&quot;</code>),
    verify: "B, C",
    solution: (
      <>
        <p><strong>A</strong> hands back 0 and <strong>D</strong> hands back an empty string. Both count as false. <strong>B</strong> is a string with one character in it, so it isn&rsquo;t empty.{" "}
          <strong>C:</strong> <code>3 and 0</code> is 0, and <code>not 0</code> is <code>True</code>.</p>
        <p><strong>Check:</strong> only zero, <code>None</code> and empty things are false. The string <code>&quot;0&quot;</code> is neither.</p>
      </>
    ),
  },
  {
    id: "op-a5", band: 1,
    statement: <>What number is printed?</>,
    code: `print(sum([5 > 3 > 1, (5 > 3) > 1, 5 > 3 == True]))`,
    answer: r`1`, verify: "1",
    solution: (
      <>
        <p>The first chain means <code>5 &gt; 3 and 3 &gt; 1</code>: true. The second compares <code>True</code>, which is 1, with 1: false. The third is a chain as well,{" "}
          <code>5 &gt; 3 and 3 == True</code>, and 3 isn&rsquo;t 1: false.</p>
        <p><strong>Check:</strong> <code>True</code> counts 1 in a sum, so the answer is the number of true ones.</p>
      </>
    ),
  },
  {
    id: "op-b1", band: 2,
    statement: <>What two numbers are printed?</>,
    code: `a, b = 12, 5
a = a ^ b
b = a ^ b
a = a ^ b
print(a, b)`,
    answer: r`5,\ \ 12`, verify: "5, 12",
    solution: (
      <>
        <p>Call the starting values <M>x</M> and <M>y</M>. After the first line <code>a</code> is <M>{r`x \oplus y`}</M>. Then <code>b</code> becomes <M>{r`x \oplus y \oplus y = x`}</M>, and{" "}
          <code>a</code> becomes <M>{r`x \oplus y \oplus x = y`}</M>. They&rsquo;ve changed places.</p>
        <p><strong>Check:</strong> in binary, <M>{r`1100 \oplus 0101 = 1001`}</M>, then <M>{r`1001 \oplus 0101 = 1100`}</M>, then <M>{r`1001 \oplus 1100 = 0101`}</M>.</p>
      </>
    ),
  },
  {
    id: "op-b2", band: 2,
    statement: <>What number is printed?</>,
    code: `calls = 0

def f(x):
    global calls
    calls += 1
    return x % 3

for i in range(6):
    f(i) and f(i + 1) or f(i + 2)
print(calls)`,
    answer: r`14`, verify: "14",
    solution: (
      <>
        <p>It depends on the remainder of <code>i</code>.</p>
        <ul>
          <li><strong>Remainder 0:</strong> <code>f(i)</code> is 0, so the <code>and</code> stops. The <code>or</code> needs its right side. 2 calls.</li>
          <li><strong>Remainder 1:</strong> 1, then 2. Both count as true, so the <code>or</code> stops. 2 calls.</li>
          <li><strong>Remainder 2:</strong> 2, then 0. The <code>or</code> has to go on. 3 calls.</li>
        </ul>
        <p>Each remainder turns up twice: <M>{r`2 \times (2 + 2 + 3) = 14`}</M>.</p>
        <p><strong>Check:</strong> without the shortcuts there would be 18. Four were skipped, one each time <code>i</code> has remainder 0 or 1.</p>
      </>
    ),
  },
  {
    id: "op-b3", band: 2, many: true,
    statement: <><code>a</code> is any whole number, positive or negative, and <code>b</code> is any whole number above 0. Which are always true?</>,
    options: opts(<code>{"a == (a // b) * b + a % b"}</code>, <code>{"0 <= a % b < b"}</code>, <code>{"a // b == int(a / b)"}</code>, <code>{"(-a) // b == -(a // b)"}</code>),
    verify: "A, B",
    solution: (
      <>
        <p>A and B are the two halves of the rule for dividing. C and D fail for negative numbers, because one side rounds down and the other cuts towards zero.</p>
        <p><strong>Check:</strong> take <code>a = -7</code>, <code>b = 2</code>. <strong>C:</strong> <M>{r`-4`}</M> against <M>{r`-3`}</M>. <strong>D:</strong> 3 against 4.</p>
      </>
    ),
  },
  {
    id: "op-b4", band: 2,
    statement: <>What number is printed?</>,
    code: `n, m = 4071, 0
while n > 0:
    m = m * 10 + n % 10
    n //= 10
print(m)`,
    answer: r`1704`, verify: "1704",
    solution: (
      <>
        <p>Each round takes the last digit off <code>n</code> and puts it at the end of <code>m</code>: 1, 17, 170, 1704. The digits come out reversed.</p>
        <p><strong>Check:</strong> four digits, four rounds. A number ending in 0 would lose it, since <code>m</code> can&rsquo;t start with a zero.</p>
      </>
    ),
  },
  {
    id: "op-b5", band: 2, many: true,
    statement: <><code>x</code> is 0. Which of these stop with an error?</>,
    options: opts(<code>x and 1 / x</code>, <code>1 / x and x</code>, <code>x == 0 or 1 / x &gt; 2</code>, <code>x != 0 or 1 / x &gt; 2</code>),
    verify: "B, D",
    solution: (
      <>
        <p>The left side is always worked out. The right side only if it&rsquo;s still needed.</p>
        <p><strong>A:</strong> 0 settles the <code>and</code>. <strong>B:</strong> the division is on the left, so it happens. <strong>C:</strong> true settles the <code>or</code>.{" "}
          <strong>D:</strong> false doesn&rsquo;t settle an <code>or</code>, so the division happens.</p>
        <p><strong>Check:</strong> to guard a division, write <code>x != 0 and …</code>. D is that line with the wrong word in it.</p>
      </>
    ),
  },
  {
    id: "op-c1", band: 3,
    statement: <>What number is printed?</>,
    code: `print(7 ** 2027 % 10)`,
    hints: [<span key="1">The power has over 1,700 digits and you only need the last one. What are the last digits of <M>{r`7, 7^2, 7^3, 7^4, \ldots`}</M>?</span>, <span key="2">They go 7, 9, 3, 1 and then start again. Where in the cycle is 2027?</span>],
    answer: r`3`, verify: "3",
    technique: "only the last digit matters at each step, and last digits have to repeat",
    solution: (
      <>
        <p>Multiplying by 7 changes the last digit in a way that depends only on the last digit: <M>{r`7 \to 9 \to 3 \to 1 \to 7`}</M>. The cycle has length 4, and{" "}
          <M>{r`2027 = 4 \times 506 + 3`}</M>. The third in the cycle is 3.</p>
        <p><strong>Check:</strong> <M>{r`7^4 = 2401`}</M> ends in 1, so multiplying by it again and again never changes the last digit.</p>
      </>
    ),
  },
  {
    id: "op-c2", band: 3,
    statement: <>What number is printed?</>,
    code: `print(sum(n & (n - 1) == 0 for n in range(1, 1001)))`,
    hints: [<span key="1"><code>&amp;</code> goes before <code>==</code>. So for which <code>n</code> is <code>n &amp; (n - 1)</code> zero?</span>, <span key="2">It wipes out the lowest 1. Zero is left only if there was just one 1 to begin with.</span>],
    answer: r`10`, verify: "10",
    technique: "turn the bit condition into words: exactly one 1 means a power of two",
    solution: (
      <>
        <p>So the sum counts the powers of 2 from 1 to 1000: 1, 2, 4, …, 512. That&rsquo;s <M>{r`2^0`}</M> to <M>{r`2^9`}</M>, ten of them.</p>
        <p><strong>Check:</strong> for <M>{r`n = 6`}</M>: <M>{r`110 \mathbin{\&} 101 = 100`}</M>, not zero. For <M>{r`n = 8`}</M>: <M>{r`1000 \mathbin{\&} 0111 = 0`}</M>.</p>
      </>
    ),
  },
  {
    id: "op-c3", band: 3,
    statement: <>What number is printed?</>,
    code: `x = 0
for i in range(1, 101):
    x ^= i
print(x)`,
    hints: [<span key="1">Order doesn&rsquo;t matter for <code>^</code>, so you can group. Look at 4, 5, 6 and 7 together.</span>, <span key="2">Any four in a row that start at a multiple of 4 cancel to 0. What&rsquo;s left over at the two ends?</span>],
    answer: r`100`, verify: "100",
    technique: "exclusive or cancels in groups of four",
    solution: (
      <>
        <p><M>{r`4 \oplus 5 = 1`}</M> and <M>{r`6 \oplus 7 = 1`}</M>, so the four together give 0. The same goes for every block <M>{r`4k, 4k+1, 4k+2, 4k+3`}</M>. The blocks from 4 to 99 all vanish.</p>
        <p>Left over: <M>{r`1 \oplus 2 \oplus 3 = 0`}</M> and the last number, 100.</p>
        <p><strong>Check:</strong> try it up to 8: 1, 3, 0, 4, 1, 7, 0, 8. After every multiple of 4 you get that multiple itself.</p>
      </>
    ),
  },
  {
    id: "op-c4", band: 3, many: true,
    statement: <><code>a</code>, <code>b</code> and <code>c</code> are each <code>True</code> or <code>False</code>. Which of these agree with <code>a or b and c</code> in all eight cases?</>,
    options: opts(<code>(a or b) and c</code>, <code>(a or b) and (a or c)</code>, <code>a or (b and c)</code>, <code>not (not a and (not b or not c))</code>),
    hints: [<span key="1">Don&rsquo;t write four tables. First put the brackets into the original.</span>, <span key="2">Then see what each one says when <code>a</code> is true, and when <code>a</code> is false.</span>],
    verify: "B, C, D",
    technique: "split on one variable; two smaller questions replace eight cases",
    solution: (
      <>
        <p>The original is <code>a or (b and c)</code>, which is <strong>C</strong>. If <code>a</code> is true it&rsquo;s true. If not, it&rsquo;s <code>b and c</code>.</p>
        <p><strong>B:</strong> <code>a</code> true makes both brackets true. <code>a</code> false leaves <code>b and c</code>. The same. <strong>D:</strong> push the outer <code>not</code> in: it
          becomes <code>a or (b and c)</code>. <strong>A:</strong> with <code>a</code> true and <code>c</code> false it&rsquo;s false. Different.</p>
        <p><strong>Check:</strong> A is what you get if you read the original from left to right without knowing which word is stronger.</p>
        <MathBlock>{r`a \lor (b \land c) \;=\; (a \lor b) \land (a \lor c)`}</MathBlock>
      </>
    ),
  },
];
