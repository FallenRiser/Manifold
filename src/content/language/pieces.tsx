import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import { Strip } from "@/components/textDraw";
import type { Problem } from "@/components/Practice";

// Practice set for text-as-numbers/pieces-by-hand. Recomputed in scripts/alg_cases/bpe.py.
const r = String.raw;
const c = (s: string) => <code>{s}</code>;

export const PIECE_PROBLEMS: Problem[] = [
  {
    id: "bpe-a1", band: 1,
    statement: <>A list of words with their counts: <em>hot</em> 5 times, <em>hotel</em> 2 times, <em>shot</em> 3 times. Every word starts as single letters with {c("_")} at the end. How often do {c("h")} and {c("o")} stand side by side? How often {c("o")} and {c("t")}? And {c("t")} and {c("_")}?</>,
    answer: r`10,\ \ 10,\ \ 8`, verify: "10, 10, 8",
    solution: (
      <Solve
        idea={<>The method joins the two pieces that stand side by side <strong>most often</strong>. So the first job is always counting neighbours. A word that came up 5 times in the text counts 5 times, because its letters stood side by side 5 times.</>}
        steps={[
          { do: <>Write each word in letters and add the end mark. It&rsquo;s a piece like any other.</>, math: r`\texttt{h o t \_}\ (5), \qquad \texttt{h o t e l \_}\ (2), \qquad \texttt{s h o t \_}\ (3)` },
          { do: <>All three words contain h followed by o, so add up all three counts.</>, math: r`5 + 2 + 3 = 10` },
          { do: <>All three also contain o followed by t, so this pair gets the same number.</>, math: r`5 + 2 + 3 = 10` },
          { do: <>Now look for a t right before the end mark. In <em>hotel</em>, an e follows the t, so only the other two words count.</>, math: r`5 + 3 = 8` },
        ]}
        check={<>Read <em>hotel</em> on its own: h-o, o-t, t-e, e-l, l-end. The pair t-end isn&rsquo;t among them. So the third number must be smaller than the second by exactly the 2 hotels, and it is.</>}
      />
    ),
  },
  {
    id: "bpe-a2", band: 1,
    statement: <>You start with 27 signs, the 26 letters and the end mark, and make 500 joins. How many different pieces does your list hold now? And how many pieces is the word <em>service</em> before the first join?</>,
    answer: r`527,\ \ 8`, verify: "527, 8",
    solution: (
      <Solve
        idea={<>Every join <strong>adds one new piece</strong> to the list. The old pieces stay in it, because other words may still need them. So the size of the list is the number of starting signs plus the number of joins. That&rsquo;s why you can choose the size freely: you simply stop when it&rsquo;s big enough.</>}
        steps={[
          { do: <>Add one piece for each of the 500 joins to the 27 signs you started with.</>, math: r`27 + 500 = 527` },
          { do: <>Before the first join a word is its letters and the end mark. <em>Service</em> has 7 letters.</>, math: r`7 + 1 = 8` },
        ]}
        check={<>Take a tiny case. Two signs, a and b, and one join of a and b. The list is now a, b, ab: three pieces, which is 2 + 1. If you forgot that a and b stay in the list, you&rsquo;d say 1, and then you couldn&rsquo;t write the word <em>ba</em> any more.</>}
      />
    ),
  },
  {
    id: "bpe-a3", band: 1,
    statement: <>A finished tokeniser has three joins, in this order: {c("s")} + {c("t")}, then {c("st")} + {c("_")}, then {c("e")} + {c("st_")}. How many pieces does it cut <em>latest</em> into, counting the end mark if it&rsquo;s still on its own? And <em>stone</em>?</>,
    answer: r`4,\ \ 5`, verify: "4, 5",
    solution: (
      <Solve
        idea={<>To cut a new word, you don&rsquo;t count anything any more. You take the joins that were learned and apply them <strong>in the same order</strong>, each one wherever it fits. If a join doesn&rsquo;t fit, you go on to the next.</>}
        steps={[
          { do: <><em>Latest</em> starts as six letters and the end mark.</>, math: r`\texttt{l a t e s t \_}` },
          { do: <>The first join makes st from s and t. The t near the front has no s before it, so it stays.</>, math: r`\texttt{l a t e st \_}` },
          { do: <>The second join adds the end mark, and the third one the e.</>, math: r`\texttt{l a t e st\_} \ \to\ \texttt{l a t est\_}` },
          { do: <>That&rsquo;s l, a, t and est_, so 4 pieces. In <em>stone</em> only the first join fits, because the end mark there follows an e.</>, math: r`\texttt{st o n e \_} \ \to\ 5` },
        ]}
        check={<>Each join that fits once makes the word one piece shorter. <em>Latest</em> starts with 7 pieces and three joins fit: 7 minus 3 is 4. <em>Stone</em> starts with 6 and one fits: 5.</>}
      />
    ),
  },
  {
    id: "bpe-a4", band: 1, many: true,
    statement: <>A tokeniser was trained on English messages and starts from all the letters a to z. Now the word <em>zorbing</em> turns up for the first time. What&rsquo;s true?</>,
    options: opts(<>It can be cut into pieces that the tokeniser knows.</>, <>It has to go into a column called &ldquo;unknown&rdquo;.</>, <>It may well contain the piece {c("ing_")}, if that was learned from other words.</>, <>The tokeniser has to be trained again first.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>All single letters are in the list of pieces from the beginning, and they never leave it. So in the worst case a word is spelled out letter by letter. That&rsquo;s why nothing is ever unknown, as long as its <strong>signs</strong> are known.</>}
        choices={[
          <>True. If nothing better fits, there are always the letters z, o, r, b, i, n, g, and each of them is a piece in the list.</>,
          <>False. A table of whole words needs such a column, because it has no place for a new word. Pieces were invented to get rid of it.</>,
          <>True. Many English words end in -ing, so the pieces i, n, g and the end mark stood side by side very often and were probably joined.</>,
          <>False. The joins are fixed after training, and a new word is cut with the joins that exist. Training again would even change the pieces of all the other words.</>,
        ]}
        right="A, C"
        check={<>Think of a case where it <em>would</em> fail: a sign that was never in the starting list, such as an emoji. Real systems start from the 256 possible bytes instead of letters, because every sign of every language is made of bytes. Then even that can&rsquo;t happen.</>}
      />
    ),
  },
  {
    id: "bpe-a5", band: 1,
    statement: <>A whole text is 900 pieces long, made of 60 different pieces. The most frequent pair stands side by side 40 times, and the two are different pieces. You join it. How long is the text now, and how many different pieces does the list hold?</>,
    answer: r`860,\ \ 61`, verify: "860, 61",
    solution: (
      <Solve
        idea={<>One join changes two numbers in opposite directions. The <strong>list</strong> grows by one new piece. The <strong>text</strong> gets shorter, because at every place where the pair stood, two pieces turn into one. That&rsquo;s the whole trade: a longer list for a shorter text.</>}
        steps={[
          { do: <>At each of the 40 places two pieces become one, so each place saves one piece.</>, math: r`900 - 40 = 860` },
          { do: <>The list gets the new piece, and the two old ones stay.</>, math: r`60 + 1 = 61` },
        ]}
        check={<>Try it with a text you can see. &ldquo;a b a b c&rdquo; has 5 pieces, and a-b stands there twice. After the join it&rsquo;s &ldquo;ab ab c&rdquo;: 3 pieces, which is 5 minus 2.</>}
      />
    ),
  },
  {
    id: "bpe-b1", band: 2,
    statement: <>Your list: <em>ran</em> 4 times, <em>rain</em> 3 times, <em>train</em> 5 times. Make three joins. If two pairs are equally frequent, take the one that comes first in the alphabet by its first piece. How many pieces is the whole text long before the first join, and how many after the third?</>,
    answer: r`61,\ \ 29`, verify: "61, 29",
    solution: (
      <Solve
        idea={<>One round is always the same: count all neighbours, take the most frequent pair, join it everywhere, and count <strong>again</strong>. You must count again, because the join has changed who stands next to whom.</>}
        steps={[
          { do: <>Write the words out. The lengths with the end mark are 4, 5 and 6, so the text has this many pieces.</>, math: r`4\cdot 4 + 3\cdot 5 + 5\cdot 6 = 16 + 15 + 30 = 61` },
          { do: <>Count the neighbours. r-a is in all three words, and so is n-end.</>, math: r`\texttt{r a}: 12, \quad \texttt{n \_}: 12, \quad \texttt{a i}: 8, \quad \texttt{i n}: 8, \quad \texttt{t r}: 5, \quad \texttt{a n}: 4` },
          { do: <>Two pairs share first place with 12. By the alphabet, n comes before r, so join n and the end mark. That saves 12 pieces.</>, math: r`\texttt{r a n\_}, \quad \texttt{r a i n\_}, \quad \texttt{t r a i n\_} \qquad 61 - 12 = 49` },
          { do: <>Count again. r-a still has 12 and is alone in front, so join it.</>, math: r`\texttt{ra n\_}, \quad \texttt{ra i n\_}, \quad \texttt{t ra i n\_} \qquad 49 - 12 = 37` },
          { do: <>Count once more. ra-i and i-n_ both have 8, the rest is smaller. By the alphabet, i comes before ra.</>, math: r`\texttt{ra n\_}, \quad \texttt{ra in\_}, \quad \texttt{t ra in\_} \qquad 37 - 8 = 29` },
        ]}
        check={<>Count the end result directly: <em>ran</em> has 2 pieces, <em>rain</em> 2 and <em>train</em> 3. That&rsquo;s <M>{r`4\cdot 2 + 3\cdot 2 + 5\cdot 3 = 8 + 6 + 15 = 29`}</M>. The same number, on another road.</>}
      />
    ),
  },
  {
    id: "bpe-b2", band: 2,
    statement: <>A tired guest writes <em>zzzz</em>. In {c("z z z z _")}, how many pairs of neighbours are z and z? You join z and z once, from left to right. How many pieces are left?</>,
    answer: r`3,\ \ 3`, verify: "3, 3",
    solution: (
      <Solve
        idea={<>When a piece stands next to <strong>itself</strong>, pairs can overlap. The middle z belongs to two pairs, but it can be glued only once. So here a join saves fewer pieces than the number of pairs you counted.</>}
        steps={[
          { do: <>Count the pairs by their first z: the first, the second and the third z each have another z after them.</>, math: r`(1,2),\ (2,3),\ (3,4) \ \to\ 3` },
          { do: <>Now join from the left. The first two become one piece. They&rsquo;re used up, so go on with the third.</>, math: r`\texttt{zz z z \_} \ \to\ \texttt{zz zz \_}` },
          { do: <>Count what&rsquo;s left: two double pieces and the end mark.</>, math: r`2 + 1 = 3` },
        ]}
        check={<>There were 5 pieces and there are 3 now. So the join saved 2, not 3. The rule &ldquo;the text gets shorter by the number of pairs&rdquo; only holds if the two pieces are different, and that&rsquo;s why problem A5 said so.</>}
      />
    ),
  },
  {
    id: "bpe-b3", band: 2,
    statement: <>Two tokenisers know the same three joins, in a different order. First: {c("e")} + {c("r")}, {c("h")} + {c("e")}, {c("he")} + {c("r")}. Second: {c("h")} + {c("e")}, {c("he")} + {c("r")}, {c("e")} + {c("r")}. Into how many pieces does each of them cut <em>her</em>, the end mark included?</>,
    answer: r`3,\ \ 2`, verify: "3, 2",
    solution: (
      <Solve
        idea={<>Joins are applied in the order in which they were learned. A piece that has been used in one join <strong>isn&rsquo;t free any more</strong> for the next. So the same joins in another order can give other pieces. The order is part of the tokeniser.</>}
        steps={[
          { do: <>First tokeniser: e and r get joined at once.</>, math: r`\texttt{h e r \_} \ \to\ \texttt{h er \_}` },
          { do: <>Now it looks for h next to e. But the e is inside er, so there&rsquo;s nothing to join. The third join needs he, which doesn&rsquo;t exist.</>, math: r`\texttt{h er \_} \ \to\ 3 \text{ pieces}` },
          { do: <>Second tokeniser: h and e first, then he and r.</>, math: r`\texttt{h e r \_} \ \to\ \texttt{he r \_} \ \to\ \texttt{her \_}` },
          { do: <>The last join finds no single e any more. Two pieces are left.</>, math: r`\texttt{her \_} \ \to\ 2 \text{ pieces}` },
        ]}
        check={<>Count how many joins found something. In the first tokeniser one did: 4 minus 1 is 3. In the second one two did: 4 minus 2 is 2. If you save a tokeniser, save the list in order. A shuffled list is a different tokeniser.</>}
      />
    ),
  },
  {
    id: "bpe-b4", band: 2,
    statement: <>A language model can read at most 2,048 pieces at once. English needs 1.3 pieces for a word on average. A language that was rare in the training text needs 3.2. How many whole words fit in, for each of them?</>,
    answer: r`1575,\ \ 640`, verify: "1575, 640",
    solution: (
      <Solve
        idea={<>The limit of a model, and often its price, is counted in <strong>pieces</strong>, not in words. How many words that is depends on how well the pieces fit your language. Divide the number of pieces by the pieces for a word.</>}
        steps={[
          { do: <>For English, divide and drop the part after the point, because a cut-off word isn&rsquo;t a whole word.</>, math: r`\frac{2048}{1.3} \approx 1575.4 \ \to\ 1575` },
          { do: <>For the other language, do the same with 3.2.</>, math: r`\frac{2048}{3.2} = 640` },
        ]}
        check={<>Go backwards. <M>{r`640 \cdot 3.2 = 2048`}</M> exactly, and <M>{r`1575 \cdot 1.3 = 2047.5`}</M>, just under the limit. So the speakers of the rare language get well under half the room for the same money. Nobody decided that. It follows from what the training text was made of.</>}
      />
    ),
  },
  {
    id: "bpe-b5", band: 2, many: true,
    statement: <>You train the same tokeniser again on the same text, this time with 8,000 joins instead of 4,000. What&rsquo;s certain?</>,
    options: opts(<>The first 4,000 joins are the same as before.</>, <>The text needs fewer pieces than before, or at most as many.</>, <>Words that were one whole piece before may now be cut.</>, <>The list of different pieces is longer than before.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>The training is <strong>greedy</strong>: in each round it looks only at the current counts and takes the best pair. It doesn&rsquo;t know when it will be told to stop. So a longer training starts exactly like a shorter one and then goes on.</>}
        choices={[
          <>True. Every round depends only on the text and on the rounds before it. How many are still to come plays no part.</>,
          <>True. A join only ever glues pieces together. It never cuts any, so the text can&rsquo;t get longer.</>,
          <>False. Once a word is one whole piece, there&rsquo;s nothing in it left to join, and no step of the method takes pieces apart.</>,
          <>True. Each of the 4,000 extra joins adds one new piece to the list, and nothing is ever taken out of it.</>,
        ]}
        right="A, B, D"
        check={<>Use the slider of the lab on the last page. Going from 10 to 20 doesn&rsquo;t change joins 1 to 10, the number of pieces for a word only falls, and the list only grows. That&rsquo;s also why you can train once with many joins and cut the list off wherever you like.</>}
      />
    ),
  },
  {
    id: "bpe-c1", band: 3,
    statement: <>A text starts out 1,000 pieces long, with 26 different ones. In five rounds, the pairs you join stood side by side 90, 70, 60, 50 and 30 times, each counted right before its join. In no pair were the two pieces equal. How long is the text at the end, and how many different pieces are in the list?</>,
    answer: r`700,\ \ 31`, verify: "700, 31",
    solution: (
      <Solve
        idea={<>You don&rsquo;t know a single word of this text, and you don&rsquo;t need to. Look at what a join does to the length: each place where the pair stood loses exactly one piece. So the <strong>counts themselves tell you</strong> how much shorter the text gets. Nobody has to cut anything again.</>}
        steps={[
          { do: <>Add up what the five joins saved.</>, math: r`90 + 70 + 60 + 50 + 30 = 300` },
          { do: <>Take that from the length at the start.</>, math: r`1000 - 300 = 700` },
          { do: <>And the list grew by one piece in each round.</>, math: r`26 + 5 = 31` },
        ]}
        check={<>Use it on problem B1, where you did cut every word. The joins there had counts of 12, 12 and 8. That makes 32, and 61 minus 32 is 29, the number you found by counting the pieces.</>}
      />
    ),
  },
  {
    id: "bpe-c2", band: 3,
    statement: <>How many joins does it take at least until the word <em>bridge</em> is one single piece, the end mark included? And how many at least for <em>papa</em>?</>,
    answer: r`6,\ \ 3`, verify: "6, 3",
    solution: (
      <Solve
        idea={<>Turn the question round. Don&rsquo;t try out joins, but ask <strong>how many pieces a join can save</strong>. In a word with all different letters, a pair stands there only once, so a join saves one piece. In a word that repeats itself, one join can do its work at several places at the same time.</>}
        steps={[
          { do: <><em>Bridge</em> has 6 letters, all different, and the end mark. From 7 pieces down to 1, one at a time.</>, math: r`7 - 1 = 6` },
          { do: <>In <em>papa</em>, the pair p-a stands there twice. One join does both.</>, math: r`\texttt{p a p a \_} \ \to\ \texttt{pa pa \_}` },
          { do: <>Then join the two halves, and the end mark last.</>, math: r`\texttt{pa pa \_} \ \to\ \texttt{papa \_} \ \to\ \texttt{papa\_}` },
          { do: <>That&rsquo;s three joins. Fewer isn&rsquo;t possible: from 5 pieces, one join leaves at least 3, and from 3 pieces it takes two more.</>, math: r`1 + 2 = 3` },
        ]}
        check={<>For <em>papa</em>, the quick answer &ldquo;5 pieces, so 4 joins&rdquo; is wrong, and it shows where the shortcut comes from: repetition. It&rsquo;s the same reason why texts that repeat themselves can be packed into small files. BPE was in fact invented for that.</>}
      />
    ),
  },
  {
    id: "bpe-c3", band: 3,
    statement: <>A text contains 75,828 different words, each with at least one letter and the end mark. You allow 4,000 joins. How many of the words can be one whole piece at most? So how many are certainly still cut into parts?</>,
    answer: r`4000,\ \ 71828`, verify: "4000, 71828",
    solution: (
      <Solve
        idea={<>You can&rsquo;t follow 4,000 joins on paper, but you can count results. A whole word such as {c("tea_")} is a piece that some join must have <strong>made</strong>. And one join makes one new piece. So the number of joins is a ceiling for the number of whole words.</>}
        steps={[
          { do: <>Before the first join no word is whole, because even a word of one letter has the end mark next to it.</>, math: r`0 \text{ whole words}` },
          { do: <>Each join creates one new piece, so it can complete one word at most.</>, math: r`\text{whole words} \le 4000` },
          { do: <>All others are still in at least two parts.</>, math: r`75\,828 - 4000 = 71\,828` },
        ]}
        check={<>In the experiment on the last page, 78% of the words in new messages were one whole piece. That sounds like a contradiction, but it isn&rsquo;t. That number counts every <em>the</em> again and again. A few thousand frequent words make up most of any text, and the 71,828 others are rare.</>}
      />
    ),
  },
  {
    id: "bpe-c4", band: 3,
    statement: <>A tokeniser cuts <em>banana</em> like this:<Strip items={["ban", "ana", "_"]} label="banana in pieces" />How many joins must it know at least?</>,
    answer: r`3`, verify: "3",
    solution: (
      <Solve
        idea={<>Work backwards from the result. A piece of three letters takes two joins, so two such pieces seem to need four. But joins can be <strong>shared</strong>: a small piece that sits in both of them has to be made only once.</>}
        steps={[
          { do: <>Look for a part that <em>ban</em> and <em>ana</em> have in common. Both contain an.</>, math: r`\texttt{b a n a n a \_} \ \xrightarrow{\ \texttt{a}+\texttt{n}\ }\ \texttt{b an an a \_}` },
          { do: <>The second join glues the b to the first an.</>, math: r`\texttt{b an an a \_} \ \xrightarrow{\ \texttt{b}+\texttt{an}\ }\ \texttt{ban an a \_}` },
          { do: <>The third join glues the last a to the other an. That&rsquo;s the result we wanted.</>, math: r`\texttt{ban an a \_} \ \xrightarrow{\ \texttt{an}+\texttt{a}\ }\ \texttt{ban ana \_}` },
          { do: <>Two joins can&rsquo;t be enough. The pieces ban and ana each need a join that makes them, and those two can only glue together something that has two letters already.</>, math: r`2 + 1 = 3` },
        ]}
        check={<>Try the order the other way round: if {c("an")} + {c("a")} came before {c("b")} + {c("an")}, the first {c("an")} would stand before {c("an")}, not before a. So it would stay free for the b, and the result would be the same. Sometimes the order doesn&rsquo;t matter. You have to look.</>}
      />
    ),
  },
];
