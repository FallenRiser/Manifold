import { Callout, LessonHeader, PrevNext } from "@/components/lesson";
import { OnePage } from "@/components/OnePage";
import { SEARCH_SHEET } from "@/content/revision/sheetComputing";

export const metadata = {
  title: "Search, logic and uncertainty, on one page — Manifold",
  description: "The searches compared, heuristics, minimax, alpha-beta, propositional and predicate logic, resolution, Bayesian networks and sampling, on one page. Cover the answers and test yourself, or print it.",
};

const LIME = "var(--c-fundamentals)";

export default function SearchSheetPage() {
  return (
    <article>
      <LessonHeader
        chips={["Revision", "On one page"]}
        title={<>Search, logic and uncertainty, on one page</>}
        intro={<>Six searches in one table, the rules of a game tree, what follows from what, and how a network of chances fits together.</>}
      />

      <div className="lesson">
        <div className="not-on-paper">
          <p>
            Read it once. Then cover the answers, go down the left side, and say each one aloud before you look. If one doesn&rsquo;t come, follow the small link under it.
          </p>
          <Callout color={LIME} title={<>Refute it with something tiny</>}>
            <p style={{ margin: 0 }}>Does it <em>always</em> hold? Try a world with two people, a graph with three nodes, or a formula with two letters. One counterexample settles it, and it takes less time than a proof.</p>
          </Callout>
        </div>

        <OnePage blocks={SEARCH_SHEET} accent={LIME} />

        <PrevNext
          prev={{ href: "/learn/revision/machine-learning", label: "Machine learning" }}
          next={{ href: "/practice", label: "What’s still waiting for you", lead: "" }}
        />
      </div>
    </article>
  );
}
