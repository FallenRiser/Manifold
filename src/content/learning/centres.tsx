import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<>One round of <strong>k-means</strong> has two steps. First every point goes to its <strong>nearest</strong> centre. Then every centre moves to the <strong>mean</strong> of its points. Do them one after the other.</>}
        steps={[
          { do: <>Who goes where? (2, 1) and (1, 3) are nearer to (0, 0). (5, 1) and (7, 3) are nearer to (6, 0).</> },
          { do: <>The first centre moves to the mean of its two points.</>, math: r`\left(\frac{2 + 1}{2}, \frac{1 + 3}{2}\right) = (1.5, 2)` },
          { do: <>The second centre moves to the mean of its two points.</>, math: r`\left(\frac{5 + 7}{2}, \frac{1 + 3}{2}\right) = (6, 2)` },
        ]}
        check={<>Both old centres lie at the same height, so only the first coordinate decides: everything left of 3 goes to the first centre. You didn’t need to calculate a single distance.</>}
      />
    ),
  },
  {
    id: "km-a2", band: 1,
    statement: <>A group consists of (1, 1), (3, 1) and (2, 4). Where&rsquo;s its centre, and what&rsquo;s its sum of squared distances?</>,
    answer: r`(2, 2),\ \ 8`, verify: "2, 2, 8",
    solution: (
      <Solve
        idea={<>The centre of a group is the <strong>mean</strong>, separately for each coordinate. The sum of squared distances says how spread out the group is: for each point, the squared differences in both coordinates.</>}
        steps={[
          { do: <>The centre is the mean, taken for each coordinate separately.</>, math: r`\left(\frac{1 + 3 + 2}{3}, \frac{1 + 1 + 4}{3}\right) = (2, 2)` },
          { do: <>For each point, take the centre away, square both differences and add.</>, why: <><RowTable cols="point differences squared" rows="(1,_1) -1,_-1 2 | (3,_1) 1,_-1 2 | (2,_4) 0,_2 4" /><MathBlock tight>{r`2 + 2 + 4 = 8`}</MathBlock></> },
        ]}
        check={<>Without the centre: the squared distances between the three points are 4, 10 and 10. Their sum, divided by the number of points, is <M>{r`24/3 = 8`}</M>. The same.</>}
      />
    ),
  },
  {
    id: "km-a3", band: 1, many: true,
    statement: <>Which are true about k-means?</>,
    options: opts(<>The sum of the squared distances never rises from one step to the next.</>, <>The result can depend on where the centres start.</>, <>It always ends with the best possible grouping.</>, <>It always comes to an end.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Look at the two steps. Sending a point to a nearer centre makes the sum smaller. Moving a centre to the mean makes it smaller too. So it only goes <strong>downhill</strong>, and stops where neither step helps. That needn’t be the deepest place.</>}
        choices={[
          <>The first step puts every point with its nearest centre, and that can’t make a distance larger. The second step moves each centre to the mean, and no other place has a smaller sum of squares. So neither step can raise the sum.</>,
          <>The method only ever walks downhill from where it starts. From another start it can end in another valley, with other groups.</>,
          <>In the second example on the page it stops at once with a sum of 36, though 4 is possible.</>,
          <>There are only finitely many groupings, and none comes back, because the sum has fallen in between.</>,
        ]}
        right="A, B, D"
        check={<>B is the reason why C fails. So run it several times from different starts, and keep the result with the smallest sum.</>}
      />
    ),
  },
  {
    id: "km-a4", band: 1,
    statement: <>You run k-means on 5,000 points with 10 centres. How many distances does it calculate in one round? And in 12 rounds?</>,
    answer: r`50{,}000,\ \ 600{,}000`, verify: "50000, 600000",
    solution: (
      <Solve
        idea={<>In each round every <strong>point</strong> is compared with every <strong>centre</strong>. So multiply. The points are never compared with each other.</>}
        steps={[
          { do: <>In one round, every point is compared with every centre.</>, math: r`5000 \cdot 10 = 50000` },
          { do: <>Every round costs the same.</>, math: r`12 \cdot 50000 = 600000` },
        ]}
        check={<>All pairs of points would be <M>{r`\frac{5000 \cdot 4999}{2} = 12497500`}</M>, about 12.5 million. That’s why k-means works for large tables, and methods that need all pairs don’t.</>}
      />
    ),
  },
  {
    id: "km-a5", band: 1, many: true,
    statement: <>Which are true about k-medoids, compared with k-means?</>,
    options: opts(<>Its centres are always points of the table.</>, <>It works if you only have a table of distances and no coordinates.</>, <>A point that&rsquo;s far out moves its centre more.</>, <>One round needs less work.</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>In <strong>k-medoids</strong> the centre must be one of the points: the one with the smallest sum of distances to the others. So you never calculate a mean, you only add up distances.</>}
        choices={[
          <>That’s the difference between the two methods. A mean can lie anywhere between the points. A medoid is always one of the points themselves, so you can look it up in the table.</>,
          <>A table of distances is all it needs. So it works for words or for DNA too.</>,
          <>The medoid of 1, 2, 3 and 90 is 2 or 3. The mean is 24. So it moves less, not more.</>,
          <>It tries out swaps of a centre with another point, and each needs a look at all points. More work.</>,
        ]}
        right="A, B"
        check={<>That’s the usual trade: more robust and more general, but slower.</>}
      />
    ),
  },
  {
    id: "km-b1", band: 2,
    statement: <>The points 0, 2, 5, 6 and 13 lie on a line. k-means starts with the centres 0 and 2 and runs until nothing changes. Where do the centres end up, the smaller one first? And what&rsquo;s the sum of the squared distances?</>,
    answer: r`1,\ 8,\ \ 40`, verify: "1, 8, 40",
    solution: (
      <Solve
        idea={<>On a line, the border between two centres is their <strong>midpoint</strong>. So each round is: find the border, make the two groups, take the means. Repeat until the groups stay the same.</>}
        steps={[
          { do: <>Round by round.</>, why: <><RowTable cols="centres border groups means" rows="0,_2 1 0_/_2,_5,_6,_13 0,_6.5 | 0,_6.5 3.25 0,_2_/_5,_6,_13 1,_8 | 1,_8 4.5 0,_2_/_5,_6,_13 1,_8" />Nothing has changed. Stop.</> },
          { do: <>The sum of the squared distances.</>, math: r`(1 + 1) + (9 + 4 + 25) = 40` },
        ]}
        check={<>Is that the best? On a line you can compare all cuts. The grouping 0, 2, 5, 6 against 13 has the mean 3.25 and the sum 22.75. That’s much better, and from this start k-means never finds it.</>}
      />
    ),
  },
  {
    id: "km-b2", band: 2,
    statement: <>Four points of a group add up to (8, 12), and the squares of all their coordinates add up to 70. What&rsquo;s the sum of their squared distances from their centre?</>,
    answer: r`18`, verify: "18",
    solution: (
      <Solve
        idea={<>You don’t need the points themselves. For any group, the sum of the squared distances from the mean is “sum of all squares, minus <M>{r`n`}</M> times the square of the mean”. It’s the same rule as for a variance, times <M>{r`n`}</M>.</>}
        steps={[
          { do: <>The centre is the sum of the points divided by their number.</>, math: r`\left(\frac84, \frac{12}{4}\right) = (2, 3)` },
          { do: <>The squared length of the centre: square both coordinates, and add.</>, math: r`2^2 + 3^2 = 13` },
          { do: <>The rule: sum of the squares minus the number of points times the squared length of the centre.</>, math: r`70 - 4 \cdot 13 = 18` },
        ]}
        check={<>So a machine can keep three running sums for each group (number, sum, sum of squares) and never store the points. For a million points that makes a big difference.</>}
      />
    ),
  },
  {
    id: "km-b3", band: 2, many: true,
    statement: <>What happens when you allow more groups? Which are true?</>,
    options: opts(<>The smallest possible sum of squared distances for <M>{r`K + 1`}</M> groups is never larger than that for <M>K</M>.</>, <>With as many groups as points, it&rsquo;s 0.</>, <>So the best number of groups is the one with the smallest sum.</>, <>Every run of k-means with 4 centres ends with a smaller sum than every run with 3.</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>More groups can only make the <strong>best</strong> sum smaller: take the best grouping and split off one point. But a single <strong>run</strong> of k-means may get stuck. Keep these two apart.</>}
        choices={[
          <>Take the best K groups and let one single point be a group of its own. Its distance becomes 0 and nothing else gets worse. So the best sum for K + 1 is never larger.</>,
          <>Every point can then be a group of its own, with its centre exactly on it. All distances are 0, so the sum is 0 too. That’s why a small sum alone doesn’t show a good number of groups.</>,
          <>By A and B that would always be one group for each point. That’s useless.</>,
          <>That’s about runs. An unlucky start with 4 centres can end worse than a lucky one with 3.</>,
        ]}
        right="A, B"
        check={<>How do you choose the number, then? Draw the sum against K and look for a <strong>bend</strong>: after it, more groups hardly help. And if the sum ever rises with K, one of the runs got stuck.</>}
      />
    ),
  },
  {
    id: "km-b4", band: 2,
    statement: <>Two centres stand at (0, 0) and (4, 2). The border between their regions is a line. Where does it cross the <M>x</M> axis, and where the <M>y</M> axis?</>,
    answer: r`2.5,\ \ 5`, verify: "2.5, 5",
    solution: (
      <Solve
        idea={<>On the border both centres are <strong>equally far</strong> away. So set the two squared distances equal. The squares of <M>{r`x`}</M> and <M>{r`y`}</M> cancel, and a line is left.</>}
        steps={[
          { do: <>On the border both centres are equally far away. Set the two squared distances equal.</>, math: r`x^2 + y^2 = (x - 4)^2 + (y - 2)^2` },
          { do: <>Multiply out, and cancel <M>{r`x^2`}</M> and <M>{r`y^2`}</M>.</>, math: r`0 = -8x + 16 - 4y + 4 \quad\Rightarrow\quad 8x + 4y = 20 \quad\Rightarrow\quad 2x + y = 5` },
          { do: <>Put in <M>{r`y = 0`}</M> and then <M>{r`x = 0`}</M>.</>, math: r`x = 2.5, \qquad y = 5` },
        ]}
        check={<>The midpoint of the centres, (2, 1), must lie on it: <M>{r`4 + 1 = 5`}</M>. All borders of k-means are straight like this. So a group shaped like a ring is out of its reach.</>}
      />
    ),
  },
  {
    id: "km-b5", band: 2,
    statement: <>You only know the distances between four objects. If all of them form one group, which object is the medoid (the one with the smallest sum of distances), and how large is that sum? With two medoids, how small can the sum of the distances to the nearer one get?
      <RowTable cols="object to_1 to_2 to_3 to_4" rows="1 0 3 7 4 | 2 3 0 5 2 | 3 7 5 0 6 | 4 4 2 6 0" accent={AQUA} /></>,
    answer: r`2,\ \ 10,\ \ 5`, verify: "2, 10, 5",
    solution: (
      <Solve
        idea={<>The <strong>medoid</strong> is the object with the smallest sum of distances to all others. So add up each row. With two medoids, try all six pairs: the other two objects each go to the nearer medoid.</>}
        steps={[
          { do: <>For each object, add up its distances to all the others. The smallest sum wins.</>, why: <><RowTable cols="object 1 2 3 4" rows="sum 14 10 18 12" /><MathBlock tight>{r`\text{object } 2, \qquad 10`}</MathBlock></> },
          { do: <>With two medoids, try every pair. Each other object goes to the nearer one.</>, why: <><RowTable cols="pair costs total" rows="1,_2 5_+_2 7 | 1,_3 3_+_4 7 | 1,_4 2_+_6 8 | 2,_3 3_+_2 5 | 2,_4 3_+_5 8 | 3,_4 4_+_2 6" /><MathBlock tight>{r`5`}</MathBlock></> },
        ]}
        check={<>The winners are 2 and 3. It helps to make the object that’s farthest away, 3, a medoid itself: then nobody has to travel to it.</>}
      />
    ),
  },
  {
    id: "km-b6", band: 2, many: true,
    statement: <>Which are true about the best grouping by k-means?</>,
    options: opts(<>If one feature is given in centimetres instead of metres, the groups can change.</>, <>It can separate a ring from a cloud of points in its middle.</>, <>If you turn the whole picture by 30 degrees, the groups can change.</>, <>If all coordinates are doubled, the groups stay, and the smallest sum becomes four times as large.</>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>k-means only knows distances to the centres. So ask: does a change alter the <strong>comparison</strong> of distances? And which shapes can regions with straight borders have?</>}
        choices={[
          <>Differences in this feature now count 100 times as much.</>,
          <>The regions have straight borders without dents. The one that holds the whole ring also holds its middle.</>,
          <>Turning the picture changes no distance between any two points. The method only knows distances, so every comparison comes out as before.</>,
          <>All distances double, so all squares grow by 4. The order of all groupings stays.</>,
        ]}
        right="A, D"
        check={<>A and D together: the <strong>same</strong> factor for all features is harmless, different factors aren’t. That’s why you scale features before clustering.</>}
      />
    ),
  },
  {
    id: "km-b7", band: 2,
    statement: <>A group of 4 numbers has the mean 5. A fifth number, 10, joins the group. What&rsquo;s the new mean? And by how much does the group&rsquo;s sum of squared distances grow?</>,
    answer: r`6,\ \ 20`, verify: "6, 20",
    solution: (
      <Solve
        idea={<>The new number pulls the mean towards itself, by a fifth of the distance, since it’s one of five. For the sum there’s a formula: joining a group of <M>{r`n`}</M> with one point adds <M>{r`\frac{n \cdot 1}{n + 1}`}</M> times the squared distance from the old mean.</>}
        steps={[
          { do: <>Go back to the sum of the four numbers, add the 10, and divide by 5.</>, math: r`\frac{4 \cdot 5 + 10}{5} = 6` },
          { do: <>A point that joins raises the sum by this much. 10 is 5 away from the old mean.</>, math: r`\frac{4 \cdot 1}{4 + 1} \cdot (10 - 5)^2 = \frac45 \cdot 25 = 20` },
        ]}
        check={<>Try the group 5, 5, 5, 5: the sum is 0. Afterwards the mean is 6, and the sum <M>{r`4 \cdot 1 + 16 = 20`}</M>. It’s less than <M>{r`5^2 = 25`}</M>, because the centre comes to meet the new number.</>}
      />
    ),
  },
  {
    id: "km-b8", band: 2,
    statement: <>k-means++ chooses the first centre at random, and each further one with a chance proportional to the <em>squared</em> distance from the nearest centre so far. The points are 0, 1, 2 and 6, and the first centre is 0. What&rsquo;s the probability that 6 becomes the second one? And that a point is chosen that lies next to 0, at 1?</>,
    answer: r`\tfrac{36}{41},\ \ \tfrac1{41}`, verify: "36/41, 1/41",
    solution: (
      <Solve
        idea={<><strong>k-means++</strong> spreads the first centres out. Each further one is drawn with a chance proportional to the <strong>squared</strong> distance from the nearest centre so far. So work out the squares, add them, and divide.</>}
        steps={[
          { do: <>Square each distance from the first centre, and add up.</>, why: <><RowTable cols="point 0 1 2 6" rows="squared 0 1 4 36" /><MathBlock tight>{r`0 + 1 + 4 + 36 = 41`}</MathBlock></> },
          { do: <>The chances of 6 and of 1.</>, math: r`\frac{36}{41}, \qquad \frac{1}{41}` },
        ]}
        check={<>With a plain random choice both would have <M>{r`\frac13`}</M>. Why not simply take the farthest point? Because that would pick every outlier. The chance leaves some room.</>}
      />
    ),
  },
  {
    id: "km-c1", band: 3,
    statement: <>Six different points lie on a line. In how many ways can they be divided into three groups, none of them empty? And how many of these can be the final result of a run of k-means with three centres?</>,
    hints: [<span key="1">Every region of k-means on a line is an interval. What does that say about the groups?</span>, <span key="2">No group can have a point of another group in its middle. So you only choose where to cut.</span>],
    answer: r`90,\ \ 10`, verify: "90, 10",
    technique: "on a line, groups are neighbours",
    solution: (
      <Solve
        idea={<>First count <strong>all</strong> ways: each point chooses one of three groups, take away those with an empty group, and forget the names of the groups. Then ask what k-means can produce on a line: only groups that are <strong>neighbours</strong>, so cuts in the gaps.</>}
        steps={[
          { do: <>All ways with named groups, without empty ones.</>, math: r`3^6 - 3 \cdot 2^6 + 3 = 729 - 192 + 3 = 540` },
          { do: <>The groups have no names. So each division was counted <M>{r`3! = 6`}</M> times.</>, math: r`\frac{540}{3!} = 90` },
          { do: <>Cuts: choose 2 of the 5 gaps.</>, math: r`\binom52 = 10` },
        ]}
        check={<>Whether a certain cut is really stable depends on the numbers. But no other grouping ever is. So on a line the best grouping is easy to find: compare a few cuts. In the plane there’s no such order.</>}
      />
    ),
  },
  {
    id: "km-c2", band: 3,
    statement: <>Three points form a triangle with the sides 3, 4 and 5. What&rsquo;s the sum of their squared distances from their centre? And how large is it for a square with the side 2, with all four corners in one group?</>,
    hints: [<span key="1">You could put the triangle into a coordinate system. Do you have to?</span>, <span key="2">Add up the squared distances of all pairs, and divide by the number of points.</span>],
    answer: r`\tfrac{50}3,\ \ 8`, verify: "50/3, 8",
    technique: "pairs in place of a centre",
    solution: (
      <Solve
        idea={<>There’s a rule without any centre: the sum of squared distances from the mean is the sum of the squared distances of <strong>all pairs</strong>, divided by the number of points. Here the sides are the pairs.</>}
        steps={[
          { do: <>The triangle has three pairs.</>, math: r`\frac{3^2 + 4^2 + 5^2}{3} = \frac{50}{3}` },
          { do: <>The square has four sides and two diagonals. A diagonal has the square <M>{r`2^2 + 2^2 = 8`}</M>.</>, math: r`\frac{4 \cdot 4 + 2 \cdot 8}{4} = \frac{32}{4} = 8` },
        ]}
        check={<>Directly for the square: each corner is <M>{r`\sqrt2`}</M> from the centre, so <M>{r`4 \cdot 2 = 8`}</M>. So k-means makes groups whose points are near <strong>each other</strong>. The centre is only a shortcut.</>}
      />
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
      <Solve
        idea={<>“It has stopped” means: the two steps change nothing. So every centre is a mean, and every point is with its nearest centre. That’s less than “best”. For the others look for a small example.</>}
        choices={[
          <>The second step moves each centre to the mean of its group. If a centre weren’t there yet, it would still move, and the run wouldn’t have stopped.</>,
          <>The first step gives each point to its nearest centre. If a point were nearer to the other one, it would change its group, and the run wouldn’t have stopped.</>,
          <>Take 0 and 4 in one group and 7 in the other, with the centres 2 and 7. The sum is 8. Move the 4: 0 alone, and 4 with 7 around 5.5. The sum is 4.5.</>,
          <>The example in C shows it. The run has stopped with a sum of 8, and another grouping has 4.5. So a stop isn’t proof of the best grouping.</>,
        ]}
        right="A, B"
        check={<>Why does the 4 stay? It’s 2 away from its own centre and 3 from the other. But a point pulls its own centre towards itself, so that one always looks nearer than it deserves.</>}
      />
    ),
  },
  {
    id: "km-c4", band: 3,
    statement: <>The points are the whole numbers from 1 to 12. What&rsquo;s the sum of the squared distances with a single group? And what&rsquo;s the smallest one with three groups?</>,
    hints: [<span key="1">For three groups, what do you expect from the symmetry?</span>, <span key="2">Four neighbours each. And for <M>n</M> neighbours, the sum is <M>{r`\tfrac{n(n^2 - 1)}{12}`}</M>.</span>],
    answer: r`143,\ \ 15`, verify: "143, 15",
    technique: "equal shares, and one formula for a row of numbers",
    solution: (
      <Solve
        idea={<>For <M>{r`n`}</M> neighbouring whole numbers the sum of squared distances from the mean is <M>{r`\frac{n(n^2 - 1)}{12}`}</M>. It grows like the <strong>cube</strong> of the size. So one large group costs more than two medium ones, and equal sizes are best.</>}
        steps={[
          { do: <>For <M>{r`m`}</M> whole numbers in a row, the sum of squares is <M>{r`\frac{m(m^2 - 1)}{12}`}</M>. Here <M>{r`m = 12`}</M>.</>, math: r`\frac{12 \cdot 143}{12} = 143` },
          { do: <>The best three groups are 1 to 4, 5 to 8 and 9 to 12. Each has <M>{r`m = 4`}</M>.</>, math: r`3 \cdot \frac{4 \cdot 15}{12} = 3 \cdot 5 = 15` },
        ]}
        check={<>Test the formula with 1, 2, 3, 4: the mean is 2.5, and <M>{r`2.25 + 0.25 + 0.25 + 2.25 = 5`}</M>. And unequal sizes, 3, 4 and 5, would give <M>{r`2 + 5 + 10 = 17`}</M>.</>}
      />
    ),
  },
];
