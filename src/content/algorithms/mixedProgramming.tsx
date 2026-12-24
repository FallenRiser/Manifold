import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import { GraphDraw } from "@/components/drawings";
import type { Problem } from "@/components/Practice";

// Mixed set for programming-and-algorithms/mixed-programming: reading Python, the structures, sorting and graphs, in no order.
// Recomputed in scripts/alg_cases/mixprog.py. The code in every `code` field is run.
const r = String.raw;
const IRIS = "var(--c-code)";
const alg = (slug: string, label: string) => ({ href: `/learn/programming-and-algorithms${slug ? `/${slug}` : ""}`, label });
const g8 = `1>2 1>3 2>3 2>4 3>4 3>5 4>5 4>6 5>6`;

export const MIXED_PROGRAMMING: Problem[] = [
  {
    id: "xp-1", band: 1, from: alg("", "Names and what they point to"),
    statement: <>What number is printed?</>,
    code: `a = [1, 2]
b = [a, a[:], a]
a += [3]
b[1] += a
print(sum(map(len, b)))`,
    answer: "11", verify: "11",
    solution: (
      <>
        <p><code>b</code> holds the list <code>a</code> twice, and one copy in the middle. <code>a += [3]</code> changes the list itself, so the first and the last item of <code>b</code> now have three elements. The copy still had two, and gets those three added: five.</p>
        <p><strong>Check:</strong> <M>{r`3 + 5 + 3 = 11`}</M>. With <code>a = a + [3]</code> it would be a new list, and the sum <M>{r`2 + 5 + 2 = 9`}</M>.</p>
      </>
    ),
  },
  {
    id: "xp-2", band: 2, from: alg("growth-rates-and-recurrences", "Growth rates and recurrences"),
    statement: <><M>{r`T(n) = 2T(n/2) + n`}</M> and <M>{r`S(n) = S(n/2) + n`}</M>, with <M>{r`T(1) = S(1) = 0`}</M>. Find <M>{r`T(64)`}</M> and <M>{r`S(64)`}</M>.</>,
    answer: r`384,\ \ 126`, verify: "384, 126",
    solution: (
      <>
        <p>In <M>T</M>, every level costs 64 in total: 64, then 2 · 32, then 4 · 16, and so on. There are 6 levels before you reach 1. In <M>S</M>, there&rsquo;s only one call per level, so the costs halve:</p>
        <MathBlock>{r`T(64) = 6 \cdot 64 = 384, \qquad S(64) = 64 + 32 + 16 + 8 + 4 + 2 = 126.`}</MathBlock>
        <p><strong>Check:</strong> that&rsquo;s <M>{r`n\log_2 n`}</M> against <M>{r`2n - 2`}</M>. One call less at each step makes the logarithm disappear.</p>
      </>
    ),
  },
  {
    id: "xp-3", band: 1, many: true, from: alg("graphs-and-paths", "Graphs and paths"),
    statement: <>At a meeting, everybody shakes hands with the same number of other people. Which of these are possible?</>,
    options: opts(<>7 people, 3 handshakes each</>, <>8 people, 3 handshakes each</>, <>6 people, 5 handshakes each</>, <>5 people, 5 handshakes each</>),
    verify: "B, C",
    solution: (
      <>
        <p>Every handshake is an edge, and it counts for two people. So the sum of all the counts must be even. 7 · 3 is odd, so A fails. In D, five people would each need five <em>others</em>.</p>
        <p>B works: put eight people in a ring, and let each shake hands with both neighbours and with the person opposite. In C, everybody shakes hands with everybody.</p>
        <p><strong>Check:</strong> B has <M>{r`8 \cdot 3 / 2 = 12`}</M> handshakes and C has <M>{r`6 \cdot 5 / 2 = 15`}</M>.</p>
      </>
    ),
  },
  {
    id: "xp-4", band: 2, from: alg("lists-sets-and-dictionaries", "Lists, sets and dictionaries"),
    statement: <>What three numbers are printed?</>,
    code: `d = {}
for i, c in enumerate("mississippi"):
    d[c] = i - d.get(c, 0)
print(d["s"], d["i"], len(d))`,
    answer: r`2,\ \ 6,\ \ 4`, verify: "2, 6, 4",
    solution: (
      <>
        <p>Follow one letter at a time. <code>s</code> stands at 2, 3, 5 and 6, so its value goes <M>{r`2 - 0 = 2`}</M>, <M>{r`3 - 2 = 1`}</M>, <M>{r`5 - 1 = 4`}</M>, <M>{r`6 - 4 = 2`}</M>. <code>i</code> stands at 1, 4, 7 and 10: 1, 3, 4, 6.</p>
        <p><strong>Check:</strong> the keys are m, i, s and p, so four. They don&rsquo;t disturb each other, which is why you may follow them one by one.</p>
      </>
    ),
  },
  {
    id: "xp-5", band: 2, from: alg("breadth-first-search", "Breadth-first search"),
    statement: <>The hand of a clock points at 12. One move turns it 5 hours forward or 3 hours back. Which hour takes the most moves to reach? And how many moves are that?</>,
    answer: r`1,\ \ 5`, verify: "1, 5",
    solution: (
      <>
        <p>The hours are nodes, the moves are arrows, and you want the last ring of a breadth-first search from 12:</p>
        <MathBlock>{r`12 \;\big|\; 5, 9 \;\big|\; 10, 2, 6 \;\big|\; 3, 7, 11 \;\big|\; 8, 4 \;\big|\; 1`}</MathBlock>
        <p>From 5 you get to 10 and 2, from 9 to 2 and 6, and so on. An hour that you&rsquo;ve seen before isn&rsquo;t written again.</p>
        <p><strong>Check:</strong> all twelve hours appear, once each. And the order of the moves doesn&rsquo;t matter: 1 o&rsquo;clock is five times forward, <M>{r`25 = 2 \cdot 12 + 1`}</M>.</p>
      </>
    ),
  },
  {
    id: "xp-6", band: 1, from: alg("scope-and-closures", "Scope and closures"),
    statement: <>What two numbers are printed?</>,
    code: `x = 1

def f():
    return x

def g():
    x = 5
    return f() + x

print(g(), x)`,
    answer: r`6,\ \ 1`, verify: "6, 1",
    solution: (
      <>
        <p><code>f</code> looks for <code>x</code> where <code>f</code> was <em>written</em>, not where it&rsquo;s called. So it finds the outside one, 1. The <code>x</code> in <code>g</code> is another name, and it&rsquo;s gone when <code>g</code> returns.</p>
        <p><strong>Check:</strong> if a call could see the names of its caller, the sum would be 10.</p>
      </>
    ),
  },
  {
    id: "xp-7", band: 2, many: true, from: alg("quicksort", "Quicksort"),
    statement: <>A list of <M>n</M> different numbers is already sorted, from small to large. Which are true?</>,
    options: opts(<>It&rsquo;s a min-heap.</>, <>Quicksort with the last item as its pivot makes <M>{r`n(n - 1)/2`}</M> comparisons.</>, <>Insertion sort makes <M>{r`n - 1`}</M> comparisons.</>, <>If you insert the numbers one by one into an empty binary search tree, its height is about <M>{r`\log_2 n`}</M>.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A: a child stands further right than its parent, so it&rsquo;s larger. B: the pivot is always the largest, and nothing is split off but the pivot itself. C: each number is compared with its left neighbour, and stays.</p>
        <p><strong>D</strong>: each new number is larger than all the others, so it goes to the right every time. The tree is a line of height <M>{r`n - 1`}</M>.</p>
        <p><strong>Check:</strong> &ldquo;already sorted&rdquo; is the best case for one method and the worst for another. Quicksort and a search tree without balancing suffer for the same reason.</p>
      </>
    ),
  },
  {
    id: "xp-8", band: 2, from: alg("topological-order", "Topological order"),
    statement: <>
      How many different paths lead from 1 to 6? And how many are left if the arrow from 3 to 4 is removed?
      <GraphDraw g={g8} at={{ 1: [0, 0.6], 2: [1, 0], 3: [1, 1.2], 4: [2.2, 0], 5: [2.2, 1.2], 6: [3.2, 0.6] }} accent={IRIS} label="Six nodes. Arrows from 1 to 2 and 3, from 2 to 3 and 4, from 3 to 4 and 5, from 4 to 5 and 6, and from 5 to 6." />
    </>,
    answer: r`8,\ \ 4`, verify: "8, 4",
    solution: (
      <>
        <p>1, 2, 3, 4, 5, 6 is a topological order. The number of paths to a node is the sum over the nodes that point to it:</p>
        <MathBlock>{r`1,\ 1,\ 1 + 1 = 2,\ 1 + 2 = 3,\ 2 + 3 = 5,\ 3 + 5 = 8.`}</MathBlock>
        <p>Without the arrow from 3 to 4, node 4 has only 1 path, node 5 has <M>{r`2 + 1 = 3`}</M>, and node 6 has <M>{r`1 + 3 = 4`}</M>.</p>
        <p><strong>Check:</strong> the paths that used this arrow: 2 ways to get to 3, times 2 ways to go on from 4. That&rsquo;s 4, and <M>{r`8 - 4 = 4`}</M>.</p>
      </>
    ),
  },
  {
    id: "xp-9", band: 3, from: alg("reading-recursion", "Reading recursion"),
    statement: <>What two numbers are printed?</>,
    code: `calls = 0

def ways(r, c, seen={}):
    global calls
    calls += 1
    if r == 0 or c == 0:
        return 1
    if (r, c) not in seen:
        seen[r, c] = ways(r - 1, c) + ways(r, c - 1)
    return seen[r, c]

print(ways(3, 3), calls)`,
    hints: [<span key="1">For the first number, fill in a small table: ones along two sides, and every other cell is the sum of two neighbours.</span>, <span key="2">For the second, ask who makes calls. How often is the line with the two calls reached?</span>],
    answer: r`20,\ \ 19`, verify: "20, 19",
    technique: "count the calls by who makes them",
    solution: (
      <>
        <p>The table is Pascal&rsquo;s triangle on its side: 2, 3, 4 in the first row, 3, 6, 10 in the second and 4, 10, 20 in the third.</p>
        <p>The line with two calls runs once for each pair with both numbers from 1 to 3, because then the result is stored. That&rsquo;s 9 times, and 18 calls. The first call comes from <code>print</code>: 19.</p>
        <p><strong>Check:</strong> without <code>seen</code>, each of the 20 ways would be counted on its own: 39 calls.</p>
      </>
    ),
  },
  {
    id: "xp-10", band: 1, from: alg("queues-and-deques", "Queues and deques"),
    statement: <>The numbers 1 to 6 are pushed on a stack, in that order. Three of them are popped, and each goes straight into a queue. Then everything in the queue is taken out and pushed back on the stack. What&rsquo;s on the stack now, from bottom to top?</>,
    answer: r`1,\ 2,\ 3,\ 6,\ 5,\ 4`, verify: "1, 2, 3, 6, 5, 4",
    solution: (
      <>
        <p>The stack gives 6, 5, 4. The queue keeps this order, so 6 goes back first, and 4 ends on top.</p>
        <p><strong>Check:</strong> a stack turns an order round and a queue doesn&rsquo;t. One turn, so the top three are reversed. With a second stack in the place of the queue, nothing would have changed.</p>
      </>
    ),
  },
  {
    id: "xp-11", band: 2, from: alg("linear-and-binary-search", "Linear and binary search"),
    statement: <>One of 1,000 boxes holds the prize. How many yes-or-no questions do you need to be sure to find it? And how many, if every question may have <em>three</em> possible answers?</>,
    answer: r`10,\ \ 7`, verify: "10, 7",
    solution: (
      <>
        <p>With <M>k</M> questions there are at most <M>{r`2^k`}</M> different lists of answers, and each box needs its own.</p>
        <MathBlock>{r`2^9 = 512 < 1000 \le 1024 = 2^{10}, \qquad 3^6 = 729 < 1000 \le 2187 = 3^7.`}</MathBlock>
        <p>You get there by cutting the boxes that are left into two or three parts, as equal as possible.</p>
        <p><strong>Check:</strong> three answers are better than two, but not by much: <M>{r`\log_3 n`}</M> is <M>{r`\log_2 n`}</M> divided by 1.58.</p>
      </>
    ),
  },
  {
    id: "xp-12", band: 2, from: alg("classes-and-objects", "Classes and objects"),
    statement: <>What two numbers are printed?</>,
    code: `class Pile:
    def __init__(self):
        self.v = []
    def push(self, x):
        self.v.append(x)
        return self
    def pop(self):
        return self.v.pop()

class Rising(Pile):
    def push(self, x):
        if not self.v or x >= self.v[-1]:
            super().push(x)
        return self

p = Rising().push(3).push(1).push(4).push(1).push(5).push(9).push(2)
print(p.pop() + p.pop(), len(p.v))`,
    answer: r`14,\ \ 2`, verify: "14, 2",
    solution: (
      <>
        <p>A <code>Rising</code> only takes a number that isn&rsquo;t smaller than the one on top. So 3, 4, 5 and 9 stay, and 1, 1 and 2 are ignored. The two pops give <M>{r`9 + 5 = 14`}</M>, and 3 and 4 are left.</p>
        <p><strong>Check:</strong> the long line works because every <code>push</code> returns <code>self</code>, also when it did nothing. <code>pop</code> isn&rsquo;t defined in <code>Rising</code>, so Python takes the one from <code>Pile</code>.</p>
      </>
    ),
  },
  {
    id: "xp-13", band: 2, many: true, from: alg("shortest-paths-with-weights", "Shortest paths with weights"),
    statement: <>You want the shortest distance from one place to all the others. For which road networks does breadth-first search give it, without a heap?</>,
    options: opts(<>every road has length 1</>, <>every road has length 3</>, <>the lengths are 1, 2 and 5, all mixed up</>, <>every length is 1 or 2, and each road of length 2 is first replaced by two roads of length 1, with a new place in the middle</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>Breadth-first search finds the way with the fewest edges. That&rsquo;s the shortest one if all edges are equally long. In B, multiply the number of edges by 3. In D, you&rsquo;ve made them equal.</p>
        <p><strong>C</strong>: one road of length 5 would be preferred to two roads of length 1.</p>
        <p><strong>Check:</strong> the trick in D also works for larger whole lengths, but the graph grows. With a road of length 1,000 you&rsquo;d get 999 new places, and then Dijkstra&rsquo;s method is better.</p>
      </>
    ),
  },
  {
    id: "xp-14", band: 1, from: alg("strings-and-slices", "Strings and slices"),
    statement: <>What four numbers are printed?</>,
    code: `v = [4, 8, 1, 9, 3, 7]
a, b = v[::2], v[1::2]
print(max(a), min(b), sum(a[::-1][:2]), len(v[-10:3]))`,
    answer: r`4,\ \ 7,\ \ 4,\ \ 3`, verify: "4, 7, 4, 3",
    solution: (
      <>
        <p><code>a</code> is <code>[4, 1, 3]</code> and <code>b</code> is <code>[8, 9, 7]</code>. Backwards, <code>a</code> starts with 3 and 1, which makes 4.</p>
        <p>In a slice, a place that doesn&rsquo;t exist is no error: −10 is before the start, so the slice begins at the start and holds places 0, 1 and 2.</p>
        <p><strong>Check:</strong> <code>v[-10]</code> alone would stop with an error. Slices are forgiving, single places aren&rsquo;t.</p>
      </>
    ),
  },
  {
    id: "xp-15", band: 2, from: alg("hash-tables", "Hash tables"),
    statement: <>The keys 10, 22, 31, 4, 15, 28, 17, 88 and 59 go into a table with 7 slots and <M>{r`h(k) = k \bmod 7`}</M>. Keys with the same slot form a chain. How long is the longest chain? And how many keys do you compare on average in a search for a key that isn&rsquo;t in the table, if all 7 slots are equally likely? (A fraction is fine.)</>,
    answer: r`4,\ \ \tfrac97`, verify: "4, 9/7",
    solution: (
      <>
        <p>The slots are 3, 1, 3, 4, 1, 0, 3, 4 and 3. So the chain in slot 3 has four keys: 10, 31, 17 and 59.</p>
        <p>A search that finds nothing goes through one whole chain. Together, the chains hold 9 keys, so the average over the 7 slots is <M>{r`\tfrac97`}</M>.</p>
        <p><strong>Check:</strong> this average is the load factor, however unevenly the keys are spread. What an uneven spread makes worse is the longest chain, and the search for keys that are there.</p>
      </>
    ),
  },
  {
    id: "xp-16", band: 1, many: true, from: alg("arguments-and-errors", "Arguments and errors"),
    statement: <>Which of these stop with an error?</>,
    options: opts(<code>[1, 2, 3][3]</code>, <code>[1, 2, 3][3:]</code>, <code>{`{"a": 1}["b"]`}</code>, <code>{`"3" * 2`}</code>),
    verify: "A, C",
    solution: (
      <>
        <p>A: the places are 0, 1 and 2, so 3 gives an <code>IndexError</code>. C: there&rsquo;s no key &ldquo;b&rdquo;, so you get a <code>KeyError</code>.</p>
        <p><strong>B</strong> is an empty list, because a slice may start beyond the end. <strong>D</strong> repeats the text: <code>&quot;33&quot;</code>.</p>
        <p><strong>Check:</strong> to look up something that may be missing, use <code>.get(&quot;b&quot;)</code> for a dictionary. It gives <code>None</code>, not an error.</p>
      </>
    ),
  },
  {
    id: "xp-17", band: 2, from: alg("reading-recursion", "Reading recursion"),
    statement: <>What number is printed?</>,
    code: `def f(n):
    if n < 3:
        return n
    return f(n // 3) + f(n - 2)

print(f(12))`,
    answer: "12", verify: "12",
    solution: (
      <>
        <p>Don&rsquo;t start at 12. Write down the values from below, and each needs only two that you already have:</p>
        <MathBlock>{r`\begin{array}{c|cccccccc} n & 1 & 2 & 3 & 4 & 6 & 8 & 10 & 12 \\ \hline f(n) & 1 & 2 & 2 & 3 & 5 & 7 & 9 & 12 \end{array}`}</MathBlock>
        <p>The last one is <M>{r`f(4) + f(10) = 3 + 9`}</M>.</p>
        <p><strong>Check:</strong> from 12, taking away 2 leads through the even numbers, and dividing by 3 lands at 4 or below. So eight values are enough, and 5, 7, 9 and 11 never come up.</p>
      </>
    ),
  },
  {
    id: "xp-18", band: 3, from: alg("merge-sort", "Merge sort"),
    statement: <>64 chess players have different strengths, and the stronger one always wins. How many games does it take to find the strongest, if losers go home? And how many <em>more</em> games, at the least, to be sure who&rsquo;s the second strongest?</>,
    hints: [<span key="1">Every game sends exactly one player home. How many have to go?</span>, <span key="2">The second strongest lost only one game. Against whom?</span>],
    answer: r`63,\ \ 5`, verify: "63, 5",
    technique: "ask who could have beaten the one you look for",
    solution: (
      <>
        <p>63 players must lose, one per game: 63 games.</p>
        <p>The second strongest can only have lost against the strongest. In a tournament with 6 rounds, the winner played 6 games, so there are 6 candidates. To find the best of 6 takes 5 more games.</p>
        <p><strong>Check:</strong> if you started again with the other 63, you&rsquo;d need 62 games. The first tournament already knows most of the answer, and that&rsquo;s also the idea of merge sort: never throw away a comparison.</p>
      </>
    ),
  },
  {
    id: "xp-19", band: 2, from: alg("linked-lists", "Linked lists"),
    statement: <>Each node is a list with a value and the next node. What four numbers are printed?</>,
    code: `a = [1, None]
b = [2, a]
c = [3, b]
a[1] = c
p, seen = b, []
for _ in range(7):
    seen.append(p[0])
    p = p[1]
print(*seen[-3:], sum(seen))`,
    answer: r`1,\ \ 3,\ \ 2,\ \ 14`, verify: "1, 3, 2, 14",
    solution: (
      <>
        <p>After the fourth line the three nodes form a ring: from <code>b</code> to <code>a</code>, from there to <code>c</code>, and back to <code>b</code>. So the values are 2, 1, 3, 2, 1, 3, 2.</p>
        <p><strong>Check:</strong> two full rounds make <M>{r`2 \cdot 6 = 12`}</M>, plus the last 2. A loop that waits for <code>None</code> would never end here.</p>
      </>
    ),
  },
  {
    id: "xp-20", band: 2, many: true, from: alg("depth-first-search", "Depth-first search"),
    statement: <>A directed graph has <M>n</M> nodes. Which observations prove that it has a cycle?</>,
    options: opts(<>Depth-first search finds an arrow to a node that has started and hasn&rsquo;t finished.</>, <>Depth-first search finds an arrow to a node that has finished.</>, <>Every node has at least one arrow going out.</>, <>There are more than <M>n</M> arrows.</>),
    verify: "A, C",
    solution: (
      <>
        <p>A: the node is still open, so you came here from it, and the arrow closes the circle. C: follow the arrows. You never get stuck, and after <M>n</M> steps you must have met some node twice.</p>
        <p><strong>B</strong>: that&rsquo;s a forward or a cross edge. It happens in 1→2, 1→3, 2→3. <strong>D</strong>: four nodes in a row, with an arrow from each to all later ones, have 6 arrows and no cycle.</p>
        <p><strong>Check:</strong> in an <em>undirected</em> graph D would be a proof, already with <M>n</M> edges. A graph without cycles has at most <M>{r`n - 1`}</M> of them.</p>
      </>
    ),
  },
  {
    id: "xp-21", band: 2, from: alg("tree-traversals", "Tree traversals"),
    statement: <>Each node is written as (value, left, right). What number is printed?</>,
    code: `leaf = lambda v: (v, None, None)
t = (6, (2, leaf(5), (7, leaf(1), None)), (9, None, leaf(4)))

def f(t, left=False):
    if t is None:
        return 0
    v, a, b = t
    if a is None and b is None:
        return v if left else 0
    return f(a, True) + f(b)

print(f(t))`,
    answer: "6", verify: "6",
    solution: (
      <>
        <p>The function goes through the whole tree and adds up the leaves that hang on the <em>left</em> of their parent. That&rsquo;s 5, below 2, and 1, below 7. The leaf 4 hangs on the right of 9.</p>
        <p><strong>Check:</strong> <code>f(b)</code> uses the default <code>left=False</code>, so right children count nothing themselves. But their own left leaves still do, such as the 1.</p>
      </>
    ),
  },
  {
    id: "xp-22", band: 2, many: true, from: alg("simple-sorts", "Selection, bubble and insertion sort"),
    statement: <>You stop a sorting method after <M>k</M> rounds. For which methods can you be sure that <M>k</M> of the numbers are already in their final places?</>,
    options: opts(<>selection sort, which looks for the smallest number that&rsquo;s left</>, <>insertion sort, which puts the next number in its place among the ones before it</>, <>bubble sort, which carries large numbers to the right</>, <>taking the smallest number out of a min-heap, and writing it down</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A and D find the smallest, then the second smallest, and so on. After <M>k</M> rounds of bubble sort, the <M>k</M> largest stand at the right end.</p>
        <p><strong>B</strong>: the first <M>{r`k + 1`}</M> numbers are in order among themselves. But if the smallest of all stands at the very end, every one of them still has to move.</p>
        <p><strong>Check:</strong> so if you only need the ten smallest of a million numbers, stop A or D after ten rounds. Insertion sort can&rsquo;t offer that.</p>
      </>
    ),
  },
  {
    id: "xp-23", band: 3, from: alg("operators-and-truth", "Operators and truth"),
    statement: <>What number is printed?</>,
    code: `print(sum((a & b) == 0 for a in range(64) for b in range(64)))`,
    hints: [<span key="1">Every number below 64 is six bits. When is <code>a &amp; b</code> equal to 0?</span>, <span key="2">Look at a single place. How many of the four pairs of bits are allowed there?</span>],
    answer: "729", verify: "729",
    technique: "decide bit by bit, and multiply",
    solution: (
      <>
        <p><code>a &amp; b</code> is 0 if no place has a 1 in both. So at each place, three of the four pairs are allowed: 0 and 0, 0 and 1, 1 and 0. The six places don&rsquo;t influence each other:</p>
        <MathBlock>{r`3^6 = 729.`}</MathBlock>
        <p><strong>Check:</strong> with two bits, count by hand. For <code>a</code> = 0, 1, 2, 3 there are 4, 2, 2 and 1 fitting <code>b</code>, together <M>{r`9 = 3^2`}</M>.</p>
      </>
    ),
  },
  {
    id: "xp-24", band: 3, from: alg("bridges-and-strong-pieces", "Bridges and strong pieces"),
    statement: <>A company has 100 offices, joined by 99 cables, so that every office can reach every other one. How many pairs of offices can&rsquo;t reach each other any more, if a cable breaks that splits them into 30 and 70? And what&rsquo;s the smallest number of pairs that <em>any</em> broken cable cuts off?</>,
    hints: [<span key="1">100 nodes, 99 edges, connected: what kind of graph is that?</span>, <span key="2">A pair is cut off if one of the two is on each side. So multiply. When is this product smallest?</span>],
    answer: r`2100,\ \ 99`, verify: "2100, 99",
    technique: "count pairs across the cut",
    solution: (
      <>
        <p>It&rsquo;s a tree, so every cable is a bridge. A pair is separated if one office is on either side: <M>{r`30 \cdot 70 = 2100`}</M>.</p>
        <p>For a split into <M>k</M> and <M>{r`100 - k`}</M>, the product <M>{r`k(100 - k)`}</M> is smallest at the ends, for <M>{r`k = 1`}</M>: 99. Every tree has a leaf, so there always is such a cable.</p>
        <p><strong>Check:</strong> count the pairs that are left: <M>{r`\binom{30}2 + \binom{70}2 = 435 + 2415 = 2850`}</M>, and <M>{r`\binom{100}2 = 4950 = 2850 + 2100`}</M>.</p>
      </>
    ),
  },
  {
    id: "xp-25", band: 3, from: alg("binary-search-trees", "Binary search trees"),
    statement: <>The keys 1 to 7 are inserted into an empty binary search tree, in some order. For how many of the 5,040 orders does the tree have height 2?</>,
    hints: [<span key="1">Seven keys with height 2: every place is filled. So which key comes first?</span>, <span key="2">The keys 1, 2, 3 and the keys 5, 6, 7 build two trees that don&rsquo;t know of each other. In how many orders can each be built, and in how many ways can the two orders be mixed?</span>],
    answer: "80", verify: "80",
    technique: "fix the root, then shuffle the two sides together",
    solution: (
      <>
        <p>4 must be first. Among 1, 2, 3, the 2 must come before the other two: 2 orders. The same holds for 5, 6, 7 with 6 in front.</p>
        <p>Then mix the two sides. Of the 6 places that are left, choose 3 for the small keys: <M>{r`\binom63 = 20`}</M>.</p>
        <MathBlock>{r`20 \cdot 2 \cdot 2 = 80.`}</MathBlock>
        <p><strong>Check:</strong> that&rsquo;s 1.6% of all orders. The tree is seldom perfect, but for a random order it&rsquo;s seldom terrible either: only 64 orders give a line.</p>
      </>
    ),
  },
];
