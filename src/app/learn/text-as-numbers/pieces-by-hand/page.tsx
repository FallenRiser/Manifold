import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { FastRoute } from "@/components/FastRoute";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { Counts, Strip } from "@/components/textDraw";
import { PIECE_PROBLEMS } from "@/content/language/pieces";

export const metadata = {
  title: "Merging pieces by hand — Manifold",
  description:
    "Byte-pair encoding with pencil and paper: count the neighbours, join the winner, count again. How a join changes the length of the text and the size of the list, why the order of the joins matters, and what happens when a letter stands next to itself. Four worked examples and fourteen problems.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/text-as-numbers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const c = (s: string) => <code>{s}</code>;

export default function PiecesByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Language & sequences", "Practice"]}
        title={<>Merging pieces by hand</>}
        intro={<>Three words: <em>tea</em>, <em>team</em>, <em>meat</em>. Do two joins on paper, and you&rsquo;ve done what the tokeniser of a big language model does, only smaller.</>}
      />

      <div className="lesson">
        <h2>One round, step by step</h2>
        <p>Say your text has <em>tea</em> 6 times, <em>team</em> 3 times and <em>meat</em> 2 times. Write every word as single letters, with {c("_")} for its end:</p>
        <Counts cols={["times", "pieces"]} rows={[{ name: "t e a _", cells: [6, 4] }, { name: "t e a m _", cells: [3, 5] }, { name: "m e a t _", cells: [2, 5] }]} caption="The three words in letters" />
        <p><strong>1. Count the neighbours.</strong> For each pair, add up the counts of all words that contain it. The pair {c("e a")} is in all three words:</p>
        <MathBlock>{r`\texttt{e a}: 6 + 3 + 2 = 11, \qquad \texttt{t e}: 6 + 3 = 9, \qquad \texttt{a \_}: 6, \qquad \texttt{a m}: 3, \ \dots`}</MathBlock>
        <p><strong>2. Take the most frequent pair.</strong> That&rsquo;s {c("e a")} with 11. If two are equally frequent, you need a rule, and on this page it&rsquo;s the alphabet: the pair whose first piece comes first.</p>
        <p><strong>3. Join it everywhere.</strong> The words are now {c("t ea _")}, {c("t ea m _")} and {c("m ea t _")}.</p>
        <p><strong>4. Count again.</strong> The old counts are out of date, because {c("t")} now stands next to {c("ea")}. That pair has 9, so it&rsquo;s next, and it gives {c("tea")}.</p>

        <h2>What a join does to the numbers</h2>
        <p>
          Every join makes your <strong>list of pieces</strong> one longer. And it makes the <strong>text</strong> shorter, by one piece at each place where the pair stood. For the first join that&rsquo;s 11 places. Before it, the text was <M>{r`6\cdot 4 + 3\cdot 5 + 2\cdot 5 = 49`}</M> pieces long. After it, 38.
        </p>
        <p>
          There&rsquo;s one exception. If a piece stands next to <em>itself</em>, as in {c("z z z")}, the pairs overlap. You count two pairs, but the middle letter can only be glued once.
        </p>

        <h2>Cutting a new word</h2>
        <p>
          When training is over, you never count again. You take the joins in the order in which they were learned, and apply each one wherever it fits. With the two joins from above, <em>steam</em> becomes:
        </p>
        <Strip items={["s", "tea", "m", "_"]} on={(w) => w === "tea"} label="steam in pieces" />

        <FastRoute
          accent={BLUE}
          moves={[
            [<>&ldquo;Which pair is joined next?&rdquo;</>, <>List the words with their counts. For each pair, add the counts of the words that contain it. The biggest sum wins.</>],
            [<>&ldquo;How long is the text after some joins?&rdquo;</>, <>Don&rsquo;t cut everything again. Take the length at the start and subtract the count of each joined pair.</>],
            [<>&ldquo;How many pieces are in the list?&rdquo;</>, <>Starting signs plus joins. Old pieces never leave the list.</>],
            [<>&ldquo;How is this new word cut?&rdquo;</>, <>Apply the joins in their order, and don&rsquo;t count anything.</>],
          ]}
          careful={[<>A word that came up 5 times counts 5 times.</>, <>After each join, count again. Neighbours have changed.</>, <>The end mark is a piece too, and it takes part in joins.</>]}
        />

        <h2>Four worked examples</h2>

        <Worked
          n={1} accent={BLUE} verify="49, 23"
          title="Three joins, and the length of the text"
          technique="subtract the counts instead of cutting again"
          given={<>Take the text from the top of the page: <em>tea</em> 6 times, <em>team</em> 3 times, <em>meat</em> 2 times. How many pieces is it long at the start, and how many after three joins?</>}
          read={<>You have to find out which three pairs get joined, and what that does to the length.</>}
          plan={<>Count neighbours, join, count again, three times. You could cut every word at the end and count the pieces. It&rsquo;s shorter to subtract, because each join saves as many pieces as its pair was found.</>}
          steps={[
            { do: <>Write down the length at the start: how often each word comes up, times its letters with the end mark.</>, math: r`6\cdot 4 + 3\cdot 5 + 2\cdot 5 = 24 + 15 + 10 = 49` },
            { do: <>In the first round, e and a stand side by side in all three words, 11 times. Join them.</>, math: r`49 - 11 = 38 \qquad \texttt{t ea \_}\ (6), \quad \texttt{t ea m \_}\ (3), \quad \texttt{m ea t \_}\ (2)` },
            { do: <>Count again. Now t stands before ea in <em>tea</em> and <em>team</em>.</>, math: r`\texttt{t ea}: 6 + 3 = 9, \qquad \texttt{ea \_}: 6, \qquad \texttt{ea m}: 3`, why: <>The pair m-ea has only 2, because it&rsquo;s in <em>meat</em> alone.</> },
            { do: <>Join t and ea.</>, math: r`38 - 9 = 29 \qquad \texttt{tea \_}\ (6), \quad \texttt{tea m \_}\ (3), \quad \texttt{m ea t \_}\ (2)` },
            { do: <>Count once more. The pair tea and end mark has 6, more than all the others. Join it.</>, math: r`29 - 6 = 23` },
          ]}
          answer={<>49 pieces at the start, 23 after three joins.</>}
          check={<>Count the end result by hand. <em>Tea</em> is one piece, <em>team</em> is {c("tea m _")} with three, <em>meat</em> is {c("m ea t _")} with four. That gives <M>{r`6\cdot 1 + 3\cdot 3 + 2\cdot 4 = 23`}</M>.</>}
          trap={<>Don&rsquo;t take the second-best pair of the <em>first</em> count for the second join. Here it would even have worked, by luck. After a join, some pairs are gone and new ones exist.</>}
        />

        <Worked
          n={2} accent={BLUE} verify="4, 5"
          title="Two words nobody has seen"
          technique="apply the joins in order, count nothing"
          given={<>The tokeniser from example 1 has learned three joins: {c("e")} + {c("a")}, then {c("t")} + {c("ea")}, then {c("tea")} + {c("_")}. Into how many pieces does it cut <em>steam</em>? And <em>teapot</em>? Count the end mark if it stands alone.</>}
          read={<>Training is over. You only use what was learned.</>}
          plan={<>Write the word in letters and go through the joins once, from the first to the last. Never look at how often something comes up in the new word.</>}
          parts={[
            { title: <>Steam</>, steps: [
              { do: <>Write out the letters and the end mark, then join e and a.</>, math: r`\texttt{s t e a m \_} \ \to\ \texttt{s t ea m \_}` },
              { do: <>Now t stands before ea, so the second join fits.</>, math: r`\texttt{s t ea m \_} \ \to\ \texttt{s tea m \_}` },
              { do: <>The third join wants the end mark right after tea. But there&rsquo;s an m in between, so nothing happens.</>, math: r`\texttt{s tea m \_} \ \to\ 4 \text{ pieces}` },
            ], so: <>4 pieces</> },
            { title: <>Teapot</>, steps: [
              { do: <>The first two joins fit again. The t at the end has no ea after it, so it stays alone.</>, math: r`\texttt{t e a p o t \_} \ \to\ \texttt{t ea p o t \_} \ \to\ \texttt{tea p o t \_}` },
              { do: <>The third join doesn&rsquo;t fit, because a p follows and not the end mark.</>, math: r`\texttt{tea p o t \_} \ \to\ 5 \text{ pieces}` },
            ], so: <>5 pieces</> },
          ]}
          answer={<>4 pieces and 5 pieces.</>}
          check={<>Two joins fitted in each word, and each one saves a piece. <em>Steam</em> starts with 6 pieces and <em>teapot</em> with 7, so 4 and 5 are left.</>}
          trap={<>Don&rsquo;t cut a word the way you&rsquo;d split it as a person, into <em>tea</em> and <em>pot</em>. The tokeniser has never joined p, o and t, so for it they&rsquo;re three pieces.</>}
        />

        <Worked
          n={3} accent={BLUE} verify="12240000, 6.12"
          title="What a month of messages costs"
          technique="turn words into pieces before you multiply"
          given={<>A help desk sends 200,000 messages a month to a language model. A message has 45 words on average, and the tokeniser needs 1.36 pieces for a word. The model costs 0.50 for a million pieces. How many pieces is that, and what does the month cost?</>}
          read={<>A plain use of the number you&rsquo;ll be asked for in every real project: how many pieces is our text?</>}
          plan={<>Go from messages to words, from words to pieces, and from pieces to money. The step that people forget is the second one.</>}
          steps={[
            { do: <>Multiply the messages by the words in each of them.</>, math: r`200\,000 \cdot 45 = 9\,000\,000 \text{ words}` },
            { do: <>Each word needs 1.36 pieces.</>, math: r`9\,000\,000 \cdot 1.36 = 12\,240\,000 \text{ pieces}` },
            { do: <>The price is for a million, so see how many millions that is, and multiply by the price.</>, math: r`12.24 \cdot 0.50 = 6.12` },
          ]}
          answer={<>12,240,000 pieces, and 6.12 for the month.</>}
          check={<>Estimate it: 200,000 times 50 words is 10 million, and at half a unit for a million that&rsquo;s about 5. The pieces add roughly a third. So a bit over 6 is right.</>}
          trap={<>With the number of words alone you&rsquo;d get 4.50, a quarter too little. In a language that needs 3 pieces for a word, you&rsquo;d be wrong by a factor of 3.</>}
        />

        <Worked
          n={4} accent={BLUE} verify="35, 45"
          title="When a letter stands next to itself"
          technique="pairs can overlap, joins can't"
          given={<>In a stack of reviews, <em>mmmm</em> comes up 10 times and <em>hmm</em> 5 times. How often do you count the pair {c("m m")}? You join it. How many pieces is the text long afterwards?</>}
          read={<>It looks like example 1. But both halves of the pair are the same letter.</>}
          plan={<>The obvious way is to subtract the count from the length. That&rsquo;s only right if every counted pair can really be joined. Here you have to look at one word of each kind.</>}
          parts={[
            { title: <>Counting the pair</>, steps: [
              { do: <>In <em>mmmm</em>, the first, second and third m each have an m after them. That&rsquo;s 3 pairs in each word.</>, math: r`10 \cdot 3 = 30` },
              { do: <>In <em>hmm</em> there&rsquo;s one. Add both.</>, math: r`30 + 5 \cdot 1 = 35` },
            ], so: <>35 times</> },
            { title: <>Joining it</>, steps: [
              { do: <>Join from the left. In <em>mmmm</em>, letters 1 and 2 go together, then 3 and 4. The pair in the middle is gone, because its letters are used up.</>, math: r`\texttt{m m m m \_} \ \to\ \texttt{mm mm \_} \quad (3 \text{ pieces})` },
              { do: <>In <em>hmm</em> the one pair gets joined.</>, math: r`\texttt{h m m \_} \ \to\ \texttt{h mm \_} \quad (3 \text{ pieces})` },
              { do: <>Add up all the words.</>, math: r`10 \cdot 3 + 5 \cdot 3 = 45` },
            ], so: <>45 pieces</> },
          ]}
          answer={<>35 pairs, and 45 pieces after the join.</>}
          check={<>Before the join the text was <M>{r`10\cdot 5 + 5\cdot 4 = 70`}</M> pieces long. It lost 25: two in each <em>mmmm</em> and one in each <em>hmm</em>. That&rsquo;s fewer than the 35 pairs.</>}
          trap={<>If you subtract 35 from 70, you also get 35, a number that looks right. The shortcut is only allowed if the two pieces of the pair are different.</>}
        />

        <Callout color={BLUE} title="Why this is worth your time">
          <p style={{ marginBottom: 0 }}>
            &ldquo;Implement byte-pair encoding&rdquo; is a popular interview question, because it needs nothing but counting, and yet many people stumble over two points: counting again after each join, and keeping the order. You&rsquo;ve now done both by hand. The code is on the{" "}
            <Link href={`${R}/pieces-of-words`} style={link}>last page</Link>.
          </p>
        </Callout>

        <Practice problems={PIECE_PROBLEMS} accent={BLUE} />
      </div>

      <PrevNext prev={{ href: "/learn/text-as-numbers/pieces-of-words", label: "Pieces of words" }} next={{ href: "/learn/text-as-numbers/bag-of-words", label: "Bag of words" }} />
    </article>
  );
}
