import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { M, MathBlock } from "@/components/Math";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import S from "@/data/more/spelling.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { SpellTableLab } from "@/components/labs/SpellTableLab";
import { SpellFixLab } from "@/components/labs/SpellFixLab";

export const metadata = {
  title: "How far apart are two spellings? — Manifold",
  description:
    "Edit distance: the smallest number of letters to put in, take out or replace. The table that finds it, filled in by hand, and a spelling corrector made of two ideas, measured on 3,000 typing errors.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/text-as-numbers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
type Row = { letters: [number, number]; typos: number; candidates: number; "most frequent": number; "first in the alphabet": number };
const D = S as unknown as { vocabulary: number; typos: number; "looks like a word": number; rows: Row[]; all: [number, number] };
const codeDistance = `def distance(a, b):
    above = list(range(len(b) + 1))    # from nothing to each start of b
    for i, letter in enumerate(a, 1):
        row = [i]
        for j, other in enumerate(b, 1):
            take_out = above[j] + 1
            put_in = row[-1] + 1
            replace = above[j - 1] + (letter != other)
            row.append(min(take_out, put_in, replace))
        print(letter, row)
        above = row
    return above[-1]

print("distance:", distance("cot", "coat"))`;
const outDistance = `c [1, 0, 1, 2, 3]
o [2, 1, 0, 1, 2]
t [3, 2, 1, 1, 1]
distance: 1`;

export default function SpellingsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Language & sequences", "Core idea"]}
        title={<>How far apart are two spellings?</>}
        intro={<>You type &ldquo;goverment&rdquo;. The computer has never seen that word, and still it knows what you meant. How?</>}
      />

      <div className="lesson">
        <h2>Count the changes</h2>
        <p>
          Two spellings are near each other if it takes little to turn one into the other. There are three kinds of change, and each one costs 1: <strong>put in</strong> a letter, <strong>take out</strong> a letter, or <strong>replace</strong> one. The distance is the <em>smallest</em> number of changes that does it.
        </p>
        <p>
          From <em>goverment</em> to <em>government</em>, it&rsquo;s 1: put in an n. From <em>cat</em> to <em>dog</em>, it&rsquo;s 3, one for every letter.
        </p>
        <PredictPrompt
          accent={BLUE}
          prompt={<>How many changes take you from <em>kitten</em> to <em>sitting</em>?</>}
          options={["2", "3", "4"]}
          nudge="Locked in. The lab starts with exactly these two words."
        />

        <h2>Why you need a table</h2>
        <p>
          With short words you see the answer. With long ones, there are thousands of ways to get from one to the other, and you&rsquo;d have to try them all. Or you ask a smaller question first: how far is it from the <strong>beginning</strong> of one word to the <strong>beginning</strong> of the other?
        </p>
        <p>
          Say you want to know the cost for &ldquo;kit&rdquo; and &ldquo;sit&rdquo;. The last thing you do is one of three. So if you know the three smaller answers, you only have to compare:
        </p>
        <MathBlock>{r`D(i, j) = \min \begin{cases} D(i-1, j) + 1 & \text{take out a letter} \\ D(i, j-1) + 1 & \text{put in a letter} \\ D(i-1, j-1) + [a_i \neq b_j] & \text{replace, or keep for free} \end{cases}`}</MathBlock>
        <p>
          The bracket is 1 if the two letters differ and 0 if they&rsquo;re the same. In the table, the three smaller answers stand right next to the cell: above, to the left, and in the corner between them. So you fill it row by row, and each cell takes one glance.
        </p>
        <LabFrame
          accent={BLUE}
          tryThis={<>Tap a few cells and check the three numbers they come from. Then type two words of your own. What&rsquo;s the distance between your first name and a friend&rsquo;s?</>}
          insight={<>Three changes: k becomes s, e becomes i, and a g at the end. The coloured path is the cheapest way from the top left to the bottom right. A step to the corner is free if the letters are the same. The table has 42 cells, and that&rsquo;s all the work there is.</>}
        >
          <SpellTableLab />
        </LabFrame>

        <h2>One by hand</h2>
        <p>From <em>cot</em> to <em>coat</em>. The first row and the first column are easy: from nothing to four letters takes four steps. Then go cell by cell:</p>
        <Facts
          head={["", "–", "c", "o", "a", "t"]}
          nums={[1, 2, 3, 4, 5]}
          rows={[["–", 0, 1, 2, 3, 4], ["c", 1, 0, 1, 2, 3], ["o", 2, 1, 0, 1, 2], ["t", 3, 2, 1, 1, <strong key="t">1</strong>]]}
        />
        <p>
          The last cell: from above 2 + 1, from the left 1 + 1, from the corner 1 + 0, because both letters are t. The smallest is 1. And one change it is: put in an a.
        </p>
        <CodeBlock setup={""} fromScratch={codeDistance} />
        <CodeOutput>{outDistance}</CodeOutput>

        <h2>A spelling corrector in two sentences</h2>
        <ol>
          <li>Among all words you know, take the ones that are <strong>nearest</strong>.</li>
          <li>If several are equally near, take the one that people write <strong>most often</strong>.</li>
        </ol>
        <LabFrame
          accent={BLUE}
          tryThis={<>Go through the six words. For which one does frequency decide? And which one shouldn&rsquo;t be corrected at all?</>}
          insight={<>For &ldquo;frm&rdquo;, <em>from</em> and <em>form</em> are equally near, and frequency takes <em>from</em>. With &ldquo;thier&rdquo; it goes wrong: <em>the</em> is as near as <em>their</em> and far more frequent. And &ldquo;massage&rdquo; is a perfectly good word. It only isn&rsquo;t in this short list, so it becomes &ldquo;message&rdquo;.</>}
        >
          <SpellFixLab />
        </LabFrame>
        <p>
          How good is that? I took {big(D.typos)} words from the forum posts and spoilt each of them in one place. The corrector knew {big(D.vocabulary)} words.
        </p>
        <Facts
          head={["Length of the word", "Words equally near", "Right, by frequency", "Right, first in the alphabet"]}
          nums={[1, 2, 3]}
          rows={D.rows.map((q) => [q.letters[1] > 20 ? `${q.letters[0]} letters or more` : `${q.letters[0]} or ${q.letters[1]} letters`, q.candidates.toFixed(1), share(q["most frequent"]), share(q["first in the alphabet"])])}
        />
        <p>
          Long words are easy, there&rsquo;s nearly always just one word in reach. Short words are crowded together: one letter away from <em>form</em> there&rsquo;s <em>for</em>, <em>forum</em>, <em>farm</em> and <em>firm</em>. There, frequency does the work.
        </p>

        <h2>What it can&rsquo;t do</h2>
        <ul>
          <li><strong>Errors that are words.</strong> {share(D["looks like a word"])} of the spoilt words happened to be other real words. No corrector that looks at single words will notice. You need the sentence around them.</li>
          <li><strong>Rare words that are right.</strong> In the posts, it would have turned <em>treason</em> into <em>reason</em>, <em>relieve</em> into <em>believe</em> and <em>omission</em> into <em>mission</em>. So suggest, and don&rsquo;t replace.</li>
          <li><strong>Letters side by side.</strong> &ldquo;thier&rdquo; is one slip of the fingers, but it counts as two changes. Many programs add a fourth kind of change for that: swap two neighbours.</li>
        </ul>

        <Callout color={BLUE} title={<>The same table, in other places</>}>
          Compare two DNA strands and it&rsquo;s called alignment. Compare two versions of a file, line by line, and it&rsquo;s the &ldquo;what changed&rdquo; view of every programmer. Compare what was said with what a computer heard, word by word, and you get the <em>word error rate</em> of speech recognition.
        </Callout>

        <Quiz
          accent={BLUE}
          questions={[
            { q: "What’s the distance from “book” to “back”?", options: ["1", "2", "4"], answer: 1, explain: "b stays, o becomes a, o becomes c, k stays. Two replacements." },
            { q: "In the table, the cell above holds 3, the one on the left 2 and the corner 2. The two letters are the same. What goes into the cell?", options: ["2", "3", "4"], answer: 0, explain: "From above 3 + 1 = 4, from the left 2 + 1 = 3, from the corner 2 + 0 = 2, because equal letters cost nothing. The smallest is 2." },
            { q: "Why is a typing error in a short word harder to put right?", options: ["Short words have more letters in common", "Many real words are one change away from it", "The table is smaller"], answer: 1, explain: "With 4 or 5 letters, about 8 known words were equally near. With 8 letters or more, it was just over 1." },
          ]}
        />
        <Backlinks label="Goes on in" items={[{ label: "Pieces of words", href: `${R}/pieces-of-words` }, { label: "The best path through the labels", href: "/learn/recurrent-networks/best-path" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/text-as-numbers/same-word", label: "When are two words the same?" }} next={{ href: "/learn/text-as-numbers/pieces-of-words", label: "Pieces of words" }} />
    </article>
  );
}
