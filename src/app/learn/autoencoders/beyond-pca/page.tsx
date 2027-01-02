import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/genFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { BeyondKLab } from "@/components/labs/BeyondKLab";

export const metadata = {
  title: "Beyond PCA, measured — Manifold",
  description:
    "Autoencoder against PCA with 1 to 32 numbers for each digit, tested on new digits: where the bends help most, where the lead disappears, what happens on the training pictures at the same time, and when the effort is worth it.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/autoencoders";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const B = facts.beyond as unknown as { ks: number[]; "mean picture": number } & Record<string, number[]>;

export default function BeyondPcaPage() {
  return (
    <article>
      <LessonHeader
        chips={["Autoencoders & VAEs", "Practitioner"]}
        title={<>Beyond PCA, measured</>}
        intro={<>A flat sheet against one that may be bent. With two numbers for each digit, the bent one wins clearly. With thirty-two, look again.</>}
      />

      <div className="lesson">
        <h2>Flat or bent?</h2>
        <p>
          Imagine a sheet of paper in a room, rolled up. All your points lie on it. PCA lays a <em>flat</em> plate through the cloud and projects everything onto it. Points from different layers of the roll land on top of each other. A network with bends can roll its sheet the way the points lie.
        </p>
        <p>
          Are digits like that? The only way to find out is to measure. For each number of codes k, I trained three autoencoders on 1,200 digits and let them rebuild 597 that they had never seen.
        </p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>For how many numbers k will the lead of the network over PCA be greatest?</>}
          options={["For few, about 2 to 8", "For many, about 32", "The same everywhere"]}
          nudge="Locked in. Move the slider in the lab from left to right."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Compare the two solid lines at 2, at 8 and at 32 numbers. Then look at the dashed line. What does it do at the right end, while the solid violet one stays where it is?</>}
          insight={<>With 2 to 8 numbers, the bent sheet makes only about half the mistake of the flat one. At 16 there&rsquo;s little left of the lead, and at 32 PCA is far ahead: {B.pca[6].toFixed(3)} against {B.network[6].toFixed(3)}. The dashed line falls all the way. So the network keeps getting better on its own 1,200 digits, and new ones have nothing from it.</>}
        >
          <BeyondKLab />
        </LabFrame>

        <Facts
          head={["Numbers", ...B.ks.map(String)]}
          nums={B.ks.map((_, i) => i + 1)}
          rows={[["PCA", ...B.pca.map((v) => v.toFixed(4))], ["autoencoder", ...B.network.map((v) => v.toFixed(4))], ["autoencoder, on its training digits", ...B["network, on its own training pictures"].map((v) => v.toFixed(4))]]}
        />
        <p>
          With 32 numbers, PCA may keep half of all 64 directions, and nearly everything lies in those. It finds the best flat sheet exactly, by a formula. The network has to feel its way there step by step, with a few thousand weights and few examples. So run PCA first. If you can afford many numbers, you&rsquo;re done. If it has to be only a handful, the bend is worth the trouble.
        </p>

        <h2>More layers, more numbers?</h2>
        <p>
          A larger network can bend its sheet more finely. With only 1,200 digits, though, it soon begins to bend it <em>through each single training picture</em>. The gap between the last two rows shows that. The usual remedies help: more data, weight decay, <Link href={`${R}/repairing-noise`} style={link}>a bit of noise at the front</Link>, stopping earlier.
        </p>
        <Callout color={VIOLET} title="The mean squared error isn&rsquo;t the whole truth">
          <p style={{ marginBottom: 0 }}>
            It treats all pixels alike. A 4 whose top is closed by two pixels is a 9 to you, and to the error it&rsquo;s a trifle. So if you want to use the codes for something, test them on <em>that</em>: how well does a simple classifier do with them?
          </p>
        </Callout>

        <h2>Is it worth it?</h2>
        <Facts
          head={["Take PCA if", "Take an autoencoder if"]}
          rows={[["you have few examples", "you have very many, also without labels"], ["you want to understand the axes", "you only need good codes"], ["the relations are roughly straight", "you need very few numbers for complicated things"], ["it has to be ready today", "a few per cent less error are worth a week"]]}
        />

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>Your autoencoder has half the error of PCA, measured on the pictures it was trained on. What do you do?</>,
            options: ["Report it", "Measure both on new pictures", "Make the network larger"],
            answer: 1,
            explain: <>The network can learn its training pictures by heart, PCA hardly can. So the comparison on training data always flatters the network.</>,
          }]}
        />

        <Backlinks items={[{ label: "How many components?", href: "/learn/pca/choosing-k" }, { label: "The gap between training and test", href: "/learn/nn-regularisation/the-gap-revisited" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/autoencoders/without-a-bend", label: "Without a bend, it's PCA" }} next={{ href: "/learn/autoencoders/repairing-noise", label: "Repairing noise" }} />
    </article>
  );
}
