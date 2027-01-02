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
import { FewFriendsLab } from "@/components/labs/FewFriendsLab";

export const metadata = {
  title: "Asking only a few — Manifold",
  description:
    "Neighbour sampling as in GraphSAGE: why the neighbourhood explodes with depth, how sampling a handful of neighbours keeps batches small, and what it costs in accuracy, measured on a graph of similar posts.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/networks-on-graphs";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type S = { links: number; "mean friends": number; "most friends": number; needed: Record<string, number[]>; right: Record<string, { mean: number; seconds: number }> };
const Q = facts.sample as unknown as S;
const codeGrow = `import numpy as np

rng = np.random.default_rng(0)
n = 20_000                                                   # a made-up network: a few stars, many with few friends
weight = (np.arange(1, n + 1) + 20.0) ** -0.7
pairs = rng.choice(n, size=(200_000, 2), p=weight / weight.sum())
pairs = np.unique(np.sort(pairs[pairs[:, 0] != pairs[:, 1]], axis=1), axis=0)
friends = [[] for _ in range(n)]
for a, b in pairs.tolist(): friends[a].append(b); friends[b].append(a)
count = np.array([len(f) for f in friends])
print(f"{n:,} people, {len(pairs):,} friendships, {count.mean():.0f} each on average, {np.median(count):.0f} for the one in the middle, {count.max():,} for the star")

def needed(start, rounds, few=None):
    have, edge = {start}, [start]
    for _ in range(rounds):
        new = set()
        for i in edge:
            f = friends[i]
            new.update(f if few is None or len(f) <= few else rng.choice(f, few, replace=False).tolist())
        edge = list(new - have); have |= new
    return len(have)

who = rng.choice(np.flatnonzero(count > 0), 200)
for few in [None, 10, 3]:
    print("everybody" if few is None else f"only {few:2}  ", [round(np.mean([needed(int(i), k, few) for i in who])) for k in (1, 2, 3)], "people for one answer, after 1, 2, 3 rounds")`;
const outGrow = `20,000 people, 198,278 friendships, 20 each on average, 12 for the one in the middle, 790 for the star
everybody [21, 1313, 15471] people for one answer, after 1, 2, 3 rounds
only 10   [10, 88, 749] people for one answer, after 1, 2, 3 rounds
only  3   [4, 13, 37] people for one answer, after 1, 2, 3 rounds`;

export default function AskingAFewPage() {
  return (
    <article>
      <LessonHeader
        chips={["Networks on graphs", "Practitioner"]}
        title={<>Asking only a few</>}
        intro={<>Friends of friends of friends: in a real network, that&rsquo;s soon the whole country. And all of them have to be loaded for a single answer.</>}
      />

      <div className="lesson">
        <h2>The explosion</h2>
        <p>
          In an ordinary network, you take 64 rows out of the table and work on them. On a graph, that isn&rsquo;t so easy. For the answer for <em>one</em> node, you need its neighbours, for theirs, <em>their</em> neighbours. With 100 friends each and three layers, that&rsquo;s about a million people. For a single answer.
        </p>

        <LabFrame
          accent={CORAL}
          tryThis={<>Set 50 friends and turn the rounds from 1 to 3. Then ask only 5 of them. By what factor does it shrink? With which setting could you still work with 100 friends and 3 rounds?</>}
          insight={<>50 friends and 3 rounds: about 122,500 people for one answer. If you ask only 5 of them each time, 5 + 25 + 125 are left, so 156 with yourself. It still grows from round to round, but now <em>you</em> set the factor, not the star with ten million followers.</>}
        >
          <FewFriendsLab />
        </LabFrame>

        <CodeBlock setup={""} fromScratch={codeGrow} />
        <CodeOutput>{outGrow}</CodeOutput>
        <p>In this made-up network, everybody is at most three or four steps away from everybody else. So after three rounds, three quarters of the network are on board. That&rsquo;s the famous small world.</p>

        <h2>Draw lots</h2>
        <p>
          The remedy is called <strong>GraphSAGE</strong>. For each node, draw a handful of its neighbours at random, others in each step of the training. The mean of 10 drawn friends is an <Link href="/learn/math-foundations/lln-and-clt" style={link}>honest estimate</Link> of the mean of all 500. It wobbles a bit, but training is used to wobbling, from <Link href="/learn/optimisation/batch-and-step" style={link}>batches</Link>.
        </p>
        <p>GraphSAGE has a second idea: it doesn&rsquo;t throw itself and its friends into one pot. It keeps <strong>two separate matrices</strong>, one for itself and one for the friends. Then the network can decide how much it wants to listen. That will <Link href={`${R}/when-not`} style={link}>become important later</Link>.</p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>I link each forum post with the 15 posts whose words are most similar. Then the network may ask only one of them, or three, or ten, or all. How much does it lose with three?</>}
          options={["About half of its advantage", "Hardly anything", "Everything"]}
          nudge="Locked in. The second table has the answer."
        />

        <h2>Measured</h2>
        <Facts
          head={["Posts needed for one answer", "1 round", "2 rounds", "3 rounds"]}
          nums={[1, 2, 3]}
          rows={([["all", "ask everybody"], ["ten each", "ten each"], ["five each", "five each"]] as const).map(([k, n]) => [n, ...Q.needed[k].map((v) => big(Math.round(v)))])}
        />
        <Facts
          head={["Asked in training", "Right", "Training time"]}
          nums={[1, 2]}
          rows={([["nobody", "nobody"], ["one", "one friend"], ["three", "three"], ["ten", "ten"], ["all", "everybody"]] as const).map(([k, n]) => [n, share(Q.right[k].mean), `${Q.right[k].seconds.toFixed(0)} s`])}
        />
        <p>
          Hardly anything, but for a reason I didn&rsquo;t expect: here, the friends bring nothing at all. Asking nobody gives {share(Q.right.nobody.mean, 1)}, asking everybody {share(Q.right.all.mean, 1)}, and one, three or ten lie in between, all within the spread of the three starts. The links were made from similar words, so the friends repeat what the post&rsquo;s own words already say. Compare the real reply links on <Link href={`${R}/simple-rivals`} style={link}>Against simple rivals</Link>, where the friends lifted the same posts from 47% to 72%. The saving in work is real, though: for three rounds, {big(Math.round(Q.needed["five each"][2]))} posts for one answer with five each, against {big(Math.round(Q.needed.all[2]))} with everybody. And on a graph this small, which fits into memory, drawing lots took longer in training than asking everybody at once.
        </p>

        <h2>What to watch out for</h2>
        <ul>
          <li><strong>In the test, ask everybody.</strong> Otherwise the answer depends on the draw. If that&rsquo;s too expensive, ask more than in training, and fix the draw.</li>
          <li><strong>Rare but important neighbours</strong> get lost in the draw. Whoever has 10,000 payments, one of them stolen, will rarely draw that one.</li>
          <li><strong>Or cut the graph into pieces.</strong> Find groups that have a lot to do with each other and little with the rest, and train on one group at a time.</li>
        </ul>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>A network has 2 rounds and draws 10 neighbours in the first and 5 in the second one. A batch has 512 nodes. How many nodes have to be loaded at most?</>,
            options: ["512 · 15 = 7,680", "512 · (1 + 10 + 50) = 31,232", "512 · 50 = 25,600"],
            answer: 1,
            explain: <>Yourself, 10 friends, and 5 friends of each of them: 1 + 10 + 50 = 61 per node. In practice, it&rsquo;s fewer, because many are drawn twice.</>,
          }]}
        />

        <Backlinks items={[{ label: "Batches and steps", href: "/learn/optimisation/batch-and-step" }, { label: "The law of large numbers", href: "/learn/math-foundations/lln-and-clt" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/networks-on-graphs/averaging-fairly", label: "Averaging fairly (GCN)" }} next={{ href: "/learn/networks-on-graphs/weighing-neighbours", label: "Weighing neighbours (attention)" }} />
    </article>
  );
}
