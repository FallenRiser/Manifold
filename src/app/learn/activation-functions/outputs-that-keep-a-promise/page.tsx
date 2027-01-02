import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { M, MathBlock } from "@/components/Math";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/secondFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { PromiseLab } from "@/components/labs/PromiseLab";
import { HonestSpreadLab } from "@/components/labs/HonestSpreadLab";

export const metadata = {
  title: "Outputs that keep a promise — Manifold",
  description:
    "The last step of a network can guarantee things about its answer: never negative, shares that add up to one, or a number with its own margin of error. What each promise costs and gains, measured, and the loss that belongs to it.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/activation-functions";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
type Night = { "nights below zero": number; lowest: number; "off by": number; "off by, at night": number };
const N = facts.night as unknown as { heads: Record<string, Night> }, free = N.heads.nothing, soft = N.heads.softplus, exp = N.heads["exp, trained on counts"], tanh = N.heads["nothing, with tanh inside"];
type Trip = { curve: number[]; band: number[]; rmse: number; "inside, short": number; "inside, long": number; inside: number };
const T = facts.promise as unknown as { heads: Record<string, Trip> }, one = T.heads.nothing, two = T.heads["a number and a spread"];

export default function PromisePage() {
  return (
    <article>
      <LessonHeader
        chips={["Neural networks", "Practitioner"]}
        title={<>Outputs that keep a promise</>}
        intro={<>A shop can&rsquo;t sell minus two loaves. A network doesn&rsquo;t know that. What do you change so that it can&rsquo;t say it?</>}
      />

      <div className="lesson">
        <h2>The short list, as a reminder</h2>
        <p>
          The kind of answer decides the last step. Any number: leave it as it is. Yes or no: sigmoid. One of several: softmax. Several at once: a sigmoid for each. Which loss belongs to which, and why, is on <Link href="/learn/perceptron-to-mlp/the-output-layer" style={link}>The output layer is chosen by the task</Link>.
        </p>
        <p>
          All of these are promises. Sigmoid promises a number between 0 and 1. Softmax promises shares that add up to one. This page is about promises that aren&rsquo;t on that list, and about whether they&rsquo;re worth it.
        </p>

        <h2>Promise one: never below zero</h2>
        <p>
          A bakery writes down how much it sells, hour by hour. At night, next to nothing. A small ReLU network learns the curve from 400 hours. Its last step is left open, so it may say any number.
        </p>
        <PredictPrompt
          accent={CORAL}
          prompt={<>All the numbers it learned from are 0 or more. Will it ever predict less than zero?</>}
          options={["No, it has never seen a negative number", "Yes, but only once in a while", "Yes, for about half of the night hours"]}
          nudge="Locked in. In the lab, look “close to zero”."
        />
        <LabFrame
          accent={CORAL}
          tryThis={<>Look close to zero and compare the three last steps. Then look at the whole day. Does the promise cost anything there?</>}
          insight={<>Without a promise, {share(free["nights below zero"])} of the night hours come out negative, down to {free.lowest.toFixed(1).replace("-", "−")} loaves. With softplus it can&rsquo;t happen, and the nights are off by {soft["off by, at night"].toFixed(2)}, not {free["off by, at night"].toFixed(2)}. By day, nothing is lost. With exp and the loss for counts, the day gets better too.</>}
        >
          <PromiseLab />
        </LabFrame>
        <p>Why doesn&rsquo;t it know? Because to the network, &minus;0.4 is a fine answer when the truth is 0. It&rsquo;s closer than 0.5. Zero is a wall only for you. You have three ways to build it:</p>
        <Facts
          head={["Last step", "What it does", "When"]}
          rows={[
            [<strong key="s">softplus</strong>, <><M>{r`\ln(1 + e^z)`}</M>. Nearly 0 for negative numbers, nearly the number itself for large ones</>, "amounts, lengths, waiting times"],
            [<strong key="e">exp</strong>, <><M>{r`e^z`}</M>. Each step up multiplies the answer</>, "counts, prices, everything that changes by percent"],
            [<strong key="c">cutting off at 0</strong>, "Set negative answers to 0 afterwards", "quick repair of a finished network"],
          ]}
        />
        <p>
          And exp needs its own loss. Off by 4 is a lot when you expect 1 loaf, and normal when you expect 20. The loss for counts knows that (it comes from the <Link href="/learn/math-foundations/poisson" style={link}>Poisson distribution</Link>), and squared error doesn&rsquo;t:
        </p>
        <MathBlock>{r`\text{loss for counts} = p - y \ln p`}</MathBlock>
        <Callout color={CORAL} title={<>It isn&rsquo;t always broken</>}>
          I tried the same with tanh inside instead of ReLU. That network never went below zero, promise or not: its outer ends lie flat. ReLU networks go on in a straight line there, and a line that comes down doesn&rsquo;t know when to stop. So look at your smallest predictions first.
        </Callout>

        <h2>Promise two: say how sure you are</h2>
        <p>
          &ldquo;Your ride takes 12 minutes.&rdquo; Is that 11 to 13, or 5 to 30? For a short trip and a long one, the answer differs a lot. A network with one output can&rsquo;t tell you. All you have is its average error over all trips, the same for everybody.
        </p>
        <p>
          So give it <strong>two</strong> outputs: a number <M>{r`\mu`}</M> and a spread <M>{r`\sigma`}</M>, with softplus so that the spread stays positive. And train it with a loss that asks for both to be honest:
        </p>
        <MathBlock>{r`\text{loss} = \frac{(y - \mu)^2}{2\sigma^2} + \ln \sigma`}</MathBlock>
        <p>
          Read the two parts as a tug of war. The first says: if you&rsquo;re far off, you&rsquo;d better have admitted a large spread. The second says: but every bit of spread costs you. The best <M>{r`\sigma`}</M> is exactly as large as the typical miss. Nobody has to tell the network where it&rsquo;s unsure. It finds out.
        </p>
        <LabFrame
          accent={CORAL}
          tryThis={<>Look at a trip of 1 km and one of 11 km, with both kinds of network. Which of the two would you rather have on your phone?</>}
          insight={<>With one error for all, a trip of 1 km gets a band of plus or minus 12 minutes, which is silly, and long trips land outside it {Math.round((1 - one["inside, long"]) * 100)} times in 100 instead of 5. With its own spread, short trips stay inside {Math.round(two["inside, short"] * 100)} times in 100, and long ones {Math.round(two["inside, long"] * 100)} times.</>}
        >
          <HonestSpreadLab />
        </LabFrame>
        <p>
          Look at the overall share of trips inside the band: {share(one.inside)} and {share(two.inside)}. Nearly the same! A check over all trips together would have told you that both networks are fine. The difference only shows when you check short and long trips separately.
        </p>
        <p>
          It isn&rsquo;t free, though. For the longest trips, the second network says {two.curve[60].toFixed(0)} minutes where the first says {one.curve[60].toFixed(0)}. It can blame big misses on the spread, so it tries less hard to get the number itself right. Its overall error is a little larger, {two.rmse.toFixed(1)} minutes against {one.rmse.toFixed(1)}.
        </p>

        <h2>More promises of this kind</h2>
        <Facts
          head={["The answer must", "Last step", "Example"]}
          rows={[
            ["lie between two limits", <>sigmoid, then stretch it: <M key="m">{r`a + (b - a)\,\sigma(z)`}</M></>, "a steering angle"],
            ["add up to a fixed total", "softmax, times the total", "how a budget is split"],
            ["come in order: low, middle, high", "one output for the low one, softplus for each step upwards", "the 10%, 50% and 90% line of a forecast"],
            ["be a direction", "divide the arrow by its length", "which way a face looks"],
          ]}
        />
        <p>
          The pattern is always the same. Let the network say any numbers it wants, and put one fixed step behind them that can only produce legal answers. It learns to use that step, because the slope runs through it.
        </p>

        <Quiz
          accent={CORAL}
          questions={[
            { q: "Your ReLU network predicts waiting times and sometimes says −3 minutes. What’s the cleanest repair?", options: ["Train longer", "End with softplus and train again", "Add more layers"], answer: 1, explain: "Training longer makes the misses near zero smaller, but nothing forbids a negative answer. With softplus at the end it can’t happen, and the network learns with that in mind." },
            { q: "A network says a number and a spread. For one kind of input its misses are typically 8. What spread does the loss ask for there?", options: ["As small as possible", "About 8", "0, if the number is right on average"], answer: 1, explain: "Too small a spread makes the first part of the loss huge, too large a spread makes the second part grow. The balance is at the typical miss." },
            { q: "95 in 100 trips fall into the band your model gives. Is it honest about its uncertainty?", options: ["Yes, that’s what 95% means", "Perhaps not: check groups. Short trips may always fit and long ones often not", "No, it should be 100"], answer: 1, explain: "That’s what happened in the lab. The total was fine for both networks, and only the split into short and long showed which one was honest." },
          ]}
        />
        <Backlinks label="Goes with" items={[{ label: "The output layer is chosen by the task", href: "/learn/perceptron-to-mlp/the-output-layer" }, { label: "Prediction intervals", href: "/learn/linear-regression/prediction-intervals" }, { label: "Quantile forests", href: "/learn/random-forests/quantile-regression-forests" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/activation-functions/the-property-space", label: "The property space" }} next={{ href: "/learn/activation-functions/designing-a-new-one", label: "Designing a new one" }} />
    </article>
  );
}
