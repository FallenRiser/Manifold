import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/seeFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "Transformer or convolution? — Manifold",
  description:
    "A vision transformer against a convolutional and a plain network with 100, 400 and 1,200 training digits placed anywhere, three starts each: built-in assumptions against data, what bending and borrowed weights change, and how to choose.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/seeing-more";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type A = { mean: number; starts: number[] };
const Q = facts.tiles as unknown as Record<string, A> & { weights: Record<string, number> };
const ROWS = [["windows", "convolutional network"], ["tiles", "vision transformer"], ["tiles without places", "vision transformer without places"], ["plain", "plain network"]] as const;
const span = (a: A) => `${share(a.mean)} (${Math.round(Math.min(...a.starts) * 100)} to ${Math.round(Math.max(...a.starts) * 100)})`;

export default function TransformerOrConvolutionPage() {
  return (
    <article>
      <LessonHeader
        chips={["Seeing more than a label", "Practitioner"]}
        title={<>Transformer or convolution?</>}
        intro={<>The one comes with built-in knowledge about pictures. The other one comes with an open mind. Who learns faster from 100 examples, and who from 1,200?</>}
      />

      <div className="lesson">
        <h2>The race</h2>
        <p>
          The task you know: one little digit, <Link href="/learn/convolutional-networks/where-things-are" style={link}>somewhere</Link> on a canvas of 20 by 20. The digit lands somewhere else in every round, so there are always new pictures. But the <em>handwriting</em> comes from only 100, 400 or 1,200 different digits. Tested on 597 others.
        </p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>With 100 different digits: who&rsquo;s ahead?</>}
          options={["The transformer, it’s the more modern one", "The convolutional network, because it knows from the start that a digit stays a digit when it moves", "Both the same"]}
          nudge="Locked in. The table shows the mean of three starts, with the worst and the best one."
        />

        <Facts
          head={["Right on new digits", "100 digits", "400 digits", "1,200 digits", "Weights"]}
          nums={[1, 2, 3, 4]}
          rows={ROWS.map(([k, n]) => [n, ...["100", "400", "1200"].map((m) => span(Q[`${m} ${k}`])), Q.weights[k] ? big(Q.weights[k]) : big(Q.weights.tiles)])}
        />
        <p>
          The convolutional network leads at every size, with an eighth of the weights: {share(Q["100 windows"].mean, 1)} with 100 digits, where the transformer gets {share(Q["100 tiles"].mean, 1)}. The gap shrinks as the data grows, from {Math.round((Q["100 windows"].mean - Q["100 tiles"].mean) * 100)} points to {Math.round((Q["1200 windows"].mean - Q["1200 tiles"].mean) * 100)} at 1,200 digits, but here it doesn&rsquo;t close. With 100 digits, the transformer is no better than the plain network. From 400 on, it pulls clearly ahead of it. And the place vectors hardly matter: without them, the transformer is level from 400 digits on, within the spread of the starts. On a canvas where the digit can land anywhere, where a tile sits says little.
        </p>

        <h2>Knowledge or data</h2>
        <p>
          A built-in assumption is worth as much as the data that would be needed to learn it. If you have little data, it&rsquo;s a gift. If you have hundreds of millions of pictures, it eventually becomes a <strong>corset</strong>: there are connections in pictures that a small window doesn&rsquo;t see. In the original experiments, the transformer fell behind with a million pictures and was ahead with 300 million.
        </p>
        <p>
          Our little race can only show the left end of this story. At the right end, I have to rely on what others have measured.
        </p>

        <h2>Since then, the two have grown closer</h2>
        <ul>
          <li><strong>Better recipes for transformers.</strong> With strong <Link href="/learn/convolutional-networks/bending" style={link}>bending</Link> and a longer training, they get by with a million pictures as well.</li>
          <li><strong>Convolutions that copied.</strong> Larger windows, fewer bends, <Link href="/learn/convolutional-networks/modern" style={link}>other norms</Link>: with these, they caught up again.</li>
          <li><strong>Mixtures.</strong> A few convolutions at the front, attention behind. They learn quickly and still see far.</li>
        </ul>

        <h2>What should you take?</h2>
        <Facts
          head={["Situation", "Take"]}
          rows={[
            ["some hundred or thousand pictures of your own", <span key="a">a <Link href="/learn/convolutional-networks/borrowing" style={link}>borrowed</Link> network, whichever kind. The borrowing matters more than the kind</span>],
            ["training from nothing with little data", "a convolutional network"],
            ["a phone or a small chip", "a light convolutional network"],
            ["pictures and text together", "a transformer. Then both are made of words"],
            ["very many unlabelled pictures", <Link key="b" href={`${R}/hide-most-of-it`} style={link}>a transformer that fills in hidden tiles</Link>],
          ]}
        />

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>Without place vectors, the transformer sees a bag of tiles. Why can it still be far better than guessing in our race?</>,
            options: ["It cheats", "Tiles by themselves say a lot: a loop, a corner, a slanted stroke", "Because the digits are always in the same place"],
            answer: 1,
            explain: <>As with the <Link href="/learn/text-as-numbers/bag-of-words" style={link}>bag of words</Link>: the order is lost, the contents stay. Often that&rsquo;s enough for a good guess.</>,
          }]}
        />

        <Backlinks items={[{ label: "Which one (transformers)", href: "/learn/attention-and-transformers/which-one" }, { label: "Very few pictures", href: "/learn/convolutional-networks/few-pictures" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/seeing-more/patches-as-words", label: "Patches as words" }} next={{ href: "/learn/seeing-more/the-same-picture-twice", label: "The same picture twice" }} />
    </article>
  );
}
