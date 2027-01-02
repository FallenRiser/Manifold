import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/practiceFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { BatchOrderLab } from "@/components/labs/BatchOrderLab";

export const metadata = {
  title: "Feeding the data — Manifold",
  description:
    "Dataset and DataLoader: how pictures get from the disk into the network. Why order matters and what it costs, what happens to the last small batch, where to split and where to scale, and how to find out that pictures and labels have come apart.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/deep-learning-in-practice";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const L = facts.loop as unknown as Record<string, { right: number; starts: number[] }>;
const codeLoader = `import torch
from torch.utils.data import Dataset, DataLoader
from sklearn.datasets import load_digits

class Digits(Dataset):
    def __init__(self, first, last):
        data = load_digits()
        self.pictures, self.labels = data.images[first:last], data.target[first:last]

    def __len__(self):
        return len(self.labels)

    def __getitem__(self, i):                         # one example. Here you would also bend it
        return torch.tensor(self.pictures[i] / 16, dtype=torch.float32), int(self.labels[i])

loader = DataLoader(Digits(0, 1200), batch_size=32, shuffle=True, generator=torch.Generator().manual_seed(0))
x, y = next(iter(loader))
print("one batch:", tuple(x.shape), tuple(y.shape), y.dtype, " batches in a round:", len(loader))
print("labels:", y[:12].tolist())
sizes = [len(y) for x, y in loader]
print("size of the first and the last batch:", sizes[0], sizes[-1])

print(f"\\na picture with the label {y[0]}:")
for row in x[0]:
    print("  " + "".join(" .:oO@"[int(v * 5)] * 2 for v in row))`;
const outLoader = `one batch: (32, 8, 8) (32,) torch.int64  batches in a round: 38
labels: [7, 6, 0, 9, 2, 7, 7, 0, 3, 5, 8, 8]
size of the first and the last batch: 32 16

a picture with the label 7:
      ..oo@@@@..  
      OOoooo@@..  
      ..  ooOO    
      ::OO@@@@oo  
      ::@@OO..    
        OO::      
      ..@@..      
      ::@@        `;

export default function FeedingTheDataPage() {
  return (
    <article>
      <LessonHeader
        chips={["Deep learning in practice", "Practitioner"]}
        title={<>Feeding the data</>}
        intro={<>Most picture collections lie on the disk in one folder for each class: first all the zeros, then all the ones. Feed them like that, and the network drops from 97% to 48%.</>}
      />

      <div className="lesson">
        <h2>One example, then many</h2>
        <p>
          PyTorch splits the work in two. A <strong>Dataset</strong> answers two questions: how many examples are there, and what&rsquo;s number 17? A <strong>DataLoader</strong> does the rest. It shuffles, takes 32 at a time, stacks them into one tensor, and can have helpers that prepare the next batches while the network is still busy with this one.
        </p>
        <CodeBlock fromScratch={codeLoader} />
        <CodeOutput>{outLoader}</CodeOutput>
        <p>
          The last lines of the cell are the most important ones. They take a picture <em>out of the loader</em> and show it with its label. Not from the disk, but exactly as the network gets it. Do that in every project, once with ten pictures. Turned pictures, swapped colours and slipped labels all come to light here.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>The network sees each picture equally often in both cases. Once shuffled, once in the order of the disk: all zeros, all ones, all twos. How much does the order cost?</>}
          options={["Nothing, it’s the same pictures", "A few points", "About half of everything"]}
          nudge="Locked in. Look at the batches in the lab first."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Look at the first ten batches as they lie on the disk. How many different digits does a batch have? Then shuffle. After that, move the size of the batches and watch the last one.</>}
          insight={<>In order, a batch has just over one kind of digit, and the network gets {share(L["in order"].right)}. Shuffled, it&rsquo;s about ten kinds and {share(L.right.right, 1)}. Each step is only as good as the picture of the world that its batch gives. A batch of zeros says: the world is made of zeros.</>}
        >
          <BatchOrderLab />
        </LabFrame>

        <h2>Five decisions around the loader</h2>
        <Facts
          head={["Decision", "Do", "Why"]}
          rows={[
            ["Shuffle?", "training yes, testing no", "the order plays no part in a test, and without shuffling you can compare the mistakes of two runs"],
            ["The last batch", "drop_last=True in training", "8 examples give a wobbly slope, and batch norm fails with a single one"],
            ["Helpers", "num_workers of 2 to 8", <>the network shouldn’t have to <Link key="a" href={`${R}/graphics-card`} style={link}>wait for pictures</Link></>],
            ["Scale", "mean and spread from the training part only", "everything else is peeking"],
            ["Rare classes", "draw them more often, with a WeightedRandomSampler", "otherwise most batches contain none"],
          ]}
        />

        <h2>When labels come loose</h2>
        <p>
          I moved the labels by one place, so that each picture had its neighbour&rsquo;s. The code was perfect and the shapes were right. The result was {share(L["labels slipped"].right)}, which is what guessing gives. It&rsquo;s the same if you shuffle pictures and labels separately, sort one of the two, or throw out broken pictures without throwing out their labels.
        </p>
        <Callout color={CORAL} title="Split first, by what belongs together">
          <p style={{ marginBottom: 0 }}>
            Cut into training and test <em>before</em> you shuffle, scale or bend. And cut along people, days or devices, not along pictures. Ten photos of the same bridge belong on the same side. The loader can&rsquo;t know that. It treats all numbers alike.
          </p>
        </Callout>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>Your data is a long series over time: one row for each hour, and you want to forecast. May you shuffle?</>,
            options: ["Never", "The windows in training yes, but the test must lie after the training", "Yes, everything"],
            answer: 1,
            explain: <>Within the training part, the windows may come in any order. But the split has to go along time. If hours from the test lie between training hours, the network fills gaps instead of forecasting.</>,
          }]}
        />

        <Backlinks items={[{ label: "Batch and step", href: "/learn/optimisation/batch-and-step" }, { label: "A training recipe for pictures", href: "/learn/convolutional-networks/recipe" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/deep-learning-in-practice/layers-and-models", label: "Layers and models" }} next={{ href: "/learn/deep-learning-in-practice/the-loop", label: "The loop, line by line" }} />
    </article>
  );
}
