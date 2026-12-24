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
      <>
        <p>Index 4 holds 25, too large. Now 0 to 3 are left, and the middle is index 1: 8, too small. Then index 2: 14, too small. Then index 3: 19, too small. Nothing is left.</p>
        <p><strong>Check:</strong> 20 would belong right after 19 and right before 25. A failed search always ends next to the gap, and it has looked at both neighbours.</p>
      </>
    ),
  },
  {
    id: "fi-a2", band: 1,
    statement: <>What is the largest number of looks binary search can need in a sorted list of 500 numbers? And in one of 5,000?</>,
    answer: r`9,\ \ 13`, verify: "9, 13",
    solution: (
      <>
        <p>It&rsquo;s <M>{r`\lfloor \log_2 n \rfloor + 1`}</M>. Since <M>{r`2^8 = 256 \le 500 < 512`}</M>, the first is <M>{r`8 + 1 = 9`}</M>. Since{" "}
          <M>{r`2^{12} = 4096 \le 5000 < 8192`}</M>, the second is <M>{r`12 + 1 = 13`}</M>.</p>
        <p><strong>Check:</strong> ten times the numbers, and only 4 more looks, because ten is between <M>{r`2^3`}</M> and <M>{r`2^4`}</M>.</p>
      </>
    ),
  },
  {
    id: "fi-a3", band: 1,
    statement: <>A list holds 99 different numbers in no particular order. You read from the left until you find the one you want. How many do you read on average, if it&rsquo;s equally likely to be in any place?
      And how many if it isn&rsquo;t there?</>,
    answer: r`50,\ \ 99`, verify: "50, 99",
    solution: (
      <>
        <MathBlock>{r`\frac{1 + 2 + \cdots + 99}{99} = \frac{99 + 1}{2} = 50.`}</MathBlock>
        <p>If it isn&rsquo;t there, you only know after reading all 99.</p>
        <p><strong>Check:</strong> the middle place is number 50, and for every place before it there&rsquo;s one just as far behind it.</p>
      </>
    ),
  },
  {
    id: "fi-a4", band: 1, many: true,
    statement: <>What does binary search need, to be both right and quick?</>,
    options: opts(<>all the numbers are different</>, <>the numbers are in order</>, <>any position can be read directly</>, <>the length is a power of 2</>),
    verify: "B, C",
    solution: (
      <>
        <p>Order is what lets one look rule out a whole side. Direct access is what makes one look cheap: in a linked list, just getting to the middle takes <M>{r`n/2`}</M> steps.
          Copies do no harm, you just can&rsquo;t say which copy you&rsquo;ll hit. And any length works, since the halves may differ by one.</p>
        <p><strong>Check:</strong> <code>[5, 1, 9]</code>, looking for 5. The middle is 1, too small, so the left side goes, and 5 with it.</p>
      </>
    ),
  },
  {
    id: "fi-a5", band: 1,
    statement: <>A sorted list has 15 numbers. How many of them does binary search find with <strong>exactly</strong> 3 looks? And how many with <strong>at most</strong> 3?</>,
    answer: r`4,\ \ 7`, verify: "4, 7",
    solution: (
      <>
        <p>The first look can only hit the middle number. The second hits the middle of the left or the right half: 2 numbers. The third hits the middle of one of 4 quarters. So exactly 3 looks: 4. At most 3:{" "}
          <M>{r`1 + 2 + 4 = 7`}</M>.</p>
        <p><strong>Check:</strong> the other 8 need 4 looks, and <M>{r`7 + 8 = 15`}</M>. More than half the numbers are at the bottom, so most searches cost nearly the maximum.</p>
      </>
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
      <>
        <p>There are still only about <M>{r`\log_2 n`}</M> calls, but each one first copies half of what&rsquo;s left:</p>
        <MathBlock>{r`T(n) = T(n/2) + \frac n2, \qquad \frac n2 + \frac n4 + \frac n8 + \cdots < n.`}</MathBlock>
        <p><strong>Check:</strong> that&rsquo;s no better than reading the list from the left. Pass <code>lo</code> and <code>hi</code> instead of a copy and every step is constant again.</p>
      </>
    ),
  },
  {
    id: "fi-b2", band: 2,
    statement: <>Binary search is run on a sorted list of 15 numbers, and each of the 15 is equally likely to be the one you want. What is the average number of looks? (A fraction is fine.)</>,
    answer: r`\tfrac{49}{15} \approx 3.27`, verify: "49/15",
    solution: (
      <>
        <p>One number takes 1 look, two take 2, four take 3, eight take 4:</p>
        <MathBlock>{r`\frac{1\cdot1 + 2\cdot2 + 4\cdot3 + 8\cdot4}{15} = \frac{49}{15} \approx 3.27.`}</MathBlock>
        <p><strong>Check:</strong> the maximum is 4, and more than half the numbers need it. So the average has to sit a little under 4.</p>
      </>
    ),
  },
  {
    id: "fi-b3", band: 2, many: true,
    statement: <>A sorted list of <M>n</M> numbers may contain the same number many times. Which are true?</>,
    options: opts(<>the plain loop, which stops when <code>a[mid] == x</code>, always returns the first copy of <M>x</M></>, <>two binary searches are enough to count the copies of <M>x</M></>, <>finding one copy and then walking left and right can take <M>{r`\Theta(n)`}</M> steps</>, <>with copies in the list, the plain loop may fail to find <M>x</M> at all</>),
    verify: "B, C",
    solution: (
      <>
        <p><strong>A:</strong> in <code>[3, 3, 3]</code> it returns index 1. <strong>B:</strong> find the first place that isn&rsquo;t below <M>x</M>, and the first that&rsquo;s above it. The difference is the count.{" "}
          <strong>C:</strong> if the whole list is copies of <M>x</M>, you walk all of it. <strong>D:</strong> it still never throws away the part where <M>x</M> has to be.</p>
        <p><strong>Check:</strong> B costs two times <M>{r`\log n`}</M>, whatever the number of copies. C is fast only when copies are rare.</p>
      </>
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
      <>
        <p>Test the smallest case, two places left: <code>hi = lo + 1</code>. Rounding down gives <code>mid = lo</code>, so in B the update <code>lo = mid</code> changes nothing, and the next round is the same again.
          Rounding up gives <code>mid = hi</code>, so in D it&rsquo;s <code>hi = mid</code> that changes nothing.</p>
        <p>In A and C both updates always shrink the range.</p>
        <p><strong>Check:</strong> the rule to remember: the update without the <code>± 1</code> has to be on the side that <code>mid</code> is rounded <em>away</em> from.</p>
      </>
    ),
  },
  {
    id: "fi-b5", band: 2,
    statement: <>A list of 1,024 numbers is in no order. Reading through it to find out that a number is missing takes 1,024 steps. Or you can sort it once, for 10,240 steps, and then every such search takes 11. You need
      to look for <M>q</M> missing numbers. What is the smallest <M>q</M> for which sorting first is cheaper?</>,
    answer: r`11`, verify: "11",
    solution: (
      <>
        <MathBlock>{r`1024\,q > 10240 + 11\,q \iff q > \frac{10240}{1013} \approx 10.1.`}</MathBlock>
        <p><strong>Check:</strong> for <M>{r`q = 10`}</M>: 10,240 against 10,350. For <M>{r`q = 11`}</M>: 11,264 against 10,361. Sorting pays for itself after about <M>{r`\log_2 n`}</M> searches.</p>
      </>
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
      <>
        <p>Compare the numbers at <code>mid</code> and <code>mid + 1</code>. If it&rsquo;s rising there, the top is at <code>mid + 1</code> or later. If it&rsquo;s falling, the top is at <code>mid</code> or earlier. Either way
          half the candidates go.</p>
        <p>1,000 candidates go to at most 500, 250, 125, 63, 32, 16, 8, 4, 2, 1. That&rsquo;s 10 comparisons.</p>
        <p><strong>Check:</strong> <M>{r`2^{10} = 1024 \ge 1000`}</M>, and with 9 yes-or-no answers you can only tell 512 places apart. So 10 is needed as well.</p>
      </>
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
      <>
        <p>So <code>lo</code> ends as the largest whole number whose square is at most 200,000.</p>
        <MathBlock>{r`447^2 = 199\,809 \le 200\,000 < 200\,704 = 448^2.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`\sqrt{200\,000} = 100\sqrt{20} \approx 447.2`}</M>. There&rsquo;s no list anywhere in this program. The loop searches the whole numbers themselves.</p>
      </>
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
      <>
        <p>Places <M>{r`2^0, 2^1, \ldots, 2^{10}`}</M> are 11 looks, and <M>{r`2^{10} = 1024`}</M> is the first one past it. That leaves places 513 to 1,023, which is 511 numbers, and{" "}
          <M>{r`\lfloor \log_2 511 \rfloor + 1 = 9`}</M>.</p>
        <MathBlock>{r`11 + 9 = 20.`}</MathBlock>
        <p><strong>Check:</strong> it&rsquo;s about <M>{r`2\log_2`}</M> of the <em>place</em>, and the length of the list never matters. For something near the front, this beats ordinary binary search on a huge
          list.</p>
      </>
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
      <>
        <p><strong>A:</strong> a number that fills more than half the places has to cover the middle one. Read the middle, find that number&rsquo;s first and last place, and compare. <strong>C:</strong> find the first place not below 10 and the
          first above 20, and subtract.</p>
        <p><strong>B and D</strong> need you to read a large share of the list. Take 2, 4, 6, 8, …. An unread place could just as well hold a copy of its neighbour, and that would change both answers.</p>
        <p><strong>Check:</strong> for A, <code>[1, 5, 5, 5, 9]</code>: the middle is 5, it runs from index 1 to 3, and <M>{r`3 > 5/2`}</M>.</p>
      </>
    ),
  },
];
