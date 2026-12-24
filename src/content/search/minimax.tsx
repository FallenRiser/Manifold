import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import { GameDraw } from "@/components/gameDraw";
import type { Problem } from "@/components/Practice";

// Practice set for search-and-reasoning/minimax. Recomputed in scripts/alg_cases/minimax.py, from the drawn trees.
const r = String.raw;

export const MINIMAX_PROBLEMS: Problem[] = [
  {
    id: "mm-a1", band: 1,
    statement: <><p style={{ margin: "0 0 4px" }}>In this tree MIN moves first. What are the values of B, C and D, and what&rsquo;s the value of the game?</p>
      <GameDraw t="A(B(7 3) C(4 5 6) D(9 2))" who={["min", "max"]} label="MIN at the root A; MAX at B with 7 and 3, at C with 4, 5 and 6, at D with 9 and 2" /></>,
    answer: r`7,\ 6,\ 9,\ \ 6`, verify: "7, 6, 9, 6",
    solution: (
      <>
        <p>MAX takes the largest number in each group: 7, 6 and 9. MIN chooses the smallest of these, 6.</p>
        <p><strong>Check:</strong> the 2 and the 3 are the best ends for MIN. But MAX moves last and won&rsquo;t let it come to that.</p>
      </>
    ),
  },
  {
    id: "mm-a2", band: 1,
    statement: <>In a game, every position has 3 moves, and it ends after 4 moves. How many ends does the full tree have? And how many nodes in all, the root and the ends included?</>,
    answer: r`81,\ \ 121`, verify: "81, 121",
    solution: (
      <>
        <MathBlock>{r`3^4 = 81, \qquad 1 + 3 + 9 + 27 + 81 = 121.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`\tfrac{3^5 - 1}{3 - 1} = \tfrac{242}2 = 121`}</M>. Two thirds of all nodes are ends.</p>
      </>
    ),
  },
  {
    id: "mm-a3", band: 1, many: true,
    statement: <>A two-player game, what one wins the other loses, without chance. Which are true about its minimax value?</>,
    options: opts(<>It&rsquo;s the result that MAX can be sure of.</>, <>If MIN plays badly, MAX can end up with less than this value, although MAX plays by the tree.</>, <>To calculate it depth-first, you only need to remember the current path and its siblings.</>, <>If two first moves are both the best, MAX is sure of the same result with either.</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A is what the value means. C: that&rsquo;s depth-first search, with about <M>{r`b \cdot m`}</M> nodes in memory. D: the value of a move is what it guarantees.</p>
        <p><strong>B</strong>: MIN&rsquo;s best reply already leaves MAX with the smallest of the possible values. Any other reply leaves at least as much.</p>
        <p><strong>Check:</strong> D doesn&rsquo;t say that both are equally good against a <em>weak</em> opponent. One of them may set a trap, and the tree doesn&rsquo;t show it.</p>
      </>
    ),
  },
  {
    id: "mm-a4", band: 1,
    statement: <>You can take 1.5 for sure, or a gamble: 10 with the probability 0.3, and −2 with 0.7. What&rsquo;s the gamble worth on average? From which probability of winning on would it be worth as much as the sure thing?</>,
    answer: r`1.6,\ \ \tfrac7{24}`, verify: "1.6, 7/24",
    solution: (
      <>
        <MathBlock>{r`0.3 \cdot 10 - 0.7 \cdot 2 = 1.6, \qquad 10p - 2(1 - p) = 1.5 \;\Rightarrow\; 12p = 3.5, \ \ p = \tfrac7{24}.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`\tfrac7{24} \approx 0.292`}</M>, just below 0.3. So the gamble is only slightly better.</p>
      </>
    ),
  },
  {
    id: "mm-a5", band: 1, many: true,
    statement: <>A tree has only MAX and MIN levels. You change <em>all</em> its end values in the same way. With which changes is every best first move certain to stay a best one?</>,
    options: opts(<>add 5</>, <>take the third power</>, <>multiply by −1</>, <>replace each value by its rank: 1 for the smallest, 2 for the next one, and so on</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>Largest and smallest only compare. If the order of the values stays, every comparison comes out as before.</p>
        <p><strong>C</strong> turns the order round. With the ends 1 and 2, MAX goes for the 2. After the change they&rsquo;re −1 and −2, and MAX goes for the other one.</p>
        <p><strong>Check:</strong> so for such games, an evaluation only has to put positions into the right order. How large the numbers are doesn&rsquo;t matter. With chance nodes it does.</p>
      </>
    ),
  },
  {
    id: "mm-b1", band: 2,
    statement: <><p style={{ margin: "0 0 4px" }}>One end is unknown. What&rsquo;s the smallest <M>x</M> for which B is at least as good for MAX as C? And how large can the value of the game get, whatever <M>x</M> is?</p>
      <GameDraw t="A(B(5 x) C(4 6))" who={["max", "min"]} label="MAX at the root A; MIN at B with 5 and x, at C with 4 and 6" /></>,
    answer: r`4,\ \ 5`, verify: "4, 5",
    solution: (
      <>
        <p>C is worth 4. B is worth the smaller one of 5 and <M>x</M>, and that&rsquo;s at least 4 from <M>{r`x = 4`}</M> on.</p>
        <p>MIN can always choose the 5. So B is worth 5 at most, and the game too.</p>
        <p><strong>Check:</strong> for <M>{r`x = 100`}</M> the value is still 5. A brilliant end is worth nothing if the opponent can go round it.</p>
      </>
    ),
  },
  {
    id: "mm-b2", band: 2,
    statement: <>In noughts and crosses you rate a position by the number of lines that are still open for X, minus the number that are open for O. A line (row, column or diagonal) is open for a player if the other one has no mark in it. X has taken the centre. What&rsquo;s the rating if O takes a corner? And if O takes the middle of an edge?</>,
    answer: r`1,\ \ 2`, verify: "1, 2",
    solution: (
      <>
        <p>There are 8 lines, and 4 of them pass through the centre. So 4 are open for O in both cases.</p>
        <p>A corner lies on 3 lines, so X has <M>{r`8 - 3 = 5`}</M>: <M>{r`5 - 4 = 1`}</M>. The middle of an edge lies on 2: <M>{r`6 - 4 = 2`}</M>.</p>
        <p><strong>Check:</strong> O wants the rating small, so O takes a corner. That&rsquo;s the right reply: against the middle of an edge, X can force a win.</p>
      </>
    ),
  },
  {
    id: "mm-b3", band: 2, many: true,
    statement: <>Some levels of a tree are chance nodes. Which are true?</>,
    options: opts(<>If every end value <M>v</M> is replaced by <M>{r`3v + 2`}</M>, the best moves stay the best.</>, <>If every end value is squared (all are positive), the best moves stay the best.</>, <>The value of the game can be a number that no end has.</>, <>MAX is sure to get at least the value in every single game.</>),
    verify: "A, C",
    solution: (
      <>
        <p>A: a mean moves along with <M>{r`3v + 2`}</M>, and so do largest and smallest. So every value in the tree changes in the same way. C: the mean of 0 and 1 is a half.</p>
        <p><strong>B</strong>: 0 or 10 with a fair coin is worth 5, less than 6 for sure. Squared, it&rsquo;s 50 against 36.</p>
        <p><strong>D</strong>: it&rsquo;s only an average. In a single game, the coin may fall on the wrong side.</p>
        <p><strong>Check:</strong> with chance, an evaluation must be right in size and not only in order.</p>
      </>
    ),
  },
  {
    id: "mm-b4", band: 2,
    statement: <><p style={{ margin: "0 0 4px" }}>Three players move in turn, P1 at the root. The three numbers of an end, from top to bottom, are what P1, P2 and P3 get, and each player only cares about their own. What do the three get in the end?</p>
      <GameDraw t="A(B(D(5/2/3 1/6/7) E(4/3/2 7/1/1)) C(F(2/8/1 6/4/4) G(8/3/2 3/5/6)))" who={["P1", "P2", "P3"]} max={430} label="P1 at A, P2 at B and C, P3 at D, E, F, G; ends (5,2,3), (1,6,7), (4,3,2), (7,1,1), (2,8,1), (6,4,4), (8,3,2), (3,5,6)" /></>,
    answer: r`3,\ 5,\ 6`, verify: "3, 5, 6",
    solution: (
      <>
        <p>P3 looks at the third number: (1, 6, 7) at D, (4, 3, 2) at E, (6, 4, 4) at F and (3, 5, 6) at G.</p>
        <p>P2 looks at the second: at B it&rsquo;s 6 against 3, so (1, 6, 7). At C it&rsquo;s 4 against 5, so (3, 5, 6).</p>
        <p>P1 compares 1 and 3, and takes C: (3, 5, 6).</p>
        <p><strong>Check:</strong> (6, 4, 4) would be better for P1, and there are ends with 7 and 8. But P1 isn&rsquo;t the one who decides there.</p>
      </>
    ),
  },
  {
    id: "mm-b5", band: 2,
    statement: <>Two players take 1, 3 or 4 coins from a heap in turn. Who takes the last coin wins. A heap is <em>lost</em> if the one who has to move can&rsquo;t win against good play. Which are the three smallest lost heaps with at least one coin?</>,
    answer: r`2,\ 7,\ 9`, verify: "2, 7, 9",
    solution: (
      <>
        <p>Work upwards from 0, which is lost: there&rsquo;s nothing left to take, and the other one has won. A heap is won if some move leads to a lost one.</p>
        <ul>
          <li>1, 3 and 4: take everything. 2: the only move leads to 1, so it&rsquo;s lost.</li>
          <li>5 and 6: take 3 or 4, and leave 2. 7: the moves lead to 6, 4 and 3, all won. So 7 is lost.</li>
          <li>8: take 1. 9: the moves lead to 8, 6 and 5, all won. So 9 is lost.</li>
        </ul>
        <p><strong>Check:</strong> the pattern repeats every 7: 0, 2, 7, 9, 14, 16 and so on.</p>
      </>
    ),
  },
  {
    id: "mm-b6", band: 2,
    statement: <><p style={{ margin: "0 0 4px" }}>Here the players aren&rsquo;t enemies. The first number is yours, the second is Kim&rsquo;s. You move first, and each of you wants as much as possible for yourself. What do you get, and what does Kim get? And how much would you be sure of if Kim only wanted to hurt you?</p>
      <GameDraw t="A(B(3/1 2/5) C(4/2 1/1))" who={["you", "Kim"]} label="you at A, Kim at B with (3,1) and (2,5), at C with (4,2) and (1,1)" /></>,
    answer: r`4,\ 2,\ \ 2`, verify: "4, 2, 2",
    solution: (
      <>
        <p>At B, Kim prefers 5 to 1, so (2, 5). At C, 2 to 1, so (4, 2). You choose C and get 4.</p>
        <p>If Kim wants to hurt you, B is worth 2 and C only 1. Then you&rsquo;d choose B.</p>
        <p><strong>Check:</strong> minimax assumes the second case. If the other side has goals of its own, it&rsquo;s too gloomy, and it can choose another move.</p>
      </>
    ),
  },
  {
    id: "mm-b7", band: 2, many: true,
    statement: <>A program can&rsquo;t reach the ends of a game. So it stops at some depth and rates the positions there. Which are true?</>,
    options: opts(<>If the rating of every position were its true minimax value, looking one move ahead would be enough.</>, <>Looking deeper always leads to a better move, whatever the rating is like.</>, <>It may put off a loss that can&rsquo;t be avoided, by moves that only push it beyond the depth it can see.</>, <>Without chance nodes, two ratings that put all positions into the same order lead to the same moves.</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A: then the largest rating after one move is the true value. C: that&rsquo;s called the horizon effect. The program gives away a pawn, and then another one, only to see the loss of its queen one move later. D: only comparisons count.</p>
        <p><strong>B</strong>: with a bad rating, a deeper search may meet positions that are rated even worse. In practice it nearly always helps, but it isn&rsquo;t a law.</p>
        <p><strong>Check:</strong> A shows the trade: a perfect rating needs no search, and a complete search needs no rating.</p>
      </>
    ),
  },
  {
    id: "mm-b8", band: 2,
    statement: <>Every position of a game has 20 moves, and a program rates a million positions in a second. How many seconds does it need for all positions that are exactly 4 moves ahead? And for those 6 moves ahead?</>,
    answer: r`0.16,\ \ 64`, verify: "0.16, 64",
    solution: (
      <>
        <MathBlock>{r`\frac{20^4}{10^6} = \frac{160{,}000}{10^6} = 0.16, \qquad \frac{20^6}{10^6} = \frac{64{,}000{,}000}{10^6} = 64.`}</MathBlock>
        <p><strong>Check:</strong> each further move costs 20 times as much. Eight moves ahead would take 7 hours. A computer that&rsquo;s 20 times as fast sees one move further, no more.</p>
      </>
    ),
  },
  {
    id: "mm-c1", band: 3,
    statement: <>Every position has two moves, and the game ends after four. The 16 ends have the values 1 to 16, from left to right. What&rsquo;s the value of the game if MAX moves first? And if MIN moves first?</>,
    hints: [<span key="1">Do you need all the values in between? What does MAX do in a tree that&rsquo;s sorted like this?</span>, <span key="2">Everything on the right is larger than everything on the left. So each player always goes the same way.</span>],
    answer: r`11,\ \ 6`, verify: "11, 6",
    technique: "in a sorted tree, MAX goes right and MIN goes left",
    solution: (
      <>
        <p>MAX first: right, left, right, left. The right half is 9 to 16, its left half 9 to 12, of these the right half 11 and 12, and then the left one: 11.</p>
        <p>MIN first: left, right, left, right. That&rsquo;s 1 to 8, then 5 to 8, then 5 and 6, then 6.</p>
        <p><strong>Check:</strong> adding up steps: going right at the four levels adds 8, 4, 2 and 1. So <M>{r`1 + 8 + 2 = 11`}</M> and <M>{r`1 + 4 + 1 = 6`}</M>.</p>
      </>
    ),
  },
  {
    id: "mm-c2", band: 3,
    statement: <>Two players take turns to add a whole number from 1 to 10 to a running total that starts at 0. Whoever makes it exactly 100 wins. You begin. Which number do you say first? And which total do you reach with your second number, whatever the other one does?</>,
    hints: [<span key="1">Don&rsquo;t search forwards from 0. From which totals can the other one not win?</span>, <span key="2">If you leave the other one at 89, every reply lets you reach 100. And before that?</span>],
    answer: r`1,\ \ 12`, verify: "1, 12",
    technique: "work back from the end in steps of 11",
    solution: (
      <>
        <p>From 89, the other one gets to somewhere from 90 to 99, and you finish. To reach 89, you must leave them at 78 before that, and so on in steps of 11, because their number and yours can always add up to 11: 100, 89, 78, …, 12, 1.</p>
        <p>So start with 1, and then go to 12.</p>
        <p><strong>Check:</strong> <M>{r`100 = 9 \cdot 11 + 1`}</M>. The tree of this game has an astronomical number of nodes, but only 100 different positions.</p>
      </>
    ),
  },
  {
    id: "mm-c3", band: 3, many: true,
    statement: <>A tree has only MAX and MIN levels. You raise the value of exactly one end by 3. What&rsquo;s certain about the value of the game?</>,
    hints: [<span key="1">Follow the change upwards, one level at a time.</span>, <span key="2">If one number in a list rises by at most 3, what can happen to the largest one? And to the smallest?</span>],
    options: opts(<>It doesn&rsquo;t fall.</>, <>It rises by 3 at most.</>, <>It rises.</>, <>If it doesn&rsquo;t change, the best first moves are the same as before.</>),
    verify: "A, B",
    technique: "largest and smallest never exaggerate a change",
    solution: (
      <>
        <p>If one number of a list rises by something from 0 to 3, then the largest one rises by something from 0 to 3 as well, and so does the smallest. Level by level, that goes up to the root.</p>
        <p><strong>C</strong>: raise an end that nobody goes to, and nothing happens.</p>
        <p><strong>D</strong>: the first moves B and C are single ends with 2 and 5. Raise the 2 to 5. The value is still 5, but now B is a best move too.</p>
        <p><strong>Check:</strong> B is good news for ratings that are only roughly right. If none is off by more than <M>{r`\varepsilon`}</M>, the value at the root isn&rsquo;t either.</p>
      </>
    ),
  },
  {
    id: "mm-c4", band: 3,
    statement: <>Every position has 3 moves, and the game ends after 4, with MAX first. To prove that MAX can get at least 7, you name one good move at each of MAX&rsquo;s turns, and show that all replies lead to at least 7. How many ends do you have to look at for such a proof? The value is exactly 7 if MIN can also hold MAX to 7. That takes a second proof of the same kind. How many different ends do you need for both together, if they
      share as many as possible?</>,
    hints: [<span key="1">At MAX&rsquo;s turns you need one move, at MIN&rsquo;s turns all three.</span>, <span key="2">The second proof has it the other way round. How many ends can lie in both?</span>],
    answer: r`9,\ \ 17`, verify: "9, 17",
    technique: "a strategy is a thin tree",
    solution: (
      <>
        <p>The first proof: <M>{r`1 \cdot 3 \cdot 1 \cdot 3 = 9`}</M> ends. The second one: <M>{r`3 \cdot 1 \cdot 3 \cdot 1 = 9`}</M>.</p>
        <p>If both sides follow their strategies, exactly one way through the tree comes out. So the two proofs share one end: <M>{r`9 + 9 - 1 = 17`}</M>.</p>
        <p><strong>Check:</strong> the full tree has 81 ends. So a method that knew where to look could leave out 64 of them. That&rsquo;s the promise of the next page.</p>
      </>
    ),
  },
];
