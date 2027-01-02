import Link from "next/link";
import { TIERS, FAMILIES, PILLARS, FOUNDATIONS, CAPSTONES } from "@/lib/siteMap";
import { SITE } from "@/lib/catalog";
import { Shelf } from "@/components/Shelf";
import { Reveal } from "@/components/Reveal";
import { Throughlines } from "@/components/Throughlines";
import { CapstoneCard } from "@/components/CapstoneCard";

export const metadata = {
  title: "The map — Manifold",
  description:
    "The full curriculum: every algorithm family, the cross-cutting pillars, and the theory spine, across four depth tiers.",
};

const SECTIONS = [
  {
    part: "Part one",
    title: "Algorithm families",
    sub: "Predict, classify, cluster, reduce — each a colour-coded world you can explore end to end.",
    groups: FAMILIES,
    unit: "tracks",
  },
  {
    part: "Part two",
    title: "Cross-cutting pillars",
    sub: "The craft every algorithm leans on: understanding data, judging models, and choosing between them.",
    groups: PILLARS,
    unit: "chapters",
  },
  {
    part: "Part three",
    title: "Foundations & theory",
    sub: "The mathematics underneath and the guarantees above — always there when you want to go deeper.",
    groups: FOUNDATIONS,
    unit: "chapters",
  },
] as const;

export default function MapPage() {
  return (
    <main>
      <section className="hero hero-map" data-fam="clustering">
      <div className="hero-inner">
        <h1>The map</h1>
        <p className="hero-sub">
          Everything Manifold teaches, as one connected atlas. One topic, four optional
          depths — start with intuition and descend as far as you like.
        </p>
        <Link href="/learn/start-here" className="hero-link">
          New to machine learning? Take the five-page on-ramp →
        </Link>

        <div className="proof">
          <span className="proof-item">
            <span className="proof-num">{SITE.livePages}</span>
            <span className="proof-label">pages written</span>
          </span>
          <span className="proof-item">
            <span className="proof-num">{SITE.completeTracks}</span>
            <span className="proof-label">tracks complete</span>
          </span>
          <span className="proof-item">
            <span className="proof-num">{SITE.plannedPages - SITE.livePages}</span>
            <span className="proof-label">still to write</span>
          </span>
        </div>
      </div>
      </section>

      <div className="page" style={{ paddingBottom: 112 }}>
      <Reveal>
        <div className="depthscale">
          <div className="depthscale-head">Read at any depth — descend as far as you like</div>
          <div className="depthgrid">
            {TIERS.map((t) => (
                <div key={t.n}>
                  <div className="depthstep-row">
                    <span className={`depthbadge depth-${t.n}`}>{t.n}</span>
                    <span className="depthstep-name">{t.name}</span>
                  </div>
                  <div className="depthstep-blurb">{t.blurb}</div>
                </div>
            ))}
          </div>
        </div>
      </Reveal>

      <Reveal delay={120}>
        <section className="chapter">
          <div className="chapter-eyebrow">How the worlds connect</div>
          <h2 className="chapter-title">The ideas that cross families</h2>
          <p className="chapter-sub">
            No family is sealed off. These are the places where one world&rsquo;s idea turns up wearing
            another world&rsquo;s name — worth knowing before you pick where to start, because learning
            either side makes the other cheaper. Looking for an order instead?{" "}
            <Link href="/learn/start-here/pick-your-path" className="hero-link">Every track, and what to read before it →</Link>
          </p>
          <Throughlines />
        </section>
      </Reveal>

      <section className="chapter" id="capstones" style={{ scrollMarginTop: 80 }}>
        <Reveal>
          <div className="chapter-eyebrow">The capstones</div>
          <h2 className="chapter-title">Where it all comes together</h2>
          <p className="chapter-sub">
            Applied, end-to-end projects on real datasets — every stage from framing to a shipped model,
            each with its own identity. The place to see the whole workflow at once.
          </p>
        </Reveal>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 400px), 1fr))", gap: 16 }}>
          {CAPSTONES.map((c, i) => (
            <Reveal key={c.href} delay={i * 55} style={{ height: "100%" }}>
              <CapstoneCard capstone={c} />
            </Reveal>
          ))}
        </div>
      </section>

      {SECTIONS.map((sec) => (
        <section key={sec.part} className="chapter">
          <Reveal>
            <div className="chapter-eyebrow">{sec.part}</div>
            <h2 className="chapter-title">{sec.title}</h2>
            <p className="chapter-sub">{sec.sub}</p>
          </Reveal>
          <Shelf groups={[...sec.groups]} unit={sec.unit} />
        </section>
      ))}
      </div>
    </main>
  );
}
