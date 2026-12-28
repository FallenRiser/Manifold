import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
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
      <Solve
        idea={<>To compare how fast things grow, <strong>divide</strong> all by what they share, here <M>{r`n`}</M>. Then compare what’s left. The rule: any positive power of <M>{r`n`}</M> beats any power of <M>{r`\log n`}</M> in the end.</>}
        choices={[
          <>Divide <M>{r`n \log n`}</M> by <M>{r`n`}</M>, and <M>{r`\log n`}</M> is left. It does grow, but slower than any power of <M>{r`n`}</M>. So it loses to B.</>,
          <>Divide <M>{r`n^{1.5}`}</M> by <M>{r`n`}</M>, and <M>{r`\sqrt n`}</M> is left. That’s a power of <M>{r`n`}</M>, and in the end it beats every power of a logarithm. So B grows fastest.</>,
          <>Divide by <M>{r`n`}</M>, and <M>{r`(\log n)^2`}</M> is left. That’s only a power of a logarithm, and any power of <M>{r`n`}</M> beats it in the end.</>,
          <>Divide <M>{r`100n`}</M> by <M>{r`n`}</M>, and 100 is left. That’s a constant and doesn’t grow at all. So D is the slowest of the four, however large the 100 looks at the start.</>,
        ]}
        right="B"
        check={<>“In the end” matters. At <M>{r`n = 1000`}</M>, <M>{r`(\log_2 n)^2 \approx 99`}</M> is still larger than <M>{r`\sqrt n \approx 32`}</M>. At <M>{r`n = 10^9`}</M> it’s 894 against 31,623. Growth talks about large <M>{r`n`}</M> only.</>}
      />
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
      <Solve
        idea={<>Count how often the innermost line runs. The inner loop depends on <code>i</code>: for i = 0 it runs 0 times, for i = 1 once, and so on. So <strong>add up</strong> the lengths.</>}
        steps={[
          { do: <>For n = 10, the inner loop runs 0, 1, 2, up to 9 times. Add these numbers.</>, math: r`0 + 1 + 2 + \cdots + 9 = \frac{10 \cdot 9}{2} = 45` },
          { do: <>For n = 100, the same sum goes up to 99.</>, math: r`\frac{100 \cdot 99}{2} = 4950` },
        ]}
        check={<>Another view: it counts pairs with <M>{r`j < i`}</M>, so <M>{r`\binom{10}{2} = 45`}</M>. Ten times the input, about a hundred times the work: it grows like <M>{r`n^2`}</M>, though it’s only half of <M>{r`n \cdot n`}</M>.</>}
      />
    ),
  },
  {
    id: "g-a3", band: 1, many: true,
    statement: <>Which are true of <M>{r`3n^2 + 5n\log n + 7`}</M>?</>,
    options: opts(<>it is <M>{r`O(n^2)`}</M></>, <>it is <M>{r`O(n^3)`}</M></>, <>it is <M>{r`\Theta(n^2)`}</M></>, <>it is <M>{r`O(n\log n)`}</M></>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>For large <M>{r`n`}</M> only the <strong>largest</strong> term counts, without its factor: here <M>{r`n^2`}</M>. Big O is an <strong>upper limit</strong>: “grows at most like”. Theta means “grows exactly like”.</>}
        choices={[
          <><M>{r`O(n^2)`}</M> says “grows at most like <M>{r`n^2`}</M>”. The largest term is <M>{r`3n^2`}</M>, and the other two are smaller, so all of it together stays below a multiple of <M>{r`n^2`}</M>.</>,
          <><M>{r`O`}</M> only gives an upper limit. If it grows at most like <M>{r`n^2`}</M>, it grows at most like <M>{r`n^3`}</M> too. True, but it tells you less.</>,
          <><M>{r`\Theta(n^2)`}</M> says “grows exactly like <M>{r`n^2`}</M>”, so at most and at least. At most we know from A. At least holds too, because the <M>{r`3n^2`}</M> alone is already that large.</>,
          <><M>{r`n \log n`}</M> would have to be an upper limit. But the <M>{r`3n^2`}</M> in the sum gets larger than any multiple of <M>{r`n \log n`}</M>. So it’s false.</>,
        ]}
        right="A, B, C"
        check={<>The test for Theta: divide by <M>{r`n^2`}</M> and let <M>{r`n`}</M> grow. <M>{r`3 + \frac{5 \log n}{n} + \frac{7}{n^2} \to 3`}</M>. A positive number, so it’s <M>{r`\Theta(n^2)`}</M>.</>}
      />
    ),
  },
  {
    id: "g-a4", band: 1,
    statement: <>A method does a fixed amount of work and then calls itself once on half the input: <M>{r`T(n) = T(n/2) + c`}</M>. How does it grow?</>,
    options: opts(<M>{r`\Theta(1)`}</M>, <M>{r`\Theta(\log n)`}</M>, <M>{r`\Theta(n)`}</M>, <M>{r`\Theta(n\log n)`}</M>),
    verify: "B",
    solution: (
      <Solve
        idea={<>Write out the levels. Each call does a fixed amount of work <M>{r`c`}</M> and makes <strong>one</strong> call on half. So the question is: how often can you halve <M>{r`n`}</M> until 1 is left?</>}
        steps={[
          { do: <>The sizes: <M>{r`n`}</M>, <M>{r`\frac n2`}</M>, <M>{r`\frac n4`}</M>, …, 1. That’s <M>{r`\log_2 n`}</M> steps.</> },
          { do: <>There are about <M>{r`\log_2 n`}</M> of these calls, and each costs the same fixed amount, <M>{r`c`}</M>.</>, math: r`c \cdot \log_2 n` },
        ]}
        choices={[
          <>One call costs a constant, but the number of calls isn’t constant: each time <M>{r`n`}</M> doubles, one more call is needed. So the total grows, if only slowly.</>,
          <>Halving <M>{r`n`}</M> until 1 is left takes <M>{r`\log_2 n`}</M> steps. Each step costs the same fixed amount. So the total grows like <M>{r`\log n`}</M>.</>,
          <>To get <M>{r`n`}</M>, each call would have to do work in proportion to its size. Then <M>{r`n + \frac n2 + \frac n4 + \cdots`}</M> would be about <M>{r`2n`}</M>. Here each call costs only <M>{r`c`}</M>.</>,
          <>That would need two calls and work proportional to the size.</>,
        ]}
        right="B"
        check={<>Doubling <M>{r`n`}</M> adds exactly one more level. For a million it’s 20 steps. This is binary search.</>}
      />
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
      <Solve
        idea={<><code>i</code> is multiplied by 3 in every round. So after <M>{r`c`}</M> rounds it’s <M>{r`3^c`}</M>. The loop stops as soon as that’s at least 1000.</>}
        steps={[
          { do: <>The value triples in each round. So write down the powers of 3.</>, math: r`1, \ 3, \ 9, \ 27, \ 81, \ 243, \ 729, \ 2187` },
          { do: <>729 is still below 1000, so there’s one more round.</>, math: r`7` },
        ]}
        check={<><M>{r`\log_3 1000 \approx 6.29`}</M>, rounded up to 7. The condition is tested <strong>before</strong> each round, so the last value, 2187, may lie well above the limit.</>}
      />
    ),
  },
  {
    id: "g-b1", band: 2,
    statement: <><M>{r`T(n) = 3T(n/2) + n`}</M> grows like <M>{r`n^p`}</M>. What is <M>p</M>, to two decimal places?</>,
    answer: r`1.58`, verify: "1.58",
    solution: (
      <Solve
        idea={<>Compare one level with the next. Each call makes <strong>3</strong> calls on <strong>half</strong> the size. So the work on a level is <M>{r`\frac32`}</M> times that of the level above. It grows on the way down, so the <strong>bottom</strong> decides. Count the calls there.</>}
        steps={[
          { do: <>There are <M>{r`\log_2 n`}</M> levels, and each multiplies the number of calls by 3.</>, math: r`3^{\log_2 n} = n^{\log_2 3}` },
          { do: <>Turn the power round: <M>{r`3^{\log_2 n}`}</M> is the same as <M>{r`n^{\log_2 3}`}</M>. This is the exponent.</>, math: r`\log_2 3 = \frac{\log 3}{\log 2} \approx 1.58` },
        ]}
        check={<>With two calls you’d get <M>{r`n \log n`}</M>, with four <M>{r`n^2`}</M>. Three lies in between, and so does 1.58. This is how you multiply long numbers faster than at school.</>}
      />
    ),
  },
  {
    id: "g-b2", band: 2,
    statement: <>If <M>{r`S(n) = S(n-1) + n`}</M> with <M>{r`S(0) = 0`}</M>, what is <M>{r`S(100)`}</M>? If <M>{r`T(n) = 2T(n-1) + 1`}</M> with{" "}
      <M>{r`T(0) = 0`}</M>, what is <M>{r`T(10)`}</M>?</>,
    answer: r`5050,\ \ 1023`, verify: "5050, 1023",
    solution: (
      <Solve
        idea={<>Write out the first few values and look for the pattern. The first adds <M>{r`n`}</M> each time. The second <strong>doubles</strong> and adds 1.</>}
        steps={[
          { do: <>The first adds its <M>{r`n`}</M> at every level, so you get the sum of the numbers from 1 to 100.</>, math: r`S(100) = 1 + 2 + \cdots + 100 = \frac{100 \cdot 101}{2} = 5050` },
          { do: <>The second: 0, 1, 3, 7, 15, … Each is one less than a power of 2.</>, math: r`T(10) = 2^{10} - 1 = 1023` },
        ]}
        check={<>Does the pattern hold? <M>{r`2(2^n - 1) + 1 = 2^{n+1} - 1`}</M>. Yes. Both make the problem smaller by one. What makes the second explode is the 2 in front.</>}
      />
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
      <Solve
        idea={<>The inner loop doesn’t depend on <code>i</code>. So its number of rounds is the same each time, and you may <strong>multiply</strong>. It doubles <code>j</code> until it reaches 64.</>}
        steps={[
          { do: <><code>j</code> is 1, 2, 4, 8, 16, 32, and then 64 stops the loop.</>, math: r`6 \text{ rounds}` },
          { do: <>The outer loop runs 64 times.</>, math: r`64 \cdot 6 = 384` },
        ]}
        check={<>In general it’s <M>{r`n \cdot \log_2 n`}</M>. Compare with g-a2, where the inner loop did depend on the outer one: there you had to add up, not multiply.</>}
      />
    ),
  },
  {
    id: "g-b4", band: 2, many: true,
    statement: <>Which of these are <M>{r`\Theta(n\log n)`}</M>?</>,
    options: opts(<M>{r`T(n) = 2T(n/2) + n`}</M>, <M>{r`T(n) = T(n/2) + n`}</M>, <M>{r`T(n) = 2T(n/2) + 1`}</M>, <>an <M>{r`n\log n`}</M> sort, followed by one pass over the list</>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>For each recursion, compare the work on <strong>neighbouring levels</strong>. The same on every level: multiply by the number of levels. Shrinking: the top decides. Growing: the bottom decides.</>}
        choices={[
          <>Each level does <M>{r`n`}</M> work in all, because the two halves together are as large as the whole. There are about <M>{r`\log_2 n`}</M> levels. So the total is <M>{r`n \log n`}</M>.</>,
          <>The levels cost <M>{r`n`}</M>, <M>{r`\frac n2`}</M>, <M>{r`\frac n4`}</M>, …, together less than <M>{r`2n`}</M>. Linear.</>,
          <>The levels cost 1, 2, 4, …, <M>{r`n`}</M>. Together about <M>{r`2n`}</M>. Linear.</>,
          <>The sort costs <M>{r`n \log n`}</M> and the pass costs <M>{r`n`}</M>. In a sum only the larger one counts, so together it’s still <M>{r`n \log n`}</M>.</>,
        ]}
        right="A, D"
        check={<>A, B and C differ in a single symbol each. So always work out what happens from one level to the next before you name the answer.</>}
      />
    ),
  },
  {
    id: "g-b5", band: 2,
    statement: <>A program takes 2 seconds on 1,000 rows. How many seconds would you expect on 5,000 rows if it&rsquo;s <M>{r`\Theta(n^2)`}</M>? And on 2,000 rows if
      it&rsquo;s <M>{r`\Theta(n^3)`}</M>?</>,
    answer: r`50,\ \ 16`, verify: "50, 16",
    solution: (
      <Solve
        idea={<>You don’t know the constant, and you don’t need it. If the time is <M>{r`c \cdot n^2`}</M>, then five times the size means <M>{r`5^2`}</M> times the time. Only the <strong>ratio</strong> of the sizes matters.</>}
        steps={[
          { do: <>5,000 rows are 5 times as many.</>, math: r`2 \cdot 5^2 = 50` },
          { do: <>2,000 rows are 2 times as many.</>, math: r`2 \cdot 2^3 = 16` },
        ]}
        check={<>It works backwards as well: time a program at <M>{r`n`}</M> and at <M>{r`2n`}</M>. If the ratio is about 4, it’s quadratic. If it’s about 8, it’s cubic.</>}
      />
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
      <Solve
        idea={<>The inner loop goes from 0 to <M>{r`n`}</M> in steps of <code>i</code>. So it runs about <M>{r`\frac ni`}</M> times: often for small <code>i</code>, only once at the end. <strong>Add up</strong> these lengths.</>}
        steps={[
          { do: <>For each <M>{r`i`}</M> the inner loop runs about <M>{r`\frac ni`}</M> times. Add these up and take out the <M>{r`n`}</M>.</>, math: r`\frac n1 + \frac n2 + \frac n3 + \cdots + \frac nn = n\left(1 + \frac12 + \frac13 + \cdots + \frac1n\right)` },
          { do: <>The bracket grows like <M>{r`\ln n`}</M>.</>, math: r`\approx n \ln n` },
        ]}
        choices={[
          <>The first round alone costs <M>{r`n`}</M>, and many others come on top.</>,
          <>The inner loop runs about <M>{r`\frac{n}{i}`}</M> times for each <M>{r`i`}</M>. All together that’s <M>{r`n\left(1 + \frac12 + \frac13 + \cdots + \frac1n\right)`}</M>. The bracket grows like <M>{r`\log n`}</M>, so the total grows like <M>{r`n \log n`}</M>.</>,
          <>Too much. The bracket grows much more slowly than <M>{r`\sqrt n`}</M>.</>,
          <>That would be right if the inner loop ran <M>{r`n`}</M> times for every <M>{r`i`}</M>. But it goes in steps of <M>{r`i`}</M>, so it gets shorter and shorter.</>,
        ]}
        right="B"
        check={<>For <M>{r`n = 12`}</M> it prints 41, far below 144. “Two nested loops” doesn’t automatically mean <M>{r`n^2`}</M>. The sieve for prime numbers has just this shape.</>}
      />
    ),
  },
  {
    id: "g-c2", band: 3,
    statement: <><M>{r`T(n) = 4T(n/2) + n^2`}</M> with <M>{r`T(1) = 1`}</M>. What is <M>{r`T(16)`}</M> exactly?</>,
    hints: [<span key="1">Don&rsquo;t substitute five times. Work out the cost of each level.</span>, <span key="2">Level <M>k</M> has <M>{r`4^k`}</M> calls on size <M>{r`16/2^k`}</M>. What do they cost together?</span>],
    answer: r`1280`, verify: "1280",
    technique: "add by levels: when they all cost the same, the answer is one level times the number of levels",
    solution: (
      <Solve
        idea={<>Go level by level. Each level has 4 times as many calls, on half the size, and the work is the <strong>square</strong> of the size, so a quarter. The two cancel: every level costs the same.</>}
        steps={[
          { do: <>Level <M>{r`k`}</M> has <M>{r`4^k`}</M> calls of size <M>{r`\frac{16}{2^k}`}</M>.</>, math: r`4^k \cdot \left(\frac{16}{2^k}\right)^2 = 256` },
          { do: <>The sizes 16, 8, 4, 2, 1 make five levels.</>, math: r`5 \cdot 256 = 1280` },
        ]}
        check={<>From the bottom: <M>{r`T(2) = 4 \cdot 1 + 4 = 8`}</M>, <M>{r`T(4) = 4 \cdot 8 + 16 = 48`}</M>, <M>{r`T(8) = 4 \cdot 48 + 64 = 256`}</M>, <M>{r`T(16) = 4 \cdot 256 + 256 = 1280`}</M>. The same.</>}
      />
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
      <Solve
        idea={<>The array is copied only when it’s <strong>full</strong>. That happens at the sizes 1, 2, 4, 8 and so on, because the space doubles each time. Each copy moves as many items as are in it.</>}
        steps={[
          { do: <>Up to 1,000 items it’s full at 1, 2, 4, …, 512.</>, math: r`1 + 2 + 4 + \cdots + 512 = 1023` },
        ]}
        check={<>That’s about <strong>one</strong> copy for each item added. So a single append is sometimes slow, but 1,000 of them are cheap together. If the space grew only by 1 each time, it would be <M>{r`1 + 2 + \cdots + 999 = 499500`}</M> copies.</>}
      />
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
      <Solve
        idea={<>The inner loop runs <code>n</code> times, and then <code>n</code> is halved. So the total is n plus half of it plus half of that, always rounded down. Add up.</>}
        steps={[
          { do: <>For 64, each round does half as much as the one before.</>, math: r`64 + 32 + 16 + 8 + 4 + 2 + 1 = 127` },
          { do: <>For 1,000, halve again and again, and round down each time.</>, math: r`1000 + 500 + 250 + 125 + 62 + 31 + 15 + 7 + 3 + 1 = 1994` },
        ]}
        check={<>Both are just under <M>{r`2n`}</M>: so it’s <strong>linear</strong>, although there’s a loop in a loop. The missing part is no accident either: it’s the number of 1s in binary. 1000 is 1111101000, with six of them, and <M>{r`2000 - 6 = 1994`}</M>.</>}
      />
    ),
  },
];
