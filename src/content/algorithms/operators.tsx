import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<>Which sign is stronger? First powers, then <code>*</code>, <code>/</code>, <code>//</code> and <code>%</code> from left to right, and last <code>+</code> and <code>-</code>. So everything to the right of the minus is one block.</>}
        steps={[
          { do: <>The power binds most tightly, so it’s done first.</>, math: r`3^2 = 9` },
          { do: <><code>*</code> and <code>//</code> have the same rank, so go from left to right. <M>{r`\frac{18}{4} = 4.5`}</M> is rounded down to 4.</>, math: r`2 \cdot 9 = 18, \qquad 18 \mathbin{//} 4 = 4` },
          { do: <>The minus has the lowest rank, so it comes last.</>, math: r`17 - 4 = 13` },
        ]}
        check={<>With all brackets: <code>17 - ((2 * (3 ** 2)) // 4)</code>. If you’re ever unsure in your own code, write the brackets.</>}
      />
    ),
  },
  {
    id: "op-a2", band: 1, many: true,
    statement: <>Which of these are equal to 2?</>,
    options: opts(<code>{"14 // 5"}</code>, <code>{"-5 // 2"}</code>, <code>17 % 5</code>, <code>int(-2.9)</code>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<><code>//</code> rounds <strong>down</strong>, so towards minus infinity. <code>%</code> gives the remainder. <code>int</code> cuts the fraction off, so it goes towards <strong>zero</strong>.</>}
        choices={[
          <><code>//</code> divides and rounds <strong>down</strong>. 14 divided by 5 is 2.8, and rounded down that’s 2.</>,
          <>−5 divided by 2 is −2.5. Rounding down means going to the next smaller whole number, and that’s −3, not −2.</>,
          <><code>%</code> gives the remainder. 5 fits into 17 three times, that’s 15, and 2 are left over: <M>{r`17 = 3 \cdot 5 + 2`}</M>.</>,
          <><code>int</code> cuts off the fraction, so −2.9 becomes −2. That’s nearer to 0, not a rounding down. And −2 isn’t 2.</>,
        ]}
        right="A, C"
        check={<>From a negative number B and D go in opposite directions: rounding down makes it smaller, cutting off makes it larger. For positive numbers there’s no difference.</>}
      />
    ),
  },
  {
    id: "op-a3", band: 1,
    statement: <>What three numbers are printed?</>,
    code: `print(-13 // 4, -13 % 4, 13 % -4)`,
    answer: r`-4,\ \ 3,\ \ -3`, verify: "-4, 3, -3",
    solution: (
      <Solve
        idea={<><code>//</code> rounds down, and the remainder makes the sum right: number = divisor · quotient + remainder. So first find the quotient, and then see what’s missing.</>}
        steps={[
          { do: <><M>{r`-13/4 = -3.25`}</M>, rounded down.</>, math: r`-4` },
          { do: <>What’s missing from <M>{r`4 \cdot (-4) = -16`}</M> to −13?</>, math: r`3` },
          { do: <><M>{r`13/(-4) = -3.25`}</M>, down to −4 again. <M>{r`(-4) \cdot (-4) = 16`}</M>. What’s missing to 13?</>, math: r`-3` },
        ]}
        check={<>The remainder always has the sign of the number you divide <strong>by</strong>: 4 gives 3, and −4 gives −3. That’s Python’s rule. Some other languages do it differently.</>}
      />
    ),
  },
  {
    id: "op-a4", band: 1, many: true,
    statement: <>Which of these count as true in an <code>if</code>?</>,
    options: opts(<code>[] or 0</code>, <code>&quot;0&quot;</code>, <code>not (3 and 0)</code>, <code>0.0 or &quot;&quot;</code>),
    verify: "B, C",
    solution: (
      <Solve
        idea={<>In a condition, only a few things count as false: zero, <code>None</code>, and everything <strong>empty</strong>. All others count as true. And <code>or</code> and <code>and</code> don’t give True or False, they hand back one of the two values.</>}
        choices={[
          <><code>or</code> hands back the first value that counts as true, or else the last one. <code>[]</code> is empty and counts as false, so you get the 0. And 0 counts as false too.</>,
          <>A text counts as false only if it’s <strong>empty</strong>. This one has a character in it, and it doesn’t matter that it’s a zero.</>,
          <><code>3 and 0</code> gives the 0, because the 3 counts as true and the decision falls to the right side. And <code>not 0</code> is True.</>,
          <>0.0 counts as false, so <code>or</code> hands back the right side, the empty text. That counts as false too.</>,
        ]}
        right="B, C"
        check={<>The trap is B: <code>{"\"0\""}</code> looks like zero, but it’s a text of length 1. The same goes for <code>[0]</code>: a list with one item isn’t empty.</>}
      />
    ),
  },
  {
    id: "op-a5", band: 1,
    statement: <>What number is printed?</>,
    code: `print(sum([5 > 3 > 1, (5 > 3) > 1, 5 > 3 == True]))`,
    answer: r`1`, verify: "1",
    solution: (
      <Solve
        idea={<>Python reads <code>{"a > b > c"}</code> as a <strong>chain</strong>: <code>{"a > b and b > c"}</code>. With brackets it’s no chain any more: the bracket gives True or False, and those count as 1 and 0.</>}
        steps={[
          { do: <><code>{"5 > 3 > 1"}</code>: 5 &gt; 3 and 3 &gt; 1.</>, math: r`\text{True}` },
          { do: <><code>{"(5 > 3) > 1"}</code>: True &gt; 1, so 1 &gt; 1.</>, math: r`\text{False}` },
          { do: <><code>{"5 > 3 == True"}</code>: a chain too: 5 &gt; 3 and 3 == True. But 3 isn’t 1.</>, math: r`\text{False}` },
          { do: <>In a sum, True counts as 1 and False as 0. Only one of the three is True.</>, math: r`1` },
        ]}
        check={<>So never write <code>== True</code>. It’s superfluous, and as you see it can even change the meaning.</>}
      />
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
      <Solve
        idea={<><code>^</code> (xor) has two handy properties: a number with itself gives 0, and a number with 0 stays. So something that’s been mixed in can be taken <strong>out again</strong> by mixing it in a second time. Call the starting values <M>{r`x = 12`}</M> and <M>{r`y = 5`}</M>.</>}
        steps={[
          { do: <>Go line by line. Write what’s in <code>a</code> and <code>b</code>, not as numbers but with x and y.</>, why: <><RowTable cols="line a b" rows="start x y | first x^y y | second x^y x^y^y_=_x | third x^y^x_=_y x" /><MathBlock tight>{r`5 \quad 12`}</MathBlock></> },
        ]}
        check={<>In binary: 12 is 1100 and 5 is 0101. <M>{r`1100 \oplus 0101 = 1001`}</M>. Then <M>{r`1001 \oplus 0101 = 1100`}</M>. Then <M>{r`1001 \oplus 1100 = 0101`}</M>. They’ve changed places without a third name.</>}
      />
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
      <Solve
        idea={<><code>and</code> and <code>or</code> stop as soon as the result is certain. <code>f(i) and f(i + 1)</code>: if the first is 0, the second isn’t called. <code>… or f(i + 2)</code>: only if the left side is false. It all depends on the remainder of <code>i</code> by 3.</>}
        steps={[
          { do: <>Remainder 0: f(i) is 0, so <code>and</code> stops. <code>or</code> needs its right side.</>, math: r`2 \text{ calls}` },
          { do: <>Remainder 1: 1, then 2. Both true, so <code>or</code> stops.</>, math: r`2 \text{ calls}` },
          { do: <>Remainder 2: 2, then 0. So <code>or</code> has to go on.</>, math: r`3 \text{ calls}` },
          { do: <>Each remainder comes up twice for i = 0 to 5.</>, math: r`2 \cdot (2 + 2 + 3) = 14` },
        ]}
        check={<>Without the shortcuts there would be <M>{r`6 \cdot 3 = 18`}</M> calls. Four were skipped: one each time the remainder is 0 or 1.</>}
      />
    ),
  },
  {
    id: "op-b3", band: 2, many: true,
    statement: <><code>a</code> is any whole number, positive or negative, and <code>b</code> is any whole number above 0. Which are always true?</>,
    options: opts(<code>{"a == (a // b) * b + a % b"}</code>, <code>{"0 <= a % b < b"}</code>, <code>{"a // b == int(a / b)"}</code>, <code>{"(-a) // b == -(a // b)"}</code>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>The rule for whole division: <M>{r`a = q \cdot b + r`}</M>, with a remainder from 0 to <M>{r`b - 1`}</M>. That’s what Python promises, also for negative <M>{r`a`}</M>. For the others, test a negative number.</>}
        choices={[
          <>Python defines <code>//</code> and <code>%</code> so that this always holds: the full groups of <M>{r`b`}</M>, plus what’s left over, give back <M>{r`a`}</M>. That’s true for negative <M>{r`a`}</M> as well.</>,
          <>For a positive <M>{r`b`}</M> the remainder is always between 0 and <M>{r`b - 1`}</M>, also if <M>{r`a`}</M> is negative. For example, <code>-7 % 3</code> is 2, because <M>{r`-7 = -3 \cdot 3 + 2`}</M>.</>,
          <>Take a = −7 and b = 2: <code>-7 // 2</code> is −4, but <code>int(-3.5)</code> is −3.</>,
          <>Try <M>{r`a = 7`}</M> and <M>{r`b = 2`}</M>. The left side is <code>-7 // 2</code>, and that’s −4. The right side is <code>-(7 // 2)</code>, and that’s −3. They differ, because <code>//</code> always rounds down.</>,
        ]}
        right="A, B"
        check={<>C and D fail because one side rounds <strong>down</strong> and the other cuts towards zero. For <M>{r`a \ge 0`}</M> C would be true. So whenever you see “always”, try a negative number.</>}
      />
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
      <Solve
        idea={<><code>n % 10</code> is the last digit, <code>n // 10</code> is the number without it. <code>m * 10 + digit</code> puts the digit at the end of m. So digits are taken off one number and put onto the other.</>}
        steps={[
          { do: <>In each round, <code>% 10</code> takes the last digit, and <code>// 10</code> cuts it off.</>, why: <><RowTable cols="round n digit m" rows="1 4071 1 1 | 2 407 7 17 | 3 40 0 170 | 4 4 4 1704" /><MathBlock tight>{r`1704`}</MathBlock></> },
        ]}
        check={<>The digits come out reversed. Four digits, four rounds. A number that ends in 0 would lose it: 120 becomes 21, because m can’t begin with a zero.</>}
      />
    ),
  },
  {
    id: "op-b5", band: 2, many: true,
    statement: <><code>x</code> is 0. Which of these stop with an error?</>,
    options: opts(<code>x and 1 / x</code>, <code>1 / x and x</code>, <code>x == 0 or 1 / x &gt; 2</code>, <code>x != 0 or 1 / x &gt; 2</code>),
    verify: "B, D",
    solution: (
      <Solve
        idea={<>The <strong>left</strong> side is always worked out. The right side only if it’s still needed: after <code>and</code> if the left was true, after <code>or</code> if it was false. x is 0, so ask: is the division reached?</>}
        choices={[
          <><code>and</code> stops as soon as the result is certain. <code>x</code> is 0 and counts as false, so the right side is never looked at. No division, no error: the result is 0.</>,
          <>The division stands on the left, so it’s done first. Nothing can stop it, and dividing by 0 is a <code>ZeroDivisionError</code>.</>,
          <><code>x == 0</code> is True. For an <code>or</code>, one true side is enough, so the right side is never looked at. No division, no error.</>,
          <><code>x != 0</code> is False. For an <code>or</code> that decides nothing yet, so the right side is worked out as well, and it divides by 0.</>,
        ]}
        right="B, D"
        check={<>To guard a division, write <code>{"x != 0 and 1 / x > 2"}</code>. D is that line with the wrong word in it, and it does the exact opposite: it divides <strong>only</strong> if x is 0.</>}
      />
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
      <Solve
        idea={<>Only the last digit matters, and the last digit of a product depends only on the last digits. So multiply by 7 again and again, and watch the last digit. Soon it <strong>repeats</strong>.</>}
        steps={[
          { do: <>Only the last digit matters. Write down the last digits of 7, 49, 343 and so on until they repeat.</>, math: r`7 \to 9 \to 3 \to 1 \to 7 \to \cdots` },
          { do: <>It has the length 4. What’s left of the exponent?</>, math: r`2027 = 4 \cdot 506 + 3` },
          { do: <>So look at the third number of the cycle.</>, math: r`3` },
        ]}
        check={<><M>{r`7^4 = 2401`}</M> ends in 1, so multiplying by it changes nothing about the last digit. And <M>{r`7^3 = 343`}</M> ends in 3. (<code>**</code> is stronger than <code>%</code>, so no brackets are needed.)</>}
      />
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
      <Solve
        idea={<>Taking 1 from a number turns its last 1 into a 0, and all the zeros behind it into ones. So <code>{"n & (n - 1)"}</code> removes the <strong>last 1</strong>. If nothing is left, there was only one 1: n is a power of 2.</>}
        steps={[
          { do: <>Which powers of 2 lie between 1 and 1000?</>, math: r`1, \ 2, \ 4, \ 8, \ 16, \ 32, \ 64, \ 128, \ 256, \ 512`, why: <><MathBlock tight>{r`10`}</MathBlock></> },
        ]}
        check={<>Test two: 6 is 110 and 5 is 101. Together 100, not 0. And 8 is 1000, 7 is 0111. Together 0. (In Python <code>==</code> is weaker than <code>{"&"}</code>, so the line needs no brackets.)</>}
      />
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
      <Solve
        idea={<>Look for a pattern in small pieces. Two neighbours that differ only in the last bit, such as 4 and 5, give <M>{r`4 \oplus 5 = 1`}</M>. Then <M>{r`6 \oplus 7 = 1`}</M> too. So a block of four, starting at a multiple of 4, gives 0.</>}
        steps={[
          { do: <>All blocks from 4 to 99 vanish: 4–7, 8–11, …, 96–99.</> },
          { do: <>Left over are 1, 2, 3 and 100. The first three cancel, because 1 and 2 mixed give 3.</>, math: r`1 \oplus 2 \oplus 3 = 0`, why: <><MathBlock tight>{r`0 \oplus 100 = 100`}</MathBlock></> },
        ]}
        check={<>Follow it up to 8: 1, 3, 0, 4, 1, 7, 0, 8. After every multiple of 4 you get that multiple itself. And 100 is one.</>}
      />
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
      <Solve
        idea={<><code>and</code> is stronger than <code>or</code>. So <code>a or b and c</code> means <code>a or (b and c)</code>. Test each option by splitting: what if a is true, what if it’s false?</>}
        choices={[
          <>With a true and c false it’s false. The original is true.</>,
          <>a true makes both brackets true. a false leaves <code>b and c</code>. The same.</>,
          <><code>and</code> binds more tightly than <code>or</code>. So Python reads the original just as if these brackets stood there.</>,
          <>Push the outer <code>not</code> in: <code>a or not (not b or not c)</code>, so <code>a or (b and c)</code>. The same.</>,
        ]}
        right="B, C, D"
        check={<>A is what you get if you read from left to right without knowing which word is stronger. It’s the same as with numbers: <M>{r`2 + 3 \cdot 4`}</M> isn’t <M>{r`(2 + 3) \cdot 4`}</M>.</>}
      />
    ),
  },
];
