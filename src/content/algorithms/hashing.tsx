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
      <>
        <MathBlock>{r`40 = 3 \times 13 + 1, \quad 65 = 5 \times 13 + 0, \quad 100 = 7 \times 13 + 9.`}</MathBlock>
        <p><strong>Check:</strong> every answer has to lie between 0 and 12.</p>
      </>
    ),
  },
  {
    id: "hh-a2", band: 1,
    statement: <>An open-addressing table has 200 slots and holds 150 keys. What is its load factor? If every look is equally likely to land in any slot, about how many looks
      does the next insert need?</>,
    answer: r`0.75,\ \ 4`, verify: "0.75, 4",
    solution: (
      <>
        <MathBlock>{r`\alpha = \frac{150}{200} = 0.75, \qquad \frac{1}{1 - \alpha} = \frac{1}{0.25} = 4.`}</MathBlock>
        <p><strong>Check:</strong> a quarter of the slots are free, so one look in four succeeds. Waiting for something that happens one time in four takes four tries on
          average.</p>
      </>
    ),
  },
  {
    id: "hh-a3", band: 1,
    statement: <>The keys 17, 26, 3, 8, 1 go into an empty table of 9 slots, in that order, with <M>{r`h(k) = k \bmod 9`}</M> and linear probing. In which slot does 1 end up?
      How many slots are looked at altogether, counting the free one each key lands in?</>,
    answer: r`2,\ \ 9`, verify: "2, 9",
    solution: (
      <>
        <p>17 goes to 8. 26 also wants 8, so it wraps round to 0. 3 goes to 3. 8 tries 8 and 0 and lands in 1. Then 1 finds slot 1 taken and moves on to 2.</p>
        <p>Looks: <M>{r`1 + 2 + 1 + 3 + 2 = 9`}</M>.</p>
        <p><strong>Check:</strong> the full slots are 8, 0, 1, 2 and 3, one unbroken run if you think of the table as a ring.</p>
      </>
    ),
  },
  {
    id: "hh-a4", band: 1, many: true,
    statement: <>A hash table spreads its keys evenly and is never more than half full. Which jobs take constant time on average?</>,
    options: opts(<>finding the smallest key</>, <>adding a key</>, <>listing every key between 10 and 20, in order</>, <>finding out whether a key is there</>),
    verify: "B, D",
    solution: (
      <>
        <p>Adding and looking up both work out one slot and try a few places. The other two are about <em>order</em>, and hashing throws order away on purpose: 10 and 11 may
          be at opposite ends. You&rsquo;d have to look through the whole table.</p>
        <p><strong>Check:</strong> for order, use a search tree or a sorted list. That&rsquo;s the price of the speed.</p>
      </>
    ),
  },
  {
    id: "hh-a5", band: 1,
    statement: <>A hash table with chaining holds <M>n</M> keys. How long can finding one key take in the <strong>worst</strong> case?</>,
    options: opts(<M>{r`\Theta(1)`}</M>, <M>{r`\Theta(\log n)`}</M>, <M>{r`\Theta(n)`}</M>, <M>{r`\Theta(n^2)`}</M>),
    verify: "C",
    solution: (
      <>
        <p>If all <M>n</M> keys land in one slot, the table is a single list and you walk along it.</p>
        <p><strong>Check:</strong> more slots don&rsquo;t help here. The average is constant because the hash spreads keys well, not because the worst case went away.</p>
      </>
    ),
  },
  {
    id: "hh-b1", band: 2,
    statement: <>A table of 11 slots uses double hashing. Look number <M>i</M>, counting from 0, is at{" "}
      <M>{r`(k \bmod 11 + i \cdot (1 + k \bmod 10)) \bmod 11`}</M>. The keys 24, 13, 46, 35 arrive in that order. In which slots do 13, 46 and 35 end up?</>,
    answer: r`6,\ \ 9,\ \ 8`, verify: "6, 9, 8",
    solution: (
      <>
        <p>All four want slot 2. 24 gets it. The others leave with different steps:</p>
        <MathBlock>{r`\begin{aligned} 13 &: \text{step } 4, \quad 2 + 4 = 6 \\ 46 &: \text{step } 7, \quad 2 + 7 = 9 \\ 35 &: \text{step } 6, \quad 2 + 6 = 8 \end{aligned}`}</MathBlock>
        <p><strong>Check:</strong> two looks each. With linear probing they&rsquo;d have stood in line at 3, 4 and 5, after 2, 3 and 4 looks.</p>
      </>
    ),
  },
  {
    id: "hh-b2", band: 2, many: true,
    statement: <>A table uses linear probing. To delete a key you may either empty its slot, or leave a marker that says &ldquo;deleted&rdquo;. Which are true?</>,
    options: opts(<>a search has to stop when it meets a marker</>, <>emptying the slot can make other keys impossible to find</>, <>a later insert may use a marked slot</>, <>with chaining you need markers as well</>),
    verify: "B, C",
    solution: (
      <>
        <p>A search follows the path the key took when it was stored, and stops at an <em>empty</em> slot, because the key would have been put there. Empty a slot on that path,
          and the search stops too early (B). A marker says &ldquo;keep going&rdquo;, so A is wrong, but the place is free for a new key (C). With chaining every slot has its own list, and
          taking an item out of a list breaks nothing (D is wrong).</p>
        <p><strong>Check:</strong> try it with 5 slots and the keys 0, 5, 10. Empty slot 1 and look for 10.</p>
      </>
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
      <>
        <p><strong>There.</strong> 8 and 17 and 5 are in their own slots: 1 look each. 9 wants slot 1 and sits in 2: 2 looks. 25 wants 1 and sits in 3: 3 looks. The average is{" "}
          <M>{r`(1 + 1 + 1 + 2 + 3)/5 = 1.6`}</M>.</p>
        <p><strong>Not there.</strong> Start at 0 and you walk 0, 1, 2, 3 and stop at the free slot 4: 5 looks. For starts 0 to 7 it&rsquo;s 5, 4, 3, 2, 1, 2, 1, 1. The average is{" "}
          <M>{r`19/8 = 2.375`}</M>.</p>
        <p><strong>Check:</strong> &ldquo;not there&rdquo; costs more, since you only know once you reach a free slot.</p>
      </>
    ),
  },
  {
    id: "hh-b4", band: 2, many: true,
    statement: <>Which of these are true?</>,
    options: opts(<>with chaining, the load factor can be more than 1</>, <>with linear probing, the load factor can be more than 1</>, <>if a table is full, linear probing looks at every slot before it can say a key isn&rsquo;t there</>, <>doubling the number of slots leaves every key where it was</>),
    verify: "A, C",
    solution: (
      <>
        <p><strong>A:</strong> lists can grow as long as they like, so 200 keys in 50 slots is a load factor of 4. <strong>B:</strong> each slot holds one key, so 1 is the limit.{" "}
          <strong>C:</strong> with no free slot to stop at, the search goes all the way round. <strong>D:</strong> <M>{r`k \bmod 8`}</M> and{" "}
          <M>{r`k \bmod 16`}</M> usually differ, so every key has to be placed again.</p>
        <p><strong>Check:</strong> for D, 12 sits in slot 4 of 8, and in slot 12 of 16.</p>
      </>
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
      <>
        <p>With 4 slots there&rsquo;s room for 2 keys, with 8 for 4, with 16 for 8. So it doubles when it holds 2, 4, 8, 16, 32 and 64 keys. After that it has 256 slots and room for
          128.</p>
        <MathBlock>{r`2 + 4 + 8 + 16 + 32 + 64 = 126.`}</MathBlock>
        <p><strong>Check:</strong> that&rsquo;s fewer than two moves for each of the 100 keys. One insert in a while is slow, but the average stays constant.</p>
      </>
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
      <>
        <p>Their own slots are 14 → 3, 25 → 3, 5 → 5, 37 → 4, 20 → 9, 31 → 9. A key that was pushed along needs every slot it passed to be full already:</p>
        <ul>
          <li>25 passed slot 3, so 14 came before 25.</li>
          <li>37 passed 4 and 5, so 25 and 5 came before 37.</li>
          <li>31 passed 9, so 20 came before 31.</li>
        </ul>
        <p>In the first group 37 is last, 14 is before 25, and 5 can be anywhere before 37: 3 orders. The second group has 1. Mixing four keys with two others, each group keeping its own
          order, can be done in <M>{r`\binom62 = 15`}</M> ways.</p>
        <MathBlock>{r`3 \times 1 \times 15 = 45.`}</MathBlock>
        <p><strong>Check:</strong> without rules there are 720 orders. &ldquo;20 before 31&rdquo; halves that to 360. In the first group 3 of the 24 orders survive: <M>{r`360 \times 3/24 = 45`}</M>.</p>
      </>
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
      <>
        <MathBlock>{r`\binom{40}{2} = \frac{40 \times 39}{2} = 780, \qquad 780 \times \frac{1}{390} = 2.`}</MathBlock>
        <p>For an expected value of 1 you need as many slots as there are pairs: 780.</p>
        <p><strong>Check:</strong> it grows with the <em>square</em> of the number of keys. So clashes turn up while the table is still nearly empty. Here it&rsquo;s only a tenth full, and two are
          already expected. You can&rsquo;t avoid them, only handle them.</p>
      </>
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
      <>
        <p>When a key finds a slot taken, one of the two has to move on. If they had arrived the other way round, the <em>other</em> one would have. Same number of steps, same slots
          filled. So the total never changes, and you can work it out without filling anything in.</p>
        <p>Own slots: 3, 3, 3, 4, 5, 9, 9. Those starting at 3 fill 3, 4, 5, 6, 7. The other two fill 9 and 10. The distance moved is the sum of the full slots minus the sum of the own
          slots:</p>
        <MathBlock>{r`\begin{gathered} (3+4+5+6+7+9+10) - (3+3+3+4+5+9+9) = 44 - 36 = 8, \\ 8 + 7 \text{ first looks} = 15. \end{gathered}`}</MathBlock>
        <p><strong>Check:</strong> in the order given: 1, 2, 3, 3, 3, 1, 2. That adds to 15. What the order does change is <em>who</em> pays.</p>
      </>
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
      <>
        <p>For <M>{r`m = 15`}</M> the slots are 0, 6, 12, 3, 9, and then 0 again. Both 6 and 15 are multiples of 3, so every remainder is too. In 16 the shared factor is 2, so only even slots are
          used. 25 and 35 share nothing with 6, and there the steps of 6 visit every slot before they repeat.</p>
        <p><strong>Check:</strong> 35 isn&rsquo;t prime, and it still works here. A prime size is the safe choice because it shares a factor only with its own multiples, whatever pattern
          your keys turn out to have.</p>
      </>
    ),
  },
];
