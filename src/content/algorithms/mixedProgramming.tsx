import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<>Draw the boxes. <code>b</code> is a list with three arrows. The first and the last point to the <strong>same</strong> list as <code>a</code>. The middle one, <code>a[:]</code>, is a copy of its own. And <code>a += [3]</code> changes the list itself, so everybody who points to it sees that.</>}
        steps={[
          { do: <>After <code>a += [3]</code>: the shared list is 1, 2, 3. The copy is still 1, 2.</> },
          { do: <><code>b[1] += a</code> adds three items to the copy.</>, math: r`2 + 3 = 5` },
          { do: <>Add up the three lengths.</>, math: r`3 + 5 + 3 = 11` },
        ]}
        check={<>With <code>a = a + [3]</code> a <strong>new</strong> list would be made, and <code>b</code> would still point to the old one: <M>{r`2 + 5 + 2 = 9`}</M>. So <code>+=</code> and <code>= … +</code> aren’t the same for lists.</>}
      />
    ),
  },
  {
    id: "xp-2", band: 2, from: alg("growth-rates-and-recurrences", "Growth rates and recurrences"),
    statement: <><M>{r`T(n) = 2T(n/2) + n`}</M> and <M>{r`S(n) = S(n/2) + n`}</M>, with <M>{r`T(1) = S(1) = 0`}</M>. Find <M>{r`T(64)`}</M> and <M>{r`S(64)`}</M>.</>,
    answer: r`384,\ \ 126`, verify: "384, 126",
    solution: (
      <Solve
        idea={<>Write out the levels. T makes <strong>two</strong> calls on half the size: twice as many calls, half the work each, so every level costs the same. S makes only <strong>one</strong> call: the cost halves from level to level.</>}
        steps={[
          { do: <>T: every level costs 64. From 64 down to 2 there are 6 levels (at size 1 it’s 0).</>, math: r`6 \cdot 64 = 384` },
          { do: <>S has one call on each level, with half the size each time. Add up the sizes.</>, math: r`64 + 32 + 16 + 8 + 4 + 2 = 126` },
        ]}
        check={<>In general that’s <M>{r`n \log_2 n`}</M> against <M>{r`2n - 2`}</M>. A single call less in each step, and the logarithm is gone. That’s the difference between merge sort and quickselect.</>}
      />
    ),
  },
  {
    id: "xp-3", band: 1, many: true, from: alg("graphs-and-paths", "Graphs and paths"),
    statement: <>At a meeting, everybody shakes hands with the same number of other people. Which of these are possible?</>,
    options: opts(<>7 people, 3 handshakes each</>, <>8 people, 3 handshakes each</>, <>6 people, 5 handshakes each</>, <>5 people, 5 handshakes each</>),
    verify: "B, C",
    solution: (
      <Solve
        idea={<>Draw the people as nodes and each handshake as an edge. Every handshake counts for <strong>two</strong> people. So the sum of all the numbers must be even. And nobody can shake hands with more people than there are others.</>}
        choices={[
          <>Count the hands: <M>{r`7 \cdot 3 = 21`}</M>. But every handshake uses two hands, so the number must be even. It can’t be done.</>,
          <>24 is even. Put them in a ring: each shakes hands with both neighbours and with the person opposite.</>,
          <>With 6 people, everybody shakes hands with all 5 others. That gives each person exactly 5 handshakes.</>,
          <>With 5 people there are only 4 others for each. Nobody can shake hands with 5 different people.</>,
        ]}
        right="B, C"
        check={<>B has <M>{r`\frac{8 \cdot 3}{2} = 12`}</M> handshakes and C has <M>{r`\frac{6 \cdot 5}{2} = 15`}</M>. For A you’d get ten and a half.</>}
      />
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
      <Solve
        idea={<>Each letter has its own entry, and they don’t disturb each other. So follow <strong>one letter at a time</strong>: at each place where it stands, the new value is place minus old value (0 at the beginning).</>}
        steps={[
          { do: <>The places in “mississippi”.</>, why: <><RowTable cols="place 0 1 2 3 4 5 6 7 8 9 10" rows="letter m i s s i s s i p p i" /></> },
          { do: <>The letter s stands at 2, 3, 5 and 6. Each time, take the number that’s stored so far away from the position.</>, math: r`2 - 0 = 2, \quad 3 - 2 = 1, \quad 5 - 1 = 4, \quad 6 - 4 = 2` },
          { do: <>The letter i stands at 1, 4, 7 and 10. Do the same.</>, math: r`1 - 0 = 1, \quad 4 - 1 = 3, \quad 7 - 3 = 4, \quad 10 - 4 = 6` },
          { do: <>The keys are m, i, s and p.</>, math: r`2 \quad 6 \quad 4` },
        ]}
        check={<>The order in which letters take turns doesn’t matter, only the places. Notice that <code>d.get(c, 0)</code> reads the old value <strong>before</strong> the new one is written.</>}
      />
    ),
  },
  {
    id: "xp-5", band: 2, from: alg("breadth-first-search", "Breadth-first search"),
    statement: <>The hand of a clock points at 12. One move turns it 5 hours forward or 3 hours back. Which hour takes the most moves to reach? And how many moves are that?</>,
    answer: r`1,\ \ 5`, verify: "1, 5",
    solution: (
      <Solve
        idea={<>The hours are nodes and the moves are arrows. “Fewest moves” is a <strong>breadth-first search</strong> from 12: ring by ring, and an hour that was seen before isn’t written again.</>}
        steps={[
          { do: <>Go ring by ring: from each hour that’s reached you may go on by 5 or back by 3.</>, why: <><RowTable cols="moves hours" rows="0 12 | 1 5,_9 | 2 10,_2,_6 | 3 3,_7,_11 | 4 8,_4 | 5 1" /><MathBlock tight>{r`\text{hour } 1, \qquad 5 \text{ moves}`}</MathBlock></> },
        ]}
        check={<>All twelve hours appear, each once: <M>{r`1 + 2 + 3 + 3 + 2 + 1 = 12`}</M>. And 1 o’clock is five times forwards: <M>{r`25 = 2 \cdot 12 + 1`}</M>.</>}
      />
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
      <Solve
        idea={<>Where does a function look for a name? Where it was <strong>written</strong>, not where it’s called from. <code>f</code> was written at the top level, so it finds the outside <code>x</code>. The <code>x</code> in <code>g</code> belongs to that call of <code>g</code> alone.</>}
        steps={[
          { do: <><code>f()</code> gives the outside x.</>, math: r`1` },
          { do: <>In <code>g</code>: that plus its own x.</>, math: r`1 + 5 = 6` },
          { do: <>Outside nothing has changed.</>, math: r`6 \quad 1` },
        ]}
        check={<>If a call could see the names of whoever called it, the sum would be 10. Python doesn’t work that way, and that’s a good thing: you can understand a function by reading it alone.</>}
      />
    ),
  },
  {
    id: "xp-7", band: 2, many: true, from: alg("quicksort", "Quicksort"),
    statement: <>A list of <M>n</M> different numbers is already sorted, from small to large. Which are true?</>,
    options: opts(<>It&rsquo;s a min-heap.</>, <>Quicksort with the last item as its pivot makes <M>{r`n(n - 1)/2`}</M> comparisons.</>, <>Insertion sort makes <M>{r`n - 1`}</M> comparisons.</>, <>If you insert the numbers one by one into an empty binary search tree, its height is about <M>{r`\log_2 n`}</M>.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>“Already sorted” is a special case, good for some methods and bad for others. Go through each one and picture what it does with 1, 2, 3, …, n.</>}
        choices={[
          <>A child stands further right than its parent, so it’s larger.</>,
          <>The pivot is always the largest. Nothing is split off but the pivot itself. So <M>{r`(n - 1) + (n - 2) + \cdots + 1`}</M>.</>,
          <>Each number is compared once with its left neighbour, and stays.</>,
          <>Each new number is larger than all others and goes to the right. The tree is a line of height <M>{r`n - 1`}</M>.</>,
        ]}
        right="A, B, C"
        check={<>Quicksort and a search tree without balancing suffer for the same reason: each new number splits nothing. In fact the pivots of quicksort form exactly such a tree.</>}
      />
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
      <Solve
        idea={<>The number of paths to a node is the <strong>sum</strong> over all nodes that point to it. Take the nodes in an order in which all arrows go forwards, here 1, 2, 3, 4, 5, 6. Then each number is ready when you need it.</>}
        steps={[
          { do: <>The number of paths to a node is the sum over all nodes with an arrow to it.</>, why: <><RowTable cols="node 1 2 3 4 5 6" rows="from start 1 1,_2 2,_3 3,_4 4,_5 | paths 1 1 2 3 5 8" /><MathBlock tight>{r`8`}</MathBlock></> },
          { do: <>Without 3 → 4: node 4 has only 1, node 5 has <M>{r`2 + 1 = 3`}</M>, node 6 has <M>{r`1 + 3 = 4`}</M>.</>, math: r`4` },
        ]}
        check={<>The paths that used this arrow: 2 ways to get to 3, times 2 ways to go on from 4 (straight, or over 5). That’s 4, and <M>{r`8 - 4 = 4`}</M>.</>}
      />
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
      <Solve
        idea={<><code>ways(r, c)</code> is “from above plus from the left”, with 1 at the edges: Pascal’s triangle on its side. <code>seen</code> stores each result, so each pair is worked out <strong>only once</strong>. For the calls, count how often the line with two calls runs.</>}
        steps={[
          { do: <>Fill in the table: each cell is the sum of the one above and the one on the left.</>, why: <><RowTable cols="r/c 0 1 2 3" rows="0 1 1 1 1 | 1 1 2 3 4 | 2 1 3 6 10 | 3 1 4 10 20" /><MathBlock tight>{r`20`}</MathBlock></> },
          { do: <>The line with two calls runs once for each pair with both numbers from 1 to 3.</>, math: r`9 \cdot 2 = 18` },
          { do: <>And the first call, from <code>print</code>.</>, math: r`18 + 1 = 19` },
        ]}
        check={<>Without <code>seen</code> there’d be 39 calls: 20 ways are counted one by one at the edges, and 19 additions join them. For <code>ways(15, 15)</code> it’s 451 calls against more than 300 million.</>}
      />
    ),
  },
  {
    id: "xp-10", band: 1, from: alg("queues-and-deques", "Queues and deques"),
    statement: <>The numbers 1 to 6 are pushed on a stack, in that order. Three of them are popped, and each goes straight into a queue. Then everything in the queue is taken out and pushed back on the stack. What&rsquo;s on the stack now, from bottom to top?</>,
    answer: r`1,\ 2,\ 3,\ 6,\ 5,\ 4`, verify: "1, 2, 3, 6, 5, 4",
    solution: (
      <Solve
        idea={<>A <strong>stack</strong> gives back the last thing first. A <strong>queue</strong> gives back the first thing first. So taking out reverses, and passing through the queue doesn’t.</>}
        steps={[
          { do: <>Popped: 6, 5, 4. On the stack are 1, 2, 3.</> },
          { do: <>Through the queue: still 6, 5, 4.</> },
          { do: <>Pushed back in this order.</>, math: r`1, \ 2, \ 3, \ 6, \ 5, \ 4` },
        ]}
        check={<>One reversal, so the top three stand the other way round. With a second <strong>stack</strong> in place of the queue there’d be two reversals, and nothing would have changed.</>}
      />
    ),
  },
  {
    id: "xp-11", band: 2, from: alg("linear-and-binary-search", "Linear and binary search"),
    statement: <>One of 1,000 boxes holds the prize. How many yes-or-no questions do you need to be sure to find it? And how many, if every question may have <em>three</em> possible answers?</>,
    answer: r`10,\ \ 7`, verify: "10, 7",
    solution: (
      <Solve
        idea={<>Each list of answers can point to at most <strong>one</strong> box. With <M>{r`k`}</M> yes-or-no questions there are <M>{r`2^k`}</M> lists. So you need <M>{r`2^k \ge 1000`}</M>. With three answers it’s <M>{r`3^k`}</M>. And you get there by cutting what’s left into equal parts.</>}
        steps={[
          { do: <>With two answers, each question can at best halve what’s possible.</>, math: r`2^9 = 512 < 1000 \le 1024 = 2^{10} \quad\Rightarrow\quad 10` },
          { do: <>With three answers, each question can at best leave a third.</>, math: r`3^6 = 729 < 1000 \le 2187 = 3^7 \quad\Rightarrow\quad 7` },
        ]}
        check={<>Three answers are better, but not by much: <M>{r`\log_2 3 \approx 1.58`}</M>, and <M>{r`10/1.58 \approx 6.3`}</M>, rounded up to 7.</>}
      />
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
      <Solve
        idea={<><code>Rising</code> inherits from <code>Pile</code> and changes only <code>push</code>: a number is taken only if it isn’t smaller than the one on top. Every <code>push</code> returns <code>self</code>, so the calls can be chained in one line. <code>pop</code> comes from <code>Pile</code>.</>}
        steps={[
          { do: <>Push 3, 1, 4, 1, 5, 9, 2 one after the other.</>, why: <><RowTable cols="number top taken" rows="3 none yes | 1 3 no | 4 3 yes | 1 4 no | 5 4 yes | 9 5 yes | 2 9 no" /><MathBlock tight>{r`3, \ 4, \ 5, \ 9`}</MathBlock></> },
          { do: <>Two pops give the two largest numbers.</>, math: r`9 + 5 = 14` },
          { do: <>What’s left on the pile is 3 and 4. So its length is</>, math: r`3, 4 \quad\Rightarrow\quad 2` },
        ]}
        check={<>The long line only works because <code>push</code> returns <code>self</code> <strong>also</strong> when it did nothing. If that line stood inside the <code>if</code>, the second push would give <code>None</code>, and the third would fail.</>}
      />
    ),
  },
  {
    id: "xp-13", band: 2, many: true, from: alg("shortest-paths-with-weights", "Shortest paths with weights"),
    statement: <>You want the shortest distance from one place to all the others. For which road networks does breadth-first search give it, without a heap?</>,
    options: opts(<>every road has length 1</>, <>every road has length 3</>, <>the lengths are 1, 2 and 5, all mixed up</>, <>every length is 1 or 2, and each road of length 2 is first replaced by two roads of length 1, with a new place in the middle</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Breadth-first search finds the way with the fewest <strong>edges</strong>. That’s the shortest way if all edges are equally long. If they aren’t, ask whether you can make them equal.</>}
        choices={[
          <>Breadth-first search finds the way with the fewest roads. If every road has length 1, the length of a way <strong>is</strong> the number of its roads. So that way is also the shortest.</>,
          <>If every road has length 3, the way with the fewest roads is again the shortest. At the end, multiply the number of roads by 3.</>,
          <>It would prefer one road of length 5 to two of length 1.</>,
          <>Now all roads have length 1. The new places in the middle do no harm.</>,
        ]}
        right="A, B, D"
        check={<>The trick in D works for larger whole lengths too, but the graph grows. With a road of length 1,000 you’d get 999 new places, and then Dijkstra’s method is better.</>}
      />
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
      <Solve
        idea={<>Slices again: <code>v[::2]</code> takes every second from place 0, <code>v[1::2]</code> every second from place 1. A slice may reach beyond the ends: it simply takes what’s there.</>}
        steps={[
          { do: <><code>v[::2]</code> takes the places 0, 2 and 4, and <code>v[1::2]</code> takes the places 1, 3 and 5.</>, math: r`a = [4, 1, 3], \qquad b = [8, 9, 7]` },
          { do: <>The largest of a, the smallest of b.</>, math: r`4, \qquad 7` },
          { do: <>a backwards is 3, 1, 4. The first two.</>, math: r`3 + 1 = 4` },
          { do: <><code>v[-10:3]</code>: −10 lies before the start, so it begins at the start. Places 0, 1, 2.</>, math: r`3` },
        ]}
        check={<><code>v[-10]</code> alone would stop with an error. Slices are forgiving, single places aren’t.</>}
      />
    ),
  },
  {
    id: "xp-15", band: 2, from: alg("hash-tables", "Hash tables"),
    statement: <>The keys 10, 22, 31, 4, 15, 28, 17, 88 and 59 go into a table with 7 slots and <M>{r`h(k) = k \bmod 7`}</M>. Keys with the same slot form a chain. How long is the longest chain? And how many keys do you compare on average in a search for a key that isn&rsquo;t in the table, if all 7 slots are equally likely? (A fraction is fine.)</>,
    answer: r`4,\ \ \tfrac97`, verify: "4, 9/7",
    solution: (
      <Solve
        idea={<>Work out the slot of each key, the remainder by 7, and collect them. A search for something that isn’t there goes through <strong>one whole chain</strong>. So the average is the average length of a chain.</>}
        steps={[
          { do: <>For each key, take the remainder when it’s divided by 7. That’s its slot.</>, why: <><RowTable cols="key 10 22 31 4 15 28 17 88 59" rows="slot 3 1 3 4 1 0 3 4 3" /></> },
          { do: <>Slot 3 has 10, 31, 17 and 59.</>, math: r`4` },
          { do: <>For a key that isn’t there, you compare with its whole chain. On average that’s 9 keys shared among 7 chains.</>, math: r`\frac97` },
        ]}
        check={<>The chains have the lengths 1, 2, 0, 4, 2, 0, 0, together 9. That average is just the load factor, however unevenly the keys are spread. What an uneven spread makes worse is the longest chain.</>}
      />
    ),
  },
  {
    id: "xp-16", band: 1, many: true, from: alg("arguments-and-errors", "Arguments and errors"),
    statement: <>Which of these stop with an error?</>,
    options: opts(<code>[1, 2, 3][3]</code>, <code>[1, 2, 3][3:]</code>, <code>{`{"a": 1}["b"]`}</code>, <code>{`"3" * 2`}</code>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Taking a <strong>single</strong> place or key that doesn’t exist is an error. A slice, on the other hand, gives whatever is there, perhaps nothing.</>}
        choices={[
          <>The list has three items, at the places 0, 1 and 2. There’s no place 3, so asking for it is an <code>IndexError</code>.</>,
          <>A slice may begin right at the end of the list. There’s nothing left to take, so you get an empty list and no error.</>,
          <>The dictionary has only the key “a”. Square brackets with a key that isn’t there stop with a <code>KeyError</code>. To avoid that, you’d write <code>{".get(\"b\")"}</code>.</>,
          <>A text times 2 is written twice, so you get <code>{"\"33\""}</code>. That’s perhaps not what you wanted, but it’s no error.</>,
        ]}
        right="A, C"
        check={<>To look up something that may be missing, use <code>{".get(\"b\")"}</code> for a dictionary. It gives <code>None</code> in place of an error.</>}
      />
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
      <Solve
        idea={<>Don’t start at 12 and draw a tree. Write a table from <strong>below</strong>: each value needs only two that you have already. First find out which values are needed at all.</>}
        steps={[
          { do: <>From 12: <code>12 // 3 = 4</code> and 10. From 10: 3 and 8. From 8: 2 and 6. From 6: 2 and 4. From 4: 1 and 2. From 3: 1 and 1.</>, why: <><RowTable cols="n 1 2 3 4 6 8 10 12" rows="f 1 2 2 3 5 7 9 12" /><M>{r`f(3) = 1 + 1`}</M>, <M>{r`f(4) = 1 + 2`}</M>, <M>{r`f(6) = 2 + 3`}</M>, <M>{r`f(8) = 2 + 5`}</M>, <M>{r`f(10) = 2 + 7`}</M>, <M>{r`f(12) = 3 + 9`}</M>.<MathBlock tight>{r`12`}</MathBlock></> },
        ]}
        check={<>The values for 5, 7, 9 and 11 never come up. That the answer is 12 again is an accident: <M>{r`f(10)`}</M> is 9.</>}
      />
    ),
  },
  {
    id: "xp-18", band: 3, from: alg("merge-sort", "Merge sort"),
    statement: <>64 chess players have different strengths, and the stronger one always wins. How many games does it take to find the strongest, if losers go home? And how many <em>more</em> games, at the least, to be sure who&rsquo;s the second strongest?</>,
    hints: [<span key="1">Every game sends exactly one player home. How many have to go?</span>, <span key="2">The second strongest lost only one game. Against whom?</span>],
    answer: r`63,\ \ 5`, verify: "63, 5",
    technique: "ask who could have beaten the one you look for",
    solution: (
      <Solve
        idea={<>To find the strongest, everybody else must <strong>lose</strong> once. Each game makes one loser. For the second strongest: whom can they have lost to? Only to the strongest. So look at those who lost against the winner.</>}
        steps={[
          { do: <>Everybody except the winner loses exactly once. And each game has exactly one loser.</>, math: r`63` },
          { do: <>The winner played 6 games (<M>{r`2^6 = 64`}</M>), so there are 6 candidates. To find the best of six takes</>, math: r`5 \text{ more games}` },
        ]}
        check={<>Starting again with the other 63 would take 62 games. The first tournament already knows most of the answer. That’s also the idea of merge sort: never throw away a comparison.</>}
      />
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
      <Solve
        idea={<>Each node is a list: a value, and the next node. The fourth line closes the chain to a <strong>ring</strong>: b points to a, a to c, c to b. The loop walks 7 steps and collects the values.</>}
        steps={[
          { do: <>From b: the values repeat after three.</>, math: r`2, \ 1, \ 3, \ 2, \ 1, \ 3, \ 2` },
          { do: <>The last three, and the sum.</>, math: r`1 \quad 3 \quad 2, \qquad 14` },
        ]}
        check={<>Two full rounds make <M>{r`2 \cdot 6 = 12`}</M>, plus the last 2. A loop that waits for <code>None</code> would never end here.</>}
      />
    ),
  },
  {
    id: "xp-20", band: 2, many: true, from: alg("depth-first-search", "Depth-first search"),
    statement: <>A directed graph has <M>n</M> nodes. Which observations prove that it has a cycle?</>,
    options: opts(<>Depth-first search finds an arrow to a node that has started and hasn&rsquo;t finished.</>, <>Depth-first search finds an arrow to a node that has finished.</>, <>Every node has at least one arrow going out.</>, <>There are more than <M>n</M> arrows.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>A cycle means: you can walk in a circle along the arrows. What proves that for sure? For the two that don’t, look for a small graph <strong>without</strong> a cycle in which the observation holds as well.</>}
        choices={[
          <>The node is still open, so you came here from it. The arrow closes the circle.</>,
          <>That’s a forward or a cross edge. It happens in 1→2, 1→3, 2→3, where there’s no cycle.</>,
          <>Follow the arrows: you never get stuck. After <M>{r`n`}</M> steps you must have met some node twice.</>,
          <>Four nodes in a row, each with arrows to all later ones, have 6 arrows and no cycle.</>,
        ]}
        right="A, C"
        check={<>In an <strong>undirected</strong> graph D would be a proof, already with <M>{r`n`}</M> edges, because a graph without cycles has at most <M>{r`n - 1`}</M>.</>}
      />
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
      <Solve
        idea={<>Read the function: an empty place counts 0. A leaf counts its value only if <code>left</code> is True. Otherwise go on: the left child is called with <code>True</code>, the right one without anything, so with the default <code>False</code>. So it adds up the leaves that are <strong>left</strong> children.</>}
        steps={[
          { do: <>The tree: 6 has 2 and 9. 2 has 5 and 7. 7 has 1 on the left. 9 has 4 on the right.</>, why: <><RowTable cols="leaf 5 1 4" rows="is_a left_child left_child right_child | counts 5 1 0" /><MathBlock tight>{r`5 + 1 = 6`}</MathBlock></> },
        ]}
        check={<>A right child counts nothing itself, but its own left leaves do, such as the 1 below 7. So don’t skip the right branches.</>}
      />
    ),
  },
  {
    id: "xp-22", band: 2, many: true, from: alg("simple-sorts", "Selection, bubble and insertion sort"),
    statement: <>You stop a sorting method after <M>k</M> rounds. For which methods can you be sure that <M>k</M> of the numbers are already in their final places?</>,
    options: opts(<>selection sort, which looks for the smallest number that&rsquo;s left</>, <>insertion sort, which puts the next number in its place among the ones before it</>, <>bubble sort, which carries large numbers to the right</>, <>taking the smallest number out of a min-heap, and writing it down</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>Ask for each method: what’s <strong>certain</strong> after <M>{r`k`}</M> rounds? “In order among themselves” isn’t the same as “in the final place”. Final means that nothing later can push it away.</>}
        choices={[
          <>It finds the smallest, then the second smallest, and so on.</>,
          <>The first ones are sorted among themselves. But if the smallest of all stands at the very end, every one of them still has to move.</>,
          <>After each round the largest of the rest stands at the right end.</>,
          <>The heap gives the smallest number, then the smallest of the rest, and so on. So the numbers come out in order. That’s heap sort, and each takes <M>{r`\log n`}</M> steps.</>,
        ]}
        right="A, C, D"
        check={<>So if you only need the ten smallest of a million numbers, stop A or D after ten rounds. Insertion sort can’t offer that.</>}
      />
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
      <Solve
        idea={<><code>{"a & b"}</code> is 0 if there’s <strong>no place</strong> in the binary numbers where both have a 1. So look at one place at a time. The six places don’t influence each other, so multiply.</>}
        steps={[
          { do: <>At one place there are four pairs, and only (1, 1) is forbidden.</>, math: r`3` },
          { do: <>Six places, since <M>{r`64 = 2^6`}</M>.</>, math: r`3^6 = 729` },
        ]}
        check={<>With two bits by hand: for a = 0, 1, 2, 3 there are 4, 2, 2 and 1 fitting b, together <M>{r`9 = 3^2`}</M>. The program counts 4,096 pairs one by one, and you only needed one place.</>}
      />
    ),
  },
  {
    id: "xp-24", band: 3, from: alg("bridges-and-strong-pieces", "Bridges and strong pieces"),
    statement: <>A company has 100 offices, joined by 99 cables, so that every office can reach every other one. How many pairs of offices can&rsquo;t reach each other any more, if a cable breaks that splits them into 30 and 70? And what&rsquo;s the smallest number of pairs that <em>any</em> broken cable cuts off?</>,
    hints: [<span key="1">100 nodes, 99 edges, connected: what kind of graph is that?</span>, <span key="2">A pair is cut off if one of the two is on each side. So multiply. When is this product smallest?</span>],
    answer: r`2100,\ \ 99`, verify: "2100, 99",
    technique: "count pairs across the cut",
    solution: (
      <Solve
        idea={<>100 offices, 99 cables, all connected: that’s a <strong>tree</strong>. So every cable is a bridge. If it breaks, a pair is separated exactly if one office is on each side. So multiply the two sizes.</>}
        steps={[
          { do: <>A split into 30 and 70 separates each of the 30 from each of the 70.</>, math: r`30 \cdot 70 = 2100` },
          { do: <>The product <M>{r`k(100 - k)`}</M> is smallest at the ends.</>, math: r`1 \cdot 99 = 99`, why: <>Every tree has a leaf, so there’s always such a cable.</> },
        ]}
        check={<>Count the pairs that are still connected: <M>{r`\binom{30}{2} + \binom{70}{2} = 435 + 2415 = 2850`}</M>. All pairs: <M>{r`\binom{100}{2} = 4950`}</M>. And <M>{r`4950 - 2850 = 2100`}</M>.</>}
      />
    ),
  },
  {
    id: "xp-25", band: 3, from: alg("binary-search-trees", "Binary search trees"),
    statement: <>The keys 1 to 7 are inserted into an empty binary search tree, in some order. For how many of the 5,040 orders does the tree have height 2?</>,
    hints: [<span key="1">Seven keys with height 2: every place is filled. So which key comes first?</span>, <span key="2">The keys 1, 2, 3 and the keys 5, 6, 7 build two trees that don&rsquo;t know of each other. In how many orders can each be built, and in how many ways can the two orders be mixed?</span>],
    answer: "80", verify: "80",
    technique: "fix the root, then shuffle the two sides together",
    solution: (
      <Solve
        idea={<>Seven keys with height 2: every level must be full. So the tree is fixed: 4 on top, 2 and 6 below, then 1, 3, 5, 7. Now count the orders in which every parent comes <strong>before</strong> its children.</>}
        steps={[
          { do: <>The 4 has to come first, because it’s the root. That leaves no choice.</> },
          { do: <>On the left 2 comes before 1 and 3: 2 orders. On the right 6 comes before 5 and 7: 2 orders.</> },
          { do: <>Mix the two sides: choose 3 of the 6 places for the small keys.</>, math: r`\binom63 = 20` },
          { do: <>The choices don’t depend on each other, so multiply.</>, math: r`20 \cdot 2 \cdot 2 = 80` },
        ]}
        check={<>That’s 1.6% of all orders. So a random tree is seldom perfect. But it’s seldom terrible either: only <M>{r`2^6 = 64`}</M> orders give a line.</>}
      />
    ),
  },
];
