import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Strip } from "@/components/textDraw";
import { PieceMergeLab } from "@/components/labs/PieceMergeLab";
import { CAFE_SETUP } from "@/lib/runtimeSetup";
import facts from "@/data/textFacts.json";
import { big, share } from "@/lib/say";

export const metadata = {
  title: "Pieces of words — Manifold",
  description:
    "New words turn up every day, and a table of words has no column for them. Byte-pair encoding builds words from a few thousand reusable pieces, by joining the most frequent neighbours again and again. A lab, the whole algorithm in thirty lines, and what it does on real messages.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/text-as-numbers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const F = facts.cut;
const P = F.bpe_split as Record<string, string[]>;

const codePieces = `counts = {"cold": 9, "colder": 4, "coldest": 5, "warm": 7, "warmer": 5, "warmest": 4,
          "slow": 8, "slower": 4, "slowly": 3, "fresh": 6, "friendly": 5}

# Every word starts as single letters, and "_" marks its end.
pieces = {}
for word in counts:
    pieces[word] = list(word) + ["_"]

def join(row, left, right):
    """Wherever left and right stand side by side, make them one piece."""
    new_row = []
    i = 0
    while i < len(row):
        if i + 1 < len(row) and row[i] == left and row[i + 1] == right:
            new_row.append(left + right)
            i = i + 2
        else:
            new_row.append(row[i])
            i = i + 1
    return new_row

rules = []
for step in range(20):
    # Count all neighbours. A word that came up 9 times counts 9 times.
    pairs = Counter()
    for word, row in pieces.items():
        for left, right in zip(row, row[1:]):
            pairs[left, right] += counts[word]

    # Take the most frequent pair. In a tie, the first in the alphabet.
    best = min(pairs, key=lambda pair: (-pairs[pair], pair))
    rules.append(best)
    for word in pieces:
        pieces[word] = join(pieces[word], best[0], best[1])

print("first five joins:", rules[:5])

# A word that wasn't in the list: apply the same joins in the same order.
row = list("slowest") + ["_"]
for left, right in rules:
    row = join(row, left, right)
print("slowest ->", row)`;
const outPieces = `first five joins: [('c', 'o'), ('co', 'l'), ('col', 'd'), ('a', 'r'), ('ar', 'm')]
slowest -> ['slow', 'est_']`;

export default function PiecesOfWordsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Language & sequences", "Core idea"]}
        title={<>Pieces of words</>}
        intro={<>Your model knows <em>slow</em>, <em>slower</em> and <em>coldest</em>. Then a guest writes that this was the <em>slowest</em> service in town. You know at once what that means. Your table has no column for it.</>}
      />

      <div className="lesson">
        <h2>New words never stop coming</h2>
        <p>
          I took the {big(F.lower)} different words of {big(F.train)} messages and then looked at {big(F.test)} later ones. In {share(F.unseen_posts)} of the later messages there was at least one word that had never come up before: names, typing mistakes, new products, long compounds. Of all the words, {share(F.unseen_share, 1)}{" "}
          were unknown.
        </p>
        <p>
          A table of words has to drop them, or throw them all into one column called &ldquo;unknown&rdquo;. And if you keep only the 20,000 most common words to save space, the unknown share rises to {share(F.unseen_20k, 1)}.
        </p>
        <p>
          The other extreme is one column for each letter. Then nothing is ever unknown. But a letter means nothing by itself, and every text becomes four or five times longer.
        </p>

        <h2>The way in between: join what often stands together</h2>
        <p>
          The idea is simple. Start with single letters. Count which two pieces stand side by side most often, and glue them into one new piece. Do it again. And again. Frequent words grow together completely, and rare ones stay in a few useful parts. It&rsquo;s called <strong>byte-pair encoding</strong>, or BPE.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>The list contains <em>slow</em>, <em>slower</em>, <em>slowly</em>, <em>coldest</em> and <em>warmest</em>, but not <em>slowest</em>. After 20 joins, what does <em>slowest</em> look like?</>}
          options={["s-l-o-w-e-s-t, because it was never seen", "slow + est", "one whole piece"]}
          nudge="Locked in. Move the slider in the lab and watch that word."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Push the slider from 0 to 30 and read which two pieces get joined each time. When does <em>slow</em> become one piece, and when does <em>est</em> get its end mark? Then type <em>freshest</em>, or your own name.</>}
          insight={<>At 10 joins <em>slow</em> is one piece, and at 16 there&rsquo;s a piece <em>est_</em>, learned from <em>coldest</em> and <em>warmest</em>. So <em>slowest</em> is <em>slow</em> + <em>est_</em>, although nobody ever showed it that word. Fewer pieces for each word means more different pieces to know: from 17 at the start to 47.</>}
        >
          <PieceMergeLab />
        </LabFrame>

        <h2>On real messages</h2>
        <p>
          The same thing with {big(F.bpe_vocab - 28)} joins on the forum messages gives {big(F.bpe_vocab)} pieces, letters included. That&rsquo;s a small number next to {big(F.lower)} words. And still {share(F.bpe_whole)} of the words in new messages are one whole piece. On average, a word needs {F.bpe_per_word.toFixed(2)} pieces. Here&rsquo;s
          what happens to four words:
        </p>
        <Strip items={P.hockey} label="hockey" />
        <Strip items={P.playoffs} label="playoffs" />
        <Strip items={P.unbelievable} label="unbelievable" />
        <Strip items={P.photocopier} label="photocopier" />
        <p>
          <em>Hockey</em> is common here, so it&rsquo;s whole. <em>Unbelievable</em> falls into parts that a teacher would like. <em>Photocopier</em> doesn&rsquo;t: <em>pho</em> and <em>to</em> aren&rsquo;t parts of any meaning. The method only counts. It knows nothing about grammar, and good-looking parts are luck that comes from
          frequency.
        </p>

        <CodeBlock setup={CAFE_SETUP} fromScratch={codePieces} />
        <CodeOutput>{outPieces}</CodeOutput>
        <p>
          The result of the training is the list <code>rules</code>, in order. To cut a new word, you apply the same joins in the same order. That&rsquo;s why the order belongs to the tokeniser: with another order you&rsquo;d get other pieces.
        </p>

        <h2>When it helps, and what it costs</h2>
        <ul>
          <li><strong>Large language models use it</strong>, or something close to it, because they must be able to read and write anything: code, names, other languages.</li>
          <li><strong>For a small job with counts</strong>, whole words are easier to read and usually do just as well. You can look at a column called <em>refund</em>. You can&rsquo;t do much with a column called <em>pho</em>.</li>
          <li><strong>It isn&rsquo;t fair to every language.</strong> The joins are learned from the training text. A language that was rare there gets cut into many tiny pieces. The same sentence then costs more pieces, and with models that charge for each piece, more money.</li>
          <li><strong>It hides the letters.</strong> A model that gets <em>slow</em> as piece number 812 never sees that it has four letters. That&rsquo;s one reason why language models are strangely bad at counting letters.</li>
        </ul>

        <Callout color={BLUE} title="The one thing to take away">
          <p style={{ marginBottom: 0 }}>
            Words are too many, letters say too little. Byte-pair encoding lets frequency decide where to stop in between. Nothing is ever unknown, and what was learned about <em>slow</em> and <em>-est</em> helps with <em>slowest</em>. Now do it once <Link href={`${R}/pieces-by-hand`} style={link}>by hand</Link>, and it&rsquo;s yours.
          </p>
        </Callout>
      </div>

      <PrevNext prev={{ href: "/learn/text-as-numbers/spellings", label: "How far apart are two spellings?" }} next={{ href: "/learn/text-as-numbers/pieces-by-hand", label: "Merging pieces by hand" }} />
    </article>
  );
}
