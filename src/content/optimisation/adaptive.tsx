import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for optimisation/adaptive-by-hand. Recomputed in scripts/alg_cases/scaled.py.
const r = String.raw;

export const ADAPTIVE_PROBLEMS: Problem[] = [
  {
    id: "ad-a1", band: 1,
    statement: <>One weight, trained with AdaGrad and the step size 0.5, sees the slopes 6 and then 8. How large are the two steps?</>,
    answer: r`0.5,\ \ 0.4`, verify: "0.5, 0.4",
    solution: (
      <Solve
        idea={<><strong>AdaGrad</strong> keeps the sum of all squared slopes of a weight. Each step is the step size times the slope, divided by the root of that sum. The new square goes in first, so the slope is also compared with itself.</>}
        steps={[
          { do: <>After the first slope, the sum is 36.</>, math: r`0.5 \cdot \frac{6}{\sqrt{36}} = 0.5 \cdot 1 = 0.5` },
          { do: <>Add the second square.</>, math: r`36 + 64 = 100` },
          { do: <>Divide the second slope by the new root.</>, math: r`0.5 \cdot \frac{8}{\sqrt{100}} = 0.5 \cdot 0.8 = 0.4` },
        ]}
        check={<>The first step of AdaGrad is always the step size itself, whatever the slope is. After that every step is smaller than the step size. The second slope was larger than the first, and still the step got smaller.</>}
      />
    ),
  },
  {
    id: "ad-a2", band: 1,
    statement: <>RMSProp with <M>{r`\rho = 0.5`}</M> and the step size 0.1. The fading mean stands at <M>{r`s = 14`}</M>, and the next slope is 6. What&rsquo;s the new s, and how large is the step?</>,
    answer: r`25,\ \ 0.12`, verify: "25, 0.12",
    solution: (
      <Solve
        idea={<><strong>RMSProp</strong> doesn&rsquo;t add up the squares, it mixes them: a part of the old value and a part of the new square. The two parts add up to 1, so s stays a mean and doesn&rsquo;t grow without end.</>}
        steps={[
          { do: <>Mix half of the old value with half of the new square.</>, math: r`s = 0.5 \cdot 14 + 0.5 \cdot 6^2 = 7 + 18 = 25` },
          { do: <>Divide the slope by the root, and multiply by the step size.</>, math: r`0.1 \cdot \frac{6}{\sqrt{25}} = 0.1 \cdot 1.2 = 0.12` },
        ]}
        check={<>The slope 6 is a little larger than what was usual, <M>{r`\sqrt{14} \approx 3.7`}</M>. So the step is a little larger than the step size. With a slope that was always 6, s would be 36 and the step exactly 0.1.</>}
      />
    ),
  },
  {
    id: "ad-a3", band: 1,
    statement: <>Adam keeps the fading mean <M>{r`m \leftarrow 0.9m + 0.1g`}</M>, starting at 0. All slopes are 5. How large is m after one step, and after two? And what does the corrected mean say each time?</>,
    answer: r`0.5,\ \ 0.95,\ \ 5`, verify: "0.5, 0.95, 5",
    solution: (
      <Solve
        idea={<>A mean that starts at 0 needs time to catch up. After t steps it has reached the share <M>{r`1 - 0.9^t`}</M> of the true value. The <strong>correction</strong> divides by exactly this share.</>}
        steps={[
          { do: <>After the first step, a tenth of the slope is in.</>, math: r`m = 0.9\cdot 0 + 0.1\cdot 5 = 0.5` },
          { do: <>After the second, a bit more.</>, math: r`m = 0.9\cdot 0.5 + 0.1\cdot 5 = 0.45 + 0.5 = 0.95` },
          { do: <>Correct both. The shares are 0.1 and 0.19.</>, math: r`\frac{0.5}{1 - 0.9} = 5, \qquad \frac{0.95}{1 - 0.81} = \frac{0.95}{0.19} = 5` },
        ]}
        check={<>All slopes were 5, so an honest mean must be 5 from the first step on. The corrected one is. Without the correction you&rsquo;d have to wait about 44 steps until the error is below 1%.</>}
      />
    ),
  },
  {
    id: "ad-a4", band: 1, many: true,
    statement: <>Which statements are true?</>,
    options: opts(<>With AdaGrad, the sum below the root can never shrink.</>, <>RMSProp gives all weights the same divisor.</>, <>Adam&rsquo;s step stays about the same if all slopes are 10 times as large.</>, <>AdaBoost is AdaGrad with a memory.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Ask for each method what it <strong>keeps</strong>, for whom it keeps it, and what happens when you divide. AdaGrad, RMSProp and Adam keep one number or two for <em>every weight</em>.</>}
        choices={[
          <>True. Squares are never negative, so adding one can&rsquo;t make the sum smaller. That&rsquo;s why AdaGrad&rsquo;s steps get smaller and smaller.</>,
          <>False. Every weight has a fading mean of its own. One divisor for all would just be another step size, and nothing would be gained.</>,
          <>True. The slope on top and the root below both grow by a factor of 10, and the factor cancels.</>,
          <>False. AdaBoost isn&rsquo;t an optimiser at all. It changes the importance of training examples and builds many small models that vote.</>,
        ]}
        right="A, C"
        check={<>For C, take one step by hand with the slope 2 and then with 20: Adam&rsquo;s first step is the step size in both cases. The exception is a slope that&rsquo;s so tiny that the small number added below the line matters.</>}
      />
    ),
  },
  {
    id: "ad-a5", band: 1,
    statement: <>A weight stands at 2. Adam&rsquo;s step for it would be 0.03 downwards, and the step size is 0.1. Where does it land without weight decay? And where with AdamW and <M>{r`\lambda = 0.05`}</M>?</>,
    answer: r`1.97,\ \ 1.96`, verify: "1.97, 1.96",
    solution: (
      <Solve
        idea={<><strong>AdamW</strong> keeps two things apart: the step that comes from the data, and a gentle pull towards zero. The pull is step size times decay times the weight itself. It doesn&rsquo;t go through Adam&rsquo;s division.</>}
        steps={[
          { do: <>Without decay, only Adam&rsquo;s step counts.</>, math: r`2 - 0.03 = 1.97` },
          { do: <>Work out the pull.</>, math: r`0.1 \cdot 0.05 \cdot 2 = 0.01` },
          { do: <>Subtract both.</>, math: r`2 - 0.03 - 0.01 = 1.96` },
        ]}
        check={<>The pull takes half a per cent off the weight in every step, <M>{r`0.1\cdot 0.05 = 0.005`}</M>. A weight that the data never pushes is halved after about 139 steps. And a weight of 20 would be pulled ten times as hard as one of 2.</>}
      />
    ),
  },
  {
    id: "ad-b1", band: 2,
    statement: <>With AdaGrad, all slopes of a weight are 1 and the step size is 0.1. How large is the 100th step? And at which step does the size fall to 0.001?</>,
    answer: r`0.01,\ \ 10\,000`, verify: "0.01, 10000",
    solution: (
      <Solve
        idea={<>If the slope stays the same, the sum of the squares just <strong>counts the steps</strong>. So the step falls with the root of the number of steps, <M>{r`\eta/\sqrt t`}</M>. You don&rsquo;t have to go through a hundred of them.</>}
        steps={[
          { do: <>After 100 slopes of size 1, the sum is 100.</>, math: r`0.1\cdot\frac{1}{\sqrt{100}} = 0.01` },
          { do: <>For the second question, solve for t.</>, math: r`\frac{0.1}{\sqrt t} = 0.001 \quad\Rightarrow\quad \sqrt t = 100 \quad\Rightarrow\quad t = 10\,000` },
        ]}
        check={<>From step 100 to step 10,000 it&rsquo;s a hundred times as many steps, and the size fell to a tenth, the root of a hundred. The steps never become 0, and all of them together lead infinitely far. But it takes longer and longer.</>}
      />
    ),
  },
  {
    id: "ad-b2", band: 2,
    statement: <>AdaGrad with the step size 1. A rare word has come up 4 times so far, a common one 400 times, and each time the slope was 1 or &minus;1. How large is the step that each of them took last?</>,
    answer: r`\tfrac12,\ \ \tfrac1{20}`, verify: "1/2, 1/20",
    solution: (
      <Solve
        idea={<>In the sum, only the <strong>squares</strong> count, so it doesn&rsquo;t matter whether a slope was 1 or &minus;1. The sum is just the number of times the word came up. For steps in which it didn&rsquo;t, the slope was 0 and added nothing.</>}
        steps={[
          { do: <>The rare word has the sum 4.</>, math: r`\frac{1}{\sqrt4} = \tfrac12` },
          { do: <>The common one has 400.</>, math: r`\frac{1}{\sqrt{400}} = \tfrac{1}{20}` },
        ]}
        check={<>The common word was seen 100 times as often, and its step is a tenth: the root of 100 again. This is why AdaGrad suits rare words. When one finally turns up, it still takes large steps, while <em>the</em> only makes tiny corrections.</>}
      />
    ),
  },
  {
    id: "ad-b3", band: 2,
    statement: <>Somebody measures the loss in cents and not in euros, so all slopes are 100 times as large. By which factor do the steps of Adam change (leave out the tiny number below the line)? And those of plain descent?</>,
    answer: r`1,\ \ 100`, verify: "1, 100",
    solution: (
      <Solve
        idea={<>Follow the factor through the formula. The mean of the slopes gets it <strong>once</strong>. The mean of the squares gets it squared, and the root turns that back into once. What happens to a fraction when top and bottom grow by the same factor?</>}
        steps={[
          { do: <>For Adam, the factor stands on top and below.</>, math: r`\frac{100\,\hat m}{\sqrt{100^2\,\hat s}} = \frac{100\,\hat m}{100\,\sqrt{\hat s}} = \frac{\hat m}{\sqrt{\hat s}} \quad\Rightarrow\quad \text{factor } 1` },
          { do: <>For plain descent, the step is step size times slope.</>, math: r`\eta \cdot 100\,g = 100\cdot(\eta g) \quad\Rightarrow\quad \text{factor } 100` },
        ]}
        check={<>That&rsquo;s why a step size for Adam can be copied from one project to the next much more easily. 0.001 means about the same everywhere: each weight moves by about a thousandth in a step. For plain descent, the same number can be tiny in one project and deadly in the next.</>}
      />
    ),
  },
  {
    id: "ad-b4", band: 2, many: true,
    statement: <>You want to keep the weights small. What&rsquo;s true?</>,
    options: opts(<>For plain descent, an L2 penalty and weight decay are the same.</>, <>For Adam they&rsquo;re the same too.</>, <>With an L2 penalty inside Adam, a weight with large, noisy slopes is pulled less than one with small slopes.</>, <>With AdamW, every weight loses the same share of itself in each step, whatever its slopes look like.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>Look at where the pull <M>{r`\lambda w`}</M> stands in the formula. If it&rsquo;s inside the slope, it goes through everything the optimiser does with slopes. Plain descent only multiplies by the step size. Adam <strong>divides</strong> by the usual size of this weight&rsquo;s slopes.</>}
        choices={[
          <>True. <M>{r`\eta(g + \lambda w)`}</M> is the same as <M>{r`\eta g + \eta\lambda w`}</M>. You only have to multiply out.</>,
          <>False. Adam divides the sum of slope and pull by a root that&rsquo;s different for each weight. Shrinking the weights directly has no such division.</>,
          <>True. Its divisor is large, so the pull that stands on top is divided by a large number. In the lab, such a weight stayed at 0.99 while the quiet one fell to 0.54.</>,
          <>True. AdamW subtracts step size times decay times the weight. The slopes play no part in that.</>,
        ]}
        right="A, C, D"
        check={<>If you ever have to decide it quickly: is the pull written <em>before</em> or <em>after</em> the division by the root? Before means L2, after means AdamW. In PyTorch it&rsquo;s the difference between <code>Adam(weight_decay=…)</code> and <code>AdamW(weight_decay=…)</code>.</>}
      />
    ),
  },
  {
    id: "ad-b5", band: 2,
    statement: <>RMSProp with <M>{r`\rho = 0.9`}</M> and the step size 1. For a long time all slopes were 1, so <M>{r`s = 1`}</M>. Then a single slope of 10 comes, and after that a 1 again. How large is the step for the 10? And the one right after it? (Three places.)</>,
    answer: r`3.029,\ \ 0.318`, verify: "3.029, 0.318",
    solution: (
      <Solve
        idea={<>One <strong>outlier</strong> does two things. It makes one large step, though much less than ten times as large as usual, because its own square already stands below the line. And it makes the following steps small, until its square has faded.</>}
        steps={[
          { do: <>Mix in the square of 10.</>, math: r`s = 0.9\cdot 1 + 0.1\cdot 100 = 10.9` },
          { do: <>Take the step.</>, math: r`\frac{10}{\sqrt{10.9}} \approx \frac{10}{3.302} \approx 3.029` },
          { do: <>The next slope is 1 again, but s is still large.</>, math: r`s = 0.9\cdot 10.9 + 0.1\cdot 1 = 9.91` },
          { do: <>So this step is far too small.</>, math: r`\frac{1}{\sqrt{9.91}} \approx \frac{1}{3.148} \approx 0.318` },
        ]}
        check={<>How large can the first step get at most, with an endless outlier? Then <M>{r`s \approx 0.1\,g^2`}</M> and the step is <M>{r`1/\sqrt{0.1} \approx 3.16`}</M>. So there&rsquo;s a lid on it. But the good slopes afterwards pay for the bad one, for a dozen steps or more.</>}
      />
    ),
  },
  {
    id: "ad-c1", band: 3,
    statement: <>A weight sees the slopes 3, 4 and 12 in an order that you may choose. AdaGrad has the step size 1. How large can the <em>last</em> of the three steps be at most? And how small at least?</>,
    answer: r`\tfrac{12}{13},\ \ \tfrac{3}{13}`, verify: "12/13, 3/13",
    solution: (
      <Solve
        idea={<>You could go through all six orders. But look at what stands below the line in the last step: the sum of <strong>all three</strong> squares, and a sum doesn&rsquo;t depend on the order. So only the slope on top can change.</>}
        steps={[
          { do: <>Below the line it&rsquo;s the same in every order.</>, math: r`\sqrt{3^2 + 4^2 + 12^2} = \sqrt{169} = 13` },
          { do: <>The largest last step has the largest slope on top.</>, math: r`\frac{12}{13}` },
          { do: <>The smallest has the smallest.</>, math: r`\frac{3}{13}` },
        ]}
        check={<>The <em>first</em> step is 1 in every order. For RMSProp the shortcut fails, because its mean forgets: there, a 12 at the beginning counts for less at the end than a 12 that has just come. Ask first whether the order matters, and only then calculate.</>}
      />
    ),
  },
  {
    id: "ad-c2", band: 3,
    statement: <>For thousands of steps, a weight had the slope 0, so both of Adam&rsquo;s means are 0 and the corrections have long become 1. Then its first slope comes. How many times the step size does Adam move, with the usual 0.9 and 0.999?</>,
    answer: r`\sqrt{10} \approx 3.16`, verify: "sqrt(10)",
    solution: (
      <Solve
        idea={<>You aren&rsquo;t told how large the slope is, so the answer can&rsquo;t depend on it. Call it g and see how it <strong>cancels</strong>. The correction can&rsquo;t help here: it only knows how many steps have passed, not that they were all empty.</>}
        steps={[
          { do: <>Both means take in the first slope.</>, math: r`m = 0.1\,g, \qquad s = 0.001\,g^2` },
          { do: <>Divide. The corrections are practically 1.</>, math: r`\frac{0.1\,g}{\sqrt{0.001\,g^2}} = \frac{0.1}{\sqrt{0.001}}` },
          { do: <>Simplify: square the fraction.</>, math: r`\left(\frac{0.1}{\sqrt{0.001}}\right)^2 = \frac{0.01}{0.001} = 10 \quad\Rightarrow\quad \sqrt{10} \approx 3.16` },
        ]}
        check={<>It&rsquo;s the same number as the very first step without correction, and for the same reason. So Adam gives a rare word a step that&rsquo;s three times too large, just when it turns up. AdaGrad has no such problem. Some versions of Adam for texts treat words that didn&rsquo;t come up as if no time had passed.</>}
      />
    ),
  },
  {
    id: "ad-c3", band: 3,
    statement: <>A large squared slope goes into Adam&rsquo;s fading mean. After how many steps has it faded to less than half, with <M>{r`\beta_2 = 0.99`}</M>? And with 0.999?</>,
    answer: r`69,\ \ 693`, verify: "69, 693",
    solution: (
      <Solve
        idea={<>In every step, what&rsquo;s left is multiplied by <M>{r`\beta_2`}</M>. That&rsquo;s a <strong>half-life</strong>, as with something radioactive. And there&rsquo;s a quick way: for a small loss per step, the half-life is about 0.693 divided by that loss.</>}
        steps={[
          { do: <>Ask when the power falls below one half.</>, math: r`\beta_2^{\,n} < \tfrac12 \quad\Rightarrow\quad n > \frac{\ln 2}{-\ln\beta_2}` },
          { do: <>For 0.99 it loses 1% in each step.</>, math: r`\frac{0.6931}{0.01005} \approx 68.97 \ \to\ 69` },
          { do: <>For 0.999 it loses a thousandth.</>, math: r`\frac{0.6931}{0.0010005} \approx 692.8 \ \to\ 693` },
        ]}
        check={<>Ten times slower fading, ten times the half-life. If something important happens once in 500 steps, 0.99 has forgotten it by the next time (<M>{r`0.99^{500} \approx 0.007`}</M>), and 0.999 still remembers 61% of it. That&rsquo;s how you choose this number: by the time between two events that matter.</>}
      />
    ),
  },
  {
    id: "ad-c4", band: 3,
    statement: <>Two weights have the same value and get the same penalty, so the pull in the slope is 0.1 for both. The data gives them pure noise: slopes with a usual size of 100 for the first and 1 for the second. How strong is the pull that&rsquo;s left for each of them after Adam&rsquo;s division (before multiplying by the step size)?</>,
    answer: r`\tfrac{1}{1000},\ \ \tfrac1{10}`, verify: "1/1000, 1/10",
    solution: (
      <Solve
        idea={<>Noise goes left as often as right, so in the long run it moves neither weight. What stays is the pull. And the pull stands in the same fraction as the noise: it&rsquo;s divided by the <strong>usual size of the slopes</strong>, whatever caused them.</>}
        steps={[
          { do: <>The root of the mean of the squares is about the usual size of the slopes. The pull itself is far too small to change it for the first weight, and barely changes it for the second.</>, math: r`\sqrt{\hat s_1} \approx 100, \qquad \sqrt{\hat s_2} \approx 1` },
          { do: <>Divide the pull by it.</>, math: r`\frac{0.1}{100} = \tfrac{1}{1000}, \qquad \frac{0.1}{1} = \tfrac1{10}` },
        ]}
        check={<>The same penalty, and one weight feels it a hundred times as strongly as the other. AdamW leaves the pull out of the fraction, and then it&rsquo;s the same for both. You found that without any training run, just by asking what else stands in the fraction.</>}
      />
    ),
  },
];
