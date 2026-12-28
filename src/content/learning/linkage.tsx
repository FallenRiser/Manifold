import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import { Dendro } from "@/components/dendro";
import type { Problem } from "@/components/Practice";

// Practice set for k-means/hierarchical-clustering. Recomputed in scripts/alg_cases/hier.py.
const r = String.raw;

export const LINKAGE_PROBLEMS: Problem[] = [
  {
    id: "hc-a1", band: 1,
    statement: <>The numbers 2, 5, 11, 12 and 20 are clustered bottom-up with single linkage. At which four heights are groups joined, from the first to the last?</>,
    answer: r`1,\ 3,\ 6,\ 8`, verify: "1, 3, 6, 8",
    solution: (
      <Solve
        idea={<><strong>Single linkage</strong>: the distance of two groups is the distance of their two <strong>nearest</strong> members. On a line that means: only the gaps between neighbours count, and the smallest gap closes first.</>}
        steps={[
          { do: <>The gaps between 2, 5, 11, 12, 20.</>, math: r`3, \quad 6, \quad 1, \quad 8` },
          { do: <>In rising order.</>, math: r`1, \quad 3, \quad 6, \quad 8`, why: <>11 and 12 at 1. Then 2 and 5 at 3. Then these two groups at 6. Then 20 at 8.</> },
        ]}
        check={<>Five numbers, four joins: each one makes one group out of two. The heights are simply the sorted gaps.</>}
      />
    ),
  },
  {
    id: "hc-a2", band: 1,
    statement: <>One group holds the numbers 1 and 2, another one 6 and 10. How far apart are they with single, with complete and with average linkage?</>,
    answer: r`4,\ \ 9,\ \ 6.5`, verify: "4, 9, 6.5",
    solution: (
      <Solve
        idea={<>Three ways to measure the distance of two groups: the <strong>smallest</strong> distance of a pair (single), the <strong>largest</strong> (complete), or the <strong>mean</strong> over all pairs (average). So write down all pairs between the groups first.</>}
        steps={[
          { do: <>First all four distances between a number of one group and one of the other.</>, math: r`5, \quad 9, \quad 4, \quad 8` },
          { do: <>Single takes the smallest, complete the largest, and average the mean.</>, math: r`4, \qquad 9, \qquad \frac{26}{4} = 6.5` },
        ]}
        check={<>The average always lies between the other two. Pairs <strong>inside</strong> a group don’t count: the distance of 1 and 2 plays no part here.</>}
      />
    ),
  },
  {
    id: "hc-a3", band: 1, many: true,
    statement: <>Which are true about bottom-up clustering of <M>n</M> objects?</>,
    options: opts(<>It takes <M>{r`n - 1`}</M> joins until everything is in one group.</>, <>You have to say how many groups you want before it starts.</>, <>Two objects that have been joined are never separated again.</>, <>The first join is the same for single, complete and average linkage (if no two distances are equal).</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<><strong>Bottom-up</strong> clustering starts with every object alone. Each step joins the two nearest groups. It never takes anything apart. Think through what follows from that.</>}
        choices={[
          <>At the start there are <M>{r`n`}</M> groups. Each join makes two groups into one, so there’s one group less. After <M>{r`n - 1`}</M> joins only one is left.</>,
          <>The tree holds the answers for all numbers of groups. You cut it afterwards.</>,
          <>Every step only puts two groups together. There’s no step that takes one apart. So a bad join early on stays until the end.</>,
          <>At first all groups are single objects. Then smallest, largest and average distance are the same number.</>,
        ]}
        right="A, C, D"
        check={<>C is the weak spot of the method: an early mistake stays for ever. k-means, in contrast, can move a point back in a later round.</>}
      />
    ),
  },
  {
    id: "hc-a4", band: 1,
    statement: <>
      <p style={{ margin: "0 0 6px" }}>How many groups do you get if you cut this tree at the height 3? And at which height do C and E first belong to the same group?</p>
      <Dendro t="[[[A B 1] [C D 2] 4] [E F 2.5] 7]" ticks={[0, 2, 4, 6]} label="a tree: A and B join at 1, C and D at 2, E and F at 2.5, A B with C D at 4, everything at 7" max={330} />
    </>,
    answer: r`3,\ \ 7`, verify: "3, 7",
    solution: (
      <Solve
        idea={<>Cut the tree with a level line. Every vertical line that you cross is <strong>one group</strong>. And two objects first belong together at the height at which their branches meet.</>}
        steps={[
          { do: <>At height 3 the joins at 1, 2 and 2.5 have happened. The ones at 4 and 7 haven’t.</>, math: r`\{A, B\}, \ \{C, D\}, \ \{E, F\} \quad\Rightarrow\quad 3` },
          { do: <>C and E meet only at the very top.</>, math: r`7` },
        ]}
        check={<>The number of groups is always one more than the joins <strong>above</strong> the cut: two are above, at 4 and 7, so three groups.</>}
      />
    ),
  },
  {
    id: "hc-a5", band: 1, many: true,
    statement: <>Which are true about the cost of bottom-up clustering?</>,
    options: opts(<>For <M>n</M> objects, it starts from <M>{r`\tfrac{n(n - 1)}2`}</M> distances.</>, <>For ten times as many objects, that&rsquo;s about a hundred times as many distances.</>, <>With a million objects, storing all distances is no problem for a laptop.</>, <>With 5 centres, one round of k-means calculates fewer distances.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>The method needs the distances of <strong>all pairs</strong>. Their number grows like the square of the number of objects. k-means only needs the distances to a few centres.</>}
        choices={[
          <>At the start it needs the distance of every pair. Each of the <M>{r`n`}</M> objects has <M>{r`n - 1`}</M> partners, and every pair is counted twice that way. So there are <M>{r`\frac{n(n - 1)}{2}`}</M>.</>,
          <>The number of pairs grows with the square of <M>{r`n`}</M>. For 100 objects there are 4,950 distances, and for 1,000 there are 499,500, about a hundred times as many.</>,
          <>That would be <M>{r`5 \cdot 10^{11}`}</M> numbers, a few thousand gigabytes.</>,
          <><M>{r`5n`}</M> against <M>{r`\frac{n(n - 1)}{2}`}</M>. That’s fewer as soon as there are more than 11 objects.</>,
        ]}
        right="A, B, D"
        check={<>For 1,000 objects it’s <M>{r`\frac{1000 \cdot 999}{2} = 499500`}</M> distances, and that’s nothing. So this method is for thousands of objects, not for millions.</>}
      />
    ),
  },
  {
    id: "hc-b1", band: 2,
    statement: <>The numbers 1, 4, 6, 11, 14 and 22 are clustered with <strong>complete</strong> linkage. At which five heights are groups joined?</>,
    answer: r`2,\ 3,\ 5,\ 11,\ 21`, verify: "2, 3, 5, 11, 21",
    solution: (
      <Solve
        idea={<><strong>Complete linkage</strong>: the distance of two groups is their <strong>largest</strong> distance. On a line that’s from one end to the other. So a join costs the width of the new group. In each step find the pair of groups with the smallest width.</>}
        steps={[
          { do: <>Step by step.</>, why: <><RowTable cols="join groups height" rows="4_and_6 1_/_4,6_/_11_/_14_/_22 2 | 11_and_14 1_/_4,6_/_11,14_/_22 3 | 1_and_4,6 1,4,6_/_11,14_/_22 5 | 22_and_11,14 1,4,6_/_11,14,22 11 | all 1_to_22 21" />At the fourth step: 1 to 14 would be 13 wide, 11 to 22 is 11 wide. So 22 joins.<MathBlock tight>{r`2, \ 3, \ 5, \ 11, \ 21`}</MathBlock></> },
        ]}
        check={<>The heights are the widths of the new groups: <M>{r`6 - 4`}</M>, <M>{r`14 - 11`}</M>, <M>{r`6 - 1`}</M>, <M>{r`22 - 11`}</M>, <M>{r`22 - 1`}</M>. With single linkage 11 and 14 would have joined the numbers on their left first, over the gap of 5.</>}
      />
    ),
  },
  {
    id: "hc-b2", band: 2, many: true,
    statement: <>What&rsquo;s typical for single and for complete linkage? Which are true?</>,
    options: opts(<>Single linkage can join two round clouds early, if a thin chain of points leads from one to the other.</>, <>With complete linkage, a single point far out makes its whole group look far away from everybody.</>, <>With single linkage, two members of a group can be much farther apart than the height at which the group was formed.</>, <>With complete linkage, too, two members of a group can be farther apart than the height at which it was formed.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>Single linkage looks only at the <strong>nearest</strong> pair, complete linkage only at the <strong>farthest</strong>. So single linkage follows chains, and complete linkage is afraid of outliers.</>}
        choices={[
          <>Along the chain there’s always a near one. That’s called chaining.</>,
          <>The largest distance is what counts, and the point far out has it.</>,
          <>1, 2, 3, …, 50 form one group at the height 1, and its ends are 49 apart.</>,
          <>The height is the largest distance between the two parts. And inside each part all distances are at most as large as its own, lower height.</>,
        ]}
        right="A, B, C"
        check={<>So D gives you a promise: cut a complete-linkage tree at 5, and in every group no two objects are more than 5 apart. Single linkage can’t promise that.</>}
      />
    ),
  },
  {
    id: "hc-b3", band: 2,
    statement: <>Group A has 3 objects and group B has one. For single, complete and average linkage alike, A is 8 away from group C and B is 4 away from C. Now A and B are joined. How far is the new group from C, with single, with complete and with average linkage?</>,
    answer: r`4,\ \ 8,\ \ 7`, verify: "4, 8, 7",
    solution: (
      <Solve
        idea={<>You don’t need the objects themselves to update a distance after a join. Single: take the smaller one. Complete: the larger one. Average: the mean over <strong>all pairs</strong>, so the larger group counts more.</>}
        steps={[
          { do: <>Single takes the smaller of the two distances, complete the larger.</>, math: r`\min(8, 4) = 4, \qquad \max(8, 4) = 8` },
          { do: <>Average: 3 objects of A and 1 of B.</>, math: r`\frac{3 \cdot 8 + 1 \cdot 4}{4} = \frac{28}{4} = 7` },
        ]}
        check={<>The simple mean of 8 and 4 would be 6, and that’s wrong: A has three times as many pairs. That’s why a table of distances and the group sizes are all you need.</>}
      />
    ),
  },
  {
    id: "hc-b4", band: 2,
    statement: <>Three groups of numbers: P has 10 members with the mean 0, Q has 10 with the mean 3, and R is the single number 8. By how much would the sum of squared distances grow if you joined P and Q? And if you joined Q and R?</>,
    answer: r`45,\ \ \tfrac{250}{11}`, verify: "45, 250/11",
    solution: (
      <Solve
        idea={<><strong>Ward’s method</strong> asks how much the sum of squared distances grows by a join. The formula: <M>{r`\frac{n_1 n_2}{n_1 + n_2}`}</M> times the squared distance of the means. So the sizes matter too.</>}
        steps={[
          { do: <>P and Q: 10 and 10, the means 3 apart.</>, math: r`\frac{10 \cdot 10}{20} \cdot 3^2 = 5 \cdot 9 = 45` },
          { do: <>Q and R: 10 and 1, the means 5 apart.</>, math: r`\frac{10 \cdot 1}{11} \cdot 5^2 = \frac{250}{11} \approx 22.7` },
        ]}
        check={<>So Ward joins Q and R, although the means of P and Q are nearer. The factor in front is at most the size of the smaller group, so small groups are cheap to join. That’s why Ward tends to give groups of similar size.</>}
      />
    ),
  },
  {
    id: "hc-b5", band: 2, many: true,
    statement: <>Which are true about reading a dendrogram?</>,
    options: opts(<>If you swap the two sides below a join, it still shows the same clustering.</>, <>Two objects that stand side by side at the bottom are always similar.</>, <>With single linkage, two objects meet at a height that&rsquo;s at most their distance.</>, <>With complete linkage, two objects meet at a height that&rsquo;s at least their distance.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>In a <strong>dendrogram</strong> only the <strong>heights</strong> mean something: at which height do two branches meet? The places side by side at the bottom mean nothing, because you may swap the two sides of any join.</>}
        steps={[
          { do: <>Here’s a small tree to look at.</>, why: <><Dendro t="[[A B 1] [C D 1] 9]" ticks={[0, 3, 6, 9]} label="A and B join at 1, C and D at 1, everything at 9" max={250} />A and B are joined at 1, C and D at 1, everything at 9.</> },
        ]}
        choices={[
          <>The picture says who’s joined with whom, and at which height. Left and right mean nothing. So swapping two sides changes nothing.</>,
          <>In the small tree B and C stand side by side, and they meet only at 9.</>,
          <>When the height reaches their distance, they’d be joined directly, if they weren’t together already.</>,
          <>The height is the largest distance between the two parts, and theirs is one of those.</>,
        ]}
        right="A, C, D"
        check={<>So never compare places along the bottom. Look how high you have to climb until the two meet.</>}
      />
    ),
  },
  {
    id: "hc-b6", band: 2,
    statement: <>The shortest tree that connects some objects has edges of the lengths 2, 3, 3, 5, 9 and 12. You use single linkage. How many objects are there? How many groups are left if you cut at the height 4? Exactly three groups are left if you cut between two heights. Which two?</>,
    answer: r`7,\ \ 4,\ \ 5,\ 9`, verify: "7, 4, 5, 9",
    solution: (
      <Solve
        idea={<>Single linkage and the <strong>shortest tree</strong> that connects all objects (the minimum spanning tree) belong together: the joins are exactly the edges of this tree, from short to long.</>}
        steps={[
          { do: <>A tree has one object more than edges. So 6 edges connect</>, math: r`7 \text{ objects}` },
          { do: <>Up to height 4 the edges 2, 3 and 3 have been used.</>, math: r`7 - 3 = 4 \text{ groups}` },
          { do: <>Three groups: four joins, so from 5 on, but before the next one at 9.</>, math: r`\text{between } 5 \text{ and } 9` },
        ]}
        check={<>Or take away the two longest edges, 12 and 9: a tree without two edges has three pieces. That’s the quick way to single-linkage groups.</>}
      />
    ),
  },
  {
    id: "hc-b7", band: 2,
    statement: <>A top-down method starts with everything in one group and splits it into two. How many ways are there to split 6 objects into two groups, neither of them empty? And 20 objects?</>,
    answer: r`31,\ \ 524{,}287`, verify: "31, 524287",
    solution: (
      <Solve
        idea={<>Each object goes to one side or the other: two choices each. Then two corrections: the sides have no names, so halve. And a side mustn’t be empty.</>}
        steps={[
          { do: <>Each object goes left or right. Take away the two cases with an empty side, and halve, because the sides have no names.</>, math: r`\frac{2^6 - 2}{2} = 2^5 - 1 = 31` },
          { do: <>For 20 objects, the same formula.</>, math: r`2^{19} - 1 = 524287` },
        ]}
        check={<>Bottom-up, the first step has only <M>{r`\frac{20 \cdot 19}{2} = 190`}</M> choices. So a top-down method can’t try everything. It uses a trick, such as k-means with two centres.</>}
      />
    ),
  },
  {
    id: "hc-b8", band: 2,
    statement: <>Three points: A (0, 0), B (8, 0) and C (4, 7). With <strong>centroid</strong> linkage, the distance of two groups is the distance of their means. At which two heights are the joins?</>,
    answer: r`8,\ \ 7`, verify: "8, 7",
    solution: (
      <Solve
        idea={<><strong>Centroid linkage</strong> takes the distance of the two means. After a join the mean moves, and that can bring a group <strong>nearer</strong> to a third one than any of its members was. So the next join can be lower.</>}
        steps={[
          { do: <>Work out all three distances first.</>, math: r`AB = 8, \qquad AC = BC = \sqrt{16 + 49} = \sqrt{65} \approx 8.06` },
          { do: <>The smallest is the one between A and B. So they’re joined first, at the height</>, math: r`8` },
          { do: <>Their mean is (4, 0). C is (4, 7).</>, math: r`7` },
        ]}
        check={<>The second join is lower than the first. That’s called an <strong>inversion</strong>, and the tree can’t be drawn properly. Single, complete, average and Ward linkage never do that.</>}
      />
    ),
  },
  {
    id: "hc-c1", band: 3,
    statement: <>Nine numbers are sorted, and the gaps between neighbours are 3, 1, 4, 1, 5, 9, 2 and 6. With single linkage, at which height are the last two groups joined? And how many numbers does each of them have, the left one first?</>,
    hints: [<span key="1">You don&rsquo;t need the numbers themselves. When does a gap close?</span>, <span key="2">A gap closes when the height reaches it. Which one closes last?</span>],
    answer: r`9,\ \ 6,\ 3`, verify: "9, 6, 3",
    technique: "on a line, single linkage closes the gaps by size",
    solution: (
      <Solve
        idea={<>On a line with single linkage, the gaps close from the smallest to the largest. So the <strong>last</strong> join is the largest gap. It splits the row where it stands.</>}
        steps={[
          { do: <>With single linkage, the largest gap is closed last.</>, math: r`9` },
          { do: <>It’s the sixth gap. On its left are 6 numbers, on its right the rest.</>, math: r`6, \qquad 9 - 6 = 3` },
        ]}
        check={<>Before that all other gaps have closed; the 6 at the end was the last on the right side. For three groups you’d open the two largest gaps, 9 and 6, and the last number would stand alone.</>}
      />
    ),
  },
  {
    id: "hc-c2", band: 3,
    statement: <>A tree of five objects has been worked out. At each join, you may draw the two parts in either order. How many different drawings of the same tree are there? A and B were joined first. In how many of the drawings do they stand side by side?</>,
    hints: [<span key="1">How many joins are there, and how many choices for each?</span>, <span key="2">What could ever stand between A and B?</span>],
    answer: r`16,\ \ 16`, verify: "16, 16",
    technique: "one free choice for each join",
    solution: (
      <Solve
        idea={<>At each join you may swap left and right. Five objects have four joins, and the choices are independent. A and B are a part of their own: swapping never puts anything <strong>into the middle</strong> of a part.</>}
        steps={[
          { do: <>Five objects need 4 joins, and at each you can swap the sides.</>, math: r`2^4 = 16` },
          { do: <>A and B side by side: in all of them.</>, math: r`16` },
        ]}
        check={<>There are <M>{r`5! = 120`}</M> orders of five letters. Only 16 of them can be drawn without crossing lines. So a dendrogram does say something about the order, but only that much.</>}
      />
    ),
  },
  {
    id: "hc-c3", band: 3, many: true,
    statement: <>You replace every distance in the table by its square, and cluster again. All distances are different, also the averages. What stays the same in every case?</>,
    hints: [<span key="1">Squaring keeps the order of the distances. Which methods need more than the order?</span>, <span key="2">The smallest and the largest of some numbers stay the smallest and the largest. What about their mean?</span>],
    options: opts(<>who is joined with whom, and in which order, for single linkage</>, <>the same for complete linkage</>, <>the same for average linkage</>, <>the first join, for all three</>),
    verify: "A, B, D",
    technique: "smallest and largest only need the order",
    solution: (
      <Solve
        idea={<>Squaring keeps the <strong>order</strong> of the distances. Single and complete linkage only compare distances. Average linkage forms a mean, and a mean of squares isn’t the square of the mean.</>}
        choices={[
          <>The smallest of the squares is the square of the smallest.</>,
          <>Complete linkage takes the <strong>largest</strong> distance between two groups. The largest of the squares is the square of the largest, so all comparisons come out as before, and so do all joins.</>,
          <>Compare the distances 1 and 9 (mean 5) with a single 5.5: the first is nearer. Squared it’s 41 against 30.25: now it isn’t.</>,
          <>The first join looks for the smallest distance, and there’s nothing to average yet.</>,
        ]}
        right="A, B, D"
        check={<>So if your distances are only a <strong>ranking</strong> (“more alike than those two”), single and complete linkage are safe. An average of ranks means little.</>}
      />
    ),
  },
  {
    id: "hc-c4", band: 3,
    statement: <>Three objects are clustered. With single linkage, the joins are at 2 and 5. With complete linkage, they&rsquo;re at 2 and 7. At which height is the second join with average linkage? And what do the three distances add up to?</>,
    hints: [<span key="1">The first join is at the smallest distance. Which two distances are left?</span>, <span key="2">Single linkage takes the smaller of them, complete linkage the larger.</span>],
    answer: r`6,\ \ 14`, verify: "6, 14",
    technique: "two trees give away the whole table",
    solution: (
      <Solve
        idea={<>With three objects there are three distances. The first join takes the smallest. The third object is then joined at the smaller of the other two (single), at the larger (complete), or at their mean (average).</>}
        steps={[
          { do: <>The three distances are 2, 5 and 7. The average.</>, math: r`\frac{5 + 7}{2} = 6` },
          { do: <>Add up the three distances.</>, math: r`2 + 5 + 7 = 14` },
        ]}
        check={<>Are 2, 5 and 7 possible as distances? Yes: three points on a line with the gaps 2 and 5. For four objects two trees wouldn’t be enough any more: six distances, and each tree has only three heights.</>}
      />
    ),
  },
];
