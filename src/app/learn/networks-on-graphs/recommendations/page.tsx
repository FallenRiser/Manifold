import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/graphFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { TasteLab } from "@/components/labs/TasteLab";

export const metadata = {
  title: "Recommendations — Manifold",
  description:
    "People and films as a two-sided graph: counting three-step paths, two lists of numbers per person and film, passing them along the links as LightGCN does, and a fair comparison with the most-watched list on simulated tastes.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/networks-on-graphs";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type G = { all: number; "knows few": number; "knows many": number };
const Q = facts.taste as unknown as { people: number; films: number; found: Record<string, G> };
const ROWS = [["the most watched", "the same ten most watched films for everybody"], ["people who liked this", "people who liked this also liked"], ["two lists of numbers", "a list of numbers for each person and film"], ["... passed along the links", "the same, passed along the links (LightGCN)"], ["the truth itself", "for comparison: the true tastes"]] as const;
const codeWays = `import numpy as np

films = ["Space One", "Space Two", "The Robot", "Love in Paris", "Two Letters", "The Kitchen"]
L = np.array([[1, 1, 0, 0, 0, 0],          # Ada
              [1, 1, 1, 0, 0, 0],          # Ben
              [0, 1, 1, 0, 0, 1],          # Cem
              [0, 0, 0, 1, 1, 0],          # Dora
              [0, 0, 0, 1, 1, 1]])         # Eli
ways = L @ L.T @ L                         # person -> film -> person -> film
ada = np.where(L[0] == 1, -1, ways[0])     # what she knows already doesn't count
print("three-step ways from Ada:", dict(zip(films, ada.tolist())))
print("suggestion:", films[ada.argmax()])

# LightGCN on the same table: every person and film starts with some numbers and takes the fair average of the other side
rng = np.random.default_rng(0)
U, V = rng.normal(size=(5, 8)), rng.normal(size=(6, 8))
N = L / np.sqrt(np.outer(L.sum(1), L.sum(0)))
u, v = U, V; all_u, all_v = [U], [V]
for _ in range(2):
    u, v = N @ v, N.T @ u                  # no weights, no bend
    all_u.append(u); all_v.append(v)
print("numbers per person after two rounds:", np.mean(all_u, axis=0).shape)`;
const outWays = `three-step ways from Ada: {'Space One': -1, 'Space Two': -1, 'The Robot': 3, 'Love in Paris': 0, 'Two Letters': 0, 'The Kitchen': 1}
suggestion: The Robot
numbers per person after two rounds: (5, 8)`;

export default function RecommendationsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Networks on graphs", "Practitioner"]}
        title={<>Recommendations</>}
        intro={<>You liked one film. Somebody else liked it too, and another one. Three steps through a graph, and there&rsquo;s your next evening.</>}
      />

      <div className="lesson">
        <h2>Two sides, and lines in between</h2>
        <p>
          On the left, people, on the right, films, and a line for each &ldquo;liked&rdquo;. There are no lines between people or between films. Such a graph is called <em>bipartite</em>. The question is: which line is missing?
        </p>

        <LabFrame
          accent={CORAL}
          tryThis={<>Look at what Ada gets suggested, and follow the ways in the drawing: from her to a film, back to somebody else, and on. Then give her a like for a love film. What changes? And what does she get if you take all her likes away?</>}
          insight={<>Ada gets &ldquo;The Robot&rdquo;: over Ben, there are two ways, and over Cem one. Nobody had to know that it&rsquo;s science fiction. Without any likes, there&rsquo;s no way out of her node, and the method has nothing to say. That&rsquo;s the famous <em>cold start</em>.</>}
        >
          <TasteLab />
        </LabFrame>

        <h2>Counting, with a table</h2>
        <CodeBlock setup={""} fromScratch={codeWays} />
        <CodeOutput>{outWays}</CodeOutput>
        <p>&ldquo;People who liked this also liked&rdquo; is nothing but a three-step way through this graph. That&rsquo;s been in use in shops for 25 years, and it&rsquo;s still good.</p>

        <h2>A list of numbers for everybody</h2>
        <p>The second classic: each person and each film gets a list of, say, 24 numbers, and the dot product says how well they fit. In training, a film that was liked should get a higher value than a random one:</p>
        <MathBlock>{String.raw`L = -\log\sigma\big(u\cdot v_{\text{liked}} - u\cdot v_{\text{random}}\big)`}</MathBlock>
        <p>
          And now the graph: before the comparison, everybody passes on their numbers along the lines, twice for example. Then a person consists partly of the films they liked, and a film partly of the people who like it. The method is called <strong>LightGCN</strong>, and what&rsquo;s remarkable is what it <em>leaves out</em>: no weights in the layers, no bends. People had tried both, and it got worse.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>Who profits most from passing the numbers along the links?</>}
          options={["People who have liked very many films", "People who have liked only a few films", "Everybody the same"]}
          nudge="Locked in. The table separates them."
        />

        <h2>Measured on made-up tastes</h2>
        <p>
          I made up {Q.people} people and {Q.films} films with hidden tastes, so that the truth is known. Two liked films per person are hidden. How many of them turn up among the ten suggestions?
        </p>
        <Facts
          head={["", "All", "Knows up to 5 films", "Knows more"]}
          nums={[1, 2, 3]}
          rows={ROWS.map(([k, n]) => [n, share(Q.found[k].all), share(Q.found[k]["knows few"]), share(Q.found[k]["knows many"])])}
        />
        <p>
          Passing along the links helps everybody: from {share(Q.found["two lists of numbers"].all, 1)} to {share(Q.found["... passed along the links"].all, 1)} overall. But not in the way you might expect. People who know more than 5 films gain {((Q.found["... passed along the links"]["knows many"] - Q.found["two lists of numbers"]["knows many"]) * 100).toFixed(1)} points, those with up to 5 only {((Q.found["... passed along the links"]["knows few"] - Q.found["two lists of numbers"]["knows few"]) * 100).toFixed(1)}. And for those who know few films, the plain list of the most watched ones is still better: {share(Q.found["the most watched"]["knows few"], 1)} against {share(Q.found["... passed along the links"]["knows few"], 1)}. The old &ldquo;people who liked this&rdquo; beats both lists of numbers, with {share(Q.found["people who liked this"].all, 1)}. Even the true tastes find only {share(Q.found["the truth itself"].all)}, because liking has chance in it. So in this small world, the 25-year-old method wins, and a new one has to beat it first.
        </p>

        <h2>What a table like this doesn&rsquo;t show</h2>
        <ul>
          <li><strong>The echo.</strong> People like what they get to see. A system that only suggests popular things makes them more popular still, and then learns from that.</li>
          <li><strong>New things never get a chance</strong> unless you show them now and then on purpose. It&rsquo;s the <Link href="/learn/learning" style={link}>exploring</Link> from reinforcement learning.</li>
          <li><strong>&ldquo;Clicked&rdquo; isn&rsquo;t &ldquo;liked&rdquo;.</strong> If you train on clicks, you get headlines that make people click.</li>
          <li><strong>Test on the future.</strong> Hide the <em>latest</em> likes, not random ones. Otherwise you <Link href={`${R}/leaks`} style={link}>predict yesterday from today</Link>.</li>
        </ul>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>Your new method finds 12% of the hidden films, &ldquo;the most watched&rdquo; finds 11%. What do you do?</>,
            options: ["Celebrate, it’s better", "Look at how far the difference reaches beyond chance, and at who profits. Perhaps a list of the most watched is enough", "Take more layers"],
            answer: 1,
            explain: <>The list of the most watched costs nothing and never breaks. A lead of one point must justify a whole system. Perhaps it&rsquo;s ten points for people with unusual tastes. Then it&rsquo;s worth it, for them.</>,
          }]}
        />

        <Backlinks items={[{ label: "Word vectors from counting", href: "/learn/text-as-numbers" }, { label: "PCA: a table as a product", href: "/learn/pca" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/networks-on-graphs/molecules", label: "Molecules" }} next={{ href: "/learn/networks-on-graphs/kinds-of-links", label: "Friends of different kinds" }} />
    </article>
  );
}
