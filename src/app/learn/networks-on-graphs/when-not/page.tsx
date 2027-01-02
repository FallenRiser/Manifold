import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/graphFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { AlikeOrNotLab } from "@/components/labs/AlikeOrNotLab";

export const metadata = {
  title: "When a graph is the wrong idea — Manifold",
  description:
    "Homophily and its opposite: a made-up town where links join the same kind in 0 to 100% of the cases, averaging against keeping yourself apart against ignoring the links, and a checklist for whether to build a graph at all.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/networks-on-graphs";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type Q_ = { "same kind": number[]; gcn: number[]; sage: number[]; none: number[] };
const Q = facts.alike as unknown as Q_;
const AT = [0, 3, 5, 7, 10];

export default function WhenNotPage() {
  return (
    <article>
      <LessonHeader
        chips={["Networks on graphs", "Practitioner"]}
        title={<>When a graph is the wrong idea</>}
        intro={<>Sellers have friends who are buyers. Whoever averages their neighbours turns every seller into a buyer.</>}
      />

      <div className="lesson">
        <h2>Birds of a feather</h2>
        <p>
          So far, everything worked because friends were alike. In the forum, 98.5% of the links join posts of the same group. The technical term is <strong>homophily</strong>. But it isn&rsquo;t a law of nature:
        </p>
        <Facts
          head={["Graph", "Do links join the same kind?"]}
          rows={[["papers citing each other", "mostly, by subject"], ["friends, by opinion", "mostly"], ["sellers and buyers", "never"], ["accounts of cheats", "rarely: they write to victims, not to each other"], ["amino acids in a protein", "sometimes this, sometimes that"], ["words in a sentence, by part of speech", "rarely: an article is followed by a noun"]]}
        />

        <PredictPrompt
          accent={CORAL}
          prompt={<>A town in which links <em>always</em> join opposites. Are the links worthless?</>}
          options={["Yes, because friends are never alike", "No, they’re worth as much as in a town in which everybody has only their own kind as friends", "They’re harmful for every method"]}
          nudge="Locked in. Move the slider in the lab to the left end."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Start at 100% and move left. Where does averaging (violet) fall below the grey line, so below ignoring the links? How does the orange method do in the same place? And what happens at 0%?</>}
          insight={<>Averaging falls below the grey line at 60% and climbs back above it at 20%. In between, you&rsquo;d do better to ignore the links. At 0% it&rsquo;s at 98%: if all friends are of the other kind, the mixture gives you away just as clearly. The orange method is never clearly worse than the grey line, and on the left it&rsquo;s far ahead.</>}
        >
          <AlikeOrNotLab />
        </LabFrame>

        <Facts
          head={["Links between the same kind", ...AT.map((i) => share(Q["same kind"][i]))]}
          nums={[1, 2, 3, 4, 5]}
          rows={([["gcn", "averages itself with its friends (GCN)"], ["sage", "keeps itself and its friends apart (SAGE)"], ["none", "ignores the links"]] as const).map(([k, n]) => [n, ...AT.map((i) => share(Q[k][i]))])}
        />
        <p>
          At 30%, the single pot gets {share(Q.gcn[3])}, worse than no graph at all. Kept apart, it&rsquo;s {share(Q.sage[3])}. At 50%, a link is a coin toss, so nobody can learn anything from it. What counts isn&rsquo;t whether friends are alike. It&rsquo;s whether they tell you something.
        </p>

        <h2>Don&rsquo;t throw yourself into the pot</h2>
        <p>
          The simplest remedy is to keep yourself and your friends apart, with <Link href={`${R}/asking-a-few`} style={link}>two matrices</Link>. Then the network can learn &ldquo;the more my friends look like <em>that</em>, the more I&rsquo;m the opposite&rdquo;. With a single pot, it can&rsquo;t: once you&rsquo;ve been stirred in with your friends, you can&rsquo;t be fished out again.
        </p>

        <h2>Do you need a graph at all?</h2>
        <Facts
          head={["Ask yourself", "If not"]}
          rows={[
            ["Do the links really exist, or have I made them up from the table?", "then they contain nothing new. Only with few labels can they help"],
            ["Does a neighbour say something that isn’t in my own row?", "a table is enough"],
            ["Will the links be there when I need the answer?", <Link key="a" href={`${R}/leaks`} style={link}>then it’s a leak</Link>],
            ["Is the averaging baseline better than no graph?", "then a network on it won’t be either"],
            ["Can I still explain and maintain it in a year?", "hand-made numbers (friends, triangles, mean of the neighbours) in a table are simpler to look after"],
          ]}
        />
        <p>
          The third way is often the best one: <strong>use the graph to make columns</strong>, and leave the rest to <Link href="/learn/boosting" style={link}>boosted trees</Link>. How many friends? How many complaints among them? How old is the newest link? That runs fast, and people understand it.
        </p>

        <h2>Where they&rsquo;re really strong</h2>
        <ul>
          <li><strong>Molecules and materials</strong>, where the links are the matter itself.</li>
          <li><strong>Simulating</strong> water, glass or the weather: particles that push their neighbours, step by step.</li>
          <li><strong>Very large recommendation systems</strong>, where a small gain counts a million times.</li>
          <li><strong>Roads and arrival times</strong>, since a traffic jam travels along the edges.</li>
        </ul>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>You have a table of 50,000 customers without any links and good labels for all of them. Somebody suggests linking similar customers and training a graph network. What do you say?</>,
            options: ["A good idea, graphs are modern", "Probably not: the links would be worked out from the same columns, and with so many labels, boosted trees know the neighbourhood already", "Only with attention"],
            answer: 1,
            explain: <>A tree already puts similar customers into the same leaf. With only 50 labels, it would be different: then the unlabelled customers could help, as on the last page.</>,
          }]}
        />

        <Backlinks items={[{ label: "Which one, for tables?", href: "/learn/boosting" }, { label: "When not to (optimisers)", href: "/learn/optimisation/when-not-to" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/networks-on-graphs/simple-rivals", label: "Against simple rivals" }} next={{ href: "/learn/networks-on-graphs/mixed-set", label: "Mixed set" }} />
    </article>
  );
}
