import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "AdaGrad, Adam, AdaBoost — Manifold",
  description:
    "AdaGrad and Adam adapt the step of each weight. AdaBoost adapts the importance of each training example and builds many small models. What the names stand for, what each one adapts, and when you'd use which.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function AdaNamesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Core idea"]}
        title={<>AdaGrad, Adam, AdaBoost</>}
        intro={<>Three names that start with the same three letters. Two of them are cousins. The third belongs to a different family altogether, and nearly everybody mixes them up once.</>}
      />

      <div className="lesson">
        <h2>&ldquo;Ada&rdquo; means &ldquo;adaptive&rdquo;</h2>
        <p>
          Something in the method adjusts itself while it runs. That&rsquo;s all the three letters say. The question that sorts out the names is: <strong>adapts what?</strong>
        </p>

        <PredictPrompt
          accent={AMBER}
          prompt={<>Which of these isn&rsquo;t an optimiser?</>}
          options={["AdaGrad", "Adadelta", "Adam", "AdaBoost"]}
          nudge="Locked in. The table has the answer."
        />

        <Facts
          head={["Name", "It adapts", "By looking at", "You get"]} on={5}
          rows={[
            [<strong key="1">AdaGrad</strong>, "the step of each weight", "all its slopes so far", "one model"],
            [<strong key="2">RMSProp</strong>, "the step of each weight", "its recent slopes", "one model"],
            [<strong key="3">Adadelta</strong>, "the step of each weight, without a step size", "recent slopes and recent steps", "one model"],
            [<strong key="4">Adam, AdamW</strong>, "the step of each weight, with a memory for the direction", "recent slopes", "one model"],
            [<strong key="5">AdaMax, Nadam, AMSGrad</strong>, "the same as Adam, with one part changed", "the largest slope, one step ahead, the largest divisor", "one model"],
            [<strong key="6">AdaBoost</strong>, "the importance of each training example", "which examples were wrong so far", "many small models that vote"],
          ]}
        />

        <h2>Two tables, turned by ninety degrees</h2>
        <p>
          Picture the training data as a table, with a row for each example and a column for each feature. A linear model has one weight for each <em>column</em>.
        </p>
        <p>
          <strong>AdaGrad and Adam work on the columns.</strong> They ask: how far should <em>this weight</em> move now? A weight that has been pushed hard takes smaller steps. All examples are treated alike.
        </p>
        <p>
          <strong>AdaBoost works on the rows.</strong> It trains a small, simple model, often a tree with a single question. Then it looks at which <em>examples</em> that model got wrong, makes them more important, and trains the next small model on that. In the end, all of them vote, and the better ones have more votes. There may be no gradient and no step size anywhere.
        </p>

        <h2>So they aren&rsquo;t rivals</h2>
        <p>
          You never have to choose between Adam and AdaBoost, just as you never choose between a screwdriver and a table. Adam is a way to <em>train</em> a model whose weights have slopes, for example a neural network. AdaBoost <em>is</em> a model, made of many small ones.
        </p>
        <ul>
          <li><strong>A neural network?</strong> You need an optimiser: AdamW or SGD with momentum.</li>
          <li><strong>A linear model with rare features?</strong> AdaGrad is a good optimiser for it.</li>
          <li><strong>A table with a few thousand rows and a few dozen columns?</strong> Consider boosting. Today that usually means <Link href="/learn/boosting/gradient-boosting" style={link}>gradient boosting</Link>, the younger and stronger relative of AdaBoost.</li>
        </ul>
        <p>
          One thread does connect them. You can read AdaBoost as descent too, only that each step adds a whole small model and doesn&rsquo;t move a weight. The page on its <Link href="/learn/boosting/adaboost-exponential-loss" style={link}>exponential loss</Link> shows how.
        </p>

        <Quiz
          accent={AMBER}
          title="Who is it?"
          questions={[
            { q: <>After each round, the examples that were classified wrongly count for more.</>, options: ["AdaGrad", "Adam", "AdaBoost"], answer: 2, explain: <>It adapts the importance of examples. Optimisers don&rsquo;t change how much an example counts.</> },
            { q: <>The step of every weight shrinks for ever, because a sum of squares can only grow.</>, options: ["AdaGrad", "RMSProp", "AdaBoost"], answer: 0, explain: <>That&rsquo;s AdaGrad&rsquo;s strength with rare features and its weakness in long training. RMSProp repairs it with a mean that fades.</> },
            { q: <>It keeps a fading mean of the slopes <em>and</em> of their squares.</>, options: ["AdaGrad", "Adadelta", "Adam"], answer: 2, explain: <>The first mean gives the direction, the second one the scale. Adadelta has two means as well, but its second one is of the squared <em>steps</em>.</> },
          ]}
        />

        <Callout color={AMBER} title="In an interview">
          <p style={{ marginBottom: 0 }}>
            &ldquo;What&rsquo;s the difference between AdaBoost and Adam?&rdquo; It sounds like a trick question, and it is one. &ldquo;Adam adapts the learning rate of each parameter while training one model by gradient descent. AdaBoost adapts the weight of each training example while building an ensemble. They share only the word adaptive.&rdquo;
          </p>
        </Callout>

        <Backlinks label="More about the third one" items={[{ label: "AdaBoost", href: "/learn/boosting/adaboost" }, { label: "Its exponential loss", href: "/learn/boosting/adaboost-exponential-loss" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/where-adam-fails", label: "Where Adam goes wrong" }} next={{ href: "/learn/optimisation/only-the-direction", label: "Only the direction counts" }} />
    </article>
  );
}
