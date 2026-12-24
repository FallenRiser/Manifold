import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import { RowTable } from "@/components/dbDraw";
import type { Problem } from "@/components/Practice";

// Practice set for k-means/by-hand. Recomputed in scripts/alg_cases/kmeans.py.
const r = String.raw;
const AQUA = "var(--c-clustering)";

export const CENTRE_PROBLEMS: Problem[] = [
  {
    id: "km-a1", band: 1,
    statement: <>The centres are (0, 0) and (6, 0). The points are (2, 1), (1, 3), (5, 1) and (7, 3). Do one round: send each point to its nearest centre, then move the centres. Where are they now? Give both coordinates of the first centre, then those of the second.</>,
    answer: r`1.5,\ 2,\ \ 6,\ 2`, verify: "1.5, 2, 6, 2",
    solution: (
      <>
        <p>The first two points are nearer to (0, 0), the other two to (6, 0). The means are <M>{r`(\tfrac{2 + 1}2, \tfrac{1 + 3}2) = (1.5, 2)`}</M> and <M>{r`(\tfrac{5 + 7}2, \tfrac{1 + 3}2) = (6, 2)`}</M>.</p>
        <p><strong>Check:</strong> both centres have the same height, so only the <M>x</M> values decide who goes where: everything left of 3 to the first one. You didn&rsquo;t need a single distance.</p>
      </>
    ),
  },
  {
    id: "km-a2", band: 1,
    statement: <>A group consists of (1, 1), (3, 1) and (2, 4). Where&rsquo;s its centre, and what&rsquo;s its sum of squared distances?</>,
    answer: r`(2, 2),\ \ 8`, verify: "2, 2, 8",
    solution: (
      <>
        <p>The mean is <M>{r`(\tfrac63, \tfrac63) = (2, 2)`}</M>. The squared distances are <M>{r`1 + 1`}</M>, <M>{r`1 + 1`}</M> and <M>{r`0 + 4`}</M>, together 8.</p>
        <p><strong>Check:</strong> without the centre: the squared distances between the three points are 4, 10 and 10. Add them up and divide by the number of points: <M>{r`24/3 = 8`}</M>.</p>
      </>
    ),
  },
  {
    id: "km-a3", band: 1, many: true,
    statement: <>Which are true about k-means?</>,
    options: opts(<>The sum of the squared distances never rises from one step to the next.</>, <>The result can depend on where the centres start.</>, <>It always ends with the best possible grouping.</>, <>It always comes to an end.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: each point goes to a centre that&rsquo;s at least as near, and then each centre moves to the best place for its points. D: there are only finitely many groupings, and none comes back, because the sum has fallen in between.</p>
        <p><strong>C</strong>: look at the second example above. It stops at once with a sum of 36, and 4 is possible.</p>
        <p><strong>Check:</strong> B is why C fails. So run it several times, and keep the result with the smallest sum.</p>
      </>
    ),
  },
  {
    id: "km-a4", band: 1,
    statement: <>You run k-means on 5,000 points with 10 centres. How many distances does it calculate in one round? And in 12 rounds?</>,
    answer: r`50{,}000,\ \ 600{,}000`, verify: "50000, 600000",
    solution: (
      <>
        <MathBlock>{r`5000 \cdot 10 = 50{,}000, \qquad 12 \cdot 50{,}000 = 600{,}000.`}</MathBlock>
        <p><strong>Check:</strong> all pairs of points would be <M>{r`\tfrac{5000 \cdot 4999}2 \approx 12.5`}</M> million. k-means never compares two points with each other, and that&rsquo;s why it works for large tables.</p>
      </>
    ),
  },
  {
    id: "km-a5", band: 1, many: true,
    statement: <>Which are true about k-medoids, compared with k-means?</>,
    options: opts(<>Its centres are always points of the table.</>, <>It works if you only have a table of distances and no coordinates.</>, <>A point that&rsquo;s far out moves its centre more.</>, <>One round needs less work.</>),
    verify: "A, B",
    solution: (
      <>
        <p>A is the definition. B follows: you never have to calculate a mean, only add up distances. So it also works for words, or for DNA.</p>
        <p><strong>C</strong>: the medoid of 1, 2, 3 and 90 is 2 or 3. The mean is 24.</p>
        <p><strong>D</strong>: it tries out swaps of a centre and another point, <M>{r`K(n - K)`}</M> of them, and each one needs a look at all points.</p>
        <p><strong>Check:</strong> that&rsquo;s the usual trade. More robust and more general, but slower.</p>
      </>
    ),
  },
  {
    id: "km-b1", band: 2,
    statement: <>The points 0, 2, 5, 6 and 13 lie on a line. k-means starts with the centres 0 and 2 and runs until nothing changes. Where do the centres end up, the smaller one first? And what&rsquo;s the sum of the squared distances?</>,
    answer: r`1,\ 8,\ \ 40`, verify: "1, 8, 40",
    solution: (
      <>
        <ul>
          <li>Border at 1: groups 0 and 2, 5, 6, 13. Centres 0 and 6.5.</li>
          <li>Border at 3.25: groups 0, 2 and 5, 6, 13. Centres 1 and 8.</li>
          <li>Border at 4.5: the same groups. Stop.</li>
        </ul>
        <MathBlock>{r`(1 + 1) + (9 + 4 + 25) = 40.`}</MathBlock>
        <p><strong>Check:</strong> the grouping 0, 2, 5, 6 and 13 alone has only 22.75. From this start, k-means never finds it. On a line, compare all four ways to cut.</p>
      </>
    ),
  },
  {
    id: "km-b2", band: 2,
    statement: <>Four points of a group add up to (8, 12), and the squares of all their coordinates add up to 70. What&rsquo;s the sum of their squared distances from their centre?</>,
    answer: r`18`, verify: "18",
    solution: (
      <>
        <p>The centre is (2, 3). For any group, the sum is <M>{r`\sum|\mathbf x|^2 - n|\mathbf m|^2`}</M>:</p>
        <MathBlock>{r`70 - 4 \cdot (4 + 9) = 70 - 52 = 18.`}</MathBlock>
        <p><strong>Check:</strong> it&rsquo;s the same rule as &ldquo;mean of the squares minus square of the mean&rdquo; for a variance, once for each coordinate and times <M>n</M>. So a machine can keep three running sums for each group, and never store the points.</p>
      </>
    ),
  },
  {
    id: "km-b3", band: 2, many: true,
    statement: <>What happens when you allow more groups? Which are true?</>,
    options: opts(<>The smallest possible sum of squared distances for <M>{r`K + 1`}</M> groups is never larger than that for <M>K</M>.</>, <>With as many groups as points, it&rsquo;s 0.</>, <>So the best number of groups is the one with the smallest sum.</>, <>Every run of k-means with 4 centres ends with a smaller sum than every run with 3.</>),
    verify: "A, B",
    solution: (
      <>
        <p>A: take the best <M>K</M> groups and split off any point. That can only help. B: every point is its own centre.</p>
        <p><strong>C</strong>: by A and B, that would always be one group for each point. Look for a bend in the curve instead: the number after which more groups hardly help.</p>
        <p><strong>D</strong> speaks about runs, not about the best grouping. An unlucky start with 4 centres can end worse than a lucky one with 3.</p>
        <p><strong>Check:</strong> if you ever see the sum rise with <M>K</M>, one of the runs got stuck. Try more starts.</p>
      </>
    ),
  },
  {
    id: "km-b4", band: 2,
    statement: <>Two centres stand at (0, 0) and (4, 2). The border between their regions is a line. Where does it cross the <M>x</M> axis, and where the <M>y</M> axis?</>,
    answer: r`2.5,\ \ 5`, verify: "2.5, 5",
    solution: (
      <>
        <MathBlock>{r`x^2 + y^2 = (x - 4)^2 + (y - 2)^2 \;\Rightarrow\; 8x + 4y = 20 \;\Rightarrow\; 2x + y = 5.`}</MathBlock>
        <p>For <M>{r`y = 0`}</M> it&rsquo;s <M>{r`x = 2.5`}</M>, and for <M>{r`x = 0`}</M> it&rsquo;s <M>{r`y = 5`}</M>.</p>
        <p><strong>Check:</strong> the midpoint (2, 1) lies on it: <M>{r`4 + 1 = 5`}</M>. All borders of k-means are straight like this, so its regions never have dents, and a group shaped like a ring is out of reach.</p>
      </>
    ),
  },
  {
    id: "km-b5", band: 2,
    statement: <>You only know the distances between four objects. If all of them form one group, which object is the medoid (the one with the smallest sum of distances), and how large is that sum? With two medoids, how small can the sum of the distances to the nearer one get?
      <RowTable cols="object to_1 to_2 to_3 to_4" rows="1 0 3 7 4 | 2 3 0 5 2 | 3 7 5 0 6 | 4 4 2 6 0" accent={AQUA} /></>,
    answer: r`2,\ \ 10,\ \ 5`, verify: "2, 10, 5",
    solution: (
      <>
        <p>Add up the rows: 14, 10, 18 and 12. So object 2, with 10.</p>
        <p>With two medoids, two objects are left over, and each goes to the nearer one. For 2 and 3: object 1 costs 3 and object 4 costs 2, together 5. The other pairs: 1 and 2 cost <M>{r`5 + 2 = 7`}</M>, 1 and 3 cost <M>{r`3 + 4 = 7`}</M>, 1 and 4 cost <M>{r`2 + 6 = 8`}</M>, 2 and 4 cost <M>{r`3 + 5 = 8`}</M>, 3 and 4 cost{" "}
          <M>{r`4 + 2 = 6`}</M>.</p>
        <p><strong>Check:</strong> it helps to make the object that&rsquo;s farthest away, 3, a medoid itself. Then nobody has to travel to it or from it.</p>
      </>
    ),
  },
  {
    id: "km-b6", band: 2, many: true,
    statement: <>Which are true about the best grouping by k-means?</>,
    options: opts(<>If one feature is given in centimetres instead of metres, the groups can change.</>, <>It can separate a ring from a cloud of points in its middle.</>, <>If you turn the whole picture by 30 degrees, the groups can change.</>, <>If all coordinates are doubled, the groups stay, and the smallest sum becomes four times as large.</>),
    verify: "A, D",
    solution: (
      <>
        <p>A: then differences in this feature count 100 times as much. D: all distances double, so all squares grow by 4, and the order of all groupings stays.</p>
        <p><strong>B</strong>: the regions have straight borders without dents. The one that contains the whole ring contains its middle too.</p>
        <p><strong>C</strong>: turning changes no distance, so nothing can change.</p>
        <p><strong>Check:</strong> A and D together say: the same factor for all features is harmless, different factors aren&rsquo;t.</p>
      </>
    ),
  },
  {
    id: "km-b7", band: 2,
    statement: <>A group of 4 numbers has the mean 5. A fifth number, 10, joins the group. What&rsquo;s the new mean? And by how much does the group&rsquo;s sum of squared distances grow?</>,
    answer: r`6,\ \ 20`, verify: "6, 20",
    solution: (
      <>
        <p>The mean moves by a fifth of the distance: <M>{r`5 + \tfrac55 = 6`}</M>.</p>
        <MathBlock>{r`\frac{4 \cdot 1}{4 + 1}\,(10 - 5)^2 = \frac45 \cdot 25 = 20.`}</MathBlock>
        <p><strong>Check:</strong> try the group 5, 5, 5, 5. Before it&rsquo;s 0. Afterwards <M>{r`4 \cdot 1 + 16 = 20`}</M>. It&rsquo;s less than <M>{r`5^2 = 25`}</M>, because the centre comes to meet the new number.</p>
      </>
    ),
  },
  {
    id: "km-b8", band: 2,
    statement: <>k-means++ chooses the first centre at random, and each further one with a chance proportional to the <em>squared</em> distance from the nearest centre so far. The points are 0, 1, 2 and 6, and the first centre is 0. What&rsquo;s the probability that 6 becomes the second one? And that a point is chosen that lies next to 0, at 1?</>,
    answer: r`\tfrac{36}{41},\ \ \tfrac1{41}`, verify: "36/41, 1/41",
    solution: (
      <>
        <p>The squares are 0, 1, 4 and 36, with the sum 41.</p>
        <p><strong>Check:</strong> with a plain random choice, both would have <M>{r`\tfrac13`}</M>. The squares spread the centres out, and still leave some room for luck. Always taking the farthest point would pick every outlier.</p>
      </>
    ),
  },
  {
    id: "km-c1", band: 3,
    statement: <>Six different points lie on a line. In how many ways can they be divided into three groups, none of them empty? And how many of these can be the final result of a run of k-means with three centres?</>,
    hints: [<span key="1">Every region of k-means on a line is an interval. What does that say about the groups?</span>, <span key="2">No group can have a point of another group in its middle. So you only choose where to cut.</span>],
    answer: r`90,\ \ 10`, verify: "90, 10",
    technique: "on a line, groups are neighbours",
    solution: (
      <>
        <p>All ways: each point chooses one of three groups, <M>{r`3^6 = 729`}</M>. Take away those that leave a group empty: <M>{r`729 - 3 \cdot 2^6 + 3 = 540`}</M>. The names of the groups don&rsquo;t matter, so divide by <M>{r`3! = 6`}</M>: 90.</p>
        <p>Results of k-means are cuts: choose 2 of the 5 gaps, <M>{r`\binom52 = 10`}</M>. Whether a certain cut is really stable depends on the numbers, but no other grouping ever is.</p>
        <p><strong>Check:</strong> that&rsquo;s why the best grouping on a line is easy to find: compare a few cuts. In the plane, there&rsquo;s no such order.</p>
      </>
    ),
  },
  {
    id: "km-c2", band: 3,
    statement: <>Three points form a triangle with the sides 3, 4 and 5. What&rsquo;s the sum of their squared distances from their centre? And how large is it for a square with the side 2, with all four corners in one group?</>,
    hints: [<span key="1">You could put the triangle into a coordinate system. Do you have to?</span>, <span key="2">Add up the squared distances of all pairs, and divide by the number of points.</span>],
    answer: r`\tfrac{50}3,\ \ 8`, verify: "50/3, 8",
    technique: "pairs in place of a centre",
    solution: (
      <>
        <MathBlock>{r`\frac{9 + 16 + 25}3 = \frac{50}3, \qquad \frac{4 \cdot 4 + 2 \cdot 8}4 = 8.`}</MathBlock>
        <p>The square has four sides with the square 4 and two diagonals with the square 8.</p>
        <p><strong>Check:</strong> each corner of the square is <M>{r`\sqrt2`}</M> away from the centre: <M>{r`4 \cdot 2 = 8`}</M>. So k-means makes groups whose points are near <em>each other</em>. The centre is only a shortcut.</p>
      </>
    ),
  },
  {
    id: "km-c3", band: 3, many: true,
    statement: <>A run of k-means with two centres has stopped. No point is equally far from both. Which are certain?</>,
    hints: [<span key="1">What did the last two steps check?</span>, <span key="2">If a point changes sides, both centres move. Did anybody take that into account?</span>],
    options: opts(<>Each centre is the mean of its group.</>, <>Every point is nearer to its own centre than to the other one.</>, <>If you move any single point to the other group and correct the means, the sum gets larger.</>, <>No grouping into two has a smaller sum.</>),
    verify: "A, B",
    technique: "stable for both steps, and for nothing more",
    solution: (
      <>
        <p>A and B are exactly what it means that nothing changes any more.</p>
        <p><strong>C</strong> and <strong>D</strong>: take 0 and 4 in one group and 7 in the other. The centres are 2 and 7. The point 4 is 2 away from its own centre and 3 from the other, so it stays, and the sum is 8. Move it all the same: 0 alone, and 4 with 7 around 5.5, with the sum 4.5.</p>
        <p><strong>Check:</strong> a point pulls its own centre towards itself, so its own centre always looks nearer than it deserves. With this correction, <M>{r`\tfrac{n_1}{n_1 - 1}d_1^2`}</M> against <M>{r`\tfrac{n_2}{n_2 + 1}d_2^2`}</M>, it&rsquo;s <M>{r`2 \cdot 4 = 8`}</M> against <M>{r`\tfrac12 \cdot 9 = 4.5`}</M>, and the point would move.</p>
      </>
    ),
  },
  {
    id: "km-c4", band: 3,
    statement: <>The points are the whole numbers from 1 to 12. What&rsquo;s the sum of the squared distances with a single group? And what&rsquo;s the smallest one with three groups?</>,
    hints: [<span key="1">For three groups, what do you expect from the symmetry?</span>, <span key="2">Four neighbours each. And for <M>n</M> neighbours, the sum is <M>{r`\tfrac{n(n^2 - 1)}{12}`}</M>.</span>],
    answer: r`143,\ \ 15`, verify: "143, 15",
    technique: "equal shares, and one formula for a row of numbers",
    solution: (
      <>
        <MathBlock>{r`\frac{12 \cdot 143}{12} = 143, \qquad 3 \cdot \frac{4 \cdot 15}{12} = 15.`}</MathBlock>
        <p>The sum grows like the cube of the size, so one large group costs more than two medium ones. That&rsquo;s why equal sizes are best here.</p>
        <p><strong>Check:</strong> 1, 2, 3, 4 has the mean 2.5 and <M>{r`2.25 + 0.25 + 0.25 + 2.25 = 5`}</M>. And sizes of 3, 4 and 5 would give <M>{r`2 + 5 + 10 = 17`}</M>.</p>
      </>
    ),
  },
];
