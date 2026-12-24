import Link from "next/link";
import { ComeBack } from "@/components/ComeBack";

export const metadata = {
  title: "Come back to these — Manifold",
  description: "Every problem you missed or skipped, across the whole site, in one list. Solve one and it leaves the list.",
};

export default function PracticePage() {
  return (
    <main>
      <section className="hero hero-map" data-fam="fundamentals">
        <div className="hero-inner">
          <h1>Come back to these</h1>
          <p className="hero-sub">
            Every problem you missed or skipped lands here, from any page. Solve it and it leaves the list. A day&rsquo;s
            gap helps: getting it right tomorrow is worth more than getting it right twice today.
          </p>
          <Link href="/learn/revision/paper-one" className="hero-link">Nothing waiting? Sit a full paper against the clock →</Link>
        </div>
      </section>
      <ComeBack />
    </main>
  );
}
