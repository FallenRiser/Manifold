import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<>Two variables are connected if some way between them is <strong>open</strong>. A <strong>chain</strong> (→ →) and a <strong>fork</strong> (← →) are open as long as nobody looks at the middle. A <strong>collider</strong> (→ ←) is closed, until you see it or something below it.</>}
        choices={[
          <>That’s a chain, and its middle B is unseen. What A tells you passes through B on to C. So they aren’t independent.</>,
          <>That’s a fork: B is the common cause. As long as B is unseen, A tells you something about B, and so about C. So they aren’t independent.</>,
          <>B is a collider, and nothing is seen. Two causes that only share an unseen effect say nothing about each other. So they’re independent.</>,
          <>The same collider. D hangs below it, but nobody has seen D. Closed.</>,
        ]}
        right="C, D"
        check={<>Without anything seen there’s a quick rule: two variables are connected exactly if one is above the other, or something is above both. In C and D neither is the case.</>}
      />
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
      <Solve
        idea={<>Seeing the middle turns everything round. A chain and a fork are now <strong>closed</strong>: once you know the middle, one end tells you nothing more about the other. A collider is now <strong>open</strong>. And a direct arrow can’t be closed at all.</>}
        choices={[
          <>The way is a chain, A → B → C, and its middle B is seen. If you already know B, A tells you nothing more about C. So they’re independent.</>,
          <>The way is a fork: B is the common cause of A and C. Once you know the cause, one effect tells you nothing more about the other. So they’re independent.</>,
          <>Here B is a collider, and it’s seen. If you know the effect, its two causes become linked: one of them can explain it. So they aren’t independent.</>,
          <>There’s an arrow straight from A to C. Nothing stands in the middle of it.</>,
        ]}
        right="A, B"
        check={<>Think of C as an alarm with two possible causes. If you know that it rang, and one cause is ruled out, the other becomes more likely. That’s the connection.</>}
      />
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
      <Solve
        idea={<>A and B meet at C, so C is a collider. D hangs below it. Check for each claim which ways there are, and whether what’s seen opens or closes them.</>}
        choices={[
          <>The only way from A to B goes over the collider C. Neither C nor D below it is seen, so it’s closed. So the graph promises independence.</>,
          <>C is a collider: the arrows from A and B meet there. If you see the effect C, its two causes become linked: if one didn’t happen, the other gets more likely. So no independence is promised.</>,
          <>D is below the collider, and seeing it opens the collider as well.</>,
          <>The way is A → C → D, a chain, and its middle is seen. Closed.</>,
        ]}
        right="A, D"
        check={<>Picture two causes of an alarm C, and a neighbour D who calls when it rings. The call alone (C) already links the two causes. But if you know about the alarm itself, the call tells you nothing new (D).</>}
      />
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
      <Solve
        idea={<>The <strong>Markov blanket</strong> of X is everything that touches X closely: its parents, its children, and the <strong>other parents of its children</strong>. If you know all of these, nothing else tells you anything new about X.</>}
        steps={[
          { do: <>Parents: A. Children: C and E.</> },
          { do: <>Other parents of the children: B also points at C. E has no other parent.</>, math: r`A, \ C, \ E, \ B \quad\Rightarrow\quad 4` },
          { do: <>Everybody else is outside the blanket: D, F and G. That’s</>, math: r`3` },
        ]}
        check={<>Isn’t F close to X as well? It’s a grandchild. It only tells you about E and B, and both are known. And why must B be in? C is seen, and it’s a collider for X and B, so without B the way stays open.</>}
      />
    ),
  },
  {
    id: "ds-a5", band: 1, many: true,
    statement: <>In which cases does the information connect two things that were independent before?</>,
    options: opts(<>Two dice are thrown. You learn their sum.</>, <>A car doesn&rsquo;t start. Its battery may be empty, and so may its tank.</>, <>A mother and a father each have or don&rsquo;t have a gene. You learn that the father has brown shoes.</>, <>You compare only people who won a scholarship, given for good marks or for good sport.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Two independent causes with a common result: as soon as you <strong>see the result</strong>, the causes tell you something about each other. So look in each case for a common result that’s been seen.</>}
        choices={[
          <>The sum is the result of both dice. If it’s 7 and one shows 2, the other shows 5.</>,
          <>The silent engine is the result of battery or tank. If the battery is fine, the tank becomes more suspicious.</>,
          <>Brown shoes aren’t a result of the two genes. Nothing gets connected.</>,
          <>The scholarship is the result of marks or sport. Among the winners, someone with bad marks is surely good at sport.</>,
        ]}
        right="A, B, D"
        check={<>D is the hard one to notice, because nobody seems to have <strong>looked</strong> at a result. The choice of the people was the look. That’s how many wrong conclusions in studies come about.</>}
      />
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
      <Solve
        idea={<>List the ways from A to E. There’s only one. Write down for each node on it whether it’s a collider. The way is open only if <strong>every</strong> node lets through: seen colliders (or something seen below), unseen chains and forks.</>}
        steps={[
          { do: <>The way: A → B ← C → D → F ← E. Colliders: B and F. The others, C and D, are a fork and a chain.</> },
        ]}
        choices={[
          <>Nothing is seen, so both colliders, B and F, are closed. One closed node would be enough. So A and E are independent.</>,
          <>Seeing F opens the collider at F. But the collider at B is still unseen, so it’s closed. One closed node closes the whole way, and A and E are independent.</>,
          <>B and F are open, C and D are unseen. Everything is open.</>,
          <>B and F are open, but C is seen, and a seen fork is closed.</>,
        ]}
        right="A, B, D"
        check={<>One closed node is enough to close the whole way. And D shows something surprising: seeing <strong>more</strong> can cut things apart again. More information doesn’t mean more connection.</>}
      />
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
      <Solve
        idea={<>Find the collider first: D, with the parents A and B. Everything hangs on it. Then count the pairs, once with D unseen and once with D seen.</>}
        steps={[
          { do: <>Nothing seen: D separates A and C on one side from B and E on the other. D and F hang below both sides, so they’re connected with everybody.</>, math: r`2 \cdot 2 = 4` },
          { do: <>D seen: now the collider is open, and the two sides are connected. So no independent pair is left among A, B, C and E.</> },
          { do: <>But F hangs on D alone. With D known, F tells nothing about the others.</>, math: r`F \text{ with } A, B, C, E \quad\Rightarrow\quad 4` },
        ]}
        check={<>The two groups of pairs have nothing in common. One look has turned the picture round: what was apart is connected, and what was connected is apart.</>}
      />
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
      <Solve
        idea={<>List all ways from X to Y: the chain over M, the fork over Z, and the collider at K. To separate X and Y, <strong>every</strong> way must be closed. The first two are closed by looking, the third by <strong>not</strong> looking.</>}
        choices={[
          <>Seeing M closes the chain, and seeing Z closes the fork. K is a collider and isn’t seen, so that way is closed too. All three are shut.</>,
          <>Seeing M and Z closes the chain and the fork. But K is a collider between X and Y, and seeing it <strong>opens</strong> that way. So X and Y aren’t independent.</>,
          <>Seeing Z closes the fork. But the chain X → M → Y still stands open, because nobody looks at M. So X and Y aren’t independent.</>,
          <>T is only a child of Z. Seeing it does no harm and isn’t needed.</>,
        ]}
        right="A, D"
        check={<>“Keep everything fixed that you can measure” is bad advice. B measures more than A, and spoils it. Which variables to control for, only the arrows can tell you.</>}
      />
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
      <Solve
        idea={<>Two graphs promise the same if they have the same <strong>lines</strong> and the same <strong>colliders</strong> (two arrows that meet, with no line between their starting points). So for each arrow ask: does turning it create or destroy a collider?</>}
        steps={[
          { do: <>There’s one collider: C, with the parents B and D.</> },
        ]}
        choices={[
          <>Now B points at A, and A at F. A chain in place of a fork. No collider appears.</>,
          <>Now F points at A, and A points at B. That’s a chain, and no new collider has appeared. So the graph promises the same as before.</>,
          <>Now B and C are joined the other way round, so only D still points at C. The collider at C has disappeared, and with it a promise.</>,
          <>Then E points at C too. Next to B and D it’s a new parent, so new colliders appear.</>,
        ]}
        right="A, B"
        check={<>Test D with a promise: the original says that E and D are independent, given C. With E as a parent of C, seeing C would <strong>connect</strong> them. So the promise is broken.</>}
      />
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
      <Solve
        idea={<>Find out from the numbers which independence holds. Then see which graphs promise only that. To test “A and C independent, given B”, compare the share of C with and without A, separately for each value of B.</>}
        steps={[
          { do: <>First the rows with B. Compare the share of C with A and without A.</>, math: r`\frac{30}{40} = \frac34, \qquad \frac{15}{20} = \frac34` },
          { do: <>Without B.</>, math: r`\frac{2}{10} = \frac15, \qquad \frac{6}{30} = \frac15`, why: <>The same with and without A. So A and C are independent, given B.</> },
          { do: <>And without looking at B?</>, math: r`\frac{32}{50} = 0.64, \qquad \frac{21}{50} = 0.42`, why: <>Not independent.</> },
        ]}
        choices={[
          <>A chain with B in its middle promises that A and C are independent, given B. The numbers agree with that.</>,
          <>A fork with B in the middle promises the same as the chain in A: A and C are independent once B is known. The numbers agree with that.</>,
          <>It promises that A and C are independent <strong>without</strong> B. The numbers contradict that.</>,
          <>That’s the chain in the other direction. Its middle is B again, so it also promises “independent, given B”, and nothing else.</>,
        ]}
        right="A, B, D"
        check={<>Three different stories fit one table: A causes B causes C, or the other way round, or B causes both. The numbers alone can’t say which way the arrows go.</>}
      />
    ),
  },
  {
    id: "ds-b6", band: 2, many: true,
    statement: <>Which are true in every Bayesian network?</>,
    options: opts(<>Given its parents, a variable is independent of all variables that aren&rsquo;t below it.</>, <>Given its children, a variable is independent of all others.</>, <>Given its Markov blanket, a variable is independent of all others.</>, <>Two variables without an arrow between them are independent.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Two rules hold in every such network. <strong>Given its parents</strong>, a variable is independent of everything that isn’t below it. <strong>Given its Markov blanket</strong>, it’s independent of everything else. Compare each sentence with these.</>}
        choices={[
          <>That’s the first rule from above. The parents pass on everything that comes from further up, so nothing else up there or beside it can tell you more.</>,
          <>The parents still matter. And seeing a child even connects the variable with the child’s other parents.</>,
          <>That’s the second rule from above. The blanket is the parents, the children and the children’s other parents. Together they cut off every way to the rest of the network.</>,
          <>Rain and being late have no arrow between them, only a way over the traffic. And rain does make being late more likely.</>,
        ]}
        right="A, C"
        check={<>D becomes right with an addition: “given a suitable set”. For two variables without an arrow there’s always one that separates them, for example the parents of the lower one.</>}
      />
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
      <Solve
        idea={<>First list all ways that visit nothing twice, whatever the direction of the arrows. Then test each: E is seen. As a link in a chain, a seen E <strong>closes</strong>. But E lies below D, so where two arrows meet at D, a seen E <strong>opens</strong>.</>}
        steps={[
          { do: <>A splits to B and C, and F has the parents C and E.</>, math: r`\begin{gathered}A \to C \to F\\ A \to B \to D \to E \to F\\ A \to C \to D \to E \to F\\ A \to B \to D \leftarrow C \to F\end{gathered}`, why: <><MathBlock tight>{r`4`}</MathBlock></> },
          { do: <>The first doesn’t touch E. Open.</> },
          { do: <>The second and the third run through E, which is seen. Closed.</> },
          { do: <>In the last, two arrows meet at D, and E below it is seen. Open.</>, math: r`2` },
        ]}
        check={<>The same look at E closes two ways and opens one. To separate A from F you’d see C and E: then the first and the last are closed at C.</>}
      />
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
      <Solve
        idea={<>The hidden state changes from day to day: S → T → V. Each reading depends only on the state of its own day. So T is the only <strong>door</strong> between the first day and the third.</>}
        choices={[
          <>From X to Z every way goes over S, T and V. T is seen: closed.</>,
          <>Y is only a hint about T. The way over S, T, V stays open.</>,
          <>The only way from S to V goes over T: S → T → V. T is seen, and a seen middle of a chain closes the way.</>,
          <>The only way from S to Y goes over T: S → T → Y. T is seen, so the way is closed.</>,
        ]}
        right="A, C, D"
        check={<>B is the important one in practice: today’s reading doesn’t replace all earlier ones, because it doesn’t tell you the state for certain. So such models keep a <strong>belief</strong> about the hidden state, which contains all readings.</>}
      />
    ),
  },
  {
    id: "ds-c1", band: 3,
    statement: <>Ten variables in a chain, <M>{r`X_1 \to X_2 \to \dots \to X_{10}`}</M>. How many pairs of the others are independent, given <M>{r`X_4`}</M>? And how many of the remaining eight, given <M>{r`X_4`}</M> and <M>{r`X_7`}</M>?</>,
    hints: [<span key="1">Don&rsquo;t go through the pairs. What does the chain look like once <M>{r`X_4`}</M> is taken out?</span>, <span key="2">It falls into pieces. Two variables in different pieces are independent.</span>],
    answer: r`18,\ \ 21`, verify: "18, 21",
    technique: "a seen variable cuts the chain, so count the pairs across the cut",
    solution: (
      <Solve
        idea={<>In a chain, seeing one variable cuts it in two. Variables in <strong>different</strong> pieces are independent, those in the same piece aren’t. So count the pairs from different pieces.</>}
        steps={[
          { do: <>Given variable 4: three on the left, six on the right.</>, math: r`3 \cdot 6 = 18` },
          { do: <>Given 4 and 7: the pieces are 1 to 3, 5 and 6, and 8 to 10.</>, math: r`3 \cdot 2 + 3 \cdot 3 + 2 \cdot 3 = 6 + 9 + 6 = 21` },
        ]}
        check={<>The other way round: 8 variables have <M>{r`\frac{8 \cdot 7}{2} = 28`}</M> pairs. Within the pieces there are <M>{r`3 + 1 + 3 = 7`}</M>. And <M>{r`28 - 7 = 21`}</M>.</>}
      />
    ),
  },
  {
    id: "ds-c2", band: 3,
    statement: <>Twelve causes that have nothing to do with each other all point at one result. How many pairs of causes are independent, given the result? And if a thirteenth variable is added, a parent of all twelve causes, how many pairs of causes are independent, given that parent but <em>not</em> the result?</>,
    hints: [<span key="1">What does one look at a collider do to its parents, however many there are?</span>, <span key="2">For the second: list the two kinds of way between two causes, over the top and over the bottom.</span>],
    answer: r`0,\ \ 66`, verify: "0, 66",
    technique: "one look ties all parents together",
    solution: (
      <Solve
        idea={<>All twelve arrows meet at the result: a collider for every two causes. Seen, it connects them all. In the second case there’s also a common parent on top: a fork, closed when it’s seen. Look at both ways between two causes.</>}
        steps={[
          { do: <>The result is seen: every pair is connected.</>, math: r`0` },
          { do: <>With the parent seen and the result <strong>not</strong>: the way over the top is a seen fork, closed. The way over the bottom is an unseen collider, closed too. So every pair is independent.</>, math: r`\binom{12}{2} = \frac{12 \cdot 11}{2} = 66` },
        ]}
        check={<>If you see the parent <strong>and</strong> the result, it’s 0 again: the bottom way is open then. So the same 66 pairs are either all independent or all connected, depending on one look.</>}
      />
    ),
  },
  {
    id: "ds-c3", band: 3,
    statement: <>A star: one variable <M>M</M> in the centre, and six others, each joined to <M>M</M> by one line. In how many ways can the six lines get a direction? And in how many of those does the graph promise that every two outer variables are independent, given <M>M</M>?</>,
    hints: [<span key="1">What must not happen at <M>M</M>, if looking at it is to separate the others?</span>, <span key="2">Two arrows must not meet there. How many arrows may point at <M>M</M>?</span>],
    answer: r`64,\ \ 7`, verify: "64, 7",
    technique: "forbid the collider, and count what's left",
    solution: (
      <Solve
        idea={<>Each line can point in or out: two choices for each. When M is seen, two arrows that <strong>arrive</strong> at M make a collider and connect their starting points. So count the graphs with at most one arriving arrow.</>}
        steps={[
          { do: <>Each of the six lines can point two ways.</>, math: r`2^6 = 64` },
          { do: <>No arrow arrives: 1 way. Exactly one arrives: 6 ways, one for each line.</>, math: r`1 + 6 = 7` },
        ]}
        check={<>These seven graphs have the same lines and no collider, so they promise the same, as they should. In general, a tree with <M>{r`n`}</M> variables and no collider has <M>{r`n`}</M> versions: one for each choice of the variable on top. Here <M>{r`n = 7`}</M>.</>}
      />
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
      <Solve
        idea={<>There’s only one way: A ← U → Z ← V → B. In its middle is a collider, Z, and on both sides a fork, U and V. Left alone it’s closed. Each option either keeps it closed or opens it.</>}
        choices={[
          <>The collider Z is unseen, so it’s closed. There’s no other way from A to B. So nothing gets through.</>,
          <>Z is seen, so it’s open. U and V are unseen, so they’re open too. The way is open.</>,
          <>Seeing Z opens the collider. But U is the middle of a fork, and it’s seen, so it’s closed. One closed node is enough.</>,
          <>Seeing Z opens the collider. But V is the middle of a fork, and it’s seen, so it’s closed. One closed node is enough.</>,
        ]}
        right="A, C, D"
        check={<>Z is connected with A and with B, so it looks like something you should control for. Doing so (option B) makes you find a connection that isn’t an effect. Only the arrows tell you that you shouldn’t.</>}
      />
    ),
  },
];
