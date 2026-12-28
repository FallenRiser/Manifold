import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for programming-and-algorithms/linear-and-binary-search. scripts/alg_cases/find.py counts
// the looks by running the searches, and settles the "which loops can hang" question by trying every state.
// Everywhere: the middle of lo..hi is (lo + hi) // 2, rounded down.
const r = String.raw;

export const SEARCH_PROBLEMS: Problem[] = [
  {
    id: "fi-a1", band: 1,
    statement: <>Binary search looks for 20 in <code>[3, 8, 14, 19, 25, 30, 36, 41, 47]</code>, always taking the middle <code>(lo + hi) // 2</code>. How many numbers does it look at before
      it gives up? And which one does it look at last?</>,
    answer: r`4,\ \ 19`, verify: "4, 19",
    solution: (
      <Solve
        idea={<><strong>Binary search</strong> looks at the middle of what’s left. If the number there is too small, everything to the left goes; if it’s too large, everything to the right. Write down lo, hi and mid in each round.</>}
        steps={[
          { do: <>Round by round. The places run from 0 to 8.</>, why: <><RowTable cols="lo hi mid number so" rows="0 8 4 25 too_large | 0 3 1 8 too_small | 2 3 2 14 too_small | 3 3 3 19 too_small | 4 3 - - nothing_left" /><MathBlock tight>{r`4 \text{ looks}, \qquad \text{the last at } 19`}</MathBlock></> },
        ]}
        check={<>20 would belong between 19 and 25. A failed search always ends beside the gap, and it has looked at both neighbours: 25 in the first look, 19 in the last.</>}
      />
    ),
  },
  {
    id: "fi-a2", band: 1,
    statement: <>What is the largest number of looks binary search can need in a sorted list of 500 numbers? And in one of 5,000?</>,
    answer: r`9,\ \ 13`, verify: "9, 13",
    solution: (
      <Solve
        idea={<>Each look rules out half. So the question is: how often can you halve until nothing is left? That’s one more than the power of 2 that just fits: <M>{r`\lfloor \log_2 n \rfloor + 1`}</M>.</>}
        steps={[
          { do: <>For 500, find the powers of 2 around it. The smaller exponent plus 1 is the number of looks.</>, math: r`2^8 = 256 \le 500 < 512 = 2^9 \quad\Rightarrow\quad 8 + 1 = 9` },
          { do: <>For 5,000, do the same.</>, math: r`2^{12} = 4096 \le 5000 < 8192 = 2^{13} \quad\Rightarrow\quad 12 + 1 = 13` },
        ]}
        check={<>Ten times as many numbers cost only 4 looks more, because 10 lies between <M>{r`2^3`}</M> and <M>{r`2^4`}</M>. Test the rule with 1 number: <M>{r`0 + 1 = 1`}</M> look.</>}
      />
    ),
  },
  {
    id: "fi-a3", band: 1,
    statement: <>A list holds 99 different numbers in no particular order. You read from the left until you find the one you want. How many do you read on average, if it&rsquo;s equally likely to be in any place?
      And how many if it isn&rsquo;t there?</>,
    answer: r`50,\ \ 99`, verify: "50, 99",
    solution: (
      <Solve
        idea={<>Without any order you can only read one after the other. If the number is in place <M>{r`k`}</M>, that takes <M>{r`k`}</M> steps. All places are equally likely, so take the average of 1, 2, …, 99.</>}
        steps={[
          { do: <>The number could be at any of the 99 places. So take the average of 1 to 99 looks.</>, math: r`\frac{1 + 2 + \cdots + 99}{99} = \frac{99 + 1}{2} = 50` },
          { do: <>If it isn’t there, you only know after the last.</>, math: r`99` },
        ]}
        check={<>The middle place is number 50. For every place before it there’s one just as far behind it, so the average must be 50.</>}
      />
    ),
  },
  {
    id: "fi-a4", band: 1, many: true,
    statement: <>What does binary search need, to be both right and quick?</>,
    options: opts(<>all the numbers are different</>, <>the numbers are in order</>, <>any position can be read directly</>, <>the length is a power of 2</>),
    verify: "B, C",
    solution: (
      <Solve
        idea={<>One look must rule out a <strong>whole side</strong>, and that takes order. And one look must be <strong>cheap</strong>, and that takes direct access. Is anything else needed?</>}
        choices={[
          <>Copies do no harm. You just can’t say which copy you’ll hit.</>,
          <>Without order, “too small” says nothing about the left side.</>,
          <>In a linked list, just getting to the middle takes <M>{r`n/2`}</M> steps.</>,
          <>Any length works. If the middle doesn’t split the list evenly, one half is simply one item longer. A power of 2 only makes the counting prettier.</>,
        ]}
        right="B, C"
        check={<>See what goes wrong without B: <code>[5, 1, 9]</code>, looking for 5. The middle is 1, too small. So the left side goes, and the 5 with it.</>}
      />
    ),
  },
  {
    id: "fi-a5", band: 1,
    statement: <>A sorted list has 15 numbers. How many of them does binary search find with <strong>exactly</strong> 3 looks? And how many with <strong>at most</strong> 3?</>,
    answer: r`4,\ \ 7`, verify: "4, 7",
    solution: (
      <Solve
        idea={<>Draw the search as a <strong>tree</strong>: the first look can only hit the middle one. The second hits the middle of one of two halves, the third the middle of one of four quarters. So each level doubles.</>}
        steps={[
          { do: <>There are two possible second looks, and after each there are two possible third looks.</>, math: r`2 \cdot 2 = 4` },
          { do: <>At most three looks: add the places found at the first, second and third look.</>, math: r`1 + 2 + 4 = 7` },
        ]}
        check={<>The other 8 need 4 looks: <M>{r`7 + 8 = 15`}</M>. So more than half of the numbers are at the bottom, and most searches cost nearly the maximum.</>}
      />
    ),
  },
  {
    id: "fi-b1", band: 2,
    statement: <>This version cuts a new list at every step. A slice copies its items. How does its running time grow in the worst case, for a sorted list of <M>n</M> numbers?</>,
    code: `def has(a, x):
    if not a:
        return False
    m = len(a) // 2
    if a[m] == x:
        return True
    if a[m] < x:
        return has(a[m + 1:], x)
    return has(a[:m], x)

print(has([1, 4, 6, 9], 6))`,
    options: opts(<M>{r`\Theta(1)`}</M>, <M>{r`\Theta(\log n)`}</M>, <M>{r`\Theta(n)`}</M>, <M>{r`\Theta(n\log n)`}</M>),
    verify: "C",
    solution: (
      <Solve
        idea={<>The number of calls is still about <M>{r`\log_2 n`}</M>. But every slice <strong>copies</strong> its items. So add up the copies: first half of the list, then a quarter, then an eighth.</>}
        steps={[
          { do: <>Each slice copies half as many items as the one before. Add them all up.</>, math: r`\frac n2 + \frac n4 + \frac n8 + \cdots < n` },
        ]}
        choices={[
          <>Even without the copying there’d be about <M>{r`\log_2 n`}</M> calls, and that number grows with <M>{r`n`}</M>. So the time can’t be constant.</>,
          <>That would be the time if only the comparisons counted. But every slice copies its items, and the first one alone copies half the list.</>,
          <>The first slice copies about <M>{r`\frac n2`}</M> items, the next <M>{r`\frac n4`}</M>, then <M>{r`\frac n8`}</M>, and so on. All together that stays just below <M>{r`n`}</M>. So the copying costs <M>{r`\Theta(n)`}</M>, and that hides the few comparisons.</>,
          <>For <M>{r`n \log n`}</M>, every level would have to copy about <M>{r`n`}</M> items. Here each level copies only half as many as the one before.</>,
        ]}
        right="C"
        check={<>So it’s no better than reading the list from the left. Hand over <code>lo</code> and <code>hi</code> in place of a copy, and every step is a fixed amount again.</>}
      />
    ),
  },
  {
    id: "fi-b2", band: 2,
    statement: <>Binary search is run on a sorted list of 15 numbers, and each of the 15 is equally likely to be the one you want. What is the average number of looks? (A fraction is fine.)</>,
    answer: r`\tfrac{49}{15} \approx 3.27`, verify: "49/15",
    solution: (
      <Solve
        idea={<>Sort the 15 numbers by how many looks they need, as in the tree: 1 needs one look, 2 need two, 4 need three, 8 need four. Then take the average.</>}
        steps={[
          { do: <>Weight each number of looks.</>, math: r`\frac{1 \cdot 1 + 2 \cdot 2 + 4 \cdot 3 + 8 \cdot 4}{15} = \frac{1 + 4 + 12 + 32}{15} = \frac{49}{15} \approx 3.27` },
        ]}
        check={<>The most is 4, and more than half need it. So the average must lie a little below 4. It’s only 0.73 less than the worst case.</>}
      />
    ),
  },
  {
    id: "fi-b3", band: 2, many: true,
    statement: <>A sorted list of <M>n</M> numbers may contain the same number many times. Which are true?</>,
    options: opts(<>the plain loop, which stops when <code>a[mid] == x</code>, always returns the first copy of <M>x</M></>, <>two binary searches are enough to count the copies of <M>x</M></>, <>finding one copy and then walking left and right can take <M>{r`\Theta(n)`}</M> steps</>, <>with copies in the list, the plain loop may fail to find <M>x</M> at all</>),
    verify: "B, C",
    solution: (
      <Solve
        idea={<>With copies, the plain search finds <strong>some</strong> copy, wherever the middle happens to fall. If you want the first and the last one, you search for the <strong>edges</strong> of the block of copies.</>}
        choices={[
          <>The plain loop stops at <strong>some</strong> copy, wherever the middle happens to land. In <code>[3, 3, 3]</code> it looks at index 1 first and returns 1, although the first 3 is at index 0.</>,
          <>Find the first place that isn’t below x, and the first that’s above it. The difference is the count.</>,
          <>If the whole list consists of copies, you walk through all of it.</>,
          <>The loop throws a half away only if x can’t be in it. That’s just as true if x stands there several times. So it always finds a copy.</>,
        ]}
        right="B, C"
        check={<>B costs two times <M>{r`\log n`}</M>, however many copies there are. C is only quick when copies are rare. In Python the two edges are <code>bisect_left</code> and <code>bisect_right</code>.</>}
      />
    ),
  },
  {
    id: "fi-b4", band: 2, many: true,
    statement: <>Each loop runs <code>while lo &lt; hi</code>. In every round it works out <code>mid</code>, tests something, and then does <strong>one</strong> of its two updates. Which loops can run for ever?</>,
    options: opts(
      <><code>mid = (lo + hi) // 2</code>, then <code>lo = mid + 1</code> or <code>hi = mid</code></>,
      <><code>mid = (lo + hi) // 2</code>, then <code>lo = mid</code> or <code>hi = mid - 1</code></>,
      <><code>mid = (lo + hi + 1) // 2</code>, then <code>lo = mid</code> or <code>hi = mid - 1</code></>,
      <><code>mid = (lo + hi + 1) // 2</code>, then <code>lo = mid + 1</code> or <code>hi = mid</code></>,
    ),
    verify: "B, D",
    solution: (
      <Solve
        idea={<>A loop runs for ever if a round changes <strong>nothing</strong>. Test the smallest case: two places are left, <code>hi = lo + 1</code>. Where does <code>mid</code> fall, and do both updates make the range smaller?</>}
        choices={[
          <>Rounded down, <code>mid</code> falls on <code>lo</code>. Then <code>lo = mid + 1</code> moves the left end on, and <code>hi = mid</code> pulls the right end in. Each time the range gets smaller, so it ends.</>,
          <>mid = lo. <code>lo = mid</code> changes nothing. The next round is the same again.</>,
          <>Rounded up, <code>mid</code> falls on <code>hi</code>. Then <code>lo = mid</code> moves the left end on, and <code>hi = mid - 1</code> pulls the right end in. The range always gets smaller, so it ends.</>,
          <>Rounded up, <code>mid</code> falls on <code>hi</code>. Then <code>hi = mid</code> changes nothing at all. The next round is the same again, and the loop never ends.</>,
        ]}
        right="B, D"
        check={<>The rule to remember: the update <strong>without</strong> the ±1 must be on the side that <code>mid</code> is rounded away from. Round down: <code>hi = mid</code>. Round up: <code>lo = mid</code>.</>}
      />
    ),
  },
  {
    id: "fi-b5", band: 2,
    statement: <>A list of 1,024 numbers is in no order. Reading through it to find out that a number is missing takes 1,024 steps. Or you can sort it once, for 10,240 steps, and then every such search takes 11. You need
      to look for <M>q</M> missing numbers. What is the smallest <M>q</M> for which sorting first is cheaper?</>,
    answer: r`11`, verify: "11",
    solution: (
      <Solve
        idea={<>Compare the total costs. Without sorting, every search costs 1,024. With sorting you pay once in advance, and then 11 for each search. Find the number of searches at which the second becomes cheaper.</>}
        steps={[
          { do: <>Searching <M>{r`q`}</M> times without sorting must cost more than sorting once and then searching.</>, math: r`1024q > 10240 + 11q` },
          { do: <>Bring the <M>{r`q`}</M> to one side, and divide.</>, math: r`1013q > 10240 \quad\Rightarrow\quad q > \frac{10240}{1013} \approx 10.1` },
          { do: <>The first whole number above.</>, math: r`11` },
        ]}
        check={<>For 10: 10,240 against 10,350, sorting still loses. For 11: 11,264 against 10,361. So sorting pays for itself after about <M>{r`\log_2 n`}</M> searches.</>}
      />
    ),
  },
  {
    id: "fi-c1", band: 3,
    statement: <>A list of 1,000 different numbers first rises and then falls. (It may also only rise, or only fall.) You want its largest number, and all you can do is compare two neighbours. How many comparisons are
      always enough, if you choose them well?</>,
    hints: [<span key="1">The list isn&rsquo;t sorted, so binary search for a value won&rsquo;t work. But what does one comparison of two neighbours in the middle tell you?</span>, <span key="2">If the left one is smaller, you&rsquo;re still on the way up, and the top is to the right. How often can you halve 1,000 candidates?</span>],
    answer: r`10`, verify: "10",
    technique: "halving doesn't need a sorted list, only a test that rules out one side",
    solution: (
      <Solve
        idea={<>The list isn’t sorted, but one comparison still rules out half. Compare the numbers at <code>mid</code> and <code>mid + 1</code>. If it’s <strong>rising</strong> there, the top lies further to the right. If it’s <strong>falling</strong>, it’s at <code>mid</code> or to the left.</>}
        steps={[
          { do: <>Each comparison halves the candidates.</>, math: r`1000 \to 500 \to 250 \to 125 \to 63 \to 32 \to 16 \to 8 \to 4 \to 2 \to 1` },
          { do: <>Count the arrows, and you have the number of comparisons.</>, math: r`10` },
        ]}
        check={<>Can it be done with 9? Nine yes-or-no answers tell apart at most <M>{r`2^9 = 512`}</M> places, and there are 1,000. So 10 are needed as well. Binary search needs a direction, not a sorted list.</>}
      />
    ),
  },
  {
    id: "fi-c2", band: 3,
    statement: <>What number is printed?</>,
    code: `lo, hi = 0, 1_000_000
while lo < hi:
    mid = (lo + hi + 1) // 2
    if mid * mid <= 200_000:
        lo = mid
    else:
        hi = mid - 1
print(lo)`,
    hints: [<span key="1">Twenty rounds are too many to trace. What is always true of <code>lo</code>? And of everything above <code>hi</code>?</span>, <span key="2"><code>lo</code> always passes the test, and everything above <code>hi</code> fails it. What does that make <code>lo</code> when the two meet?</span>],
    answer: r`447`, verify: "447",
    technique: "say what stays true every round, then read off the end",
    solution: (
      <Solve
        idea={<>There’s no list here: the loop searches the <strong>whole numbers</strong> themselves. <code>lo</code> moves up as long as <M>{r`\text{mid}^2 \le 200000`}</M>. So at the end it’s the largest number whose square still fits: the root, rounded down.</>}
        steps={[
          { do: <>The loop looks for the largest number whose square still fits. So estimate the root.</>, math: r`\sqrt{200000} \approx 447.2` },
          { do: <>Test the two whole numbers around it by squaring them.</>, math: r`447^2 = 199809 \le 200000 < 200704 = 448^2`, why: <><MathBlock tight>{r`447`}</MathBlock></> },
        ]}
        check={<>The loop needs about 20 rounds, since <M>{r`2^{20}`}</M> is about a million. The <code>+ 1</code> in <code>mid</code> rounds up. Without it the loop could run for ever, as in fi-b4.</>}
      />
    ),
  },
  {
    id: "fi-c3", band: 3,
    statement: <>A sorted list goes on for so long that nobody knows its length. To find a number, you look at places 1, 2, 4, 8, 16, … until you meet something larger than it. Then you run binary search on the places
      strictly between your last two looks. The number is at place 1,000. How many looks do you need at most?</>,
    hints: [<span key="1">Two separate counts. How many looks until you&rsquo;ve gone too far?</span>, <span key="2">The places left lie between 512 and 1,024, both ends already seen. How many is that, and how often can you halve it?</span>],
    answer: r`20`, verify: "20",
    technique: "double until you overshoot, then halve",
    solution: (
      <Solve
        idea={<>Two phases. First <strong>double</strong> until you’re past the target: that brackets it. Then an ordinary binary search between the last two places. Count the looks of both.</>}
        steps={[
          { do: <>The places 1, 2, 4, …, 1024. These are <M>{r`2^0`}</M> to <M>{r`2^{10}`}</M>.</>, math: r`11 \text{ looks}` },
          { do: <>Between 512 and 1024, strictly.</>, math: r`1023 - 513 + 1 = 511 \text{ numbers}` },
          { do: <>That leaves 511 places for a binary search.</>, math: r`2^8 = 256 \le 511 < 512 \quad\Rightarrow\quad 9` },
          { do: <>Add the looks of both parts.</>, math: r`11 + 9 = 20` },
        ]}
        check={<>It’s about twice the logarithm of the <strong>place</strong>, 1,000. The length of the list never matters. For something near the front this beats ordinary binary search on a huge list.</>}
      />
    ),
  },
  {
    id: "fi-c4", band: 3, many: true,
    statement: <>A list of <M>n</M> numbers is sorted, and reading one number costs one step. Which questions can always be answered in <M>{r`O(\log n)`}</M> steps?</>,
    options: opts(<>does some number fill more than half the places?</>, <>does any number appear twice?</>, <>how many of the numbers lie between 10 and 20?</>, <>what is the sum of all the numbers?</>),
    hints: [<span key="1">For each one, ask whether a place you never looked at could change the answer.</span>, <span key="2">If a number fills more than half of a sorted list, one place is certain to hold it. Which?</span>],
    verify: "A, C",
    technique: "ask what an unread number could still change",
    solution: (
      <Solve
        idea={<>Quick questions can be answered by a few <strong>edges</strong> or single places. Slow ones need every number, because an unread place could change the answer.</>}
        choices={[
          <>Such a number must cover the <strong>middle</strong> place. Read it, find its first and last place, and count.</>,
          <>Take 2, 4, 6, 8, …: any unread place could hold a copy of its neighbour.</>,
          <>Find the first place not below 10 and the first above 20, and subtract.</>,
          <>Every single number counts towards the sum. If you skipped one, somebody could change it a little without breaking the order, and your answer would be wrong. So you must read all <M>{r`n`}</M>.</>,
        ]}
        right="A, C"
        check={<>Try A with <code>[1, 5, 5, 5, 9]</code>: the middle is 5, it runs from index 1 to 3, so three of five places, more than half. Three searches, whatever the length.</>}
      />
    ),
  },
];
