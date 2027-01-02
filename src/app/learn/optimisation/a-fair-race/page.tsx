import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import facts from "@/data/optimFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { FairRaceLab } from "@/components/labs/FairRaceLab";

export const metadata = {
  title: "A fair race — Manifold",
  description:
    "Seven optimisers, two networks, up to six step sizes each and five starts, 345 training runs. On the easy network they're all equal. On the hard one they aren't. And five rules for reading anybody's comparison, including this one.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const S = facts.fair.shallow as unknown as Record<string, { acc: number; spread: number; loss: number }>;
const D = facts.fair.deep as unknown as Record<string, { acc: number; spread: number; loss: number }>;
const ORDER: [string, string][] = [["sgd", "plain descent"], ["momentum", "momentum"], ["adagrad", "AdaGrad"], ["rmsprop", "RMSProp"], ["adam", "Adam"], ["lion", "Lion"], ["muon", "Muon"]];
const cell = (q?: { acc: number; spread: number }) => (q ? `${share(q.acc, 1)} (±${((q.spread * 100) / 2).toFixed(1)})` : "not run");

export default function FairRacePage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Practitioner"]}
        title={<>A fair race</>}
        intro={<>Every new optimiser comes with a graph in which it beats all the others. If you add up the papers, everybody wins. How do you find out what&rsquo;s true for your job?</>}
      />

      <div className="lesson">
        <h2>How a race is won before it starts</h2>
        <p>
          The easiest way to win a comparison is to tune your own method for a week and to give the others the values from their manual. Nobody has to cheat for that. It happens by itself, because you care about your own method.
        </p>
        <p>So here are the rules of the race on this page:</p>
        <ol>
          <li>Every optimiser gets its own list of step sizes, wide enough that the best one lies neither at the beginning nor at the end.</li>
          <li>All of them see the same starts and the same batches.</li>
          <li>Every setting runs five times, and we look at the mean and the spread.</li>
          <li>All get the same number of steps.</li>
          <li>There are two different problems, an easy one and a hard one.</li>
        </ol>

        <PredictPrompt
          accent={AMBER}
          prompt={<>Seven optimisers, each at its best step size, on a network with one wide hidden layer that reads digits. How far apart are the best and the worst on new digits?</>}
          options={["Less than 2 points", "About 5 points", "More than 10 points"]}
          nudge="Locked in. The right-hand numbers in the lab tell you."
        />

        <LabFrame
          accent={AMBER}
          tryThis={<>First look only at the numbers on the right, for the wide network. Then at the coloured boxes: which optimiser has the longest dark stretch, so that it matters least which step size you choose? Now switch to the deep network and compare both again.</>}
          insight={<>On the easy network, all seven lie between 95.0% and 96.6%. The colours differ much more than the results: with a wrong step size, every one of them fails. On the deep, narrow network the picture changes. Plain descent reaches 78.6%, Adam 91.0% and Muon 91.4%, even with their best step sizes. The optimiser matters when the landscape is hard.</>}
        >
          <FairRaceLab />
        </LabFrame>

        <h2>Now with the spread</h2>
        <Facts head={["Optimiser", "One wide layer", "Eight narrow layers"]} nums={[1, 2]} rows={ORDER.map(([k, n]) => [n, cell(S[k]), cell(D[k])])} />
        <p>
          The number in brackets is half the distance between the best and the worst of the five starts. In the left column, the differences between optimisers are about as large as the differences between two <em>starts</em> of the same optimiser. So nobody has won. Whoever takes a single run and puts RMSProp first has measured luck.
        </p>
        <p>
          In the right column, plain descent is really behind: the gap to Adam is 12 points and more than the spread. But between Adam, Muon and AdaGrad you still can&rsquo;t decide.
        </p>

        <h2>Reading other people&rsquo;s races</h2>
        <ul>
          <li><strong>Was everybody tuned?</strong> Look for the list of step sizes. If there&rsquo;s only one for the rivals, stop reading.</li>
          <li><strong>How many starts?</strong> With one, a difference below a point or two means nothing.</li>
          <li><strong>The same what?</strong> The same steps, the same epochs, the same time, the same computing power? A method that takes twice as long for each step looks great in a graph over steps.</li>
          <li><strong>Training loss or new data?</strong> Adam had by far the lowest training loss on the easy network and wasn&rsquo;t better on new digits.</li>
          <li><strong>Where does it lose?</strong> A comparison without a single defeat is an advertisement.</li>
        </ul>

        <Quiz
          accent={AMBER}
          quick
          questions={[{
            q: <>A blog reports 93.1% for a new optimiser and 92.4% for Adam, one run each, Adam with its default step size. What do you know now?</>,
            options: ["The new one is better", "The new one is better for this problem", "Nearly nothing"],
            answer: 2,
            explain: <>One run each, and only one of them tuned. In our race, two starts of the <em>same</em> optimiser differed by up to 2.6 points on the easy network and by 8 on the hard one.</>,
          }]}
        />

        <Callout color={AMBER} title="What this race can't tell you">
          <p style={{ marginBottom: 0 }}>
            It&rsquo;s one data set with 1,797 small pictures and two small networks. For a language model with billions of weights, the order may be different. What carries over isn&rsquo;t the ranking. It&rsquo;s the way of finding out.
          </p>
        </Callout>
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/batch-and-step", label: "Batch size and step size move together" }} next={{ href: "/learn/optimisation/which-one-when", label: "Which one, when" }} />
    </article>
  );
}
