import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { M, MathBlock } from "@/components/Math";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import Ki from "@/data/more/kinds.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { KindArrowsLab } from "@/components/labs/KindArrowsLab";

export const metadata = {
  title: "Friends of different kinds — Manifold",
  description:
    "Knowledge graphs: facts as triples, an arrow for each kind of link, and hidden family facts that the model works out by itself. Why arrows fail at marriage, what a table can do instead, and where graphs with several kinds of nodes and links are used.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/networks-on-graphs";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
type Way = { first: number; "first three": number; "by kind": Record<string, [number, number]> };
const D = Ki as unknown as { people: number; facts: number; ways: Record<string, Way>; "length of the arrow": Record<string, number>; "there and back": number; "two steps": number };
const arrow = D.ways["one arrow for each kind"], table = D.ways["one table for each kind"], L = D["length of the arrow"], K = Object.keys(L);

export default function KindsOfLinksPage() {
  return (
    <article>
      <LessonHeader
        chips={["Networks on graphs", "Practitioner"]}
        title={<>Friends of different kinds</>}
        intro={<>Ada is Ben&rsquo;s wife, Ina&rsquo;s mother and Rosa&rsquo;s grandmother. Three links, and each means something else. If you treat them all alike, you lose nearly everything.</>}
      />

      <div className="lesson">
        <h2>Facts in three parts</h2>
        <p>
          So far, a link was just a link. In many graphs there are several kinds: <em>wrote</em>, <em>lives in</em>, <em>is allergic to</em>. Then every fact has three parts, who, how and whom:
        </p>
        <p style={{ textAlign: "center", fontSize: "1.08rem" }}>(Ada, <em>married to</em>, Ben) &nbsp;&nbsp; (Ada, <em>parent of</em>, Ina) &nbsp;&nbsp; (Ina, <em>parent of</em>, Rosa)</p>
        <p>
          A collection of such facts is a <strong>knowledge graph</strong>. The boxes with facts beside your search results come from one with billions of them. And they always have gaps. Can you work out what&rsquo;s missing? If Ada is Ina&rsquo;s mother and Ina is Rosa&rsquo;s, you know who Rosa&rsquo;s grandmother is, even if nobody has written it down.
        </p>

        <h2>One arrow for each kind of link</h2>
        <p>
          Remember <Link href="/learn/text-as-numbers/sums-with-words" style={link}>sums with words</Link>, king minus man plus woman? The same idea, made into a method. Everybody gets a point. Each kind of link gets an arrow. If the fact is true, the arrow should lead from one point to the other:
        </p>
        <MathBlock>{r`\text{Ada} + \overrightarrow{\text{parent of}} \approx \text{Ina}`}</MathBlock>
        <p>
          Training moves points and arrows until that&rsquo;s so for all known facts. This is <strong>TransE</strong>. To ask a question, start at a person, follow the arrow, and see who&rsquo;s nearest to where you land.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>A family of {D.people} with {D.facts} facts of six kinds. A sixth of them is hidden. Which kind will the arrows be worst at?</>}
          options={["Grandparent of", "Parent of", "Those that work both ways, such as married to"]}
          nudge="Locked in. The bars in the lab show each kind."
        />
        <LabFrame
          accent={CORAL}
          tryThis={<>Tap the kinds one after the other and read why it works or fails. Then switch to one table for each kind. What gets better, what gets worse?</>}
          insight={<>Parents and grandparents: perfect. Marriage and siblings: poor. Aunts and uncles: never right on the first try. With a table for each kind, aunts and uncles go from {share(arrow["by kind"]["aunt or uncle of"][0])} to {share(table["by kind"]["aunt or uncle of"][0])}, and the easy kinds lose a little.</>}
        >
          <KindArrowsLab />
        </LabFrame>

        <h2>It has found rules by itself</h2>
        <p>Nobody told the model that &ldquo;child of&rdquo; is the reverse of &ldquo;parent of&rdquo;. Look at the arrows after training:</p>
        <Facts
          head={["Two arrows, one after the other", "Should come out as", "Is off by"]}
          nums={[2]}
          rows={[
            ["parent of, then child of", "back where you were", D["there and back"].toFixed(1)],
            ["parent of, twice", "grandparent of", D["two steps"].toFixed(1)],
          ]}
        />
        <p>
          For comparison: the arrow for &ldquo;parent of&rdquo; is {L["parent of"].toFixed(1)} long, the one for &ldquo;grandparent of&rdquo; {L["grandparent of"].toFixed(1)}, twice as long. So the rules are in there, as geometry.
        </p>

        <h2>Where arrows can&rsquo;t follow</h2>
        <p>
          <em>Married to</em> goes both ways. So the arrow must lead from Ada to Ben and also from Ben to Ada. Added up, that&rsquo;s twice the same arrow, and you should be back where you started. That only works with an arrow of length zero. But then Ada and Ben would be the same point, and so would everybody else&rsquo;s husband.
        </p>
        <p>
          A <strong>table</strong> for each kind can do more: turn, mirror, stretch. It has 256 numbers where the arrow has 16, so it needs more facts to learn from. Between the two there&rsquo;s a whole family of methods, such as turning by an angle instead of shifting. Half a turn, done twice, brings you back. So a turn can be married.
        </p>

        <h2>Several kinds in a graph network</h2>
        <p>
          The same goes for <Link href={`${R}/asking-neighbours`} style={link}>asking your neighbours</Link>. If a customer is linked to things they bought and things they sent back, don&rsquo;t throw both into one average. Take one average for each kind of link, each with its own weights, and then put the results together. The same with several kinds of nodes: customers, products and shops get weights of their own. In books, such graphs are called <strong>heterogeneous</strong>.
        </p>
        <Callout color={CORAL} title={<>Testing a knowledge graph is tricky</>}>
          Hide &ldquo;Ina is a child of Ada&rdquo; and leave &ldquo;Ada is a parent of Ina&rdquo; in the training facts, and the test is a gift. Our test has this gift in it, too, which is why the easy kinds come out so well. In serious tests, reverse facts are hidden together. It&rsquo;s the same trap as <Link href={`${R}/leaks`} style={link}>leaks through the links</Link>.
        </Callout>

        <Quiz
          accent={CORAL}
          questions={[
            { q: "In TransE, the arrow for “capital of” leads from Paris to France. Where does it lead from Rome?", options: ["To France", "To Italy, if training worked", "Back to Paris"], answer: 1, explain: "It’s the same arrow for all facts of this kind. From Rome’s point it should end near Italy’s." },
            { q: "Which kind of link is hard for a single arrow?", options: ["born in", "is a neighbour of", "is older than"], answer: 1, explain: "If A is a neighbour of B, B is a neighbour of A. The arrow would have to lead there and back, which only the arrow of length zero can do." },
            { q: "Your graph has “bought” and “returned”. What happens if you treat both as the same link?", options: ["Nothing much", "Liking and disliking get mixed into one average", "Training gets faster and better"], answer: 1, explain: "The two say nearly opposite things about a customer. Keep them apart, with weights of their own." },
          ]}
        />
        <Backlinks label="Goes with" items={[{ label: "Sums with words, honestly", href: "/learn/text-as-numbers/sums-with-words" }, { label: "Entities and relationships", href: "/learn/databases" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/networks-on-graphs/recommendations", label: "Recommendations" }} next={{ href: "/learn/networks-on-graphs/simple-rivals", label: "Against simple rivals" }} />
    </article>
  );
}
