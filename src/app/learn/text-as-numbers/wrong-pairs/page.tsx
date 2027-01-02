import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { SMALL_WORLD_SETUP } from "@/lib/runtimeSetup";
import facts from "@/data/textFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { PushPullLab } from "@/components/labs/PushPullLab";

export const metadata = {
  title: "Learning from wrong pairs — Manifold",
  description:
    "Don't ask which of 8,000 words is the neighbour. Show one true pair and five made-up ones, and ask six times: real or not? Negative sampling makes word vectors a thousand times cheaper, and it secretly computes the table of surprises.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/text-as-numbers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const S = facts.w2v.score as [number, number][];
const codeWrong = `words = sorted({w for sentence in sentences for w in sentence})
place = {w: i for i, w in enumerate(words)}
V, D = len(words), 6

# The true pairs, and how often each word comes up as a neighbour.
pairs = []
for sentence in sentences:
    for i in range(len(sentence)):
        for j in range(max(0, i - 2), min(len(sentence), i + 3)):
            if i != j:
                pairs.append((place[sentence[i]], place[sentence[j]]))
count = np.bincount([b for a, b in pairs], minlength=V)
chance = count ** 0.75 / (count ** 0.75).sum()

rng = np.random.default_rng(0)
centre = rng.normal(0, 0.1, (V, D))
around = rng.normal(0, 0.1, (V, D))
answers = np.array([1, 0, 0, 0])                 # one true neighbour, three wrong ones

wrong_words = rng.choice(V, size=(12000, 3), p=chance)
for step in range(12000):
    a, b = pairs[rng.integers(len(pairs))]
    rows = np.array([b, *wrong_words[step]])

    p = 1 / (1 + np.exp(-(around[rows] @ centre[a])))   # four yes-or-no questions
    error = p - answers
    move = error @ around[rows]
    around[rows] -= 0.1 * np.outer(error, centre[a])
    centre[a] -= 0.1 * move

print("rows touched in one step:", 1 + len(rows), "of", 2 * V)
unit = centre / np.linalg.norm(centre, axis=1, keepdims=True)
for word in ["coffee", "cook", "cake", "hot"]:
    order = np.argsort(-(unit @ unit[place[word]]))
    print(f"{word:7} nearest: {[words[i] for i in order[1:4]]}")`;
const outWrong = `rows touched in one step: 5 of 58
coffee  nearest: ['tea', 'soup', 'milk']
cook    nearest: ['waiter', 'child', 'guest']
cake    nearest: ['pie', 'bread', 'waiter']
hot     nearest: ['warm', 'cold', 'a']`;

export default function WrongPairsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Language & sequences", "Practitioner"]}
        title={<>Learning from wrong pairs</>}
        intro={<>&ldquo;Which of these 8,000 words stands next to <em>coffee</em>?&rdquo; is a tiring question. &ldquo;Coffee and <em>hot</em>, is that a real pair? Coffee and <em>engine</em>?&rdquo; is an easy one.</>}
      />

      <div className="lesson">
        <h2>Change the question</h2>
        <p>
          The guess on the last page needed a sum over the whole vocabulary, for every single pair. Most of that work is wasted. To learn that <em>hot</em> goes with <em>coffee</em>, you don&rsquo;t have to look at all 7,999 words that don&rsquo;t.
        </p>
        <p>
          So ask a smaller question. Take a true pair from the text. Then make up a few wrong ones: keep <em>coffee</em> and draw the partner at random. For each pair, the model says how likely it is that the pair is real. That&rsquo;s a yes-or-no question, so a <Link href="/learn/logistic-regression/the-sigmoid" style={link}>sigmoid</Link> is enough:
        </p>
        <MathBlock>{r`P(\text{real} \mid c, o) = \frac{1}{1 + e^{-c \cdot o}}`}</MathBlock>
        <p>For the true pair it should be 1, for the made-up ones 0. This is called <strong>negative sampling</strong>. The made-up pairs are the negatives.</p>

        <h2>Pull and push</h2>
        <p>
          Every step does two things. The arrow of the true neighbour is pulled towards the word, and the word towards it. The arrows of the wrong ones are pushed away. How hard? By the size of the mistake. If the model already says 0.99 for the true pair, there&rsquo;s almost nothing left to pull.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>What would happen if you left the wrong pairs out, and only ever pulled true neighbours together?</>}
          options={["It would learn the same, only slower", "All words would end up in the same direction", "Nothing would move"]}
          nudge="Locked in. Think about which arrow in the lab keeps the others apart."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Before you click, look at the four probabilities: which mistake is the largest? Take one step and see which arrow moved most. Then take ten more. Where does <em>coffee</em> end up, compared with <em>hot</em> and with the other three?</>}
          insight={<>At the start the model believes with 0.84 that <em>engine</em> belongs to <em>coffee</em>, so that arrow is pushed hardest. After one step the loss has fallen from 5.40 to 3.63, after ten to 0.26. <em>Coffee</em> has turned right round, towards <em>hot</em> and away from the rest. Without the pushing, nothing would stop all arrows from ending
            up in the same place, where every answer is &ldquo;yes&rdquo;.</>}
        >
          <PushPullLab />
        </LabFrame>

        <h2>What it saves</h2>
        <p>
          With 8,000 words, a full guess needs 8,000 dot products. With one true pair and {facts.w2v.negatives} wrong ones, it&rsquo;s {facts.w2v.negatives + 1}. That&rsquo;s more than a thousand times less, and with a vocabulary of 100,000 words the gap is wider still. The number of wrong pairs doesn&rsquo;t depend on the vocabulary at all.
        </p>
        <p>
          I trained vectors like this on the forum messages, in plain NumPy on an ordinary processor. The puzzle is the one from the page on <Link href={`${R}/squeezing`} style={link}>squeezing</Link>, to find the stranger among four words:
        </p>
        <Facts head={["True pairs seen", "Finds the stranger"]} nums={[0, 1]} rows={[0, 1, 2, 4, S.length - 1].map((i) => [big(S[i][0]), share(S[i][1], 1)])} />
        <p>It starts at a quarter, pure guessing, and gets to {share(facts.w2v.odd, 1)}. The whole training took about a minute.</p>

        <h2>So which is better, counting or predicting?</h2>
        <p>
          On our messages, counting was a little better: {share(facts.vectors.odd["squeezed to 100"], 1)} against {share(facts.w2v.odd, 1)} on the puzzles, and clearly better on the harder tests of the <Link href={`${R}/sums-with-words`} style={link}>next page</Link>. That&rsquo;s typical for a small collection, and {(facts.vectors.tokens / 1e6).toFixed(1)} million words are small here.
        </p>
        <p>
          Predicting wins on practical grounds when the text gets huge. It never needs the big table, it reads the text piece by piece, and it can go on learning when new text comes in. For a few million words, count. For billions, predict, or take vectors that somebody else has trained.
        </p>

        <CodeBlock setup={SMALL_WORLD_SETUP} fromScratch={codeWrong} />
        <CodeOutput>{outWrong}</CodeOutput>
        <p>Each step touches 5 rows of numbers out of 58. The results are the same groups as before.</p>

        <Callout color={BLUE} title="How to draw the wrong ones">
          <p style={{ marginBottom: 0 }}>
            If you drew them evenly from the vocabulary, most would be rare words that nobody cares about. If you drew them exactly as often as they come up, you&rsquo;d nearly always get <em>the</em>. The usual way lies between: take the frequency to the power 0.75. And sometimes a &ldquo;wrong&rdquo; pair is a right one by accident. That happens rarely enough
            to do no harm.
          </p>
        </Callout>

        <Proof title="predicting computes the table of surprises after all">
          <p>
            Look at one centre word and one other word. In the training data they come up together <M>k</M> times as a true pair. The centre word is in <M>a</M> pairs, the other one in <M>b</M> of all <M>N</M>. For each true pair of the centre word you draw <M>m</M> wrong ones, with probability <M>{r`b/N`}</M> for this partner (leaving out the power 0.75). So
            the two appear about <M>{r`q = m \cdot a \cdot b/N`}</M> times as a wrong pair.
          </p>
          <p>
            Let <M>x</M> be their dot product and <M>{r`\sigma(x)`}</M> the probability for &ldquo;real&rdquo;. All the loss that depends on this pair is
          </p>
          <MathBlock>{r`L(x) = -k\,\ln \sigma(x) - q\,\ln\big(1 - \sigma(x)\big).`}</MathBlock>
          <p>
            The derivative is <M>{r`L'(x) = -k\,(1 - \sigma(x)) + q\,\sigma(x)`}</M>. Set it to 0:
          </p>
          <MathBlock>{r`\sigma(x) = \frac{k}{k + q} \quad\Longrightarrow\quad x = \ln\frac{k}{q} = \ln\frac{k\,N}{a\,b} - \ln m.`}</MathBlock>
          <p>
            The first term is exactly the <Link href={`${R}/surprising-pairs`} style={link}>surprise</Link> of the pair, only with the natural logarithm. The second is a constant. So the best dot products are the table of surprises, moved down by <M>{r`\ln m`}</M>. With only a few numbers for each word, the model can&rsquo;t hit every entry, and it finds a compromise, just
            as the squeezing did. Two roads that looked completely different lead to the same table. This was shown by Omer Levy and Yoav Goldberg in 2014.
          </p>
        </Proof>
      </div>

      <PrevNext prev={{ href: "/learn/text-as-numbers/predicting-neighbours", label: "Predicting the neighbours" }} next={{ href: "/learn/text-as-numbers/unseen-words", label: "A vector for a word nobody has seen" }} />
    </article>
  );
}
