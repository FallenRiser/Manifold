import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import { Ind, NetDraw } from "@/components/netDraw";
import type { Problem } from "@/components/Practice";

// Practice set for search-and-reasoning/independence-from-a-graph. Recomputed in scripts/alg_cases/dsep.py, from the graphs as drawn.
const r = String.raw;

export const BLOCKED_PROBLEMS: Problem[] = [
  {
    id: "ds-a1", band: 1, many: true,
    statement: <>Nothing is seen. In which of these graphs are <M>A</M> and <M>C</M> independent?</>,
    options: opts(
      <NetDraw key="a" net="A; B|A; C|B" rows="A . B . C" gap={48} label="A to B to C" />,
      <NetDraw key="b" net="B; A|B; C|B" rows="A . B . C" gap={48} label="B to A and to C" />,
      <NetDraw key="c" net="A; C; B|AC" rows="A . B . C" gap={48} label="A and C to B" />,
      <NetDraw key="d" net="A; C; B|AC; D|B" rows="A . B . C / . . D . ." gap={48} label="A and C to B, B to D" />,
    ),
    verify: "C, D",
    solution: (
      <>
        <p>In C and D, two arrows meet at <M>B</M>, and neither <M>B</M> nor anything below it is seen. That blocks the only way.</p>
        <p><strong>A</strong> is a chain and <strong>B</strong> a fork. Both let things through as long as nobody looks at the middle.</p>
        <p><strong>Check:</strong> without anything seen, two variables are connected exactly if one is above the other, or something is above both.</p>
      </>
    ),
  },
  {
    id: "ds-a2", band: 1, many: true,
    statement: <>Now <M>B</M> is seen. In which of these graphs are <M>A</M> and <M>C</M> independent, given <M>B</M>?</>,
    options: opts(
      <NetDraw key="a" net="A; B|A; C|B" rows="A . B . C" gap={48} seen={["B"]} label="A to B to C, B is seen" />,
      <NetDraw key="b" net="B; A|B; C|B" rows="A . B . C" gap={48} seen={["B"]} label="B to A and to C, B is seen" />,
      <NetDraw key="c" net="A; C; B|AC" rows="A . B . C" gap={48} seen={["B"]} label="A and C to B, B is seen" />,
      <NetDraw key="d" net="A; B|A; C|AB" rows="A . . . C / . . B . ." gap={48} seen={["B"]} label="A to B, and A and B to C, B is seen" />,
    ),
    verify: "A, B",
    solution: (
      <>
        <p>A chain and a fork are cut by looking at the middle.</p>
        <p><strong>C</strong>: the collider opens when it&rsquo;s seen. <strong>D</strong>: there&rsquo;s a direct arrow from <M>A</M> to <M>C</M>. Nothing stands in the middle of it, so nothing can block it.</p>
        <p><strong>Check:</strong> two variables with an arrow between them are never made independent by the graph, whatever is seen.</p>
      </>
    ),
  },
  {
    id: "ds-a3", band: 1, many: true,
    statement: <>
      What does this graph promise?
      <NetDraw net="A; B; C|AB; D|C" rows="A . B / . C . / . D ." label="A and B point at C, and C at D" />
    </>,
    options: opts(<Ind key="a" of="A B" />, <Ind key="b" of="A B | C" />, <Ind key="c" of="A B | D" />, <Ind key="d" of="A D | C" />),
    verify: "A, D",
    solution: (
      <>
        <p>A: the arrows meet at <M>C</M>, and nobody has looked. D: <M>{r`A \to C \to D`}</M> is a chain, cut by <M>C</M>.</p>
        <p><strong>B</strong> and <strong>C</strong>: seeing the collider, or something below it, connects its parents.</p>
        <p><strong>Check:</strong> think of <M>A</M> and <M>B</M> as two causes of an alarm, and <M>D</M> as a neighbour who calls when it rings.</p>
      </>
    ),
  },
  {
    id: "ds-a4", band: 1,
    statement: <>
      How many variables are in the Markov blanket of <M>X</M>? And how many others could you delete without losing anything about <M>X</M>, once you know the blanket?
      <NetDraw net="A; B; X|A; C|XB; D|B; E|X; F|EB; G|C" rows=". A . B . / . X . . D / E . C . . / F . G . ." tone={(v) => (v === "X" ? "warm" : undefined)} label="A points at X. X and B point at C, X at E, E and B at F, B at D, and C at G" />
    </>,
    answer: r`4,\ \ 3`, verify: "4, 3",
    solution: (
      <>
        <p>Parent: <M>A</M>. Children: <M>C</M> and <M>E</M>. The other parent of <M>C</M>: <M>B</M>. That makes 4. The rest: <M>D</M>, <M>F</M> and <M>G</M>.</p>
        <p><strong>Check:</strong> <M>F</M> is a grandchild. It only tells you about <M>E</M> and <M>B</M>, and both are known.</p>
      </>
    ),
  },
  {
    id: "ds-a5", band: 1, many: true,
    statement: <>In which cases does the information connect two things that were independent before?</>,
    options: opts(<>Two dice are thrown. You learn their sum.</>, <>A car doesn&rsquo;t start. Its battery may be empty, and so may its tank.</>, <>A mother and a father each have or don&rsquo;t have a gene. You learn that the father has brown shoes.</>, <>You compare only people who won a scholarship, given for good marks or for good sport.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>In A, B and D you see a common result: the sum, the silent engine, the scholarship. If the sum is 7 and one die shows 2, the other shows 5. Before, it could have been anything.</p>
        <p><strong>C</strong>: shoes aren&rsquo;t a result of both genes. Nothing gets connected.</p>
        <p><strong>Check:</strong> D is the hard one to notice, because nobody <em>looked</em> at a result. The choice of the people was the look.</p>
      </>
    ),
  },
  {
    id: "ds-b1", band: 2, many: true,
    statement: <>
      Which of these does the graph promise?
      <NetDraw net="A; C; B|AC; D|C; E; F|DE" rows="A . C . E / . B . D . / . . . . F" label="A and C point at B, C points at D, D and E point at F" />
    </>,
    options: opts(<Ind key="a" of="A E" />, <Ind key="b" of="A E | F" />, <Ind key="c" of="A E | B F" />, <Ind key="d" of="A E | B C F" />),
    verify: "A, B, D",
    solution: (
      <>
        <p>The only way is <M>{r`A \to B \leftarrow C \to D \to F \leftarrow E`}</M>. It has two colliders, <M>B</M> and <M>F</M>. Both must be open, and <M>C</M> and <M>D</M> must be unseen, for the way to be open.</p>
        <p>A: both colliders block. B: <M>F</M> is open, and <M>B</M> still blocks. D: both colliders are open, but the fork <M>C</M> is seen and blocks.</p>
        <p><strong>C</strong>: now everything is open.</p>
        <p><strong>Check:</strong> D shows that seeing more can cut things apart again. More information doesn&rsquo;t mean more connection.</p>
      </>
    ),
  },
  {
    id: "ds-b2", band: 2,
    statement: <>
      Six variables, so 15 pairs. How many pairs are independent if nothing is seen? And if <M>D</M> is seen, how many of the 10 pairs among the other five are independent?
      <NetDraw net="A; B; C|A; D|AB; E|B; F|D" rows=". A . B . / C . D . E / . . F . ." label="A points at C and D, B at D and E, and D at F" />
    </>,
    answer: r`4,\ \ 4`, verify: "4, 4",
    solution: (
      <>
        <p>Nothing seen: two groups that only meet in the collider <M>D</M>. On the one side <M>A</M> and <M>C</M>, on the other <M>B</M> and <M>E</M>: <M>{r`2 \cdot 2 = 4`}</M> pairs. <M>D</M> and <M>F</M> are connected with everybody.</p>
        <p><M>D</M> seen: now the two sides are connected with each other. But <M>F</M> hangs on <M>D</M> alone and gets cut off from all four others: 4 pairs.</p>
        <p><strong>Check:</strong> the first group of pairs and the second have nothing in common. One look has turned the picture round.</p>
      </>
    ),
  },
  {
    id: "ds-b3", band: 2, many: true,
    statement: <>
      Which sets, once seen, make <M>X</M> and <M>Y</M> independent?
      <NetDraw net="Z; X|Z; M|X; Y|ZM; K|XY; T|Z" rows=". Z . T / X M Y . / . K . ." words="" label="Z points at X, Y and T. X points at M, and M at Y. X and Y point at K" gap={76} />
    </>,
    options: opts(<><M>M</M> and <M>Z</M></>, <><M>M</M>, <M>Z</M> and <M>K</M></>, <><M>Z</M> alone</>, <><M>M</M>, <M>Z</M> and <M>T</M></>),
    verify: "A, D",
    solution: (
      <>
        <p>Three ways: the chain over <M>M</M>, the fork over <M>Z</M>, and the collider <M>K</M>. The first two must be cut by looking, and the third by <em>not</em> looking.</p>
        <p><strong>B</strong> opens <M>K</M>. <strong>C</strong> leaves the chain open. In D, <M>T</M> is superfluous and does no harm.</p>
        <p><strong>Check:</strong> &ldquo;keep everything fixed that you can measure&rdquo; is bad advice. B measures more than A, and spoils it.</p>
      </>
    ),
  },
  {
    id: "ds-b4", band: 2, many: true,
    statement: <>
      Which arrows can you turn round, <em>one at a time</em>, without changing any promise of the graph?
      <NetDraw net="A; B|A; D; C|BD; E|C; F|A" rows="F . A . D / . B . . . / . . C . . / . . E . ." label="A points at F and B, B and D point at C, C points at E" />
    </>,
    options: opts(<M>{r`A \to B`}</M>, <M>{r`A \to F`}</M>, <M>{r`B \to C`}</M>, <M>{r`C \to E`}</M>),
    verify: "A, B",
    solution: (
      <>
        <p>The lines stay the same, so look at the colliders. There&rsquo;s one, at <M>C</M>, with the parents <M>B</M> and <M>D</M>. Turning <M>{r`A \to B`}</M> or <M>{r`A \to F`}</M> creates no new one and destroys none.</p>
        <p><strong>C</strong>: the collider would be gone. <strong>D</strong>: a third arrow would arrive at <M>C</M>, and <M>E</M> would become a new cause next to <M>B</M> and <M>D</M>.</p>
        <p><strong>Check:</strong> the original promises that <M>E</M> and <M>D</M> are independent, given <M>C</M>. With <M>E</M> as a parent of <M>C</M>, it&rsquo;s exactly the other way round.</p>
      </>
    ),
  },
  {
    id: "ds-b5", band: 2, many: true,
    statement: <>
      100 cases, counted by <M>A</M>, <M>B</M> and <M>C</M>. Which graphs promise nothing that these numbers contradict?
      <MathBlock>{r`\begin{array}{cc|cc} & & C & \neg C \\ \hline B & A & 30 & 10 \\ B & \neg A & 15 & 5 \\ \neg B & A & 2 & 8 \\ \neg B & \neg A & 6 & 24 \end{array}`}</MathBlock>
    </>,
    options: opts(<M>{r`A \to B \to C`}</M>, <M>{r`A \leftarrow B \to C`}</M>, <M>{r`A \to B \leftarrow C`}</M>, <M>{r`A \leftarrow B \leftarrow C`}</M>),
    verify: "A, B, D",
    solution: (
      <>
        <p>With <M>B</M>, <M>C</M> is yes in 3 of 4 cases, with and without <M>A</M> (30 of 40, 15 of 20). Without <M>B</M>, it&rsquo;s 1 of 5 in both rows. So <M>A</M> and <M>C</M> are independent, given <M>B</M>. A, B and D promise exactly that.</p>
        <p><strong>C</strong> promises that <M>A</M> and <M>C</M> are independent <em>without</em> <M>B</M>. But <M>C</M> is yes in 32 of 50 cases with <M>A</M>, and in 21 of 50 without.</p>
        <p><strong>Check:</strong> three different stories, one table. The numbers can&rsquo;t say which way the arrows go.</p>
      </>
    ),
  },
  {
    id: "ds-b6", band: 2, many: true,
    statement: <>Which are true in every Bayesian network?</>,
    options: opts(<>Given its parents, a variable is independent of all variables that aren&rsquo;t below it.</>, <>Given its children, a variable is independent of all others.</>, <>Given its Markov blanket, a variable is independent of all others.</>, <>Two variables without an arrow between them are independent.</>),
    verify: "A, C",
    solution: (
      <>
        <p>A and C are the two rules of the page.</p>
        <p><strong>B</strong>: the parents still matter, and seeing the children even connects it with their other parents. <strong>D</strong>: rain and being late have no arrow between them, and rain makes being late more likely.</p>
        <p><strong>Check:</strong> D would be right with the addition &ldquo;given a suitable set&rdquo;. For two variables without an arrow, there&rsquo;s always one that separates them, for example the parents of the lower one.</p>
      </>
    ),
  },
  {
    id: "ds-b7", band: 2,
    statement: <>
      How many ways are there from <M>A</M> to <M>F</M>, if nothing may be visited twice? And if only <M>E</M> is seen, how many of them are open?
      <NetDraw net="A; B|A; C|A; D|BC; E|D; F|CE" rows=". A . . / B . C . / . D . F / . . E ." label="A points at B and C, both at D, D at E, and C and E at F" />
    </>,
    answer: r`4,\ \ 2`, verify: "4, 2",
    solution: (
      <>
        <MathBlock>{r`\begin{array}{l|l} A \to C \to F & \text{open} \\ A \to B \to D \to E \to F & \text{blocked} \\ A \to C \to D \to E \to F & \text{blocked} \\ A \to B \to D \leftarrow C \to F & \text{open} \end{array}`}</MathBlock>
        <p><M>E</M> blocks the second and the third. In the last one, two arrows meet at <M>D</M>. <M>E</M> lies below it and is seen, so it&rsquo;s open.</p>
        <p><strong>Check:</strong> the same look at <M>E</M> closes two ways and opens one. To separate <M>A</M> from <M>F</M>, see <M>C</M> and <M>E</M>.</p>
      </>
    ),
  },
  {
    id: "ds-b8", band: 2, many: true,
    statement: <>
      A machine is in some state on three days, <M>S</M>, <M>T</M> and <M>V</M>. Each day a sensor gives a reading: <M>X</M>, <M>Y</M> and <M>Z</M>. Which are promised?
      <NetDraw net="S; T|S; V|T; X|S; Y|T; Z|V" rows="S . T . V / X . Y . Z" gap={52} label="S to T to V, and an arrow from each of them down to X, Y and Z" />
    </>,
    options: opts(<Ind key="a" of="X Z | T" />, <Ind key="b" of="X Z | Y" />, <Ind key="c" of="S V | T" />, <Ind key="d" of="S Y | T" />),
    verify: "A, C, D",
    solution: (
      <>
        <p><M>T</M> is the only door between the first day and the rest. Once it&rsquo;s seen, everything on its left is cut off from everything on its right, and from <M>Y</M>.</p>
        <p><strong>B</strong>: the reading <M>Y</M> only gives a hint about <M>T</M>. The way over <M>S</M>, <M>T</M> and <M>V</M> stays open.</p>
        <p><strong>Check:</strong> that&rsquo;s why such models keep a belief about the hidden state, and don&rsquo;t just look at the latest reading. All old readings still count.</p>
      </>
    ),
  },
  {
    id: "ds-c1", band: 3,
    statement: <>Ten variables in a chain, <M>{r`X_1 \to X_2 \to \dots \to X_{10}`}</M>. How many pairs of the others are independent, given <M>{r`X_4`}</M>? And how many of the remaining eight, given <M>{r`X_4`}</M> and <M>{r`X_7`}</M>?</>,
    hints: [<span key="1">Don&rsquo;t go through the pairs. What does the chain look like once <M>{r`X_4`}</M> is taken out?</span>, <span key="2">It falls into pieces. Two variables in different pieces are independent.</span>],
    answer: r`18,\ \ 21`, verify: "18, 21",
    technique: "a seen variable cuts the chain, so count the pairs across the cut",
    solution: (
      <>
        <p>3 variables on the left, 6 on the right: <M>{r`3 \cdot 6 = 18`}</M>.</p>
        <p>With two cuts, the pieces have 3, 2 and 3 variables: <M>{r`3 \cdot 2 + 3 \cdot 3 + 2 \cdot 3 = 21`}</M>.</p>
        <p><strong>Check:</strong> the other way round: 8 variables have 28 pairs, and within the pieces there are <M>{r`3 + 1 + 3 = 7`}</M>.</p>
      </>
    ),
  },
  {
    id: "ds-c2", band: 3,
    statement: <>Twelve causes that have nothing to do with each other all point at one result. How many pairs of causes are independent, given the result? And if a thirteenth variable is added, a parent of all twelve causes, how many pairs of causes are independent, given that parent but <em>not</em> the result?</>,
    hints: [<span key="1">What does one look at a collider do to its parents, however many there are?</span>, <span key="2">For the second: list the two kinds of way between two causes, over the top and over the bottom.</span>],
    answer: r`0,\ \ 66`, verify: "0, 66",
    technique: "one look ties all parents together",
    solution: (
      <>
        <p>Every two causes meet at the result. Seen, it connects all of them at once: 0.</p>
        <p>With the common parent seen, the way over the top is a closed fork. The way over the bottom is a collider that nobody has seen. Both blocked, for all <M>{r`\tbinom{12}2 = 66`}</M> pairs.</p>
        <p><strong>Check:</strong> given both the parent and the result, it would be 0 again.</p>
      </>
    ),
  },
  {
    id: "ds-c3", band: 3,
    statement: <>A star: one variable <M>M</M> in the centre, and six others, each joined to <M>M</M> by one line. In how many ways can the six lines get a direction? And in how many of those does the graph promise that every two outer variables are independent, given <M>M</M>?</>,
    hints: [<span key="1">What must not happen at <M>M</M>, if looking at it is to separate the others?</span>, <span key="2">Two arrows must not meet there. How many arrows may point at <M>M</M>?</span>],
    answer: r`64,\ \ 7`, verify: "64, 7",
    technique: "forbid the collider, and count what's left",
    solution: (
      <>
        <p><M>{r`2^6 = 64`}</M> directions in all. If two arrows arrive at <M>M</M>, their starting points get connected once <M>M</M> is seen. So at most one may arrive: none (1 way), or exactly one (6 ways).</p>
        <p><strong>Check:</strong> the seven graphs promise the same, as they should: same lines, no collider. In general, a tree with <M>n</M> variables and no collider has <M>n</M> versions, one for each choice of the starting point.</p>
      </>
    ),
  },
  {
    id: "ds-c4", band: 3, many: true,
    statement: <>
      You want to know whether <M>A</M> has any effect on <M>B</M>. There&rsquo;s no arrow, so the honest answer is no, and your comparison should show that <M>A</M> and <M>B</M> are independent. Which sets can you keep fixed without spoiling it?
      <NetDraw net="U; V; A|U; Z|UV; B|V" rows="U . . . V / . . Z . . / A . . . B" gap={58} label="U points at A and Z, V points at Z and B" />
    </>,
    hints: [<span key="1">There&rsquo;s only one way from <M>A</M> to <M>B</M>. Which pattern does it have at <M>Z</M>?</span>, <span key="2">A collider. It&rsquo;s closed by itself, and looking at it opens it. What can close the way again?</span>],
    options: opts(<>nothing</>, <><M>Z</M></>, <><M>Z</M> and <M>U</M></>, <><M>Z</M> and <M>V</M></>),
    verify: "A, C, D",
    technique: "looking at more can do harm",
    solution: (
      <>
        <p>The way is <M>{r`A \leftarrow U \to Z \leftarrow V \to B`}</M>. Left alone, it&rsquo;s blocked at <M>Z</M>. In C and D, <M>Z</M> is open, but a seen fork blocks instead.</p>
        <p><strong>B</strong>: <M>Z</M> is seen and open, <M>U</M> and <M>V</M> are unseen and open. Now you find a connection that isn&rsquo;t an effect.</p>
        <p><strong>Check:</strong> <M>Z</M> is connected with <M>A</M> and with <M>B</M>, so it looks like something you should control for. Only the arrows tell you that you shouldn&rsquo;t.</p>
      </>
    ),
  },
];
