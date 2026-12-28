import { Solve } from "@/components/Solve";
import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import { Alg, Fds, RowTable, Tables } from "@/components/dbDraw";
import { GraphDraw } from "@/components/drawings";
import { Fo } from "@/components/logicDraw";
import { Ind, NetDraw, NetTables } from "@/components/netDraw";
import type { PaperQuestion } from "@/lib/paper";
import { P } from "./pages";

// Timed paper two. The place in the list decides the marks (lib/paper.ts): 1 to 5 and 11 to 35 carry one, the rest two.
// Inside each stretch: one right choice, then several, then numbers. Recomputed in scripts/alg_cases/paper2.py.
const r = String.raw;
const LIME = "var(--c-fundamentals)";

export const PAPER_TWO: PaperQuestion[] = [
  // ---- aptitude: 5 with one mark, 5 with two
  {
    id: "p2-1", part: "aptitude",
    statement: <>Which pair belongs together in the same way as <em>drought : rain</em>?</>,
    options: opts("flood : water", "desert : sand", "famine : food", "harvest : grain"),
    verify: "C",
    solution: (
      <Solve
        idea={<>For such pairs, say the relation as <strong>one sentence</strong> and then put each choice into the same sentence. Here: “A drought is a time with too little rain.”</>}
        choices={[
          <>“A flood is a time with too little water” is wrong. It’s a time with too <strong>much</strong> water, so just the opposite.</>,
          <>“A desert is a time with too little sand” is wrong as well. A desert has plenty of sand. What it lacks is water.</>,
          <>A famine is a time with too little food. That’s the same sentence.</>,
          <>“A harvest is a time with too little grain” doesn’t fit either. A harvest brings grain in.</>,
        ]}
        right="C"
        check={<>“Too little ___ causes a ___” works for rain and drought, and for food and famine. In the other three there’s plenty of the second thing.</>}
      />
    ),
  },
  {
    id: "p2-2", part: "aptitude",
    statement: <>A train is 240 m long and passes a signal post in 12 seconds. How long does it need to pass a platform of 360 m, at the same speed?</>,
    options: opts("18 seconds", "24 seconds", "30 seconds", "36 seconds"),
    verify: "C",
    solution: (
      <Solve
        idea={<>What does “passing” mean? From the moment the front arrives until the <strong>end</strong> of the train has left. For a post that’s one train length. For a platform it’s the platform <strong>and</strong> the train.</>}
        steps={[
          { do: <>To pass the post, the train has to move its own length.</>, math: r`\frac{240}{12} = 20 \text{ metres each second}` },
          { do: <>To pass the platform, it has to move the platform’s length and its own.</>, math: r`360 + 240 = 600` },
          { do: <>Divide the way by the speed.</>, math: r`\frac{600}{20} = 30 \text{ seconds}` },
        ]}
        check={<>After <M>{r`360/20 = 18`}</M> seconds only the front has reached the end of the platform. That’s one of the wrong choices.</>}
      />
    ),
  },
  {
    id: "p2-3", part: "aptitude",
    statement: <>Which number comes next? 3, 7, 16, 35, 74, …</>,
    options: opts("148", "150", "153", "155"),
    verify: "C",
    solution: (
      <Solve
        idea={<>Look at how each number comes from the one before. If the numbers roughly <strong>double</strong>, try “twice, plus something”, and watch how the something changes.</>}
        steps={[
          { do: <>Each number is about twice the one before. Test what has to be added.</>, math: r`2 \cdot 3 + 1 = 7, \quad 2 \cdot 7 + 2 = 16, \quad 2 \cdot 16 + 3 = 35, \quad 2 \cdot 35 + 4 = 74` },
          { do: <>The number that’s added grows by 1 each time. So next it’s 5.</>, math: r`2 \cdot 74 + 5 = 153` },
        ]}
        check={<>The gaps tell the same story: 4, 9, 19, 39, each twice the last plus 1. The next gap is 79, and <M>{r`74 + 79 = 153`}</M>. Two rules, one answer.</>}
      />
    ),
  },
  {
    id: "p2-4", part: "aptitude",
    statement: <>Two people stand for election. The loser gets 44% of the valid votes and is 360 votes behind. How many valid votes were there?</>,
    options: opts("818", "1,500", "2,800", "3,000"),
    verify: "D",
    solution: (
      <Solve
        idea={<>The lead is the <strong>difference</strong> of the two shares. So find out which percentage of all votes the 360 are, and scale up to 100%.</>}
        steps={[
          { do: <>The winner has <M>{r`100 - 44 = 56`}</M> percent. The lead.</>, math: r`56 - 44 = 12 \text{ percent}` },
          { do: <>So 12% of the votes are these 360. Divide.</>, math: r`\frac{360}{0.12} = 3000` },
        ]}
        check={<>56% of 3,000 is 1,680, and 44% is 1,320. The difference is 360. If you divide by 0.44, you get 818, but 360 isn’t what the loser <strong>got</strong>.</>}
      />
    ),
  },
  {
    id: "p2-5", part: "aptitude",
    statement: <>On a die, opposite faces add up to 7. It lies in front of you with the 1 on top, the 2 facing you and the 3 on the right. You tip it over its right edge, and then once away from you. What&rsquo;s on top now?</>,
    options: opts("2", "3", "4", "5"),
    verify: "A",
    solution: (
      <Solve
        idea={<>Follow the die move by move, and ask each time: which face comes <strong>up</strong>? Tipping to the right brings the left face up. Tipping away from you brings the face in front up.</>}
        steps={[
          { do: <>At first: 1 on top, 2 in front, 3 on the right. So 4 is on the left, 5 at the back, 6 below.</> },
          { do: <>Tip to the right: the left face comes up, the 4. The front doesn’t change: still 2.</> },
          { do: <>Tip away from you: the front comes up.</>, math: r`2` },
        ]}
        check={<>The first move never touches the front or the back. So whichever face looks at you decides the answer. The 4 is only the stop on the way.</>}
      />
    ),
  },
  {
    id: "p2-6", part: "aptitude",
    statement: <>In March, a bus company cut all its fares by half. In April it carried 30% more passengers than in February. The manager said: &ldquo;The cheap fares brought us new passengers, and we&rsquo;ll earn more.&rdquo; What follows from the numbers?</>,
    options: opts("In April, the company took less money from fares than in February.", "The cheap fares brought the new passengers.", "People travelled more often in April than in February.", "The company made a loss in April."),
    verify: "A",
    solution: (
      <Solve
        idea={<>Keep apart what the <strong>numbers</strong> say and what somebody <strong>claims</strong>. From the numbers you may only conclude what’s true in every case that fits them. Causes and costs aren’t in them.</>}
        steps={[
          { do: <>Income is passengers times fare.</>, math: r`1.3 \cdot 0.5 = 0.65` },
        ]}
        choices={[
          <>With 1.3 times the passengers at half the fare, the income is <M>{r`1.3 \cdot 0.5 = 0.65`}</M> of what it was in February. That’s less, and it follows from the numbers alone.</>,
          <>Something else may have brought them, such as better weather.</>,
          <>Perhaps there were more people, and each travelled as often as before.</>,
          <>A loss means that the costs were higher than the income. We know that the income fell, but nothing about the costs. So it doesn’t follow.</>,
        ]}
        right="A"
        check={<>To earn as much as before, the company would need twice as many passengers, not 30% more. So the manager’s second claim is even false.</>}
      />
    ),
  },
  {
    id: "p2-7", part: "aptitude",
    statement: <>A vessel holds 40 litres of milk. 8 litres are taken out and replaced by water. After stirring, the same is done once more. How much milk is left?</>,
    options: opts("24 litres", "25.6 litres", "27.2 litres", "32 litres"),
    verify: "B",
    solution: (
      <Solve
        idea={<>Each time, a <strong>fifth of the mixture</strong> goes, and with it a fifth of the milk that’s in it. So four fifths of the milk stay, each time.</>}
        steps={[
          { do: <>One scoop takes the share <M>{r`\frac{8}{40} = \frac15`}</M>.</> },
          { do: <>That happens twice. So multiply by 0.8 two times.</>, math: r`40 \cdot 0.8 \cdot 0.8 = 25.6` },
        ]}
        check={<>Step by step: after the first scoop there are 32 litres of milk in 40. The second scoop holds <M>{r`0.8 \cdot 8 = 6.4`}</M> litres of milk, and <M>{r`32 - 6.4 = 25.6`}</M>. With 24, the second scoop would have been pure milk.</>}
      />
    ),
  },
  {
    id: "p2-8", part: "aptitude",
    statement: <>P, Q, R and S each give a talk, one a day from Monday to Thursday. R speaks neither on Monday nor on Thursday. P speaks before R. S speaks on the day right after Q. Who speaks on Wednesday?</>,
    options: opts("P", "Q", "R", "S"),
    verify: "B",
    solution: (
      <Solve
        idea={<>Begin with the clue that says <strong>most</strong>: S directly after Q. That pair has only three possible places. Try each, and see whether the rest fits.</>}
        steps={[
          { do: <>Q S on Monday and Tuesday: P and R get Wednesday and Thursday. P before R means R on Thursday. Not allowed.</> },
          { do: <>Q S on Tuesday and Wednesday: R gets Monday or Thursday. Not allowed.</> },
          { do: <>Q S on Wednesday and Thursday: P and R get Monday and Tuesday, P first. Everything fits.</>, math: r`P, \ R, \ Q, \ S \quad\Rightarrow\quad \text{Wednesday: } Q` },
        ]}
        check={<>R on Tuesday, neither Monday nor Thursday. P before R. S right after Q. All three fit, and there’s no other order.</>}
      />
    ),
  },
  {
    id: "p2-9", part: "aptitude",
    statement: (
      <>
        A family earned ₹40,000 a month last year, and earns ₹50,000 now. The table shows what share of it goes where, in percent. Which amount grew by the smallest percentage?
        <RowTable name="Shares" cols="item before now" rows="rent 30 28 | food 25 22 | travel 15 18 | savings 30 32" accent={LIME} />
      </>
    ),
    options: opts("rent", "food", "travel", "savings"),
    verify: "B",
    solution: (
      <Solve
        idea={<>The shares are percentages of <strong>different</strong> incomes. So either turn them into rupees, or think shorter: the income grew by the same factor for all, so only the ratio of the shares matters.</>}
        steps={[
          { do: <>Turn the percentages into rupees, for both years, and see how much each item grew.</>, why: <><RowTable cols="item before now growth" rows="rent 12000 14000 16.7% | food 10000 11000 10% | travel 6000 9000 50% | savings 12000 16000 33.3%" /><MathBlock tight>{r`\text{food}`}</MathBlock></> },
        ]}
        check={<>The short way: the smallest ratio of now to before is <M>{r`\frac{22}{25} = 0.88`}</M>, for food. And <M>{r`0.88 \cdot 1.25 = 1.1`}</M>, so 10% more. Although its share fell, more money is spent on food than before.</>}
      />
    ),
  },
  {
    id: "p2-10", part: "aptitude",
    statement: <>Two circles have the same centre. A chord of the larger one is 12 cm long and just touches the smaller one. How large is the area between the two circles?</>,
    options: opts(<><M>{r`36\pi`}</M> cm²</>, <><M>{r`72\pi`}</M> cm²</>, <><M>{r`144\pi`}</M> cm²</>, "It depends on the two circles."),
    verify: "A",
    solution: (
      <Solve
        idea={<>You know neither radius, but you don’t need them. Draw the small radius to the point where the chord touches, and the large one to the end of the chord. That makes a <strong>right angle</strong> with half the chord.</>}
        steps={[
          { do: <>Half of the chord, the small radius and the large radius form a right-angled triangle.</>, math: r`R^2 - r^2 = 6^2 = 36` },
          { do: <>The area between the circles.</>, math: r`\pi R^2 - \pi r^2 = \pi (R^2 - r^2) = 36\pi` },
        ]}
        check={<>Let the small circle shrink to a point: then the chord is a diameter, and the area is a full circle with the radius 6: <M>{r`36\pi`}</M>. The same answer, so it really doesn’t depend on the two circles.</>}
      />
    ),
  },

  // ---- one mark: one right choice
  {
    id: "p2-11", part: "probability", from: P.poisson,
    statement: <>A machine leaves 2 flaws in every 10 metres of cloth on average, scattered at random. How likely is exactly one flaw in a piece of 15 metres?</>,
    options: opts(<M>{r`e^{-3}`}</M>, <M>{r`2e^{-2}`}</M>, <M>{r`3e^{-3}`}</M>, <M>{r`\tfrac32\,e^{-3/2}`}</M>),
    verify: "C",
    solution: (
      <Solve
        idea={<>Flaws scattered at random are counted by the <strong>Poisson</strong> distribution. First bring the mean to the right length: it grows in proportion to it. Then put 1 into the formula.</>}
        steps={[
          { do: <>15 metres are one and a half times 10 metres. So the mean grows the same way.</>, math: r`2 \cdot \frac{15}{10} = 3` },
          { do: <>Put <M>{r`k = 1`}</M> into the Poisson formula.</>, math: r`\frac{3^1 e^{-3}}{1!} = 3e^{-3} \approx 0.15` },
        ]}
        check={<>The wrong choices show the usual slips: <M>{r`2e^{-2}`}</M> is the answer for 10 metres, and <M>{r`e^{-3}`}</M> is the chance of <strong>no</strong> flaw. So always scale the mean first.</>}
      />
    ),
  },
  {
    id: "p2-12", part: "code", from: [P.lists, P.loops],
    statement: <>What does this print?</>,
    code: `d = {}
for c in "mississippi":
    d[c] = d.get(c, 0) + 1
print(sorted(d, key=lambda k: (-d[k], k)))`,
    options: opts(<code>{"['i', 'm', 'p', 's']"}</code>, <code>{"['i', 's', 'p', 'm']"}</code>, <code>{"['s', 'i', 'p', 'm']"}</code>, <code>{"['m', 'p', 'i', 's']"}</code>),
    verify: "B",
    solution: (
      <Solve
        idea={<>The loop counts the letters. Then <code>sorted</code> sorts the <strong>keys</strong>, by a pair: minus the count (so large counts come first), and then the letter itself, which decides between equal counts.</>}
        steps={[
          { do: <>The counts, and the pairs.</>, why: <><RowTable cols="letter m i s p" rows="count 1 4 4 2 | pair (-1,m) (-4,i) (-4,s) (-2,p)" /></> },
          { do: <>In rising order of the pairs.</>, math: r`i, \ s, \ p, \ m` },
        ]}
        check={<>i and s both have 4, and i comes before s in the alphabet. Sorting a dictionary gives its keys, not its counts. And a pair is compared part by part.</>}
      />
    ),
  },
  {
    id: "p2-13", part: "algebra", from: P.matrix,
    statement: <><M>A</M> and <M>B</M> are symmetric matrices of the same size. Which of these is always symmetric?</>,
    options: opts(<M>{r`AB`}</M>, <M>{r`AB - BA`}</M>, <M>{r`AB + BA`}</M>, <M>{r`A^2 B`}</M>),
    verify: "C",
    solution: (
      <Solve
        idea={<>Transposing turns a product round: <M>{r`(AB)^\top = B^\top A^\top`}</M>. For symmetric A and B that’s BA. So transpose each choice, and see whether the same matrix comes out.</>}
        choices={[
          <>Transposing gives <M>{r`(AB)^\top = BA`}</M>. That’s usually another matrix than <M>{r`AB`}</M>, so it isn’t always symmetric.</>,
          <>Transposing gives <M>{r`BA - AB`}</M>, and that’s the negative of what you started with. So it’s symmetric only if it’s 0.</>,
          <>Transposing turns each product round: <M>{r`AB + BA`}</M> becomes <M>{r`BA + AB`}</M>. In a sum the order doesn’t matter, so it’s the same matrix. So it’s always symmetric.</>,
          <>Transposing gives <M>{r`BA^2`}</M>, with the factors the other way round. That’s usually another matrix than <M>{r`A^2 B`}</M>.</>,
        ]}
        right="C"
        check={<>With numbers: <M>{r`A = \begin{pmatrix} 1 & 0 \\ 0 & 2 \end{pmatrix}`}</M> and <M>{r`B = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}`}</M> give <M>{r`AB = \begin{pmatrix} 0 & 1 \\ 2 & 0 \end{pmatrix}`}</M>, not symmetric. <M>{r`AB + BA`}</M> has 3 in both corners.</>}
      />
    ),
  },
  {
    id: "p2-14", part: "data", from: P.scale,
    statement: <>In a column with 1,000 values, a typing error makes the largest one a thousand times as large. Which way of scaling changes the results for the other 999 values the least?</>,
    options: opts("subtract the median, divide by the interquartile range", "subtract the mean, divide by the standard deviation", "min-max scaling to the range from 0 to 1", "divide by the largest value"),
    verify: "A",
    solution: (
      <Solve
        idea={<>Which measures depend on the <strong>size</strong> of the largest value, and which only on the <strong>order</strong>? The order doesn’t change here: the largest stays the largest.</>}
        choices={[
          <>Median and quartiles depend only on the order. Nothing changes.</>,
          <>The one huge value pulls the mean up and makes the standard deviation far larger. So all the other results change.</>,
          <>The largest value is one of the two ends. The others are squeezed towards 0.</>,
          <>You now divide by a number a thousand times as large. So all the other results become a thousand times smaller.</>,
        ]}
        right="A"
        check={<>A small example: 1, 2, 3, 4, 5 has the median 3. So does 1, 2, 3, 4, 5000. But its mean is 1,002.</>}
      />
    ),
  },
  {
    id: "p2-15", part: "learning", from: P.hier,
    statement: (
      <>
        One cluster holds A and B, another holds C and D. The table gives the distances between their points. How far apart are the clusters by single, complete and average linkage, in this order?
        <RowTable name="Distances" cols="from C D" rows="A 2 7 | B 4 5" accent={LIME} />
      </>
    ),
    options: opts("7, 2 and 4.5", "2, 5 and 4.5", "2, 7 and 4", "2, 7 and 4.5"),
    verify: "D",
    solution: (
      <Solve
        idea={<>Four distances lie between the two clusters. <strong>Single</strong> linkage takes the smallest, <strong>complete</strong> the largest, <strong>average</strong> the mean of all four.</>}
        steps={[
          { do: <>The four are 2, 7, 4 and 5.</>, math: r`\min = 2, \qquad \max = 7, \qquad \frac{2 + 7 + 4 + 5}{4} = 4.5` },
        ]}
        check={<>The average must lie between the other two. The distances <strong>inside</strong> a cluster, from A to B or from C to D, play no part, and the table doesn’t even give them.</>}
      />
    ),
  },
  {
    id: "p2-16", part: "probability", from: P.normal,
    statement: <>Heights are normally distributed with the mean 170 cm. About 16% of the people are taller than 178 cm. What&rsquo;s the standard deviation, roughly?</>,
    options: opts("4 cm", "5 cm", "8 cm", "16 cm"),
    verify: "C",
    solution: (
      <Solve
        idea={<>Remember the rule of the normal distribution: about 68% lie within <strong>one</strong> standard deviation. The other 32% are split between both sides, so 16% lie above.</>}
        steps={[
          { do: <>So 178 is one standard deviation above the mean.</>, math: r`178 - 170 = 8 \text{ cm}` },
        ]}
        check={<>With 4 cm, 178 would be two standard deviations up, and only about 2.5% would be taller. With 16 cm it would be half of one, and about 31% would be taller.</>}
      />
    ),
  },
  {
    id: "p2-17", part: "code", from: P.linked,
    statement: <>A singly linked list keeps a pointer to its first node and one to its last. Which operation still takes longer when the list gets longer?</>,
    options: opts("inserting a node at the front", "removing the first node", "adding a node at the end", "removing the last node"),
    verify: "D",
    solution: (
      <Solve
        idea={<>In a singly linked list the arrows only point <strong>forwards</strong>. With pointers to both ends you’re there at once. So ask what you need to know for each operation.</>}
        choices={[
          <>Make a new node, let it point at the old first node, and move the pointer to it. That’s the same small amount of work for every length.</>,
          <>You only move the first pointer to the second node. That’s the same small amount of work for every length.</>,
          <>Hang the new node behind the last one, and move the last pointer.</>,
          <>The node <strong>before</strong> the last becomes the new last one. Nothing points back to it, so you have to walk through the whole list.</>,
        ]}
        right="D"
        check={<>With a pointer back from every node (a doubly linked list) all four take a fixed amount of work. That’s what the extra pointers are for.</>}
      />
    ),
  },
  {
    id: "p2-18", part: "calculus", from: P.integ,
    statement: <>What&rsquo;s <M>{r`\displaystyle\int_{-1}^{1} \left(x^3 \cos x + x^2\right) dx`}</M>?</>,
    options: opts(<M>0</M>, <M>{r`\tfrac13`}</M>, <M>{r`\tfrac23`}</M>, <M>{r`\tfrac43`}</M>),
    verify: "C",
    solution: (
      <Solve
        idea={<>The interval is <strong>symmetric</strong> around 0. So look for odd parts before you calculate: their two halves cancel. <M>{r`x^3`}</M> is odd and <M>{r`\cos x`}</M> is even, so the product is odd.</>}
        steps={[
          { do: <>The first term is odd: left and right of 0 cancel.</>, math: r`\int_{-1}^{1} x^3 \cos x\,dx = 0` },
          { do: <>The second is even: twice the right half.</>, math: r`2 \int_0^1 x^2\,dx = 2 \cdot \frac13 = \frac23` },
        ]}
        check={<>The first term would have taken three rounds of integration by parts, to give 0 in the end. So with symmetric limits look first, then calculate.</>}
      />
    ),
  },
  {
    id: "p2-19", part: "code", from: P.growth,
    statement: <>An algorithm needs <M>{r`T(n) = 3\,T(n/2) + n`}</M> steps. How fast does that grow?</>,
    options: opts(<M>{r`\Theta(n \log n)`}</M>, <M>{r`\Theta(n^{\log_2 3})`}</M>, <M>{r`\Theta(n^2)`}</M>, <M>{r`\Theta(n^{\log_3 2})`}</M>),
    verify: "B",
    solution: (
      <Solve
        idea={<>Compare one level with the next: <strong>three times</strong> as many pieces, each <strong>half</strong> as large. So the work grows by the factor <M>{r`\frac32`}</M> on the way down. Then the last level decides, so count its pieces.</>}
        steps={[
          { do: <>There are <M>{r`\log_2 n`}</M> levels, each multiplying the pieces by 3.</>, math: r`3^{\log_2 n} = n^{\log_2 3} \approx n^{1.58}` },
        ]}
        check={<>With two halves it would be <M>{r`n \log n`}</M>, with four <M>{r`n^2`}</M>. Three must lie in between. And <M>{r`\log_3 2 \approx 0.63`}</M> would grow more slowly than n itself, though the first step alone costs n.</>}
      />
    ),
  },
  {
    id: "p2-20", part: "reasoning", from: P.abeta,
    statement: <>Alpha-beta pruning reaches a node where <em>max</em> moves, with <M>{r`\alpha = 5`}</M> and <M>{r`\beta = 8`}</M>. Its first child turns out to be worth 9. What happens?</>,
    options: opts("It skips the rest. The min player above already has something worth 8, and won’t come this way.", "It skips the rest. 9 is better than 5, so there can’t be a better move.", "It goes on, because a later child could be worth more than 9.", "It goes on, because only a node where min moves may skip children."),
    verify: "A",
    solution: (
      <Solve
        idea={<>At a node where max moves, the value can only rise. <M>{r`\beta = 8`}</M> says: somewhere above, min already has a way to hold max to 8. So as soon as this node is worth 8 or more, min won’t come here.</>}
        choices={[
          <>This node is worth at least 9 now. The min player above already has something worth 8 and prefers that. So the game never comes here, and the rest can be skipped.</>,
          <>A better move may well exist. It just doesn’t matter any more.</>,
          <>A later child could be worth more than 9, but that only makes the node better for max. Min stays away from it all the same. So there’s no need to look.</>,
          <>Both kinds of nodes can stop early. A max node stops when it reaches <M>{r`\beta`}</M>, and a min node when it reaches <M>{r`\alpha`}</M>.</>,
        ]}
        right="A"
        check={<>The right <strong>reason</strong> matters here, not only the right action. The skipped children aren’t bad, the whole node is out of reach.</>}
      />
    ),
  },
  {
    id: "p2-21", part: "data", from: P.sqlnest,
    statement: (
      <>
        This query is meant to find everybody who isn&rsquo;t anyone&rsquo;s boss. How many rows does it give?
        <RowTable name="Staff" cols="id* boss>" rows="1 NULL | 2 1 | 3 1 | 4 2" accent={LIME} />
      </>
    ),
    code: `SELECT id FROM Staff
WHERE id NOT IN (SELECT boss FROM Staff)`,
    options: opts("0", "2", "3", "4"),
    verify: "A",
    solution: (
      <Solve
        idea={<><code>NOT IN</code> asks whether the value differs from <strong>every</strong> value in the list. If the list contains a NULL, “differs from NULL” is unknown. Then the whole condition can never be true.</>}
        steps={[
          { do: <>The inner query gives NULL, 1, 1 and 2.</>, why: <><RowTable cols="id listed result" rows="1 yes false | 2 yes false | 3 no,_but_NULL unknown | 4 no,_but_NULL unknown" /><MathBlock tight>{r`0 \text{ rows}`}</MathBlock></> },
        ]}
        check={<>With <code>WHERE boss IS NOT NULL</code> in the inner query you’d get what was meant: 3 and 4. And <code>NOT EXISTS</code> doesn’t have this trap.</>}
      />
    ),
  },
  {
    id: "p2-22", part: "learning", from: P.folds,
    statement: <>You compare 4 values of a penalty with 3 different kernels, every pair, by 10-fold cross-validation. Then the best pair is trained once more on all rows. How many models are trained altogether?</>,
    options: opts("12", "13", "120", "121"),
    verify: "D",
    solution: (
      <Solve
        idea={<>Count from the inside: every <strong>pair</strong> of settings is trained once for each fold. And at the end one more training for the winner, on all rows.</>}
        steps={[
          { do: <>Every penalty meets every kernel.</>, math: r`4 \cdot 3 = 12` },
          { do: <>Each pair is trained once for every fold.</>, math: r`12 \cdot 10 = 120` },
          { do: <>At the end the best pair is trained once more.</>, math: r`120 + 1 = 121` },
        ]}
        check={<>The 120 models are all thrown away. They only existed to compare the settings. The choice 120 forgets the last training.</>}
      />
    ),
  },
  {
    id: "p2-23", part: "algebra", from: P.lu,
    statement: <>Elimination on a 3 by 3 matrix <M>A</M> needed one swap of two rows, and gave <M>{r`PA = LU`}</M>. <M>L</M> has ones on its diagonal, and <M>U</M> has 2, 3 and −1. What&rsquo;s <M>{r`\det A`}</M>?</>,
    options: opts(<M>{r`-6`}</M>, <M>{r`-4`}</M>, <M>4</M>, <M>6</M>),
    verify: "D",
    solution: (
      <Solve
        idea={<>Take determinants on both sides of <M>{r`PA = LU`}</M>. For triangular matrices multiply the diagonal. A permutation matrix has the determinant −1 for <strong>each swap</strong>.</>}
        steps={[
          { do: <>Both are triangular. So their determinants are the products of the diagonals.</>, math: r`\det L = 1, \qquad \det U = 2 \cdot 3 \cdot (-1) = -6` },
          { do: <>One swap of rows turns the sign round.</>, math: r`\det P = -1` },
          { do: <><M>{r`\det P \cdot \det A = \det L \cdot \det U`}</M>. So</>, math: r`-\det A = -6 \quad\Rightarrow\quad \det A = 6` },
        ]}
        check={<>Every swap turns the sign round. With two swaps it would be −6, and that’s one of the wrong choices.</>}
      />
    ),
  },
  // ---- one mark: several can be right
  {
    id: "p2-24", part: "probability", many: true, from: P.ci,
    statement: <>From 40 values, somebody works out a 95% <M>t</M>-interval for the mean: from 4.1 to 5.3. Which are true?</>,
    options: opts("The mean of the 40 values is 4.7.", "About 95% of the 40 values lie between 4.1 and 5.3.", "From the same values, a 99% interval would be wider.", "A two-sided test at the 5% level would reject a true mean of 5."),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>A t-interval is built around the <strong>sample mean</strong>, equally far to both sides. And it speaks about the true mean, not about single values. An interval and a two-sided test at the matching level always agree.</>}
        choices={[
          <>The interval goes the same distance to both sides of the mean. So the mean is in the middle: <M>{r`\frac{4.1 + 5.3}{2} = 4.7`}</M>.</>,
          <>That mixes up the values and their mean. Single values spread much more.</>,
          <>To catch the true mean in 99 of 100 cases instead of 95, the interval must reach further out. So it’s wider.</>,
          <>5 lies inside. So the test at the 5% level doesn’t reject it.</>,
        ]}
        right="A, C"
        check={<>For B: the interval is about 0.6 to each side. That’s two standard errors, so a standard deviation of about <M>{r`0.3 \cdot \sqrt{40} \approx 1.9`}</M>. Most of the 40 values lie outside.</>}
      />
    ),
  },
  {
    id: "p2-25", part: "code", many: true, from: P.graph,
    statement: <>An undirected graph has 5 nodes, no loops and no double edges. Which of these can be the degrees of its nodes?</>,
    options: opts("3, 3, 2, 2, 2", "3, 3, 3, 2, 2", "4, 4, 4, 1, 1", "4, 2, 2, 2, 2"),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>Two tests. The degrees must add up to an <strong>even</strong> number. And if a node is joined to <strong>all</strong> others, then everybody has at least this neighbour. If a list passes, draw it.</>}
        choices={[
          <>The sum is 12, and that’s even. You can really build it: a ring of five nodes, and one extra edge across it.</>,
          <>The degrees add up to 13. Every edge adds 1 at each of its two ends, so the sum must be even. 13 is odd, so there’s no such graph.</>,
          <>The sum is 14, but three nodes are joined to all others. So every node has at least three neighbours, and there can’t be a 1.</>,
          <>The sum is 12, and that’s even. You can really build it: two triangles that share one node. That node has the degree 4.</>,
        ]}
        right="A, D"
        check={<>C shows that an even sum isn’t enough. So always finish with a drawing, or with a reason why there’s none.</>}
      />
    ),
  },
  {
    id: "p2-26", part: "data", many: true, from: P.cubes,
    statement: <>A table holds the total sales for every month and city. Cities belong to countries, and months to years. Which totals can you work out from this table alone?</>,
    options: opts("for every year and city", "for every month and country", "for every day and city", "for every month, over all cities"),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Totals can be <strong>added up</strong> further, never taken apart. So a question can be answered if it’s at most as fine as the table, in every dimension.</>}
        choices={[
          <>Take one city and add up its twelve months. Every number you need is in the table.</>,
          <>Take one month and add up the cities of the country. Again every number you need is there.</>,
          <>A monthly total doesn’t say how it was spread over the days.</>,
          <>Take one month and add up all the cities. Every number you need is in the table.</>,
        ]}
        right="A, B, D"
        check={<>That works because sums can be added. If the table held medians instead of totals, not even A would work.</>}
      />
    ),
  },
  {
    id: "p2-27", part: "algebra", many: true, from: P.quad,
    statement: <>For which of these values of <M>k</M> is <M>{r`x^2 + 4xy + ky^2`}</M> positive for every <M>{r`(x, y) \ne (0, 0)`}</M>?</>,
    options: opts("3", "4", "5", "8"),
    verify: "C, D",
    solution: (
      <Solve
        idea={<>Complete the <strong>square</strong>, so that you can see when the expression is positive: a square is never negative, and then only the rest matters.</>}
        steps={[
          { do: <>Take half of the <M>{r`4y`}</M> into a square with <M>{r`x`}</M>, and see what’s left over.</>, math: r`x^2 + 4xy + ky^2 = (x + 2y)^2 + (k - 4)y^2` },
          { do: <>It’s positive everywhere except at (0, 0) if</>, math: r`k - 4 > 0 \quad\Rightarrow\quad k > 4` },
        ]}
        choices={[
          <>Try the point (2, −1) with <M>{r`k = 3`}</M>: <M>{r`4 - 8 + 3 = -1`}</M>. That’s negative, so 3 is too small.</>,
          <>Try the point (2, −1) with <M>{r`k = 4`}</M>: <M>{r`4 - 8 + 4 = 0`}</M>. It has to be positive there, and 0 isn’t.</>,
          <>5 is above 4, so <M>{r`(x + 2y)^2 + y^2`}</M> is left. Both parts are never negative, and they’re both 0 only at (0, 0).</>,
          <>8 is above 4 too. Now it’s <M>{r`(x + 2y)^2 + 4y^2`}</M>, and that’s positive everywhere except at (0, 0).</>,
        ]}
        right="C, D"
        check={<>With the matrix <M>{r`\begin{pmatrix} 1 & 2 \\ 2 & k \end{pmatrix}`}</M>: the first entry is positive, and the determinant <M>{r`k - 4`}</M> must be positive too. The same condition.</>}
      />
    ),
  },
  {
    id: "p2-28", part: "reasoning", many: true, from: P.pred,
    statement: <>Which formulas say &ldquo;Only members may vote&rdquo;?</>,
    options: opts(<Fo>{"all x (Vote(x) -> Member(x))"}</Fo>, <Fo>{"all x (Member(x) -> Vote(x))"}</Fo>, <Fo>{"~some x (Vote(x) & ~Member(x))"}</Fo>, <Fo>{"all x (Vote(x) & Member(x))"}</Fo>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>“Only members may vote” means: <strong>whoever may vote is a member</strong>. The word after “only” stands on the right of the arrow. Nothing is promised to members.</>}
        choices={[
          <>“Only members may vote” promises something about everybody who votes: they’re members. So voting stands on the left of the arrow, and being a member on the right.</>,
          <>In words: whoever is a member votes. That says something about all members. It doesn’t stop anybody else from voting.</>,
          <>There’s nobody who may vote and isn’t a member. The same as A.</>,
          <>In words: everybody is a member and votes. That’s far more than the sentence says.</>,
        ]}
        right="A, C"
        check={<>Which single case breaks the rule? Somebody who votes without being a member. A and C are false exactly then. B breaks when a member may not vote.</>}
      />
    ),
  },
  {
    id: "p2-29", part: "calculus", many: true, from: P.limit,
    statement: <>Which of these have a finite limit for <M>{r`x \to 0`}</M>?</>,
    options: opts(<M>{r`\dfrac{1 - \cos x}{x}`}</M>, <M>{r`e^{1/x}`}</M>, <M>{r`\dfrac1x - \dfrac1{\sin x}`}</M>, <M>{r`\dfrac{|1 + x| - 1}{|x|}`}</M>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>A limit exists only if it’s the same from <strong>both sides</strong>. Near 0 replace the functions by the beginning of their series. And “infinity minus infinity” means nothing until you’ve combined the terms.</>}
        choices={[
          <>The top is about <M>{r`\frac{x^2}{2}`}</M>, so the quotient is about <M>{r`\frac x2`}</M>. It goes to 0.</>,
          <>From the right it grows without end, from the left it goes to 0.</>,
          <>Over one denominator: <M>{r`\frac{\sin x - x}{x \sin x} \approx \frac{-x^3/6}{x^2} = -\frac x6`}</M>. It goes to 0.</>,
          <>Near 0 it’s <M>{r`\frac{x}{|x|}`}</M>: 1 on the right and −1 on the left.</>,
        ]}
        right="A, C"
        check={<>In C both terms explode, but at the same speed, so their difference stays small. In D each side has a limit, but not the same one.</>}
      />
    ),
  },
  // ---- one mark: a number
  {
    id: "p2-30", part: "probability", from: P.expect,
    statement: <>Eight people, among them Ann and Ben, line up in a random order. How many people stand between Ann and Ben, on average?</>,
    answer: r`2`, verify: "2",
    solution: (
      <Solve
        idea={<>Don’t go through the line-ups. Ask <strong>each</strong> of the other six: “do you stand between the two?” and add up the chances. Means add up, even if the answers depend on each other.</>}
        steps={[
          { do: <>Of three people each is in the middle equally often.</>, math: r`\frac13` },
          { do: <>Each of the other six stands between them with the chance <M>{r`\frac13`}</M>. Add up.</>, math: r`6 \cdot \frac13 = 2` },
        ]}
        check={<>With only three people altogether it gives <M>{r`\frac13`}</M>. That’s right: in 2 of the 6 orders the third person stands in the middle.</>}
      />
    ),
  },
  {
    id: "p2-31", part: "probability", from: P.clt,
    statement: <>48 independent numbers are drawn evenly from the interval between 0 and 1. How likely is it, approximately, that their sum is above 26? The normal CDF has <M>{r`\Phi(1) = 0.8413`}</M> and <M>{r`\Phi(2) = 0.9772`}</M>. Give two decimals.</>,
    answer: r`0.16`, verify: "0.16",
    solution: (
      <Solve
        idea={<>A sum of many independent numbers is nearly <strong>normal</strong>. Its mean is the sum of the means, its variance the sum of the variances. An even spread from 0 to 1 has the mean <M>{r`\frac12`}</M> and the variance <M>{r`\frac{1}{12}`}</M>.</>}
        steps={[
          { do: <>Means and variances add. One number has the mean <M>{r`\frac12`}</M> and the variance <M>{r`\frac{1}{12}`}</M>.</>, math: r`48 \cdot \frac12 = 24, \qquad 48 \cdot \frac{1}{12} = 4` },
          { do: <>The standard deviation is 2. So 26 lies</>, math: r`\frac{26 - 24}{2} = 1 \text{ standard deviation above}` },
          { do: <>The chance to lie above that.</>, math: r`1 - 0.8413 \approx 0.16` },
        ]}
        check={<>Variances add up, standard deviations don’t. Adding those would give <M>{r`48 \cdot 0.289 \approx 13.9`}</M>, far too much.</>}
      />
    ),
  },
  {
    id: "p2-32", part: "code", from: P.queues,
    statement: <>A queue lives in a circular array with 8 places, numbered from 0 to 7. Its front is at place 6, and it holds 5 items. At which place does the next item go in?</>,
    answer: r`3`, verify: "3",
    solution: (
      <Solve
        idea={<>In a circular array you go on at 0 after the last place. So the next free place is “front plus number of items”, with the remainder by the size.</>}
        steps={[
          { do: <>Go 5 places on from the front, and begin again at 0 after 7.</>, math: r`(6 + 5) \bmod 8 = 11 \bmod 8 = 3` },
        ]}
        check={<>Write the places of the items: 6, 7, 0, 1, 2. Five of them. The next one is 3.</>}
      />
    ),
  },
  {
    id: "p2-33", part: "learning", from: P.metrics,
    statement: <>A filter marks 40 messages as spam, and 30 of them really are. It misses 20 spam messages. What&rsquo;s its F1 score? Give two decimals.</>,
    answer: r`0.67`, verify: "0.67",
    solution: (
      <Solve
        idea={<>First the two parts. <strong>Precision</strong>: of the 40 marked, how many are spam? <strong>Recall</strong>: of all spam, how many were found? Then F1. Or directly from the counts.</>}
        steps={[
          { do: <>Precision: 30 of the 40 marked are spam. Recall: 30 of all 50 spam messages were found.</>, math: r`\frac{30}{40} = 0.75, \qquad \frac{30}{30 + 20} = 0.6` },
          { do: <>F1 is twice the product, divided by the sum.</>, math: r`\frac{2 \cdot 0.75 \cdot 0.6}{0.75 + 0.6} = \frac{0.9}{1.35} \approx 0.67` },
        ]}
        check={<>From the counts: twice the found ones, divided by twice the found ones plus both kinds of mistakes: <M>{r`\frac{60}{60 + 10 + 20} = \frac{60}{90}`}</M>. The same. The plain average would be 0.675.</>}
      />
    ),
  },
  {
    id: "p2-34", part: "data", from: P.sqlone,
    statement: (
      <>
        Which number does this query give?
        <RowTable name="Results" cols="id* grade" rows="1 8 | 2 NULL | 3 5 | 4 8 | 5 NULL | 6 2" accent={LIME} />
      </>
    ),
    code: `SELECT COUNT(*) - COUNT(grade) + COUNT(DISTINCT grade) FROM Results`,
    answer: r`5`, verify: "5",
    solution: (
      <Solve
        idea={<>Three ways to count. <code>COUNT(*)</code> counts rows, <code>COUNT(grade)</code> the values that aren’t NULL, <code>COUNT(DISTINCT grade)</code> the <strong>different</strong> ones, again without NULL.</>}
        steps={[
          { do: <>Rows, values, different values (8, 5 and 2).</>, math: r`6, \qquad 4, \qquad 3` },
          { do: <>Put the three counts together as in the query.</>, math: r`6 - 4 + 3 = 5` },
        ]}
        check={<>The first two together count the missing grades: 2. Then plus 3. NULL is never counted as a value of its own.</>}
      />
    ),
  },
  {
    id: "p2-35", part: "algebra", from: P.eigen,
    statement: <>A 2 by 2 matrix <M>A</M> has the trace 7 and the determinant 10. What&rsquo;s the trace of <M>{r`A^2`}</M>?</>,
    answer: r`29`, verify: "29",
    solution: (
      <Solve
        idea={<>The trace is the sum of the eigenvalues, the determinant their product. And <M>{r`A^2`}</M> has the <strong>squares</strong> of the eigenvalues. So find two numbers with the sum 7 and the product 10.</>}
        steps={[
          { do: <>Two numbers with the sum 7 and the product 10:</>, math: r`2 \text{ and } 5` },
          { do: <>The eigenvalues of <M>{r`A^2`}</M> are the squares. Add them.</>, math: r`2^2 + 5^2 = 29` },
        ]}
        check={<>Without finding them: <M>{r`(\lambda_1 + \lambda_2)^2 - 2\lambda_1\lambda_2 = 7^2 - 2 \cdot 10 = 29`}</M>. That works even if the eigenvalues are ugly.</>}
      />
    ),
  },

  // ---- two marks: one right choice
  {
    id: "p2-36", part: "probability", from: P.cond,
    statement: <>The number of customers in an hour is Poisson with the mean 6. Each spends an amount with the mean 10 and the standard deviation 4, independently of the others and of how many there are. What&rsquo;s the variance of the income in an hour?</>,
    options: opts("96", "600", "616", "696"),
    verify: "D",
    solution: (
      <Solve
        idea={<>Two things vary: what each customer spends, and <strong>how many</strong> come. For a fixed number N of customers, mean and variance are easy. The total variance is the mean of the variances plus the variance of the means.</>}
        steps={[
          { do: <>For N customers: the mean is <M>{r`10N`}</M>, the variance <M>{r`16N`}</M>.</> },
          { do: <>Put them together. A Poisson number has the variance equal to its mean, 6.</>, math: r`16 \cdot 6 + 10^2 \cdot 6 = 96 + 600 = 696` },
        ]}
        check={<>Two extreme cases: with exactly 6 customers every hour only 96 would be left. If everybody spent exactly 10, it would be 600. Both are among the wrong choices.</>}
      />
    ),
  },
  {
    id: "p2-37", part: "code", from: [P.scope, P.names],
    statement: <>What does this print?</>,
    code: `fs = []
for i in range(3):
    fs.append(lambda x, k=i: x * i + k)
print([f(2) for f in fs])`,
    options: opts(<code>[0, 2, 4]</code>, <code>[0, 3, 6]</code>, <code>[4, 5, 6]</code>, <code>[6, 6, 6]</code>),
    verify: "C",
    solution: (
      <Solve
        idea={<>Two names in the function are treated differently. The default <code>k=i</code> is worked out when the function is <strong>made</strong>. The <code>i</code> in the body is looked up when it’s <strong>called</strong>, and by then the loop is over.</>}
        steps={[
          { do: <>So k is 0, 1, 2, and i is 2 for all of them.</>, math: r`2 \cdot 2 + 0 = 4, \qquad 2 \cdot 2 + 1 = 5, \qquad 2 \cdot 2 + 2 = 6` },
        ]}
        check={<>The other choices show the mistakes: if both were fixed early, <code>[0, 3, 6]</code>. If both were looked up late, <code>[6, 6, 6]</code>. Here one is early and the other late.</>}
      />
    ),
  },
  {
    id: "p2-38", part: "learning", from: P.lda,
    statement: <>Two classes have the means (4, 2) and (1, 1), and the scatter within the classes is <M>{r`S_W = \begin{pmatrix}2&1\\1&1\end{pmatrix}`}</M>. Along which direction does Fisher&rsquo;s discriminant project the points?</>,
    options: opts("(2, −1)", "(3, 1)", "(7, 4)", "(4, 5)"),
    verify: "A",
    solution: (
      <Solve
        idea={<>Fisher’s direction is <M>{r`S_W^{-1}`}</M> times the <strong>difference of the means</strong>. For a 2 by 2 matrix the inverse is quick: swap the diagonal, negate the others, divide by the determinant.</>}
        steps={[
          { do: <>First the difference of the two means.</>, math: r`(4, 2) - (1, 1) = (3, 1)` },
          { do: <>The determinant is <M>{r`2 - 1 = 1`}</M>.</>, math: r`\begin{pmatrix} 1 & -1 \\ -1 & 2 \end{pmatrix}\begin{pmatrix} 3 \\ 1 \end{pmatrix} = \begin{pmatrix} 2 \\ -1 \end{pmatrix}` },
        ]}
        check={<>Multiply back: <M>{r`S_W (2, -1) = (4 - 1, 2 - 1) = (3, 1)`}</M>. Right. If you forget the inverse, you get (7, 4), and (3, 1) alone ignores that the two features move together.</>}
      />
    ),
  },
  {
    id: "p2-39", part: "data", from: P.split,
    statement: <>A table with the columns A, B, C, D and E has the dependencies <Fds>{"A -> B, BC -> D, D -> E"}</Fds>. It&rsquo;s split into one table with A, B and C, and one with A, C, D and E. What&rsquo;s true?</>,
    options: opts("No information is lost, and no dependency either.", "No information is lost, but a dependency is.", "Information is lost, but no dependency.", "Both information and a dependency are lost."),
    verify: "B",
    solution: (
      <Solve
        idea={<>Two separate tests. <strong>Information</strong>: do the shared columns determine one whole part? <strong>Dependencies</strong>: can each rule be checked inside a part, or does it follow from rules that can?</>}
        steps={[
          { do: <>Shared are A and C. A gives B. So AC determines the whole first part. Nothing is lost.</> },
          { do: <>A → B lives in the first part, D → E in the second. For BC → D, B and D no longer stand together.</> },
          { do: <>Does it follow from what the parts can check: A → B, AC → D, D → E? B and C alone give nothing there.</>, math: r`\text{no information lost, but a dependency}` },
        ]}
        check={<>What does it mean in practice? To test BC → D you’d have to join the two tables after every change. That’s the price.</>}
      />
    ),
  },
  {
    id: "p2-40", part: "calculus", from: P.interval,
    statement: <>What&rsquo;s the largest value of <M>{r`f(x) = x^2 e^{-x}`}</M> on the interval <M>{r`[-1, 3]`}</M>?</>,
    options: opts(<M>1</M>, <M>{r`\tfrac{9}{e^3}`}</M>, <M>{r`\tfrac{4}{e^2}`}</M>, <M>e</M>),
    verify: "D",
    solution: (
      <Solve
        idea={<>On a <strong>closed</strong> interval the largest value is either at a place with derivative 0 or at one of the two <strong>ends</strong>. So collect all candidates and compare their values.</>}
        steps={[
          { do: <>At a hilltop inside, the slope is 0. Differentiate, and factor.</>, math: r`f'(x) = 2xe^{-x} - x^2e^{-x} = x(2 - x)e^{-x} = 0 \quad\Rightarrow\quad x = 0 \text{ or } x = 2` },
          { do: <>Compare the values there and at both ends.</>, why: <><RowTable cols="x -1 0 2 3" rows="f 2.72 0 0.54 0.45" /><MathBlock tight>{r`f(-1) = (-1)^2 e^{1} = e`}</MathBlock></> },
        ]}
        check={<>At 2 there really is a peak, but only a local one. The largest value stands at the left end. So never forget the ends.</>}
      />
    ),
  },
  {
    id: "p2-41", part: "learning", from: P.dtree,
    statement: (
      <>
        A node of a decision tree holds 6 positive and 4 negative rows. The table shows what two possible splits do with them. Which split does each measure prefer?
        <RowTable name="Splits" cols="split left+ left− right+ right−" rows="X 4 0 2 4 | Y 5 1 1 3" accent={LIME} />
      </>
    ),
    options: opts("Both Gini and the error rate prefer X.", "Gini prefers X. For the error rate, they’re equally good.", "Gini prefers Y. For the error rate, they’re equally good.", "Both Gini and the error rate prefer Y."),
    verify: "B",
    solution: (
      <Solve
        idea={<>The <strong>error rate</strong> counts who’s outvoted in each group. <strong>Gini</strong> also rewards a group for being pure. Work out both for both splits. Smaller is better.</>}
        steps={[
          { do: <>Errors: X leaves 0 and 2 in the minority, Y leaves 1 and 1.</>, math: r`\frac{2}{10} \text{ for both}` },
          { do: <>Gini of X: the left group is pure, the right one has 2 and 4.</>, math: r`0.4 \cdot 0 + 0.6 \cdot 2 \cdot \frac13 \cdot \frac23 \approx 0.27` },
          { do: <>Gini of Y: 5 and 1, and 1 and 3.</>, math: r`0.6 \cdot 2 \cdot \frac56 \cdot \frac16 + 0.4 \cdot 2 \cdot \frac14 \cdot \frac34 \approx 0.32`, why: <>So Gini takes X, and for the error rate they’re equal.</> },
        ]}
        check={<>X makes one group perfectly pure, and Gini notices that. The error rate doesn’t. That’s why trees are grown with Gini or entropy.</>}
      />
    ),
  },
  {
    id: "p2-42", part: "code", from: P.floyd,
    statement: (
      <>
        The Floyd-Warshall algorithm runs on this graph. In round 1 it allows node 1 as a stop on the way, and in round 2 also node 2. Which distance from 3 to 4 stands in the table after round 1, and which after round 2?
        <GraphDraw g="1>2:4 1>4:8 2>4:3 3>1:2 3>4:12" at={{ 1: [0, 0], 2: [1.5, 0], 3: [0, 1.3], 4: [1.5, 1.3] }} unit={100} label="1 to 2 costs 4, 1 to 4 costs 8, 2 to 4 costs 3, 3 to 1 costs 2 and 3 to 4 costs 12" accent={LIME} />
      </>
    ),
    options: opts("12, then 10", "12, then 9", "10, then 9", "10, then 10"),
    verify: "C",
    solution: (
      <Solve
        idea={<><strong>Floyd–Warshall</strong>: in round k compare the entry with the way <strong>over k</strong>: row entry plus column entry. All entries of the table take part, also those that have just become smaller.</>}
        steps={[
          { do: <>Round 1, over node 1. From 3 to 4 and from 3 to 2.</>, math: r`\min(12, \ 2 + 8) = 10, \qquad 2 + 4 = 6` },
          { do: <>Round 2 also allows node 2: is the way over it shorter than the 10 so far?</>, math: r`\min(10, \ 6 + 3) = 9` },
        ]}
        check={<>The way 3, 1, 2, 4 has two stops, and still round 2 only adds two numbers from the table. The first stop is already inside the 6. That’s the trick of the method.</>}
      />
    ),
  },
  {
    id: "p2-43", part: "probability", from: P.expo,
    statement: <>Two machines break down independently. The time until it happens is exponential for both, with the mean 3 years for the first and 6 years for the second. How likely is it that the first one breaks down first, and how long does it take on average until one of them does?</>,
    options: opts(<><M>{r`\tfrac13`}</M>, and 2 years</>, <><M>{r`\tfrac23`}</M>, and 2 years</>, <><M>{r`\tfrac23`}</M>, and 3 years</>, <><M>{r`\tfrac12`}</M>, and 4.5 years</>),
    verify: "B",
    solution: (
      <Solve
        idea={<>With exponential times work with <strong>rates</strong>: 1 divided by the mean. The rates of independent machines add up. And the chance to be the first is the share of one’s own rate.</>}
        steps={[
          { do: <>The rate is 1 divided by the mean.</>, math: r`\frac13 \text{ and } \frac16` },
          { do: <>Together, and the mean time until something breaks.</>, math: r`\frac13 + \frac16 = \frac12 \quad\Rightarrow\quad 2 \text{ years}` },
          { do: <>The first machine is behind it with</>, math: r`\frac{1/3}{1/2} = \frac23` },
        ]}
        check={<>The first breakdown has to come sooner than after 3 years, because even the first machine alone wouldn’t last longer. So 2 is plausible, and 4.5 (the mean of the means) can’t be.</>}
      />
    ),
  },
  {
    id: "p2-44", part: "learning", from: [P.nets, P.quad],
    statement: <>A tiny network without any activation computes <M>{r`\hat y = w_2 w_1 x`}</M>. It&rsquo;s trained on a single case, <M>{r`x = 1`}</M> with <M>{r`y = 1`}</M>, and the loss is <M>{r`\tfrac12(\hat y - y)^2`}</M>. What&rsquo;s the point <M>{r`w_1 = w_2 = 0`}</M> for this loss?</>,
    options: opts("a local minimum", "a local maximum", "a saddle point", "a point where the gradient isn’t 0"),
    verify: "C",
    solution: (
      <Solve
        idea={<>First the gradient at the point. If it’s 0, look in <strong>different directions</strong>: does the loss go down in one and up in another? Then it’s a saddle.</>}
        steps={[
          { do: <>The loss is <M>{r`\frac12 (w_1 w_2 - 1)^2`}</M>. Its derivatives.</>, math: r`(w_1 w_2 - 1) w_2, \qquad (w_1 w_2 - 1) w_1`, why: <>At (0, 0) both are 0.</> },
          { do: <>Walk along <M>{r`w_1 = w_2 = t`}</M>.</>, math: r`\frac12 (t^2 - 1)^2 < \frac12 \text{ for small } t` },
          { do: <>Walk along <M>{r`w_1 = t`}</M>, <M>{r`w_2 = -t`}</M>.</>, math: r`\frac12 (t^2 + 1)^2 > \frac12`, why: <>Down one way, up the other: a saddle point.</> },
        ]}
        check={<>The second derivatives form <M>{r`\begin{pmatrix} 0 & -1 \\ -1 & 0 \end{pmatrix}`}</M>, with the eigenvalues 1 and −1: different signs. That’s one reason why you never start a network with all weights at 0. It would stay there for ever.</>}
      />
    ),
  },
  {
    id: "p2-45", part: "reasoning", from: P.velim,
    statement: (
      <>
        All five variables have two values. You want the distribution of E and sum out the others. How many entries does the largest table have that a summation leaves behind, in the order A, B, C, D? And in the order B, C, D, A?
        <NetDraw net="A; B|A; C|A; D|A; E|A" rows=". . . A . . . / B . C . D . E" label="A points at B, C, D and E" accent={LIME} gap={46} />
      </>
    ),
    options: opts("2 and 16", "16 and 2", "16 and 16", "2 and 2"),
    verify: "B",
    solution: (
      <Solve
        idea={<>To sum out a variable, multiply all tables that contain it. What’s left is a table about its <strong>neighbours</strong>. A stands in all five tables. B, C and D stand only with A.</>}
        steps={[
          { do: <>A first: the result is about B, C, D and E.</>, math: r`2^4 = 16` },
          { do: <>B first: only one table contains it. What’s left is about A alone.</>, math: r`2`, why: <>C and D do the same, and at the end A goes and leaves 2 entries about E.<MathBlock tight>{r`16 \text{ and } 2`}</MathBlock></> },
        ]}
        check={<>The answer is the same in both orders, only the work isn’t. With twenty children it would be a million against two. So never begin with the variable in the middle.</>}
      />
    ),
  },
  {
    id: "p2-46", part: "data", from: [P.bplus, P.index],
    statement: <>A B+ tree has three levels, with the leaves. Every leaf is full, holds 50 keys and points to the next one. The rows themselves are scattered over a file, so each has to be fetched from a block of its own. A query asks for 420 neighbouring keys. How many blocks does it read at most?</>,
    options: opts("12", "422", "431", "432"),
    verify: "D",
    solution: (
      <Solve
        idea={<>Three parts: down from the root to the first leaf, along the leaves, and then the rows themselves. “At most” means: the range begins as <strong>unluckily</strong> as possible, with the last key of a leaf.</>}
        steps={[
          { do: <>Two reads above the leaves.</>, math: r`2` },
          { do: <>Leaves: one key in the first, and then the other 419.</>, math: r`1 + \left\lceil \frac{419}{50} \right\rceil = 1 + 9 = 10` },
          { do: <>The rows are scattered, so one read for each.</>, math: r`420` },
          { do: <>Add the three kinds of reads.</>, math: r`2 + 10 + 420 = 432` },
        ]}
        check={<>With a lucky start 9 leaves would be enough: 431, one of the wrong choices. Nearly all the work is fetching the rows. If the file were sorted by this key, most of it would disappear.</>}
      />
    ),
  },
  {
    id: "p2-47", part: "algebra", from: [P.diag, P.eigen],
    statement: <>A square matrix satisfies <M>{r`A^2 = 5A - 6I`}</M>. What&rsquo;s its inverse?</>,
    options: opts(<M>{r`\tfrac16(A - 5I)`}</M>, <M>{r`\tfrac16(5I - A)`}</M>, <M>{r`\tfrac16(5A - I)`}</M>, <M>{r`5I - 6A`}</M>),
    verify: "B",
    solution: (
      <Solve
        idea={<>The inverse is the matrix that gives <M>{r`I`}</M> when multiplied with A. So bring the <M>{r`I`}</M> to one side of the equation, and take A out as a <strong>factor</strong>.</>}
        steps={[
          { do: <>Bring <M>{r`6I`}</M> to one side, and take <M>{r`A`}</M> out on the other.</>, math: r`6I = 5A - A^2 = A(5I - A)` },
          { do: <>Divide by 6.</>, math: r`A \cdot \frac16 (5I - A) = I`, why: <>So the inverse is <M>{r`\frac16 (5I - A)`}</M>.</> },
        ]}
        check={<>The equation allows only the eigenvalues 2 and 3. For 2 the formula gives <M>{r`\frac{5 - 2}{6} = \frac12`}</M>, for 3 it gives <M>{r`\frac{5 - 3}{6} = \frac13`}</M>. Exactly the reciprocals. The other formulas don’t do that.</>}
      />
    ),
  },
  // ---- two marks: several can be right
  {
    id: "p2-48", part: "probability", many: true, from: [P.test, P.ztest],
    statement: <>Which are true about testing a hypothesis?</>,
    options: opts("With more data and the same level, a real effect is missed less often.", "Going from the 5% level to the 1% level, with the same data, a real effect is missed more often.", "With ten times as much data, a true null hypothesis is rejected less often at the 5% level.", "Of two studies, the one with the smaller p-value has found the larger effect."),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>Keep two mistakes apart. <strong>Type I</strong>: a true null hypothesis is rejected. Its chance is the level, and you choose it. <strong>Type II</strong>: a real effect is missed. That depends on the amount of data, the level and the size of the effect.</>}
        choices={[
          <>More data makes the estimate steadier. So a real effect stands out more clearly.</>,
          <>At the 1% level you ask for stronger evidence before you reject. With the same data, a real effect reaches that less often. So it’s missed more often.</>,
          <>The chance of rejecting a true hypothesis <strong>is</strong> the level. You chose 5%, and it stays 5%, however much data you have.</>,
          <>The p-value also depends on the number of cases. A tiny effect in a huge study can have a smaller p-value than a large effect in a small one.</>,
        ]}
        right="A, B"
        check={<>For C: more data doesn’t protect you better from false alarms, only from misses. If you want fewer false alarms, choose a smaller level, and pay with B.</>}
      />
    ),
  },
  {
    id: "p2-49", part: "code", many: true, from: [P.simple, P.quick, P.heaps],
    statement: <>A list of a million different numbers is almost sorted: each one is at most 5 places away from where it belongs. Which are true?</>,
    options: opts("Insertion sort takes time proportional to the length of the list.", "Merge sort takes time proportional to the length of the list.", "Quicksort that always takes the first item as its pivot gets close to its worst case.", "With a min-heap that never holds more than 6 numbers, you can sort it in one pass."),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>Ask of each method whether it <strong>notices</strong> that the list is almost sorted. Insertion sort does, merge sort doesn’t, and quicksort with a bad pivot suffers from it.</>}
        choices={[
          <>Each item moves at most a few places. So a fixed amount of work for each.</>,
          <>It always cuts down to single items and joins them over about 20 levels.</>,
          <>The first item is always among the smallest that are left. So each round takes off only a handful.</>,
          <>The smallest of all is among the first 6. Take it out, put the next one in, and the same is true again.</>,
        ]}
        right="A, C, D"
        check={<>Why 6 for D? If each is at most 5 places away, the smallest stands at one of the places 1 to 6. So the heap never needs more.</>}
      />
    ),
  },
  {
    id: "p2-50", part: "learning", many: true, from: [P.ridge, P.proj],
    statement: <>A least squares model with an intercept and 3 features is fitted to 20 rows. The columns of <M>X</M> are independent, and <M>{r`H = X(X^\top X)^{-1}X^\top`}</M> turns the targets into the predictions. Which are true?</>,
    options: opts(<><M>H</M> has an inverse.</>, <>The trace of <M>H</M> is 4.</>, "The residuals add up to 0.", <>If you fit the same features to the <em>predictions</em>, you get the predictions back.</>),
    verify: "B, C, D",
    solution: (
      <Solve
        idea={<>H is a <strong>projection</strong> onto the space of the columns, here 4 dimensions (three features and the intercept) in a space of 20. From that you can read off everything.</>}
        choices={[
          <>16 of the 20 directions are flattened to 0. So there’s no inverse.</>,
          <>The trace of a projection is the dimension it projects onto: <M>{r`3 + 1 = 4`}</M>.</>,
          <>The residuals are perpendicular to every column, and one of them is all ones.</>,
          <>What already lies in the space stays where it is: <M>{r`H^2 = H`}</M>.</>,
        ]}
        right="B, C, D"
        check={<>A in other words: many different targets lead to the same predictions. So you can’t get the targets back from them.</>}
      />
    ),
  },
  {
    id: "p2-51", part: "data", many: true, from: [P.division, P.tuples],
    statement: (
      <>
        <code>Supplies</code> says which supplier delivers which part. You want the suppliers who deliver <em>every</em> red part. Which queries are right, whatever stands in the tables?
        <Tables>
          <RowTable name="Supplies" cols="s p" rows="s1 1 | s1 2 | s2 1" accent={LIME} />
          <RowTable name="Part" cols="p* colour" rows="1 red | 2 red | 3 blue" accent={LIME} />
        </Tables>
      </>
    ),
    options: opts(
      <Alg>{"Supplies ÷ π[p](σ[colour = 'red'](Part))"}</Alg>,
      <Alg>{"{ x.s | x ∈ Supplies ∧ ∀q ∈ Part (q.colour = 'red' ∧ ∃y ∈ Supplies (y.s = x.s ∧ y.p = q.p)) }"}</Alg>,
      <Alg>{"π[s](Supplies) − π[s]((π[s](Supplies) × π[p](σ[colour = 'red'](Part))) − Supplies)"}</Alg>,
      <Alg>{"{ x.s | x ∈ Supplies ∧ ∀q ∈ Part (q.colour = 'red' ⇒ ∃y ∈ Supplies (y.s = x.s ∧ y.p = q.p)) }"}</Alg>,
    ),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>“Every red part” is a <strong>for all</strong>. In formulas: for every part, <strong>if</strong> it’s red, the supplier delivers it. In algebra it’s a division, or the detour over what’s missing.</>}
        choices={[
          <>A division is made for “every”: it keeps those suppliers that stand together with <strong>each</strong> of the red parts in the table.</>,
          <>“And” in place of “if”: it demands that every part <strong>is</strong> red. One blue part, and nobody qualifies.</>,
          <>Pair each supplier with each red part, take away the pairs that exist. Whoever is left over has a gap. Remove those.</>,
          <>For every part: if it’s red, there’s a delivery. Word for word.</>,
        ]}
        right="A, C, D"
        check={<>For the tables above A, C and D give s1, and B gives nothing. Remember: “for all” goes with an arrow, “there is” goes with “and”.</>}
      />
    ),
  },
  {
    id: "p2-52", part: "code", many: true, from: P.objects,
    statement: <>This code runs. Which expressions are <code>True</code> afterwards?</>,
    code: `class Box:
    seen = []
    count = 0
    def __init__(self, x):
        self.seen.append(x)
        self.count += 1

p = Box(1)
q = Box(2)`,
    options: opts(<code>Box.count == 2</code>, <code>p.seen == [1, 2]</code>, <code>q.count == 1</code>, <code>p.seen is q.seen</code>),
    verify: "B, C, D",
    solution: (
      <Solve
        idea={<>The two lines in <code>__init__</code> look alike and do different things. <code>append</code> <strong>changes</strong> a thing: it finds the one list of the class. <code>+=</code> with a number <strong>assigns</strong>: it reads the 0 of the class and writes a new count into the object.</>}
        choices={[
          <><code>self.count += 1</code> writes the result into the object, not into the class. So the count of the class is still 0.</>,
          <><code>append</code> changes the list itself, and there’s only one, in the class. Both boxes put their number into it. So it holds 1 and 2.</>,
          <><code>self.count += 1</code> reads the 0 from the class, adds 1, and writes the result into the object itself. So <code>p</code> and <code>q</code> each get their own 1, and the class keeps its 0.</>,
          <>Neither object has a list of its own. Both names lead to the one list of the class. So they’re the same object.</>,
        ]}
        right="B, C, D"
        check={<>So changing is shared, assigning isn’t. If each box should have its own list, make it in <code>__init__</code>: <code>self.seen = []</code>.</>}
      />
    ),
  },
  {
    id: "p2-53", part: "learning", many: true, from: P.kmeans,
    statement: <>Which are true about <M>k</M>-means and <M>k</M>-medoids?</>,
    options: opts(<>In <M>k</M>-means, every centre is one of the data points.</>, <>With other starting centres, <M>k</M>-means can end with other clusters.</>, <>In <M>k</M>-means, the sum of the squared distances never rises from one round to the next.</>, <><M>k</M>-medoids works if you only know the distances between the points, and not where they are.</>),
    verify: "B, C, D",
    solution: (
      <Solve
        idea={<><strong>k-means</strong> uses means as centres, and every step can only lower the sum of the squared distances. <strong>k-medoids</strong> uses real points, and needs nothing but distances.</>}
        choices={[
          <>That’s what medoids do. The mean of 1 and 4 is 2.5, and there’s no point there.</>,
          <>It finds only a local optimum, and which one depends on the start.</>,
          <>Sending points to the nearest centre can’t raise the sum, and moving a centre to the mean can’t either.</>,
          <>A mean needs places that you can add up. k-medoids only adds up distances to one of the points. So a table of distances is enough.</>,
        ]}
        right="B, C, D"
        check={<>From B and C together: it always goes downhill, but not always into the deepest valley. So run it several times.</>}
      />
    ),
  },
  {
    id: "p2-54", part: "algebra", many: true, from: [P.rank, P.systems],
    statement: <><M>A</M> is a 3 by 5 matrix with rank 3. Which are true?</>,
    options: opts(<><M>{r`A\mathbf x = \mathbf b`}</M> has a solution for every <M>{r`\mathbf b`}</M>.</>, <><M>{r`A\mathbf x = \mathbf b`}</M> has at most one solution.</>, <><M>{r`AA^\top`}</M> has an inverse.</>, <><M>{r`A^\top A`}</M> has an inverse.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>The <strong>rank</strong> is 3, as large as the number of rows. So the columns span all of <M>{r`\mathbb R^3`}</M>. But there are 5 columns, so they’re dependent: the null space has 2 dimensions.</>}
        choices={[
          <>Rank 3 means that the columns span three dimensions. They live in <M>{r`\mathbb R^3`}</M>, so they reach every <M>{r`\mathbf b`}</M> there, and a solution always exists.</>,
          <>Add anything from the null space to a solution, and it’s still one.</>,
          <><M>{r`AA^\top`}</M> is 3 by 3. It has the same rank as <M>{r`A`}</M>, and that’s 3. So it has full rank and an inverse.</>,
          <><M>{r`A^\top A`}</M> is 5 by 5, but its rank is only that of <M>{r`A`}</M>, so 3. For an inverse it would need 5.</>,
        ]}
        right="A, C"
        check={<>Take the simplest example: the 3 by 3 identity with two columns of zeros behind it. Then <M>{r`AA^\top = I`}</M>, and <M>{r`A^\top A`}</M> has two zeros on its diagonal.</>}
      />
    ),
  },
  {
    id: "p2-55", part: "reasoning", many: true, from: P.dsep,
    statement: (
      <>
        Which independences does this network promise?
        <NetDraw net="A; B; C|AB; D|C; E|B" rows="A . B . / . C . E / . D . ." label="A and B point at C, C at D, and B at E" accent={LIME} />
      </>
    ),
    options: opts(<Ind of="A B" />, <Ind of="A B | D" />, <Ind of="A D | C" />, <Ind of="D E | B" />),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>List the way between the two variables and look at each node on it. A <strong>collider</strong> is closed until it or something below it is seen. All other nodes are open until they’re seen.</>}
        choices={[
          <>The way runs through C, where two arrows meet. Nothing is seen: closed.</>,
          <>C is a collider, and D lies below it. Seeing D tells you something about C and opens the way between A and B.</>,
          <>The way from A to D goes straight through C, and C is seen. A seen middle of a chain closes the way.</>,
          <>The way from D to E goes over C and then over the fork B. B is seen, and a seen fork is closed.</>,
        ]}
        right="A, C, D"
        check={<>Think of D as an alarm with two possible causes. Once it rings, ruling out one cause makes the other more likely. That’s why B is wrong.</>}
      />
    ),
  },
  {
    id: "p2-56", part: "data", many: true, from: P.findkeys,
    statement: <>A table has the columns A, B, C, D and E, and the dependencies <Fds>{"AB -> C, C -> D, D -> B"}</Fds>. Which of these are candidate keys?</>,
    options: opts("BCE", "ACE", "ABCE", "ADE"),
    verify: "B, D",
    solution: (
      <Solve
        idea={<>A candidate key must determine <strong>everything</strong>, and no column may be spare. A and E are on no right side, so they’re in every key. Then see what else is needed.</>}
        steps={[
          { do: <>A and E alone reach nothing new. Add one more.</>, why: <><RowTable cols="set way everything" rows="ABE AB_gives_C,_C_gives_D yes | ACE C_gives_D,_D_gives_B yes | ADE D_gives_B,_AB_gives_C yes" /></> },
        ]}
        choices={[
          <>From B, C and E you get D, but no rule gives A. A key must reach every column, so this isn’t one.</>,
          <>C gives D, and D gives B. With A and E that’s all five columns. And you can’t leave any of the three out, so it’s a key.</>,
          <>It does reach everything. But you can leave out the B, because ACE alone is enough. A candidate key may have nothing to spare.</>,
          <>D gives B, and then A and B give C. So all five columns are there, and none of the three can be left out. It’s a key.</>,
        ]}
        right="B, D"
        check={<>So the keys are ABE, ACE and ADE. The two tests, “reaches everything” and “nothing spare”, throw out one wrong choice each.</>}
      />
    ),
  },
  // ---- two marks: a number
  {
    id: "p2-57", part: "probability", from: [P.shares, P.events],
    statement: <>Each box of cereal holds one of three different toys, each with the same chance. Somebody buys five boxes. How likely is it that they get all three toys? Give two decimals.</>,
    answer: r`0.62`, verify: "0.62",
    solution: (
      <Solve
        idea={<>Count the ways in which at least one toy is <strong>missing</strong>, and take them away. If you subtract “toy 1 missing”, “toy 2 missing” and “toy 3 missing”, the ways with two toys missing have gone twice, so add them back.</>}
        steps={[
          { do: <>Each of the five boxes can hold any of the three toys.</>, math: r`3^5 = 243` },
          { do: <>Take away those that miss a toy, and add back those that miss two.</>, math: r`243 - 3 \cdot 2^5 + 3 \cdot 1 = 243 - 96 + 3 = 150` },
          { do: <>Divide by all ways.</>, math: r`\frac{150}{243} \approx 0.62` },
        ]}
        check={<>Another way: the toys come as 3 + 1 + 1, that’s <M>{r`3 \cdot 20 = 60`}</M> ways, or as 2 + 2 + 1, that’s <M>{r`3 \cdot 30 = 90`}</M> ways. Together 150.</>}
      />
    ),
  },
  {
    id: "p2-58", part: "probability", from: P.ttest,
    statement: <>Five people take a test before and after a course. Their results change by 2, 0, 3, 1 and 4 points. What&rsquo;s the <M>t</M> statistic for the hypothesis that the course does nothing? Give two decimals.</>,
    answer: r`2.83`, verify: "2.83",
    solution: (
      <Solve
        idea={<>The same people before and after: these are <strong>pairs</strong>. So only the five differences matter, and it’s a t test for their mean against 0. The variance divides by n − 1.</>}
        steps={[
          { do: <>The mean of 2, 0, 3, 1, 4.</>, math: r`\frac{10}{5} = 2` },
          { do: <>Take the mean, 2, away from each change, square, add, and divide by <M>{r`5 - 1`}</M>.</>, math: r`\frac{0 + 4 + 1 + 1 + 4}{4} = 2.5` },
          { do: <>The standard error, and t.</>, math: r`\sqrt{\frac{2.5}{5}} = \sqrt{0.5} \approx 0.707, \qquad \frac{2}{0.707} \approx 2.83` },
        ]}
        check={<>There are 4 degrees of freedom, where 2.78 is the border at the 5% level. So it’s just beyond. If you divide the squares by 5, you get 3.16, a common slip.</>}
      />
    ),
  },
  {
    id: "p2-59", part: "probability", from: P.chi,
    statement: <>Nine independent values come from a normal distribution with the standard deviation 5. What&rsquo;s the standard deviation of <M>{r`\sum_{i=1}^{9} (X_i - \bar X)^2`}</M>?</>,
    answer: r`100`, verify: "100",
    solution: (
      <Solve
        idea={<>Divided by <M>{r`\sigma^2`}</M>, this sum is <strong>chi-squared</strong> with n − 1 degrees of freedom. Such a variable has the variance “twice the degrees of freedom”. Then multiply back.</>}
        steps={[
          { do: <>8 degrees of freedom. The variance, and the standard deviation.</>, math: r`2 \cdot 8 = 16, \qquad \sqrt{16} = 4` },
          { do: <>Multiply by <M>{r`\sigma^2 = 25`}</M>.</>, math: r`25 \cdot 4 = 100` },
        ]}
        check={<>A standard deviation is multiplied by the factor itself, a variance by its square. The mean of the sum is <M>{r`25 \cdot 8 = 200`}</M>. So an estimate of the variance from nine values is off by about half. That’s a lot.</>}
      />
    ),
  },
  {
    id: "p2-60", part: "code", from: [P.bst, P.orders],
    statement: <>The keys 4, 2, 6, 1, 3 and 5 go into an empty binary search tree, in this order. In how many different orders, this one included, could you insert the same keys and get the same tree?</>,
    answer: r`20`, verify: "20",
    solution: (
      <Solve
        idea={<>The same tree comes out exactly if every <strong>parent</strong> is inserted before its children. The left and the right side never meet, so their orders can be mixed freely.</>}
        steps={[
          { do: <>The 4 has to come first, because it’s the root.</> },
          { do: <>On the left 2 comes before 1 and 3: 2 orders. On the right 6 comes before 5: 1 order.</> },
          { do: <>Mix 3 keys with 2 keys in five places.</>, math: r`\binom52 = 10` },
          { do: <>The choices don’t depend on each other. So multiply.</>, math: r`10 \cdot 2 \cdot 1 = 20` },
        ]}
        check={<>Six keys have 720 orders and 132 trees, so about 5 for each on average. A well balanced tree gets far more than its share. That’s why random orders rarely give bad trees.</>}
      />
    ),
  },
  {
    id: "p2-61", part: "learning", from: P.nbayes,
    statement: <>Of 10 messages, 4 are spam. &ldquo;Free&rdquo; is in 3 of the 4 spam messages and in 1 of the 6 others. &ldquo;Meeting&rdquo; is in none of the spam messages and in 3 of the 6 others. A new message contains both words. How likely is it to be spam, by naive Bayes? Each word is a yes or no feature. For every class, add 1 to the count of yes and 1 to the count of no. Leave the class shares as they are. Give two decimals.</>,
    answer: r`0.37`, verify: "0.37",
    solution: (
      <Solve
        idea={<>For each class: its share, times the chance of each word in it. Each word is yes or no, so smoothing adds 1 above and <strong>2 below</strong> (one for yes, one for no). Then divide by the sum of both scores.</>}
        steps={[
          { do: <>The chances in spam (4 messages) and in the others (6).</>, why: <><RowTable cols="word spam others" rows="Free (3+1)/(4+2) (1+1)/(6+2) | Meeting (0+1)/(4+2) (3+1)/(6+2)" /></> },
          { do: <>The share of each class times its two chances.</>, math: r`0.4 \cdot \frac46 \cdot \frac16 \approx 0.0444, \qquad 0.6 \cdot \frac28 \cdot \frac48 = 0.075` },
          { do: <>Divide the score of spam by the sum of both.</>, math: r`\frac{0.0444}{0.0444 + 0.075} \approx 0.37` },
        ]}
        check={<>Without the extra counts, the 0 for “Meeting” would rule out spam completely, however suspicious the rest is. That’s what smoothing is for.</>}
      />
    ),
  },
  {
    id: "p2-62", part: "data", from: [P.sqljoin, P.algebra],
    statement: <>R has 6 rows. In its column <code>b</code>, 3 of them have the value 1, 2 have the value 2, and one is NULL. S has 6 rows, 2 with the value 1 in <code>b</code>, and 4 with the value 3. How many rows does <code>R FULL OUTER JOIN S ON R.b = S.b</code> have?</>,
    answer: r`13`, verify: "13",
    solution: (
      <Solve
        idea={<>A full outer join has three kinds of rows: the <strong>pairs</strong> that fit, and from each side those that found nobody. NULL never finds a partner.</>}
        steps={[
          { do: <>For the value 1, each of the 3 rows of R meets both rows of S.</>, math: r`3 \cdot 2 = 6` },
          { do: <>Left over in R: two with the value 2, and the NULL.</>, math: r`3` },
          { do: <>Left over in S: four with the value 3.</>, math: r`4` },
          { do: <>Add the pairs and what’s left over on both sides.</>, math: r`6 + 3 + 4 = 13` },
        ]}
        check={<>Left join <M>{r`6 + 3 = 9`}</M>, right join <M>{r`6 + 4 = 10`}</M>, and <M>{r`9 + 10 - 6 = 13`}</M>. The pairs are in both, so take them away once.</>}
      />
    ),
  },
  {
    id: "p2-63", part: "algebra", from: P.proj,
    statement: <>A plane is spanned by the vectors (1, 1, 0) and (0, 1, 1). How far is the point (1, 0, 1) from it? Give two decimals.</>,
    answer: r`1.15`, verify: "1.15",
    solution: (
      <Solve
        idea={<>The distance from a plane is measured along the direction <strong>perpendicular</strong> to it. So find a vector that’s perpendicular to both given ones, and see how far the point goes along it.</>}
        steps={[
          { do: <>Try (1, −1, 1): with (1, 1, 0) it gives <M>{r`1 - 1 = 0`}</M>, with (0, 1, 1) it gives <M>{r`-1 + 1 = 0`}</M>. Good.</> },
          { do: <>The part of the point along it.</>, math: r`\frac{|(1, 0, 1) \cdot (1, -1, 1)|}{\sqrt{1 + 1 + 1}} = \frac{2}{\sqrt3} \approx 1.15` },
        ]}
        check={<>The nearest point of the plane is <M>{r`(1, 0, 1) - \frac23 (1, -1, 1) = (\frac13, \frac23, \frac13)`}</M>. That’s a third of each of the two vectors, so it does lie in the plane.</>}
      />
    ),
  },
  {
    id: "p2-64", part: "reasoning", from: P.gibbs,
    statement: (
      <>
        R says whether it rains, and W whether the grass is wet. You see that it&rsquo;s wet and estimate the chance of rain by likelihood weighting. Of 10 samples, 3 have rain and 7 don&rsquo;t. What&rsquo;s the estimate? Give two decimals.
        <NetTables net="R: .2; W|R: .9 .1" accent={LIME} />
      </>
    ),
    answer: r`0.79`, verify: "0.79",
    solution: (
      <Solve
        idea={<><strong>Likelihood weighting</strong>: what you’ve seen isn’t drawn. Instead every sample gets a weight: how likely is what you saw, given this sample? The estimate is the weight of the rain samples, divided by all the weight.</>}
        steps={[
          { do: <>3 with rain weigh 0.9 each, 7 without weigh 0.1 each.</>, math: r`3 \cdot 0.9 = 2.7, \qquad 7 \cdot 0.1 = 0.7` },
          { do: <>Divide the weight with rain by all the weight.</>, math: r`\frac{2.7}{2.7 + 0.7} = \frac{2.7}{3.4} \approx 0.79` },
        ]}
        check={<>Exactly it’s <M>{r`\frac{0.2 \cdot 0.9}{0.2 \cdot 0.9 + 0.8 \cdot 0.1} = \frac{0.18}{0.26} \approx 0.69`}</M>. You’d expect 2 samples of 10 with rain, and here it was 3. With more samples the estimate settles.</>}
      />
    ),
  },
  {
    id: "p2-65", part: "calculus", from: P.integ,
    statement: <>How large is the area between the curves <M>{r`y = x^2`}</M> and <M>{r`y = 2x + 3`}</M>? Give two decimals.</>,
    answer: r`10.67`, verify: "10.67",
    solution: (
      <Solve
        idea={<>First find where the curves <strong>meet</strong>: those are the limits of the integral. Then see which one is on top, and integrate the difference.</>}
        steps={[
          { do: <>They meet where they’re equal.</>, math: r`x^2 - 2x - 3 = 0 \quad\Rightarrow\quad (x - 3)(x + 1) = 0 \quad\Rightarrow\quad x = -1, \ x = 3` },
          { do: <>In between the line is on top (at 0 it’s 3 against 0).</>, math: r`\int_{-1}^{3} (2x + 3 - x^2)\,dx = \left[ x^2 + 3x - \frac{x^3}{3} \right]_{-1}^{3}` },
          { do: <>Put in both ends, and subtract.</>, math: r`(9 + 9 - 9) - \left(1 - 3 + \frac13\right) = 9 + \frac53 = \frac{32}{3} \approx 10.67` },
        ]}
        check={<>There’s a shortcut for a parabola with the factor 1 and a line: a sixth of the cubed distance of the crossings. <M>{r`\frac{4^3}{6} = \frac{64}{6} = \frac{32}{3}`}</M>. The same.</>}
      />
    ),
  },
];
