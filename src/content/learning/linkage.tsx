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
      <>
        <p>On a line, single linkage only sees the gaps between neighbours: 3, 6, 1 and 8. The smallest one closes first.</p>
        <p>So 11 and 12 at 1, then 2 and 5 at 3, then these two groups at 6, and 20 at 8.</p>
        <p><strong>Check:</strong> four joins for five numbers. Each one makes one group out of two.</p>
      </>
    ),
  },
  {
    id: "hc-a2", band: 1,
    statement: <>One group holds the numbers 1 and 2, another one 6 and 10. How far apart are they with single, with complete and with average linkage?</>,
    answer: r`4,\ \ 9,\ \ 6.5`, verify: "4, 9, 6.5",
    solution: (
      <>
        <p>The four distances are <M>{r`6 - 1 = 5`}</M>, <M>{r`10 - 1 = 9`}</M>, <M>{r`6 - 2 = 4`}</M> and <M>{r`10 - 2 = 8`}</M>. The smallest is 4, the largest 9, and the mean <M>{r`\tfrac{26}4 = 6.5`}</M>.</p>
        <p><strong>Check:</strong> the average always lies between the other two. Here it&rsquo;s also the distance of the two means, 1.5 and 8. On a line that&rsquo;s so whenever the groups don&rsquo;t overlap. In the plane it isn&rsquo;t.</p>
      </>
    ),
  },
  {
    id: "hc-a3", band: 1, many: true,
    statement: <>Which are true about bottom-up clustering of <M>n</M> objects?</>,
    options: opts(<>It takes <M>{r`n - 1`}</M> joins until everything is in one group.</>, <>You have to say how many groups you want before it starts.</>, <>Two objects that have been joined are never separated again.</>, <>The first join is the same for single, complete and average linkage (if no two distances are equal).</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A: every join takes one group away, from <M>n</M> down to 1. C: groups are only ever put together. D: at first all groups are single objects, and then the smallest, the largest and the average distance are the same number.</p>
        <p><strong>B</strong>: the tree holds the answers for all numbers of groups. You cut it afterwards.</p>
        <p><strong>Check:</strong> C is the weak spot. An early mistake stays for ever.</p>
      </>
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
      <>
        <p>A line at the height 3 crosses three vertical lines, so three groups: A and B, C and D, E and F. C and E only meet at the very top, at 7.</p>
        <p><strong>Check:</strong> two joins lie above the cut, at 4 and at 7. The number of groups is always one more than the joins above the cut.</p>
      </>
    ),
  },
  {
    id: "hc-a5", band: 1, many: true,
    statement: <>Which are true about the cost of bottom-up clustering?</>,
    options: opts(<>For <M>n</M> objects, it starts from <M>{r`\tfrac{n(n - 1)}2`}</M> distances.</>, <>For ten times as many objects, that&rsquo;s about a hundred times as many distances.</>, <>With a million objects, storing all distances is no problem for a laptop.</>, <>With 5 centres, one round of k-means calculates fewer distances.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: one for each pair. B: it grows like the square. D: <M>{r`5n`}</M> against <M>{r`\tfrac{n(n - 1)}2`}</M>, as soon as there are more than 11 objects.</p>
        <p><strong>C</strong>: that would be <M>{r`5 \cdot 10^{11}`}</M> numbers, a few thousand gigabytes.</p>
        <p><strong>Check:</strong> for 1,000 objects it&rsquo;s 499,500 distances, and that&rsquo;s nothing. This method is for thousands of objects, not for millions.</p>
      </>
    ),
  },
  {
    id: "hc-b1", band: 2,
    statement: <>The numbers 1, 4, 6, 11, 14 and 22 are clustered with <strong>complete</strong> linkage. At which five heights are groups joined?</>,
    answer: r`2,\ 3,\ 5,\ 11,\ 21`, verify: "2, 3, 5, 11, 21",
    solution: (
      <>
        <ul>
          <li>4 and 6 at 2, then 11 and 14 at 3.</li>
          <li>1 with 4, 6: the largest distance is 5. All others are larger, so at 5.</li>
          <li>Now there are 1 to 6, then 11 to 14, then 22. The largest distances are 13, 11 and 21. So 22 joins 11 and 14, at 11.</li>
          <li>At last, everything: <M>{r`22 - 1 = 21`}</M>.</li>
        </ul>
        <p><strong>Check:</strong> with complete linkage, the height is the width of the new group. The groups are 2, 3, 5, 11 and 21 wide. With single linkage, 11 and 14 would have joined the numbers on their left first, over the gap of 5.</p>
      </>
    ),
  },
  {
    id: "hc-b2", band: 2, many: true,
    statement: <>What&rsquo;s typical for single and for complete linkage? Which are true?</>,
    options: opts(<>Single linkage can join two round clouds early, if a thin chain of points leads from one to the other.</>, <>With complete linkage, a single point far out makes its whole group look far away from everybody.</>, <>With single linkage, two members of a group can be much farther apart than the height at which the group was formed.</>, <>With complete linkage, too, two members of a group can be farther apart than the height at which it was formed.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A: it only looks at the nearest pair, and along the chain there&rsquo;s always a near one. That&rsquo;s called chaining. B: the largest distance is what counts, and the point far out has it. C: the numbers 1, 2, 3, …, 50 form one group at the height 1, and its ends are 49 apart.</p>
        <p><strong>D</strong>: the height is the largest distance between the two parts, and inside each part all distances are at most as large as its own, lower height. So nobody in the group is farther apart.</p>
        <p><strong>Check:</strong> so you can cut a complete-linkage tree at 5 and promise: in every group, no two objects are more than 5 apart.</p>
      </>
    ),
  },
  {
    id: "hc-b3", band: 2,
    statement: <>Group A has 3 objects and group B has one. For single, complete and average linkage alike, A is 8 away from group C and B is 4 away from C. Now A and B are joined. How far is the new group from C, with single, with complete and with average linkage?</>,
    answer: r`4,\ \ 8,\ \ 7`, verify: "4, 8, 7",
    solution: (
      <>
        <p>The smaller of the two, the larger of the two, and the average over all pairs. Of these pairs, three quarters belong to A:</p>
        <MathBlock>{r`\min(8, 4) = 4, \qquad \max(8, 4) = 8, \qquad \frac{3 \cdot 8 + 1 \cdot 4}{4} = 7.`}</MathBlock>
        <p><strong>Check:</strong> you never needed the objects themselves. That&rsquo;s why a table of distances is enough, and why each join only costs one new row in it.</p>
      </>
    ),
  },
  {
    id: "hc-b4", band: 2,
    statement: <>Three groups of numbers: P has 10 members with the mean 0, Q has 10 with the mean 3, and R is the single number 8. By how much would the sum of squared distances grow if you joined P and Q? And if you joined Q and R?</>,
    answer: r`45,\ \ \tfrac{250}{11}`, verify: "45, 250/11",
    solution: (
      <>
        <MathBlock>{r`\frac{10 \cdot 10}{20} \cdot 3^2 = 45, \qquad \frac{10 \cdot 1}{11} \cdot 5^2 = \frac{250}{11} \approx 22.7.`}</MathBlock>
        <p>So Ward&rsquo;s method joins Q and R, although the means of P and Q are nearer to each other.</p>
        <p><strong>Check:</strong> the factor in front is at most the size of the smaller group. That makes small groups cheap to join. So Ward tends to give groups of similar size, much like k-means, which works with the same sum.</p>
      </>
    ),
  },
  {
    id: "hc-b5", band: 2, many: true,
    statement: <>Which are true about reading a dendrogram?</>,
    options: opts(<>If you swap the two sides below a join, it still shows the same clustering.</>, <>Two objects that stand side by side at the bottom are always similar.</>, <>With single linkage, two objects meet at a height that&rsquo;s at most their distance.</>, <>With complete linkage, two objects meet at a height that&rsquo;s at least their distance.</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A: the picture only says who&rsquo;s joined with whom, and how high. C: when the height reaches their distance, they would be joined directly, if they weren&rsquo;t together already. D: the height is the largest distance between the two parts, and theirs is one of them.</p>
        <p><strong>B</strong>: in <Dendro t="[[A B 1] [C D 1] 9]" ticks={[0, 3, 6, 9]} label="A and B join at 1, C and D at 1, everything at 9" max={250} /> B and C stand side by side and only meet at the top.</p>
        <p><strong>Check:</strong> never compare places along the bottom. Look how high you have to climb.</p>
      </>
    ),
  },
  {
    id: "hc-b6", band: 2,
    statement: <>The shortest tree that connects some objects has edges of the lengths 2, 3, 3, 5, 9 and 12. You use single linkage. How many objects are there? How many groups are left if you cut at the height 4? Exactly three groups are left if you cut between two heights. Which two?</>,
    answer: r`7,\ \ 4,\ \ 5,\ 9`, verify: "7, 4, 5, 9",
    solution: (
      <>
        <p>A tree with 6 edges has 7 objects. The joins of single linkage are exactly these edges, from short to long. Up to 4 there are three joins, so <M>{r`7 - 3 = 4`}</M> groups. For three groups you need four joins: from 5 on, and below 9.</p>
        <p><strong>Check:</strong> or take away the two longest edges, 12 and 9. A tree without two edges has three pieces.</p>
      </>
    ),
  },
  {
    id: "hc-b7", band: 2,
    statement: <>A top-down method starts with everything in one group and splits it into two. How many ways are there to split 6 objects into two groups, neither of them empty? And 20 objects?</>,
    answer: r`31,\ \ 524{,}287`, verify: "31, 524287",
    solution: (
      <>
        <MathBlock>{r`2^{6 - 1} - 1 = 31, \qquad 2^{19} - 1 = 524{,}287.`}</MathBlock>
        <p>Each object goes left or right, sides don&rsquo;t have names, and one of the ways leaves a side empty.</p>
        <p><strong>Check:</strong> bottom-up, the first step has only <M>{r`\tfrac{20 \cdot 19}2 = 190`}</M> choices. So a top-down method can&rsquo;t try everything. It uses a trick instead, such as k-means with two centres.</p>
      </>
    ),
  },
  {
    id: "hc-b8", band: 2,
    statement: <>Three points: A (0, 0), B (8, 0) and C (4, 7). With <strong>centroid</strong> linkage, the distance of two groups is the distance of their means. At which two heights are the joins?</>,
    answer: r`8,\ \ 7`, verify: "8, 7",
    solution: (
      <>
        <p>AB is 8, and AC and BC are <M>{r`\sqrt{16 + 49} = \sqrt{65} \approx 8.06`}</M>. So A and B are joined first, at 8. Their mean is (4, 0), and C is 7 away from it.</p>
        <p><strong>Check:</strong> the second join is <em>lower</em> than the first. That&rsquo;s called an inversion, and the tree can&rsquo;t be drawn properly. Single, complete, average and Ward linkage never do that.</p>
      </>
    ),
  },
  {
    id: "hc-c1", band: 3,
    statement: <>Nine numbers are sorted, and the gaps between neighbours are 3, 1, 4, 1, 5, 9, 2 and 6. With single linkage, at which height are the last two groups joined? And how many numbers does each of them have, the left one first?</>,
    hints: [<span key="1">You don&rsquo;t need the numbers themselves. When does a gap close?</span>, <span key="2">A gap closes when the height reaches it. Which one closes last?</span>],
    answer: r`9,\ \ 6,\ 3`, verify: "9, 6, 3",
    technique: "on a line, single linkage closes the gaps by size",
    solution: (
      <>
        <p>The largest gap is 9, the sixth one. On its left there are 6 numbers, on its right 3.</p>
        <p><strong>Check:</strong> before that, all other gaps have closed, the 6 on the right side last. For three groups you&rsquo;d open the two largest gaps, 9 and 6, and the last number would stand alone.</p>
      </>
    ),
  },
  {
    id: "hc-c2", band: 3,
    statement: <>A tree of five objects has been worked out. At each join, you may draw the two parts in either order. How many different drawings of the same tree are there? A and B were joined first. In how many of the drawings do they stand side by side?</>,
    hints: [<span key="1">How many joins are there, and how many choices for each?</span>, <span key="2">What could ever stand between A and B?</span>],
    answer: r`16,\ \ 16`, verify: "16, 16",
    technique: "one free choice for each join",
    solution: (
      <>
        <p>Four joins with two choices each: <M>{r`2^4 = 16`}</M>. A and B form a part of their own, and swapping never puts anything into the middle of a part. So they&rsquo;re neighbours in all 16.</p>
        <p><strong>Check:</strong> there are <M>{r`5! = 120`}</M> orders of five letters. Only 16 of them can be drawn without crossing lines.</p>
      </>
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
      <>
        <p>A and B: a minimum or maximum of squares is the square of the minimum or maximum. So all comparisons come out as before, and only the heights are squared. D: the first join looks for the smallest distance, and there&rsquo;s nothing to average yet.</p>
        <p><strong>C</strong>: compare a group with the distances 1 and 9 to another one, mean 5, against a single distance of 5.5. The group is nearer. Squared, it&rsquo;s a mean of 41 against 30.25, and now it isn&rsquo;t.</p>
        <p><strong>Check:</strong> so if your distances are only a ranking (&ldquo;more alike than those two&rdquo;), single and complete linkage are safe. An average of ranks means little.</p>
      </>
    ),
  },
  {
    id: "hc-c4", band: 3,
    statement: <>Three objects are clustered. With single linkage, the joins are at 2 and 5. With complete linkage, they&rsquo;re at 2 and 7. At which height is the second join with average linkage? And what do the three distances add up to?</>,
    hints: [<span key="1">The first join is at the smallest distance. Which two distances are left?</span>, <span key="2">Single linkage takes the smaller of them, complete linkage the larger.</span>],
    answer: r`6,\ \ 14`, verify: "6, 14",
    technique: "two trees give away the whole table",
    solution: (
      <>
        <p>The smallest distance is 2. The other two both lead to the third object, and they are 5 and 7. Their average is 6, and all three together are <M>{r`2 + 5 + 7 = 14`}</M>.</p>
        <p><strong>Check:</strong> 2, 5 and 7 are possible: three points on a line, with the gaps 2 and 5. For four objects, two trees wouldn&rsquo;t be enough any more: six distances, and only three heights in each tree.</p>
      </>
    ),
  },
];
