import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { NetDraw, NetTables } from "@/components/netDraw";
import { TellMeLab } from "@/components/labs/TellMeLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { ROAD, ROAD_ROWS, ROAD_WORDS } from "@/lib/roadNet";
import { NETWORK_PROBLEMS } from "@/content/search/networks";

export const metadata = {
  title: "Bayesian networks — Manifold",
  description:
    "Draw who listens to whom, give everything a small table, and you can answer any question about the whole. The joint probability as a product, counting the numbers, marginals and posteriors, explaining away, and what the order does. A lab, four worked examples and a graded problem set.",
};

const ORCHID = "var(--c-theory)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function BayesianNetworksPage() {
  return (
    <article>
      <LessonHeader
        chips={["Search & reasoning", "Core idea"]}
        title={<>Bayesian networks</>}
        intro={<>You&rsquo;re late again. Was it the rain, or were there road works? Then you see wet umbrellas in the hall, and suddenly you&rsquo;re fairly sure. How can an umbrella know something about the road?</>}
      />

      <div className="lesson">
        <h2>Draw who listens to whom</h2>
        <p>
          Five things can be true or false on a morning: it rains (<M>R</M>), there are road works (<M>W</M>), there&rsquo;s a jam (<M>J</M>), you&rsquo;re late (<M>L</M>), and the umbrellas in the hall are wet (<M>U</M>). To answer every question about them, you&rsquo;d need the chance of every combination. That&rsquo;s{" "}
          <M>{r`2^5 = 32`}</M> numbers, and with 30 things it would be a billion.
        </p>
        <p>But most of these things have nothing to say to each other directly. So draw an arrow only from a thing to what it <em>directly</em> influences:</p>
        <NetDraw net={ROAD} rows={ROAD_ROWS} words={ROAD_WORDS} label="Arrows from rain and road works to the jam, from the jam to being late, and from rain to the umbrellas" />
        <p>Now each thing needs only a small table: the chance that it&rsquo;s true, for each combination of the things that point at it.</p>
        <NetTables net={ROAD} />
        <p>
          That&rsquo;s a <strong>Bayesian network</strong>: a graph with arrows that never lead round in a circle, and one table for each variable. The variables that point at <M>J</M> are its <strong>parents</strong>, and <M>J</M> is their <strong>child</strong>. The chance of &ldquo;no&rdquo; isn&rsquo;t written down, because it&rsquo;s one minus the chance of
          &ldquo;yes&rdquo;.
        </p>

        <h2>One morning is a product</h2>
        <p>
          How likely is a morning with rain, no road works, a jam, you late, and wet umbrellas? Walk along the arrows, and ask each table one question:
        </p>
        <MathBlock>{r`\underbrace{0.3}_{R}\cdot\underbrace{0.8}_{\text{no }W}\cdot\underbrace{0.6}_{J \mid R,\,\text{no }W}\cdot\underbrace{0.8}_{L \mid J}\cdot\underbrace{0.9}_{U \mid R} \approx 0.104.`}</MathBlock>
        <p>It works for every combination. In general, everybody is asked once, and looks only at their parents:</p>
        <MathBlock>{r`P(x_1, \dots, x_n) = \prod_{i} P\big(x_i \mid \text{parents of } x_i\big).`}</MathBlock>
        <p>
          Where does that come from? The <Link href="/learn/math-foundations/events-and-conditioning" style={link}>chain rule</Link> lets you multiply in any order, but each factor would then depend on everything before it. If you go through the variables with parents first, the network makes one claim: <strong>of everything before it, only the
          parents matter</strong>. Once you know about the jam, the weather tells you nothing more about being late.
        </p>
        <p>
          It works backwards too. If somebody gives you <M>{r`P(a)\,P(b)\,P(c \mid a, b)\,P(d \mid c)`}</M>, you can draw the graph: two arrows into <M>c</M>, and one from <M>c</M> to <M>d</M>.
        </p>

        <h2>Count the numbers</h2>
        <p>
          A yes/no variable with <M>m</M> yes/no parents needs <M>{r`2^m`}</M> numbers, one for each combination of the parents. Here that&rsquo;s{" "}
          <M>{r`1 + 1 + 4 + 2 + 2 = 10`}</M>. The full list has 32 numbers, and since they add up to 1, 31 of them are free. For variables with more values:
        </p>
        <MathBlock>{r`(\text{own values} - 1) \times (\text{values of the first parent}) \times (\text{values of the second}) \times \cdots`}</MathBlock>
        <p>So it&rsquo;s the number of parents that costs, and not the size of the network. A thousand yes/no variables with at most three parents each need at most 8,000 numbers.</p>

        <PredictPrompt
          accent={ORCHID}
          prompt={<>You&rsquo;re late. That raises the chance of rain from 30% to 55%. Now somebody tells you that there are road works. What happens to the chance of rain?</>}
          options={["It rises even more", "It stays at 55%", "It falls, but stays above 30%", "It falls below 30%"]}
          nudge="Locked in. Tap L and then W in the lab."
        />

        <LabFrame
          accent={ORCHID}
          tryThis={<>Tap U, the umbrellas. What happens to the jam, and to the road works? Forget everything. Then tap L, and after that W, and watch R. At last, find out what W does to R if you don&rsquo;t know that you&rsquo;re late.</>}
          insight={<>What you see travels <em>against</em> the arrows as well as along them: from the umbrella up to the rain, and from there down to the jam. And two causes that have nothing to do with each other start to compete once you&rsquo;ve seen their result. The road works explain why you&rsquo;re late, so you need the rain less. That&rsquo;s called{" "}
            <strong>explaining away</strong>. Without the result, road works say nothing about the weather.</>}
        >
          <TellMeLab />
        </LabFrame>

        <h2>Three kinds of question</h2>
        <ul>
          <li><strong>Joint:</strong> every variable has a value. One product, as above.</li>
          <li><strong>Marginal:</strong> some variables aren&rsquo;t mentioned. Add up the products over all their values.</li>
          <li><strong>Posterior:</strong> something has been seen. Divide two such sums.</li>
        </ul>
        <p>How likely is a jam? Rain and road works aren&rsquo;t mentioned, so go through their four combinations:</p>
        <MathBlock>{r`\begin{array}{l|l} R, W & 0.3 \cdot 0.2 \cdot 0.9 = 0.054 \\ R, \neg W & 0.3 \cdot 0.8 \cdot 0.6 = 0.144 \\ \neg R, W & 0.7 \cdot 0.2 \cdot 0.5 = 0.07 \\ \neg R, \neg W & 0.7 \cdot 0.8 \cdot 0.05 = 0.028 \end{array}`}</MathBlock>
        <p>Together that&rsquo;s <M>{r`P(J) = 0.296`}</M>.</p>
        <p>
          And why are <M>L</M> and <M>U</M> missing here? They&rsquo;d be added over both values, and &ldquo;late&rdquo; and &ldquo;not late&rdquo; add up to 1. <strong>You can cross out a variable that isn&rsquo;t asked about and hasn&rsquo;t been seen, as long as the same is true for everything below it.</strong>
        </p>
        <p>
          Now you see a jam. How likely is rain? The first two of the four products are the ones with rain, 0.198 together. The other two are 0.098. So
        </p>
        <MathBlock>{r`P(R \mid J) = \frac{0.198}{0.198 + 0.098} \approx 0.669.`}</MathBlock>
        <p>That&rsquo;s the whole method: work out one weight for &ldquo;yes&rdquo; and one for &ldquo;no&rdquo;, and divide by their sum.</p>

        <h2>Draw the arrows the other way?</h2>
        <p>
          You can build a network in any order. Take the variables one after another, and give each one the fewest earlier variables that make all other earlier ones useless. With causes first, you get the graph above. Now try it with <M>L</M> first, then <M>J</M>, <M>U</M>, <M>W</M> and <M>R</M>:
        </p>
        <NetDraw net="L; J|L; U|J; W|JU; R|JUW" rows="L . . / . J . / U . W / . R ." words={ROAD_WORDS} label="The same five things with late first: seven arrows, and three of them into rain" />
        <p>
          It describes exactly the same chances. But it has 7 arrows, and needs <M>{r`1 + 2 + 2 + 4 + 8 = 17`}</M> numbers instead of 10. And try to estimate one of them: how likely are road works, if there&rsquo;s a jam and the umbrellas are dry? Causes first gives fewer arrows, and questions that a person can answer.
        </p>

        <Callout color={ORCHID} title="The claims are in the arrows that aren't there">
          <p style={{ marginBottom: 0 }}>
            An arrow promises nothing. Its table may even have the same number in every row, and then it has no effect. A <em>missing</em> arrow is a promise: no direct influence. An arrow doesn&rsquo;t prove a cause either. For two variables, <M>{r`R \to U`}</M> and <M>{r`U \to R`}</M> can describe the same chances. Only you know which one makes the other wet.
          </p>
        </Callout>

        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeNet} />
        <CodeOutput>{outNet}</CodeOutput>
        <p>
          A few lines are enough to answer any question. They&rsquo;re slow, though: every question goes through all rows. With 30 variables you&rsquo;d wait for hours. <Link href="/learn/search-and-reasoning/variable-elimination" style={link}>Variable elimination</Link> does better.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={ORCHID}
          verify="0.0112, 0.1978"
          title="A full morning, and half of one"
          technique="multiply, then add over what isn't mentioned"
          given={<>In the network above: how likely is a morning without rain, with road works and a jam, on which you&rsquo;re on time and the umbrellas are dry? And how likely is it that there&rsquo;s a jam <em>and</em> the umbrellas are wet?</>}
          read={<>The first question names all five variables. The second names two.</>}
          plan={<>One product for the first. For the second, cross out <M>L</M>, and add over <M>R</M> and <M>W</M>.</>}
          parts={[
            {
              title: <>The full morning</>,
              steps: [
                { do: <>All five variables are named. So take one number from each table, always in the row that fits.</>, math: r`\begin{aligned}\text{no rain:}&\quad 1 - 0.3 = 0.7\\ \text{road works:}&\quad 0.2\\ \text{a jam, with road works and no rain:}&\quad 0.5\\ \text{on time, although there's a jam:}&\quad 1 - 0.8 = 0.2\\ \text{dry umbrellas, with no rain:}&\quad 1 - 0.2 = 0.8\end{aligned}` },
                { do: <>Multiply them.</>, math: r`0.7 \cdot 0.2 \cdot 0.5 \cdot 0.2 \cdot 0.8 = 0.0112` },
              ],
              so: <>0.0112</>,
            },
            {
              title: <>A jam and wet umbrellas</>,
              steps: [
                { do: <>Now rain and road works aren’t mentioned, so you have to add over them. Start with road works. How likely is a jam if it rains?</>, math: r`P(J \mid R) = 0.2 \cdot 0.9 + 0.8 \cdot 0.6 = 0.66` },
                { do: <>And if it doesn’t rain?</>, math: r`P(J \mid \neg R) = 0.2 \cdot 0.5 + 0.8 \cdot 0.05 = 0.14` },
                { do: <>Once you know the weather, the jam and the umbrellas have nothing to do with each other. So multiply their chances, for each weather.</>, math: r`\begin{aligned}\text{rain, jam, wet:}\quad 0.3 \cdot 0.66 \cdot 0.9 &= 0.1782\\ \text{no rain, jam, wet:}\quad 0.7 \cdot 0.14 \cdot 0.2 &= 0.0196\end{aligned}` },
                { do: <>Add the two.</>, math: r`0.1782 + 0.0196 = 0.1978` },
              ],
              so: <>0.1978</>,
            },
          ]}
          answer={<>0.0112 and 0.1978.</>}
          check={<>If the jam and the umbrellas had nothing to do with each other, it would be <M>{r`0.296 \cdot 0.41 \approx 0.121`}</M>. The rain behind both makes them come together more often.</>}
          trap={<>Reading the table of <M>J</M> as if its numbers added up to 1. They&rsquo;re answers to four different questions. What adds up to 1 is &ldquo;yes&rdquo; and &ldquo;no&rdquo; within one row.</>}
        />

        <Worked
          n={2}
          accent={ORCHID}
          verify="0.3072, 89/256"
          title="Against the arrows, over two steps"
          technique="one weight for yes, one for no"
          given={<>How often are you late? And if you&rsquo;re late, how likely are road works?</>}
          read={<><M>L</M> doesn&rsquo;t listen to <M>W</M> directly. The way leads through the jam, and rain is mixed in as well.</>}
          plan={<>First the chance of a jam with and without road works. Then the chance of being late. Then Bayes.</>}
          parts={[
            {
              title: <>How often are you late?</>,
              steps: [
                { do: <>Being late depends on the jam, and the jam on rain and road works. So begin with the jam. With road works, adding over the rain:</>, math: r`P(J \mid W) = 0.3 \cdot 0.9 + 0.7 \cdot 0.5 = 0.62` },
                { do: <>Without road works:</>, math: r`P(J \mid \neg W) = 0.3 \cdot 0.6 + 0.7 \cdot 0.05 = 0.215` },
                { do: <>Go one step on. With a jam you’re late with chance 0.8, and without one with 0.1.</>, math: r`\begin{aligned}P(L \mid W) &= 0.62 \cdot 0.8 + 0.38 \cdot 0.1 = 0.534\\ P(L \mid \neg W) &= 0.215 \cdot 0.8 + 0.785 \cdot 0.1 = 0.2505\end{aligned}` },
                { do: <>Weigh both with the chance of road works, 0.2, and of none, 0.8.</>, math: r`\begin{aligned}\text{late, with road works:}\quad 0.2 \cdot 0.534 &= 0.1068\\ \text{late, without:}\quad 0.8 \cdot 0.2505 &= 0.2004\end{aligned}` },
                { do: <>Add them.</>, math: r`P(L) = 0.1068 + 0.2004 = 0.3072` },
              ],
              so: <>0.3072, so on about 31% of mornings</>,
            },
            {
              title: <>Road works, if you’re late</>,
              steps: [
                { do: <>Which part of all the late mornings has road works?</>, math: r`P(W \mid L) = \frac{0.1068}{0.3072} \approx 0.348` },
              ],
              so: <>About 35%</>,
            },
          ]}
          answer={<>On about 31% of mornings. If you&rsquo;re late, there are road works with a chance of about 35%.</>}
          check={<>It rose from 20% to 35%. Being late is a sign of a jam, and a jam is a sign of road works. With each step, the sign gets weaker.</>}
          trap={<>Using 0.8 for &ldquo;late if there are road works&rdquo;. That&rsquo;s the chance if there&rsquo;s a <em>jam</em>.</>}
        />

        <Worked
          n={3}
          accent={ORCHID}
          verify="14, 17, 36"
          title="A classifier is a network"
          technique="count table by table"
          given={<>
            A mail is private, work or advertising: <M>C</M> has three values. Four words are in it or not. In <Link href="/learn/naive-bayes/by-hand" style={link}>naive Bayes</Link>, <M>C</M> points at every word. How many free numbers does that need? How many if there&rsquo;s an extra arrow from the first word to the second? And how many if, instead, the four
            words point at <M>C</M>, and not at each other?
          </>}
          read={<>Three graphs over the same five variables.</>}
          plan={<>For each variable, own values minus one, times the combinations of its parents.</>}
          parts={[
            {
              title: <>Naive Bayes: the class points at each word</>,
              steps: [
                { do: <>Count the free numbers for each variable. A variable with <M>{r`k`}</M> values needs <M>{r`k - 1`}</M>, for every combination of its parents.</> },
                { do: <><M>{r`C`}</M> has 3 values and no parents. That’s 2 numbers.</> },
                { do: <>Each word has 2 values, so 1 number. Its only parent is <M>{r`C`}</M>, with 3 values. That’s 3 numbers for each word.</>, math: r`2 + 4 \cdot 3 = 14` },
              ],
              so: <>14</>,
            },
            {
              title: <>With an extra arrow</>,
              steps: [
                { do: <>Now the second word has two parents: <M>{r`C`}</M> with 3 values, and the first word with 2. That’s <M>{r`3 \cdot 2 = 6`}</M> combinations. The other three words are as before.</>, math: r`2 + 3 \cdot 3 + 6 = 17` },
              ],
              so: <>17</>,
            },
            {
              title: <>Turned round: the words point at the class</>,
              steps: [
                { do: <>The words have no parents now. Each needs 1 number.</> },
                { do: <><M>{r`C`}</M> has four parents with 2 values each. That’s <M>{r`2^4 = 16`}</M> combinations, and each needs 2 numbers.</>, math: r`4 \cdot 1 + 16 \cdot 2 = 36` },
              ],
              so: <>36</>,
            },
          ]}
          answer={<>14, 17 and 36.</>}
          check={<>The complete list has <M>{r`3 \cdot 2^4 = 48`}</M> entries, so 47 are free. All three are below that. With 20 words, the third graph would need over two million.</>}
          trap={<>Turning the arrows because &ldquo;the words decide the class&rdquo;. That&rsquo;s the direction of your <em>question</em>. The network can answer it either way, and the first direction is much cheaper.</>}
        />

        <Worked
          n={4}
          accent={ORCHID}
          verify="0.41, 27/41, 3/59"
          title="The same chances with the arrow turned round"
          technique="four cells, read by the other side"
          given={<>Take only <M>R</M> and <M>U</M>. Somebody wants the network <M>{r`U \to R`}</M> with the same joint chances. Which three numbers go into its tables: <M>{r`P(U)`}</M>, <M>{r`P(R \mid U)`}</M> and <M>{r`P(R \mid \neg U)`}</M>?</>}
          read={<>The joint table has four cells. Both networks must produce the same four.</>}
          plan={<>Work out the cells from the old tables. Then add and divide the other way.</>}
          steps={[
            { do: <>Both networks have to give the same chances for the four combinations of <M>{r`R`}</M> and <M>{r`U`}</M>. Work them out from the old tables.</>, math: r`\begin{aligned}\text{rain, wet:}\quad 0.3 \cdot 0.9 &= 0.27\\ \text{rain, dry:}\quad 0.3 \cdot 0.1 &= 0.03\\ \text{no rain, wet:}\quad 0.7 \cdot 0.2 &= 0.14\\ \text{no rain, dry:}\quad 0.7 \cdot 0.8 &= 0.56\end{aligned}` },
            { do: <><M>{r`P(U)`}</M>: add up the two with wet umbrellas.</>, math: r`0.27 + 0.14 = 0.41` },
            { do: <><M>{r`P(R \mid U)`}</M>: what part of the wet mornings has rain?</>, math: r`\frac{0.27}{0.41} \approx 0.659` },
            { do: <><M>{r`P(R \mid \neg U)`}</M>: what part of the dry ones has rain? The dry ones are <M>{r`0.03 + 0.56 = 0.59`}</M>.</>, math: r`\frac{0.03}{0.59} \approx 0.051` },
          ]}
          answer={<>0.41, about 0.659 and about 0.051.</>}
          check={<><M>{r`0.41 \cdot \tfrac{27}{41} + 0.59 \cdot \tfrac{3}{59} = 0.3`}</M>, the old chance of rain.</>}
          trap={<>Believing that you can turn one arrow of a larger network just like that. Turn <M>{r`R \to J`}</M>, and <M>R</M> and <M>W</M> need an arrow between them, or the explaining away is lost.</>}
        />

        <Proof title="the product is a real joint distribution, and the tables are what they say" color={ORCHID}>
          <p>
            Somebody draws a graph without circles and fills in the tables as they like. Two things have to be shown: that the products add up to 1, and that the network&rsquo;s own <M>{r`P(x_i \mid \text{parents})`}</M> really is the number in the table.
          </p>
          <p>
            Since there are no circles, the variables can be put in an order <M>{r`x_1, \dots, x_n`}</M> with all parents before their children (that&rsquo;s a <Link href="/learn/programming-and-algorithms/topological-order" style={link}>topological order</Link>). Write <M>{r`t_i`}</M> for the table entry of <M>{r`x_i`}</M> given its parents, so the
            product is <M>{r`t_1 t_2 \cdots t_n`}</M>.
          </p>
          <p>
            <strong>The sum is 1.</strong> <M>{r`x_n`}</M> is nobody&rsquo;s parent, so it appears only in <M>{r`t_n`}</M>. Add over its values first. All other factors stay outside, and <M>{r`\sum_{x_n} t_n = 1`}</M>, because every row of a table adds up to 1. What&rsquo;s left is <M>{r`t_1 \cdots t_{n-1}`}</M>, and now <M>{r`x_{n-1}`}</M> is nobody&rsquo;s parent. Go
            on like that until nothing is left but 1.
          </p>
          <p>
            <strong>A useful by-product.</strong> If you stop after summing out <M>{r`x_n, \dots, x_{k+1}`}</M>, you&rsquo;ve found the chance of the first <M>k</M> values: <M>{r`P(x_1, \dots, x_k) = t_1 \cdots t_k`}</M>. That&rsquo;s why variables at the bottom that nobody asks about can be crossed out.
          </p>
          <p><strong>The tables are right.</strong> Divide two of these by each other:</p>
          <MathBlock>{r`P(x_k \mid x_1, \dots, x_{k-1}) = \frac{t_1 \cdots t_k}{t_1 \cdots t_{k-1}} = t_k.`}</MathBlock>
          <p>
            The right side depends on the earlier variables only through the parents of <M>{r`x_k`}</M>. So the chance is the same for all combinations that agree on the parents, and averaging over them changes nothing: <M>{r`P(x_k \mid \text{parents}) = t_k`}</M> too. That&rsquo;s also the claim from the beginning: given its parents, a variable doesn&rsquo;t care about
            anything else that comes before it.
          </p>
          <p>
            One more thing follows. With <em>all</em> arrows from earlier to later variables, the product is just the chain rule, which holds for every distribution. So a network can describe anything. Each arrow you leave out is a claim, and each claim saves numbers.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Finding what doesn&rsquo;t matter, and what stays the same. A sum over 32 rows often shrinks to two weights, if you add over each variable at the moment when only one table still mentions it.</p>
        <Practice accent={ORCHID} problems={NETWORK_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/search-and-reasoning/quantifiers", label: "Quantifiers" }}
          next={{ href: "/learn/search-and-reasoning/independence-from-a-graph", label: "Reading independence from a graph" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: <Link href="/learn/naive-bayes/by-hand" style={link}>naive Bayes</Link> is the simplest network of all, one cause and many results that don&rsquo;t talk to each other.
        </p>
      </div>
    </article>
  );
}

const codeNet = `from itertools import product

# for each thing: its parents, and the chance of "yes" for each combination of them
net = {
    "R": ("",   {(): .3}),
    "W": ("",   {(): .2}),
    "J": ("RW", {(1, 1): .9, (1, 0): .6, (0, 1): .5, (0, 0): .05}),
    "L": ("J",  {(1,): .8, (0,): .1}),
    "U": ("R",  {(1,): .9, (0,): .2}),
}

def row(world):                                  # one full morning: a product
    p = 1
    for v, (parents, table) in net.items():
        yes = table[tuple(world[q] for q in parents)]
        p *= yes if world[v] else 1 - yes
    return p

worlds = [dict(zip(net, v)) for v in product((1, 0), repeat=len(net))]
fits = lambda world, what: all(world[v] == b for v, b in what.items())

def P(want, seen={}):                            # add up what fits, and divide
    both = sum(row(w) for w in worlds if fits(w, want) and fits(w, seen))
    return both / sum(row(w) for w in worlds if fits(w, seen))

print("numbers in the tables:", sum(len(table) for _, table in net.values()))
print("all", len(worlds), "rows add up to", round(sum(map(row, worlds)), 10))
rain = {"R": 1}
print("rain                         ", round(P(rain), 3))
print("rain, if late                ", round(P(rain, {"L": 1}), 3))
print("rain, if late and road works ", round(P(rain, {"L": 1, "W": 1}), 3))
print("rain, if late, umbrellas wet ", round(P(rain, {"L": 1, "U": 1}), 3))
print("rain, if there are road works", round(P(rain, {"W": 1}), 3))`;

const outNet = `numbers in the tables: 10
all 32 rows add up to 1.0
rain                          0.3
rain, if late                 0.549
rain, if late and road works  0.41
rain, if late, umbrellas wet  0.846
rain, if there are road works 0.3`;
