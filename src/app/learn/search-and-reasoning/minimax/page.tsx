import Link from "next/link";
import { M } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { GameDraw } from "@/components/gameDraw";
import { OpponentLab } from "@/components/labs/OpponentLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { MINIMAX_PROBLEMS } from "@/content/search/minimax";

export const metadata = {
  title: "Minimax — Manifold",
  description:
    "How to choose a move when somebody answers. Values up a game tree, the best move, what it guarantees, games with chance and with more than two players, and what to do when the tree is too large. A lab, four worked examples and a graded problem set.",
};

const ORCHID = "var(--c-theory)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function MinimaxPage() {
  return (
    <article>
      <LessonHeader
        chips={["Search & reasoning", "Core idea"]}
        title={<>Minimax</>}
        intro={<>Ten coins lie on the table. You and a friend take turns, one or two coins each time, and whoever takes the last one wins. You begin. Can you make sure that you win?</>}
      />

      <div className="lesson">
        <h2>Now somebody answers</h2>
        <p>
          On the pages before, the world stood still while you searched for a way. In a game it moves, and it moves against you. A plan such as &ldquo;first this, then that&rdquo; is worth nothing, because the other one chooses every second step.
        </p>
        <p>
          Draw the game as a tree. The root is the position now, each level belongs to one player, and at the bottom stand the ends, with a number for the result. We always write it from the view of the first player, who&rsquo;s called <strong>MAX</strong> and wants it large. The other one is <strong>MIN</strong> and wants it small. What one
          wins, the other loses.
        </p>
        <GameDraw t="A(B(6 1 4) C(3 5) D(9 2))" who={["max", "min"]} accent={ORCHID} label="MAX at the root A; MIN at B with 6, 1 and 4, at C with 3 and 5, at D with 9 and 2" />
        <p>
          The 9 is under D. Should MAX go there? No. MIN moves next, and would choose the 2. D is only worth 2, B only 1, and C is worth 3. So MAX goes to C and is sure of 3.
        </p>

        <h2>From the ends back to the start</h2>
        <p>That&rsquo;s the whole method. The <strong>minimax value</strong> of a node is</p>
        <ul>
          <li>the result itself, if the game is over,</li>
          <li>the <strong>largest</strong> value among its children, if MAX moves,</li>
          <li>the <strong>smallest</strong> value among its children, if MIN moves.</li>
        </ul>
        <p>
          Start at the bottom and work upwards. The value at the root is what MAX can be sure of against <em>any</em> play, and the best move is the one that leads to it. If MIN makes a mistake, MAX gets the same or more, never less.
        </p>
        <p>
          The coins work the same way, with &ldquo;won&rdquo; and &ldquo;lost&rdquo; as values. If 3 are left and it&rsquo;s your turn, you&rsquo;ve lost: whatever you take, your friend takes the rest. So 4 and 5 are won, because you can leave 3. And 6 is lost again. All multiples of 3 are lost for the one who has to move. With 10 on the
          table, take one, and always leave a multiple of 3.
        </p>

        <PredictPrompt
          accent={ORCHID}
          prompt={<>Move B leads to a careful opponent who can choose between a 9 and a 3. Move C leads to one who can choose between a 5 and a 6. Which move is better? And would it still be better if a coin chose in the opponent&rsquo;s place?</>}
          options={["B both times", "C against the opponent, B with the coin", "B against the opponent, C with the coin", "C both times"]}
          nudge="Locked in. The lab has these numbers, one level further up."
        />

        <LabFrame
          accent={ORCHID}
          tryThis={<>Look which move is best against the opponent, and which with the coin. Then change the ends one after the other. For the opponent, find an end that you can move from 0 to 10 without any effect at the top. Is there one with the coin?</>}
          insight={<>An opponent makes a high end worthless, because they&rsquo;ll never go there. The coin sometimes does. So the same tree can have two best moves, one for each kind of world. And against the opponent, most ends don&rsquo;t matter most of the time. The next page makes use of that.</>}
        >
          <OpponentLab />
        </LabFrame>

        <h2>When chance has a turn</h2>
        <p>
          With dice or cards there are moves that nobody chooses. Such a <strong>chance node</strong> gets the <Link href="/learn/math-foundations/expectation-and-variance" style={link}>expected value</Link> of its children: each value times its probability, added up. The other levels stay as they are. The result is an average
          over many games, not a guarantee for a single one.
        </p>
        <p>
          There&rsquo;s a subtle difference. Largest and smallest only compare, so in a tree without chance, only the <em>order</em> of the end values matters. An average calculates with them. So with chance nodes the numbers must have the right size. Only a change such as <M>{r`v \to 3v + 2`}</M>, with a positive factor, leaves all decisions as
          they were.
        </p>

        <h2>More than two players, or no enemies at all</h2>
        <p>
          Then a single number isn&rsquo;t enough. Write one for each player at every end. Whoever moves chooses the child that&rsquo;s best for <em>them</em>, and takes over its whole list of numbers. That also works for two players who aren&rsquo;t enemies, when both can win something. With enemies, the second number is always minus the
          first, and you&rsquo;re back at MAX and MIN.
        </p>

        <h2>When the tree is too large</h2>
        <p>
          With <M>b</M> moves in each position and <M>m</M> moves until the end, there are <M>{r`b^m`}</M> ends. The method goes depth-first, so memory is no problem, only about <M>{r`b \cdot m`}</M> nodes. Time is. Chess has about 35 moves in a position and 80 in a game. So real programs stop at some depth <M>d</M>, and put an estimate in place of
          the true value: an <strong>evaluation function</strong>, such as the pieces of MAX minus those of MIN, each with a weight.
        </p>
        <p>
          At real ends, it should agree with the result. In between, it should put better positions above worse ones. And it has a blind spot. If a loss can&rsquo;t be avoided but can be put off by a few pointless moves, the program will make them, until the loss lies beyond the depth it can see. That&rsquo;s the <strong>horizon effect</strong>.
        </p>

        <Callout color={ORCHID} title="MIN isn't a prophecy">
          <p style={{ marginBottom: 0 }}>
            Minimax doesn&rsquo;t say what your opponent <em>will</em> do. It says what you can be sure of, whatever they do. Against a beginner, a risky move may bring more on average. But then you&rsquo;re betting on their mistakes, and the tree doesn&rsquo;t know how likely those are.
          </p>
        </Callout>

        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeGame} />
        <CodeOutput>{outGame}</CodeOutput>
        <p>
          The first two lines solve the tree from the top of the page. The third is a tree with a coin. Then come the coins: a heap is won if some move leaves a lost one. The program remembers every heap that it has solved, so it never solves one twice.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={ORCHID}
          verify="4, 7, 3, 7"
          title="A tree with ends at different depths"
          technique="from the bottom up, level by level"
          given={<>
            <p style={{ margin: "0 0 4px" }}>Find the values of B, C and D and the value of the game.</p>
            <GameDraw t="A(B(6 9 4) C(E(2 7) 8) D(5 3))" who={["max", "min"]} accent={ORCHID} label="MAX at A; MIN at B with 6, 9, 4, at C with the MAX node E and 8, at D with 5 and 3; E has 2 and 7" />
          </>}
          read={<>Three levels of decisions on the way over C, only two elsewhere.</>}
          plan={<>Begin at the lowest node, E. A parent can only be done when all its children are.</>}
          steps={[
            { do: <>Work from the bottom up. A node can only be done once all its children are.</> },
            { do: <><strong>E</strong> is at the bottom, and MAX moves there.</>, math: r`E = \max(2, 7) = 7` },
            { do: <><strong>B, C and D.</strong> MIN moves, and takes the smallest. C has the child E, with 7, and the end 8.</>, math: r`\begin{aligned}B &= \min(6, 9, 4) = 4\\ C &= \min(7, 8) = 7\\ D &= \min(5, 3) = 3\end{aligned}` },
            { do: <><strong>A.</strong> MAX takes the largest.</>, math: r`A = \max(4, 7, 3) = 7` },
          ]}
          answer={<>4, 7 and 3, and the game is worth 7.</>}
          check={<>Play it: MAX goes to C. If MIN takes the 8, that&rsquo;s even better for MAX. If MIN goes to E, MAX takes the 7. So at least 7 is certain.</>}
          trap={<>Treating E as a MIN node because it stands beside an end. The depth decides who moves, not the neighbours.</>}
        />

        <Worked
          n={2}
          accent={ORCHID}
          verify="1, 4"
          title="The coins, and a new rule"
          technique="find the lost positions"
          given={<>In the game with 10 coins (take 1 or 2, the last coin wins), how many do you take first? Now the rule changes: you may take 1, 2 or 3 coins. Which is the smallest heap with at least one coin that&rsquo;s lost for the one who has to move?</>}
          read={<>No tree is given. It would have hundreds of nodes, but there are only ten different heaps.</>}
          plan={<>Work upwards from the empty heap. A heap is lost if every move leads to a won one.</>}
          parts={[
            {
              title: <>Take 1 or 2, starting with 10</>,
              steps: [
                { do: <>Go up from the smallest heaps. Is a heap won for the one who has to move?</> },
                { do: <>1 and 2 are won: take everything. 3 is lost: whether you take 1 or 2, the other one gets a heap of 2 or 1, which is won.</> },
                { do: <>4 and 5 are won: take 1 or 2 and leave the 3. 6 is lost: you leave 5 or 4.</>, why: <>So the multiples of 3 are lost.</> },
                { do: <>With 10 coins, leave a multiple of 3 to the other one. That’s 9.</>, math: r`10 - 1 = 9` },
              ],
              so: <>Take 1 coin</>,
            },
            {
              title: <>Take 1, 2 or 3</>,
              steps: [
                { do: <>Now 1, 2 and 3 are won: take everything.</> },
                { do: <>With 4 you leave 3, 2 or 1. All of them are won for the other one.</> },
              ],
              so: <>4 is the smallest lost heap</>,
            },
          ]}
          answer={<>One coin, and the heap of 4.</>}
          check={<>From then on, whatever your friend takes, you take what&rsquo;s missing to 3. Then the heap stays a multiple of 3 for them, down to 0.</>}
          trap={<>Drawing the tree. The same heap turns up in many places of it, always with the same value.</>}
        />

        <Worked
          n={3}
          accent={ORCHID}
          verify="4.5, 4, 22.5, 80"
          title="Chance, and why the size matters"
          technique="average at the chance nodes"
          given={<>
            <p style={{ margin: "0 0 4px" }}>After your move, chance decides, and then MIN moves. What are B and C worth? Then every end is squared. What are B and C worth now?</p>
            <GameDraw t="A(*B(0.5:D(3 7) 0.5:E(9 6)) *C(0.2:F(20 30) 0.8:G(0 1)))" who={["max", "max", "min"]} accent={ORCHID} label="MAX at A; chance at B: one half D with 3 and 7, one half E with 9 and 6; chance at C: 0.2 for F with 20 and 30, 0.8 for G with 0 and 1; MIN at D, E, F, G" />
          </>}
          read={<>Three kinds of levels: MAX, chance and MIN.</>}
          plan={<>MIN first, then the averages. For the second part, MIN&rsquo;s choices stay the same, because squaring keeps the order here.</>}
          parts={[
            {
              title: <>The first time</>,
              steps: [
                { do: <>Start at the bottom, where MIN moves and takes the smaller end.</>, math: r`D = 3, \quad E = 6, \quad F = 20, \quad G = 0` },
                { do: <>At B and C chance decides. So take the average, weighted with the chances.</>, math: r`\begin{aligned}B &= 0.5 \cdot 3 + 0.5 \cdot 6 = 4.5\\ C &= 0.2 \cdot 20 + 0.8 \cdot 0 = 4\end{aligned}` },
              ],
              so: <>4.5 and 4. MAX goes to B.</>,
            },
            {
              title: <>With squared ends</>,
              steps: [
                { do: <>MIN still prefers the same ends, since a smaller number also has the smaller square here.</>, math: r`D = 9, \quad E = 36, \quad F = 400, \quad G = 0` },
                { do: <>Take the averages again.</>, math: r`\begin{aligned}B &= 0.5 \cdot 9 + 0.5 \cdot 36 = 22.5\\ C &= 0.2 \cdot 400 + 0.8 \cdot 0 = 80\end{aligned}`, why: <>Squaring keeps the order of the ends, and still the best move changes.</> },
              ],
              so: <>22.5 and 80. Now MAX goes to C.</>,
            },
          ]}
          answer={<>4.5 and 4, then 22.5 and 80.</>}
          check={<>Without chance, squaring positive numbers could never have changed a decision. Here it made the rare 20 so large that it outweighs everything.</>}
          trap={<>Taking the larger child at a chance node. Nobody chooses there.</>}
        />

        <Worked
          n={4}
          accent={ORCHID}
          verify="4, 4, 5"
          title="Three players"
          technique="everyone looks at their own number"
          given={<>
            <p style={{ margin: "0 0 4px" }}>P1 moves at A, P2 at B and C, P3 at the bottom. The three numbers of an end belong to P1, P2 and P3, from top to bottom. What do the three get in the end?</p>
            <GameDraw t="A(B(D(3/5/1 6/2/4) E(2/6/3 8/1/2)) C(F(4/4/5 1/9/2) G(5/3/6 9/2/3)))" who={["P1", "P2", "P3"]} accent={ORCHID} max={430} label="P1 at A, P2 at B and C, P3 at D, E, F, G; ends (3,5,1), (6,2,4), (2,6,3), (8,1,2), (4,4,5), (1,9,2), (5,3,6), (9,2,3)" />
          </>}
          read={<>Lists in place of single numbers. A whole list moves up the tree.</>}
          plan={<>P3 compares third numbers, P2 second ones, P1 first ones.</>}
          steps={[
            { do: <>Every player only looks at their own number: P1 at the first, P2 at the second and P3 at the third.</> },
            { do: <><strong>P3 moves at the bottom</strong>, and compares the third numbers.</>, math: r`\begin{aligned}D:&\quad 1 \text{ or } 4 \;\to\; (6, 2, 4)\\ E:&\quad 3 \text{ or } 2 \;\to\; (2, 6, 3)\\ F:&\quad 5 \text{ or } 2 \;\to\; (4, 4, 5)\\ G:&\quad 6 \text{ or } 3 \;\to\; (5, 3, 6)\end{aligned}` },
            { do: <><strong>P2 moves at B and C</strong>, and compares the second numbers of these.</>, math: r`\begin{aligned}B:&\quad 2 \text{ or } 6 \;\to\; (2, 6, 3)\\ C:&\quad 4 \text{ or } 3 \;\to\; (4, 4, 5)\end{aligned}` },
            { do: <><strong>P1 moves at A</strong>, and compares the first numbers.</>, math: r`A: \quad 2 \text{ or } 4 \;\to\; (4, 4, 5)` },
          ]}
          answer={<>4 for P1, 4 for P2 and 5 for P3.</>}
          check={<>P1 would like the 9, but it lies behind a choice of P3, who&rsquo;d rather have 6 than 3.</>}
          trap={<>Letting everybody choose the largest first number. That would be a game in which all three work for P1.</>}
        />

        <Proof title="why the value is a promise" color={ORCHID}>
          <p>
            Let <M>{r`v`}</M> be the minimax value of a position, in a game that ends after finitely many moves. We show two things: MAX has a way to play that brings at least <M>v</M>, whatever MIN does. And MIN has a way to play that lets MAX have at most <M>v</M>, whatever MAX does. So neither can hope for more, and <M>v</M> is the only fair name for
            the result.
          </p>
          <p>
            We go from the ends upwards. <strong>At an end</strong> there&rsquo;s nothing to play, and the result is <M>v</M>. Now take a position, and suppose that both claims hold for all its children.
          </p>
          <p>
            <strong>MAX moves.</strong> MAX goes to a child with the largest value, which is <M>v</M>. From there, by assumption, at least <M>v</M> is certain. And MIN? Whatever child MAX chooses, its value is at most <M>v</M>, and from there MIN can hold MAX to that value.
          </p>
          <p>
            <strong>MIN moves.</strong> The same with the roles exchanged. Every child has a value of at least <M>v</M>, so MAX is sure of <M>v</M> wherever MIN goes. And MIN can go to a child that&rsquo;s worth exactly <M>v</M>.
          </p>
          <p>
            Level by level, both claims reach the root. Note what a &ldquo;way to play&rdquo; is: not a list of moves, but an answer for every position that can come up. At MAX&rsquo;s turns it needs one move, at MIN&rsquo;s turns it must be ready for all.
          </p>
          <p>
            <strong>Chance.</strong> The same argument works for the <em>expected</em> result, because the expected value of an average over the children is the average of their expected values. But the promise is only about the average.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Finding the few positions that count. Which heaps are lost? Where does each player go in a sorted tree? What does a single change do, level by level? The tree may be huge, and the answer is still short.</p>
        <Practice accent={ORCHID} problems={MINIMAX_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/search-and-reasoning/heuristics", label: "Heuristics you can trust" }}
          next={{ href: "/learn/search-and-reasoning/alpha-beta-pruning", label: "Alpha-beta pruning" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: if a machine doesn&rsquo;t know the rules and has to find out by playing, it learns such values from experience. That&rsquo;s{" "}
          <Link href="/learn/learning" style={link}>reinforcement learning</Link>, with chance nodes everywhere.
        </p>
      </div>
    </article>
  );
}

const codeGame = `from functools import lru_cache

def value(node, who):
    if not isinstance(node, tuple):
        return node                                               # the game is over
    kind, children = node[0], node[1:]
    if kind == "chance":
        return sum(p * value(child, who) for p, child in children)
    values = [value(child, "MIN" if who == "MAX" else "MAX") for child in node]
    return max(values) if who == "MAX" else min(values)

tree = ((6, 1, 4), (3, 5), (9, 2))
print("moves:", [value(child, "MIN") for child in tree])
print("game: ", value(tree, "MAX"))
print("coin: ", value((("chance", (0.5, 3), (0.5, 9)), 5), "MAX"))

@lru_cache
def won(coins, takes):
    return any(not won(coins - t, takes) for t in takes if t <= coins)

for takes in ((1, 2), (1, 2, 3)):
    print("take", takes, " lost heaps:", [c for c in range(1, 25) if not won(c, takes)])
print("first move with 10 coins:", [t for t in (1, 2) if not won(10 - t, (1, 2))])`;

const outGame = `moves: [1, 3, 2]
game:  3
coin:  6.0
take (1, 2)  lost heaps: [3, 6, 9, 12, 15, 18, 21, 24]
take (1, 2, 3)  lost heaps: [4, 8, 12, 16, 20, 24]
first move with 10 coins: [1]`;
