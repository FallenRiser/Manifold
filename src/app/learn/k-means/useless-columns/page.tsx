import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/secondFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { DecisionPoint } from "@/components/DecisionPoint";
import { DrownLab } from "@/components/labs/DrownLab";

export const metadata = {
  title: "When useless columns drown the groups — Manifold",
  description:
    "Two hundred useless columns hardly hurt k-means if they're quiet. One loud one ruins it. And scaling every column, the usual advice, can rescue the groups or drown them. Measured both ways, with a rule for telling which case you're in.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/k-means";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const F = facts.drown as unknown as { useless: number[]; found: Record<string, number[][]>; contrast: number[][]; loud: Record<string, [number, number]> };
const at = (d: number) => F.useless.indexOf(d), hit = (k: string, d: number) => share(F.found[k][at(d)][0]);
const WAYS = ["as it is", "every column scaled to the same spread", "two PCA columns first", "scaled, then two PCA columns"], SHOW = [0, 2, 10, 20, 50, 200];
const far = (d: number) => `${Math.round((F.contrast[at(d)][1] / F.contrast[at(d)][0] - 1) * 100)}%`;

export default function UselessColumnsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Clustering", "Practitioner"]}
        title={<>When useless columns drown the groups</>}
        intro={<>Three clear groups, in two columns. Now add twenty columns that mean nothing. Does k-means still find the groups? That depends on something you probably do without thinking.</>}
      />

      <div className="lesson">
        <h2>Every column adds to the distance</h2>
        <p>
          A distance adds up what differs in <em>all</em> columns. A column of pure noise differs a little between any two points, whether they belong together or not. So it adds about the same to every distance. One such column doesn&rsquo;t matter. But they add up:
        </p>
        <Facts
          head={["Useless columns", "To a point of your own group", "To a point of another group", "That’s further by"]}
          nums={[1, 2, 3]}
          rows={[0, 20, 200].map((d) => [String(d), F.contrast[at(d)][0].toFixed(1), F.contrast[at(d)][1].toFixed(1), far(d)])}
        />
        <p>
          With 200 useless columns, a stranger is only {far(200)} further away than a friend. This is the <Link href="/learn/k-nearest-neighbors/the-curse-of-dimensionality" style={link}>curse of dimensionality</Link>, and the k-NN track explains where it comes from. Here we ask what it does to groups, and what helps.
        </p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>Two useful columns and twenty useless ones, all in the same units. Three ways to prepare them. Which one does the most damage?</>}
          options={["Doing nothing", "Scaling every column to the same spread", "PCA down to two columns"]}
          nudge="Locked in. Set the lab to 20 useless columns and try all three."
        />
        <LabFrame
          accent={AQUA}
          tryThis={<>Leave the preparation on &ldquo;nothing&rdquo; and go up to 200 columns. Then do the same with &ldquo;scale every column&rdquo;. At which number does each one break?</>}
          insight={<>Left alone, k-means puts most points in the right group even with 200 useless columns, where friends and strangers are hardly different any more. After scaling, twenty are enough: by then, it&rsquo;s hardly better than guessing.</>}
        >
          <DrownLab />
        </LabFrame>
        <p>That&rsquo;s one table. Here&rsquo;s the average over twelve, as the share of points in the right group. Guessing gets about a third.</p>
        <Facts
          head={["Prepared by", ...SHOW.map((d) => `${d} useless`)]}
          nums={[1, 2, 3, 4, 5, 6]}
          rows={WAYS.map((k) => [k === "as it is" ? "nothing" : k, ...SHOW.map((d) => hit(k, d))])}
        />

        <h2>Why did scaling hurt?</h2>
        <p>
          The three groups lie apart. That&rsquo;s why the two useful columns spread about twice as wide as the noise. This extra width <em>is</em> the signal. Scaling makes all columns equally wide, and so it removes exactly what gave the groups away.
        </p>
        <p>
          Think of a vote. Scaling gives each column one vote. Two columns vote for the groups, twenty vote for nothing in particular, and the twenty win.
        </p>

        <h2>And when does it help?</h2>
        <p>
          Now turn it round. The useless column is measured in large units and spreads five times as wide as the noise before. Perhaps it&rsquo;s a price in cents, or an account number.
        </p>
        <Facts
          head={["Loud useless columns", "Prepared by nothing", "Every column scaled"]}
          nums={[1, 2]}
          rows={Object.entries(F.loud).map(([d, [a, b]]) => [d, share(a), share(b)])}
        />
        <p>
          A single loud column is enough to destroy everything, and scaling brings the groups back. That&rsquo;s the case everybody has in mind when they say &ldquo;<Link href="/learn/k-means/why-scaling-matters" style={link}>always scale</Link>&rdquo;.
        </p>
        <Callout color={AQUA} title={<>The rule behind both</>}>
          Scaling means: every column has an equal say. That&rsquo;s right if every column has something to say. So <strong>choose the columns first, then scale</strong>. Scaling can&rsquo;t choose for you.
        </Callout>

        <h2>Doesn&rsquo;t PCA solve it?</h2>
        <p>
          PCA keeps the widest directions. Without scaling, those are the useful columns, and it works. After scaling, no column is wider than any other. If the useful ones also have nothing to do with each other, as here, PCA has no way to find them. With only two useless columns it&rsquo;s already down to {hit("scaled, then two PCA columns", 2)}.
        </p>
        <p>
          Real data is often kinder. The pixels of a digit, or the numbers of a word vector, move together in large bundles. PCA sees such bundles even after scaling. That&rsquo;s why <Link href="/learn/k-means/clustering-after-dimensionality-reduction" style={link}>clustering after reducing the dimensions</Link> works so well there.
        </p>

        <h2>How do you spot a useless column without labels?</h2>
        <ol>
          <li><strong>Ask what it means.</strong> Row numbers, account numbers and time stamps go out first. This step finds the most and costs nothing.</li>
          <li><strong>Draw each column on its own.</strong> A column that separates groups often has more than one hump. Noise has one.</li>
          <li><strong>Cluster twice,</strong> once with and once without scaling. If the groups change completely, the preparation made them, not the data.</li>
          <li><strong>Leave out some rows and repeat.</strong> Real groups come back. That has its own page: <Link href="/learn/k-means/cluster-stability" style={link}>cluster stability</Link>.</li>
        </ol>

        <DecisionPoint
          question={<>You want to group customers. You have 6 columns you believe in and 90 that somebody exported &ldquo;just in case&rdquo;. What do you do first?</>}
          options={[
            { label: "Cluster on the 6, scaled. Add others one at a time if you have a reason", verdict: "best", response: <>Yes. Six columns with an equal say. And you can explain the groups afterwards.</> },
            { label: "Scale all 96 and cluster", verdict: "miss", response: <>90 votes against 6. If most of the export is noise, you&rsquo;ll get groups that mean nothing, and k-means will never warn you.</> },
            { label: "PCA on all 96, then cluster", verdict: "close", response: <>Better, if the 6 useful ones move together. If they don&rsquo;t, PCA can&rsquo;t tell them from the rest, and you won&rsquo;t notice.</> },
          ]}
        />

        <Quiz
          accent={AQUA}
          questions={[
            { q: "Why do useless columns blur the groups?", options: ["They add about the same amount to all distances, so friend and stranger become more alike", "They make the program slower", "They move the centres to zero"], answer: 0, explain: "A noise column doesn’t care about groups. It adds to the distance to your own group and to other groups alike. After enough of them, the difference that mattered is a small part of the whole." },
            { q: "You scale your 30 columns, and the groups disappear. Before scaling they were clear. What may have happened?", options: ["Scaling always destroys groups", "The clear groups came from the widest columns: either real groups, or just one loud column", "k was wrong"], answer: 1, explain: "Both are possible, and you can’t tell from the clustering. Look at the widest columns. Do they mean something, or are they a price in cents?" },
            { q: "PCA on scaled columns keeps the first two components. When does it miss the useful columns?", options: ["When they have nothing to do with each other", "When they move together", "Never"], answer: 0, explain: "After scaling, all columns are equally wide. PCA can then only find columns that move together. Two useful columns that don’t are just two among many." },
          ]}
        />
        <Backlinks label="Goes with" items={[{ label: "The curse of dimensionality (k-NN)", href: "/learn/k-nearest-neighbors/the-curse-of-dimensionality" }, { label: "Standardise before you PCA", href: "/learn/pca/standardize-first" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/k-means/every-distance-has-its-centre", label: "Every distance has its own centre" }} next={{ href: "/learn/k-means/the-k-means-idea", label: "The k-means idea" }} />
    </article>
  );
}
