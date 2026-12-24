import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for programming-and-algorithms/loops-and-comprehensions. scripts/alg_cases/loops.py runs the
// code, and counts how many items the lazy versions really look at.
const r = String.raw;

export const LOOP_PROBLEMS: Problem[] = [
  {
    id: "lo-a1", band: 1,
    statement: <>What number is printed?</>,
    code: `print(len([x for x in range(20) if x % 4 and x % 5]))`,
    answer: r`12`, verify: "12",
    solution: (
      <>
        <p>A remainder counts as true when it isn&rsquo;t 0. So it keeps the numbers that divide by neither 4 nor 5. Five of the twenty divide by 4 (0, 4, 8, 12, 16), four by 5 (0, 5, 10, 15), and 0 is in
          both: 8 are thrown out, 12 stay.</p>
        <p><strong>Check:</strong> 1, 2, 3, 6, 7, 9, 11, 13, 14, 17, 18, 19. Twelve.</p>
      </>
    ),
  },
  {
    id: "lo-a2", band: 1,
    statement: <>What two numbers are printed?</>,
    code: `total = 0
for i in range(1, 10):
    if i % 4 == 0:
        continue
    total += i
    if total > 15:
        break
print(i, total)`,
    answer: r`6,\ \ 17`, verify: "6, 17",
    solution: (
      <>
        <p>1, 3, 6, then 4 is skipped, then 11 after adding 5, then 17 after adding 6. That&rsquo;s more than 15, so the loop ends with <code>i</code> still 6.</p>
        <p><strong>Check:</strong> <M>{r`1 + 2 + 3 + 5 + 6 = 17`}</M>. The 4 is missing, as it should be.</p>
      </>
    ),
  },
  {
    id: "lo-a3", band: 1, many: true,
    statement: <>Which of these give <code>[0, 2, 4, 6, 8]</code>?</>,
    options: opts(<code>[x for x in range(10) if x % 2 == 0]</code>, <code>[2 * x for x in range(5)]</code>, <code>[x * 2 for x in range(10)]</code>, <code>list(range(0, 10, 2))</code>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A filters ten numbers down to five. B makes five and doubles them. D counts in twos and stops before 10. C doubles all ten, up to 18.</p>
        <p><strong>Check:</strong> the length settles it: 5, 5, 10, 5. Without an <code>if</code>, a comprehension is as long as what it loops over.</p>
      </>
    ),
  },
  {
    id: "lo-a4", band: 1,
    statement: <>What number is printed?</>,
    code: `print(sum(a * b for a, b in zip([1, 2, 3, 4], [5, 6, 7])))`,
    answer: r`38`, verify: "38",
    solution: (
      <>
        <MathBlock>{r`1 \times 5 + 2 \times 6 + 3 \times 7 = 38.`}</MathBlock>
        <p>The 4 has no partner, so <code>zip</code> drops it without a word.</p>
        <p><strong>Check:</strong> it&rsquo;s a dot product, as long as the two lists are equally long. If they aren&rsquo;t supposed to differ, that silence can hide a mistake.</p>
      </>
    ),
  },
  {
    id: "lo-a5", band: 1, many: true,
    statement: <>Each time, <code>g = (x for x in [3, 1, 2])</code> has just been made. Which statements are true?</>,
    options: opts(<><code>len(g)</code> is 3</>, <><code>sum(g)</code> is 6, and a second <code>sum(g)</code> is 0</>, <><code>g[0]</code> is 3</>, <><code>next(g)</code> is 3</>),
    verify: "B, D",
    solution: (
      <>
        <p>A generator can only hand over the next item. It doesn&rsquo;t know how many are to come, so A is an error, and it can&rsquo;t jump to a position, so C is one too.</p>
        <p><strong>Check:</strong> everything it can do is a string of <code>next</code>s. <code>sum</code> calls it until nothing is left.</p>
      </>
    ),
  },
  {
    id: "lo-b1", band: 2,
    statement: <>What three numbers are printed?</>,
    code: `m = [[1, 2, 3],
     [4, 5, 6]]
t = [[row[j] for row in m] for j in range(3)]
print(*t[1], len(t))`,
    answer: r`2,\ \ 5,\ \ 3`, verify: "2, 5, 3",
    solution: (
      <>
        <p>For each column number <code>j</code> it builds a list: item <code>j</code> of every row. So rows and columns change places. <code>t[1]</code> is the middle column, 2 and 5, and there are
          three columns.</p>
        <p><strong>Check:</strong> here one comprehension stands <em>inside</em> another, so the outer one is on the right. That&rsquo;s different from two <code>for</code>s in the same brackets.</p>
      </>
    ),
  },
  {
    id: "lo-b2", band: 2,
    statement: <>What two numbers are printed?</>,
    code: `out = []
for n in [12, 7, 30, 1]:
    for d in (2, 3, 5):
        if n % d:
            break
    else:
        out.append(n)
print(*out, len(out))`,
    answer: r`30,\ \ 1`, verify: "30, 1",
    solution: (
      <>
        <p>The inner loop breaks at the first <code>d</code> that leaves a remainder. The <code>else</code> runs only if none did, so only if 2, 3 and 5 all divide <code>n</code>. Of the four,
          that&rsquo;s 30.</p>
        <p><strong>Check:</strong> 12 gets past 2 and 3 and breaks at 5. The other two break at once.</p>
      </>
    ),
  },
  {
    id: "lo-b3", band: 2,
    statement: <>In which order are the five printed?</>,
    code: `print(*sorted([31, 12, 25, 41, 52], key=lambda x: x % 10))`,
    answer: r`31,\ 41,\ 12,\ 52,\ 25`, verify: "31, 41, 12, 52, 25",
    solution: (
      <>
        <p>It sorts by the last digit: 1, 2, 5, 1, 2. The two that end in 1 come first, then those in 2, then 25. Equal last digits keep the order they came in: 31 before 41, 12 before 52.</p>
        <p><strong>Check:</strong> the key only decides the order. The numbers themselves are printed whole.</p>
      </>
    ),
  },
  {
    id: "lo-b4", band: 2, many: true,
    statement: <><code>v</code> is a list of a million numbers, and the first one is positive. Which of these look at only a few items?</>,
    options: opts(<code>any(x &gt; 0 for x in v)</code>, <code>any([x &gt; 0 for x in v])</code>, <code>max(v) &gt; 0</code>, <code>next(x for x in v if x &gt; 0)</code>),
    verify: "A, D",
    solution: (
      <>
        <p>A and D ask a generator for one answer at a time, and the first one is enough. B has square brackets, so a list of a million answers is built before <code>any</code> starts. C has to see every
          number to know the largest.</p>
        <p><strong>Check:</strong> A and B differ by two brackets, and by a factor of a million.</p>
      </>
    ),
  },
  {
    id: "lo-b5", band: 2,
    statement: <>What two numbers are printed?</>,
    code: `d = {x % 4: x for x in range(10)}
print(len(d), sum(d.values()))`,
    answer: r`4,\ \ 30`, verify: "4, 30",
    solution: (
      <>
        <p>Only four keys are possible: 0, 1, 2, 3. A later item with the same key overwrites the earlier one. So each key ends up with its last <code>x</code>: 8, 9, 6 and 7. They add to 30.</p>
        <p><strong>Check:</strong> those are the last four numbers of the range, 6 to 9, one for each remainder.</p>
      </>
    ),
  },
  {
    id: "lo-c1", band: 3,
    statement: <>What two numbers are printed?</>,
    code: `looks = 0

def big(x):
    global looks
    looks += 1
    return x * x > 2000

print(next(x for x in range(1, 10**9) if big(x)), looks)`,
    hints: [<span key="1">A billion numbers, and the program finishes at once. When does it stop asking?</span>, <span key="2">At the first <code>x</code> whose square is over 2000. What&rsquo;s the square root of 2000, roughly?</span>],
    answer: r`45,\ \ 45`, verify: "45, 45",
    technique: "a lazy search costs as much as the position of the first hit",
    solution: (
      <>
        <p><M>{r`44^2 = 1936`}</M> and <M>{r`45^2 = 2025`}</M>. So the first hit is 45, and it was the 45th number tested.</p>
        <p><strong>Check:</strong> with square brackets instead of <code>next(…)</code> it would test all billion of them.</p>
      </>
    ),
  },
  {
    id: "lo-c2", band: 3,
    statement: <>What number is printed?</>,
    code: `print(sum(1 for a in range(1, 21)
            for b in range(a, 21)
            if (a + b) % 2 == 0))`,
    hints: [<span key="1">It counts pairs with <M>{r`a \le b`}</M>. When is the sum of two numbers even?</span>, <span key="2">When both are even or both are odd. Count the pairs inside each group of ten.</span>],
    answer: r`110`, verify: "110",
    technique: "split by a property that decides the test, then count pairs in each group",
    solution: (
      <>
        <p>Among 1 to 20 there are ten even and ten odd numbers. From ten numbers you can choose <M>{r`\binom{10}{2} = 45`}</M> pairs of different ones, plus 10 pairs of a number with itself: 55.</p>
        <MathBlock>{r`2 \times 55 = 110.`}</MathBlock>
        <p><strong>Check:</strong> all pairs with <M>{r`a \le b`}</M> number <M>{r`20 \times 21/2 = 210`}</M>. The other 100 are one even with one odd: <M>{r`10 \times 10`}</M>.</p>
      </>
    ),
  },
  {
    id: "lo-c3", band: 3,
    statement: <><code>iter(v)</code> gives something that hands out the items of <code>v</code> one by one. What two numbers are printed?</>,
    code: `it = iter(range(1, 101))
pairs = list(zip(it, it))
print(len(pairs), sum(a for a, b in pairs))`,
    hints: [<span key="1">Both places in <code>zip</code> hold the <em>same</em> thing. What happens when it asks for a first item and then for a second?</span>, <span key="2">The first pair is (1, 2). What&rsquo;s the next one?</span>],
    answer: r`50,\ \ 2500`, verify: "50, 2500",
    technique: "two requests to one source take two different items",
    solution: (
      <>
        <p>There&rsquo;s only one source, and each request takes its next item. So the pairs are (1, 2), (3, 4), …, (99, 100): 50 of them. The first ones are the odd numbers, which add to{" "}
          <M>{r`50^2 = 2500`}</M>.</p>
        <p><strong>Check:</strong> <code>zip(range(1, 101), range(1, 101))</code> would give 100 pairs of equal numbers. There, the two sources are separate.</p>
      </>
    ),
  },
  {
    id: "lo-c4", band: 3,
    statement: <>What number is printed?</>,
    code: `n, v = 3, [1, 2, 4]
g = (x * n for x in v)
n, v = 10, [100]
print(sum(g))`,
    hints: [<span key="1">The work is done on the last line. Which names are looked up then, and which one was looked up earlier?</span>, <span key="2">The thing the loop goes over is fetched at once. Everything else waits.</span>],
    answer: r`70`, verify: "70",
    technique: "the source of a generator is fixed when it's made; every other name is read when it runs",
    solution: (
      <>
        <p><code>v</code> is looked up when the generator is made, so it goes over 1, 2, 4. But <code>n</code> is only read when <code>sum</code> asks for items, and by then it&rsquo;s 10.</p>
        <MathBlock>{r`(1 + 2 + 4) \times 10 = 70.`}</MathBlock>
        <p><strong>Check:</strong> with square brackets everything happens on the second line, and the answer is 21.</p>
      </>
    ),
  },
];
