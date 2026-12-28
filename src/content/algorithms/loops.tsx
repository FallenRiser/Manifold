import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<>In a condition, 0 counts as false and every other number as true. So <code>x % 4</code> is true if there <strong>is</strong> a remainder. With <code>and</code>, the list keeps the numbers that are divisible by <strong>neither</strong> 4 nor 5.</>}
        steps={[
          { do: <>Thrown out are the multiples of 4: 0, 4, 8, 12, 16. And those of 5: 0, 5, 10, 15. The 0 is in both.</>, math: r`5 + 4 - 1 = 8` },
          { do: <>Take the thrown out numbers away from the twenty.</>, math: r`20 - 8 = 12` },
        ]}
        check={<>Write them out: 1, 2, 3, 6, 7, 9, 11, 13, 14, 17, 18, 19. Twelve.</>}
      />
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
      <Solve
        idea={<><code>continue</code> jumps to the next round at once and skips the rest. <code>break</code> leaves the loop for good. After that <code>i</code> keeps the value it had. Trace it.</>}
        steps={[
          { do: <>Go through the values of <code>i</code>. <code>continue</code> skips the rest of the round, and <code>break</code> ends the loop.</>, why: <><RowTable cols="i happens total" rows="1 add 1 | 2 add 3 | 3 add 6 | 4 skipped 6 | 5 add 11 | 6 add,_then_break 17" /><MathBlock tight>{r`6 \quad 17`}</MathBlock></> },
        ]}
        check={<><M>{r`1 + 2 + 3 + 5 + 6 = 17`}</M>. The 4 is missing, as it should be. And 11 wasn’t above 15 yet, so the loop had to go on.</>}
      />
    ),
  },
  {
    id: "lo-a3", band: 1, many: true,
    statement: <>Which of these give <code>[0, 2, 4, 6, 8]</code>?</>,
    options: opts(<code>[x for x in range(10) if x % 2 == 0]</code>, <code>[2 * x for x in range(5)]</code>, <code>[x * 2 for x in range(10)]</code>, <code>list(range(0, 10, 2))</code>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>A comprehension reads: “this value, for each x, if a condition holds”. Work out for each line which <code>x</code> it goes through and what it writes down.</>}
        choices={[
          <>It goes through 0 to 9 and keeps those that leave no remainder when divided by 2. That’s 0, 2, 4, 6 and 8.</>,
          <>It goes through 0 to 4 and writes down the double of each: 0, 2, 4, 6 and 8.</>,
          <>It goes through 0 to 9 and doubles <strong>all</strong> of them. So you get ten numbers, up to 18.</>,
          <><code>range(0, 10, 2)</code> starts at 0, goes on in steps of 2 and stops before 10. That gives 0, 2, 4, 6 and 8.</>,
        ]}
        right="A, B, D"
        check={<>The lengths decide it at once: 5, 5, 10, 5. Without an <code>if</code>, a comprehension is as long as what it goes through.</>}
      />
    ),
  },
  {
    id: "lo-a4", band: 1,
    statement: <>What number is printed?</>,
    code: `print(sum(a * b for a, b in zip([1, 2, 3, 4], [5, 6, 7])))`,
    answer: r`38`, verify: "38",
    solution: (
      <Solve
        idea={<><code>zip</code> puts the first items together, then the second ones, and so on. It stops as soon as the <strong>shorter</strong> list runs out. The sum adds the products.</>}
        steps={[
          { do: <>The pairs are (1, 5), (2, 6) and (3, 7). The 4 has no partner.</>, math: r`1 \cdot 5 + 2 \cdot 6 + 3 \cdot 7 = 5 + 12 + 21 = 38` },
        ]}
        check={<>That’s a dot product, if both lists are equally long. If they aren’t supposed to differ, this silence can hide a mistake: <code>zip(a, b, strict=True)</code> would complain.</>}
      />
    ),
  },
  {
    id: "lo-a5", band: 1, many: true,
    statement: <>Each time, <code>g = (x for x in [3, 1, 2])</code> has just been made. Which statements are true?</>,
    options: opts(<><code>len(g)</code> is 3</>, <><code>sum(g)</code> is 6, and a second <code>sum(g)</code> is 0</>, <><code>g[0]</code> is 3</>, <><code>next(g)</code> is 3</>),
    verify: "B, D",
    solution: (
      <Solve
        idea={<>A <strong>generator</strong> (round brackets) isn’t a list. It can do only one thing: hand over the <strong>next</strong> item, once. It doesn’t know how many are to come, and it can’t jump or go back.</>}
        choices={[
          <>A generator makes its items one at a time and doesn’t know how many will come. So it has no length, and <code>len(g)</code> stops with a <code>TypeError</code>.</>,
          <>The first <code>sum</code> uses everything up. The second finds nothing.</>,
          <>A generator only knows how to make the <strong>next</strong> item. It has no numbered places, so square brackets stop with a <code>TypeError</code>.</>,
          <><code>next(g)</code> asks for the first item. The loop goes through <code>[3, 1, 2]</code> in that order, so 3 comes first. Nothing gets sorted.</>,
        ]}
        right="B, D"
        check={<>Everything a generator can do is a string of <code>next</code>s. <code>sum</code> calls it until nothing is left. If you need the items twice, make a list.</>}
      />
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
      <Solve
        idea={<>Here one comprehension stands <strong>inside</strong> another. Read the outer one first: for each <code>j</code> from 0 to 2, build a list. The inner one takes item <code>j</code> of every row. So each new row is an old <strong>column</strong>.</>}
        steps={[
          { do: <>For each column, collect the numbers that stand there in the two rows.</>, math: r`t = [[1, 4], \ [2, 5], \ [3, 6]]` },
          { do: <><code>t[1]</code> is the middle one. And there are three.</>, math: r`2 \quad 5 \quad 3` },
        ]}
        check={<>Rows and columns have changed places: from 2 by 3 to 3 by 2. That’s the transpose. <code>list(zip(*m))</code> does the same, with tuples.</>}
      />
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
      <Solve
        idea={<>A <code>for</code> can have an <code>else</code>. It runs only if the loop ended <strong>without</strong> a <code>break</code>. Here the inner loop breaks at the first <code>d</code> that leaves a remainder. So <code>n</code> is written down only if 2, 3 and 5 all divide it.</>}
        steps={[
          { do: <>For each n, how far does it get?</>, why: <><RowTable cols="n stops result" rows="12 at_5 out | 7 at_2 out | 30 never kept | 1 at_2 out" /><MathBlock tight>{r`30 \quad 1`}</MathBlock>The second number is the length of <code>out</code>.</> },
        ]}
        check={<>A number divisible by 2, 3 and 5 is a multiple of 30. Among the four that’s only 30. So you could have written <code>n % 30 == 0</code>.</>}
      />
    ),
  },
  {
    id: "lo-b3", band: 2,
    statement: <>In which order are the five printed?</>,
    code: `print(*sorted([31, 12, 25, 41, 52], key=lambda x: x % 10))`,
    answer: r`31,\ 41,\ 12,\ 52,\ 25`, verify: "31, 41, 12, 52, 25",
    solution: (
      <Solve
        idea={<>The <code>key</code> says by what to sort, here the <strong>last digit</strong>. The numbers themselves stay whole. And Python’s sort is <strong>stable</strong>: if two keys are equal, the old order stays.</>}
        steps={[
          { do: <>The list is sorted by the last digit, so write it below each number.</>, why: <><RowTable cols="number 31 12 25 41 52" rows="key 1 2 5 1 2" /></> },
          { do: <>First those with 1, then with 2, then with 5. In each group the old order.</>, math: r`31, \ 41, \ 12, \ 52, \ 25` },
        ]}
        check={<>31 came before 41 in the list, and 12 before 52. That’s why you can sort by several things: first by the less important one, then by the more important one.</>}
      />
    ),
  },
  {
    id: "lo-b4", band: 2, many: true,
    statement: <><code>v</code> is a list of a million numbers, and the first one is positive. Which of these look at only a few items?</>,
    options: opts(<code>any(x &gt; 0 for x in v)</code>, <code>any([x &gt; 0 for x in v])</code>, <code>max(v) &gt; 0</code>, <code>next(x for x in v if x &gt; 0)</code>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>Who asks for <strong>one item at a time</strong> and stops when it’s satisfied? A generator with <code>any</code> or <code>next</code> does. Who needs everything first? A list in square brackets, and <code>max</code>.</>}
        choices={[
          <><code>any</code> takes one item after the other from the generator. As soon as one is True, the answer is certain, and it stops.</>,
          <>The square brackets build a list of a million answers <strong>before</strong> <code>any</code> starts.</>,
          <>The largest number may be the very last one. So <code>max</code> has to look at every number before it can answer.</>,
          <><code>next</code> asks the generator for one item only. The generator runs until it finds the first fitting number, and stops there.</>,
        ]}
        right="A, D"
        check={<>A and B differ by two brackets, and by a factor of a million. So inside <code>any</code>, <code>all</code>, <code>sum</code> and <code>max</code>, leave the square brackets out.</>}
      />
    ),
  },
  {
    id: "lo-b5", band: 2,
    statement: <>What two numbers are printed?</>,
    code: `d = {x % 4: x for x in range(10)}
print(len(d), sum(d.values()))`,
    answer: r`4,\ \ 30`, verify: "4, 30",
    solution: (
      <Solve
        idea={<>A dictionary has each key only once. If the same key comes again, the new value <strong>overwrites</strong> the old one. The keys here are the remainders by 4, so only 0, 1, 2 and 3 are possible.</>}
        steps={[
          { do: <>Who comes last for each key?</>, why: <><RowTable cols="key values last" rows="0 0,_4,_8 8 | 1 1,_5,_9 9 | 2 2,_6 6 | 3 3,_7 7" /><MathBlock tight>{r`4, \qquad 8 + 9 + 6 + 7 = 30`}</MathBlock></> },
        ]}
        check={<>The last ones are 6, 7, 8 and 9: the last four numbers of the range, one for each remainder. That must be so, since any four neighbours have four different remainders.</>}
      />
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
      <Solve
        idea={<><code>next</code> with a generator tests one number after another and stops at the first hit. So the billion doesn’t frighten it. Find the first <code>x</code> with <M>{r`x^2 > 2000`}</M>. <code>looks</code> counts how many were tested.</>}
        steps={[
          { do: <>The loop stops as soon as the square passes 2000. So look for the root of 2000.</>, math: r`44^2 = 1936, \qquad 45^2 = 2025` },
          { do: <>So the first hit is 45. Tested were 1, 2, …, 45.</>, math: r`45 \quad 45` },
        ]}
        check={<>Both numbers are equal only because the range starts at 1. With square brackets in place of the generator, all billion would be tested before <code>next</code> gets anything.</>}
      />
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
      <Solve
        idea={<>Two <code>for</code>s in the same brackets are nested loops, the left one outside. They go through all pairs with <M>{r`a \le b`}</M>. The sum is even if both are even or both are odd. Count those pairs.</>}
        steps={[
          { do: <>Among 1 to 20 there are ten even and ten odd numbers. From ten numbers: pairs of different ones, and each with itself.</>, math: r`\binom{10}{2} + 10 = 45 + 10 = 55` },
          { do: <>The even and the odd numbers give the same count, so take it twice.</>, math: r`2 \cdot 55 = 110` },
        ]}
        check={<>All pairs with <M>{r`a \le b`}</M> are <M>{r`\frac{20 \cdot 21}{2} = 210`}</M>. The other 100 mix one even with one odd: <M>{r`10 \cdot 10`}</M>. And <M>{r`110 + 100 = 210`}</M>.</>}
      />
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
      <Solve
        idea={<><code>it</code> is <strong>one</strong> source, and <code>zip(it, it)</code> asks it twice for every pair. Each request takes the next item. So the first pair gets 1 and 2, the second 3 and 4, and so on.</>}
        steps={[
          { do: <>Each round takes two numbers. So 100 numbers make</>, math: r`50 \text{ pairs}` },
          { do: <>The first ones are the odd numbers.</>, math: r`1 + 3 + 5 + \cdots + 99 = 50^2 = 2500` },
        ]}
        check={<>With two separate sources, <code>zip(range(1, 101), range(1, 101))</code>, you’d get 100 pairs of equal numbers. So the trick lies in using the same <code>it</code> twice: a short way to cut a list into pairs.</>}
      />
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
      <Solve
        idea={<>A generator is <strong>lazy</strong>. Only one thing is looked up when it’s made: what the loop goes over, here <code>v</code>. The rest, <code>x * n</code>, is worked out later, item by item, when <code>sum</code> asks. By then <code>n</code> has changed.</>}
        steps={[
          { do: <>It goes over the old <code>v</code>: 1, 2, 4.</> },
          { do: <>But the factor <code>n</code> is looked up only now, and by now it’s 10.</>, math: r`(1 + 2 + 4) \cdot 10 = 70` },
        ]}
        check={<>With square brackets everything happens in the second line, and the answer is <M>{r`7 \cdot 3 = 21`}</M>. So if a generator is used much later than it’s made, be careful with names that change.</>}
      />
    ),
  },
];
