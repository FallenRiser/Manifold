import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { NetDraw } from "@/components/netDraw";
import { BlockedWaysLab } from "@/components/labs/BlockedWaysLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { LOUD, LOUD_ROWS, LOUD_WORDS } from "@/lib/roadNet";
import { BLOCKED_PROBLEMS } from "@/content/search/blockedWays";

export const metadata = {
  title: "Reading independence from a graph — Manifold",
  description:
    "Which things can tell you something about which others? The arrows alone decide. Chain, fork and collider, blocked ways, why looking at a result connects its causes, the Markov blanket, and different arrows that promise the same. A lab, four worked examples and a graded problem set.",
};

const ORCHID = "var(--c-theory)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "7px 18px 7px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };
const r = String.raw;

const THREE: { name: string; net: string; words: string; rows: string; free: string; seen: string }[] = [
  { name: "a chain", net: "R; J|R; L|J", words: "R rain, J jam, L late", rows: "R / J / L", free: "connected", seen: "independent" },
  { name: "a fork", net: "R; U|R; J|R", words: "R rain, U umbrellas, J jam", rows: ". R . / U . J", free: "connected", seen: "independent" },
  { name: "a collider", net: "R; W; J|RW", words: "R rain, W works, J jam", rows: "R . W / . J .", free: "independent", seen: "connected" },
];

export default function IndependencePage() {
  return (
    <article>
      <LessonHeader
        chips={["Search & reasoning", "Core idea"]}
        title={<>Reading independence from a graph</>}
        intro={<>In your street, the ugliest restaurants have the best food. Does a nice room spoil the cook? No. The ones that were ugly <em>and</em> bad have closed. How can choosing create a connection out of nothing?</>}
      />

      <div className="lesson">
        <h2>Three things in a row</h2>
        <p>
          A <Link href="/learn/search-and-reasoning/bayesian-networks" style={link}>Bayesian network</Link> tells you which things can say something about which others, before anybody has filled in a single number. Everything rests on three patterns. In each of them, ask about the two outer things, and look at the one in the <em>middle</em>:
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(205px, 1fr))", gap: 14, margin: "1.2rem 0" }}>
          {THREE.map((t) => (
            <div key={t.name} style={{ border: "1px solid var(--border)", borderRadius: 16, padding: "14px 12px 12px", background: "var(--surface)", textAlign: "center" }}>
              <div style={{ fontWeight: 700, fontSize: 16 }}>{t.name}</div>
              <NetDraw net={t.net} rows={t.rows} words={t.words} label={`${t.name}: ${t.words}`} />
              <div style={{ fontSize: 14.5, lineHeight: 1.6 }}>middle not seen: <b>{t.free}</b><br />middle seen: <b>{t.seen}</b></div>
            </div>
          ))}
        </div>
        <ul>
          <li><strong>Chain.</strong> Rain makes a jam likely, and a jam makes you late. But once you <em>know</em> there&rsquo;s a jam, it doesn&rsquo;t matter any more whether rain caused it.</li>
          <li><strong>Fork.</strong> Wet umbrellas point to rain, and rain to a jam. Once you know that it rains, the umbrellas add nothing.</li>
          <li><strong>Collider.</strong> Two arrows meet. Rain and road works have nothing to do with each other. But once you see the jam, each of them makes the other less necessary. That&rsquo;s the explaining away of the last page, and the restaurants too: good food and a nice room both keep a place open, and you only see the open ones.</li>
        </ul>
        <p>
          &ldquo;Independent, given <M>J</M>&rdquo; means: if you know <M>J</M>, learning one of the two doesn&rsquo;t change the chance of the other, <M>{r`P(R \mid J, L) = P(R \mid J)`}</M>. The first two patterns get cut by looking. The collider works the other way round, and that&rsquo;s where most mistakes happen.
        </p>

        <h2>Longer ways</h2>
        <p>
          Between two things there may be several ways through the graph. A way may go along the arrows or against them, but it doesn&rsquo;t visit anything twice. Look at every variable in its <em>middle</em>, and at the two arrows of the way that touch it:
        </p>
        <ul>
          <li>If it&rsquo;s a <strong>chain</strong> or a <strong>fork</strong> there, it blocks the way when it <em>is</em> seen.</li>
          <li>If it&rsquo;s a <strong>collider</strong> there, it blocks the way when <em>neither it nor anything below it</em> is seen.</li>
        </ul>
        <p>
          One block is enough to close a way. If <em>all</em> ways are blocked, the two are independent, given what you&rsquo;ve seen. In books this is called <strong>d-separation</strong>.
        </p>
        <p>
          Why &ldquo;or anything below it&rdquo;? Being late is a sign of a jam. If you&rsquo;re late, you&rsquo;ve seen the jam a little, and rain and road works start to compete just the same.
        </p>

        <PredictPrompt
          accent={ORCHID}
          prompt={<>Road works are noisy. Rain wets the umbrellas. You&rsquo;re late, and that&rsquo;s all you know. Do wet umbrellas tell you anything about noise?</>}
          options={["No, the two have nothing to do with each other", "No, being late blocks the way", "Yes, they make noise more likely", "Yes, they make noise less likely"]}
          nudge="Locked in. Choose “U and N” in the lab, and tap L."
        />

        <LabFrame
          accent={ORCHID}
          tryThis={<>Take &ldquo;R and L&rdquo;, and tap J. Then take &ldquo;U and N&rdquo;: tap L, and look at the two numbers at the bottom. Which <em>second</em> thing can you tap to make the two independent again?</>}
          insight={<>The verdict comes from the arrows, and the numbers from the tables. Whenever all ways are blocked, the two numbers are exactly equal. Seeing L opened the way between U and N, because J is a collider with L below it. Wet umbrellas point to rain, the rain explains why you&rsquo;re late, and so road works and their noise become less likely. Seeing R or W as well closes it again. Both are forks on this way, and one block is enough.</>}
        >
          <BlockedWaysLab />
        </LabFrame>

        <h2>A second method, without listing ways</h2>
        <p>With many arrows, listing all ways is tedious. This gives the same verdict:</p>
        <ol>
          <li><strong>Keep</strong> the two variables, the seen ones, and everything above any of them. Drop the rest.</li>
          <li><strong>Join</strong> every two variables that have a common child.</li>
          <li><strong>Forget</strong> the arrowheads.</li>
          <li><strong>Remove</strong> the seen variables. If you can still walk from one to the other, they&rsquo;re connected. If not, they&rsquo;re independent.</li>
        </ol>
        <p>Umbrellas and noise, if you&rsquo;re late: nothing gets dropped. Rain and road works have a common child, so they get joined.</p>
        <NetDraw net={LOUD} rows={LOUD_ROWS} words={LOUD_WORDS} seen={["L"]} extra={["RW"]} tone={(v) => (v === "U" || v === "N" ? "warm" : v === "L" ? "on" : undefined)} label="The network with a dashed line between rain and road works. Umbrellas and noise are the question, late is seen" />
        <p>
          Now there&rsquo;s a walk from U over R and W to N, and it doesn&rsquo;t touch L. Connected. If <em>nothing</em> were seen, step 1 would drop L and J, there would be no common child left, and U and N would fall apart.
        </p>

        <h2>What shields a variable completely</h2>
        <p>Two short rules follow, and they&rsquo;re worth remembering on their own:</p>
        <ul>
          <li>Given its <strong>parents</strong>, a variable is independent of everything that isn&rsquo;t below it.</li>
          <li>Given its <strong>Markov blanket</strong>, it&rsquo;s independent of <em>everything</em> else. The blanket is made of its parents, its children, and the other parents of its children.</li>
        </ul>
        <NetDraw net="A; B; X|AB; E; C|X; D|XE; G|C; F|D; H|A" rows="A . B . E / H X . . . / . C . D . / . G . F ." tone={(v) => (v === "X" ? "warm" : "ABCDE".includes(v) ? "soft" : "dim")} label="X with its parents A and B, its children C and D, and E, the other parent of D. The rest is faded" />
        <p>
          Why the other parents? <M>D</M> is a child, so it belongs to the blanket and is seen. But at <M>D</M>, two arrows meet. Seeing it connects <M>X</M> with <M>E</M>, so you need <M>E</M> as well.
        </p>

        <h2>Different arrows, same promises</h2>
        <p>
          <M>{r`A \to B \to C`}</M>, <M>{r`A \leftarrow B \leftarrow C`}</M> and <M>{r`A \leftarrow B \to C`}</M> all promise the same thing: <M>A</M> and <M>C</M> are independent, given <M>B</M>. No table of data can tell them apart. Only <M>{r`A \to B \leftarrow C`}</M> promises something else. In general:
        </p>
        <p>
          <strong>Two graphs make the same promises if they have the same lines, and the same colliders whose two parents aren&rsquo;t joined.</strong> If you can turn an arrow without creating or destroying such a collider, its direction is a matter of taste, or of knowledge that isn&rsquo;t in the data.
        </p>

        <Callout color={ORCHID} title="Blocked is a promise, open is only a possibility">
          <p style={{ marginBottom: 0 }}>
            If all ways are blocked, the two are independent, whatever numbers stand in the tables. If one is open, they <em>can</em> depend on each other, and with nearly all numbers they do. But special numbers can cancel out, or an arrow can have a table that ignores it. So from the arrows alone, you can prove independence and never dependence.
          </p>
        </Callout>

        <p>
          The network from above, with the two rules for a middle variable as a function. The program tries every way between two variables. If none is open, it lists the pair as independent.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeWays} />
        <CodeOutput>{outWays}</CodeOutput>
        <p>
          <code>lets_through</code> holds the two rules, and <code>is_open</code> walks through the graph with them. Neither ever sees a probability. Compare the first line with the third. Seeing J cuts L off from all others, which makes four pairs independent. And it connects the four pairs that were independent before.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={ORCHID}
          verify="0, 1, 1, 0"
          title="One way, looked at four times"
          technique="name each middle variable, then ask if it blocks"
          given={<>In the network with rain and the jam: are the umbrellas (<M>U</M>) and being late (<M>L</M>) independent, if nothing is seen? If the rain is seen? If the jam is seen? And are <M>U</M> and the road works (<M>W</M>) independent, if <M>L</M> is seen? Write 1 for independent and 0 for not.</>}
          read={<>Between <M>U</M> and <M>L</M> there&rsquo;s one way: <M>{r`U \leftarrow R \to J \to L`}</M>. Between <M>U</M> and <M>W</M> too: <M>{r`U \leftarrow R \to J \leftarrow W`}</M>.</>}
          plan={<>For each way, name the pattern at every middle variable. Then go through the four cases.</>}
          parts={[
            {
              title: <>Umbrellas and being late</>,
              steps: [
                { do: <>There’s a single way between them.</>, math: r`U \leftarrow R \to J \to L` },
                { do: <>Look at the two variables in the middle. At <M>{r`R`}</M> both arrows go out: a fork. At <M>{r`J`}</M> one comes in and one goes out: a chain. Both are open as long as they haven’t been seen, and closed once they have.</> },
                { do: <><strong>Nothing seen.</strong> Both are open, so the way is open.</>, why: <>Not independent: 0</> },
                { do: <><strong>The rain is seen.</strong> The fork is closed.</>, why: <>Independent: 1</> },
                { do: <><strong>The jam is seen.</strong> The chain is closed.</>, why: <>Independent: 1</> },
              ],
            },
            {
              title: <>Umbrellas and road works, with <M>{r`L`}</M> seen</>,
              steps: [
                { do: <>Here’s the way between these two.</>, math: r`U \leftarrow R \to J \leftarrow W` },
                { do: <><M>{r`R`}</M> is a fork, and it hasn’t been seen. So it’s open.</> },
                { do: <>At <M>{r`J`}</M> two arrows meet: a collider. It’s closed, unless it or something below it has been seen. <M>{r`L`}</M> is below it, and <M>{r`L`}</M> has been seen. So it’s open.</>, why: <>Not independent: 0</> },
              ],
            },
          ]}
          answer={<>0, 1, 1 and 0.</>}
          check={<>With the tables: the chance of road works is 34.8% if you&rsquo;re late, and falls to 29.0% if the umbrellas are wet as well. It does change.</>}
          trap={<>Giving a variable one name for good. <M>J</M> is a chain on the first way and a collider on the second. The name belongs to the way, and not to the variable.</>}
        />

        <Worked
          n={2}
          accent={ORCHID}
          verify="1, 0, 0"
          title="Two ways between the same two"
          technique="keep, join, forget, remove"
          given={<>
            Are <M>T</M> and <M>V</M> independent, given <M>S</M>? Given <M>S</M> and <M>Y</M>? And are <M>S</M> and <M>X</M> independent, given <M>T</M>? Write 1 for independent and 0 for not.
            <NetDraw net="S; T|S; V|S; X|TV; Y|X" rows=". S . / T . V / . X . / . Y ." label="S points at T and V, both point at X, and X points at Y" />
          </>}
          read={<>Between <M>T</M> and <M>V</M> there are two ways, one over <M>S</M> and one over <M>X</M>. Both must be blocked.</>}
          plan={<>Use the second method, once for each question.</>}
          steps={[
            { do: <>Use the second method: keep only the variables you ask about and everything above them. Join parents with a common child, and forget the arrows. Then remove what’s been seen, and look whether the two are still connected.</> },
            { do: <><strong>T and V, given S.</strong> Keep T, V and S. X and Y aren’t above any of them, so they go. Now T and V have no common child. Remove S: T and V stand alone.</>, why: <>Independent: 1</> },
            { do: <><strong>T and V, given S and Y.</strong> Y must be kept now, and X is above Y, so X stays too. T and V are both parents of X, so they get joined by a line. Remove S and Y: the line is still there.</>, why: <>Not independent: 0</> },
            { do: <><strong>S and X, given T.</strong> Keep S, T, V and X. Join T and V. Remove T: you can still walk from S over V to X.</>, why: <>Not independent: 0</> },
          ]}
          answer={<>1, 0 and 0.</>}
          check={<>With ways: over <M>S</M> it&rsquo;s a fork, closed as soon as <M>S</M> is seen. Over <M>X</M> it&rsquo;s a collider, opened by <M>Y</M>. The same verdict.</>}
          trap={<>Joining the parents before dropping variables. With <M>X</M> still there, <M>T</M> and <M>V</M> would get a line in the first question too, and the answer would be wrong.</>}
        />

        <Worked
          n={3}
          accent={ORCHID}
          verify="4, 0"
          title="Which measurements are worth taking?"
          technique="find the blanket"
          given={<>
            You want to predict an illness <M>T</M> from seven things: smoking, an allergy, a cough, a visit to the doctor, fever, sweating and yellow fingers. How many of them do you need, if all others are to be useless? And if you know nothing at all, does the allergy (<M>B</M>) help? Write 1 for yes and 0 for no.
            <NetDraw net="A; B; T|A; G|A; C|TB; F|T; D|C; H|F" rows="G . A . B / . T . . . / F . . C . / H . . D ." words="A smoking, B allergy, T illness, G fingers, C cough, F fever, D doctor, H sweat" gap={58}
              tone={(v) => (v === "T" ? "warm" : undefined)} label="Smoking points at the illness and the fingers. The illness points at fever and cough, the allergy at the cough too. Cough leads to the doctor, fever to sweating" />
          </>}
          read={<>In machine learning, that&rsquo;s feature selection: which columns can go without losing anything?</>}
          plan={<>Parents, children, and the other parents of the children.</>}
          parts={[
            {
              title: <>How many do you need?</>,
              steps: [
                { do: <>You need the blanket of the illness: its parents, its children, and the other parents of its children.</> },
                { do: <>Its parent is smoking. Its children are fever and cough. That’s 3.</> },
                { do: <>Fever has no other parent. The cough has one: the allergy. That’s 4.</> },
                { do: <>Check that the rest is useless. The doctor only speaks about the cough, sweating only about the fever, and the fingers only about smoking. You know all three already.</> },
              ],
              so: <>4</>,
            },
            {
              title: <>Does the allergy help by itself?</>,
              steps: [
                { do: <>The only way from the allergy to the illness goes over the cough, where two arrows meet.</> },
                { do: <>As long as neither the cough nor the doctor has been seen, that place is closed.</> },
              ],
              so: <>0</>,
            },
          ]}
          answer={<>4, and 0: by itself, the allergy says nothing.</>}
          check={<>Once you know about the cough, the allergy matters a lot. It explains the cough, and makes the illness less likely.</>}
          trap={<>Throwing out a feature because on its own it has nothing to do with the target. The allergy would go first, and it belongs to the best set.</>}
        />

        <Worked
          n={4}
          accent={ORCHID}
          verify="4, 2"
          title="How many graphs promise the same?"
          technique="same lines, same colliders"
          given={<>Four variables stand in a row, and three lines join each to the next: <M>A</M>, <M>B</M>, <M>C</M>, <M>D</M>. Each line can get its arrow in two directions. How many of the 8 graphs promise the same as <M>{r`A \to B \to C \to D`}</M>? And how many the same as <M>{r`A \to B \leftarrow C \to D`}</M>?</>}
          read={<>All 8 have the same lines. So only the colliders count.</>}
          plan={<>Sort the graphs by the places where two arrows meet: at <M>B</M>, at <M>C</M>, or nowhere.</>}
          parts={[
            {
              title: <>The same as <M>{r`A \to B \to C \to D`}</M></>,
              steps: [
                { do: <>Two graphs with the same lines promise the same if they have the same colliders: places where two arrows meet. So sort the 8 graphs by their colliders.</> },
                { do: <>This graph has no collider. Which others have none? Once an arrow points to the right, the next one can’t point left, or they’d meet.</> },
                { do: <>So there’s one variable from which all arrows run outwards. It can be <M>{r`A`}</M>, <M>{r`B`}</M>, <M>{r`C`}</M> or <M>{r`D`}</M>.</> },
              ],
              so: <>4 graphs</>,
            },
            {
              title: <>The same as <M>{r`A \to B \leftarrow C \to D`}</M></>,
              steps: [
                { do: <>This one has a collider at <M>{r`B`}</M>. For that, the first arrow must point right and the second left.</> },
                { do: <>The third arrow, between <M>{r`C`}</M> and <M>{r`D`}</M>, may point either way. It never makes a collider at <M>{r`C`}</M>, since the second arrow leaves <M>{r`C`}</M>.</> },
              ],
              so: <>2 graphs</>,
            },
          ]}
          answer={<>4 and 2.</>}
          check={<><M>{r`4 + 2 + 2 = 8`}</M>. Every graph is in exactly one group, because <M>B</M> and <M>C</M> can&rsquo;t both be colliders.</>}
          trap={<>Reading the arrows of a learnt network as causes. From data alone, nobody can tell the four graphs of the first group apart.</>}
        />

        <Proof title="why the second method never lies" color={ORCHID}>
          <p>
            Let <M>X</M> and <M>Y</M> be the two variables, and <M>Z</M> everything that&rsquo;s seen. Suppose that after the four steps there&rsquo;s no walk from <M>X</M> to <M>Y</M>. We show that they&rsquo;re independent, given <M>Z</M>, for <em>all</em> tables.
          </p>
          <p>
            <strong>Step 1 is allowed.</strong> Whatever isn&rsquo;t above the question can be crossed out: its tables add up to 1, as the last page showed. What&rsquo;s left is a product of tables, one for each kept variable, each about that variable and its parents.
          </p>
          <p>
            <strong>Steps 2 and 3.</strong> After joining the parents of every common child, all variables of one table are joined to each other. So <em>two variables stand together in a table only if there&rsquo;s a line between them</em>.
          </p>
          <p>
            <strong>Step 4.</strong> Take <M>Z</M> out. Let <M>S</M> be everything you can still reach from <M>X</M>, and <M>T</M> the rest, with <M>Y</M> in it. There&rsquo;s no line between <M>S</M> and <M>T</M>. So no table contains variables of both. Collect the tables without variables from <M>T</M> in one product <M>f</M>, and all others in another one, <M>g</M>:
          </p>
          <MathBlock>{r`P(s, t, z) = f(s, z)\, g(t, z).`}</MathBlock>
          <p>Add over everything except <M>x</M>, <M>y</M> and <M>z</M>. The two factors don&rsquo;t disturb each other, and you get</p>
          <MathBlock>{r`P(x, y, z) = F(x, z)\, G(y, z), \qquad P(x \mid y, z) = \frac{F(x, z)\,G(y, z)}{\sum_{x'} F(x', z)\,G(y, z)} = \frac{F(x, z)}{\sum_{x'} F(x', z)}.`}</MathBlock>
          <p><M>y</M> has cancelled. That&rsquo;s independence, given <M>z</M>.</p>
          <p>
            <strong>And the list of ways?</strong> It agrees. Take a way that&rsquo;s open by the two rules. Each variable on it that isn&rsquo;t a collider has an arrow of the way leaving it. Follow the arrows, and you arrive at an end of the way, or at a collider, which is seen or above something seen. So nothing on the way gets dropped. Now walk along it, and at each
            collider use the new line between its two neighbours. Those neighbours aren&rsquo;t colliders themselves, since an arrow leaves them, and so they&rsquo;re unseen. The walk avoids <M>Z</M>. So an open way always gives a walk, and if there&rsquo;s no walk, all ways are blocked. The other direction can be shown in a similar manner.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Seeing the shape instead of testing every pair. One seen variable cuts a chain into two pieces, a seen collider ties all its parents together, and then it&rsquo;s only a matter of counting.</p>
        <Practice accent={ORCHID} problems={BLOCKED_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/search-and-reasoning/bayesian-networks", label: "Bayesian networks" }}
          next={{ href: "/learn/search-and-reasoning/variable-elimination", label: "Variable elimination" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: data collected only from people who came to you is a seen collider. That&rsquo;s one of the ways <Link href="/learn/model-selection/when-data-isnt-iid" style={link}>data can fool a model</Link>.
        </p>
      </div>
    </article>
  );
}

const codeWays = `from itertools import combinations

parents = {"R": [], "W": [], "J": ["R", "W"], "L": ["J"], "U": ["R"], "N": ["W"]}
children = {"R": ["J", "U"], "W": ["J", "N"], "J": ["L"], "L": [], "U": [], "N": []}

def seen_here_or_below(v, seen):
    if v in seen:
        return True
    for child in children[v]:
        if seen_here_or_below(child, seen):
            return True
    return False

def lets_through(before, middle, after, seen):
    "the two rules for the variable in the middle"
    if before in parents[middle] and after in parents[middle]:
        return seen_here_or_below(middle, seen)       # two arrows meet: open once seen
    return middle not in seen                         # chain or fork: closed once seen

def is_open(way, goal, seen):
    "can you get from the end of this way to the goal?"
    here = way[-1]
    if here == goal:
        return True
    for after in parents[here] + children[here]:
        if after in way:
            continue
        if len(way) > 1 and not lets_through(way[-2], here, after, seen):
            continue
        if is_open(way + [after], goal, seen):
            return True
    return False

for seen in [[], ["R"], ["J"], ["L"], ["J", "R"]]:
    others = [v for v in "RWJLUN" if v not in seen]
    independent = []
    for a, b in combinations(others, 2):
        if not is_open([a], b, seen):
            independent.append(a + b)
    print("seen", seen, "  independent:", *independent)

# the blanket: parents, children, and the children's other parents
for v in "RWJLUN":
    blanket = set(parents[v] + children[v])
    for child in children[v]:
        blanket.update(parents[child])
    blanket.discard(v)
    print("blanket of", v, "=", sorted(blanket))`;

const outWays = `seen []   independent: RW RN WU UN
seen ['R']   independent: WU JU LU UN
seen ['J']   independent: RL WL LU LN
seen ['L']   independent:
seen ['J', 'R']   independent: WL WU LU LN UN
blanket of R = ['J', 'U', 'W']
blanket of W = ['J', 'N', 'R']
blanket of J = ['L', 'R', 'W']
blanket of L = ['J']
blanket of U = ['R']
blanket of N = ['W']`;
