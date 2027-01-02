import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { Backlinks } from "@/components/Backlinks";
import { Practice } from "@/components/Practice";
import { FastRoute } from "@/components/FastRoute";
import { GRAPH_PROBLEMS } from "@/content/graphs/mixed";

export const metadata = {
  title: "Mixed set — Manifold",
  description:
    "Sixteen problems across the whole track on graph networks: reach and weights, pooling, attention with false links, trees and bottlenecks, distances in molecules, three-step paths, honest splits, and when links help. Complete solutions.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/networks-on-graphs";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function MixedSetPage() {
  return (
    <article>
      <LessonHeader
        chips={["Networks on graphs", "Practice"]}
        title={<>Mixed set</>}
        intro={<>Clubs, molecules, films, false links and a leak. Sixteen problems from the whole track, in no helpful order.</>}
      />

      <div className="lesson">
        <h2>Before you start</h2>
        <p>
          On the page by hand, you always knew that a round was wanted. Here you first have to find out what the question is about: a single node, a pair, the whole graph, or the test itself.
        </p>

        <FastRoute
          accent={CORAL}
          moves={[
            [<>&ldquo;Is it worth a graph?&rdquo;</>, <>How often do links join the same kind? Compare with what you&rsquo;d expect by chance.</>],
            [<>&ldquo;A number for the whole graph&rdquo;</>, <>Grows with size? Then sum. Independent of size? Then mean.</>],
            [<>&ldquo;How many ways?&rdquo;</>, <>Powers of the table, or products of the two-sided table.</>],
            [<>&ldquo;Too much news&rdquo;</>, <>In a tree with b children, there are <M>{r`b^k`}</M> leaves after k steps, but the state stays equally large.</>],
            [<>&ldquo;Is the test honest?&rdquo;</>, <>Would this link, this label, this number already exist at the moment of the question?</>],
          ]}
          heart={[<>Friends help when they say something that isn&rsquo;t in your own row.</>, <>Few rounds, fair averages, and always a simple rival alongside.</>]}
          careful={[<>Each edge of an undirected graph stands in the table twice.</>, <>Sum of all numbers of friends = 2 &times; edges (without counting yourself).</>]}
        />

        <h2>Practice</h2>
        <Practice accent={CORAL} problems={GRAPH_PROBLEMS} />

        <Backlinks items={[{ label: "One round by hand", href: `${R}/one-round-by-hand` }, { label: "When a graph is the wrong idea", href: `${R}/when-not` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/networks-on-graphs/when-not", label: "When a graph is the wrong idea" }} next={{ href: "/learn/worked-on-my-desk-capstone", label: "It worked on my desk", lead: "Next track:" }} />
    </article>
  );
}
