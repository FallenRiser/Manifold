import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import { RowTable } from "@/components/dbDraw";
import type { Problem } from "@/components/Practice";

// Practice set for text-as-numbers/counting-by-hand. Recomputed in scripts/alg_cases/count.py.
const r = String.raw;
const BLUE = "var(--c-regression)";

export const COUNT_PROBLEMS: Problem[] = [
  {
    id: "cnt-a1", band: 1,
    statement: <>Your columns are <em>cake</em>, <em>coffee</em>, <em>good</em>, <em>not</em>, in this order. What row do you get for &ldquo;good coffee good cake coffee not hot&rdquo;?</>,
    answer: r`1,\ \ 2,\ \ 2,\ \ 1`, verify: "1, 2, 2, 1",
    solution: (
      <Solve
        idea={<>In a <strong>bag of words</strong>, every column belongs to one word, and the row says how often that word comes up in the text. The columns were fixed when the model was trained. A word without a column is simply left out.</>}
        steps={[
          { do: <>Go through the columns, not through the text. How often does <em>cake</em> come up? Once.</>, math: r`\text{cake}: 1` },
          { do: <><em>Coffee</em> is the second word and the fifth one, and <em>good</em> is the first and the third.</>, math: r`\text{coffee}: 2, \qquad \text{good}: 2` },
          { do: <><em>Not</em> comes up once. That&rsquo;s the last column, so the row is finished.</>, math: r`\text{not}: 1 \qquad\to\qquad (1,\ 2,\ 2,\ 1)` },
        ]}
        check={<>The text has 7 words, and the row adds up to 6. The missing one is <em>hot</em>, which has no column. If the row adds up to more than the number of words, you&rsquo;ve counted something twice.</>}
      />
    ),
  },
  {
    id: "cnt-a2", band: 1,
    statement: <>You have 1,024 messages. The word <em>refund</em> comes up in 16 of them, and in one message it stands 3 times. What&rsquo;s its weight there, count times <M>{r`\log_2(N/n)`}</M>? And in how many messages would a word have to be for its rarity to be exactly 1?</>,
    answer: r`18,\ \ 512`, verify: "18, 512",
    solution: (
      <Solve
        idea={<><strong>TF-IDF</strong> multiplies how often a word stands in <em>this</em> text by how rare it is over <em>all</em> texts. The rarity <M>{r`\log_2(N/n)`}</M> says how many times the word cuts the pile in half: from all N texts down to the n that contain it.</>}
        steps={[
          { do: <>First find out how many times 1,024 has to be halved to get to 16.</>, math: r`\frac{1024}{16} = 64 = 2^6 \quad\Rightarrow\quad \log_2 64 = 6` },
          { do: <>Multiply by the count in this message.</>, math: r`3 \cdot 6 = 18` },
          { do: <>A rarity of 1 means one single halving. So the word is in half of all messages.</>, math: r`\frac{1024}{2} = 512` },
        ]}
        check={<>Halve step by step: 1024, 512, 256, 128, 64, 32, 16. That&rsquo;s six steps, so the rarity is 6. And the first step already lands on 512, the answer to the second question.</>}
      />
    ),
  },
  {
    id: "cnt-a3", band: 1,
    statement: <>Two texts have the counts <M>{r`(3, 4)`}</M> and <M>{r`(4, 3)`}</M>. What&rsquo;s their cosine similarity?</>,
    answer: r`\tfrac{24}{25} = 0.96`, verify: "24/25",
    solution: (
      <Solve
        idea={<>The <strong>cosine</strong> of two rows of counts says how similar their <em>directions</em> are. On top stands the dot product: multiply the counts of the same word and add up. Below stand the two lengths, so that a long text has no advantage.</>}
        steps={[
          { do: <>Multiply column by column and add up. That&rsquo;s the dot product.</>, math: r`3\cdot 4 + 4\cdot 3 = 12 + 12 = 24` },
          { do: <>Work out both lengths with Pythagoras.</>, math: r`\sqrt{3^2 + 4^2} = \sqrt{25} = 5, \qquad \sqrt{4^2 + 3^2} = 5` },
          { do: <>Divide the dot product by both lengths.</>, math: r`\frac{24}{5\cdot 5} = \frac{24}{25} = 0.96` },
        ]}
        check={<>Both texts use the two words nearly equally often, so the arrows lie on either side of the diagonal and close together. The cosine has to be near 1. If you got more than 1, you&rsquo;ve forgotten a length: a cosine can never be larger than 1.</>}
      />
    ),
  },
  {
    id: "cnt-a4", band: 1, many: true,
    statement: <>A vocabulary has 8,000 words. What&rsquo;s true for the bag-of-words row of a text with 30 words?</>,
    options: opts(<>The row has 8,000 places.</>, <>At most 30 places aren&rsquo;t 0.</>, <>The numbers in the row always add up to 30.</>, <>You could rebuild the text from its row.</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>The length of the row is decided by the <strong>vocabulary</strong>, the numbers in it by the <strong>text</strong>. And counting forgets two things: the order of the words, and every word that has no column.</>}
        choices={[
          <>True. Every text gets a row with one place for each word of the vocabulary. Otherwise the columns of two texts wouldn&rsquo;t match.</>,
          <>True. A text of 30 words has at most 30 different ones, and it has fewer if a word repeats itself. All other places stay 0.</>,
          <>False. That would only hold if all 30 words were in the vocabulary. Words without a column are dropped, and then the sum is smaller.</>,
          <>False. The order is gone. &ldquo;Good, not bad&rdquo; and &ldquo;bad, not good&rdquo; give the same row, so nobody can tell which one it was.</>,
        ]}
        right="A, B"
        check={<>Take a tiny case: the vocabulary <em>tea, hot, cold</em> and the text &ldquo;hot hot chocolate&rdquo;. The row is 0, 2, 0. It has three places, one of them filled, and the sum is 2 although the text has three words.</>}
      />
    ),
  },
  {
    id: "cnt-a5", band: 1,
    statement: <>A text has 20 words. How many pairs of neighbouring words does it contain, and how many triples? And with a vocabulary of 1,000 words, how many different pairs are possible at all?</>,
    answer: r`19,\ \ 18,\ \ 1\,000\,000`, verify: "19, 18, 1000000",
    solution: (
      <Solve
        idea={<>An <strong>n-gram</strong> is a run of n words. Think of a window that slides over the text one word at a time. The number of places where it can stand is the number of runs in the text. The number of <em>possible</em> runs is something else: for each place in the run you may choose any word.</>}
        steps={[
          { do: <>A window of two starts at word 1, 2, and so on, up to word 19. At word 20 there&rsquo;s no neighbour left.</>, math: r`20 - 1 = 19` },
          { do: <>A window of three has to stop one word earlier.</>, math: r`20 - 2 = 18` },
          { do: <>For a possible pair, choose the first word freely, and then the second one freely too.</>, math: r`1000 \cdot 1000 = 1\,000\,000` },
        ]}
        check={<>Try it with three words, &ldquo;hot tea please&rdquo;. The pairs are <em>hot tea</em> and <em>tea please</em>, so 2, and there&rsquo;s one triple. The rule n words, n minus 1 pairs, n minus 2 triples fits. And 19 against a million shows why nearly all columns for pairs stay empty.</>}
      />
    ),
  },
  {
    id: "cnt-b1", band: 2,
    statement: (
      <>
        Four texts:
        <RowTable cols="number text" rows="1 tea_cake | 2 tea_soup_soup | 3 tea_bread | 4 tea_cake_bread" accent={BLUE} />
        Use count times <M>{r`\log_2(N/n)`}</M>. What&rsquo;s the weight of <em>tea</em> in text 1, the weight of <em>soup</em> in text 2, and the cosine between texts 1 and 4?
      </>
    ),
    answer: r`0,\ \ 4,\ \ \tfrac{1}{\sqrt2} \approx 0.707`, verify: "0, 4, 1/sqrt(2)",
    solution: (
      <Solve
        idea={<>Do it in the order in which a program would: first the rarity of each word over all texts, then the weights in each text, and only then the angles. For the rarity it counts <strong>in how many texts</strong> a word stands, not how often in total. The two soups in text 2 are one text.</>}
        steps={[
          { do: <>Count the texts for each word, and take the logarithm of 4 divided by that.</>, math: r`\text{tea}: \log_2\tfrac44 = 0, \quad \text{cake}: \log_2\tfrac42 = 1, \quad \text{bread}: \log_2\tfrac42 = 1, \quad \text{soup}: \log_2\tfrac41 = 2` },
          { do: <>In text 1, <em>tea</em> comes up once, but its rarity is 0.</>, math: r`1 \cdot 0 = 0` },
          { do: <>In text 2, <em>soup</em> comes up twice.</>, math: r`2 \cdot 2 = 4` },
          { do: <>Now write texts 1 and 4 with the columns cake, bread, soup. <em>Tea</em> is 0 everywhere, so leave it out.</>, math: r`\text{text 1}: (1, 0, 0), \qquad \text{text 4}: (1, 1, 0)` },
          { do: <>Take the dot product and divide by the lengths.</>, math: r`\frac{1\cdot 1 + 0 \cdot 1 + 0}{1\cdot\sqrt2} = \frac{1}{\sqrt2} \approx 0.707` },
        ]}
        check={<>Draw texts 1 and 4 with cake to the right and bread upwards. Text 1 points to the right, text 4 along the diagonal. The angle is 45 degrees, and the cosine of that is <M>{r`1/\sqrt2`}</M>.</>}
      />
    ),
  },
  {
    id: "cnt-b2", band: 2,
    statement: <>Two texts have the counts <M>{r`a = (2, 1, 2)`}</M> and <M>{r`b = (1, 2, 2)`}</M>. Somebody copies the second text and pastes it twice below itself, so it&rsquo;s there three times. What&rsquo;s the cosine between <M>a</M> and the long text? And what&rsquo;s their dot product?</>,
    answer: r`\tfrac89,\ \ 24`, verify: "8/9, 24",
    solution: (
      <Solve
        idea={<>Writing a text three times multiplies <strong>every</strong> count by 3. That makes the arrow three times as long and doesn&rsquo;t turn it. The dot product grows with the length, and the cosine divides the length out again. So only one of the two numbers changes.</>}
        steps={[
          { do: <>Start with the dot product of the original texts.</>, math: r`2\cdot 1 + 1\cdot 2 + 2\cdot 2 = 2 + 2 + 4 = 8` },
          { do: <>Both lengths are 3.</>, math: r`\sqrt{4 + 1 + 4} = 3, \qquad \sqrt{1 + 4 + 4} = 3` },
          { do: <>So the cosine of the originals is this.</>, math: r`\frac{8}{3\cdot 3} = \frac89` },
          { do: <>For the long text, the top becomes three times as large, and so does the length below. The 3 cancels.</>, math: r`\frac{3\cdot 8}{3\cdot (3\cdot 3)} = \frac{24}{27} = \frac89` },
        ]}
        check={<>Do it directly with <M>{r`3b = (3, 6, 6)`}</M>. The dot product is <M>{r`6 + 6 + 12 = 24`}</M> and the length is <M>{r`\sqrt{9 + 36 + 36} = 9`}</M>. That gives <M>{r`24/(3\cdot 9) = 24/27`}</M>. If you sorted texts by dot product alone, long texts would always come first.</>}
      />
    ),
  },
  {
    id: "cnt-b3", band: 2, many: true,
    statement: <>Which statements about the weight count × <M>{r`\log_2(N/n)`}</M> are true?</>,
    options: opts(<>A word that&rsquo;s in every text gets the weight 0.</>, <>A word gets the same weight in every text.</>, <>With the natural logarithm instead of <M>{r`\log_2`}</M>, all cosines stay the same.</>, <>If you add texts without the word, its weight in the old texts goes up.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>The weight has two parts. The <strong>count</strong> belongs to one text, the <strong>rarity</strong> belongs to the whole collection. So ask for each statement which of the two parts it touches.</>}
        choices={[
          <>True. If n equals N, you take the logarithm of 1, and that&rsquo;s 0. However often the word stands in a text, 0 times that is 0.</>,
          <>False. The rarity is the same everywhere, but the count isn&rsquo;t. A text that says <em>refund</em> three times gives it three times the weight.</>,
          <>True. The two logarithms differ by a fixed factor, <M>{r`\ln x = 0.693\cdot\log_2 x`}</M>. All weights are multiplied by it, all arrows get shorter by the same factor, and no angle changes.</>,
          <>True. N grows and n stays, so N divided by n grows, and its logarithm as well. The word has become rarer in comparison, although nobody touched the old texts.</>,
        ]}
        right="A, C, D"
        check={<>Use numbers for D: a word in 2 of 4 texts has the rarity 1. Add four texts without it, and it&rsquo;s in 2 of 8, which gives 2. That has a practical side: when your collection changes, all weights have to be worked out again.</>}
      />
    ),
  },
  {
    id: "cnt-b4", band: 2,
    statement: <>A model for reviews has learned these weights: <em>good</em> +1.5, <em>not</em> &minus;0.8, and the constant is 0. What&rsquo;s the score of &ldquo;not good&rdquo;? Then you add a column for the pair <em>not good</em>, and it gets the weight &minus;2.5, while the others stay as they are. What&rsquo;s the score now?</>,
    answer: r`0.7,\ \ -1.8`, verify: "0.7, -1.8",
    solution: (
      <Solve
        idea={<>A straight-line model can only <strong>add</strong>. It can&rsquo;t say &ldquo;if <em>not</em> comes before <em>good</em>, turn it round&rdquo;. A pair column gives it a third number to add, and that number is there only when the two words stand together.</>}
        steps={[
          { do: <>With single words, add the two weights.</>, math: r`1.5 + (-0.8) = 0.7` },
          { do: <>The score is above 0, so the model says &ldquo;happy&rdquo;, and that&rsquo;s wrong. Now add the weight of the pair.</>, math: r`1.5 - 0.8 - 2.5 = -1.8` },
        ]}
        check={<>Could you repair it without the pair, with a stronger weight for <em>not</em>? With &minus;2 the score of &ldquo;not good&rdquo; would be &minus;0.5, which is right. But then &ldquo;not bad&rdquo; would get a very negative score too, and that&rsquo;s wrong. One number for <em>not</em> can&rsquo;t serve both.</>}
      />
    ),
  },
  {
    id: "cnt-b5", band: 2,
    statement: <>You have 2,000 texts, a vocabulary of 10,000 words, and 80 different words in each text. Which share of the table isn&rsquo;t 0? And how many numbers do you store, if you write down the column and the count for each entry that isn&rsquo;t 0?</>,
    answer: r`0.008,\ \ 320\,000`, verify: "0.008, 320000",
    solution: (
      <Solve
        idea={<>A <strong>sparse</strong> table leaves the zeros out. For each number that stays, you also have to say where it belongs, so you store two numbers: the column and the count. That pays off as soon as more than half of the table is empty. For text it&rsquo;s nearly all of it.</>}
        steps={[
          { do: <>In each row, 80 of the 10,000 places are filled. Every row has the same share, so the whole table has it too.</>, math: r`\frac{80}{10\,000} = 0.008` },
          { do: <>Count the filled places in all rows.</>, math: r`2000 \cdot 80 = 160\,000` },
          { do: <>Two numbers for each of them.</>, math: r`2 \cdot 160\,000 = 320\,000` },
        ]}
        check={<>The full table has <M>{r`2000 \cdot 10\,000`}</M> places, that&rsquo;s 20 million. 0.8% of 20 million is 160,000, the same as above. You store 320,000 numbers and not 20 million, about a sixtieth.</>}
      />
    ),
  },
  {
    id: "cnt-c1", band: 3,
    statement: <>Two messages have only one word in common, <em>the</em>, which comes up 4 times in each. Apart from it, each has 9 other words, once each, and none of them is in the other message. <em>The</em> is in every message of the collection. What&rsquo;s the cosine with plain counts? And with count × <M>{r`\log_2(N/n)`}</M>?</>,
    answer: r`\tfrac{16}{25} = 0.64,\ \ 0`, verify: "16/25, 0",
    solution: (
      <Solve
        idea={<>Before you multiply anything, ask <strong>which columns can add to the dot product</strong>. Only words that stand in both texts. Here that&rsquo;s a single one. So the whole similarity hangs on <em>the</em>, and everything depends on how much you let it count.</>}
        steps={[
          { do: <>With plain counts, <em>the</em> gives 4 times 4, and all other products are 0.</>, math: r`4 \cdot 4 = 16` },
          { do: <>Each message has the count 4 once and the count 1 nine times. Both are equally long.</>, math: r`\sqrt{4^2 + 9\cdot 1^2} = \sqrt{25} = 5` },
          { do: <>Divide by both lengths.</>, math: r`\frac{16}{5\cdot 5} = \frac{16}{25} = 0.64` },
          { do: <>With rarity, <em>the</em> gets the weight 0, because it&rsquo;s in every message. Now no product is left at all.</>, math: r`\log_2\frac{N}{N} = 0 \quad\Rightarrow\quad \cos\theta = 0` },
        ]}
        check={<>Two messages about completely different things, and plain counts call them 64% alike. That&rsquo;s why the nearest message by raw counts is so often a wrong one. You didn&rsquo;t need any of the 18 other words, only that they aren&rsquo;t shared.</>}
      />
    ),
  },
  {
    id: "cnt-c2", band: 3,
    statement: <>All rows of a table of counts have been scaled to length 1. Two of them have the distance 1. What&rsquo;s their cosine? And what&rsquo;s the largest distance that two rows of this table can have at all?</>,
    answer: r`\tfrac12,\ \ \sqrt2`, verify: "1/2, sqrt(2)",
    solution: (
      <Solve
        idea={<>For arrows of length 1, distance and cosine are <strong>two ways of writing the same thing</strong>. Multiply out the squared distance, and the lengths turn into ones. Then you never need the single counts.</>}
        steps={[
          { do: <>Multiply out the squared distance of two rows a and b. Each length is 1, so the first and the last term are 1.</>, math: r`|a - b|^2 = |a|^2 - 2\,a\cdot b + |b|^2 = 2 - 2\cos\theta` },
          { do: <>Put in the distance 1 and solve for the cosine.</>, math: r`1 = 2 - 2\cos\theta \quad\Rightarrow\quad \cos\theta = \tfrac12` },
          { do: <>The distance is largest when the cosine is smallest. Counts are never negative, so the dot product can&rsquo;t fall below 0.</>, math: r`|a - b|^2 = 2 - 2\cdot 0 = 2 \quad\Rightarrow\quad |a - b| = \sqrt2` },
        ]}
        check={<>Draw it for two words. All rows lie on a quarter of a circle with radius 1, between the two axes. The points furthest apart are (1, 0) and (0, 1), two texts without a common word. Their distance is <M>{r`\sqrt{1 + 1}`}</M>. With negative numbers, as in word vectors, it could go up to 2.</>}
      />
    ),
  },
  {
    id: "cnt-c3", band: 3,
    statement: <>Somebody writes texts of 500 words. How many <em>different</em> pairs of neighbouring words can one text contain at most, if the vocabulary has only 10 words? And if it has 1,000?</>,
    answer: r`100,\ \ 499`, verify: "100, 499",
    solution: (
      <Solve
        idea={<>There are <strong>two ceilings</strong>, and the lower one counts. One comes from the text: it has only so many places for a pair. The other comes from the vocabulary: there are only so many pairs that exist. Work out both and take the smaller one.</>}
        steps={[
          { do: <>The ceiling of the text is the same in both cases. In 500 words, a window of two has this many places.</>, math: r`500 - 1 = 499` },
          { do: <>With 10 words, this many pairs exist at all. That&rsquo;s fewer than 499, so it&rsquo;s the limit.</>, math: r`10 \cdot 10 = 100` },
          { do: <>With 1,000 words, a million pairs exist. Now the text is the limit.</>, math: r`1000 \cdot 1000 = 1\,000\,000 > 499 \quad\Rightarrow\quad 499` },
        ]}
        check={<>Can the 100 really be reached? Yes: you can walk through all pairs of 10 words in a row of 101 words, so 500 words are plenty. For real vocabularies the text is always the limit. That&rsquo;s why nearly every pair in a row of counts has the count 1, and nearly every column for pairs is empty.</>}
      />
    ),
  },
  {
    id: "cnt-c4", band: 3,
    statement: <>In a collection of N messages, a word has the rarity <M>{r`\log_2(N/n) = 5`}</M>. By mistake, every message gets stored twice. What&rsquo;s the rarity now? The mistake is repaired. Then N new messages arrive, and none of them contains the word. What&rsquo;s its rarity after that?</>,
    answer: r`5,\ \ 6`, verify: "5, 6",
    solution: (
      <Solve
        idea={<>You don&rsquo;t know N or n, and you don&rsquo;t need them. The rarity depends only on the <strong>ratio</strong> N/n. So ask what each event does to the ratio. And remember that doubling something adds exactly 1 to its <M>{r`\log_2`}</M>.</>}
        steps={[
          { do: <>If every message is there twice, both N and n double. The 2 cancels.</>, math: r`\log_2\frac{2N}{2n} = \log_2\frac{N}{n} = 5` },
          { do: <>If N messages without the word are added, only the top doubles.</>, math: r`\log_2\frac{2N}{n} = \log_2 2 + \log_2\frac{N}{n} = 1 + 5 = 6` },
        ]}
        check={<>Try it with numbers: 32 messages and the word in 1 of them gives 5. Stored twice, it&rsquo;s 64 and 2, and again <M>{r`\log_2 32 = 5`}</M>. With 32 strangers it&rsquo;s 64 and 1, and <M>{r`\log_2 64 = 6`}</M>. The word needs one more halving to be found.</>}
      />
    ),
  },
];
