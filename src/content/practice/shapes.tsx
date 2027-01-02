import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Shapes, weights, memory and time, worked out on paper. Recomputed in scripts/alg_cases/shapes.py.
const r = String.raw;

export const SHAPE_PROBLEMS: Problem[] = [
  {
    id: "sh-a1", band: 1,
    statement: <>A has the shape (5, 1, 4) and B has the shape (3, 4). What shape has A + B, and how many numbers are in it?</>,
    answer: r`(5, 3, 4),\ \ 60`, verify: "5, 3, 4, 60",
    solution: (
      <Solve
        idea={<>Write the two shapes below each other, starting <strong>from the right</strong>. Where they differ, one of them has to be 1, and that one gets stretched.</>}
        steps={[
          { do: <>Last direction: 4 meets 4. That fits.</>, math: r`4` },
          { do: <>Middle direction: 1 meets 3. The 1 gets stretched.</>, math: r`3` },
          { do: <>First direction: 5 meets nothing. What&rsquo;s missing counts as 1.</>, math: r`5` },
          { do: <>Multiply for the number of entries.</>, math: r`5\cdot 3\cdot 4 = 60` },
        ]}
        check={<>A had 20 numbers and B 12. The result has more than both together, and that&rsquo;s a sign that stretching has happened. Always ask yourself whether you wanted it.</>}
      />
    ),
  },
  {
    id: "sh-a2", band: 1, many: true,
    statement: <>Which of these pairs of shapes fit together?</>,
    options: opts(<>(8, 3) and (3,)</>, <>(8, 3) and (8,)</>, <>(8, 3) and (8, 1)</>, <>(6, 1) and (1, 7)</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>Write each pair below each other, flush on the right, and go through the directions one by one. The two numbers must be <strong>equal, or one of them must be a 1</strong>. What&rsquo;s missing on the left counts as a 1.</>}
        choices={[
          <>Fits. 3 meets 3, and the missing direction is stretched to 8. That&rsquo;s a table and a row.</>,
          <>Doesn&rsquo;t fit. From the right, the 3 meets the 8. You and I can see that the 8 is meant for the rows, but the rule doesn&rsquo;t.</>,
          <>Fits. 3 meets 1, and 8 meets 8. With the 1 written down, the 8 stands in the right place. A table and a column.</>,
          <>Fits. Both 1s are stretched, and out comes (6, 7), every number with every other.</>,
        ]}
        right="A, C, D"
        check={<>B is the most frequent error of all. The repair is <code>b[:, None]</code>, which turns (8,) into (8, 1), and then it&rsquo;s case C.</>}
      />
    ),
  },
  {
    id: "sh-a3", band: 1,
    statement: <>A network has the layers 784 &rarr; 256 &rarr; 64 &rarr; 10, all with biases. How many weights has it, biases included?</>,
    answer: r`218\,058`, verify: "218058",
    solution: (
      <Solve
        idea={<>A plain layer has one weight from <strong>every input to every output</strong>, and one bias for each output. So it&rsquo;s (in + 1) times out.</>}
        steps={[
          { do: <>First layer.</>, math: r`785\cdot 256 = 200\,960` },
          { do: <>Second layer.</>, math: r`257\cdot 64 = 16\,448` },
          { do: <>Third layer.</>, math: r`65\cdot 10 = 650` },
          { do: <>Add them up.</>, math: r`200\,960 + 16\,448 + 650 = 218\,058` },
        ]}
        check={<>The first layer has 92% of it all. If you want a smaller network, begin there. Making the last layers smaller brings next to nothing.</>}
      />
    ),
  },
  {
    id: "sh-a4", band: 1,
    statement: <>There are 50,000 training pictures. The batch is 128. How many steps has a round if the last, smaller batch is used as well? How many pictures are in it? And how many steps are left if it&rsquo;s dropped?</>,
    answer: r`391,\ \ 80,\ \ 390`, verify: "391, 80, 390",
    solution: (
      <Solve
        idea={<>See how many times a full batch goes into the pile, and look at the <strong>remainder</strong>. If something is left over, it makes one more batch, only a smaller one.</>}
        steps={[
          { do: <>How many full batches?</>, math: r`390\cdot 128 = 49\,920` },
          { do: <>What&rsquo;s left?</>, math: r`50\,000 - 49\,920 = 80` },
          { do: <>So there are 390 full ones and one with 80.</>, math: r`391` },
        ]}
        check={<>50,000 : 128 = 390.6, so between 390 and 391. With <code>drop_last=True</code>, 80 pictures are left out in each round. Since the order is shuffled anew every time, they&rsquo;re different ones each time, and nothing is lost.</>}
      />
    ),
  },
  {
    id: "sh-a5", band: 1,
    statement: <>A tensor of 64 colour photos with 224 by 224 pixels, in 32-bit numbers. How many megabytes does it take (1 MB = 1,000,000 bytes), to one decimal?</>,
    answer: r`38.5`, verify: "38.5",
    solution: (
      <Solve
        idea={<>Multiply all directions to get the number of <strong>numbers</strong>. Then times 4, because 32 bits are 4 bytes.</>}
        steps={[
          { do: <>One photo.</>, math: r`3\cdot 224\cdot 224 = 150\,528` },
          { do: <>64 of them.</>, math: r`64\cdot 150\,528 = 9\,633\,792` },
          { do: <>In bytes, and then in megabytes.</>, math: r`4\cdot 9\,633\,792 = 38\,535\,168 \approx 38.5\text{ MB}` },
        ]}
        check={<>On the disk, the same photos take perhaps 5 MB as JPEG files. They&rsquo;re packed there. The network needs them unpacked, and as numbers with a point. That&rsquo;s why loading costs so much time.</>}
      />
    ),
  },
  {
    id: "sh-b1", band: 2,
    statement: <>You train a network with 25 million weights with Adam in 32-bit numbers. How many megabytes do weights, gradients and the optimiser&rsquo;s notes take together? How many with SGD and momentum?</>,
    answer: r`400,\ \ 300`, verify: "400, 300",
    solution: (
      <Solve
        idea={<>Count how many numbers are kept <strong>for each weight</strong>. Adam keeps two notes (the mean of the slopes and of their squares), momentum keeps one.</>}
        steps={[
          { do: <>One number for each weight takes</>, math: r`25\,000\,000\cdot 4 = 100\text{ MB}` },
          { do: <>With Adam: the weight, its gradient, two notes.</>, math: r`4\cdot 100 = 400` },
          { do: <>With momentum: the weight, its gradient, one note.</>, math: r`3\cdot 100 = 300` },
        ]}
        check={<>So the rule of thumb for Adam is 16 bytes for each weight. What&rsquo;s kept for the way back comes on top, and for pictures that&rsquo;s usually far more than these 400 MB.</>}
      />
    ),
  },
  {
    id: "sh-b2", band: 2,
    statement: <>A transformer has 12 layers and vectors of 768 numbers. For the way back, it keeps 16 vectors for each word and layer. The batch has 8 texts of 1,024 words. How many gigabytes is that in 32-bit numbers (1 GB = 10&#8313; bytes), to one decimal? And in 16-bit numbers?</>,
    answer: r`4.8,\ \ 2.4`, verify: "4.8, 2.4",
    solution: (
      <Solve
        idea={<>Multiply everything that comes in <strong>copies</strong>: texts, words, layers, vectors, numbers in a vector. At the end, bytes for each number.</>}
        steps={[
          { do: <>Words in the batch.</>, math: r`8\cdot 1024 = 8192` },
          { do: <>Vectors for all layers.</>, math: r`8192\cdot 12\cdot 16 = 1\,572\,864` },
          { do: <>Numbers.</>, math: r`1\,572\,864\cdot 768 = 1\,207\,959\,552` },
          { do: <>Times 4 bytes, or times 2.</>, math: r`4.83\text{ GB}, \qquad 2.42\text{ GB}` },
        ]}
        check={<>The weights of this model, 124 million, take only 0.5 GB. So here the batch decides. Half the batch or half the bits saves the same: 2.4 GB.</>}
      />
    ),
  },
  {
    id: "sh-b3", band: 2,
    statement: <>In a training step, 40 ms go into loading and 160 ms into the network. A card makes the network 20 times as fast. How long does a step take now? How many times faster is it? What&rsquo;s the most that any card could reach?</>,
    answer: r`48,\ \ 4.17,\ \ 5`, verify: "48, 4.17, 5",
    solution: (
      <Solve
        idea={<>Only <strong>one part</strong> gets faster. So work out the new time of that part, add the other one unchanged, and compare the totals.</>}
        steps={[
          { do: <>The network now.</>, math: r`160 : 20 = 8\text{ ms}` },
          { do: <>With the loading.</>, math: r`40 + 8 = 48\text{ ms}` },
          { do: <>Compared with before.</>, math: r`\frac{200}{48} = 4.17` },
          { do: <>If the network took no time at all.</>, math: r`\frac{200}{40} = 5` },
        ]}
        check={<>With the formula: p = 0.8 and s = 20 give <M>{r`1/(0.2 + 0.04) = 4.17`}</M>. The card is busy for only 8 of 48 ms, one sixth of the time. A second card would be a waste. A second helper for loading wouldn&rsquo;t.</>}
      />
    ),
  },
  {
    id: "sh-b4", band: 2,
    statement: <>You train with piles: four piles of 16 make one step. You forget to divide the loss by 4 and use plain gradient descent with a step size of 0.1. Which step size has the same effect as your mistake? And if you use Adam instead, what does the mistake change (after the first steps)?</>,
    options: opts(<>0.4, and Adam&rsquo;s steps stay practically the same</>, <>0.4, and Adam&rsquo;s steps are also four times as long</>, <>0.025, and Adam&rsquo;s steps stay the same</>, <>0.1, there&rsquo;s no difference</>),
    verify: "A",
    solution: (
      <Solve
        idea={<>Without dividing, the slope is the <strong>sum</strong> of four means instead of their mean, so it&rsquo;s four times as long. Then ask what each optimiser does with a longer slope.</>}
        choices={[
          <>Right. Plain descent goes step size times slope, so 0.1 times 4g is the same as 0.4 times g. Adam divides the mean of the slopes by the root of the mean of their squares: 4g over 4|g|. The 4 cancels out.</>,
          <>No. The first half is right, but Adam measures each slope by its own usual size. A common factor falls out.</>,
          <>No. That would be the repair, dividing once more, and not the effect of the mistake.</>,
          <>No. The slope is four times as long, and plain descent feels that at once.</>,
        ]}
        right="A"
        check={<>That&rsquo;s why this mistake is so rarely noticed: most people use Adam. But clipping to a length of 1 feels it. A slope that&rsquo;s four times as long is cut four times as often.</>}
      />
    ),
  },
  {
    id: "sh-b5", band: 2,
    statement: <>Your loss is the mean over 32 examples with 20 classes. What must it be at the very start, to two decimals? After the first step you see 3.00 on every batch, exactly, for an hour. Which is the more likely fault?</>,
    options: opts(<>3.00, and the steps are too large</>, <>3.00, and no step ever reaches the weights</>, <>1.30, and the network is too small</>, <>20, and the labels are wrong</>),
    verify: "B",
    solution: (
      <Solve
        idea={<>A network that knows nothing gives each class the <strong>same chance</strong>. The loss of that is the logarithm of the number of classes.</>}
        choices={[
          <>No. The number is right, <M>{r`\ln 20 = 3.00`}</M>. But steps that are too large make the loss jump. They don&rsquo;t leave it standing still.</>,
          <>Right. <M>{r`\ln 20 = 2.996`}</M>, so 3.00. If it doesn&rsquo;t move at all, the weights don&rsquo;t move. Slopes emptied before the step, or an optimiser that belongs to another model.</>,
          <>No. 1.30 is the logarithm of 20 to the base 10. Losses use the natural logarithm. And a network that&rsquo;s too small still learns something.</>,
          <>No. The loss isn&rsquo;t the number of classes. With wrong labels, it would still fall a little, down to the loss of the plain frequencies.</>,
        ]}
        right="B"
        check={<>The two numbers belong together in your head: 10 classes 2.30, 100 classes 4.61, 1,000 classes 6.91. Each factor of 10 adds 2.30.</>}
      />
    ),
  },
  {
    id: "sh-c1", band: 3,
    statement: <>In float16, the numbers just above 1 are <M>{r`2^{-10}`}</M> apart. A weight is exactly 1, and each step adds 0.0004. What&rsquo;s the weight after 1,000 steps? From which step size on does it move at all, to six decimals? And what would the weight be after 1,000 steps of 0.0006?</>,
    answer: r`1,\ \ 0.000488,\ \ 1.9765625`, verify: "1, 0.000488, 1.9765625",
    solution: (
      <Solve
        idea={<>After every addition, the result is rounded to the <strong>nearest number that exists</strong>. A step moves the weight only if it gets past the middle between two of them.</>}
        steps={[
          { do: <>The distance to the next number.</>, math: r`2^{-10} = 0.0009766` },
          { do: <>Half of it is the threshold.</>, math: r`0.000488` },
          { do: <>0.0004 lies below. Every step is rounded back.</>, math: r`1` },
          { do: <>0.0006 lies above. Every step is rounded <em>up</em> to a full 0.0009766.</>, math: r`1 + 1000\cdot 2^{-10} = 1.9765625` },
        ]}
        check={<>The true values would be 1.4 and 1.6. One comes out as 1.0 and the other as 1.98. So 16-bit weights don&rsquo;t just lose a little accuracy, they walk to entirely different places. That&rsquo;s why the weights themselves are kept in 32 bits.</>}
      />
    ),
  },
  {
    id: "sh-c2", band: 3,
    statement: <>A tower has 36 equal layers. You keep only the input of every k-th layer. On the way back, you work out one group of k layers again at a time, and keep everything inside that group. Counting one unit for each kept input and one for each layer inside the group, how many units must be there at once? For which k is that smallest, and how small?</>,
    answer: r`\frac{36}{k} + k;\ \ k = 6,\ \ 12`, verify: "6, 12",
    solution: (
      <Solve
        idea={<>Two amounts pull in opposite directions. Large groups mean <strong>few inputs</strong> but much inside the group. Small groups mean the reverse. Somewhere in the middle, the sum is smallest.</>}
        steps={[
          { do: <>Kept inputs: one for each group.</>, math: r`\frac{36}{k}` },
          { do: <>Inside the group you&rsquo;re working on.</>, math: r`k` },
          { do: <>The smallest sum: set the slope to 0.</>, math: r`-\frac{36}{k^2} + 1 = 0 \;\Rightarrow\; k = 6` },
          { do: <>Put it in.</>, math: r`\frac{36}{6} + 6 = 12` },
        ]}
        check={<>Try the neighbours: k = 4 gives 13, k = 9 gives 13. In general the best is <M>{r`k = \sqrt L`}</M> with <M>{r`2\sqrt L`}</M> units, here 12 instead of 36. With 100 layers, it&rsquo;s 20 instead of 100. The price: every layer is worked out twice on the way forwards.</>}
      />
    ),
  },
  {
    id: "sh-c3", band: 3,
    statement: <>Two networks are compared. Single runs of both vary with a standard deviation of 0.8 points. The difference of their means over n runs each is to be three times as large as its own noise. How many runs of each do you need to show a difference of 0.6 points? And for a difference of 1.2 points?</>,
    answer: r`32,\ \ 8`, verify: "32, 8",
    solution: (
      <Solve
        idea={<>The variances of the two means <strong>add up</strong>. Set three times that noise equal to the difference and solve for n.</>}
        steps={[
          { do: <>The noise of the difference.</>, math: r`\sqrt{\frac{0.8^2}{n} + \frac{0.8^2}{n}} = 0.8\,\sqrt{\frac{2}{n}}` },
          { do: <>The condition for 0.6 points.</>, math: r`3\cdot 0.8\,\sqrt{\tfrac{2}{n}} = 0.6 \;\Rightarrow\; \sqrt{\tfrac{2}{n}} = 0.25` },
          { do: <>Solve it.</>, math: r`\frac{2}{n} = 0.0625 \;\Rightarrow\; n = 32` },
          { do: <>For 1.2 points, the root may be twice as large.</>, math: r`\frac{2}{n} = 0.25 \;\Rightarrow\; n = 8` },
        ]}
        check={<>Half the difference takes four times the runs. That&rsquo;s the root of n at work. It also shows why small improvements are so rarely proven: nobody pays for 64 trainings to be sure about 0.6 points.</>}
      />
    ),
  },
  {
    id: "sh-c4", band: 3,
    statement: <>A server needs 2 ms for one picture alone. For a batch of n pictures, it needs 1.6 + 0.4n ms. How many pictures a second does it manage one by one, and with batches of 16? 1,000 pictures a second come in, evenly. With batches of 16, how long does the first picture of a batch wait in total until its answer is there?</>,
    answer: r`500,\ \ 2000,\ \ 23`, verify: "500, 2000, 23",
    solution: (
      <Solve
        idea={<>A batch has a <strong>fixed cost</strong> that&rsquo;s shared by all who are in it. But somebody has to wait until the batch is full.</>}
        steps={[
          { do: <>One by one.</>, math: r`1000 : 2 = 500` },
          { do: <>A batch of 16.</>, math: r`1.6 + 0.4\cdot 16 = 8\text{ ms}` },
          { do: <>Pictures in a second.</>, math: r`16\cdot\frac{1000}{8} = 2000` },
          { do: <>A picture comes every millisecond. The first one waits for 15 others, and then for the work.</>, math: r`15 + 8 = 23\text{ ms}` },
        ]}
        check={<>One by one, 1,000 pictures a second are impossible, the queue would grow without end. In batches of 16 it works, and half of the time is even free. A batch of 4 takes 3.2 ms and manages 1,250. That&rsquo;s enough as well, and the first one waits only 6.2 ms. So take the smallest batch that keeps up.</>}
      />
    ),
  },
];
