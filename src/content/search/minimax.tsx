import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<><strong>Minimax</strong> works from the bottom up. Where MAX moves, the node is worth the <strong>largest</strong> of its children. Where MIN moves, the <strong>smallest</strong>. Here MAX moves at the lower level, and MIN at the root.</>}
        steps={[
          { do: <>At B, C and D it’s MAX’s turn. Take the largest of each.</>, math: r`\max(7, 3) = 7, \qquad \max(4, 5, 6) = 6, \qquad \max(9, 2) = 9` },
          { do: <>At the root, MIN chooses. Take the smallest of the three.</>, math: r`\min(7, 6, 9) = 6` },
        ]}
        check={<>The 2 and the 3 are the best ends for MIN. Why doesn’t MIN get them? Because MAX moves last and won’t choose them. So MIN goes to C, where even MAX’s best is only 6.</>}
      />
    ),
  },
  {
    id: "mm-a2", band: 1,
    statement: <>In a game, every position has 3 moves, and it ends after 4 moves. How many ends does the full tree have? And how many nodes in all, the root and the ends included?</>,
    answer: r`81,\ \ 121`, verify: "81, 121",
    solution: (
      <Solve
        idea={<>Each level has 3 times as many nodes as the one above. The ends are the last level. For all nodes, add up the levels.</>}
        steps={[
          { do: <>The number of ends triples with every move.</>, math: r`3^4 = 81` },
          { do: <>Add up all levels, from the root to the ends.</>, math: r`1 + 3 + 9 + 27 + 81 = 121` },
        ]}
        check={<>The formula for such a sum: <M>{r`\frac{3^5 - 1}{3 - 1} = \frac{242}{2} = 121`}</M>. Two thirds of all nodes are ends. So nearly all the work is at the bottom.</>}
      />
    ),
  },
  {
    id: "mm-a3", band: 1, many: true,
    statement: <>A two-player game, what one wins the other loses, without chance. Which are true about its minimax value?</>,
    options: opts(<>It&rsquo;s the result that MAX can be sure of.</>, <>If MIN plays badly, MAX can end up with less than this value, although MAX plays by the tree.</>, <>To calculate it depth-first, you only need to remember the current path and its siblings.</>, <>If two first moves are both the best, MAX is sure of the same result with either.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>The minimax value is a <strong>guarantee</strong>: MAX can get it against the best opponent. Against a weaker one, it can only be more. Hold each statement against that.</>}
        choices={[
          <>MAX chooses the move whose worst outcome is best. So whatever the opponent does, MAX gets at least this value.</>,
          <>MIN’s best reply already leaves MAX the smallest value. Any other reply leaves at least as much.</>,
          <>Depth-first, you need only the path you’re on, with the siblings.</>,
          <>The value of a move is what it guarantees against the best opponent. If both moves have the same value, they guarantee the same.</>,
        ]}
        right="A, C, D"
        check={<>D doesn’t say that both moves are equally good against a <strong>weak</strong> opponent. One of them may set a trap. The tree doesn’t show that, because it assumes that nobody falls into traps.</>}
      />
    ),
  },
  {
    id: "mm-a4", band: 1,
    statement: <>You can take 1.5 for sure, or a gamble: 10 with the probability 0.3, and −2 with 0.7. What&rsquo;s the gamble worth on average? From which probability of winning on would it be worth as much as the sure thing?</>,
    answer: r`1.6,\ \ \tfrac7{24}`, verify: "1.6, 7/24",
    solution: (
      <Solve
        idea={<>The value of a gamble <strong>on average</strong>: each result times its chance, added up. For the second question, call the chance <M>{r`p`}</M>, and set the average equal to the sure 1.5.</>}
        steps={[
          { do: <>The average: each prize times its chance.</>, math: r`0.3 \cdot 10 + 0.7 \cdot (-2) = 3 - 1.4 = 1.6` },
          { do: <>For the break-even chance, set the average equal to the sure 1.5.</>, math: r`10p - 2(1 - p) = 1.5` },
          { do: <>Collect the <M>{r`p`}</M>, and divide.</>, math: r`12p = 3.5 \quad\Rightarrow\quad p = \frac{3.5}{12} = \frac{7}{24}` },
        ]}
        check={<><M>{r`\frac{7}{24} \approx 0.292`}</M>, just below 0.3. That fits: at 0.3 the gamble was only slightly better than the sure thing, 1.6 against 1.5.</>}
      />
    ),
  },
  {
    id: "mm-a5", band: 1, many: true,
    statement: <>A tree has only MAX and MIN levels. You change <em>all</em> its end values in the same way. With which changes is every best first move certain to stay a best one?</>,
    options: opts(<>add 5</>, <>take the third power</>, <>multiply by −1</>, <>replace each value by its rank: 1 for the smallest, 2 for the next one, and so on</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Largest and smallest only <strong>compare</strong> numbers. So if a change keeps the <strong>order</strong> of all values, every comparison comes out as before, and the same moves are best.</>}
        choices={[
          <>If one end was larger than another before, it still is after both have grown by 5. All comparisons come out as before, so the same moves are best.</>,
          <>If one number is larger than another, its third power is larger too, also for negative numbers: <M>{r`-2 < 1`}</M> and <M>{r`-8 < 1`}</M>. So the order stays.</>,
          <>It turns the order round. With the ends 1 and 2, MAX goes for the 2. After the change they’re −1 and −2, and MAX goes for the other one.</>,
          <>The ranks are given in the order of the values. So a larger value always gets a larger rank, and every comparison comes out as before.</>,
        ]}
        right="A, B, D"
        check={<>So for such games an evaluation only has to put positions into the right order. How large the numbers are doesn’t matter. With chance nodes it does, because there you take averages.</>}
      />
    ),
  },
  {
    id: "mm-b1", band: 2,
    statement: <><p style={{ margin: "0 0 4px" }}>One end is unknown. What&rsquo;s the smallest <M>x</M> for which B is at least as good for MAX as C? And how large can the value of the game get, whatever <M>x</M> is?</p>
      <GameDraw t="A(B(5 x) C(4 6))" who={["max", "min"]} label="MAX at the root A; MIN at B with 5 and x, at C with 4 and 6" /></>,
    answer: r`4,\ \ 5`, verify: "4, 5",
    solution: (
      <Solve
        idea={<>MIN chooses at B and C, so each is worth the <strong>smaller</strong> of its two ends. C can be worked out at once. B depends on <M>{r`x`}</M>, but it’s never more than 5.</>}
        steps={[
          { do: <>At C, MIN chooses the smaller one.</>, math: r`\min(4, 6) = 4` },
          { do: <>B is worth <M>{r`\min(5, x)`}</M>. That’s at least 4 as soon as</>, math: r`x \ge 4 \quad\Rightarrow\quad 4` },
          { do: <>However large <M>{r`x`}</M> is, MIN can take the 5.</>, math: r`\text{B at most } 5, \text{ so the game too: } 5` },
        ]}
        check={<>Put in <M>{r`x = 100`}</M>: B is worth 5, and the game 5. A brilliant end is worth nothing if the opponent can go round it.</>}
      />
    ),
  },
  {
    id: "mm-b2", band: 2,
    statement: <>In noughts and crosses you rate a position by the number of lines that are still open for X, minus the number that are open for O. A line (row, column or diagonal) is open for a player if the other one has no mark in it. X has taken the centre. What&rsquo;s the rating if O takes a corner? And if O takes the middle of an edge?</>,
    answer: r`1,\ \ 2`, verify: "1, 2",
    solution: (
      <Solve
        idea={<>There are 8 lines: 3 rows, 3 columns, 2 diagonals. A mark in a cell closes, for the <strong>other</strong> player, all lines through that cell. So count how many lines pass through each cell.</>}
        steps={[
          { do: <>X in the centre: 4 lines pass through it. So for O are open</>, math: r`8 - 4 = 4` },
          { do: <>O in a corner: 3 lines pass through it (row, column, diagonal). For X are open</>, math: r`8 - 3 = 5, \qquad 5 - 4 = 1` },
          { do: <>O in the middle of an edge: 2 lines (row and column).</>, math: r`8 - 2 = 6, \qquad 6 - 4 = 2` },
        ]}
        check={<>O wants the rating small, so O takes a corner. That’s the right reply: against the middle of an edge, X can force a win. So this simple count already leads to a good move.</>}
      />
    ),
  },
  {
    id: "mm-b3", band: 2, many: true,
    statement: <>Some levels of a tree are chance nodes. Which are true?</>,
    options: opts(<>If every end value <M>v</M> is replaced by <M>{r`3v + 2`}</M>, the best moves stay the best.</>, <>If every end value is squared (all are positive), the best moves stay the best.</>, <>The value of the game can be a number that no end has.</>, <>MAX is sure to get at least the value in every single game.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>At a chance node you take the <strong>average</strong>. An average doesn’t only depend on the order of the values, but also on their <strong>sizes</strong>. So changes that stretch evenly are harmless, and others aren’t.</>}
        choices={[
          <>An average moves along with <M>{r`3v + 2`}</M>, and so do largest and smallest. Every value changes in the same way.</>,
          <>A fair coin between 0 and 10 is worth 5, less than a sure 6. Squared, it’s 50 against 36. The choice changes.</>,
          <>At a chance node the value is an average. If a coin decides between ends with 0 and 1, the node is worth <M>{r`\frac12`}</M>, and no end has that value.</>,
          <>It’s only an average. In a single game the coin may fall on the wrong side.</>,
        ]}
        right="A, C"
        check={<>Compare with mm-a5: without chance the squares of positive numbers would be fine, because the order stays. With chance, an evaluation must be right in <strong>size</strong>, not only in order.</>}
      />
    ),
  },
  {
    id: "mm-b4", band: 2,
    statement: <><p style={{ margin: "0 0 4px" }}>Three players move in turn, P1 at the root. The three numbers of an end, from top to bottom, are what P1, P2 and P3 get, and each player only cares about their own. What do the three get in the end?</p>
      <GameDraw t="A(B(D(5/2/3 1/6/7) E(4/3/2 7/1/1)) C(F(2/8/1 6/4/4) G(8/3/2 3/5/6)))" who={["P1", "P2", "P3"]} max={430} label="P1 at A, P2 at B and C, P3 at D, E, F, G; ends (5,2,3), (1,6,7), (4,3,2), (7,1,1), (2,8,1), (6,4,4), (8,3,2), (3,5,6)" /></>,
    answer: r`3,\ 5,\ 6`, verify: "3, 5, 6",
    solution: (
      <Solve
        idea={<>With three players, each looks only at <strong>their own</strong> number and takes the end where that’s largest. Work from the bottom up, and carry all three numbers along.</>}
        steps={[
          { do: <>P3 chooses at D, E, F and G, by the third number.</>, why: <><RowTable cols="node choices takes" rows="D 5/2/3,_1/6/7 1/6/7 | E 4/3/2,_7/1/1 4/3/2 | F 2/8/1,_6/4/4 6/4/4 | G 8/3/2,_3/5/6 3/5/6" /></> },
          { do: <>P2 chooses at B and C, by the second number: 6 against 3, and 4 against 5.</>, math: r`B = (1, 6, 7), \qquad C = (3, 5, 6)` },
          { do: <>P1 chooses at A, by the first number: 1 against 3.</>, math: r`(3, 5, 6)` },
        ]}
        check={<>(6, 4, 4) would be better for P1, and there are ends with 7 and 8. But P1 isn’t the one who decides there. So P1 gets 3, not because it’s good, but because the others don’t allow more.</>}
      />
    ),
  },
  {
    id: "mm-b5", band: 2,
    statement: <>Two players take 1, 3 or 4 coins from a heap in turn. Who takes the last coin wins. A heap is <em>lost</em> if the one who has to move can&rsquo;t win against good play. Which are the three smallest lost heaps with at least one coin?</>,
    answer: r`2,\ 7,\ 9`, verify: "2, 7, 9",
    solution: (
      <Solve
        idea={<>Call a heap <strong>lost</strong> if the player to move can’t win. Work upwards from 0. A heap is <strong>won</strong> if some move leads to a lost one. It’s lost if <strong>every</strong> move leads to a won one.</>}
        steps={[
          { do: <>0 is lost: there’s nothing left to take, and the other one has won.</> },
          { do: <>Go up. From each heap you can take 1, 3 or 4. Write “L” for lost and “W” for won.</>, why: <><RowTable cols="heap 1 2 3 4 5 6 7 8 9" rows="result W L W W W W L W L" />2: only to 1 (W), so lost. 5: take 3 and leave 2. 6: take 4 and leave 2. 7: to 6, 4 and 3, all W, so lost. 8: take 1 and leave 7. 9: to 8, 6 and 5, all W, so lost.<MathBlock tight>{r`2, \ 7, \ 9`}</MathBlock></> },
        ]}
        check={<>The pattern repeats every 7: 0, 2, 7, 9, 14, 16 and so on. So for 100 coins you don’t need a tree, just the remainder: <M>{r`100 = 14 \cdot 7 + 2`}</M>, so 100 is lost.</>}
      />
    ),
  },
  {
    id: "mm-b6", band: 2,
    statement: <><p style={{ margin: "0 0 4px" }}>Here the players aren&rsquo;t enemies. The first number is yours, the second is Kim&rsquo;s. You move first, and each of you wants as much as possible for yourself. What do you get, and what does Kim get? And how much would you be sure of if Kim only wanted to hurt you?</p>
      <GameDraw t="A(B(3/1 2/5) C(4/2 1/1))" who={["you", "Kim"]} label="you at A, Kim at B with (3,1) and (2,5), at C with (4,2) and (1,1)" /></>,
    answer: r`4,\ 2,\ \ 2`, verify: "4, 2, 2",
    solution: (
      <Solve
        idea={<>If the players aren’t enemies, each looks at their own number. First find what Kim would do at B and at C. Then choose. For the second question, Kim wants <strong>your</strong> number to be small: that’s minimax.</>}
        steps={[
          { do: <>Kim at B: 1 or 5, so 5. You’d get 2. Kim at C: 2 or 1, so 2. You’d get 4.</>, math: r`B = (2, 5), \qquad C = (4, 2)` },
          { do: <>You compare what’s left for you, 2 and 4. So you choose C, and that gives</>, math: r`4 \text{ for you}, \qquad 2 \text{ for Kim}` },
          { do: <>If Kim only wants to hurt you, look at your own numbers.</>, math: r`B: \min(3, 2) = 2, \qquad C: \min(4, 1) = 1 \quad\Rightarrow\quad 2` },
        ]}
        check={<>So the best move depends on what the other one <strong>wants</strong>: C against a selfish Kim, B against a hostile one. Minimax always assumes the second. If that’s not so, it’s too gloomy.</>}
      />
    ),
  },
  {
    id: "mm-b7", band: 2, many: true,
    statement: <>A program can&rsquo;t reach the ends of a game. So it stops at some depth and rates the positions there. Which are true?</>,
    options: opts(<>If the rating of every position were its true minimax value, looking one move ahead would be enough.</>, <>Looking deeper always leads to a better move, whatever the rating is like.</>, <>It may put off a loss that can&rsquo;t be avoided, by moves that only push it beyond the depth it can see.</>, <>Without chance nodes, two ratings that put all positions into the same order lead to the same moves.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>A program that can’t reach the ends replaces them by <strong>ratings</strong>. The better the ratings, the less search is needed, and the other way round. Test each statement with an extreme case.</>}
        choices={[
          <>If the ratings are the true values, one look ahead shows you the best move.</>,
          <>With a bad rating, a deeper search may meet positions that are rated even worse. It nearly always helps, but it isn’t a law.</>,
          <>That’s the <strong>horizon effect</strong>: the program gives away a pawn, and another, only to push the loss of its queen beyond the depth it can see.</>,
          <>Without chance only comparisons count, so only the order.</>,
        ]}
        right="A, C, D"
        check={<>A shows the trade: a perfect rating needs no search, and a complete search needs no rating. Real programs sit somewhere in between.</>}
      />
    ),
  },
  {
    id: "mm-b8", band: 2,
    statement: <>Every position of a game has 20 moves, and a program rates a million positions in a second. How many seconds does it need for all positions that are exactly 4 moves ahead? And for those 6 moves ahead?</>,
    answer: r`0.16,\ \ 64`, verify: "0.16, 64",
    solution: (
      <Solve
        idea={<>The number of positions grows by the factor 20 with every move. Divide by the million positions that the program manages in a second.</>}
        steps={[
          { do: <>There are <M>{r`20^4`}</M> positions four moves ahead. Divide by a million a second.</>, math: r`\frac{20^4}{10^6} = \frac{160000}{1000000} = 0.16` },
          { do: <>Six moves ahead, there are <M>{r`20^6`}</M>.</>, math: r`\frac{20^6}{10^6} = \frac{64000000}{1000000} = 64` },
        ]}
        check={<>Two moves further cost <M>{r`20 \cdot 20 = 400`}</M> times as much: <M>{r`0.16 \cdot 400 = 64`}</M>. Eight moves ahead would take 7 hours. A computer that’s 20 times as fast sees one move further, no more.</>}
      />
    ),
  },
  {
    id: "mm-c1", band: 3,
    statement: <>Every position has two moves, and the game ends after four. The 16 ends have the values 1 to 16, from left to right. What&rsquo;s the value of the game if MAX moves first? And if MIN moves first?</>,
    hints: [<span key="1">Do you need all the values in between? What does MAX do in a tree that&rsquo;s sorted like this?</span>, <span key="2">Everything on the right is larger than everything on the left. So each player always goes the same way.</span>],
    answer: r`11,\ \ 6`, verify: "11, 6",
    technique: "in a sorted tree, MAX goes right and MIN goes left",
    solution: (
      <Solve
        idea={<>The ends rise from left to right: 1 to 16. So for each player, one side is always better: MAX goes <strong>right</strong>, MIN goes <strong>left</strong>, at every level. Follow the four moves.</>}
        steps={[
          { do: <>MAX first: right, left, right, left.</>, math: r`9\text{–}16 \ \to\ 9\text{–}12 \ \to\ 11, 12 \ \to\ 11` },
          { do: <>MIN first: left, right, left, right.</>, math: r`1\text{–}8 \ \to\ 5\text{–}8 \ \to\ 5, 6 \ \to\ 6` },
        ]}
        check={<>Count the steps to the right: at the four levels they add 8, 4, 2 and 1. MAX first: <M>{r`1 + 8 + 2 = 11`}</M>. MIN first: <M>{r`1 + 4 + 1 = 6`}</M>. It’s like writing a number in binary.</>}
      />
    ),
  },
  {
    id: "mm-c2", band: 3,
    statement: <>Two players take turns to add a whole number from 1 to 10 to a running total that starts at 0. Whoever makes it exactly 100 wins. You begin. Which number do you say first? And which total do you reach with your second number, whatever the other one does?</>,
    hints: [<span key="1">Don&rsquo;t search forwards from 0. From which totals can the other one not win?</span>, <span key="2">If you leave the other one at 89, every reply lets you reach 100. And before that?</span>],
    answer: r`1,\ \ 12`, verify: "1, 12",
    technique: "work back from the end in steps of 11",
    solution: (
      <Solve
        idea={<>Work backwards. From which total can the other player surely not reach 100, while you can afterwards? Whatever they add (1 to 10), you can always make it 11 together. So the good totals are 11 apart.</>}
        steps={[
          { do: <>You want to leave them at 89: they get to 90 to 99, and you finish.</> },
          { do: <>Before that at 78, and so on downwards.</>, math: r`100, \ 89, \ 78, \ \ldots, \ 12, \ 1` },
          { do: <>So your first number, and the total after your second.</>, math: r`1, \qquad 12` },
        ]}
        check={<><M>{r`100 = 9 \cdot 11 + 1`}</M>. The tree of this game has an astronomical number of nodes, but only 100 different positions. So thinking about positions beats drawing the tree.</>}
      />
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
      <Solve
        idea={<>What happens to the largest of a list if one number rises by something between 0 and 3? It rises by something between 0 and 3 as well. The same for the smallest. Carry that thought up level by level.</>}
        choices={[
          <>At every level the value is the largest or the smallest of some numbers. If one of them rises and the others stay, neither the largest nor the smallest can fall. So nothing falls on the way up to the root.</>,
          <>At each level, the largest or smallest of some numbers can change by no more than the number that changed. So at most 3 is passed on, all the way up.</>,
          <>Raise an end that nobody goes to, and nothing happens at the root.</>,
          <>The first moves are single ends with 2 and 5. Raise the 2 to 5: the value is still 5, but now there are <strong>two</strong> best moves.</>,
        ]}
        right="A, B"
        check={<>B is good news for ratings that are only roughly right. If none is off by more than some small amount, the value at the root isn’t either. Errors don’t pile up.</>}
      />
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
      <Solve
        idea={<>A proof that MAX can get at least 7 needs <strong>one</strong> move where MAX moves, and <strong>all</strong> replies where MIN moves. The other proof is the mirror image. Count the ends of each, and then ask how many they share.</>}
        steps={[
          { do: <>MAX moves at levels 1 and 3, MIN at 2 and 4.</>, math: r`1 \cdot 3 \cdot 1 \cdot 3 = 9` },
          { do: <>The proof for MIN: all 3 moves of MAX, and one good reply to each.</>, math: r`3 \cdot 1 \cdot 3 \cdot 1 = 9` },
          { do: <>If both follow their plans, exactly one way through the tree comes out. So they share one end.</>, math: r`9 + 9 - 1 = 17` },
        ]}
        check={<>The full tree has <M>{r`3^4 = 81`}</M> ends. So a method that knew where to look could leave out 64 of them. That’s the promise of the next page, alpha-beta pruning.</>}
      />
    ),
  },
];
