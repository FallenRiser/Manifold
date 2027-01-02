import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { OPTIM_SETUP } from "@/lib/runtimeSetup";

export const metadata = {
  title: "Building it, in NumPy and in PyTorch — Manifold",
  description:
    "One small class with four swappable parts, in which plain descent, Adam and your own idea differ only in their settings. Then the same idea as a real PyTorch optimiser, with the five details that people get wrong.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeParts = `class Optimiser:
    """Four parts. Each one is a small function that you can swap."""

    def __init__(self, step_size, prepare=None, remember=0.0, scale=None, pace=None):
        self.step_size = step_size
        self.prepare = prepare or (lambda g: g)            # 1. which slope
        self.remember = remember                           # 2. how much memory
        self.scale = scale                                 # 3. how to scale
        self.pace = pace or (lambda t: 1.0)                # 4. how the size changes
        self.t = 0
        self.mean = 0.0
        self.notes = {}                                    # for the scaling part

    def step(self, w, slope):
        self.t += 1
        g = self.prepare(slope)
        self.mean = self.remember * self.mean + (1 - self.remember) * g
        direction = self.mean / (1 - self.remember ** self.t)
        if self.scale is not None:
            direction = direction / self.scale(g, self.notes, self.t)
        return w - self.step_size * self.pace(self.t) * direction

def recent_size(g, notes, t, fade=0.99):
    """The usual size of recent slopes, one for each weight. That's Adam's divisor."""
    notes["s"] = fade * notes.get("s", 0.0) + (1 - fade) * g ** 2
    return np.sqrt(notes["s"] / (1 - fade ** t)) + 1e-8

def at_most_one(g):
    return g / max(1.0, np.linalg.norm(g))

designs = {
    "plain descent": Optimiser(0.05),
    "Adam": Optimiser(0.1, remember=0.9, scale=recent_size),
    "clipped + memory": Optimiser(0.1, prepare=at_most_one, remember=0.9),
}
for name, optimiser in designs.items():
    w = np.array([-2.6, 1.0])
    for _ in range(300):
        w = optimiser.step(w, valley_slope(w))
    print(f"{name:17} height {valley(w):.6f}")`;
const outParts = `plain descent     height 0.000000
Adam              height 0.000000
clipped + memory  height 0.000000`;
const codeTorch = `import torch

class CountingSGD(torch.optim.Optimizer):
    """Steps shrink with how often a weight has had a slope at all."""

    def __init__(self, params, lr=1.0):
        super().__init__(params, dict(lr=lr))

    @torch.no_grad()
    def step(self):
        for group in self.param_groups:
            for w in group["params"]:
                if w.grad is None:
                    continue
                state = self.state[w]
                if len(state) == 0:                    # the first time we see it
                    state["seen"] = torch.zeros_like(w)
                state["seen"] += (w.grad != 0)
                w -= group["lr"] * w.grad / torch.sqrt(1 + state["seen"])

# Three words. The first is in every text, the last in one of fifty.
torch.manual_seed(0)
table = torch.nn.Embedding(3, 1)
goal = torch.tensor([[1.0], [1.0], [1.0]])
optimiser = CountingSGD(table.parameters(), lr=0.5)

for step in range(200):
    words = [0] + ([1] if step % 5 == 0 else []) + ([2] if step % 50 == 0 else [])
    words = torch.tensor(words)
    loss = ((table(words) - goal[words]) ** 2).sum()
    optimiser.zero_grad()
    loss.backward()
    optimiser.step()

print("seen:   ", optimiser.state[table.weight]["seen"].squeeze().tolist())
print("weights:", [round(v, 2) for v in table.weight.squeeze().tolist()])`;
const outTorch = `seen:    [200.0, 40.0, 4.0]
weights: [1.0, 1.0, 0.89]`;

export default function BuildingPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Practitioner"]}
        title={<>Building it, in NumPy and in PyTorch</>}
        intro={<>You have a fault, a part and a formula. Now it has to run. Forty lines for all optimisers of this track, and another twenty to plug your own into PyTorch.</>}
      />

      <div className="lesson">
        <h2>A machine with four slots</h2>
        <p>
          Read the class slowly, once. It has a slot for each of the four parts, and everything else is bookkeeping: count the steps, keep the fading mean, correct its start. A part is a small function. If you leave a slot empty, that part does nothing.
        </p>

        <PredictPrompt
          accent={AMBER}
          prompt={<>How many lines do you have to change to turn plain descent into Adam?</>}
          options={["About twenty", "One, the line with the settings", "The whole class"]}
          nudge="Locked in. Look at the dictionary called designs."
        />

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeParts} />
        <CodeOutput>{outParts}</CodeOutput>
        <p>
          Now make it yours. Put the counting rule from <Link href={`${R}/case-rare-words`} style={link}>case 1</Link> into the slot for scaling: a function that adds 1 to <code>notes[&quot;seen&quot;]</code> wherever the slope isn&rsquo;t 0, and returns the root of 1 plus that. The cell is editable. Try it.
        </p>

        <h2>The same in PyTorch</h2>
        <p>
          For a real network, write a class that inherits from <code>torch.optim.Optimizer</code>. PyTorch then takes care of a lot: groups of weights with settings of their own, saving, loading, schedules. You write <code>step</code>. (PyTorch doesn&rsquo;t run in the browser, so there&rsquo;s no Run button here. The output is real.)
        </p>
        <CodeBlock fromScratch={codeTorch} />
        <CodeOutput>{outTorch}</CodeOutput>
        <p>
          All three weights should become 1. The third word came up only four times in 200 steps, and it has already got to 0.89. Its steps are larger, because it&rsquo;s been seen so rarely.
        </p>

        <h2>Five details that go wrong</h2>
        <ol>
          <li><strong><code>@torch.no_grad()</code>.</strong> Without it, PyTorch records your step as part of the model and tries to differentiate through it.</li>
          <li><strong>Change the weight in place</strong>, with <code>-=</code>. If you write <code>w = w - &hellip;</code>, you make a new number, and the model keeps the old one. No error, no learning.</li>
          <li><strong><code>if w.grad is None: continue</code>.</strong> Layers that weren&rsquo;t used have no slope.</li>
          <li><strong>Keep your notes in <code>self.state[w]</code></strong>, not in a list of your own. Only then are they saved with the model. Otherwise, after loading, your optimiser has forgotten everything and jumps.</li>
          <li><strong>Create notes with <code>zeros_like(w)</code></strong>, so that they have the right shape and live on the right device.</li>
        </ol>

        <Callout color={AMBER} title="The first test takes a minute">
          <p style={{ marginBottom: 0 }}>
            Build a known optimiser with your class, for example Adam. Let it and the library&rsquo;s version take ten steps from the same start. All weights must agree to six places. If they don&rsquo;t, there&rsquo;s a mistake in your machine, and you&rsquo;ve found it <em>before</em> you blamed your idea. The rest of the testing is on the <Link href={`${R}/proving-it`} style={link}>next page</Link>.
          </p>
        </Callout>
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/case-shares", label: "Case 3: weights that are shares" }} next={{ href: "/learn/optimisation/proving-it", label: "Proving that it works" }} />
    </article>
  );
}
