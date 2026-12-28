import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";
import { CellRow } from "@/components/drawings";

// Practice set for programming-and-algorithms/hash-tables. scripts/alg_cases/hash.py fills every table for
// real and, where a question is about arrival orders, tries all of them.
const r = String.raw;
const slots = (s: string) => s.split(" ").map((v) => (v === "." ? null : v));
const tB3 = `8 17 9 25 . 5 . .`;
const tC1 = `. . . 14 25 5 37 . . 20 31`;

export const HASH_PROBLEMS: Problem[] = [
  {
    id: "hh-a1", band: 1,
    statement: <>A table has 13 slots and uses <M>{r`h(k) = k \bmod 13`}</M>. In which slots do you look first for 40, 65 and 100?</>,
    answer: r`1,\ \ 0,\ \ 9`, verify: "1, 0, 9",
    solution: (
      <Solve
        idea={<>The <strong>hash function</strong> turns a key into a slot number. Here it’s the remainder after dividing by the number of slots. So you never search for the key, you <strong>calculate</strong> where it is.</>}
        steps={[
          { do: <>Divide by 13, and keep the remainder.</>, math: r`40 = 3 \cdot 13 + 1, \qquad 65 = 5 \cdot 13 + 0, \qquad 100 = 7 \cdot 13 + 9`, why: <><MathBlock tight>{r`1, \quad 0, \quad 9`}</MathBlock></> },
        ]}
        check={<>Every answer has to lie between 0 and 12. And 65 lands in slot 0, since 13 divides it. The slots are counted from 0, not from 1.</>}
      />
    ),
  },
  {
    id: "hh-a2", band: 1,
    statement: <>An open-addressing table has 200 slots and holds 150 keys. What is its load factor? If every look is equally likely to land in any slot, about how many looks
      does the next insert need?</>,
    answer: r`0.75,\ \ 4`, verify: "0.75, 4",
    solution: (
      <Solve
        idea={<>The <strong>load factor</strong> is the share of full slots. In open addressing, a new key looks at one slot after another until it finds a free one. Each look succeeds with the share of <strong>free</strong> slots. Waiting for something with chance <M>{r`p`}</M> takes <M>{r`\frac1p`}</M> tries on average.</>}
        steps={[
          { do: <>The load is the share of slots that are taken: keys divided by slots.</>, math: r`\frac{150}{200} = 0.75` },
          { do: <>A quarter of the slots is free. So on average you need the reciprocal of a quarter, 4 tries.</>, math: r`\frac{1}{0.25} = 4` },
        ]}
        check={<>At a load of 0.5 it’s 2 looks, at 0.9 it’s 10, at 0.99 it’s 100. So it gets bad quickly near the end. That’s why such tables are never allowed to fill up.</>}
      />
    ),
  },
  {
    id: "hh-a3", band: 1,
    statement: <>The keys 17, 26, 3, 8, 1 go into an empty table of 9 slots, in that order, with <M>{r`h(k) = k \bmod 9`}</M> and linear probing. In which slot does 1 end up?
      How many slots are looked at altogether, counting the free one each key lands in?</>,
    answer: r`2,\ \ 9`, verify: "2, 9",
    solution: (
      <Solve
        idea={<><strong>Linear probing</strong>: if the slot is taken, try the next one, and after the last slot go on at 0. Write down for each key where it wants to go and which slots it looks at.</>}
        steps={[
          { do: <>Take the keys in order. Each goes to its own slot, or to the next free one behind it.</>, why: <><RowTable cols="key wants looks number" rows="17 8 8 1 | 26 8 8,_0 2 | 3 3 3 1 | 8 8 8,_0,_1 3 | 1 1 1,_2 2" /></> },
          { do: <>So the key 1 ends up one further than it wanted, in slot</>, math: r`2` },
          { do: <>Add up the looks of the five keys.</>, math: r`1 + 2 + 1 + 3 + 2 = 9` },
        ]}
        check={<>The full slots are 8, 0, 1, 2 and 3: one unbroken run, if you see the table as a ring. That’s typical: with linear probing the runs grow together, and everybody who lands in one makes it longer.</>}
      />
    ),
  },
  {
    id: "hh-a4", band: 1, many: true,
    statement: <>A hash table spreads its keys evenly and is never more than half full. Which jobs take constant time on average?</>,
    options: opts(<>finding the smallest key</>, <>adding a key</>, <>listing every key between 10 and 20, in order</>, <>finding out whether a key is there</>),
    verify: "B, D",
    solution: (
      <Solve
        idea={<>Hashing tells you directly <strong>where</strong> a key must be. But it scatters the keys: 10 and 11 may be at opposite ends. So anything about <strong>order</strong> is lost.</>}
        choices={[
          <>The smallest could be anywhere. You’d look through the whole table.</>,
          <>Work out the slot from the key. If it’s taken, try the next few. With half the table free, that’s only a few tries on average.</>,
          <>A hash function scatters neighbours: 10, 11 and 12 can lie in completely different slots. So you’d have to go through the whole table and then sort what you found.</>,
          <>Work out the slot. If it’s not there, you soon meet a free slot.</>,
        ]}
        right="B, D"
        check={<>If you need order, use a search tree or a sorted list. There B and D take <M>{r`\log n`}</M> steps, a little more, and A and C become easy. That’s the choice you make.</>}
      />
    ),
  },
  {
    id: "hh-a5", band: 1,
    statement: <>A hash table with chaining holds <M>n</M> keys. How long can finding one key take in the <strong>worst</strong> case?</>,
    options: opts(<M>{r`\Theta(1)`}</M>, <M>{r`\Theta(\log n)`}</M>, <M>{r`\Theta(n)`}</M>, <M>{r`\Theta(n^2)`}</M>),
    verify: "C",
    solution: (
      <Solve
        idea={<>With <strong>chaining</strong>, each slot holds a list. On average the lists are short. But “worst case” asks: what’s the worst that can happen? All keys could land in the <strong>same</strong> slot.</>}
        choices={[
          <>That’s the time <strong>on average</strong>, if the keys spread out well. The question asks for the worst case.</>,
          <><M>{r`\log n`}</M> is what a <strong>balanced tree</strong> promises. A chain is a plain list. If all keys land in the same slot, you have to walk along it key by key.</>,
          <>In the worst case all <M>{r`n`}</M> keys land in the same slot. Then there’s one long list, and you may have to walk to its end.</>,
          <>Even in the worst case you look at each of the <M>{r`n`}</M> keys at most once. So it can’t take more than about <M>{r`n`}</M> steps.</>,
        ]}
        right="C"
        check={<>More slots don’t help against this: all keys can still have the same remainder. The average is constant because a good hash function <strong>spreads</strong> the keys, not because the worst case has gone away.</>}
      />
    ),
  },
  {
    id: "hh-b1", band: 2,
    statement: <>A table of 11 slots uses double hashing. Look number <M>i</M>, counting from 0, is at{" "}
      <M>{r`(k \bmod 11 + i \cdot (1 + k \bmod 10)) \bmod 11`}</M>. The keys 24, 13, 46, 35 arrive in that order. In which slots do 13, 46 and 35 end up?</>,
    answer: r`6,\ \ 9,\ \ 8`, verify: "6, 9, 8",
    solution: (
      <Solve
        idea={<><strong>Double hashing</strong>: if a slot is taken, jump on by a <strong>step</strong> that depends on the key. So keys that want the same slot part ways. For each key work out the start, <M>{r`k \bmod 11`}</M>, and the step, <M>{r`1 + k \bmod 10`}</M>.</>}
        steps={[
          { do: <>All four start at slot 2. 24 comes first and gets it.</>, why: <><RowTable cols="key start step second" rows="13 2 4 6 | 46 2 7 9 | 35 2 6 8" />The second look is at start + step. All three are free.<MathBlock tight>{r`6, \quad 9, \quad 8`}</MathBlock></> },
        ]}
        check={<>Each needed 2 looks. With linear probing they’d have stood in a line at 3, 4 and 5, after 2, 3 and 4 looks. Different steps keep the runs from growing.</>}
      />
    ),
  },
  {
    id: "hh-b2", band: 2, many: true,
    statement: <>A table uses linear probing. To delete a key you may either empty its slot, or leave a marker that says &ldquo;deleted&rdquo;. Which are true?</>,
    options: opts(<>a search has to stop when it meets a marker</>, <>emptying the slot can make other keys impossible to find</>, <>a later insert may use a marked slot</>, <>with chaining you need markers as well</>),
    verify: "B, C",
    solution: (
      <Solve
        idea={<>A search follows the path that the key took when it was stored, and stops at an <strong>empty</strong> slot: “if it were here, it would be in this slot”. So ask what happens when a slot on that path is emptied.</>}
        choices={[
          <>The marker says “something was here once, so keep looking”. If the search stopped there, it could miss a key that was put further along.</>,
          <>The search stops at the empty slot, though the key lies behind it.</>,
          <>The marker only tells a search “go on, there was something here”. For a new key the place is as good as empty, so an insert may use it.</>,
          <>With chaining every slot has its own list. Taking an item out breaks nothing.</>,
        ]}
        right="B, C"
        check={<>Try it with 5 slots and the keys 0, 5 and 10: they lie in 0, 1 and 2. Empty slot 1 and look for 10: slot 0 has another key, slot 1 is empty, stop. “Not there”, and that’s wrong.</>}
      />
    ),
  },
  {
    id: "hh-b3", band: 2,
    statement: (
      <>
        <p>This table uses <M>{r`h(k) = k \bmod 8`}</M> and linear probing. Nothing has been deleted.</p>
        <CellRow cells={slots(tB3)} size={32} max={330} label="A table of 8 slots holding 8, 17, 9, 25 and 5" />
        <p style={{ marginTop: 10 }}>What is the average number of looks to find a key that <strong>is</strong> in the table, each of the five being equally likely? And for a key that{" "}
          <strong>isn&rsquo;t</strong>, if it&rsquo;s equally likely to start at any slot and the free slot counts as a look?</p>
      </>
    ),
    answer: r`1.6,\ \ 2.375`, verify: "1.6, 2.375",
    solution: (
      <Solve
        idea={<>For a key that’s there, count the looks from its own slot to where it sits. For a key that isn’t there, walk from the starting slot to the first <strong>free</strong> one. Do that for each case and take the mean.</>}
        steps={[
          { do: <>The table: slot 0 has 8, slot 1 has 17, slot 2 has 9, slot 3 has 25, slot 5 has 5.</>, why: <><RowTable cols="key wants sits looks" rows="8 0 0 1 | 17 1 1 1 | 9 1 2 2 | 25 1 3 3 | 5 5 5 1" /><MathBlock tight>{r`\frac{1 + 1 + 2 + 3 + 1}{5} = \frac85 = 1.6`}</MathBlock></> },
          { do: <>Not there: from each start to the next free slot (4, 6 or 7), the free one included.</>, why: <><RowTable cols="start 0 1 2 3 4 5 6 7" rows="looks 5 4 3 2 1 2 1 1" /><MathBlock tight>{r`\frac{5 + 4 + 3 + 2 + 1 + 2 + 1 + 1}{8} = \frac{19}{8} = 2.375`}</MathBlock></> },
        ]}
        check={<>“Not there” costs more, because you only know it at a free slot. And the long run at the beginning is to blame: starting at 0 you walk through all of it.</>}
      />
    ),
  },
  {
    id: "hh-b4", band: 2, many: true,
    statement: <>Which of these are true?</>,
    options: opts(<>with chaining, the load factor can be more than 1</>, <>with linear probing, the load factor can be more than 1</>, <>if a table is full, linear probing looks at every slot before it can say a key isn&rsquo;t there</>, <>doubling the number of slots leaves every key where it was</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Two ways to handle clashes. <strong>Chaining</strong>: each slot has a list, so any number of keys fits. <strong>Linear probing</strong>: each slot holds one key. Check the claims against that.</>}
        choices={[
          <>With chaining, a slot can hold a whole list. Put 200 keys into 50 slots, and the load factor is <M>{r`\frac{200}{50} = 4`}</M>.</>,
          <>With linear probing, each slot holds at most one key. So there can’t be more keys than slots, and the load factor is at most 1.</>,
          <>There’s no free slot to stop at. So the search goes all the way round.</>,
          <><M>{r`k \bmod 8`}</M> and <M>{r`k \bmod 16`}</M> often differ. So every key has to be placed again.</>,
        ]}
        right="A, C"
        check={<>For D take 12: slot 4 of 8, but slot 12 of 16. That’s why making a hash table larger is a big job, and why it’s done by doubling and not one slot at a time.</>}
      />
    ),
  },
  {
    id: "hh-b5", band: 2,
    statement: <>A table doubles its slots whenever the next key would make it more than half full, and moves all its keys across. What are the two numbers printed?</>,
    code: `slots, keys, moved = 4, 0, 0
for _ in range(100):
    if 2 * (keys + 1) > slots:
        moved += keys
        slots *= 2
    keys += 1
print(slots, moved)`,
    answer: r`256,\ \ 126`, verify: "256, 126",
    solution: (
      <Solve
        idea={<>Before each new key the program asks: would the table be more than half full? Then it doubles and moves everything. So with <M>{r`s`}</M> slots there’s room for <M>{r`\frac s2`}</M> keys. Follow the doublings.</>}
        steps={[
          { do: <>It doubles when it holds 2, 4, 8, 16, 32 and 64 keys.</>, why: <><RowTable cols="keys 2 4 8 16 32 64" rows="slots 8 16 32 64 128 256" /></> },
          { do: <>With 256 slots there’s room for 128 keys, enough for 100.</>, math: r`256` },
          { do: <>At each doubling, all keys that are inside have to move. Add these numbers.</>, math: r`2 + 4 + 8 + 16 + 32 + 64 = 126` },
        ]}
        check={<>That’s fewer than two moves for each of the 100 keys. One insert now and then is slow, but the average stays constant. It’s the same thought as with the growing array.</>}
      />
    ),
  },
  {
    id: "hh-c1", band: 3,
    statement: (
      <>
        <p>Six keys were put into an empty table with <M>{r`h(k) = k \bmod 11`}</M> and linear probing. The result:</p>
        <CellRow cells={slots(tC1)} size={28} max={400} label="A table of 11 slots: 14 in slot 3, 25 in slot 4, 5 in slot 5, 37 in slot 6, 20 in slot 9 and 31 in slot 10" />
        <p style={{ marginTop: 10 }}>In how many different orders could the six keys have arrived?</p>
      </>
    ),
    hints: [<span key="1">For each key that isn&rsquo;t in its own slot, which keys must have been there first?</span>, <span key="2">The keys in slots 3 to 6 and the keys in slots 9 and 10 have nothing to do with each other. Count each group, then mix the two.</span>],
    answer: r`45`, verify: "45",
    technique: "turn the picture into rules of the form “this before that”, then count the orders that keep them",
    solution: (
      <Solve
        idea={<>If a key doesn’t sit in its own slot, every slot it passed was <strong>full already</strong>. So those keys came before it. Collect these rules, and count the orders that obey them.</>}
        steps={[
          { do: <>The own slots: 14 → 3, 25 → 3, 5 → 5, 37 → 4, 20 → 9, 31 → 9.</> },
          { do: <>25 sits in 4, so it passed 3: 14 came before 25.</> },
          { do: <>37 sits in 6, so it passed 4 and 5: 25 and 5 came before 37.</> },
          { do: <>31 sits in 10, so it passed 9: 20 came before 31.</> },
          { do: <>In the first group (14, 25, 5, 37) 37 is last, and 5 can stand in 3 places beside “14 before 25”.</>, math: r`3 \text{ orders}` },
          { do: <>The second group has 1 order. Mix four keys with two others.</>, math: r`\binom62 = 15` },
          { do: <>The choices don’t depend on each other, so multiply.</>, math: r`3 \cdot 1 \cdot 15 = 45` },
        ]}
        check={<>Without rules there are 720 orders. “20 before 31” leaves half, 360. In the first group 3 of 24 survive: <M>{r`360 \cdot \frac{3}{24} = 45`}</M>.</>}
      />
    ),
  },
  {
    id: "hh-c2", band: 3,
    statement: <>40 keys are hashed into 390 slots, each key equally likely to land in any slot. What is the expected number of <strong>pairs</strong> of keys that share a slot? And how many
      slots would bring it down to 1?</>,
    hints: [<span key="1">Don&rsquo;t work out how the keys are spread. Look at just two of them.</span>, <span key="2">Two given keys share a slot with probability one over the number of slots. How many pairs are there? Expected values add, even when the pairs aren&rsquo;t independent.</span>],
    answer: r`2,\ \ 780`, verify: "2, 780",
    technique: "count pairs, and add up their chances",
    solution: (
      <Solve
        idea={<>Give every <strong>pair</strong> of keys a counter that’s 1 if they share a slot. Its mean is the chance of that. And means add up. So the expected number of clashes is “number of pairs” times “chance for one pair”.</>}
        steps={[
          { do: <>Every pair of keys could collide. So count the pairs of 40 keys.</>, math: r`\binom{40}{2} = \frac{40 \cdot 39}{2} = 780` },
          { do: <>The chance that two keys share one of 390 slots.</>, math: r`780 \cdot \frac{1}{390} = 2` },
          { do: <>For an expected value of 1 you need as many slots as pairs.</>, math: r`780` },
        ]}
        check={<>The number of pairs grows like the <strong>square</strong> of the keys. So clashes turn up while the table is nearly empty: here it’s only a tenth full. You can’t avoid them, only handle them.</>}
      />
    ),
  },
  {
    id: "hh-c3", band: 3,
    statement: <>The keys 14, 25, 36, 4, 16, 9, 20 go into an empty table of 11 slots with <M>{r`h(k) = k \bmod 11`}</M> and linear probing. Over all 5040 orders they could arrive in, what
      is the largest possible total number of looks? And the smallest?</>,
    hints: [<span key="1">Try two keys that want the same slot, in both orders. What changes, and what doesn&rsquo;t?</span>, <span key="2">Which slots end up full doesn&rsquo;t depend on the order. A key&rsquo;s looks are how far it moved, plus 1. Add the distances without knowing who sits where.</span>],
    answer: r`15,\ \ 15`, verify: "15, 15",
    technique: "when two keys meet, it makes no difference to the total which one walks on",
    solution: (
      <Solve
        idea={<>When a key finds a slot taken, one of the two has to move on. If they’d come the other way round, the <strong>other</strong> one would have moved, by the same distance. So the total never depends on the order. You can work it out from the slots alone.</>}
        steps={[
          { do: <>The own slots: 3, 3, 3, 4, 5, 9, 9. (14, 25, 36 → 3; 4 → 4; 16 → 5; 9 and 20 → 9.)</> },
          { do: <>The slots that get filled: 3, 4, 5, 6, 7 and 9, 10.</> },
          { do: <>How far have all moved together?</>, math: r`(3 + 4 + 5 + 6 + 7 + 9 + 10) - (3 + 3 + 3 + 4 + 5 + 9 + 9) = 44 - 36 = 8` },
          { do: <>Each key also has its first look.</>, math: r`8 + 7 = 15`, why: <>Largest and smallest are the same: 15 and 15.</> },
        ]}
        check={<>In the given order the looks are 1, 2, 3, 3, 3, 1, 2. They add up to 15. What the order does change is <strong>who</strong> has to pay.</>}
      />
    ),
  },
  {
    id: "hh-c4", band: 3, many: true,
    statement: <>All your keys are multiples of 6: 0, 6, 12, 18, and so on. With <M>{r`h(k) = k \bmod m`}</M>, for which table sizes <M>m</M> can the keys reach <strong>every</strong> slot?</>,
    options: opts(<M>{r`m = 15`}</M>, <M>{r`m = 25`}</M>, <M>{r`m = 16`}</M>, <M>{r`m = 35`}</M>),
    hints: [<span key="1">Write out the first few slots for <M>{r`m = 15`}</M>. When do they start to repeat?</span>, <span key="2">If 6 and <M>m</M> are both divisible by the same number, what can you say about every remainder?</span>],
    verify: "B, D",
    technique: "a shared factor of the keys and the table size leaves slots that can never be used",
    solution: (
      <Solve
        idea={<>The keys are 0, 6, 12, 18 and so on. Their slots move on by 6 each time, round the ring of <M>{r`m`}</M> slots. If 6 and <M>{r`m`}</M> share a <strong>common factor</strong>, you only ever hit multiples of it. If they share none, you visit every slot.</>}
        choices={[
          <>6 and 15 share the 3. The slots are 0, 6, 12, 3, 9, and then 0 again.</>,
          <>6 and 25 have no common divisor above 1. Then the multiples of 6 run through all 25 remainders before they repeat, so every slot gets reached.</>,
          <>6 and 16 are both even, so every multiple of 6 has an even remainder. The odd slots stay empty for ever.</>,
          <><M>{r`35 = 5 \cdot 7`}</M> and <M>{r`6 = 2 \cdot 3`}</M> share no divisor above 1. So again the multiples of 6 go through all 35 slots before they repeat.</>,
        ]}
        right="B, D"
        check={<>35 isn’t a prime number, and it works here. So why do books recommend primes? A prime shares a factor only with its own multiples, so it’s safe for <strong>every</strong> pattern your keys may have.</>}
      />
    ),
  },
];
