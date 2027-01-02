import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for attention-and-transformers/counting-weights. Recomputed in scripts/alg_cases/tfsize.py.
const r = String.raw;

export const WEIGHT_PROBLEMS: Problem[] = [
  {
    id: "cw-a1", band: 1,
    statement: <>A block works with vectors of 256 numbers, and its second half widens them to four times that size. Leave out biases and norms. How many weights are in the attention, how many in the second half, and how many in the block?</>,
    answer: r`262\,144,\ \ 524\,288,\ \ 786\,432`, verify: "262144, 524288, 786432",
    solution: (
      <Solve
        idea={<>Count <strong>tables</strong>. Attention has four of them, each from d numbers to d numbers. The second half has two: one that widens and one that narrows again.</>}
        steps={[
          { do: <>Attention: queries, keys, values, output.</>, math: r`4\cdot d^2 = 4\cdot 65\,536 = 262\,144` },
          { do: <>Second half: from d to 4d, and back.</>, math: r`d\cdot 4d + 4d\cdot d = 8d^2 = 524\,288` },
          { do: <>The block.</>, math: r`12\,d^2 = 786\,432` },
        ]}
        check={<>So two thirds of a block sit in its second half, the part that nobody draws pictures of. <M>{r`12\,d^2`}</M> for each block is the one number to remember here.</>}
      />
    ),
  },
  {
    id: "cw-a2", band: 1,
    statement: <>A model knows 10,000 words and uses vectors of 256 numbers. How large is its table of word vectors? How many blocks like the one in the last problem (786,432 weights) does that equal? Give one decimal.</>,
    answer: r`2\,560\,000,\ \ 3.3`, verify: "2560000, 3.3",
    solution: (
      <Solve
        idea={<>The table has one row for each word and one column for each number. It doesn&rsquo;t grow with the number of <strong>layers</strong>, only with the vocabulary.</>}
        steps={[
          { do: <>Words times numbers.</>, math: r`10\,000\cdot 256 = 2\,560\,000` },
          { do: <>In blocks.</>, math: r`\frac{2\,560\,000}{786\,432} = 3.26` },
        ]}
        check={<>In a small model with two or three blocks, more than half of all weights are word vectors. That&rsquo;s why small models are often trained on letters or on <em>pieces</em> of words: a few hundred or a few thousand rows instead of ten thousand.</>}
      />
    ),
  },
  {
    id: "cw-a3", band: 1, many: true,
    statement: <>What changes the number of weights of a transformer whose places are marked with waves?</>,
    options: opts(<>twice as many heads, with the same d</>, <>twice as many layers</>, <>twice as long texts</>, <>twice as many words in the vocabulary</>),
    verify: "B, D",
    solution: (
      <Solve
        idea={<>Go through the tables and ask which of the numbers <strong>appears in their size</strong>: d, the width of the second half, the number of layers, the vocabulary.</>}
        choices={[
          <>No. The heads share out the same d numbers, so each of them only gets narrower.</>,
          <>Yes. Every layer has tables of its own. (There are models that use one block again and again, but that&rsquo;s the exception.)</>,
          <>No. The same tables are used for each word. The waves are worked out, not learned. With <em>learned</em> marks for places, a longer text would need more rows, one for each place.</>,
          <>Yes. One more row for each word, and one more score for each word at the end.</>,
        ]}
        right="B, D"
        check={<>Text length costs no weights, but it costs <em>work</em> and memory. Don&rsquo;t mix up the two: the size of a model is what you download, the work is what you pay for when you use it.</>}
      />
    ),
  },
  {
    id: "cw-a4", band: 1,
    statement: <>Use the rule &ldquo;12 L d&sup2;&rdquo;. How many weights have the blocks of a model with 12 layers and d = 768? And what happens to the number if you double d instead of L?</>,
    answer: r`84\,934\,656,\ \ 4`, verify: "84934656, 4",
    solution: (
      <Solve
        idea={<>Layers count <strong>once</strong>, the width counts <strong>twice</strong>, because every table goes from d numbers to d numbers.</>}
        steps={[
          { do: <>Put the numbers in.</>, math: r`12\cdot 12\cdot 768^2 = 144\cdot 589\,824 = 84\,934\,656` },
          { do: <>Twice the width.</>, math: r`\frac{12L(2d)^2}{12Ld^2} = 4` },
        ]}
        check={<>Twice the layers would only double it. So &ldquo;twice as wide&rdquo; costs as much as &ldquo;four times as deep&rdquo;. A quick estimate: 768 is about 3/4 of 1,000, its square about 0.59 million, times 144 is about 85 million.</>}
      />
    ),
  },
  {
    id: "cw-a5", band: 1,
    statement: <>Norms and biases: a block with d = 128 has two layer norms, each with a scale and a shift for every number. Its second half (four times as wide) has a bias for each number of both of its tables. How many weights is that? What share is it of the block&rsquo;s <M>{r`12\,d^2`}</M>, in percent?</>,
    answer: r`1152,\ \ 0.59`, verify: "1152, 0.59",
    solution: (
      <Solve
        idea={<>Biases and norms belong to <strong>rows of numbers</strong>, not to tables. So they grow with d, while tables grow with d squared.</>}
        steps={[
          { do: <>Two norms with two numbers for each of the 128.</>, math: r`2\cdot 2\cdot 128 = 512` },
          { do: <>Biases after widening and after narrowing.</>, math: r`4\cdot 128 + 128 = 640` },
          { do: <>Together.</>, math: r`512 + 640 = 1152` },
          { do: <>As a share.</>, math: r`\frac{1152}{12\cdot 128^2} = \frac{1152}{196\,608} = 0.59\%` },
        ]}
        check={<>Half a percent, and for larger d even less. That&rsquo;s why nobody counts them in an estimate. (With biases in the four tables of the attention as well, it would be another 512.)</>}
      />
    ),
  },
  {
    id: "cw-b1", band: 2,
    statement: <>A model has 32 layers and d = 4,096. While it writes, it keeps the key and the value of every word in every layer, with 2 bytes for each number. How many gigabytes is that after 8,192 words? (1 GB = 10<sup>9</sup> bytes.)</>,
    answer: r`4.29`, verify: "4.29",
    solution: (
      <Solve
        idea={<>Multiply all the directions there are: <strong>layers, words, numbers</strong>, two kinds of vectors, and bytes. Units take care of the rest.</>}
        steps={[
          { do: <>Numbers for each word in each layer: one key and one value.</>, math: r`2\cdot 4096 = 8192` },
          { do: <>All words and all layers.</>, math: r`8192\cdot 8192\cdot 32 = 2\,147\,483\,648` },
          { do: <>Two bytes each.</>, math: r`4\,294\,967\,296\ \text{bytes} = 4.29\ \text{GB}` },
        ]}
        check={<>All numbers here are powers of two: <M>{r`2^{13}\cdot 2^{13}\cdot 2^5\cdot 2 = 2^{32}`}</M>. That&rsquo;s for <em>one</em> reader. With 50 people at once, it&rsquo;s 215 GB, far more than the model itself. So it&rsquo;s this memory, not the weights, that limits how many can be served.</>}
      />
    ),
  },
  {
    id: "cw-b2", band: 2,
    statement: <>You may spend one million weights on 4 blocks, by the rule 12 L d&sup2;. How large can d be, as a whole number? And if d should be a multiple of 32, because of the heads?</>,
    answer: r`144,\ \ 128`, verify: "144, 128",
    solution: (
      <Solve
        idea={<>The rule tells you the weights if you know the width. Here you know the weights and want the <strong>width</strong>, so turn it round and solve it for d. Then round <em>down</em>, because the budget is a limit that you mustn&rsquo;t pass.</>}
        steps={[
          { do: <>Solve for the square.</>, math: r`12\cdot 4\cdot d^2 \le 1\,000\,000 \iff d^2 \le 20\,833` },
          { do: <>Take the root and round down.</>, math: r`d \le 144.3 \ \Rightarrow\ d = 144` },
          { do: <>The largest multiple of 32 below it.</>, math: r`4\cdot 32 = 128` },
        ]}
        check={<>With 128, the blocks have 786,432 weights, and there&rsquo;s room left for the word vectors: 213,568, which is 1,668 words of 128 numbers. In practice, you&rsquo;d plan for the word vectors from the start.</>}
      />
    ),
  },
  {
    id: "cw-b3", band: 2,
    statement: <>Somebody wants to write down the whole table of scores for a text of 100,000 words, for one head, with 4 bytes for each score. How many gigabytes is that? How long may the text be, if there are 4 GB for it? (Round down to thousands.)</>,
    answer: r`40,\ \ 31\,000`, verify: "40, 31000",
    solution: (
      <Solve
        idea={<>The table has one entry for each <strong>pair</strong> of words. So its size is the square of the length, and the length you can afford is only the <strong>root</strong> of the memory you have.</>}
        steps={[
          { do: <>Entries.</>, math: r`(10^5)^2 = 10^{10}` },
          { do: <>Bytes.</>, math: r`4\cdot 10^{10}\ \text{bytes} = 40\ \text{GB}` },
          { do: <>For 4 GB there&rsquo;s room for a billion scores.</>, math: r`n^2 = 10^9 \iff n = 31\,623` },
        ]}
        check={<>A tenth of the memory, and still a third of the length: the root works in both directions. Good programs never write the whole table down. They work it out in strips and throw each strip away after use. That saves the memory. The work stays.</>}
      />
    ),
  },
  {
    id: "cw-b4", band: 2, many: true,
    statement: <>Which changes roughly double the number of weights in the blocks?</>,
    options: opts(<>L from 6 to 12</>, <>d from 256 to 362</>, <>heads from 8 to 16</>, <>the second half from 4 times to 10 times the width</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Write the count with all its parts: <M>{r`L\,(4d^2 + 2\,m\,d^2)`}</M>, where m is how many times wider the second half is. Then see what each change does to it.</>}
        choices={[
          <>Yes. L stands in front of everything, so twice as many blocks are twice as many weights.</>,
          <>Yes. <M>{r`(362/256)^2 = 2.0`}</M>. To double the count by width, take <M>{r`\sqrt2`}</M> times the width.</>,
          <>No. Heads don&rsquo;t appear in the count, because they share out the same d numbers.</>,
          <>Yes. The bracket was <M>{r`4 + 2\cdot 4 = 12`}</M>, and it becomes <M>{r`4 + 2\cdot 10 = 24`}</M>, which is twice as much.</>,
        ]}
        right="A, B, D"
        check={<>Three ways to spend the same weights. Which one is best isn&rsquo;t a matter of counting. For the same reason, two models &ldquo;with 7 billion weights&rdquo; can be quite different machines.</>}
      />
    ),
  },
  {
    id: "cw-b5", band: 2,
    statement: <>A layer has 8 experts. Each of them is a second half with <M>{r`8\,d^2`}</M> weights, and d is 1,024. For each word, 2 of the 8 are asked. How many weights do the experts have together, and how many work on one word?</>,
    answer: r`67\,108\,864,\ \ 16\,777\,216`, verify: "67108864, 16777216",
    solution: (
      <Solve
        idea={<>Keep two numbers apart: what the model <strong>has</strong>, and what one word <strong>uses</strong>. In an ordinary model, they&rsquo;re the same.</>}
        steps={[
          { do: <>One expert.</>, math: r`8\cdot 1024^2 = 8\,388\,608` },
          { do: <>All eight.</>, math: r`8\cdot 8\,388\,608 = 67\,108\,864` },
          { do: <>The two that are asked.</>, math: r`2\cdot 8\,388\,608 = 16\,777\,216` },
        ]}
        check={<>A quarter of the weights does the work. So such a model is fast like a small one and needs as much memory as a large one. When you read &ldquo;a trillion weights&rdquo;, ask how many are active.</>}
      />
    ),
  },
  {
    id: "cw-c1", band: 3,
    statement: <>GPT-2 (small) knows 50,257 pieces of words and has a learned mark for each of 1,024 places. d is 768, there are 12 blocks, and the second half is four times as wide. All tables in a block have biases. Each block has two layer norms, and there&rsquo;s one more at the end, all with scale and shift. The table for the output is the same one as for the input. Count all the weights.</>,
    answer: r`124\,439\,808`, verify: "124439808",
    solution: (
      <Solve
        idea={<>Take it slowly and in order, from the bottom to the top. Each table is <strong>in &times; out</strong>, plus a bias for each number that comes out.</>}
        steps={[
          { do: <>Words and places.</>, math: r`50\,257\cdot 768 + 1024\cdot 768 = 38\,597\,376 + 786\,432 = 39\,383\,808` },
          { do: <>The attention of one block: queries, keys and values, then the output.</>, math: r`3\,(768^2 + 768) + (768^2 + 768) = 4\cdot 590\,592 = 2\,362\,368` },
          { do: <>The second half: widen and narrow.</>, math: r`(768\cdot 3072 + 3072) + (3072\cdot 768 + 768) = 4\,722\,432` },
          { do: <>Two norms with 2 times 768 each.</>, math: r`3072` },
          { do: <>One block, and twelve of them.</>, math: r`7\,087\,872, \qquad 12\cdot 7\,087\,872 = 85\,054\,464` },
          { do: <>Add words, places, and the last norm with 1,536.</>, math: r`39\,383\,808 + 85\,054\,464 + 1536 = 124\,439\,808` },
        ]}
        check={<>The rule 12 L d&sup2; gives 84.9 million for the blocks, only 0.1% too little. The published number is 124 million. If you can do this count, no model card will frighten you.</>}
      />
    ),
  },
  {
    id: "cw-c2", band: 3,
    statement: <>In the last problem, the table of word vectors was used twice, at the input and at the output. How many weights would the model have if the output had a table of its own (without biases)? By how many percent would it be larger?</>,
    answer: r`163\,037\,184,\ \ 31.0`, verify: "163037184, 31.0",
    solution: (
      <Solve
        idea={<>The output layer has to give a score to every word of the vocabulary. So its table has the same shape as the table of word vectors, <strong>turned round</strong>. Using one for both saves one of the largest tables in the model.</>}
        steps={[
          { do: <>One more table.</>, math: r`50\,257\cdot 768 = 38\,597\,376` },
          { do: <>Added to the whole.</>, math: r`124\,439\,808 + 38\,597\,376 = 163\,037\,184` },
          { do: <>As a share of the old number.</>, math: r`\frac{38\,597\,376}{124\,439\,808} = 31.0\%` },
        ]}
        check={<>It&rsquo;s also sensible: the score of a word is then the dot product of the model&rsquo;s last vector with that word&rsquo;s own vector. The model says where it wants to go, and the nearest word wins. In very large models the saving is small, and many of them use two tables.</>}
      />
    ),
  },
  {
    id: "cw-c3", band: 3,
    statement: <>A model has 32 heads for queries, but only 8 sets of keys and values, each shared by 4 query heads. d is 4,096. How many weights do the four attention tables of a layer have, without biases? By what factor does the memory for keys and values shrink while writing?</>,
    answer: r`41\,943\,040,\ \ 4`, verify: "41943040, 4",
    solution: (
      <Solve
        idea={<>The queries and the output keep their full tables. Keys and values are made for <strong>8 heads instead of 32</strong>, so their tables are only a quarter as wide.</>}
        steps={[
          { do: <>Each head has 4096 : 32 = 128 numbers. Eight sets of keys have 1,024.</>, math: r`8\cdot 128 = 1024` },
          { do: <>Queries and output, full size.</>, math: r`2\cdot 4096^2 = 33\,554\,432` },
          { do: <>Keys and values, a quarter of the size.</>, math: r`2\cdot 4096\cdot 1024 = 8\,388\,608` },
          { do: <>Together, and the memory for each word.</>, math: r`41\,943\,040, \qquad \frac{4096}{1024} = 4` },
        ]}
        check={<>With full keys and values it would be 67,108,864, so 37.5% of the attention&rsquo;s weights are saved. But that isn&rsquo;t why it&rsquo;s done. It&rsquo;s done for the memory, which was the limit in the problem with the 4.29 GB. Now it&rsquo;s 1.07.</>}
      />
    ),
  },
  {
    id: "cw-c4", band: 3,
    statement: <>In a covered model, every word looks at itself and at everything before it. How many pairs are that for 10,000 words? If each word looks only at itself and the 255 before it, how many are left? How many times fewer?</>,
    answer: r`50\,005\,000,\ \ 2\,527\,360,\ \ 19.8`, verify: "50005000, 2527360, 19.8",
    solution: (
      <Solve
        idea={<>The full staircase is a triangle. With a <strong>window</strong> of 256, only a strip along the diagonal is left, with a small triangle missing at the start.</>}
        steps={[
          { do: <>The triangle.</>, math: r`\frac{10\,000\cdot 10\,001}{2} = 50\,005\,000` },
          { do: <>The strip, if every word had 256 to look at.</>, math: r`10\,000\cdot 256 = 2\,560\,000` },
          { do: <>The first 255 words have fewer. What&rsquo;s missing is a triangle.</>, math: r`255 + 254 + \dots + 1 = \frac{255\cdot 256}{2} = 32\,640` },
          { do: <>Subtract, and compare.</>, math: r`2\,527\,360, \qquad \frac{50\,005\,000}{2\,527\,360} = 19.8` },
        ]}
        check={<>For 100,000 words, it would be about 195 times fewer. The window grows with the length, the triangle with its square. The price: word 5,000 can&rsquo;t see word 1 directly any more. With several layers, news can still travel, 255 words for each layer.</>}
      />
    ),
  },
];
