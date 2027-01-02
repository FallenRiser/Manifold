import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for text-as-numbers/vectors-by-hand. Recomputed in scripts/alg_cases/wordvec.py.
const r = String.raw;

export const VECTOR_PROBLEMS: Problem[] = [
  {
    id: "wv-a1", band: 1,
    statement: <>Take the sentence &ldquo;the cook pours hot tea into a cup&rdquo; and a window of 2 words on each side. How many neighbours does <em>tea</em> have? And how many does the first word, <em>the</em>?</>,
    answer: r`4,\ \ 2`, verify: "4, 2",
    solution: (
      <Solve
        idea={<>A <strong>window</strong> of 2 means: up to two words to the left and up to two to the right count as neighbours. In the middle of a sentence that makes four. At the edge there&rsquo;s nobody on one side, so it makes fewer. A window never reaches into the next sentence here.</>}
        steps={[
          { do: <>Number the words. <em>Tea</em> is the fifth of eight.</>, math: r`\text{the}_1\ \text{cook}_2\ \text{pours}_3\ \text{hot}_4\ \text{tea}_5\ \text{into}_6\ \text{a}_7\ \text{cup}_8` },
          { do: <>Two to the left are words 3 and 4, two to the right are words 6 and 7.</>, math: r`\text{pours, hot, into, a} \ \to\ 4` },
          { do: <><em>The</em> is word 1. There&rsquo;s nothing on its left, and on its right are words 2 and 3.</>, math: r`\text{cook, pours} \ \to\ 2` },
        ]}
        check={<>Count all neighbours of the whole sentence: the eight words have 2, 3, 4, 4, 4, 4, 3 and 2 of them, 26 together. That has to be an even number, because every pair is counted from both sides. It is.</>}
      />
    ),
  },
  {
    id: "wv-a2", band: 1,
    statement: <>A text gives 10,000 pairs of neighbours. The word <em>oven</em> is in 200 of them, <em>bread</em> in 500, and the two stand together 40 times. How often would they meet by chance? And how large is the surprise, <M>{r`\log_2`}</M> of counted over expected?</>,
    answer: r`10,\ \ 2`, verify: "10, 2",
    solution: (
      <Solve
        idea={<>A count alone says little. Compare it with what you&rsquo;d get if the two words <strong>ignored each other</strong>. Then the share of <em>bread</em> among the partners of <em>oven</em> would be the same as its share among all pairs.</>}
        steps={[
          { do: <><em>Bread</em> is in 500 of 10,000 pairs, so its share is one in twenty.</>, math: r`\frac{500}{10\,000} = 0.05` },
          { do: <>If <em>oven</em> had no preference, the same share of its 200 pairs would be with <em>bread</em>.</>, math: r`200 \cdot 0.05 = 10` },
          { do: <>Divide what was counted by what chance gives, and take the logarithm.</>, math: r`\log_2\frac{40}{10} = \log_2 4 = 2` },
        ]}
        check={<>Do it the other way round, from the side of <em>bread</em>: <em>oven</em> has the share <M>{r`200/10\,000 = 0.02`}</M>, and <M>{r`500 \cdot 0.02 = 10`}</M>. The same number, as it must be. &ldquo;Four times as often as by chance&rdquo; is two doublings, so 2 bits.</>}
      />
    ),
  },
  {
    id: "wv-a3", band: 1,
    statement: <>Three word vectors: <M>{r`u = (2, -1)`}</M>, <M>{r`v = (-4, 2)`}</M> and <M>{r`w = (1, 2)`}</M>. What&rsquo;s the cosine of <M>u</M> and <M>v</M>, and that of <M>u</M> and <M>w</M>?</>,
    answer: r`-1,\ \ 0`, verify: "-1, 0",
    solution: (
      <Solve
        idea={<>The formula is the same as for counts: dot product over both lengths. But word vectors may have <strong>negative numbers</strong>, and so the cosine now runs from &minus;1 to 1. Before you calculate, look at whether one vector is a multiple of the other.</>}
        steps={[
          { do: <>Compare v with u: it&rsquo;s &minus;2 times u. So the two point in exactly opposite directions.</>, math: r`-2\cdot(2, -1) = (-4, 2) = v` },
          { do: <>Check it with the formula.</>, math: r`\frac{2\cdot(-4) + (-1)\cdot 2}{\sqrt5\cdot\sqrt{20}} = \frac{-10}{10} = -1` },
          { do: <>For u and w, the dot product is enough. If it&rsquo;s 0, the lengths don&rsquo;t matter.</>, math: r`2\cdot 1 + (-1)\cdot 2 = 0` },
        ]}
        check={<>Draw them. u points right and slightly down, v left and slightly up, w up and slightly right. u and w make a right angle. A cosine of &minus;1 doesn&rsquo;t mean &ldquo;opposite meaning&rdquo;, by the way. Opposites such as <em>hot</em> and <em>cold</em> have <em>similar</em> neighbours, so their vectors lie close together.</>}
      />
    ),
  },
  {
    id: "wv-a4", band: 1, many: true,
    statement: <>What&rsquo;s true about word vectors that were made from neighbours?</>,
    options: opts(<>Words that are used in the same places lie close together.</>, <>Opposites such as <em>good</em> and <em>bad</em> lie far apart.</>, <>If you turn all vectors by the same rotation, no cosine changes.</>, <>Each of the 100 numbers stands for one property, such as size or gender.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>The vectors know only one thing: <strong>which words stand near which</strong>. Whatever isn&rsquo;t visible in that can&rsquo;t be in the vectors. And only the positions of the words to <em>each other</em> carry information, not the axes.</>}
        choices={[
          <>True. The same neighbours give the same row in the table, and so nearly the same vector. That&rsquo;s how <em>coffee</em> finds <em>tea</em>.</>,
          <>False. &ldquo;The soup was good&rdquo; and &ldquo;the soup was bad&rdquo; put both words in the same place. Their vectors are neighbours, and in our messages <em>bad</em> is among the words nearest to <em>good</em>.</>,
          <>True. A rotation moves every point, but it keeps all lengths and all angles. So two runs can give completely different numbers and still the same map.</>,
          <>False. Because you may rotate freely, no single axis has a meaning of its own. Sometimes a direction looks like a property, but it usually runs across many of the numbers.</>,
        ]}
        right="A, C"
        check={<>C explains why D must be wrong. If the third number meant &ldquo;size&rdquo;, then after a rotation it would be a mixture of all the old numbers. Yet the vectors would be just as good as before.</>}
      />
    ),
  },
  {
    id: "wv-a5", band: 1,
    statement: <>A skip-gram model has 8,000 words and 100 numbers for each. Every word has one row for being in the centre and one for standing around. How many numbers does the model learn? After training you keep only the first table. How many numbers describe a text of 20 known words, if you simply put the vectors of its words one after the other?</>,
    answer: r`1\,600\,000,\ \ 2000`, verify: "1600000, 2000",
    solution: (
      <Solve
        idea={<>A table of word vectors is a plain <strong>table</strong>: one line for each word, one column for each number. Its size is words times numbers. The length of your texts plays no part in it.</>}
        steps={[
          { do: <>One table has 8,000 lines of 100 numbers.</>, math: r`8000 \cdot 100 = 800\,000` },
          { do: <>The model has two of them, one for each role.</>, math: r`2 \cdot 800\,000 = 1\,600\,000` },
          { do: <>A text of 20 words takes 20 lines from the table.</>, math: r`20 \cdot 100 = 2000` },
        ]}
        check={<>Compare with a bag of words: there, every text has 8,000 numbers, nearly all of them 0. Here it&rsquo;s 2,000, none of them 0. But a text of 21 words now has 2,100, a different length. A model that wants a fixed length needs one more step, and the page on sentences takes it.</>}
      />
    ),
  },
  {
    id: "wv-b1", band: 2,
    statement: <>8,000 pairs of neighbours. The word <em>milk</em> is in 400, <em>engine</em> in 200, and they meet 5 times. What&rsquo;s the surprise? What stands in the table if negative values are set to 0? And how often would the two have to meet for a surprise of 3?</>,
    answer: r`-1,\ \ 0,\ \ 80`, verify: "-1, 0, 80",
    solution: (
      <Solve
        idea={<>The surprise has a <strong>sign</strong>. Above 0, the words attract each other, below 0 they avoid each other, and 0 is chance. <strong>Positive PMI</strong> keeps only the attraction, because avoiding is hard to measure: it shows in counts that are almost 0.</>}
        steps={[
          { do: <>First find out what chance would give.</>, math: r`\frac{400 \cdot 200}{8000} = 10` },
          { do: <>They met 5 times, half as often. Half is one halving, so the logarithm is &minus;1.</>, math: r`\log_2\frac{5}{10} = \log_2\frac12 = -1` },
          { do: <>In the table with positive values only, this becomes 0.</>, math: r`\max(-1,\ 0) = 0` },
          { do: <>For a surprise of 3, they have to meet <M>{r`2^3 = 8`}</M> times as often as by chance.</>, math: r`8 \cdot 10 = 80` },
        ]}
        check={<>Could they meet 80 times at all? <em>Engine</em> is in 200 pairs, so yes. The largest possible number is 200, and that would give <M>{r`\log_2 20 \approx 4.3`}</M>. A surprise has a ceiling, and it&rsquo;s set by the rarer of the two words.</>}
      />
    ),
  },
  {
    id: "wv-b2", band: 2,
    statement: <>A tiny model knows three words that could stand around <em>coffee</em>. The dot products are 0 for <em>hot</em>, <M>{r`\ln 3`}</M> for <em>cup</em> and <M>{r`\ln 4`}</M> for <em>drink</em>. What probability does the softmax give to <em>cup</em>? The true neighbour was <em>hot</em>. How large is the loss in bits?</>,
    answer: r`\tfrac38,\ \ 3`, verify: "3/8, 3",
    solution: (
      <Solve
        idea={<>The <strong>softmax</strong> turns any numbers into probabilities: raise e to each of them, then divide by the sum. The loss is the surprise at what really happened, minus the logarithm of the probability that the model had given to it.</>}
        steps={[
          { do: <>Raise e to each dot product. e and ln cancel.</>, math: r`e^0 = 1, \qquad e^{\ln 3} = 3, \qquad e^{\ln 4} = 4` },
          { do: <>The sum is 8. Divide each by it.</>, math: r`\text{hot}: \tfrac18, \qquad \text{cup}: \tfrac38, \qquad \text{drink}: \tfrac48` },
          { do: <><em>Hot</em> was true, and it had 1/8.</>, math: r`-\log_2\tfrac18 = \log_2 8 = 3` },
        ]}
        check={<>The three probabilities add up to 1. If the model had guessed blindly, <em>hot</em> would have had 1/3 and the loss would be <M>{r`\log_2 3 \approx 1.58`}</M>. So this model did worse than blind guessing here, and training will now push the dot product of <em>hot</em> up.</>}
      />
    ),
  },
  {
    id: "wv-b3", band: 2,
    statement: <>Word vectors in two dimensions: <M>{r`a = (2, 1)`}</M>, <M>{r`b = (2, 4)`}</M>, <M>{r`c = (5, 1)`}</M>. Work out <M>{r`b - a + c`}</M>. What&rsquo;s the cosine between the result and <M>c</M> itself, to three places?</>,
    answer: r`5,\ \ 4,\ \ 0.888`, verify: "5, 4, 0.888",
    solution: (
      <Solve
        idea={<>&ldquo;a is to b as c is to what?&rdquo; becomes a sum: <M>{r`b - a`}</M> is the arrow from a to b, and you attach the same arrow to c. Then you look for the word whose vector points <strong>most nearly in the direction</strong> of the result. One candidate is always very close: c itself.</>}
        steps={[
          { do: <>Take the arrow from a to b.</>, math: r`(2, 4) - (2, 1) = (0, 3)` },
          { do: <>Add it to c.</>, math: r`(0, 3) + (5, 1) = (5, 4)` },
          { do: <>For the cosine with c, start with the dot product and the lengths.</>, math: r`5\cdot 5 + 4\cdot 1 = 29, \qquad \sqrt{25 + 16} = \sqrt{41}, \qquad \sqrt{25 + 1} = \sqrt{26}` },
          { do: <>Divide.</>, math: r`\frac{29}{\sqrt{41}\cdot\sqrt{26}} \approx \frac{29}{32.65} \approx 0.888` },
        ]}
        check={<>The four points a, b, result, c form a parallelogram: from a to b and from c to the result it&rsquo;s the same arrow. And 0.888 is high. A real answer has to beat that, and it often doesn&rsquo;t. That&rsquo;s why the input words are usually left out of the search.</>}
      />
    ),
  },
  {
    id: "wv-b4", band: 2,
    statement: <>50,000 words, 300 numbers each. For one pair of neighbours, how many multiplications does it take to work out all dot products for a full softmax? And with one true and 5 wrong pairs?</>,
    answer: r`15\,000\,000,\ \ 1800`, verify: "15000000, 1800",
    solution: (
      <Solve
        idea={<>One dot product of two vectors with 300 numbers needs 300 multiplications. So the only question is <strong>how many dot products</strong> you need. A softmax needs one for every word, because its denominator is a sum over the whole vocabulary. The yes-or-no questions need one for each pair you ask about.</>}
        steps={[
          { do: <>Full softmax: one dot product with each of the 50,000 words.</>, math: r`50\,000 \cdot 300 = 15\,000\,000` },
          { do: <>With wrong pairs: 1 true and 5 made-up ones, so 6 dot products.</>, math: r`6 \cdot 300 = 1800` },
        ]}
        check={<>The ratio is <M>{r`50\,000/6 \approx 8333`}</M>, and the 300 plays no part in it. If the vocabulary doubles, the softmax costs twice as much and the wrong pairs cost the same. That&rsquo;s the whole reason for the trick.</>}
      />
    ),
  },
  {
    id: "wv-b5", band: 2, many: true,
    statement: <>You build a table of neighbours with a window that reaches equally far to both sides. Which statements are true?</>,
    options: opts(<>A wider window gives more pairs from the same text.</>, <>A narrow window finds words that can take each other&rsquo;s place, a wide one words from the same subject.</>, <><em>Coffee</em> and <em>tea</em> can only get similar rows if they stand near each other somewhere.</>, <>If every sentence is written backwards, the table stays the same.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Ask what the window <strong>counts</strong>: for each word, everybody within a certain distance, no matter on which side. Two words become similar if their <em>lists</em> are similar. They needn&rsquo;t be on each other&rsquo;s list.</>}
        choices={[
          <>True. Every word gets more neighbours, until the window is wider than the sentence. With one word on each side, a sentence of 8 words gives 14 counts, with two it gives 26.</>,
          <>True. The word next to it depends on grammar and on the kind of thing: you <em>play hockey</em> and <em>play football</em>. Four words away stands the scene: teams, seasons, players.</>,
          <>False. What counts is that both stand near <em>hot</em>, <em>pours</em> and <em>cup</em>. In the lab, <em>coffee</em> and <em>tea</em> were never in the same sentence, and they shared seven neighbours.</>,
          <>True. Backwards, left and right are swapped, but all distances stay. A window that reaches equally far to both sides doesn&rsquo;t notice.</>,
        ]}
        right="A, B, D"
        check={<>D shows what this method has lost, too: whether <em>hot</em> comes before or after <em>coffee</em>. Within the window, the neighbours are a bag of words again. Some versions keep two tables, one for the left and one for the right side.</>}
      />
    ),
  },
  {
    id: "wv-c1", band: 3,
    statement: <>Two word vectors have the dot product 3 and the cosine 0.6. Somebody trains again and gets the whole cloud turned by 90 degrees and twice as large. What are the cosine and the dot product of the same two words now?</>,
    answer: r`0.6,\ \ 12`, verify: "0.6, 12",
    solution: (
      <Solve
        idea={<>You know neither the vectors nor their dimension, and you don&rsquo;t need them. Ask what each of the two changes does to <strong>lengths</strong> and <strong>angles</strong>. A rotation keeps both. Making everything twice as large doubles the lengths and keeps the angles.</>}
        steps={[
          { do: <>Neither the rotation nor the stretching changes an angle, so the cosine stays.</>, math: r`\cos\theta = 0.6` },
          { do: <>The dot product is length times length times cosine. Both lengths double.</>, math: r`(2|u|)\cdot(2|v|)\cdot\cos\theta = 4\,|u|\,|v|\cos\theta` },
          { do: <>So it becomes four times as large.</>, math: r`4 \cdot 3 = 12` },
        ]}
        check={<>Take <M>{r`u = (1, 0)`}</M> and <M>{r`v = (3, 4)`}</M>: the dot product is 3 and the cosine is 3/5. Turned by 90 degrees and doubled, they&rsquo;re <M>{r`(0, 2)`}</M> and <M>{r`(-8, 6)`}</M>. The dot product is 12, the lengths are 2 and 10, the cosine is 0.6.</>}
      />
    ),
  },
  {
    id: "wv-c2", band: 3,
    statement: <>A text gives <M>{r`2^{20}`}</M> pairs of neighbours. Two rare words are in 2 pairs each, and both times they stand together. Two other words are in 1,024 pairs each, and also always together. Which surprise does each couple get?</>,
    answer: r`19,\ \ 10`, verify: "19, 10",
    solution: (
      <Solve
        idea={<>If two words <strong>only ever appear together</strong>, then the count k, and the totals a and b, are all the same number. Then the formula becomes very short, and you see at a glance what drives the surprise.</>}
        steps={[
          { do: <>Put <M>{r`a = b = k`}</M> into the formula.</>, math: r`\log_2\frac{k \cdot N}{k \cdot k} = \log_2\frac{N}{k}` },
          { do: <>For the rare couple, k is 2.</>, math: r`\log_2\frac{2^{20}}{2} = 20 - 1 = 19` },
          { do: <>For the common couple, k is <M>{r`1024 = 2^{10}`}</M>.</>, math: r`\log_2\frac{2^{20}}{2^{10}} = 20 - 10 = 10` },
        ]}
        check={<>Which couple would you trust? The second one was seen together a thousand times. The first one twice, and that may be a single quotation that was copied. PMI ranks them the other way round. That&rsquo;s its bad habit, and why rare words are dropped or toned down before you use it.</>}
      />
    ),
  },
  {
    id: "wv-c3", band: 3,
    statement: <>In the training data of negative sampling, one particular pair turns up 30 times as a true pair and 10 times as a made-up one. Suppose the model is free to choose its dot product for this pair. Which probability for &ldquo;real&rdquo; is best, and which dot product gives it?</>,
    answer: r`\tfrac34,\ \ \ln 3`, verify: "3/4, log(3)",
    solution: (
      <Solve
        idea={<>The model sees the same pair 40 times and must give the <strong>same answer</strong> each time. If something is right in 30 of 40 cases, the best probability you can name is 30/40. Log loss rewards exactly that: honest frequencies. You don&rsquo;t have to differentiate anything.</>}
        steps={[
          { do: <>The share of true pairs among all appearances is the best probability.</>, math: r`\frac{30}{30 + 10} = \frac34` },
          { do: <>Now find the dot product x for which the sigmoid gives 3/4. The odds are 3 to 1, and for the sigmoid, the odds are <M>{r`e^x`}</M>.</>, math: r`e^x = \frac{3/4}{1/4} = 3 \quad\Rightarrow\quad x = \ln 3 \approx 1.10` },
        ]}
        check={<>Check with the derivative of the loss: 30 times <M>{r`(1 - \tfrac34)`}</M> pulls up, 10 times <M>{r`\tfrac34`}</M> pushes down. Both are 7.5, so the pair is at rest. And <M>{r`\ln(30/10)`}</M> is the logarithm of &ldquo;counted over made up at random&rdquo;, the surprise from the page before.</>}
      />
    ),
  },
  {
    id: "wv-c4", band: 3,
    statement: <>With one column for each word, all 8,000 words are at right angles to each other. Now each word gets a vector with only 2 numbers. How many vectors, none of them zero, can be pairwise at right angles there? And how many with 100 numbers?</>,
    answer: r`2,\ \ 100`, verify: "2, 100",
    solution: (
      <Solve
        idea={<>Vectors that are pairwise at right angles are always <strong>linearly independent</strong>. And in a space with d dimensions there can&rsquo;t be more than d independent vectors. So the number of dimensions is a hard ceiling for the number of &ldquo;complete strangers&rdquo;.</>}
        steps={[
          { do: <>Why independent? Suppose a sum of them, with some factors, gives zero. Take the dot product with one of them, say <M>{r`v_1`}</M>: all other terms vanish.</>, math: r`x_1 v_1 + x_2 v_2 + \dots = 0 \ \Rightarrow\ x_1\,|v_1|^2 = 0 \ \Rightarrow\ x_1 = 0` },
          { do: <>The same goes for every factor. So none of them can be made from the others, and there&rsquo;s room for at most d of them.</>, math: r`d = 2 \ \to\ 2, \qquad d = 100 \ \to\ 100` },
          { do: <>Both numbers can be reached: take the axes.</>, math: r`(1, 0),\ (0, 1)` },
        ]}
        check={<>On paper you can draw two arrows at right angles, and a third one always leans towards one of them or away from it. So 8,000 words in 100 numbers <em>can&rsquo;t</em> all be strangers. The squeeze forces them to share directions, and the training decides who shares with whom. That&rsquo;s where the kinship comes from.</>}
      />
    ),
  },
];
