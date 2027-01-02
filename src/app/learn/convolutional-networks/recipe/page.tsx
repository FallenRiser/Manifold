import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "A training recipe — Manifold",
  description:
    "From an empty folder to a trained network for pictures: look at the pictures first, sensible first settings, the order in which to add things, what each part of the modern recipe is for, and the five numbers to watch.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/convolutional-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function RecipePage() {
  return (
    <article>
      <LessonHeader
        chips={["Convolutional networks", "Practitioner"]}
        title={<>A training recipe</>}
        intro={<>The same network, the same photos. One team gets 76%, another 80%. The difference isn&rsquo;t genius. It&rsquo;s a list.</>}
      />

      <div className="lesson">
        <h2>Before the first run: look</h2>
        <p>
          Open two hundred of your pictures and look at them, one after the other, with their labels. It takes an hour and it&rsquo;s the best hour of the whole project. You&rsquo;ll find pictures that are upside down, labels that are wrong, two classes that nobody can tell apart, and the <Link href={`${R}/where-it-looks`} style={link}>mark in the corner</Link>.
        </p>
        <p>Then write down three things: how many pictures each class has, what the most frequent class alone would get, and how often <em>you</em> are right on a hundred of them. The first number is the floor, the last one is roughly the ceiling.</p>

        <h2>First settings</h2>
        <Facts
          head={["Setting", "Start with", "Why"]}
          rows={[
            ["Network", "a trained ResNet-50 or a small ConvNeXt", <>almost nobody should <Link key="a" href={`${R}/borrowing`} style={link}>start from nothing</Link></>],
            ["Size of the pictures", "224 by 224", "what these networks were trained with"],
            ["Colours", "subtract the mean, divide by the spread, with the numbers of the borrowed network", "otherwise its first layer sees a strange world"],
            ["Optimiser", "AdamW, 0.0001 for borrowed layers, ten times that for the new one", <>see <Link key="b" href="/learn/optimisation/which-one-when" style={link}>which one, when</Link></>],
            ["Step size over time", "short warm-up, then cooling to 0", "the end of the cooling brings the last points"],
            ["Batch", "as large as fits, 32 to 256", <>with the <Link key="c" href="/learn/optimisation/batch-and-step" style={link}>step size</Link> to match</>],
            ["Bending", "mirror if allowed, move, change size a little", "one question decides what’s allowed"],
          ]}
        />

        <PredictPrompt
          accent={AQUA}
          prompt={<>You&rsquo;ve written the whole program. What do you run first?</>}
          options={["All data, over the night", "One batch of 32 pictures, again and again, without any bending", "A tenth of the data for an hour"]}
          nudge="Locked in. It’s the second step below."
        />

        <h2>The order that saves you days</h2>
        <ol>
          <li><strong>Look at what goes in.</strong> Print one batch <em>exactly</em> as the network gets it, after all changes, with its labels. Half of all faults show up here.</li>
          <li><strong>One batch by heart.</strong> The loss must go to nearly 0. If it doesn&rsquo;t, stop, there&rsquo;s a fault.</li>
          <li><strong>Everything, simply.</strong> All pictures, no bending, no tricks. Write the result down. It&rsquo;s your first real number.</li>
          <li><strong>One thing at a time.</strong> Bending, larger pictures, a larger network, longer training. After each: better on new pictures, or out again.</li>
          <li><strong>Look at the mistakes.</strong> The hundred with the highest loss. Some are wrong labels. Repair these before you touch the network again.</li>
        </ol>

        <h2>What the modern recipe adds</h2>
        <Facts
          head={["Part", "What it does", "For whom"]}
          rows={[
            ["Train longer, 300 rounds instead of 90", "strong bending needs time", "from nothing, with a lot of data"],
            ["Mix two pictures, and their labels in the same shares", "the network must not be too sure", "large networks"],
            [<Link key="d" href="/learn/nn-regularisation/label-smoothing" style={link}>Soft labels</Link>, "0.9 instead of 1 for the right class", "when labels may be wrong"],
            ["Leave out whole blocks at random", "like dropout, for very deep networks", "50 layers and more"],
            [<Link key="e" href="/learn/optimisation/averaging" style={link}>Mean of the weights</Link>, "a calmer result for no work", "nearly always"],
          ]}
        />
        <p>
          Each of these brings a few tenths, all together 3 to 4 points. They&rsquo;re for the end. If your labels are wrong or your data leaks, they&rsquo;re decoration.
        </p>

        <h2>Five numbers to watch</h2>
        <Facts
          head={["Training", "New pictures", "It means", "Do"]}
          rows={[["loss high", "loss high", "it isn’t learning enough", "larger network, longer, higher step size"], ["loss low", "loss high", "it learns by heart", "more pictures, more bending"], ["loss low", "loss low, but useless later", "the test isn’t like real life", "pictures from the real source"], ["loss jumps", "–", "steps too large", "smaller steps, clipping"], ["accuracy stuck at the floor", "the same", "always the most frequent class", "balance the classes, check the labels"]]}
        />

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>Your network has 94%, your colleagues who label the pictures agree with each other in 95% of the cases. What next?</>,
            options: ["A larger network", "Clearer rules for labelling, because the rest is mostly disagreement", "More bending"],
            answer: 1,
            explain: <>You&rsquo;re close to the ceiling. If people can&rsquo;t agree on the last 5%, no network can learn them. Talk about the difficult cases, write down rules, and label again.</>,
          }]}
        />

        <Backlinks items={[{ label: "Tuning with ten tries", href: "/learn/optimisation/tuning" }, { label: "Bending the training pictures", href: `${R}/bending` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/convolutional-networks/modern", label: "What modern ones kept" }} next={{ href: "/learn/convolutional-networks/borrowing", label: "Borrowing a trained network" }} />
    </article>
  );
}
