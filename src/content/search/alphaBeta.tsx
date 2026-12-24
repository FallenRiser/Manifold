import { M, MathBlock } from "@/components/Math";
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
      <>
        <p>B is worth 2, so <M>{r`\alpha = 2`}</M>. At C nothing gets below that, so all three ends are needed: 5, and now <M>{r`\alpha = 5`}</M>. At D the first end is 4. MIN has less than 5 already, so the 8 is skipped.</p>
        <p><strong>Check:</strong> D is worth at most 4, whatever stands in the place of the 8. MAX prefers C.</p>
      </>
    ),
  },
  {
    id: "ab-a2", band: 1,
    statement: <>The search enters a MIN node with <M>{r`\alpha = 4`}</M> and <M>{r`\beta = 9`}</M>. The node has five children. The first returns 7, the second 3. What&rsquo;s <M>{r`\beta`}</M> after the first child? And how many of the five are never looked at?</>,
    answer: r`7,\ \ 3`, verify: "7, 3",
    solution: (
      <>
        <p>MIN lowers <M>{r`\beta`}</M> to 7. With the second child it falls to 3, which is below <M>{r`\alpha = 4`}</M>. So the search stops, and the other three children are skipped.</p>
        <p><strong>Check:</strong> somewhere above, MAX already has a way to get 4. Here MAX would get 3 at most, so MAX will never come here.</p>
      </>
    ),
  },
  {
    id: "ab-a3", band: 1, many: true,
    statement: <>Which are true about alpha-beta pruning?</>,
    options: opts(<>The value at the root is the same as with plain minimax.</>, <>How many ends it looks at depends on the order of the moves.</>, <>For every node that it has visited, it knows the exact minimax value.</>, <>Whatever numbers you write into the skipped ends, the value at the root stays the same.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A and D say the same thing in two ways: only what can&rsquo;t matter is skipped. B: good moves at the beginning give a narrow window early.</p>
        <p><strong>C</strong>: where it stops early, it only knows a limit, such as &ldquo;at most 3&rdquo;. That&rsquo;s enough to turn away.</p>
        <p><strong>Check:</strong> so don&rsquo;t read the numbers at cut nodes as values. If you need the true value of every first move, you can&rsquo;t cut at that level.</p>
      </>
    ),
  },
  {
    id: "ab-a4", band: 1,
    statement: <>Every position has 4 moves, and the tree is 3 moves deep. How many ends does alpha-beta look at if the best move always comes first? And how many does minimax look at?</>,
    answer: r`19,\ \ 64`, verify: "19, 64",
    solution: (
      <>
        <MathBlock>{r`4^{\lceil 3/2 \rceil} + 4^{\lfloor 3/2 \rfloor} - 1 = 16 + 4 - 1 = 19, \qquad 4^3 = 64.`}</MathBlock>
        <p><strong>Check:</strong> 16 ends show that one side can&rsquo;t do better, 4 that the other can&rsquo;t, and one end belongs to both proofs.</p>
      </>
    ),
  },
  {
    id: "ab-a5", band: 1, many: true,
    statement: <>Compared with plain minimax on the same tree, which are true?</>,
    options: opts(<>With the worst order of moves, alpha-beta may look at every end.</>, <>Alpha-beta needs much more memory.</>, <>It may stop at a node as soon as <M>{r`\alpha = \beta`}</M>, and the value at the root is still right.</>, <>It never looks at more ends than minimax.</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A: if every new move is a little better than the last, no window ever closes. C: a result that only equals what the other side is sure of doesn&rsquo;t change anything above. D: it&rsquo;s minimax with some branches left out.</p>
        <p><strong>B</strong>: it goes depth-first as well, and only carries two more numbers along.</p>
        <p><strong>Check:</strong> C is a convention. Some books cut only when <M>{r`\alpha > \beta`}</M>. The value is the same, but the number of ends can differ.</p>
      </>
    ),
  },
  {
    id: "ab-b1", band: 2,
    statement: <><p style={{ margin: "0 0 4px" }}>What&rsquo;s the value of the game, and how many of the ten ends does alpha-beta look at, from left to right?</p>
      <GameDraw t="A(B(D(4 8) E(6 9) F(2 5)) C(G(3 1) H(7 5)))" who={["max", "min"]} max={520} label="MAX at A, MIN at B and C, MAX below; D 4, 8; E 6, 9; F 2, 5; G 3, 1; H 7, 5" /></>,
    answer: r`5,\ \ 8`, verify: "5, 8",
    solution: (
      <>
        <ul>
          <li>D: 8, so <M>{r`\beta = 8`}</M> at B. E: first 6, still below 8, then 9. That&rsquo;s no better for MIN. F: 2, then 5, so B is worth 5, and <M>{r`\alpha = 5`}</M> at the root.</li>
          <li>G: 3 and 1, so 3. At C, MIN now has 3, less than 5. H is skipped, with both its ends.</li>
        </ul>
        <p>8 ends, and the value 5.</p>
        <p><strong>Check:</strong> G has to be read to the end. After the 3, MAX could still have found something better than 5 there.</p>
      </>
    ),
  },
  {
    id: "ab-b2", band: 2,
    statement: <><p style={{ margin: "0 0 4px" }}>MIN moves first here. What&rsquo;s the value of the game? And how many of the ten ends does alpha-beta look at?</p>
      <GameDraw t="A(B(7 2) C(9 1 4) D(5 6 8) E(3 8))" who={["min", "max"]} max={520} label="MIN at A; MAX at B with 7 and 2, at C with 9, 1 and 4, at D with 5, 6 and 8, at E with 3 and 8" /></>,
    answer: r`7,\ \ 8`, verify: "7, 8",
    solution: (
      <>
        <p>B is worth 7, so <M>{r`\beta = 7`}</M>. At C the 9 is already more than that, so 1 and 4 are skipped. At D it takes 5, 6 and 8 until MAX has more than 7, and nothing is left to skip. At E 3 and 8.</p>
        <p>2 + 1 + 3 + 2 = 8 ends.</p>
        <p><strong>Check:</strong> now it&rsquo;s <M>{r`\beta`}</M> that comes from the root, and the MAX nodes stop when they have too <em>much</em>. Turn all signs round, and it&rsquo;s the usual picture.</p>
      </>
    ),
  },
  {
    id: "ab-b3", band: 2, many: true,
    statement: <>You follow one path from the root downwards and note the window <M>{r`(\alpha, \beta)`}</M> with which each node is entered. Which are true?</>,
    options: opts(<>On the way down, <M>{r`\alpha`}</M> never falls.</>, <>On the way down, <M>{r`\beta`}</M> never rises.</>, <>A MAX node can raise <M>{r`\alpha`}</M>, and a MIN node can lower <M>{r`\beta`}</M>.</>, <>The window at the root can become empty, so that some first moves are skipped.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A node hands its own window to its children, after it has perhaps made it smaller. So windows only shrink on the way down.</p>
        <p><strong>D</strong>: at a MAX root <M>{r`\beta`}</M> stays at infinity, because nobody above has an alternative. So every first move is at least entered.</p>
        <p><strong>Check:</strong> on the way back up, a node doesn&rsquo;t hand its window over, only its value. The parent still has its own <M>{r`\alpha`}</M> and <M>{r`\beta`}</M>.</p>
      </>
    ),
  },
  {
    id: "ab-b4", band: 2,
    statement: <><p style={{ margin: "0 0 4px" }}>How many of the eight ends does alpha-beta look at in this order? And how many at least, if you may first reorder the children of every node?</p>
      <GameDraw t="A(B(D(5 9) E(2 6)) C(F(1 3) G(7 4)))" who={["max", "min"]} max={470} label="MAX at A, MIN at B and C, MAX below; D 5, 9; E 2, 6; F 1, 3; G 7, 4" /></>,
    answer: r`6,\ \ 5`, verify: "6, 5",
    solution: (
      <>
        <p>D is 9, so <M>{r`\beta = 9`}</M>. E is 6, after both ends, so B is 6 and <M>{r`\alpha = 6`}</M>. F is 3, less than 6, so G is skipped: 6 ends.</p>
        <p>Best case: with two moves everywhere and depth 3 it&rsquo;s <M>{r`2^2 + 2^1 - 1 = 5`}</M>. Put E in front of D, with the 6 first. Then at D the 9 comes first, and the 5 is skipped as well.</p>
        <p><strong>Check:</strong> &ldquo;best first&rdquo; means best for the one who moves: large values first for MAX, small ones for MIN.</p>
      </>
    ),
  },
  {
    id: "ab-b5", band: 2,
    statement: <>With 10 moves in every position, a program can look at a million ends. How deep can plain minimax search? How many ends does alpha-beta look at with perfect order at twice that depth?</>,
    answer: r`6,\ \ 1{,}999{,}999`, verify: "6, 1999999",
    solution: (
      <>
        <MathBlock>{r`10^6 = 1{,}000{,}000, \qquad 10^{6} + 10^{6} - 1 = 1{,}999{,}999.`}</MathBlock>
        <p><strong>Check:</strong> without cuts, depth 12 would be a million million ends. So for about twice the work, you see twice as far. That&rsquo;s why good programs spend so much effort on ordering their moves.</p>
      </>
    ),
  },
  {
    id: "ab-b6", band: 2,
    statement: <>MAX moves first, then MIN, and the game is over. There are 4 first moves with 5 replies each. How many ends does alpha-beta look at in the best case, and how many in the worst?</>,
    answer: r`8,\ \ 20`, verify: "8, 20",
    solution: (
      <>
        <p>The first move always needs all its 5 replies. In the best case, each of the other three is refuted by its first reply: <M>{r`5 + 3 = 8`}</M>. In the worst case nothing is skipped: 20.</p>
        <p><strong>Check:</strong> the formula gives <M>{r`b_1 + b_2 - 1 = 4 + 5 - 1 = 8`}</M> for two levels of different width.</p>
      </>
    ),
  },
  {
    id: "ab-b7", band: 2, many: true,
    statement: <>MAX moves first, then MIN, and the game is over. The search goes from left to right. Which are true, whatever the values are?</>,
    options: opts(<>All ends below the first move are looked at.</>, <>At least one end below every first move is looked at.</>, <>The last end below the last move is always skipped.</>, <>If the best first move comes first, and below every move the smallest end comes first, then only one end is looked at below each of the other moves.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: there&rsquo;s nothing to compare with yet. B: before the first reply, a move could still be worth anything. D: that first reply already shows a value that&rsquo;s no better than <M>{r`\alpha`}</M>.</p>
        <p><strong>C</strong>: if the last move is the best one, all its replies are needed.</p>
        <p><strong>Check:</strong> with A, B and D you can count the best case for any such tree without a formula: all ends of the first move, and one for each of the others.</p>
      </>
    ),
  },
  {
    id: "ab-b8", band: 2,
    statement: <>Before, the root (a MAX node) has found a move worth 10. Now the search is at the next move, a MIN node, whose replies are worth 12, 15, 10, 3 and 1, in this order. How many of them are looked at if you stop as soon as <M>{r`\alpha \ge \beta`}</M>? And how many with a program that only stops when <M>{r`\alpha > \beta`}</M>?</>,
    answer: r`3,\ \ 4`, verify: "3, 4",
    solution: (
      <>
        <p>At the 10, <M>{r`\beta = 10 = \alpha`}</M>. The first program stops there. The second goes on, finds 3, and stops.</p>
        <p><strong>Check:</strong> the move is worth 1 in truth, at most 10 for the first program, and at most 3 for the second. All three say the same: no better than what MAX already has.</p>
      </>
    ),
  },
  {
    id: "ab-c1", band: 3,
    statement: <>Every position has two moves, the game ends after four, and MAX moves first. The 16 ends have the values 1 to 16 <em>from right to left</em>, so the first end on the left is 16. How many ends does alpha-beta look at?</>,
    hints: [<span key="1">For which player is this order good, and for which one is it bad?</span>, <span key="2">MAX meets the best move first everywhere, MIN the worst. So a MIN node only stops when a bound from MAX has come first.</span>],
    answer: r`8`, verify: "8",
    technique: "in a sorted tree, one player always finds the best move first",
    solution: (
      <>
        <p>Go through it once, with the ends 16, 15, …, 1. The first pair is worth 15, and then 14 at the next MIN node is already too small: skip 13. So the left quarter costs 3 ends and is worth 15.</p>
        <p>In the next quarter, 12 and 11 are worth 11, then 10 is enough, so again 3 ends. The left half is worth 11.</p>
        <p>In the right half, <M>{r`\alpha = 11`}</M>. The end 8 stops the first pair at once, and 6 the second. That quarter is worth less than 11, so the rest is skipped. Together <M>{r`3 + 3 + 2 = 8`}</M>.</p>
        <p><strong>Check:</strong> the best possible is <M>{r`2^2 + 2^2 - 1 = 7`}</M>, so this order is nearly perfect. In the other direction, from 1 to 16, it takes 12.</p>
      </>
    ),
  },
  {
    id: "ab-c2", band: 3,
    statement: <>A tree has two moves everywhere. It&rsquo;s searched with alpha-beta and perfect order, once with depth 9 and once with depth 10. How many ends does each search look at?</>,
    hints: [<span key="1">The formula has a rounded-up and a rounded-down half.</span>, <span key="2"><M>{r`2^5 + 2^4 - 1`}</M> for depth 9.</span>],
    answer: r`47,\ \ 63`, verify: "47, 63",
    technique: "each pair of levels costs only one factor",
    solution: (
      <>
        <MathBlock>{r`2^5 + 2^4 - 1 = 47, \qquad 2^5 + 2^5 - 1 = 63.`}</MathBlock>
        <p><strong>Check:</strong> minimax needs 512 and 1,024. Going from 9 to 10 doubles its work, and here it&rsquo;s only a third more. From 10 to 11 it&rsquo;s <M>{r`64 + 32 - 1 = 95`}</M>, a half more. Two levels together double it.</p>
      </>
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
      <>
        <p>A and B: nobody has looked at the value, and still the result was certain.</p>
        <p><strong>C</strong>: if you put <M>e</M> first, it&rsquo;s the very first thing that&rsquo;s looked at.</p>
        <p><strong>D</strong>: look at a MIN node with the replies 2 and −50, when MAX is already sure of 5. The −50 is skipped, and it would have been wonderful for MIN. But MAX won&rsquo;t come here anyway.</p>
        <p><strong>Check:</strong> it&rsquo;s the node above that&rsquo;s useless for one player, not the end.</p>
      </>
    ),
  },
  {
    id: "ab-c4", band: 3,
    statement: <>The ends are only worth 1 (MAX has won) or 0 (MAX has lost). MAX moves first, then MIN, then MAX, and each has two moves, so there are 8 ends. A clever search may look at the ends in any order. How many does it need at least to prove that MAX can win? And how many to prove, in another tree, that MAX can&rsquo;t?</>,
    hints: [<span key="1">For a win, whose moves do you have to check completely?</span>, <span key="2">One good move for MAX at each of their turns, and all replies of MIN.</span>],
    answer: r`2,\ \ 4`, verify: "2, 4",
    technique: "with two values, one strategy is a complete proof",
    solution: (
      <>
        <p>A win: <M>{r`1 \cdot 2 \cdot 1 = 2`}</M> ends. One first move, both replies, and one winning answer to each.</p>
        <p>A loss: <M>{r`2 \cdot 1 \cdot 2 = 4`}</M> ends. Both first moves, one refutation for each, and after it both answers fail.</p>
        <p><strong>Check:</strong> in general you need both proofs, <M>{r`2 + 4 - 1 = 5`}</M> ends, one from each side. Here one side is enough, because nothing is better than 1 or worse than 0.</p>
      </>
    ),
  },
];
