import Link from "next/link";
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
import { MoleculeLab } from "@/components/labs/MoleculeLab";

export const metadata = {
  title: "Molecules — Manifold",
  description:
    "Graph regression on 39 alkanes and their boiling points: the 1947 idea of adding up distances, a small graph network with sum and mean pooling, leave-one-out errors against one simple formula, and what matters with real molecules.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/networks-on-graphs";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const Q = facts.molecules as unknown as Record<string, number>;
const codeWiener = `import numpy as np

# Boiling points in degrees Celsius of the molecules with seven carbon atoms: (bonds, boiling point)
seven = {
    "heptane":                ([(0, 1), (1, 2), (2, 3), (3, 4), (4, 5), (5, 6)], 98.4),
    "3-ethylpentane":         ([(0, 1), (1, 2), (2, 3), (3, 4), (2, 5), (5, 6)], 93.5),
    "3-methylhexane":         ([(0, 1), (1, 2), (2, 3), (3, 4), (4, 5), (2, 6)], 91.9),
    "2-methylhexane":         ([(0, 1), (1, 2), (2, 3), (3, 4), (4, 5), (1, 6)], 90.0),
    "2,3-dimethylpentane":    ([(0, 1), (1, 2), (2, 3), (3, 4), (1, 5), (2, 6)], 89.8),
    "3,3-dimethylpentane":    ([(0, 1), (1, 2), (2, 3), (3, 4), (2, 5), (2, 6)], 86.1),
    "2,2,3-trimethylbutane":  ([(0, 1), (1, 2), (2, 3), (1, 4), (1, 5), (2, 6)], 80.9),
    "2,4-dimethylpentane":    ([(0, 1), (1, 2), (2, 3), (3, 4), (1, 5), (3, 6)], 80.5),
    "2,2-dimethylpentane":    ([(0, 1), (1, 2), (2, 3), (3, 4), (1, 5), (1, 6)], 79.2),
}
def distances(bonds, n=7):
    D = np.full((n, n), 99); np.fill_diagonal(D, 0)
    for a, b in bonds: D[a, b] = D[b, a] = 1
    for k in range(n): D = np.minimum(D, D[:, [k]] + D[[k], :])         # is the way over k shorter?
    return D

W, T, P = [], [], []
for name, (bonds, boils) in seven.items():
    D = distances(bonds); w, three = D.sum() // 2, (D == 3).sum() // 2
    W.append(w); P.append(three); T.append(boils)
    print(f"{name:23} sum of all distances {w:2}, pairs three apart {three}, boils at {boils}")
print("correlation with the sum of distances:", np.corrcoef(W, T)[0, 1].round(2), ", with the pairs three apart:", np.corrcoef(P, T)[0, 1].round(2))`;
const outWiener = `heptane                 sum of all distances 56, pairs three apart 4, boils at 98.4
3-ethylpentane          sum of all distances 48, pairs three apart 6, boils at 93.5
3-methylhexane          sum of all distances 50, pairs three apart 5, boils at 91.9
2-methylhexane          sum of all distances 52, pairs three apart 4, boils at 90.0
2,3-dimethylpentane     sum of all distances 46, pairs three apart 6, boils at 89.8
3,3-dimethylpentane     sum of all distances 44, pairs three apart 6, boils at 86.1
2,2,3-trimethylbutane   sum of all distances 42, pairs three apart 6, boils at 80.9
2,4-dimethylpentane     sum of all distances 48, pairs three apart 4, boils at 80.5
2,2-dimethylpentane     sum of all distances 46, pairs three apart 4, boils at 79.2
correlation with the sum of distances: 0.73 , with the pairs three apart: 0.04`;

export default function MoleculesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Networks on graphs", "Practitioner"]}
        title={<>Molecules</>}
        intro={<>Two liquids with exactly the same atoms, eight carbon, eighteen hydrogen. One boils at 126 degrees, the other at 99. Only the way they&rsquo;re linked differs.</>}
      />

      <div className="lesson">
        <h2>A molecule is a graph</h2>
        <p>
          Atoms are nodes, bonds are edges. Alkanes are the simplest case: only carbon and hydrogen, no rings. The hydrogen can be left out, since it fills whatever is free. That leaves chains and little trees of carbon. There are 39 with up to eight carbon atoms in this collection, and their boiling points were measured long ago.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>Same atoms, once as a long chain, once as a compact ball. Which one boils later?</>}
          options={["The ball, because it holds together better", "The chain", "Both the same, since it’s the same atoms"]}
          nudge="Locked in. Compare octane with 2,2,4-trimethylpentane in the lab."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Look at the molecules with seven or eight carbon atoms one after the other. Which one boils latest each time? What do those have in common that boil earliest? Then watch the network&rsquo;s guess: on which ones is it furthest off?</>}
          insight={<>The plain chain boils latest every time: heptane at 98.4 degrees, octane at 125.7. Those with many branches boil earliest, 2,2-dimethylpentane at 79.2 and 2,2,4-trimethylpentane at 99.2. That&rsquo;s a difference of 19 and 26 degrees, with the same atoms. The network is furthest off with the small molecules, 18 degrees for 2,2-dimethylpropane. There it had hardly any similar ones to learn from.</>}
        >
          <MoleculeLab />
        </LabFrame>
        <p>
          Long chains lie alongside each other and hold on to each other all along. Balls touch only at a point. So the chain has to be heated more before the molecules let go of each other.
        </p>

        <h2>1947: add up the distances</h2>
        <p>
          The chemist Harry Wiener had an idea that got by without any computer. For each pair of atoms, count the steps between them, and <strong>add them all up</strong>. A chain has long distances, a ball has short ones. In addition, he counted how many pairs lie exactly three steps apart.
        </p>
        <CodeBlock setup={""} fromScratch={codeWiener} />
        <CodeOutput>{outWiener}</CodeOutput>
        <p>Each number by itself isn&rsquo;t enough: the correlation is 0.73 for the one and 0.04 for the other. But both together fit these nine boiling points to within half a degree. That was one of the first times that somebody described a graph with numbers to predict something about it.</p>

        <h2>And a network?</h2>
        <p>I left out each molecule in turn (apart from the three smallest) and learned from the others. The mean error in degrees:</p>
        <Facts
          head={["Method", "Off by, on average"]}
          nums={[1]}
          rows={[
            ["always say the mean", `${Q["always the mean"].toFixed(1)}°`],
            ["only the number of carbon atoms", `${Q["number of carbons"].toFixed(1)}°`],
            ["carbon atoms and Wiener’s two numbers", `${Q["carbons and the sum of distances"].toFixed(1)}°`],
            ["graph network, sum over the atoms", `${Q["network, sum over the atoms"].toFixed(1)}°`],
            ["graph network, mean over the atoms", `${Q["network, mean over the atoms"].toFixed(1)}°`],
          ]}
        />
        <p>
          The formula from 1947 wins by a wide margin. With 39 molecules, that&rsquo;s no wonder: two well-chosen numbers replace thousands of examples. My network with the sum is even worse than simply counting the atoms.
        </p>
        <p>
          I had also expected the sum to do better than the mean, because the size matters so much. It was the other way round. The mean isn&rsquo;t quite blind to the size: in a short chain, the two ends are a large part of all atoms, in a longer one a smaller part, and the network can read the length from that. As long as the molecules are small.
        </p>

        <h2>With real molecules</h2>
        <ul>
          <li><strong>More in the nodes and edges:</strong> kind of atom, charge, single or double bond, in a ring or not.</li>
          <li><strong>The shape in space.</strong> Two molecules can be linked in the same way and be mirror images, one a medicine, the other harmful. So today&rsquo;s networks also take in distances and angles.</li>
          <li><strong>Little data.</strong> A few thousand measurements are a lot in chemistry. There, a random forest on a list of substructures is a <Link href={`${R}/simple-rivals`} style={link}>rival that&rsquo;s hard to beat</Link>.</li>
          <li><strong>Split honestly.</strong> If nearly the same molecule is in the training, the test is worthless. Put whole families of molecules on one side.</li>
        </ul>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>Why can a network that takes the <em>mean</em> over the atoms hardly predict the boiling point of a much longer chain?</>,
            options: ["It has too few weights", "In a long chain, nearly all atoms look alike, so the mean hardly changes any more. The number of atoms gets lost", "Long chains don’t boil"],
            answer: 1,
            explain: <>The states of the atoms in the middle are the same with 20 or with 50 atoms. The sum grows with the length, the mean stays put.</>,
          }]}
        />

        <Backlinks items={[{ label: "A node, a link, a whole graph", href: `${R}/three-questions` }, { label: "Leaving one out", href: "/learn/model-selection" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/networks-on-graphs/leaks", label: "Leaks through the links" }} next={{ href: "/learn/networks-on-graphs/recommendations", label: "Recommendations" }} />
    </article>
  );
}
