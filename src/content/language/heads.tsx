import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for attention-and-transformers/heads-by-hand. Recomputed in scripts/alg_cases/heads.py.
const r = String.raw;

export const HEAD_PROBLEMS: Problem[] = [
  {
    id: "hd-a1", band: 1,
    statement: <>Word 2 of a text of 4 words has the scores 1, 1, 9, 9. It mustn&rsquo;t look ahead. What are its four weights?</>,
    answer: r`\tfrac12,\ \tfrac12,\ 0,\ 0`, verify: "1/2, 1/2, 0, 0",
    solution: (
      <Solve
        idea={<>&ldquo;No peeking&rdquo; is done with the <strong>scores</strong>, before softmax: whatever lies in the future gets minus infinity. e to the power of that is 0. Then softmax shares everything among the words that are left.</>}
        steps={[
          { do: <>Word 2 may look at words 1 and 2. Words 3 and 4 are covered.</>, math: r`(1,\ 1,\ -\infty,\ -\infty)` },
          { do: <>e to the scores.</>, math: r`(e,\ e,\ 0,\ 0)` },
          { do: <>Divide by the sum 2e.</>, math: r`\left(\tfrac12,\ \tfrac12,\ 0,\ 0\right)` },
        ]}
        check={<>The weights still add up to 1. If you did softmax first and set the last two to 0 afterwards, almost nothing would be left: with 9 against 1, the first two had only 0.0003 together. So the order matters: cover first, then softmax.</>}
      />
    ),
  },
  {
    id: "hd-a2", band: 1,
    statement: <>A model has vectors of 512 numbers and 8 heads. How many numbers does each head work with? How many weights are in the four tables for queries, keys, values and the output, without biases?</>,
    answer: r`64,\ \ 1\,048\,576`, verify: "64, 1048576",
    solution: (
      <Solve
        idea={<>The heads <strong>share out</strong> the numbers of the vector. They don&rsquo;t each get a full copy. So the tables for all heads together are as large as for a single head.</>}
        steps={[
          { do: <>Share out.</>, math: r`\frac{512}{8} = 64` },
          { do: <>One table takes 512 numbers to 8 times 64, which is 512 again.</>, math: r`512\cdot 512 = 262\,144` },
          { do: <>There are four of them.</>, math: r`4\cdot 262\,144 = 1\,048\,576` },
        ]}
        check={<>The 8 came up only in the first line. With 1 head or with 16, the number of weights is the same. More heads don&rsquo;t make a model larger. They make each look narrower.</>}
      />
    ),
  },
  {
    id: "hd-a3", band: 1, many: true,
    statement: <>What&rsquo;s true about a layer with several heads, compared with one head of the same total size?</>,
    options: opts(<>It has the same number of weights.</>, <>Each head sees only a part of the words.</>, <>Each head has its own weights for who looks at whom.</>, <>The results of the heads are averaged.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>What&rsquo;s cut into parts is the <strong>vector</strong>, not the text. Every head sees all the words, but through its own, smaller pair of glasses.</>}
        choices={[
          <>True. The big tables stay as they are and are only used in slices, one slice for each head.</>,
          <>False. Every head looks at all words (that aren&rsquo;t covered). It works with fewer <em>numbers</em> for each word.</>,
          <>True. That&rsquo;s the point of having several. One head may look for the subject while another one looks at the word before.</>,
          <>False. They&rsquo;re put side by side, and then a table mixes them. An average would blur exactly what the heads had kept apart.</>,
        ]}
        right="A, C"
        check={<>Picture two people who read the same page, one looking for names, the other for dates. Both see the whole page. Afterwards they put their notes next to each other. They don&rsquo;t take the average of a name and a date.</>}
      />
    ),
  },
  {
    id: "hd-a4", band: 1,
    statement: <>A text has 6 words, and each word may look at itself and at everything before it. How many of the 36 pairs are allowed, and how many are covered?</>,
    answer: r`21,\ \ 15`, verify: "21, 15",
    solution: (
      <Solve
        idea={<>Word 1 has one word to look at, namely itself. Word 2 has two, word 3 has three, and so on. Drawn as a table, the allowed pairs make a <strong>staircase</strong>, and you count its cells row by row.</>}
        steps={[
          { do: <>Add up the stairs.</>, math: r`1 + 2 + 3 + 4 + 5 + 6 = \frac{6\cdot 7}{2} = 21` },
          { do: <>The rest is covered.</>, math: r`36 - 21 = 15` },
        ]}
        check={<>The 6 pairs of a word with itself lie on the diagonal. The other 30 are split evenly: 15 before, 15 after. So it must be 6 + 15 = 21. For long texts, it&rsquo;s nearly half of the table.</>}
      />
    ),
  },
  {
    id: "hd-a5", band: 1,
    statement: <>Head 1 gives (1, 2) and head 2 gives (0, &minus;1). They&rsquo;re put side by side and multiplied by a table that adds number 1 to number 3, and number 2 to number 4. What comes out?</>,
    answer: r`(1,\ 1)`, verify: "1, 1",
    solution: (
      <Solve
        idea={<>First lay the results <strong>next to each other</strong>, then mix them with the output table. Only here do the heads get to know of each other.</>}
        steps={[
          { do: <>Side by side.</>, math: r`(1,\ 2,\ 0,\ -1)` },
          { do: <>The first number of the result.</>, math: r`1 + 0 = 1` },
          { do: <>The second.</>, math: r`2 + (-1) = 1` },
        ]}
        check={<>As a table, that&rsquo;s <M>{r`\begin{pmatrix}1&0\\0&1\\1&0\\0&1\end{pmatrix}`}</M>, from 4 numbers to 2. This one happens to add the heads. A trained one could just as well subtract them, or listen to only one.</>}
      />
    ),
  },
  {
    id: "hd-b1", band: 2,
    statement: <>Two words have the vectors <M>{r`x_1 = (1, 0)`}</M> and <M>{r`x_2 = (0, 1)`}</M>. Keys and values are the vectors themselves, and a query is <M>{r`\ln 3`}</M> times the vector. No scaling, nothing covered. What comes out for each word?</>,
    answer: r`\left(\tfrac34, \tfrac14\right),\ \ \left(\tfrac14, \tfrac34\right)`, verify: "3/4, 1/4, 1/4, 3/4",
    solution: (
      <Solve
        idea={<>In self-attention, <strong>every word asks</strong>, and every word answers. So do the same sum once for each word. The scores make a table: row = who asks, column = who answers.</>}
        steps={[
          { do: <>The table of scores.</>, math: r`\begin{pmatrix}\ln 3 & 0\\ 0 & \ln 3\end{pmatrix}` },
          { do: <>Softmax in each <em>row</em>: 3 and 1 out of 4.</>, math: r`\begin{pmatrix}\frac34 & \frac14\\[2pt] \frac14 & \frac34\end{pmatrix}` },
          { do: <>Word 1: three quarters of itself, a quarter of the other.</>, math: r`\tfrac34(1, 0) + \tfrac14(0, 1) = \left(\tfrac34, \tfrac14\right)` },
          { do: <>Word 2 the other way round.</>, math: r`\tfrac14(1, 0) + \tfrac34(0, 1) = \left(\tfrac14, \tfrac34\right)` },
        ]}
        check={<>Before, each word knew only itself. Now each carries a quarter of its neighbour. That&rsquo;s all a layer of attention does: it lets information flow between the words.</>}
      />
    ),
  },
  {
    id: "hd-b2", band: 2,
    statement: <>The same two words as in the last problem, but now no word may look ahead. What comes out for each word?</>,
    answer: r`(1, 0),\ \ \left(\tfrac14, \tfrac34\right)`, verify: "1, 0, 1/4, 3/4",
    solution: (
      <Solve
        idea={<>Cover everything above the diagonal before softmax. The first word then has <strong>only itself</strong> to look at.</>}
        steps={[
          { do: <>The table with its cover.</>, math: r`\begin{pmatrix}\ln 3 & -\infty\\ 0 & \ln 3\end{pmatrix}` },
          { do: <>Softmax in each row. A row with one entry gives it everything.</>, math: r`\begin{pmatrix}1 & 0\\[2pt] \frac14 & \frac34\end{pmatrix}` },
          { do: <>Word 1 stays as it is, word 2 is as before.</>, math: r`(1, 0), \qquad \left(\tfrac14, \tfrac34\right)` },
        ]}
        check={<>The last word of a text is never affected by the cover, because nothing comes after it. And the first word can never learn anything from the others. When a model writes, that&rsquo;s exactly right: at the first word, there are no others yet.</>}
      />
    ),
  },
  {
    id: "hd-b3", band: 2,
    statement: <>Three words have the values 2, 5 and 8, and all scores are equal. What does each word get without a cover? And what do the three words get if they mustn&rsquo;t look ahead?</>,
    answer: r`5;\ \ 2,\ 3.5,\ 5`, verify: "5, 2, 3.5, 5",
    solution: (
      <Solve
        idea={<>Equal scores give equal shares, so everybody gets an <strong>ordinary mean</strong>. The only question is: the mean of what?</>}
        steps={[
          { do: <>Without a cover, all three words see all three values.</>, math: r`\frac{2 + 5 + 8}{3} = 5` },
          { do: <>With a cover, word 1 sees only itself.</>, math: r`2` },
          { do: <>Word 2 sees two values, word 3 all of them.</>, math: r`\frac{2 + 5}{2} = 3.5, \qquad \frac{2 + 5 + 8}{3} = 5` },
        ]}
        check={<>Without a cover, all words get the same, whatever their order: shuffle them, and it&rsquo;s still 5. With a cover, the order has an effect, because it decides who may see whom. So even without any mark for places, a covered model has a faint idea of order.</>}
      />
    ),
  },
  {
    id: "hd-b4", band: 2, many: true,
    statement: <>Queries, keys and values are made from the same word vector with three different tables. What would you lose if there were only <em>one</em> table for all three?</>,
    options: opts(<>A word could no longer ask for something that it isn&rsquo;t itself.</>, <>If word 1 looks hard at word 2, then word 2 would have the same score for word 1.</>, <>The weights would no longer add up to 1.</>, <>The model could no longer deal with texts of different lengths.</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>With one table, the score of two words is the dot product of two vectors of the <strong>same kind</strong>. Such a product is symmetric, and it&rsquo;s largest for things that are alike.</>}
        choices={[
          <>True. A verb needs a noun. With one table, a verb&rsquo;s query would look like a verb and find other verbs. Two tables let it say: &ldquo;I&rsquo;m a verb, and I&rsquo;m looking for a noun.&rdquo;</>,
          <>True. <M>{r`a\cdot b = b\cdot a`}</M>. But looking isn&rsquo;t mutual. The verb needs its subject, and the subject may not care about the verb.</>,
          <>False. That&rsquo;s the business of softmax, whatever goes into it.</>,
          <>False. The tables have the size of the vectors, not of the text. One or three, that doesn&rsquo;t change.</>,
        ]}
        right="A, B"
        check={<>And the third table, for the values? It separates &ldquo;how I&rsquo;m found&rdquo; from &ldquo;what I tell&rdquo;. A book is found by the words on its spine. What you take home is its content.</>}
      />
    ),
  },
  {
    id: "hd-b5", band: 2,
    statement: <>Two looked-up words have the values 3 and 7, and the network has to work out &ldquo;first minus second&rdquo;. With two heads, each finds one of them. What&rsquo;s the difference? With a single head that looks at both with the weight &frac12;, what does it get? And what does it get if the values are 7 and 3 instead?</>,
    answer: r`-4;\ \ 5,\ \ 5`, verify: "-4, 5, 5",
    solution: (
      <Solve
        idea={<>One head gives <strong>one mean</strong>. Whatever it looked at is melted together. Two heads bring two things home separately, and only then can they be compared.</>}
        steps={[
          { do: <>Two heads bring 3 and 7, side by side. The next table can subtract.</>, math: r`3 - 7 = -4` },
          { do: <>One head brings the mean.</>, math: r`\tfrac12\cdot 3 + \tfrac12\cdot 7 = 5` },
          { do: <>With the values exchanged.</>, math: r`\tfrac12\cdot 7 + \tfrac12\cdot 3 = 5` },
        ]}
        check={<>&minus;4 and 4 are opposite answers, and for the single head both cases look the same: 5. It could use unequal weights, such as 0.6 and 0.4, and get 5.4 and 4.6. Then there&rsquo;s a small trace of the order, but it has to be read very precisely. You&rsquo;ll see in the measurements how far that gets.</>}
      />
    ),
  },
  {
    id: "hd-c1", band: 3,
    statement: <>A text has 1,000 words, and queries, keys and values have 64 numbers in total for each word. How many multiplications does it take to work out all scores and then all outputs, without the tables? By what factor does it grow if the text is twice as long?</>,
    answer: r`128\,000\,000,\ \ 4`, verify: "128000000, 4",
    solution: (
      <Solve
        idea={<>Two rounds of the same size: for each <strong>pair</strong> of words, a dot product, and for each pair, a weight times a value. The number of pairs is the square of the number of words.</>}
        steps={[
          { do: <>The pairs.</>, math: r`1000^2 = 1\,000\,000` },
          { do: <>Scores: 64 multiplications for each pair.</>, math: r`64\,000\,000` },
          { do: <>Outputs: each weight times 64 numbers.</>, math: r`64\,000\,000` },
          { do: <>Together, and for twice the length.</>, math: r`2n^2d = 128\,000\,000, \qquad \frac{(2n)^2}{n^2} = 4` },
        ]}
        check={<>With 8 heads, it&rsquo;s 8 times the pairs with an eighth of the numbers each, so the same. If the words may not look ahead, a program could save half, but most of them work out the whole table and cover it.</>}
      />
    ),
  },
  {
    id: "hd-c2", band: 3,
    statement: <>Vectors have 512 numbers, and one head uses 64 of them for its queries and keys. A text has 1,000 words. What&rsquo;s the highest rank that the 1,000 by 1,000 table of scores can have?</>,
    answer: r`64`, verify: "64",
    solution: (
      <Solve
        idea={<>The table of scores is a <strong>product of two narrow tables</strong>: queries (1000 by 64) times keys (64 by 1000). The rank of a product can&rsquo;t be higher than that of either factor.</>}
        steps={[
          { do: <>Write it as a product.</>, math: r`S = Q\,K^{\top}, \qquad (1000\times 64)\cdot(64\times 1000)` },
          { do: <>A table with 64 columns has at most rank 64.</>, math: r`\operatorname{rank}(S) \le \min(1000,\ 64) = 64` },
        ]}
        check={<>So a head can&rsquo;t make up any table of who looks at whom. It has 64 directions for it. That&rsquo;s plenty for &ldquo;verbs look at nouns&rdquo;, and it&rsquo;s the reason why cheaper forms of attention are possible at all: a table of low rank can be worked with without writing it down. (Softmax afterwards does raise the rank again.)</>}
      />
    ),
  },
  {
    id: "hd-c3", band: 3,
    statement: <>All scores are equal, and no word may look ahead. The values are 4, 8 and 0. What does word 3 get? And how much weight does word 1 receive altogether, added up over the three words that ask?</>,
    answer: r`4,\ \ \tfrac{11}6`, verify: "4, 11/6",
    solution: (
      <Solve
        idea={<>Word k shares its attention equally among k words, so each gets <M>{r`\tfrac1k`}</M>. <strong>Rows</strong> add up to 1. <strong>Columns</strong> don&rsquo;t have to.</>}
        steps={[
          { do: <>Word 3 takes the mean of all three.</>, math: r`\frac{4 + 8 + 0}{3} = 4` },
          { do: <>Word 1 is seen by all three words, with these shares.</>, math: r`1,\quad \tfrac12,\quad \tfrac13` },
          { do: <>Add them.</>, math: r`1 + \tfrac12 + \tfrac13 = \tfrac{11}{6}` },
        ]}
        check={<>Word 2 receives <M>{r`\tfrac12 + \tfrac13 = \tfrac56`}</M> and word 3 only <M>{r`\tfrac13`}</M>. Together that&rsquo;s 3, one for each asking word. So early words get a lot of attention in a covered model, only because everybody can see them. Keep that in mind before you call a word &ldquo;important&rdquo;.</>}
      />
    ),
  },
  {
    id: "hd-c4", band: 3, many: true,
    statement: <>A heat map shows that a head puts 90% of its weight on the word &ldquo;dog&rdquo;. What follows for certain?</>,
    options: opts(<>The output of this head is 90% made of the value of &ldquo;dog&rdquo;.</>, <>If you remove &ldquo;dog&rdquo;, the model&rsquo;s answer changes.</>, <>Another training run of the same model would look at &ldquo;dog&rdquo; as well.</>, <>The other words have 10% together.</>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>Keep to what the numbers <strong>are</strong>: shares in one weighted mean, in one head of one layer. Everything beyond that is a guess that has to be tested.</>}
        choices={[
          <>Yes. That&rsquo;s the definition of the weights. (Though the value of &ldquo;dog&rdquo; may be a short vector, and then the 90% carry little.)</>,
          <>No. Another head, another layer or the skip connection may carry the same information. Or the output of this head may not be used at all. To find out, remove it and look.</>,
          <>No. Different starts find different ways. In our test with two layers, networks that got everything right looked at different words.</>,
          <>Yes. The shares of one asking word always add up to 1, so 10% are left for all the others together.</>,
        ]}
        right="A, D"
        check={<>The honest sentence about a heat map is: &ldquo;here&rsquo;s where this head looked.&rdquo; Not: &ldquo;that&rsquo;s why the model said it.&rdquo;</>}
      />
    ),
  },
];
