import { Solve } from "@/components/Solve";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// One round of asking friends, with small graphs. Recomputed in scripts/alg_cases/friendround.py.
const r = String.raw;

export const ROUND_PROBLEMS: Problem[] = [
  {
    id: "nf-a1", band: 1,
    statement: <>A path of four people, A&ndash;B&ndash;C&ndash;D, with the numbers 8, 0, 4, 2. Everybody takes the mean of themselves and their friends. What are the four numbers after one round?</>,
    answer: r`4,\ 4,\ 2,\ 3`, verify: "4, 4, 2, 3",
    solution: (
      <Solve
        idea={<>Go through the people one by one. For each, write down their own number and those of their friends, and divide by <strong>how many numbers that is</strong>. All of them use the <em>old</em> numbers, even if their neighbour has already been worked out.</>}
        steps={[
          { do: <>A has one friend, B.</>, math: r`(8 + 0)/2 = 4` },
          { do: <>B has two friends, A and C.</>, math: r`(0 + 8 + 4)/3 = 4` },
          { do: <>C has B and D.</>, math: r`(4 + 0 + 2)/3 = 2` },
          { do: <>D has only C.</>, math: r`(2 + 4)/2 = 3` },
        ]}
        check={<>All the new numbers lie between the smallest and the largest old one, 0 and 8. With means, it can never be otherwise.</>}
      />
    ),
  },
  {
    id: "nf-a2", band: 1,
    statement: <>The same path with the same numbers 8, 0, 4, 2. Now everybody adds up instead, themselves included. What do you get after one round, and what does B get after two?</>,
    answer: r`8,\ 12,\ 6,\ 6;\ \ 26`, verify: "8, 12, 6, 6, 26",
    solution: (
      <Solve
        idea={<>The same sums as before, only <strong>without dividing</strong>. For the second round, take the results of the first one as the new starting numbers.</>}
        steps={[
          { do: <>Round one.</>, math: r`8 + 0,\ \ 0 + 8 + 4,\ \ 4 + 0 + 2,\ \ 2 + 4 \;=\; 8, 12, 6, 6` },
          { do: <>B in round two: own number, A and C.</>, math: r`12 + 8 + 6 = 26` },
        ]}
        check={<>The largest number has grown from 8 to 12 to 26. That goes on with each round, and fastest for those with many friends.</>}
      />
    ),
  },
  {
    id: "nf-a3", band: 1,
    statement: <>i has 3 friends, j has 7, and the two are friends. Both count themselves as well. With what weight does i hear j in a GCN? And with what weight if i simply takes the mean? (As fractions; for the first one, simplify the root.)</>,
    answer: r`\tfrac{\sqrt2}{8},\ \tfrac14`, verify: "sqrt(2)/8, 1/4",
    solution: (
      <Solve
        idea={<>A GCN divides by the root of <strong>both</strong> numbers of friends, the mean only by one&rsquo;s own. Don&rsquo;t forget to count yourself.</>}
        steps={[
          { do: <>The numbers, self included.</>, math: r`d_i = 4, \qquad d_j = 8` },
          { do: <>GCN.</>, math: r`\frac{1}{\sqrt{4\cdot 8}} = \frac{1}{\sqrt{32}} = \frac{1}{4\sqrt2} = \frac{\sqrt2}{8}` },
          { do: <>Mean.</>, math: r`\frac{1}{4}` },
        ]}
        check={<>&radic;2/8 = 0.177, so less than 0.25. j talks to more people than i does, so it&rsquo;s heard a little more quietly.</>}
      />
    ),
  },
  {
    id: "nf-a4", band: 1,
    statement: <>A network on a graph has two layers: from 100 numbers to 16, then from 16 to 7 kinds. Each layer has one matrix and offsets, as in a GCN. How many weights does it have? How many with 2,000 nodes instead of 1,000?</>,
    answer: r`1735,\ 1735`, verify: "1735, 1735",
    solution: (
      <Solve
        idea={<>The matrix belongs to the <strong>layer</strong>, not to the nodes. So count it as in an ordinary network: inputs times outputs, plus one offset per output.</>}
        steps={[
          { do: <>First layer.</>, math: r`100\cdot 16 + 16 = 1616` },
          { do: <>Second layer.</>, math: r`16\cdot 7 + 7 = 119` },
          { do: <>Together, for any number of nodes.</>, math: r`1616 + 119 = 1735` },
        ]}
        check={<>With SAGE, which has a second matrix for the friends in each layer, there would be 1,600 + 112 more. That doesn&rsquo;t depend on the number of nodes, either.</>}
      />
    ),
  },
  {
    id: "nf-a5", band: 1, many: true,
    statement: <>Which ways of putting the friends&rsquo; numbers together give the same result, no matter in which order you list the friends?</>,
    options: opts(<>The sum.</>, <>The first number minus the last one.</>, <>The largest.</>, <>The three numbers written one after the other, times a matrix.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>A circle of friends has no first and no last. So try it out: swap two friends in the list and see whether the <strong>result changes</strong>.</>}
        choices={[
          <>This works. 2 + 5 + 1 is the same as 5 + 1 + 2, in any order you like.</>,
          <>This doesn&rsquo;t work. If you list the friends the other way round, the sign of the result flips.</>,
          <>This works. The largest number stays the largest, wherever it stands in the list.</>,
          <>This doesn&rsquo;t work. Each place in the list has its own weights, so it matters who stands where.</>,
        ]}
        right="A, C"
        check={<>The mean and attention without places would work as well. Both are sums in the end, one with equal weights, one with weights that depend on the contents.</>}
      />
    ),
  },
  {
    id: "nf-b1", band: 2,
    statement: <>A triangle A, B, C, and D is attached to C. Starting numbers: only D has a 12, all the others 0. Means with yourself included. What number does A have after two rounds? What share of the 12 is that?</>,
    answer: r`1,\ \tfrac{1}{12}`, verify: "1, 1/12",
    solution: (
      <Solve
        idea={<>News travels one step per round. From D to A, it&rsquo;s two steps, so only the <strong>shortest way</strong> over C counts here. At each stop, it gets divided by how many people the listener asks.</>}
        steps={[
          { do: <>Round one: C asks itself, A, B and D.</>, math: r`(0 + 0 + 0 + 12)/4 = 3` },
          { do: <>A and B have only heard zeros so far.</>, math: r`0` },
          { do: <>Round two: A asks itself, B and C.</>, math: r`(0 + 0 + 3)/3 = 1` },
          { do: <>The share.</>, math: r`1/12 = \tfrac14\cdot\tfrac13` },
        ]}
        check={<>The share is the product of the two divisions, 1/4 and 1/3. With more steps and more friends, it quickly becomes tiny. That&rsquo;s why news from far away gets lost.</>}
      />
    ),
  },
  {
    id: "nf-b2", band: 2,
    statement: <>A node has the state z = (1, 0) after the matrix. It asks itself and two friends with z = (0, 1) and z = (2, 0). The scores are the dot products of its own z with each of the three. What weights does the softmax give (three decimals), and what&rsquo;s the first number of its new state (three decimals)?</>,
    answer: r`0.245,\ 0.090,\ 0.665;\ \ 1.575`, verify: "0.245, 0.090, 0.665, 1.575",
    solution: (
      <Solve
        idea={<>It&rsquo;s attention, only over the friends: scores, e to the power of them, divide by the sum. The new state is the <strong>mixture</strong> of the three z with these weights.</>}
        steps={[
          { do: <>The scores: with itself, with the first friend, with the second.</>, math: r`1,\ \ 0,\ \ 2` },
          { do: <>Softmax. The sum is 2.718 + 1 + 7.389 = 11.107.</>, math: r`0.245,\ \ 0.090,\ \ 0.665` },
          { do: <>The first number of the mixture.</>, math: r`0.245\cdot 1 + 0.090\cdot 0 + 0.665\cdot 2 = 1.575` },
        ]}
        check={<>A plain mean would give (1 + 0 + 2)/3 = 1. The friend with the longest arrow in the same direction pulls the most here.</>}
      />
    ),
  },
  {
    id: "nf-b3", band: 2,
    statement: <>A star: one node in the middle with 4 friends, who have no other friends. Means with yourself included. The middle starts with 1, all the others with 0. What numbers do the middle and an outer node have after one round, and after two?</>,
    answer: r`\tfrac15,\ \tfrac12;\ \ \tfrac{11}{25},\ \tfrac{7}{20}`, verify: "1/5, 1/2, 11/25, 7/20",
    solution: (
      <Solve
        idea={<>All four outer nodes always have the <strong>same</strong> number, because they&rsquo;re in the same situation. So you need only two numbers, m for the middle and a for the outside.</>}
        steps={[
          { do: <>The rules.</>, math: r`m' = \frac{m + 4a}{5}, \qquad a' = \frac{a + m}{2}` },
          { do: <>Round one, from m = 1 and a = 0.</>, math: r`m = \tfrac15, \qquad a = \tfrac12` },
          { do: <>Round two.</>, math: r`m = \frac{\tfrac15 + 2}{5} = \tfrac{11}{25}, \qquad a = \frac{\tfrac12 + \tfrac15}{2} = \tfrac{7}{20}` },
        ]}
        check={<>The two are already moving closer: 0.44 and 0.35. In the end, both reach 5/13 = 0.385, the share of the middle in all friendships (5 of 5 + 4 &middot; 2).</>}
      />
    ),
  },
  {
    id: "nf-b4", band: 2,
    statement: <>Everybody in a network has 30 friends, and nobody has any in common. How many people do you need for one answer with 3 rounds (yourself included)? How many if everybody asks only 10, then 5, then 5 of them?</>,
    answer: r`26131,\ 311`, verify: "26131, 311",
    solution: (
      <Solve
        idea={<>Go outwards ring by ring. From the second ring on, everybody has only 29 <strong>new</strong> friends, because one of the 30 is the person you came from.</>}
        steps={[
          { do: <>The rings, if you ask everybody.</>, math: r`30,\quad 30\cdot 29 = 870,\quad 870\cdot 29 = 25{,}230` },
          { do: <>With yourself.</>, math: r`1 + 30 + 870 + 25{,}230 = 26{,}131` },
          { do: <>With drawing lots.</>, math: r`1 + 10 + 50 + 250 = 311` },
        ]}
        check={<>84 times fewer. In real networks, friends of friends overlap a lot, so the first number would be smaller there, and the saving, too.</>}
      />
    ),
  },
  {
    id: "nf-b5", band: 2,
    statement: <>Two nodes with their bags of friends&rsquo; numbers: P has the friends 1, 1, 2, 2 and Q has the friends 1, 2. For which of sum, mean and largest do P and Q look alike? How large is the sum for each?</>,
    answer: r`\text{mean and largest};\ \ 6,\ 3`, verify: "6, 3",
    solution: (
      <Solve
        idea={<>Work out all three for both bags and compare. The question behind it: does this way of putting together notice <strong>how many</strong> there are of each?</>}
        steps={[
          { do: <>Mean: equal.</>, math: r`6/4 = 1.5, \qquad 3/2 = 1.5` },
          { do: <>Largest: equal.</>, math: r`2, \qquad 2` },
          { do: <>Sum: different.</>, math: r`1 + 1 + 2 + 2 = 6, \qquad 1 + 2 = 3` },
        ]}
        check={<>P&rsquo;s bag is Q&rsquo;s bag twice over. The mean sees only shares, the largest sees only whether something occurs. Only the sum counts.</>}
      />
    ),
  },
  {
    id: "nf-c1", band: 3,
    statement: <>A triangle and a single edge, so two islands: A, B, C all connected with each other, D&ndash;E. Starting numbers A = 6, B = 0, C = 3, D = 10, E = 0. Means with yourself included, forever. Where does each island end up?</>,
    answer: r`3,\ 5`, verify: "3, 5",
    solution: (
      <Solve
        idea={<>On an island, everybody ends up at the same number: the mean of the starting numbers, weighted with the <strong>number of friends</strong> (self included). Between islands, nothing gets across.</>}
        steps={[
          { do: <>In the triangle, everybody has 3 friends, self included. So all count the same.</>, math: r`(6 + 0 + 3)/3 = 3` },
          { do: <>On the edge, both have 2.</>, math: r`(10 + 0)/2 = 5` },
        ]}
        check={<>Here it&rsquo;s even true after a single round, because everybody asks their whole island at once: A becomes (6 + 0 + 3)/3 = 3 right away.</>}
      />
    ),
  },
  {
    id: "nf-c2", band: 3,
    statement: <>A path of three, A&ndash;B&ndash;C, means with yourself included. Which weights do the three starting numbers have in the common number at the end? What&rsquo;s the second-largest eigenvalue (in size) of the matrix that takes the means? And after how many rounds has the part of the differences that belongs to it shrunk below one thousandth?</>,
    answer: r`\tfrac27, \tfrac37, \tfrac27;\ \ \tfrac12,\ 10`, verify: "2/7, 3/7, 2/7, 1/2, 10",
    solution: (
      <Solve
        idea={<>The weights at the end are the <strong>numbers of friends</strong> divided by their sum. How fast you get there depends on the second-largest eigenvalue: each round multiplies the differences by it.</>}
        steps={[
          { do: <>Friends, self included: 2, 3, 2.</>, math: r`\tfrac27,\ \tfrac37,\ \tfrac27` },
          { do: <>Eigenvalues. The vector (1, 0, &minus;1) is halved, since A and C each ask themselves and B.</>, math: r`M(1, 0, -1)^{\top} = (\tfrac12, 0, -\tfrac12)^{\top} \;\Rightarrow\; \lambda = \tfrac12` },
          { do: <>The third one from the trace.</>, math: r`\tfrac12 + \tfrac13 + \tfrac12 = \tfrac43 = 1 + \tfrac12 + \lambda_3 \;\Rightarrow\; \lambda_3 = -\tfrac16` },
          { do: <>How many rounds?</>, math: r`(\tfrac12)^n < \tfrac{1}{1000} \;\Rightarrow\; n = 10 \quad (2^{10} = 1024)` },
        ]}
        check={<>The weights add up to 1. And applied to them from the left, the matrix changes nothing: for A, 2/7 &middot; &frac12; + 3/7 &middot; &#8531; = 1/7 + 1/7 = 2/7.</>}
      />
    ),
  },
  {
    id: "nf-c3", band: 3,
    statement: <>Colour refinement on a path of five nodes. Everybody begins with the same colour. How many different colours are there after one round, after two, and at the end?</>,
    answer: r`2,\ 3,\ 3`, verify: "2, 3, 3",
    solution: (
      <Solve
        idea={<>A new colour stands for the pair &ldquo;my colour and the bag of my friends&rsquo; colours&rdquo;. Two nodes keep the same colour as long as <strong>nothing distinguishes</strong> what they&rsquo;ve heard. On the path, the two ends are mirror images of each other.</>}
        steps={[
          { do: <>Round one: the ends have one friend, the three in the middle have two.</>, math: r`1, 2, 2, 2, 1 \;\to\; 2 \text{ colours}` },
          { do: <>Round two: nodes 2 and 4 have an end as a friend, node 3 doesn&rsquo;t.</>, math: r`1, 2, 3, 2, 1 \;\to\; 3 \text{ colours}` },
          { do: <>After that, nothing new comes along: mirror images can&rsquo;t be told apart.</>, math: r`3` },
        ]}
        check={<>With n nodes on a path, there are at most n/2 colours, rounded up. Here that&rsquo;s 3.</>}
      />
    ),
  },
  {
    id: "nf-c4", band: 3,
    statement: <>In a town, everybody has 5 friends, and each friend is of the same kind with probability h, independently. You ask your friends for their kind and go with the majority. How likely are you right about yourself with h = 0.8, and with h = 0.2 (three decimals)? What should you do at h = 0.2?</>,
    answer: r`0.942,\ 0.058`, verify: "0.942, 0.058",
    solution: (
      <Solve
        idea={<>The number of friends of your own kind follows a binomial distribution with n = 5 and p = h, and the majority is right if there are <strong>at least 3</strong> of them.</>}
        steps={[
          { do: <>h = 0.8: three, four or five of your own kind.</>, math: r`10\cdot 0.8^3\cdot 0.2^2 + 5\cdot 0.8^4\cdot 0.2 + 0.8^5` },
          { do: <>Work it out.</>, math: r`0.2048 + 0.4096 + 0.3277 = 0.942` },
          { do: <>h = 0.2: the same with the roles swapped.</>, math: r`1 - 0.942 = 0.058` },
          { do: <>So at h = 0.2, take the opposite of the majority.</>, math: r`1 - 0.058 = 0.942` },
        ]}
        check={<>Friends of the opposite kind are just as informative as friends of the same kind. Only at h = 0.5 do they say nothing: there, the majority is right in exactly half of the cases.</>}
      />
    ),
  },
];
