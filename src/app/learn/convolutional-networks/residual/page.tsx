import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { CONV_ENGINE_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/convFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { DeepSkipLab } from "@/components/labs/DeepSkipLab";

export const metadata = {
  title: "Residual networks, in place — Manifold",
  description:
    "Why very deep convolutional networks couldn't be trained, what a skip round every two layers changes, how the shapes are kept in step when maps get smaller, and the effect measured at 5, 13 and 29 layers.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/convolutional-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const D = facts.depth as unknown as Record<string, { mean: number; loss: number; starts: number[] }>;
const codeSkip = `rng = np.random.default_rng(0)

def tower(layers, skip, width=8):
    "an untrained tower: how much of the lesson reaches the first layer?"
    weights = [Tensor(rng.normal(size=(9 * width, width)) * 0.1) for _ in range(layers)]
    start = Tensor(rng.normal(size=(9, width)) * 0.3)
    first = x = relu(convolve(Tensor(on_canvas(train_x[:16], np.random.default_rng(1))), start))
    for w in weights:
        change = relu(convolve(x, w))
        x = x + change if skip else change
    scores = largest_of_map(x) @ Tensor(rng.normal(size=(width, 10)) * 0.2)
    loss(scores, train_y[:16]).backward()
    return np.sqrt((first.grad ** 2).sum()), np.sqrt((x.grad ** 2).sum())

for layers in [2, 8, 16]:
    for skip in [False, True]:
        bottom, top = tower(layers, skip)
        print(f"{layers:2} layers, {'with skips' if skip else 'without   '}: {bottom / top:.1e} of the lesson reaches the first layer")`;
const outSkip = ` 2 layers, without   : 4.3e-01 of the lesson reaches the first layer
 2 layers, with skips: 1.3e+00 of the lesson reaches the first layer
 8 layers, without   : 1.8e-02 of the lesson reaches the first layer
 8 layers, with skips: 6.2e+00 of the lesson reaches the first layer
16 layers, without   : 1.8e-04 of the lesson reaches the first layer
16 layers, with skips: 2.4e+01 of the lesson reaches the first layer`;

export default function ResidualPage() {
  return (
    <article>
      <LessonHeader
        chips={["Convolutional networks", "Core idea"]}
        title={<>Residual networks, in place</>}
        intro={<>A network with 56 layers does worse than one with 20. Not on new pictures. On the pictures it was <em>trained</em> on. So it can&rsquo;t be learning too much. It isn&rsquo;t learning enough.</>}
      />

      <div className="lesson">
        <h2>The puzzle of 2015</h2>
        <p>
          A deeper network can do everything that a flatter one can. Take the flat one, put more layers on top, and let them do nothing: just hand on what they get. Then the deep one is exactly as good. So deeper can&rsquo;t be worse, at least on the training pictures. And yet it was.
        </p>
        <p>
          The only possible explanation: training doesn&rsquo;t <em>find</em> that solution. &ldquo;Do nothing&rdquo; is surprisingly hard to learn for a stack of windows and ReLUs. Starting from random weights, each layer scrambles what it gets, and after twenty of them nothing is left to work with.
        </p>

        <h2>Make doing nothing easy</h2>
        <p>
          The answer is a single plus sign. Let the input go <strong>round</strong> the two layers, and add it to what comes out:
        </p>
        <MathBlock>{String.raw`x \leftarrow \operatorname{ReLU}\big(x + F(x)\big), \qquad F:\ \text{window, norm, ReLU, window, norm}`}</MathBlock>
        <p>
          Now &ldquo;do nothing&rdquo; means <M>{"F(x) = 0"}</M>, and that&rsquo;s easy: small weights are enough. Each block only has to learn what should be <em>changed</em>, the rest or <em>residual</em>. You&rsquo;ve met this plus sign <Link href="/learn/architecture-design/residual-blocks" style={link}>in plain networks</Link>, in the <Link href="/learn/recurrent-networks/a-memory-you-add-to" style={link}>memory of an LSTM</Link>, and in <Link href="/learn/attention-and-transformers/skips-and-norms" style={link}>transformers</Link>. This is where it became famous. <strong>ResNet</strong> won the contest of 2015 with 152 layers.
        </p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>The same network with 29 layers, with and without skips, trained equally long on moving digits. How do the two compare on their own training pictures?</>}
          options={["About the same, digits are easy", "The one without skips is clearly worse", "The one with skips is worse, it’s lazier"]}
          nudge="Locked in. Go up to 29 layers in the lab."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>Compare the two at 5, 13 and 29 layers. Look at the upper pair of bars first, the loss on the training pictures. What does it tell you about the reason?</>}
          insight={<>At 5 and 13 layers, the two are level: about 99% right on new digits, and the training loss is nearly 0 for both. At 29 layers, the one without skips collapses to {share(D["29 plain"].mean, 1)}, and its loss on the <em>training</em> pictures is {D["29 plain"].loss.toFixed(2)} against {D["29 skip"].loss.toFixed(3)}. It can&rsquo;t even fit the pictures it has seen, so it isn&rsquo;t learning them by heart. Training just doesn&rsquo;t find the solution. With skips, 29 layers do as well as 5.</>}
        >
          <DeepSkipLab />
        </LabFrame>

        <h2>The road for the lesson</h2>
        <CodeBlock setup={CONV_ENGINE_SETUP} fromScratch={codeSkip} />
        <CodeOutput>{outSkip}</CodeOutput>
        <p>
          These towers haven&rsquo;t been trained at all. Without skips, what reaches the first layer gets smaller with every layer in between. With them, there&rsquo;s a straight way down past all the windows.
        </p>

        <h2>When the shapes don&rsquo;t fit</h2>
        <p>You can only add maps of the same size and number. But the maps are supposed to get smaller and more numerous on the way. At those places, two things are changed on the way round:</p>
        <ul>
          <li>a stride of 2, so that the size fits,</li>
          <li><Link href={`${R}/one-pixel`} style={link}>windows of one pixel</Link>, so that the number of maps fits.</li>
        </ul>
        <p>Everywhere else, the road stays clear. In deep versions, the block itself is a narrow passage: window 1, window 3, window 1.</p>

        <Facts
          head={["Network", "Layers", "Weights", "Error in the contest (top 5)"]}
          nums={[1, 2, 3]}
          rows={[["VGG-16", "16", "138 million", "7.3%"], ["ResNet-50", "50", "26 million", "5.3%"], ["ResNet-152", "152", "60 million", "4.5%"]]}
        />
        <p style={{ fontSize: 15, color: "var(--muted)" }}>Published values for single networks. &ldquo;Top 5&rdquo; counts an answer as right if the true class is among the first five.</p>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>You take one block out of a finished ResNet with 50 layers and let the input go straight past. What happens?</>,
            options: ["The network is completely broken", "Usually very little", "It gets better"],
            answer: 1,
            explain: <>Each block only adds a small change. Without it, the next one gets nearly the same input. Try that with VGG, and nothing works any more, because there each layer <em>replaces</em> what came before.</>,
          }]}
        />

        <Backlinks items={[{ label: "Why skip connections work", href: "/learn/architecture-design/why-skip-works" }, { label: "Gradients that fade", href: "/learn/optimisation/fading-gradients" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/convolutional-networks/one-pixel", label: "Windows of one pixel" }} next={{ href: "/learn/convolutional-networks/light", label: "Light networks for phones" }} />
    </article>
  );
}
