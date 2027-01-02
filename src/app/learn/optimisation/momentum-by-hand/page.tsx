import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { FastRoute } from "@/components/FastRoute";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { MOMENTUM_PROBLEMS } from "@/content/optimisation/momentum";

export const metadata = {
  title: "Momentum by hand — Manifold",
  description:
    "Speeds, top speeds, swings, looking ahead, batches and epochs, with pencil and paper. Four worked examples, then fourteen problems in three bands with complete solutions.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function MomentumByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Practice"]}
        title={<>Momentum by hand</>}
        intro={<>Keep a bit, push a bit, roll. Three steps on paper, and you&rsquo;ll see the ball shoot past the goal, exactly as it does in the lab.</>}
      />

      <div className="lesson">
        <h2>The rules</h2>
        <p><strong>Momentum:</strong> first the speed, then the weight.</p>
        <MathBlock>{r`v \leftarrow \beta\,v - \eta\,g(w), \qquad w \leftarrow w + v`}</MathBlock>
        <p><strong>Nesterov:</strong> the same, but the slope is taken where the old speed is about to carry you, at <M>{r`w + \beta v`}</M>.</p>
        <p><strong>Top speed</strong> with a slope that stays the same, and the share of it that&rsquo;s reached after n steps from rest:</p>
        <MathBlock>{r`v_{\max} = \frac{\eta\,g}{1 - \beta}, \qquad 1 - \beta^n`}</MathBlock>
        <p><strong>Batches:</strong> an epoch has examples over batch size many steps, and the error of a slope falls with <M>{r`\sqrt{\text{batch}}`}</M>.</p>

        <FastRoute
          accent={AMBER}
          moves={[
            [<>&ldquo;Do one step&rdquo;</>, <>New speed first. Then move by the <em>new</em> speed.</>],
            [<>&ldquo;How fast does it get?&rdquo;</>, <>Set old speed equal to new speed and solve.</>],
            [<>&ldquo;How far does it roll?&rdquo;</>, <>A geometric series: first term over <M>{r`1 - \beta`}</M>.</>],
            [<>&ldquo;It swings. How quickly does it calm down?&rdquo;</>, <>By <M>{r`\sqrt\beta`}</M> in each step, whatever the landscape is.</>],
          ]}
          heart={[<><M>{r`\beta = 0.9`}</M>: ten times the push, a memory of about ten steps.</>, <>Momentum turns <M>{r`\kappa`}</M> into <M>{r`\sqrt\kappa`}</M>.</>]}
          careful={[<>Slope against the push: a positive slope makes the speed more negative.</>, <>Programs write momentum in different ways. Check where the step size stands.</>]}
        />

        <h2>Four worked examples</h2>

        <Worked
          n={1} accent={AMBER} verify="2, 0, -1"
          title="Past the goal"
          technique="speed first, then the weight"
          given={<>The loss is <M>{r`L(w) = \tfrac12w^2`}</M>, so the slope at w is simply w. You start at <M>{r`w = 4`}</M> with speed 0, <M>{r`\beta = 0.5`}</M> and <M>{r`\eta = 0.5`}</M>. Where are you after one, two and three steps?</>}
          read={<>Three steps of momentum in a round bowl.</>}
          plan={<>Make a small table with slope, speed and weight. Fill it line by line, and never use a number from the next line.</>}
          steps={[
            { do: <>Step 1. The slope is 4 and the old speed is 0.</>, math: r`v = 0.5\cdot 0 - 0.5\cdot 4 = -2, \qquad w = 4 - 2 = 2` },
            { do: <>Step 2. The slope is 2 now, and half of the old speed is kept.</>, math: r`v = 0.5\cdot(-2) - 0.5\cdot 2 = -1 - 1 = -2, \qquad w = 2 - 2 = 0` },
            { do: <>Step 3. You&rsquo;re at the lowest point, so the slope is 0. But the ball still has speed.</>, math: r`v = 0.5\cdot(-2) - 0 = -1, \qquad w = 0 - 1 = -1` },
          ]}
          answer={<>2, then 0, then &minus;1.</>}
          check={<>Plain descent with the same step size would halve the distance each time: 2, 1, 0.5. Momentum was faster at reaching 0 and then rolled past it. In the next step the slope is &minus;1 and pulls it back.</>}
          trap={<>After step 2 you&rsquo;re exactly at the goal, and it&rsquo;s tempting to stop there. The optimiser doesn&rsquo;t know that it has arrived.</>}
        />

        <Worked
          n={2} accent={AMBER} verify="0.3, 0.57, 3"
          title="Getting up to speed"
          technique="old speed equals new speed"
          given={<>On a long slope, the push of a single step is 0.3. With <M>{r`\beta = 0.9`}</M> and a ball that starts at rest, how large is the speed after one step, after two, and in the long run?</>}
          read={<>Only the sizes count here, not the direction.</>}
          plan={<>Two steps by hand, then the long run by asking when nothing changes any more.</>}
          steps={[
            { do: <>After the first step, the speed is just the push.</>, math: r`0.9 \cdot 0 + 0.3 = 0.3` },
            { do: <>Then nine tenths of that, plus the push.</>, math: r`0.9 \cdot 0.3 + 0.3 = 0.27 + 0.3 = 0.57` },
            { do: <>In the long run, old and new speed are equal.</>, math: r`v = 0.9\,v + 0.3 \quad\Rightarrow\quad 0.1\,v = 0.3 \quad\Rightarrow\quad v = 3` },
          ]}
          answer={<>0.3, then 0.57, and 3 in the long run.</>}
          check={<>Ten times the push, because <M>{r`1/(1 - 0.9) = 10`}</M>. After two steps it&rsquo;s 0.57 of 3, that&rsquo;s 19%, and <M>{r`1 - 0.9^2 = 0.19`}</M>.</>}
        />

        <Worked
          n={3} accent={AMBER} verify="0.5, 0.75"
          title="Look, then step"
          technique="the same rule, with the slope from another place"
          given={<>The slope at w is w. You&rsquo;re at <M>{r`w = 2`}</M> with speed &minus;1, <M>{r`\beta = 0.5`}</M> and <M>{r`\eta = 0.5`}</M>. Where does ordinary momentum take you in one step? And where does Nesterov&rsquo;s?</>}
          read={<>The two rules side by side. Only one number differs.</>}
          plan={<>For Nesterov, first work out where the kept speed would carry you, and take the slope there.</>}
          parts={[
            { title: <>Ordinary momentum</>, steps: [
              { do: <>The slope here is 2.</>, math: r`v = 0.5\cdot(-1) - 0.5\cdot 2 = -0.5 - 1 = -1.5` },
              { do: <>Move.</>, math: r`w = 2 - 1.5 = 0.5` },
            ], so: <>0.5</> },
            { title: <>Nesterov</>, steps: [
              { do: <>The kept speed would carry you here.</>, math: r`2 + 0.5\cdot(-1) = 1.5` },
              { do: <>So take the slope there. It&rsquo;s 1.5.</>, math: r`v = 0.5\cdot(-1) - 0.5\cdot 1.5 = -0.5 - 0.75 = -1.25` },
              { do: <>Move from the <em>old</em> place.</>, math: r`w = 2 - 1.25 = 0.75` },
            ], so: <>0.75</> },
          ]}
          answer={<>0.5 with momentum, 0.75 with Nesterov.</>}
          check={<>Nesterov is a little further from the goal and also slower. That&rsquo;s the brake. Momentum will shoot past 0 in the next step, and Nesterov will do so by less.</>}
          trap={<>The look ahead only decides where the slope is taken. The step itself starts at the old place.</>}
        />

        <Worked
          n={4} accent={AMBER} verify="400, 1200, 0.089"
          title="Planning a training run"
          technique="examples over batch, and one over the root"
          given={<>You have 50,000 images and train for 3 epochs with batches of 125. How many steps is one epoch, and how many are there in all? And how large is the error of each slope, compared with a batch of a single image?</>}
          read={<>The numbers you should know before you press start.</>}
          plan={<>Steps are examples over batch. For the error, take one over the root of the batch.</>}
          steps={[
            { do: <>One epoch:</>, math: r`\frac{50\,000}{125} = 400` },
            { do: <>Three of them:</>, math: r`3 \cdot 400 = 1200` },
            { do: <>The error compared with one image:</>, math: r`\frac{1}{\sqrt{125}} \approx \frac{1}{11.18} \approx 0.0894` },
          ]}
          answer={<>400 steps an epoch, 1,200 in all, and 8.9% of the error.</>}
          check={<>Is 1,200 steps enough? With a memory of ten steps the ball is up to speed after about 20, so there&rsquo;s time. If you doubled the batch to be &ldquo;more precise&rdquo;, you&rsquo;d have only 600 steps, and the error would fall just to 6.3%.</>}
        />

        <Callout color={AMBER} title="A feeling for 0.9">
          <p style={{ marginBottom: 0 }}>
            Ten times the push. About ten steps of memory. Some 20 steps to get up to speed. Swings that shrink by 5% each step. If you know these four, you can judge most training curves with <Link href={`${R}/momentum`} style={link}>momentum</Link> at a glance.
          </p>
        </Callout>

        <Practice problems={MOMENTUM_PROBLEMS} accent={AMBER} />
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/nesterov", label: "Looking before you step" }} next={{ href: "/learn/optimisation/adagrad", label: "Often and rarely used weights" }} />
    </article>
  );
}
