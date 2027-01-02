import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { Backlinks } from "@/components/Backlinks";
import { Practice } from "@/components/Practice";
import { FastRoute } from "@/components/FastRoute";
import { Worked } from "@/components/Worked";
import { TWIN_PROBLEMS } from "@/content/images/twins";

export const metadata = {
  title: "The contrastive loss by hand — Manifold",
  description:
    "Arrows of length 1, dot products, heat, the twin's chance and its logarithm, the loss in both directions, how the push is divided, and collapse in numbers: four worked examples and fourteen problems with complete solutions.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/seeing-more";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function ContrastByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Seeing more than a label", "Practice"]}
        title={<>The contrastive loss by hand</>}
        intro={<>A few arrows, one twin, and the question who belongs to whom. With three numbers and a pocket calculator, the most successful loss without labels is quickly done.</>}
      />

      <div className="lesson">
        <h2>Always the same four moves</h2>
        <p>
          The formula looks heavy, but it&rsquo;s only a chain of small steps you know. Bring the arrows to length 1. Take dot products. Divide by the heat. Then <Link href="/learn/logistic-regression" style={link}>softmax and minus the logarithm</Link>, as in every classification. The &ldquo;right class&rdquo; is the twin.
        </p>

        <FastRoute
          accent={AQUA}
          moves={[
            [<>&ldquo;How alike?&rdquo;</>, <>Both arrows to length 1, then the dot product. It lies between &minus;1 and 1.</>],
            [<>&ldquo;Chance for the twin&rdquo;</>, <><M>{r`e^{s_{\text{twin}}/\tau}`}</M> divided by the sum over all others, twin included, yourself not.</>],
            [<>&ldquo;Loss&rdquo;</>, <>Minus the natural logarithm of this chance.</>],
            [<>&ldquo;What does guessing give?&rdquo;</>, <>ln(number of others).</>],
            [<>&ldquo;Whom does the push hit?&rdquo;</>, <>The others in proportion to their own <M>{r`e^{s/\tau}`}</M>.</>],
            [<>&ldquo;Pictures and sentences&rdquo;</>, <>Row for the picture, column for the sentence, mean of the two.</>],
          ]}
          heart={[<>Only <em>differences</em> of the scores count. Subtract the twin&rsquo;s score from all of them, and there&rsquo;s a 1 on top.</>, <>Low heat makes differences larger, high heat makes them smaller.</>]}
          careful={[<>Bring the arrows to length 1 <em>before</em> the dot product.</>, <>Leave yourself out of the sum.</>]}
        />

        <Worked
          n={1} accent={AQUA} verify="0.6, -0.6"
          title="How alike are they?"
          technique="length 1, then the dot product"
          given={<>a = (1, 0), b = (0.6, 0.8), c = (&minus;3, 4). How alike is a to b, and a to c?</>}
          read={<>a and b have length 1 already (0.36 + 0.64 = 1). c has length 5.</>}
          plan={<>Shorten c, then multiply in pairs and add up.</>}
          steps={[
            { do: <>c with length 1.</>, math: r`(-0.6,\ 0.8)` },
            { do: <>a and b.</>, math: r`1\cdot 0.6 + 0\cdot 0.8 = 0.6` },
            { do: <>a and c.</>, math: r`1\cdot(-0.6) + 0\cdot 0.8 = -0.6` },
          ]}
          answer={<>0.6 and &minus;0.6.</>}
          check={<>Without shortening, a &middot; c would be &minus;3, which can&rsquo;t be a cosine. Long arrows would win just because they&rsquo;re long.</>}
        />

        <Worked
          n={2} accent={AQUA} verify="0.867, 0.143"
          title="The twin&rsquo;s chance and the loss"
          technique="divide everything by the twin's number"
          given={<>An arrow is alike its twin by 0.6 and two others by 0 and &minus;0.6. The heat is 0.3. What&rsquo;s the chance for the twin, and what&rsquo;s the loss (three decimals)?</>}
          read={<>Divided by the heat: 2, 0 and &minus;2.</>}
          plan={<>Subtract the twin&rsquo;s 2 from all: 0, &minus;2, &minus;4. Then there&rsquo;s a 1 on top.</>}
          steps={[
            { do: <>The chance.</>, math: r`\frac{1}{1 + e^{-2} + e^{-4}} = \frac{1}{1 + 0.1353 + 0.0183} = 0.867` },
            { do: <>The loss.</>, math: r`-\ln 0.867 = 0.143` },
          ]}
          answer={<>0.867 and 0.143.</>}
          check={<>Guessing among three gives ln 3 = 1.099. So this arrow knows its twin quite well.</>}
        />

        <Worked
          n={3} accent={AQUA} verify="0.127, 0.693"
          title="In both directions"
          technique="row and column"
          given={<>Two pictures (rows) and two sentences (columns), already divided by the heat: first row (3, 1), second row (3, 3). What&rsquo;s the loss of picture 1, and what&rsquo;s the loss of sentence 1 (three decimals)?</>}
          read={<>The right pairs are on the diagonal: 3 at the top left, 3 at the bottom right.</>}
          plan={<>Picture 1 looks along its row, sentence 1 down its column.</>}
          steps={[
            { do: <>Row 1: (3, 1).</>, math: r`-\ln\frac{1}{1 + e^{-2}} = \ln 1.1353 = 0.127` },
            { do: <>Column 1: (3, 3).</>, math: r`-\ln\tfrac12 = 0.693` },
          ]}
          answer={<>0.127 and 0.693.</>}
          check={<>Picture 1 is content: it has found its sentence. But sentence 1 can&rsquo;t decide between the two pictures. Only the second direction shows that.</>}
        />

        <Worked
          n={4} accent={AQUA} verify="0.982, 0.731"
          title="What the heat does"
          technique="only the difference counts"
          given={<>A twin with 0.5, one other with 0.1. What&rsquo;s the chance for the twin at heat 0.1 and at heat 0.4 (three decimals)?</>}
          read={<>The difference is 0.4.</>}
          plan={<>With two candidates, it&rsquo;s a sigmoid of difference over heat.</>}
          steps={[
            { do: <>Heat 0.1.</>, math: r`\frac{1}{1 + e^{-4}} = 0.982` },
            { do: <>Heat 0.4.</>, math: r`\frac{1}{1 + e^{-1}} = 0.731` },
          ]}
          answer={<>0.982 and 0.731.</>}
          check={<>The arrows haven&rsquo;t moved. At low heat, the network is satisfied sooner, at high heat, it has to pull the twins still closer together.</>}
        />

        <h2>Practice</h2>
        <p>Fourteen problems, easy ones first. Subtract the twin&rsquo;s score first, and most of them become short.</p>
        <Practice accent={AQUA} problems={TWIN_PROBLEMS} />

        <Backlinks items={[{ label: "The same picture twice", href: `${R}/the-same-picture-twice` }, { label: "Sampling by hand (softmax and heat)", href: "/learn/large-language-models/sampling-by-hand" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/seeing-more/the-same-picture-twice", label: "The same picture twice" }} next={{ href: "/learn/seeing-more/why-no-collapse", label: "Why it doesn't collapse" }} />
    </article>
  );
}
