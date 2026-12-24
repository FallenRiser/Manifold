import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { GameDraw } from "@/components/gameDraw";
import { SkipLab } from "@/components/labs/SkipLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { ALPHA_BETA_PROBLEMS } from "@/content/search/alphaBeta";

export const metadata = {
  title: "Alpha-beta pruning — Manifold",
  description:
    "Skip what can't matter. The window of alpha and beta, which ends of a game tree are never looked at, why the value stays the same, and why the order of the moves can double the depth. A lab that goes step by step, four worked examples and a graded problem set.",
};

const ORCHID = "var(--c-theory)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function AlphaBetaPage() {
  return (
    <article>
      <LessonHeader
        chips={["Search & reasoning", "Core idea"]}
        title={<>Alpha-beta pruning</>}
        intro={<>Your first idea for a move brings at least a draw. You look at your second idea, and the very first reply you check loses the queen. Do you go on and check the other thirty replies?</>}
      />

      <div className="lesson">
        <h2>One bad reply is enough</h2>
        <p>
          Of course not. You don&rsquo;t need to know <em>how</em> bad the second idea is. It&rsquo;s worse than the first, and that settles it. <Link href="/learn/search-and-reasoning/minimax" style={link}>Minimax</Link> would look at all replies all the same. This page teaches it to stop.
        </p>
        <GameDraw t="A(B(3 8) C(2 9 7))" who={["max", "min"]} accent={ORCHID} cut={["1.1", "1.2"]} tone={(p) => (p === "1.1" || p === "1.2" ? "dim" : undefined)} label="MAX at A; MIN at B with 3 and 8, at C with 2, 9 and 7; the 9 and the 7 are skipped" />
        <p>
          B is worth 3, so MAX is sure of 3. Then the first end below C is a 2. MIN will take that or something even smaller, so C is worth <em>at most</em> 2. Whatever the other two ends are, MAX won&rsquo;t go there. Skip them.
        </p>

        <h2>Two numbers that travel along</h2>
        <p>To do this at any depth, the search carries two numbers with it:</p>
        <ul>
          <li><strong><M>{r`\alpha`}</M></strong> is what MAX is already sure of, somewhere on the way from the root to here.</li>
          <li><strong><M>{r`\beta`}</M></strong> is what MIN can already hold MAX down to, somewhere on the way from the root to here.</li>
        </ul>
        <p>
          At the root they are <M>{r`-\infty`}</M> and <M>{r`\infty`}</M>. A node hands both down to its children. A MAX node raises <M>{r`\alpha`}</M> when a child brings more. A MIN node lowers <M>{r`\beta`}</M> when a child brings less. And as soon as
        </p>
        <MathBlock>{r`\alpha \ge \beta,`}</MathBlock>
        <p>
          the node stops, and its remaining children are skipped. For then one of the two players has something at least as good elsewhere, and will never let the game come here. On the way up, a node returns only its value. The two numbers of the parent stay the parent&rsquo;s own.
        </p>
        <p>
          The pair is called the <strong>window</strong>. Only a value strictly between the two can still matter to the root. And because the bounds are handed down, a cut can be caused by something much further up: not only by the parent, but also by the grandparent&rsquo;s parent.
        </p>

        <PredictPrompt
          accent={ORCHID}
          prompt={<>You search the same tree twice. The second time, the children of every node are in another order. What can be different?</>}
          options={["The value at the root, and the number of ends looked at", "Only the number of ends looked at", "Only the value at the root", "Nothing"]}
          nudge="Locked in. The lab can put the best or the worst moves first."
        />

        <LabFrame
          accent={ORCHID}
          tryThis={<>Go step by step, and say each window before you press. When does the first cut happen? Then run the tree with the best moves first, and with the worst moves first. Compare the number of ends.</>}
          insight={<>The value is 7 every time. But with the best moves first, 5 ends are enough. As drawn it takes 6, and with the worst moves first, all 8. A good move early on closes the window early. A bad one leaves it open, and then the next branch has to be read to the end.</>}
        >
          <SkipLab />
        </LabFrame>

        <h2>How much can it save?</h2>
        <p>
          In the worst order, nothing. In the best order, where the best move for the player always comes first, it looks at
        </p>
        <MathBlock>{r`b^{\lceil m/2 \rceil} + b^{\lfloor m/2 \rfloor} - 1`}</MathBlock>
        <p>
          ends, for <M>b</M> moves in each position and depth <M>m</M>. The two odd brackets round <M>{r`\tfrac m2`}</M> up and down. Why? A complete proof needs two strategies, as on the last page: one that shows what MAX is sure of, with one move at each of MAX&rsquo;s turns and all replies of MIN, and one the other way round. They share a single end.
        </p>
        <p>
          That&rsquo;s about <M>{r`2b^{m/2}`}</M> against <M>{r`b^m`}</M>. In the same time, you can look <strong>twice as deep</strong>. In a random order it&rsquo;s somewhere in between, about <M>{r`b^{3m/4}`}</M>.
        </p>
        <p>
          You don&rsquo;t know the best move in advance, or you wouldn&rsquo;t need a search. But a guess is enough: captures and threats first. Or search to depth 1, then 2, then 3, and use the best move of each round as the first one of the next. That&rsquo;s <Link href="/learn/search-and-reasoning/uniform-cost-and-deepening" style={link}>iterative
          deepening</Link> once more, and here it even saves time.
        </p>

        <h2>What it doesn&rsquo;t change, and what it hides</h2>
        <ul>
          <li><strong>The value at the root</strong> is exactly the minimax value, and the first move that reaches it is a best move.</li>
          <li><strong>The value inside a cut node</strong> isn&rsquo;t exact. It&rsquo;s only a limit: &ldquo;at most 2&rdquo;. If you want to know how good <em>every</em> first move is, you have to search each one with a full window.</li>
          <li><strong>Ties.</strong> We stop at <M>{r`\alpha = \beta`}</M> too. Some books only stop when <M>{r`\alpha > \beta`}</M>. The value is the same, but they look at a few more ends. So see which rule a question uses.</li>
          <li><strong>Chance nodes</strong> can only be cut if you know how large and how small a value can get at all. Otherwise a single unseen end could still move the average anywhere.</li>
        </ul>

        <Callout color={ORCHID} title="Skipped doesn't mean bad">
          <p style={{ marginBottom: 0 }}>
            A skipped end can be the best in the whole tree for the player who&rsquo;d choose it. It&rsquo;s skipped because the <em>other</em> player won&rsquo;t let the game get that far. The search never looked at its value, so it knows nothing about it.
          </p>
        </Callout>

        <CodeBlock setup={PYTHON_SETUP} fromScratch={codePrune} />
        <CodeOutput>{outPrune}</CodeOutput>
        <p>
          The first part prints the window on arrival at every node of the tree in the second example. The second part searches a tree with 4 moves and depth 6, once with shuffled children and once with the best ones first. The value is always the same.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={ORCHID}
          verify="4, 7"
          title="Two levels, by hand"
          technique="carry alpha from move to move"
          given={<>
            <p style={{ margin: "0 0 4px" }}>Search from left to right with alpha-beta pruning. What&rsquo;s the value of the game, and how many of the nine ends are looked at?</p>
            <GameDraw t="A(B(4 7 6) C(5 2 8) D(6 3 5))" who={["max", "min"]} accent={ORCHID} label="MAX at A; MIN at B with 4, 7, 6, at C with 5, 2, 8, at D with 6, 3, 5" />
          </>}
          read={<>Only MAX above, so only <M>{r`\alpha`}</M> comes from the root.</>}
          plan={<>Read B completely. Then stop below each other move as soon as an end is at most <M>{r`\alpha`}</M>.</>}
          steps={[
            { math: r`B = \min(4, 7, 6) = 4 \;\Rightarrow\; \alpha = 4`, why: <>The first move always needs all its ends. 3 looked at.</> },
            { math: r`C:\ 5,\ 2 \le 4`, why: <>The 5 leaves C open. The 2 closes it, so the 8 is skipped. 5 so far.</> },
            { math: r`D:\ 6,\ 3 \le 4`, why: <>The same again. The 5 is skipped. 7 so far.</> },
          ]}
          answer={<>The value is 4, and 7 ends are looked at.</>}
          check={<>Without cuts: B 4, C 2, D 3. The largest is 4.</>}
          trap={<>Stopping at C after the 5, because it&rsquo;s larger than 4. A MIN node stops when its value is too <em>small</em>.</>}
        />

        <Worked
          n={2}
          accent={ORCHID}
          verify="3, 6, 5, 6"
          title="Following the window"
          technique="hand both numbers down, return only a value"
          given={<>
            <p style={{ margin: "0 0 4px" }}>The search has just looked at the 3 below F. What are <M>{r`\alpha`}</M> and <M>{r`\beta`}</M> at F now? How many of the 14 ends are skipped in the whole search? And what&rsquo;s the value of the game?</p>
            <GameDraw t="A(B(D(5 6) E(7 4) F(3 9)) C(G(2 4) H(8 6)) K(L(6 3) N(9 1)))" who={["max", "min"]} accent={ORCHID} gap={36} max={600} label="MAX at A; MIN at B, C, K; MAX at D 5 6, E 7 4, F 3 9, G 2 4, H 8 6, L 6 3, N 9 1" />
          </>}
          read={<>Three levels, so both players have alternatives further up.</>}
          plan={<>Write <M>{r`(\alpha, \beta)`}</M> beside each node when you enter it.</>}
          steps={[
            { math: r`D:\ 5, 6 \to 6, \qquad B:\ \beta = 6`, why: <>MIN can hold MAX to 6 at B.</> },
            { math: r`E \text{ with } (-\infty, 6):\ 7 \ge 6`, why: <>MAX has too much already. The 4 is skipped.</> },
            { math: r`F \text{ with } (-\infty, 6):\ 3 \;\Rightarrow\; (3, 6), \quad \text{then } 9`, why: <>The 3 raises <M>{r`\alpha`}</M> to 3, and the window is still open. After the 9 nothing is left. B is worth 6.</> },
            { math: r`C \text{ with } (6, \infty):\ G = 4 \le 6`, why: <>H is skipped, with both ends.</> },
            { math: r`K \text{ with } (6, \infty):\ L = 6 \le 6`, why: <>Equal is enough. N is skipped, with both ends.</> },
          ]}
          answer={<>3 and 6. 5 ends are skipped, and the game is worth 6.</>}
          check={<>Looked at: 5, 6, 7, 3, 9, 2, 4, 6, 3. That&rsquo;s 9, and <M>{r`9 + 5 = 14`}</M>.</>}
          trap={<>Taking the 6 of B along as <M>{r`\beta`}</M> to C. It belongs to B. Below the root, it has become <M>{r`\alpha = 6`}</M>.</>}
        />

        <Worked
          n={3}
          accent={ORCHID}
          verify="9, 7"
          title="A cut from far above"
          technique="alpha from the root reaches all levels below"
          given={<>
            <p style={{ margin: "0 0 4px" }}>Which end is skipped, and what&rsquo;s the value of the game?</p>
            <GameDraw t="A(6 C(D(E(4 9) 7) 8))" who={["max", "min"]} accent={ORCHID} label="MAX at A with the end 6 and MIN at C; C has MAX at D and the end 8; D has MIN at E with 4 and 9, and the end 7" />
          </>}
          read={<>The first move ends the game at once, with 6. The second one goes four levels deep.</>}
          plan={<>The 6 becomes <M>{r`\alpha`}</M> at the root, and it&rsquo;s handed down unchanged.</>}
          steps={[
            { math: r`A:\ \alpha = 6, \qquad C,\ D,\ E \text{ are entered with } (6, \infty)`, why: <>Nothing between A and E has changed the window.</> },
            { math: r`E:\ 4 \le 6`, why: <>E is worth 4 at most. If the game came to E, MAX would have done better with the 6, right at the start. So the 9 is skipped.</> },
            { math: r`D = \max(\le 4,\ 7) = 7, \qquad C = \min(7, 8) = 7, \qquad A = \max(6, 7) = 7`, why: <>The rest is needed.</> },
          ]}
          answer={<>The 9 is skipped, and the value is 7.</>}
          check={<>Put any number in the place of the 9: E stays at 4 at most, and D takes the 7.</>}
          trap={<>Comparing E only with its neighbours in D. At that moment D has nothing yet. The bound comes from the top.</>}
        />

        <Worked
          n={4}
          accent={ORCHID}
          verify="17, 2449"
          title="What a good order is worth"
          technique="two thin trees that share one end"
          given={<>How many ends does alpha-beta look at with perfect order if every position has 3 moves and the depth is 4? And with 35 moves, as in chess, at the same depth?</>}
          read={<>The best case, twice.</>}
          plan={<>Half of the depth is 2 in both cases.</>}
          steps={[
            { math: r`3^2 + 3^2 - 1 = 17`, why: <>Of 81 ends.</> },
            { math: r`35^2 + 35^2 - 1 = 2449`, why: <>Of <M>{r`35^4 = 1{,}500{,}625`}</M> ends.</> },
          ]}
          answer={<>17 and 2,449.</>}
          check={<>By hand for depth 2: all <M>b</M> ends of the first move, and one for each of the other <M>{r`b - 1`}</M> moves. That&rsquo;s <M>{r`2b - 1`}</M>, as the formula says.</>}
          trap={<>Writing <M>{r`2 \cdot 35^2`}</M>, and forgetting the end that both proofs share. For estimates it doesn&rsquo;t matter, for counting it does.</>}
        />

        <Proof title="why the value at the root is exact" color={ORCHID}>
          <p>
            Let <M>v</M> be the true minimax value of a node, and let the search enter it with a window <M>{r`\alpha < \beta`}</M>. Call the returned number <M>w</M>. We show:
          </p>
          <ul>
            <li>if <M>v</M> lies strictly between <M>{r`\alpha`}</M> and <M>{r`\beta`}</M>, then <M>{r`w = v`}</M>,</li>
            <li>if <M>{r`v \le \alpha`}</M>, then <M>{r`w \le \alpha`}</M>, and if <M>{r`v \ge \beta`}</M>, then <M>{r`w \ge \beta`}</M>.</li>
          </ul>
          <p>So it&rsquo;s exact inside the window, and on the right side outside. At the root the window is everything, so the value is exact there.</p>
          <p>
            For an end it&rsquo;s clear. Now take a MAX node, and suppose the claim holds for its children, which are entered with <M>{r`(a, \beta)`}</M>, where <M>a</M> is the largest of <M>{r`\alpha`}</M> and what the earlier children have returned. (A MIN node works the same way, with all signs turned round.)
          </p>
          <p>
            <strong>Suppose <M>{r`v \ge \beta`}</M>.</strong> Then some child is worth at least <M>{r`\beta`}</M>. If the search gets to it, that child returns at least <M>{r`\beta`}</M>. If it stops earlier, that&rsquo;s because another one has already returned at least <M>{r`\beta`}</M>. In both cases <M>{r`w \ge \beta`}</M>.
          </p>
          <p>
            <strong>Suppose <M>{r`v < \beta`}</M>.</strong> Then all children are worth less than <M>{r`\beta`}</M>, so all of them return less than <M>{r`\beta`}</M>, and there&rsquo;s no cut. If also <M>{r`v > \alpha`}</M>, look at the first child that&rsquo;s worth <M>v</M>. All children before it were worth less, and have returned less than <M>v</M>. So it&rsquo;s
            entered with <M>{r`a < v < \beta`}</M> and returns exactly <M>v</M>. The later ones are entered with <M>{r`a = v`}</M> and return at most that. So <M>{r`w = v`}</M>. And if <M>{r`v \le \alpha`}</M>, every child is worth at most <M>{r`\alpha`}</M> and returns at most <M>{r`\alpha`}</M>.
          </p>
          <p>
            Where has the stopping rule been used? Only in the case <M>{r`v \ge \beta`}</M>, and there it doesn&rsquo;t matter how much larger than <M>{r`\beta`}</M> the value is. The parent, a MIN node, already has <M>{r`\beta`}</M> or knows of it from above.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Separating what must be known from what may be ignored. Which ends does a proof need? For whom is this order good? And what does the search <em>not</em> know when it stops?</p>
        <Practice accent={ORCHID} problems={ALPHA_BETA_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/search-and-reasoning/minimax", label: "Minimax" }}
          next={{ href: "/learn/search-and-reasoning/propositional-logic", label: "Propositional logic" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: throwing out whole branches because a bound says so is a general trick. The same thought makes <Link href="/learn/k-means/accelerated-elkan" style={link}>k-means skip distances</Link> it doesn&rsquo;t need.
        </p>
      </div>
    </article>
  );
}

const codePrune = `import random

INF = float("inf")

def search(node, who, alpha=-INF, beta=INF, seen=None, name="A", tell=False):
    if not isinstance(node, list):
        seen.append(node)
        return node
    if tell:
        print(f"{name:4} alpha {alpha:4}  beta {beta:4}")
    best = -INF if who == "MAX" else INF
    for i, child in enumerate(node):
        value = search(child, "MIN" if who == "MAX" else "MAX", alpha, beta, seen, name + str(i + 1), tell)
        if who == "MAX":
            best = max(best, value)
            alpha = max(alpha, best)
        else:
            best = min(best, value)
            beta = min(beta, best)
        if alpha >= beta:
            break                                                         # the rest can't matter
    return best

seen = []
print("value", search([[[5, 6], [7, 4], [3, 9]], [[2, 4], [8, 6]], [[6, 3], [9, 1]]], "MAX", seen=seen, tell=True), " ends", seen)

rng = random.Random(1)

def grow(depth):
    return [grow(depth - 1) for _ in range(4)] if depth else rng.randint(0, 999)

def minimax(node, who):
    if not isinstance(node, list):
        return node
    return (max if who == "MAX" else min)(minimax(c, "MIN" if who == "MAX" else "MAX") for c in node)

def best_first(node, who):
    if not isinstance(node, list):
        return node
    other = "MIN" if who == "MAX" else "MAX"
    return sorted((best_first(c, other) for c in node), key=lambda c: minimax(c, other), reverse=who == "MAX")

tree = grow(6)
for label, t in (("as it comes", tree), ("best first ", best_first(tree, "MAX"))):
    seen = []
    print(label, " value", search(t, "MAX", seen=seen), " ends", len(seen), "of", 4 ** 6)
print("formula    ", 4 ** 3 + 4 ** 3 - 1)`;

const outPrune = `A    alpha -inf  beta  inf
A1   alpha -inf  beta  inf
A11  alpha -inf  beta  inf
A12  alpha -inf  beta    6
A13  alpha -inf  beta    6
A2   alpha    6  beta  inf
A21  alpha    6  beta  inf
A3   alpha    6  beta  inf
A31  alpha    6  beta  inf
value 6  ends [5, 6, 7, 3, 9, 2, 4, 6, 3]
as it comes  value 277  ends 1011 of 4096
best first   value 277  ends 127 of 4096
formula     127`;
