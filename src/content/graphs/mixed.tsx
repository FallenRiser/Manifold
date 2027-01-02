import { Solve } from "@/components/Solve";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Sixteen problems across the track on graph networks. Recomputed in scripts/alg_cases/graphmix.py.
const r = String.raw;

export const GRAPH_PROBLEMS: Problem[] = [
  {
    id: "ng-a1", band: 1,
    statement: <>A graph has 34 nodes and 78 edges. How many friends does a node have on average (two decimals)? How many of the 34 &middot; 34 places in its table are a 1, and what share is that (three decimals)?</>,
    answer: r`4.59,\ 156,\ 0.135`, verify: "4.59, 156, 0.135",
    solution: (
      <Solve
        idea={<>Each edge has two ends. So it counts for <strong>two</strong> nodes, and it stands in the table twice: once in the row of the one, once in the row of the other.</>}
        steps={[
          { do: <>Friends on average.</>, math: r`2\cdot 78/34 = 156/34 = 4.59` },
          { do: <>Ones in the table.</>, math: r`2\cdot 78 = 156` },
          { do: <>Their share.</>, math: r`156/34^2 = 156/1156 = 0.135` },
        ]}
        check={<>That&rsquo;s the karate club, and it&rsquo;s a <em>dense</em> graph. With a million people and 100 friends each, only one place in 10,000 would be a 1. That&rsquo;s why you store lists of edges, not tables.</>}
      />
    ),
  },
  {
    id: "ng-a2", band: 1,
    statement: <>The numbers of 6 atoms after the last round are 1, 1, 1, 1, 3, 5. What does the whole molecule get with sum, with mean and with the largest? And what with each if two such molecules are counted as a single graph?</>,
    answer: r`12,\ 2,\ 5;\ \ 24,\ 2,\ 5`, verify: "12, 2, 5, 24, 2, 5",
    solution: (
      <Solve
        idea={<>Put all the numbers together in the three ways. Then double the list and see which of the three <strong>notices</strong>.</>}
        steps={[
          { do: <>One molecule.</>, math: r`1+1+1+1+3+5 = 12, \qquad 12/6 = 2, \qquad 5` },
          { do: <>Two of them.</>, math: r`24, \qquad 24/12 = 2, \qquad 5` },
        ]}
        check={<>For weight or energy, the sum is right: twice as much matter, twice as much weight. For a density or a colour, the mean is right, since that doesn&rsquo;t change when there&rsquo;s more of it.</>}
      />
    ),
  },
  {
    id: "ng-a3", band: 1,
    statement: <>A chain of five carbon atoms, and a star: one carbon in the middle with four around it. What&rsquo;s the sum of all distances for each? How many pairs lie exactly three steps apart?</>,
    answer: r`20,\ 16;\ \ 2,\ 0`, verify: "20, 16, 2, 0",
    solution: (
      <Solve
        idea={<>Every pair of atoms has a distance, the number of steps between them. Five atoms make <strong>10 pairs</strong>. Sort the pairs by how many steps apart they are, multiply, and add up.</>}
        steps={[
          { do: <>Chain: 4 pairs at 1, 3 at 2, 2 at 3, 1 at 4.</>, math: r`4\cdot1 + 3\cdot2 + 2\cdot3 + 1\cdot4 = 20` },
          { do: <>Star: 4 pairs with the middle, the 6 others are two steps apart.</>, math: r`4\cdot 1 + 6\cdot 2 = 16` },
          { do: <>Three steps apart.</>, math: r`2, \qquad 0` },
        ]}
        check={<>The chain is pentane and boils at 36&deg;, the star is 2,2-dimethylpropane and boils at 9.5&deg;. More distance, more heat.</>}
      />
    ),
  },
  {
    id: "ng-a4", band: 1,
    statement: <>Three people and three films. Ada likes 1 and 2, Ben likes 2 and 3, Cem likes 1, 2 and 3. How many three-step ways (person, film, other person, film) lead from Ada to film 3?</>,
    answer: r`3`, verify: "3",
    solution: (
      <Solve
        idea={<>Go over each <strong>other person who likes film 3</strong>. Each film that Ada shares with them gives one way.</>}
        steps={[
          { do: <>Ben likes film 3. In common with Ada: film 2.</>, math: r`1` },
          { do: <>Cem likes film 3. In common with Ada: films 1 and 2.</>, math: r`2` },
          { do: <>Together.</>, math: r`1 + 2 = 3` },
        ]}
        check={<>With tables, it&rsquo;s the place &ldquo;Ada, film 3&rdquo; in L &middot; L<sup>T</sup> &middot; L. Ways over Ada herself add nothing there, because she doesn&rsquo;t like film 3 yet.</>}
      />
    ),
  },
  {
    id: "ng-a5", band: 1, many: true,
    statement: <>Which of these are signs of <em>oversmoothing</em> (everyone ends up the same)?</>,
    options: opts(<>With 16 layers, the network is worse than with 2, on the training data as well.</>, <>The states of connected nodes hardly differ any more.</>, <>The network is excellent on the training data and poor on the test data.</>, <>Shortcuts around the layers help a lot.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Averaging too often makes the states alike. So look for things that follow from <strong>states without differences</strong>, and separate them from ordinary overfitting.</>}
        choices={[
          <>This is a sign. If all states are alike, the network can&rsquo;t even separate the examples it has seen.</>,
          <>This is a sign, and in fact it&rsquo;s the thing itself, measured directly on the states.</>,
          <>This isn&rsquo;t a sign. That&rsquo;s overfitting: there, the states differ more than enough.</>,
          <>This is a sign. With a shortcut, everybody keeps a part of what they were before the averaging.</>,
        ]}
        right="A, B, D"
        check={<>So the quickest test is to look at the training data. If it&rsquo;s bad there already, more regularisation certainly won&rsquo;t help.</>}
      />
    ),
  },
  {
    id: "ng-a6", band: 1,
    statement: <>A network has 3 rounds. In a forum, a post is 5 steps away from the question that started everything. Can the state of the post contain anything about the question? How many rounds would be needed, and how many if you add one node that&rsquo;s connected with everybody?</>,
    answer: r`5,\ 2`, verify: "5, 2",
    solution: (
      <Solve
        idea={<>News travels exactly <strong>one step per round</strong>. So count steps, first in the graph as it is, then with the additional node.</>}
        steps={[
          { do: <>Three rounds reach three steps far.</>, math: r`3 < 5 \;\Rightarrow\; \text{no}` },
          { do: <>At least as many rounds as steps.</>, math: r`5` },
          { do: <>With the node that knows everybody: question to node, node to post.</>, math: r`2` },
        ]}
        check={<>The detour has its price: everything passes through this one node. With 10,000 posts, not much of a single one is left there.</>}
      />
    ),
  },
  {
    id: "ng-b1", band: 2,
    statement: <>In a graph with two kinds, 60% of the nodes are of kind A and 40% of kind B. 55% of the links join the same kind. How many would you expect if links were drawn by lot (large graph)? Do links say anything about the kind here?</>,
    answer: r`0.52`, verify: "0.52",
    solution: (
      <Solve
        idea={<>A share of 55% means nothing by itself. Compare it with what <strong>pure chance</strong> would give: both ends A, or both ends B.</>}
        steps={[
          { do: <>Both A.</>, math: r`0.6\cdot 0.6 = 0.36` },
          { do: <>Both B.</>, math: r`0.4\cdot 0.4 = 0.16` },
          { do: <>Together.</>, math: r`0.36 + 0.16 = 0.52` },
        ]}
        check={<>55% against 52%: practically nothing. The neighbours say hardly anything here, and averaging would only stir. With 20 equally large groups, chance gives 5%, and then 55% would be a lot.</>}
      />
    ),
  },
  {
    id: "ng-b2", band: 2,
    statement: <>A post asks four real answers and four made-up links. Attention gives each real one the score 2 and each made-up one the score 0. What total weight do the four made-up ones get (three decimals)? What would it be with plain means?</>,
    answer: r`0.119,\ 0.5`, verify: "0.119, 0.5",
    solution: (
      <Solve
        idea={<>Within each group, all have the same weight. So compare 4e&sup2; with 4e&#8304;. The fours <strong>cancel out</strong>, and a sigmoid is left.</>}
        steps={[
          { do: <>The share of the made-up ones.</>, math: r`\frac{4e^0}{4e^2 + 4e^0} = \frac{1}{e^2 + 1} = \frac{1}{8.389} = 0.119` },
          { do: <>With means.</>, math: r`4/8 = 0.5` },
        ]}
        check={<>From one half to an eighth. But with 40 made-up links for 4 real ones, it would be 10/(e&sup2; + 10) = 0.575 again. Attention turns down, it doesn&rsquo;t switch off.</>}
      />
    ),
  },
  {
    id: "ng-b3", band: 2,
    statement: <>A tree in which everybody has 3 children. The leaves are 6 steps below the root, and each leaf holds one of 8 letters. How many leaves are there? How many bits of news would have to pass to the root, and how many bits must each of the root&rsquo;s 3 children carry?</>,
    answer: r`729,\ 2187,\ 729`, verify: "729, 2187, 729",
    solution: (
      <Solve
        idea={<>The number of leaves grows by a factor of 3 with each step. One of 8 letters is <strong>3 bits</strong>. And everything from a third of the tree has to pass through one child.</>}
        steps={[
          { do: <>Leaves.</>, math: r`3^6 = 729` },
          { do: <>Bits in total.</>, math: r`729\cdot\log_2 8 = 729\cdot 3 = 2187` },
          { do: <>Per child of the root.</>, math: r`2187/3 = 729` },
        ]}
        check={<>With a state of 32 numbers, each of them would have to hold 23 bits of news cleanly. Nobody learns that. And one more step makes it three times as much.</>}
      />
    ),
  },
  {
    id: "ng-b4", band: 2,
    statement: <>Links are to be predicted. The graph has 10,000 nodes and 50,000 edges. If you ask about <em>every</em> pair, how many pairs aren&rsquo;t linked? A model finds 90% of the true links and gives false alarms on 0.1% of the others. What share of its reports is right (three decimals)?</>,
    answer: r`49945000,\ 0.474`, verify: "49945000, 0.474",
    solution: (
      <Solve
        idea={<>Among all pairs, links are extremely <strong>rare</strong>. So even a tiny rate of false alarms gives very many of them.</>}
        steps={[
          { do: <>All pairs.</>, math: r`10{,}000\cdot 9{,}999/2 = 49{,}995{,}000` },
          { do: <>Not linked.</>, math: r`49{,}995{,}000 - 50{,}000 = 49{,}945{,}000` },
          { do: <>Right reports and false alarms.</>, math: r`45{,}000, \qquad 49{,}945` },
          { do: <>The share of right ones.</>, math: r`\frac{45{,}000}{45{,}000 + 49{,}945} = 0.474` },
        ]}
        check={<>In a test with as many &ldquo;no&rdquo; pairs as &ldquo;yes&rdquo; pairs, the same model would have a precision of 99.9%. So always ask how many &ldquo;no&rdquo; pairs a paper has drawn.</>}
      />
    ),
  },
  {
    id: "ng-b5", band: 2, many: true,
    statement: <>It&rsquo;s to be predicted, <em>on the day of opening</em>, whether an account belongs to a cheat. Which of these numbers mustn&rsquo;t be used?</>,
    options: opts(<>The number of complaints against accounts from the same device that existed before.</>, <>The number of payments in the first month.</>, <>The number of the account&rsquo;s neighbours in today&rsquo;s graph.</>, <>The country given when it was opened.</>),
    verify: "B, C",
    solution: (
      <Solve
        idea={<>For each number, ask: did it exist <strong>at the moment of the question</strong>, so on the day of opening? If not, it comes from the future.</>}
        choices={[
          <>This may be used. The older accounts and the complaints about them existed before this one was opened.</>,
          <>This mustn&rsquo;t be used. On the day of opening, nobody knows what will happen in the first month.</>,
          <>This mustn&rsquo;t be used. Today&rsquo;s graph contains links that only came about after the opening, and often because of the fraud.</>,
          <>This may be used. It&rsquo;s given at the opening itself, so it&rsquo;s known at the right moment.</>,
        ]}
        right="B, C"
        check={<>C is the most treacherous one, because it looks harmless. In graphs, time hides in every link.</>}
      />
    ),
  },
  {
    id: "ng-b6", band: 2,
    statement: <>Means over five splits. Without a graph: 50%. Words averaged over friends, then a straight classifier: 71%. Graph network: 72%, with a spread of 1.5 points between the splits. How many points does the graph bring, and how many the network on top? How large is the standard error of the network&rsquo;s mean (two decimals)?</>,
    answer: r`21,\ 1,\ 0.67`, verify: "21, 1, 0.67",
    solution: (
      <Solve
        idea={<>Compare only rows in which <strong>one single thing</strong> changes. From the first to the second row, the graph is added, from the second to the third, the learning between the rounds.</>}
        steps={[
          { do: <>The graph.</>, math: r`71 - 50 = 21` },
          { do: <>The network.</>, math: r`72 - 71 = 1` },
          { do: <>The standard error with five splits.</>, math: r`1.5/\sqrt5 = 0.67` },
        ]}
        check={<>One point is only one and a half standard errors. So the network&rsquo;s lead may be chance. The graph&rsquo;s 21 points certainly aren&rsquo;t.</>}
      />
    ),
  },
  {
    id: "ng-c1", band: 3,
    statement: <>In a network without triangles, everybody has exactly d friends. Without yourself, the table A has only zeros and ones. What&rsquo;s the trace of A&sup2;, and what&rsquo;s that of A&sup3;, for n = 20 nodes and d = 3?</>,
    answer: r`60,\ 0`, verify: "60, 0",
    solution: (
      <Solve
        idea={<>The place (i, j) in A<sup>k</sup> counts the <strong>ways of length k</strong> from i to j. The trace adds up the places (i, i), so the round trips.</>}
        steps={[
          { do: <>Round trips of length 2: to a friend and back. There are d of them per node.</>, math: r`20\cdot 3 = 60` },
          { do: <>Round trips of length 3 are exactly the triangles, and there are none.</>, math: r`0` },
        ]}
        check={<>In general, the trace of A&sup3; is six times the number of triangles: three starting points, two directions. That&rsquo;s a quick way to give each node its number of triangles, which a network that asks its neighbours can&rsquo;t find out by itself.</>}
      />
    ),
  },
  {
    id: "ng-c2", band: 3,
    statement: <>Two groups of 50 people. Within a group, two people are friends with probability 0.2, between the groups with probability 0.02. Everybody starts with a number that&rsquo;s +1 on average in group 1 and &minus;1 in group 2, with a variance of 4. You take the mean over the friends (without yourself). How many friends of each kind does somebody have on average? What&rsquo;s the mean of the friends&rsquo; numbers for somebody in group 1 (three decimals), and roughly what variance does it have (three decimals; take the average number of friends, and the variance 4 for each)?</>,
    answer: r`9.8,\ 1,\ 0.815,\ 0.37`, verify: "9.8, 1, 0.815, 0.370",
    solution: (
      <Solve
        idea={<>Averaging does two things: it <strong>pulls the middle</strong> a little towards the other group, and it <strong>shrinks the noise</strong> by the number of friends. Work out both.</>}
        steps={[
          { do: <>Friends in one&rsquo;s own group and in the other.</>, math: r`49\cdot 0.2 = 9.8, \qquad 50\cdot 0.02 = 1` },
          { do: <>The mean of their numbers.</>, math: r`\frac{9.8\cdot 1 + 1\cdot(-1)}{10.8} = 0.815` },
          { do: <>The variance of the mean of 10.8 independent numbers.</>, math: r`4/10.8 = 0.370` },
        ]}
        check={<>Before, the distance from 0 was 1 at a spread of 2, so half a spread. Now it&rsquo;s 0.815 at a spread of 0.61, so 1.34 spreads. That&rsquo;s the whole secret of why one round helps so much.</>}
      />
    ),
  },
  {
    id: "ng-c3", band: 3,
    statement: <>How many different graphs with 4 nodes are there if the nodes carry names? In how many ways can the nodes of a path A&ndash;B&ndash;C&ndash;D be numbered so that a <em>different</em> table comes out each time?</>,
    answer: r`64,\ 12`, verify: "64, 12",
    solution: (
      <Solve
        idea={<>Each of the 6 pairs is linked or not. For the path, count all orders, but two orders that are <strong>mirror images</strong> of each other give the same table.</>}
        steps={[
          { do: <>Pairs, and yes or no for each.</>, math: r`\binom42 = 6, \qquad 2^6 = 64` },
          { do: <>All orders of four nodes.</>, math: r`4! = 24` },
          { do: <>Reading the path backwards changes nothing.</>, math: r`24/2 = 12` },
        ]}
        check={<>So 12 of the 64 tables describe one and the same path. A plain network would have to learn each of them separately, a network that asks its friends needs only one.</>}
      />
    ),
  },
  {
    id: "ng-c4", band: 3,
    statement: <>Everybody keeps a share &alpha; of their start: <span style={{ whiteSpace: "nowrap" }}>z&prime; = &alpha;x + (1 &minus; &alpha;)Mz</span>, forever. x is an eigenvector of M with the eigenvalue &lambda;, so Mx = &lambda;x. By which factor is x multiplied in the end? Work it out for &alpha; = 0.1 with &lambda; = 1 and with &lambda; = 0.5 (three decimals).</>,
    answer: r`1,\ 0.182`, verify: "1, 0.182",
    solution: (
      <Solve
        idea={<>In the end, nothing changes any more: z&prime; = z. Since M only stretches x, z stays a <strong>multiple of x</strong>, z = c x. That gives an equation for c.</>}
        steps={[
          { do: <>Put z = c x into the rule.</>, math: r`c = \alpha + (1 - \alpha)\lambda c` },
          { do: <>Solve for c.</>, math: r`c = \frac{\alpha}{1 - (1 - \alpha)\lambda}` },
          { do: <>&lambda; = 1.</>, math: r`\frac{0.1}{1 - 0.9} = 1` },
          { do: <>&lambda; = 0.5.</>, math: r`\frac{0.1}{1 - 0.45} = 0.182` },
        ]}
        check={<>Without the share of the start (&alpha; = 0), everything with &lambda; &lt; 1 would disappear. With 10%, a fifth of the difference stays forever, no matter how many rounds. That&rsquo;s why it helps against everyone ending up the same.</>}
      />
    ),
  },
];
