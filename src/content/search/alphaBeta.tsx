import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import { GameDraw } from "@/components/gameDraw";
import type { Problem } from "@/components/Practice";

// Practice set for search-and-reasoning/alpha-beta-pruning. Recomputed in scripts/alg_cases/abeta.py, from the drawn trees.
const r = String.raw;

export const ALPHA_BETA_PROBLEMS: Problem[] = [
  {
    id: "ab-a1", band: 1,
    statement: <><p style={{ margin: "0 0 4px" }}>Search this tree with alpha-beta pruning, from left to right. What&rsquo;s the value of the game? How many of the seven ends do you look at?</p>
      <GameDraw t="A(B(2 7) C(5 9 6) D(4 8))" who={["max", "min"]} label="MAX at A; MIN at B with 2 and 7, at C with 5, 9 and 6, at D with 4 and 8" /></>,
    answer: r`5,\ \ 6`, verify: "5, 6",
    solution: (
      <Solve
        idea={<><strong>Alpha-beta</strong> is minimax with a memory. <M>{r`\alpha`}</M> is the best that MAX is already <strong>sure</strong> of. While you look at a MIN node, its value can only fall. As soon as it’s at <M>{r`\alpha`}</M> or below, MAX won’t go there, so the rest of it can be skipped.</>}
        steps={[
          { do: <>B: MIN sees 2 and 7 and takes the smaller. MAX is now sure of 2.</>, math: r`B = 2, \qquad \alpha = 2` },
          { do: <>C: the ends are 5, 9 and 6. None of them brings C down to 2, so all three are needed.</>, math: r`C = 5, \qquad \alpha = 5` },
          { do: <>D: the first end is 4. So D is worth 4 at most, and MAX already has 5. Skip the 8.</> },
          { do: <>Ends looked at, and the value.</>, math: r`2 + 3 + 1 = 6, \qquad 5`, why: <>In the order of the question: value 5, and 6 ends.</> },
        ]}
        check={<>Put any number in place of the 8: with 100, D is still 4. With −100 it’s even less. MAX takes C in every case. That’s why it was safe not to look.</>}
      />
    ),
  },
  {
    id: "ab-a2", band: 1,
    statement: <>The search enters a MIN node with <M>{r`\alpha = 4`}</M> and <M>{r`\beta = 9`}</M>. The node has five children. The first returns 7, the second 3. What&rsquo;s <M>{r`\beta`}</M> after the first child? And how many of the five are never looked at?</>,
    answer: r`7,\ \ 3`, verify: "7, 3",
    solution: (
      <Solve
        idea={<>A MIN node may only <strong>lower</strong> <M>{r`\beta`}</M>, the best that MIN is sure of here. <M>{r`\alpha`}</M> comes from above: it’s what MAX already has somewhere else. When <M>{r`\beta`}</M> falls to <M>{r`\alpha`}</M> or below, the window is closed, and nothing that follows can matter.</>}
        steps={[
          { do: <>At a MIN node, each child can lower <M>{r`\beta`}</M>. After the first it’s</>, math: r`\beta = \min(9, 7) = 7` },
          { do: <>The window is still open, since 7 is above 4. After the second child.</>, math: r`\beta = \min(7, 3) = 3 \le 4 = \alpha` },
          { do: <>Stop. Two of five children were looked at.</>, math: r`5 - 2 = 3` },
        ]}
        check={<>Say it as a story: MAX has an offer worth 4 elsewhere. Here MIN can already push it down to 3. So MAX won’t come here, whatever the other three children are worth.</>}
      />
    ),
  },
  {
    id: "ab-a3", band: 1, many: true,
    statement: <>Which are true about alpha-beta pruning?</>,
    options: opts(<>The value at the root is the same as with plain minimax.</>, <>How many ends it looks at depends on the order of the moves.</>, <>For every node that it has visited, it knows the exact minimax value.</>, <>Whatever numbers you write into the skipped ends, the value at the root stays the same.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Pruning skips only what <strong>can’t change the result at the root</strong>. But at the nodes where it stops early, it doesn’t know the exact value, only a limit. Keep these two apart.</>}
        choices={[
          <>Pruning leaves out only those parts that can’t change the result any more. So the value at the root is the same as with plain minimax, only found faster.</>,
          <>If a good move comes first, the window gets narrow early, and much can be skipped. If the bad ones come first, hardly anything can.</>,
          <>Where it stopped early, it only knows something like “at most 3”.</>,
          <>Nobody has looked at those numbers, and the result was certain all the same.</>,
        ]}
        right="A, B, D"
        check={<>So don’t read the numbers at cut nodes as values. If you want the true value of <strong>every</strong> first move, for example to rank them, you can’t cut at that level.</>}
      />
    ),
  },
  {
    id: "ab-a4", band: 1,
    statement: <>Every position has 4 moves, and the tree is 3 moves deep. How many ends does alpha-beta look at if the best move always comes first? And how many does minimax look at?</>,
    answer: r`19,\ \ 64`, verify: "19, 64",
    solution: (
      <Solve
        idea={<>Minimax looks at every end: <M>{r`b^m`}</M>. With the best order, alpha-beta needs only two proofs: one that MAX <strong>can</strong> get the value, and one that MIN can <strong>hold</strong> MAX to it. In a proof, one side shows one good move, and the other side must try all its moves.</>}
        steps={[
          { do: <>Minimax looks at every end: 4 choices on each of 3 levels.</>, math: r`4^3 = 64` },
          { do: <>Proof for MAX: MAX moves at levels 1 and 3 (one move), MIN at level 2 (all 4).</>, math: r`1 \cdot 4 \cdot 1 = 4` },
          { do: <>Proof for MIN: MAX tries all 4 at both of its levels, MIN answers with one.</>, math: r`4 \cdot 1 \cdot 4 = 16` },
          { do: <>One end belongs to both proofs. So take it away once.</>, math: r`16 + 4 - 1 = 19` },
        ]}
        check={<>The short formula gives the same: <M>{r`4^{\lceil 3/2 \rceil} + 4^{\lfloor 3/2 \rfloor} - 1 = 4^2 + 4^1 - 1 = 19`}</M>. That’s less than a third of the 64.</>}
      />
    ),
  },
  {
    id: "ab-a5", band: 1, many: true,
    statement: <>Compared with plain minimax on the same tree, which are true?</>,
    options: opts(<>With the worst order of moves, alpha-beta may look at every end.</>, <>Alpha-beta needs much more memory.</>, <>It may stop at a node as soon as <M>{r`\alpha = \beta`}</M>, and the value at the root is still right.</>, <>It never looks at more ends than minimax.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>Alpha-beta goes through the same tree, depth-first, in the same order. It only leaves some branches out. From this picture you can answer all four.</>}
        choices={[
          <>If each new move is a little better than the last, no window ever closes.</>,
          <>It goes depth-first as well, and only carries two more numbers along.</>,
          <>A result that merely <strong>equals</strong> what the other side is sure of changes nothing above.</>,
          <>It’s minimax with some branches left out, so never more.</>,
        ]}
        right="A, C, D"
        check={<>C is a convention. Some books cut only when <M>{r`\alpha > \beta`}</M>. The value is the same with both, but the number of ends can differ. So read the rule before you count.</>}
      />
    ),
  },
  {
    id: "ab-b1", band: 2,
    statement: <><p style={{ margin: "0 0 4px" }}>What&rsquo;s the value of the game, and how many of the ten ends does alpha-beta look at, from left to right?</p>
      <GameDraw t="A(B(D(4 8) E(6 9) F(2 5)) C(G(3 1) H(7 5)))" who={["max", "min"]} max={520} label="MAX at A, MIN at B and C, MAX below; D 4, 8; E 6, 9; F 2, 5; G 3, 1; H 7, 5" /></>,
    answer: r`5,\ \ 8`, verify: "5, 8",
    solution: (
      <Solve
        idea={<>Go through the tree from the left and keep the two numbers up to date. A MAX node stops when it has reached <M>{r`\beta`}</M> (MIN above won’t allow so much). A MIN node stops when it has fallen to <M>{r`\alpha`}</M> (MAX above has something better).</>}
        steps={[
          { do: <>D: 4 and 8, so 8. At B, MIN is sure of 8.</>, math: r`\beta = 8` },
          { do: <>E: first 6, which is below 8, so go on. Then 9. E is worth 9, no better for MIN.</> },
          { do: <>F: 2 and then 5, so 5. B is the smallest of 8, 9 and 5.</>, math: r`B = 5, \qquad \alpha = 5` },
          { do: <>G: 3 and 1, so 3. At C, MIN now has 3, less than 5. So C is out, and H is skipped with both ends.</> },
          { do: <>The value, and the ends: all except the two under H.</>, math: r`5, \qquad 10 - 2 = 8` },
        ]}
        check={<>Why couldn’t G stop after the 3? G is a MAX node, and its second end could have been something large, better than 5. Only when G is finished do you know that C is at most 3.</>}
      />
    ),
  },
  {
    id: "ab-b2", band: 2,
    statement: <><p style={{ margin: "0 0 4px" }}>MIN moves first here. What&rsquo;s the value of the game? And how many of the ten ends does alpha-beta look at?</p>
      <GameDraw t="A(B(7 2) C(9 1 4) D(5 6 8) E(3 8))" who={["min", "max"]} max={520} label="MIN at A; MAX at B with 7 and 2, at C with 9, 1 and 4, at D with 5, 6 and 8, at E with 3 and 8" /></>,
    answer: r`7,\ \ 8`, verify: "7, 8",
    solution: (
      <Solve
        idea={<>Here MIN stands at the root. So it’s <M>{r`\beta`}</M> that’s passed down: what MIN is already sure of. The MAX nodes below stop when they have too <strong>much</strong>: then MIN won’t go there.</>}
        steps={[
          { do: <>At B, MAX has 7 and 2 and takes the 7. So MIN is sure of at most</>, math: r`\beta = 7` },
          { do: <>C: the first end is 9, more than 7 already. Skip 1 and 4.</> },
          { do: <>D: 5, 6, and only the 8 is above 7. But then nothing is left to skip.</> },
          { do: <>At E, MAX has 3 and 8 and takes the 8. Both ends are looked at.</> },
          { do: <>MIN takes the smallest of 7, (at least 9), 8 and 8.</>, math: r`7, \qquad 2 + 1 + 3 + 2 = 8 \text{ ends}` },
        ]}
        check={<>Turn all signs round, and MIN becomes MAX: it’s the usual picture again. And with the 8 first in D and in E, only <M>{r`2 + 1 + 1 + 1 = 5`}</M> ends would have been needed.</>}
      />
    ),
  },
  {
    id: "ab-b3", band: 2, many: true,
    statement: <>You follow one path from the root downwards and note the window <M>{r`(\alpha, \beta)`}</M> with which each node is entered. Which are true?</>,
    options: opts(<>On the way down, <M>{r`\alpha`}</M> never falls.</>, <>On the way down, <M>{r`\beta`}</M> never rises.</>, <>A MAX node can raise <M>{r`\alpha`}</M>, and a MIN node can lower <M>{r`\beta`}</M>.</>, <>The window at the root can become empty, so that some first moves are skipped.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>A node gets a window from its parent, perhaps makes it smaller, and hands it on to its children. MAX can only raise <M>{r`\alpha`}</M>, MIN can only lower <M>{r`\beta`}</M>. So on the way down, a window can only shrink.</>}
        choices={[
          <><M>{r`\alpha`}</M> is the best that MAX is already sure of. On the way down it’s only ever replaced by something larger, or it’s passed on as it is. So it never falls.</>,
          <><M>{r`\beta`}</M> is the best that MIN is already sure of, and for MIN smaller is better. So it’s only ever replaced by something smaller, and it never rises.</>,
          <>MAX looks for something larger, so a MAX node can lift the lower limit <M>{r`\alpha`}</M>. MIN looks for something smaller, so a MIN node can lower the upper limit <M>{r`\beta`}</M>.</>,
          <>At a MAX root <M>{r`\beta`}</M> stays at infinity, because nobody above has an alternative. So every first move is at least entered.</>,
        ]}
        right="A, B, C"
        check={<>And on the way back <strong>up</strong>? A node hands back only its value, not its window. The parent still has its own <M>{r`\alpha`}</M> and <M>{r`\beta`}</M>. Forgetting this is a common mistake when you work by hand.</>}
      />
    ),
  },
  {
    id: "ab-b4", band: 2,
    statement: <><p style={{ margin: "0 0 4px" }}>How many of the eight ends does alpha-beta look at in this order? And how many at least, if you may first reorder the children of every node?</p>
      <GameDraw t="A(B(D(5 9) E(2 6)) C(F(1 3) G(7 4)))" who={["max", "min"]} max={470} label="MAX at A, MIN at B and C, MAX below; D 5, 9; E 2, 6; F 1, 3; G 7, 4" /></>,
    answer: r`6,\ \ 5`, verify: "6, 5",
    solution: (
      <Solve
        idea={<>The order decides how much is skipped. “Best first” means best for the one who <strong>moves</strong>: large values first at MAX, small ones first at MIN. First search the tree as it is, then in the best order.</>}
        steps={[
          { do: <>As it is. D: 5, 9, so 9. E: 2, 6, so 6. B is worth 6.</>, math: r`\alpha = 6, \qquad 4 \text{ ends}` },
          { do: <>F: 1, 3, so 3. C is at most 3, less than 6. G is skipped.</>, math: r`4 + 2 = 6` },
          { do: <>Best order. Put E in front of D, with the 6 first. E needs both ends (6 and 2). At D the 9 comes first, above 6, so the 5 is skipped.</>, math: r`3 \text{ ends}` },
          { do: <>At C, F still needs both ends, and G is skipped.</>, math: r`3 + 2 = 5` },
        ]}
        check={<>The formula for two moves everywhere and depth 3 gives the same: <M>{r`2^2 + 2^1 - 1 = 5`}</M>. So no order can do better.</>}
      />
    ),
  },
  {
    id: "ab-b5", band: 2,
    statement: <>With 10 moves in every position, a program can look at a million ends. How deep can plain minimax search? How many ends does alpha-beta look at with perfect order at twice that depth?</>,
    answer: r`6,\ \ 1{,}999{,}999`, verify: "6, 1999999",
    solution: (
      <Solve
        idea={<>Minimax looks at <M>{r`b^m`}</M> ends. With perfect order, alpha-beta needs about <M>{r`2 \cdot b^{m/2}`}</M>: the exponent is <strong>halved</strong>. So for the same work you can look nearly twice as deep.</>}
        steps={[
          { do: <>How deep does a million go?</>, math: r`10^m = 1000000 \quad\Rightarrow\quad m = 6` },
          { do: <>At depth 12, alpha-beta needs about two proofs of the size <M>{r`10^6`}</M>.</>, math: r`10^6 + 10^6 - 1 = 1999999` },
        ]}
        check={<>Without cuts, depth 12 would be <M>{r`10^{12}`}</M> ends, a million times a million. So for about twice the work, you see twice as far. That’s why good programs put so much effort into ordering their moves.</>}
      />
    ),
  },
  {
    id: "ab-b6", band: 2,
    statement: <>MAX moves first, then MIN, and the game is over. There are 4 first moves with 5 replies each. How many ends does alpha-beta look at in the best case, and how many in the worst?</>,
    answer: r`8,\ \ 20`, verify: "8, 20",
    solution: (
      <Solve
        idea={<>The <strong>first</strong> move has to be examined completely, because there’s nothing to compare it with. For each other move, one good reply may be enough to show that it’s worse. That’s the best case. In the worst case nothing is skipped.</>}
        steps={[
          { do: <>The first move: all 5 replies.</> },
          { do: <>The other three: one reply each in the best case.</>, math: r`5 + 3 \cdot 1 = 8` },
          { do: <>In the worst case nothing is skipped.</>, math: r`4 \cdot 5 = 20` },
        ]}
        check={<>The formula for two levels of different width: <M>{r`b_1 + b_2 - 1 = 4 + 5 - 1 = 8`}</M>. The worst case comes up if every new first move is better than all before it.</>}
      />
    ),
  },
  {
    id: "ab-b7", band: 2, many: true,
    statement: <>MAX moves first, then MIN, and the game is over. The search goes from left to right. Which are true, whatever the values are?</>,
    options: opts(<>All ends below the first move are looked at.</>, <>At least one end below every first move is looked at.</>, <>The last end below the last move is always skipped.</>, <>If the best first move comes first, and below every move the smallest end comes first, then only one end is looked at below each of the other moves.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Before the first move is finished, <M>{r`\alpha`}</M> is minus infinity, and nothing can be cut. After that, a MIN node stops when a reply is at <M>{r`\alpha`}</M> or below. So at least one reply is always needed, and with luck just one.</>}
        choices={[
          <>Before the first move is finished, MAX isn’t sure of anything, so <M>{r`\alpha`}</M> is minus infinity. There’s nothing to compare with, so nothing can be skipped.</>,
          <>Before the first reply, a move could still be worth anything.</>,
          <>If the last move is the best one, all its replies are needed to know its value.</>,
          <>The first reply is already no better than <M>{r`\alpha`}</M>. Stop at once.</>,
        ]}
        right="A, B, D"
        check={<>With A, B and D you can count the best case for any such tree without a formula: all ends of the first move, and one for each of the others.</>}
      />
    ),
  },
  {
    id: "ab-b8", band: 2,
    statement: <>Before, the root (a MAX node) has found a move worth 10. Now the search is at the next move, a MIN node, whose replies are worth 12, 15, 10, 3 and 1, in this order. How many of them are looked at if you stop as soon as <M>{r`\alpha \ge \beta`}</M>? And how many with a program that only stops when <M>{r`\alpha > \beta`}</M>?</>,
    answer: r`3,\ \ 4`, verify: "3, 4",
    solution: (
      <Solve
        idea={<>MAX is sure of 10, so <M>{r`\alpha = 10`}</M>. At the MIN node, <M>{r`\beta`}</M> is the smallest reply seen so far. Follow it, and look when each rule stops. The two rules differ only when <M>{r`\beta`}</M> is <strong>exactly</strong> 10.</>}
        steps={[
          { do: <>Follow <M>{r`\beta`}</M> from reply to reply.</>, why: <><RowTable cols="reply 12 15 10 3 1" rows="beta 12 12 10 3 1" /></> },
          { do: <>The first rule stops at 10, because 10 is not below 10 any more.</>, math: r`3 \text{ replies}` },
          { do: <>The second goes on, since 10 isn’t greater than 10. It stops at 3.</>, math: r`4 \text{ replies}` },
        ]}
        check={<>What do they report? The first “at most 10”, the second “at most 3”, and the truth is 1. All three say the same to MAX: no better than what you have. So stopping at equality is safe and saves work.</>}
      />
    ),
  },
  {
    id: "ab-c1", band: 3,
    statement: <>Every position has two moves, the game ends after four, and MAX moves first. The 16 ends have the values 1 to 16 <em>from right to left</em>, so the first end on the left is 16. How many ends does alpha-beta look at?</>,
    hints: [<span key="1">For which player is this order good, and for which one is it bad?</span>, <span key="2">MAX meets the best move first everywhere, MIN the worst. So a MIN node only stops when a bound from MAX has come first.</span>],
    answer: r`8`, verify: "8",
    technique: "in a sorted tree, one player always finds the best move first",
    solution: (
      <Solve
        idea={<>Four levels: MAX, MIN, MAX, MIN, and then the ends, 16 on the left down to 1 on the right. Do it quarter by quarter. In each quarter, a MAX node has two MIN nodes with two ends each.</>}
        steps={[
          { do: <>First quarter: 16 and 15 give 15. The next MIN node starts with 14, already below 15. Skip 13.</>, math: r`3 \text{ ends, worth } 15` },
          { do: <>Second quarter: 12 and 11 give 11. Then 10 is below 11. Skip 9.</>, math: r`3 \text{ ends, worth } 11` },
          { do: <>MIN takes the smaller for the left half. So MAX is sure of it at the root.</>, math: r`\min(15, 11) = 11, \qquad \alpha = 11` },
          { do: <>Third quarter: the 8 is below 11 at once, skip 7. The 6 is too, skip 5. This quarter is worth less than 11, so MIN could go there, and the whole right half is out.</>, math: r`2 \text{ ends}` },
          { do: <>Add the ends that were looked at in the first three quarters. The last quarter is skipped.</>, math: r`3 + 3 + 2 = 8` },
        ]}
        check={<>The best possible is <M>{r`2^2 + 2^2 - 1 = 7`}</M>, so this order is nearly perfect. In the other direction, from 1 to 16, each new thing is a little better than the last, and it takes 12.</>}
      />
    ),
  },
  {
    id: "ab-c2", band: 3,
    statement: <>A tree has two moves everywhere. It&rsquo;s searched with alpha-beta and perfect order, once with depth 9 and once with depth 10. How many ends does each search look at?</>,
    hints: [<span key="1">The formula has a rounded-up and a rounded-down half.</span>, <span key="2"><M>{r`2^5 + 2^4 - 1`}</M> for depth 9.</span>],
    answer: r`47,\ \ 63`, verify: "47, 63",
    technique: "each pair of levels costs only one factor",
    solution: (
      <Solve
        idea={<>Use the formula for perfect order: <M>{r`b^{\lceil m/2 \rceil} + b^{\lfloor m/2 \rfloor} - 1`}</M>. For an odd depth the two exponents differ by 1, for an even one they’re equal.</>}
        steps={[
          { do: <>Depth 9: the halves are 5 and 4.</>, math: r`2^5 + 2^4 - 1 = 32 + 16 - 1 = 47` },
          { do: <>For depth 10, both halves are 5.</>, math: r`2^5 + 2^5 - 1 = 32 + 32 - 1 = 63` },
        ]}
        check={<>Minimax needs 512 and 1,024: one level more doubles its work. Here it’s only a third more from 9 to 10, and from 10 to 11 (95 ends) a half more. Two levels <strong>together</strong> double it.</>}
      />
    ),
  },
  {
    id: "ab-c3", band: 3, many: true,
    statement: <>Alpha-beta has skipped an end <M>e</M>. Which conclusions are safe?</>,
    hints: [<span key="1">What exactly does the method promise about skipped ends?</span>, <span key="2">It skips an end without knowing its value. So it can&rsquo;t say anything about the value.</span>],
    options: opts(<>If the value of <M>e</M> were 1,000,000, the value of the game would still be the same.</>, <>If the value of <M>e</M> were −1,000,000, the value of the game would still be the same.</>, <>With another order of the moves, <M>e</M> would be skipped too.</>, <><M>e</M> is a bad end for the player who moves just above it.</>),
    verify: "A, B",
    technique: "skipped means irrelevant, not bad",
    solution: (
      <Solve
        idea={<>“Skipped” means: nobody needed to know the value. So whatever it is, the result stays. But that says nothing about how good the end is, and nothing about other orders.</>}
        choices={[
          <>The value wasn’t looked at, and the result was still certain.</>,
          <>The end was skipped because its value couldn’t change the result, whatever it was. That holds for −1,000,000 just as it does for any other number.</>,
          <>Put this end at the very front, and it’s the first thing that’s looked at.</>,
          <>Take a MIN node with the replies 2 and −50, when MAX is already sure of 5. After the 2 it stops. The −50 would have been wonderful for MIN. But MAX won’t come here.</>,
        ]}
        right="A, B"
        check={<>So it’s the node <strong>above</strong> that’s useless for one of the players, not the end. An end can be skipped although it’s the best in the whole tree for somebody.</>}
      />
    ),
  },
  {
    id: "ab-c4", band: 3,
    statement: <>The ends are only worth 1 (MAX has won) or 0 (MAX has lost). MAX moves first, then MIN, then MAX, and each has two moves, so there are 8 ends. A clever search may look at the ends in any order. How many does it need at least to prove that MAX can win? And how many to prove, in another tree, that MAX can&rsquo;t?</>,
    hints: [<span key="1">For a win, whose moves do you have to check completely?</span>, <span key="2">One good move for MAX at each of their turns, and all replies of MIN.</span>],
    answer: r`2,\ \ 4`, verify: "2, 4",
    technique: "with two values, one strategy is a complete proof",
    solution: (
      <Solve
        idea={<>A proof is a plan for one side: one move where that side is to move, and an answer to <strong>every</strong> move of the other side. So write 1 for your own levels and 2 for the other’s, and multiply.</>}
        steps={[
          { do: <>MAX can win. MAX moves first and third, MIN second.</>, math: r`1 \cdot 2 \cdot 1 = 2` },
          { do: <>MAX can’t win. Now it’s MIN’s plan: all of MAX’s moves must be answered.</>, math: r`2 \cdot 1 \cdot 2 = 4` },
        ]}
        check={<>In general you need both proofs, and they share one end: <M>{r`2 + 4 - 1 = 5`}</M>. Here one side is enough, because nothing is better than a win: if MAX has a plan for 1, nobody has to show that it can’t be more.</>}
      />
    ),
  },
];
