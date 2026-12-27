import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { Fo } from "@/components/logicDraw";
import { WorldsLab } from "@/components/labs/WorldsLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { ENTAILMENT_PROBLEMS } from "@/content/search/entailment";

export const metadata = {
  title: "Models and entailment — Manifold",
  description:
    "What follows from what you know? A sentence follows if it's true in every world that's still possible. Entailment, validity and satisfiability, the steps you may always take, sound and complete methods, and checking all models. A lab, four worked examples and a graded problem set.",
};

const ORCHID = "var(--c-theory)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "7px 18px 7px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };
const head: React.CSSProperties = { ...cell, borderBottom: "1.5px solid var(--border-strong)" };
const r = String.raw;

const RULES: [string, string[], string][] = [
  ["modus ponens", ["P -> Q", "P"], "Q"],
  ["modus tollens", ["P -> Q", "~Q"], "~P"],
  ["either, or", ["P | Q", "~P"], "Q"],
  ["chain", ["P -> Q", "Q -> R"], "P -> R"],
  ["cases", ["P | Q", "P -> R", "Q -> R"], "R"],
  ["join", ["P", "Q"], "P & Q"],
  ["take apart", ["P & Q"], "P"],
  ["weaken", ["P"], "P | Q"],
];

const WRONG: [string, string[], string, string][] = [
  ["reading the arrow backwards", ["P -> Q", "Q"], "P", "The street may be wet for another reason."],
  ["denying the condition", ["P -> Q", "~P"], "~Q", "No rain, and still a wet street."],
];

export default function EntailmentPage() {
  return (
    <article>
      <LessonHeader
        chips={["Search & reasoning", "Core idea"]}
        title={<>Models and entailment</>}
        intro={<>The key is in the drawer or in your coat. It isn&rsquo;t in the coat. Nobody told you where it is, and yet you know. How does a machine get from what it was told to what it wasn&rsquo;t?</>}
      />

      <div className="lesson">
        <h2>What you know rules worlds out</h2>
        <p>
          Think of every row of a truth table as a possible <strong>world</strong>. Before you know anything, all of them are possible. Each sentence that you learn rules out those in which it&rsquo;s false. The collection of all your sentences is called the <strong>knowledge base</strong>, and a world in which all of them are true is a{" "}
          <strong>model</strong> of it.
        </p>
        <p>
          Now somebody asks you about a sentence <M>a</M>. You don&rsquo;t know which of the remaining worlds is the real one. But if <M>a</M> is true in <em>all</em> of them, you don&rsquo;t need to know. Then <M>a</M> <strong>follows</strong> from the knowledge base, or the knowledge base <strong>entails</strong> <M>a</M>:
        </p>
        <MathBlock>{r`K \models a \qquad \text{means: } a \text{ is true in every model of } K.`}</MathBlock>
        <p>So there are three possible answers, not two:</p>
        <ul>
          <li>true in all remaining worlds: <M>a</M> follows,</li>
          <li>false in all of them: <M>{r`\neg a`}</M> follows,</li>
          <li>true in some and false in others: you can&rsquo;t tell. Neither follows.</li>
        </ul>

        <PredictPrompt
          accent={ORCHID}
          prompt={<>A sentence follows from what you know. Then you learn one more sentence. Can it happen that the first one no longer follows?</>}
          options={["Yes, if the new one contradicts it", "Yes, but only with many letters", "No, never", "It depends on the order in which you learn them"]}
          nudge="Locked in. Try it in the lab: find a question that follows, and then add everything you like."
        />

        <LabFrame
          accent={ORCHID}
          tryThis={<>Start with one sentence. How many worlds does each further one rule out? Find a question whose answer is &ldquo;you can&rsquo;t tell&rdquo;, and one more sentence that settles it. Then switch on all five. What has happened?</>}
          insight={<>Learning only ever takes worlds away. What was true in all of them stays true in the rest. So logic never takes a conclusion back. And if your sentences contradict each other, no world is left. Then every sentence is &ldquo;true in all remaining worlds&rdquo;, and its opposite too.</>}
        >
          <WorldsLab />
        </LabFrame>

        <h2>Three ways to ask the same question</h2>
        <p>Write <M>K</M> for all your sentences joined by &ldquo;and&rdquo;. Then these three say the same:</p>
        <ul>
          <li><M>a</M> follows from <M>K</M>.</li>
          <li><M>{r`K \to a`}</M> is a <strong>tautology</strong>, true in every world.</li>
          <li><M>{r`K \land \neg a`}</M> is <strong>unsatisfiable</strong>, true in no world.</li>
        </ul>
        <p>
          The first looks at the remaining worlds. The second looks at all of them, but an arrow is true anyway wherever <M>K</M> is false. The third looks for a world that would spoil it: everything you know is true, and <M>a</M> isn&rsquo;t. It&rsquo;s the way of a detective, &ldquo;suppose it weren&rsquo;t so&rdquo;, and the next page turns it into a
          machine.
        </p>
        <p>
          Don&rsquo;t mix up <Fo>{"->"}</Fo> and <Fo>{"|="}</Fo>. The arrow is a sign inside a sentence, true or false in each world. The other one is a statement <em>about</em> sentences, and it&rsquo;s about all worlds at once.
        </p>

        <h2>Steps you may always take</h2>
        <p>Looking at all worlds is safe but slow. People argue in steps. A step is allowed if its conclusion follows from its premises. These are the most useful ones:</p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.1rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 420 }}>
            <thead><tr>{["the step", "from", "you get"].map((h) => <th key={h} style={head}>{h}</th>)}</tr></thead>
            <tbody>{RULES.map(([n, from, to]) => <tr key={n}><td style={cell}>{n}</td><td style={cell}>{from.map((f, i) => <span key={f}>{i > 0 && ", "}<Fo>{f}</Fo></span>)}</td><td style={cell}><Fo>{to}</Fo></td></tr>)}</tbody>
          </table>
        </div>
        <p>And these two look just as good and aren&rsquo;t allowed:</p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.1rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 500 }}>
            <tbody>{WRONG.map(([n, from, to, why]) => <tr key={n}><td style={cell}>{n}</td><td style={cell}>{from.map((f, i) => <span key={f}>{i > 0 && ", "}<Fo>{f}</Fo></span>)}</td><td style={{ ...cell, color: "var(--bad)" }}>✗ <Fo>{to}</Fo></td><td style={cell}>{why}</td></tr>)}</tbody>
          </table>
        </div>
        <p>
          To prove an arrow <Fo>{"P -> Q"}</Fo>, assume <M>P</M> for the moment, and derive <M>Q</M>. That&rsquo;s allowed too, and it&rsquo;s how most proofs begin.
        </p>

        <h2>What a good method must do</h2>
        <p>Let a method derive sentences from a knowledge base, by whatever steps. Two questions decide whether you can trust it:</p>
        <ul>
          <li><strong>Sound:</strong> does everything that it derives really follow? It never says anything wrong.</li>
          <li><strong>Complete:</strong> does it derive everything that follows? It never misses anything.</li>
        </ul>
        <p>
          Each alone is easy. A method that never opens its mouth is sound. One that says yes to everything is complete. You want both.
        </p>
        <p>
          <strong>Checking all models</strong> has both. Go through all rows, keep those in which the knowledge base is true, and see whether the question is true in every one of them. That&rsquo;s the definition itself, so it can&rsquo;t be wrong. The price is time: <M>{r`2^n`}</M> rows for <M>n</M> letters. It needs little memory, because you can look at one row after the
          other. And in the worst case, nobody knows a method that&rsquo;s fundamentally faster.
        </p>

        <Callout color={ORCHID} title="“It doesn’t follow” isn't “it's false”">
          <p style={{ marginBottom: 0 }}>
            If a witness can&rsquo;t say that the man had a beard, that doesn&rsquo;t mean that he had none. When a sentence doesn&rsquo;t follow, look at its negation separately. Often neither follows. Databases work differently: what isn&rsquo;t in the table counts as false. That&rsquo;s a convention, and you have to agree on it.
          </p>
        </Callout>

        <p>
          Start with all eight worlds for P, Q and R. Every sentence you learn throws some of them out. After each one, the program asks the same three questions about the worlds that are left.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeWorlds} />
        <CodeOutput>{outWorlds}</CodeOutput>
        <p>
          The program only uses the definition. It counts the worlds that are left, and the worlds left in which the question is true. After the last sentence, no world is left, and it says yes to everything.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={ORCHID}
          verify="4, 1, 0"
          title="Which worlds are left?"
          technique="rule out, then look at the rest"
          given={<>You know <Fo>{"P | Q"}</Fo> and <Fo>{"Q -> R"}</Fo>. How many of the eight worlds for <M>P</M>, <M>Q</M> and <M>R</M> are left? Does <Fo>{"P | R"}</Fo> follow, and does <Fo>{"R"}</Fo>? (1 for yes, 0 for no.)</>}
          read={<>Two sentences that share the letter <M>Q</M>.</>}
          plan={<>Go by <M>Q</M>, since both sentences contain it.</>}
          parts={[
            {
              title: <>The worlds that are left</>,
              steps: [
                { do: <><M>{r`Q`}</M> is in both sentences, so split by <M>{r`Q`}</M>.</> },
                { do: <><strong>Q is true.</strong> Then <Fo>{"P | Q"}</Fo> holds, whatever <M>{r`P`}</M> is. <Fo>{"Q -> R"}</Fo> needs <M>{r`R`}</M> to be true. So <M>{r`P`}</M> is free: 2 worlds.</> },
                { do: <><strong>Q is false.</strong> Then <Fo>{"P | Q"}</Fo> needs <M>{r`P`}</M> to be true. <Fo>{"Q -> R"}</Fo> holds, whatever <M>{r`R`}</M> is. So <M>{r`R`}</M> is free: 2 worlds.</>, math: r`\begin{array}{c|ccc} & P & Q & R \\ \hline 1 & T & T & T \\ 2 & F & T & T \\ 3 & T & F & T \\ 4 & T & F & F \end{array}` },
              ],
              so: <>4 worlds</>,
            },
            {
              title: <>Does <Fo>{"P | R"}</Fo> follow?</>,
              steps: [
                { do: <>It has to be true in all four. In worlds 1, 2 and 3, <M>{r`R`}</M> is true. In world 4, <M>{r`P`}</M> is.</> },
              ],
              so: <>Yes: 1</>,
            },
            {
              title: <>Does <Fo>{"R"}</Fo> follow?</>,
              steps: [
                { do: <>In world 4, <M>{r`R`}</M> is false. One such world is enough.</> },
              ],
              so: <>No: 0</>,
            },
          ]}
          answer={<>4 worlds, then 1 and 0.</>}
          check={<>With steps: <Fo>{"P | Q"}</Fo>. If <M>P</M>, then <Fo>{"P | R"}</Fo>. If <M>Q</M>, then <M>R</M>, and so <Fo>{"P | R"}</Fo>. That&rsquo;s the rule of cases.</>}
          trap={<>Stopping at &ldquo;true in three of the four&rdquo;. Most isn&rsquo;t all. Follows means in every one.</>}
        />

        <Worked
          n={2}
          accent={ORCHID}
          verify="4"
          title="A chain of small steps"
          technique="work backwards from the goal, then write it forwards"
          given={<>You know <Fo>{"(A & B) -> C"}</Fo>, <Fo>{"D -> B"}</Fo>, <Fo>{"A"}</Fo>, <Fo>{"D"}</Fo> and <Fo>{"C -> ~E"}</Fo>. Derive <Fo>{"~E"}</Fo> with the steps from the table. How many do you need at least?</>}
          read={<>A goal, and five sentences to get there.</>}
          plan={<><Fo>{"~E"}</Fo> needs <M>C</M>. That needs <M>A</M> and <M>B</M>. And <M>B</M> needs <M>D</M>.</>}
          steps={[
            { do: <>Think backwards first. For <Fo>{"~E"}</Fo> you need <M>{r`C`}</M>. For <M>{r`C`}</M> you need <M>{r`A`}</M> and <M>{r`B`}</M>. <M>{r`A`}</M> is known, and for <M>{r`B`}</M> you need <M>{r`D`}</M>, which is known too.</> },
            { do: <>Now write it down forwards. <strong>Step 1:</strong> from <Fo>{"D -> B"}</Fo> and <Fo>{"D"}</Fo> you get</>, math: r`B` },
            { do: <><strong>Step 2:</strong> join <M>{r`A`}</M> and <M>{r`B`}</M>.</>, math: r`A \land B` },
            { do: <><strong>Step 3:</strong> from <Fo>{"(A & B) -> C"}</Fo> and that, you get</>, math: r`C` },
            { do: <><strong>Step 4:</strong> from <Fo>{"C -> ~E"}</Fo> and <M>{r`C`}</M> you get</>, math: r`\neg E` },
          ]}
          answer={<>4 steps.</>}
          check={<>All five sentences were used. Without <M>D</M>, for instance, there&rsquo;s a world with <M>B</M> and <M>C</M> false and <M>E</M> true.</>}
          trap={<>Trying every step on every sentence. The rule &ldquo;weaken&rdquo; alone gives you endlessly many useless sentences. Start from the goal.</>}
        />

        <Worked
          n={3}
          accent={ORCHID}
          verify="1"
          title="Three boxes, one true label"
          technique="try the few possible worlds"
          given={<>One of three boxes holds a prize. The label on box 1 says: &ldquo;The prize isn&rsquo;t in here.&rdquo; On box 2: &ldquo;The prize is in box 3.&rdquo; On box 3: &ldquo;The prize isn&rsquo;t in here.&rdquo; Exactly one of the labels is true. Where&rsquo;s the prize?</>}
          read={<>There are only three worlds, not <M>{r`2^3`}</M>, because the prize is in exactly one box.</>}
          plan={<>For each place, count the true labels.</>}
          steps={[
            { do: <>The prize is in one of three boxes, so there are only three worlds. For each, find out which labels are true.</>, math: r`\begin{array}{l|ccc} \text{prize is} & \text{label 1: not in 1} & \text{label 2: in 3} & \text{label 3: not in 3} \\ \hline \text{in box 1} & \text{false} & \text{false} & \text{true} \\ \text{in box 2} & \text{true} & \text{false} & \text{true} \\ \text{in box 3} & \text{true} & \text{true} & \text{false} \end{array}` },
            { do: <>Exactly one label is true. That fits only the first row.</> },
          ]}
          answer={<>In box 1.</>}
          check={<>Labels 2 and 3 contradict each other, so exactly one of them is true. That&rsquo;s the one, and label 1 must be false.</>}
          trap={<>Believing a label because it sounds convincing. The labels are sentences whose truth is part of the question.</>}
        />

        <Worked
          n={4}
          accent={ORCHID}
          verify="32, 32, 192"
          title="How much does a knowledge base know?"
          technique="the worlds left are fixed, the others are free"
          given={<>A knowledge base over three letters has exactly 3 models. Two sentences count as the same if they have the same truth table. How many of the 256 different sentences follow from it? For how many does the negation follow? And how many are left open?</>}
          read={<>No sentence of the knowledge base is given. Its number of models is enough.</>}
          plan={<>A table has 8 places. In the 3 rows of the models, &ldquo;follows&rdquo; demands &ldquo;true&rdquo;.</>}
          parts={[
            {
              title: <>Sentences that follow</>,
              steps: [
                { do: <>With three letters, a truth table has 8 rows. A sentence is a choice of true or false in each of them. Three of the rows are the models.</> },
                { do: <>They must be true in the 3 models. In the other 5 rows they may be anything.</>, math: r`2^5 = 32` },
              ],
              so: <>32</>,
            },
            {
              title: <>Sentences whose negation follows</>,
              steps: [
                { do: <>They must be false in the 3 models, and again the other 5 rows are free.</>, math: r`2^5 = 32` },
              ],
              so: <>32</>,
            },
            {
              title: <>Open sentences</>,
              steps: [
                { do: <>All the others are true in some models and false in others.</>, math: r`256 - 32 - 32 = 192` },
              ],
              so: <>192</>,
            },
          ]}
          answer={<>32, 32 and 192.</>}
          check={<>With a single model, it would be 128, 128 and 0. If you know the real world, every question has an answer.</>}
          trap={<>Counting the sentences of the knowledge base itself. What it knows is far more than what it says.</>}
        />

        <Proof title="why the three questions are one" color={ORCHID}>
          <p>
            Let <M>K</M> be the sentences of the knowledge base, joined by &ldquo;and&rdquo;. We show: <M>{r`K \models a`}</M> holds exactly if <M>{r`K \to a`}</M> is a tautology, and exactly if <M>{r`K \land \neg a`}</M> has no model.
          </p>
          <p>
            Take any world <M>w</M>, and ask whether it <strong>spoils</strong> the claim that <M>a</M> follows. It does if <M>K</M> is true in <M>w</M> and <M>a</M> is false. By definition, <M>{r`K \models a`}</M> says that no world does that.
          </p>
          <p>
            In which worlds is <M>{r`K \to a`}</M> false? An arrow is only false if its left side is true and its right side false. So it&rsquo;s false exactly in the worlds that spoil the claim. It&rsquo;s a tautology exactly if there are none.
          </p>
          <p>
            In which worlds is <M>{r`K \land \neg a`}</M> true? Where <M>K</M> is true and <M>a</M> is false. The same worlds again. So it has no model exactly if there are none.
          </p>
          <p>
            <strong>Learning more.</strong> From this you also see why conclusions are never taken back. If you add <M>c</M>, the models of <M>{r`K \land c`}</M> are among those of <M>K</M>. If none of the old ones spoils <M>a</M>, none of the new ones does.
          </p>
          <p>
            <strong>And a caution.</strong> If <M>K</M> has no model, nothing can spoil anything. Then <M>a</M> follows for every <M>a</M>, and <M>{r`\neg a`}</M> too. So before you trust a large knowledge base, find one world in which all of it is true.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Thinking in sets of worlds. What does &ldquo;doesn&rsquo;t follow&rdquo; give you? One world. What does a contradiction leave? None. With that, you can count sentences that you never wrote down.</p>
        <Practice accent={ORCHID} problems={ENTAILMENT_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/search-and-reasoning/propositional-logic", label: "Propositional logic" }}
          next={{ href: "/learn/search-and-reasoning/normal-forms-and-resolution", label: "Normal forms and resolution" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: give each world a probability in place of &ldquo;possible&rdquo; and &ldquo;ruled out&rdquo;, and learning a fact becomes <Link href="/learn/math-foundations/events-and-conditioning" style={link}>conditioning</Link>. A sentence that follows then has the probability 1.
        </p>
      </div>
    </article>
  );
}

const codeWorlds = `worlds = []
for P in [True, False]:
    for Q in [True, False]:
        for R in [True, False]:
            worlds.append((P, Q, R))

def ask(question, answers):
    "answers holds True or False for every world that's left"
    true = sum(answers)
    if true == len(answers):
        verdict = "follows"
    elif true == 0:
        verdict = "its negation follows"
    else:
        verdict = "can't tell"
    print("    ", question, "true in", true, "of", len(answers), "->", verdict)

def report(sentence):
    print("learned", sentence, "  worlds left:", len(worlds))
    ask("P or R", [P or R for P, Q, R in worlds])
    ask("R     ", [R for P, Q, R in worlds])
    ask("not Q ", [not Q for P, Q, R in worlds])

# keep only the worlds in which the new sentence is true
worlds = [(P, Q, R) for P, Q, R in worlds if P or Q]
report("P or Q")

worlds = [(P, Q, R) for P, Q, R in worlds if R or not Q]
report("Q implies R")

worlds = [(P, Q, R) for P, Q, R in worlds if not R]
report("not R")

worlds = [(P, Q, R) for P, Q, R in worlds if Q]
report("Q")`;

const outWorlds = `learned P or Q   worlds left: 6
     P or R true in 5 of 6 -> can't tell
     R      true in 3 of 6 -> can't tell
     not Q  true in 2 of 6 -> can't tell
learned Q implies R   worlds left: 4
     P or R true in 4 of 4 -> follows
     R      true in 3 of 4 -> can't tell
     not Q  true in 2 of 4 -> can't tell
learned not R   worlds left: 1
     P or R true in 1 of 1 -> follows
     R      true in 0 of 1 -> its negation follows
     not Q  true in 1 of 1 -> follows
learned Q   worlds left: 0
     P or R true in 0 of 0 -> follows
     R      true in 0 of 0 -> follows
     not Q  true in 0 of 0 -> follows`;
