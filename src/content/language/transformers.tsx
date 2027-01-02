import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Mixed set of the attention-and-transformers track. Recomputed in scripts/alg_cases/tfmix.py.
const r = String.raw;

export const TRANSFORMER_PROBLEMS: Problem[] = [
  {
    id: "tm-1", band: 1,
    statement: <>A word asks three others and gets the scores 1, 1 and <M>{r`1 + \ln 2`}</M>. Their values are 10, 20 and 40. What are the weights, and what comes out?</>,
    answer: r`\tfrac14,\ \tfrac14,\ \tfrac12,\ \ 27.5`, verify: "1/4, 1/4, 1/2, 27.5",
    solution: (
      <Solve
        idea={<>Only <strong>differences</strong> between scores count. So take away the same number from all of them, until the smallest is 0. Then softmax is easy.</>}
        steps={[
          { do: <>Take 1 away from every score.</>, math: r`0,\quad 0,\quad \ln 2` },
          { do: <>e to the scores, over their sum.</>, math: r`1,\ 1,\ 2 \ \to\ \tfrac14,\ \tfrac14,\ \tfrac12` },
          { do: <>Mix the values.</>, math: r`\tfrac14\cdot 10 + \tfrac14\cdot 20 + \tfrac12\cdot 40 = 2.5 + 5 + 20 = 27.5` },
        ]}
        check={<>Without the shift you&rsquo;d have e, e and 2e, and the e cancels. The result, 27.5, lies between 10 and 40 and above the plain mean of 23.3, because the largest value has the largest weight.</>}
      />
    ),
  },
  {
    id: "tm-2", band: 1, many: true,
    statement: <>Which of these jobs need the cover that hides later words?</>,
    options: opts(<>A model that completes what you&rsquo;re typing.</>, <>A model that marks all place names in finished letters.</>, <>The reader in a translator.</>, <>The writer in a translator, when it looks at its own words.</>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>Ask one question each time: when this model is <strong>used</strong>, are the later words there already? If they aren&rsquo;t, they must be hidden in training too, or it learns to rely on something it will never have.</>}
        choices={[
          <>Yes. What comes next hasn&rsquo;t been typed. In training it stands right there, so it has to be covered.</>,
          <>No. The letter is finished. What follows a name helps to recognise it.</>,
          <>No. The sentence to be translated is complete before the work starts, so every word may see every other.</>,
          <>Yes. It writes word by word, so its own later words don&rsquo;t exist yet. (When it looks across at the reader, nothing is covered.)</>,
        ]}
        right="A, D"
        check={<>The cover isn&rsquo;t about what the model is made of. It&rsquo;s about what will be there at the moment of use. The same rule decides whether a feature may go into a forecast.</>}
      />
    ),
  },
  {
    id: "tm-3", band: 1,
    statement: <>A decoder has d = 128, 4 blocks, a second half that&rsquo;s four times as wide, and a vocabulary of 2,000 pieces. Its table of words is used at the input and at the output. About how many weights has it, without biases, norms and marks for places?</>,
    answer: r`1\,042\,432`, verify: "1042432",
    solution: (
      <Solve
        idea={<>Two parts: <strong>12 d&sup2;</strong> for each block, and one row of d numbers for each word. A table that&rsquo;s used twice is counted once.</>}
        steps={[
          { do: <>One block.</>, math: r`12\cdot 128^2 = 196\,608` },
          { do: <>Four of them.</>, math: r`4\cdot 196\,608 = 786\,432` },
          { do: <>The words.</>, math: r`2000\cdot 128 = 256\,000` },
          { do: <>Together.</>, math: r`786\,432 + 256\,000 = 1\,042\,432` },
        ]}
        check={<>About a million, a quarter of it words. The number of heads wasn&rsquo;t given, and you didn&rsquo;t need it.</>}
      />
    ),
  },
  {
    id: "tm-4", band: 1,
    statement: <>The mark for place t is <M>{r`(\sin t\omega, \cos t\omega)`}</M> with <M>{r`\omega = \tfrac{\pi}{6}`}</M>. What are the marks for places 0 and 3? What&rsquo;s the dot product of the marks for places 2 and 5? And after how many places does this mark repeat?</>,
    answer: r`(0, 1),\ (1, 0),\ \ 0,\ \ 12`, verify: "0, 1, 1, 0, 0, 12",
    solution: (
      <Solve
        idea={<>One pair of numbers is a <strong>clock hand</strong>. Here it turns by <M>{r`\tfrac{\pi}{6}`}</M>, 30 degrees, for each place, just like the hour hand. And the dot product of two hands depends only on the angle between them.</>}
        steps={[
          { do: <>Place 0.</>, math: r`(\sin 0, \cos 0) = (0, 1)` },
          { do: <>Place 3: three times 30 degrees is a quarter turn.</>, math: r`\left(\sin\tfrac{\pi}{2}, \cos\tfrac{\pi}{2}\right) = (1, 0)` },
          { do: <>Places 2 and 5 are three places apart, so again a quarter turn.</>, math: r`\cos\left(3\cdot\tfrac{\pi}{6}\right) = 0` },
          { do: <>A full turn.</>, math: r`\frac{2\pi}{\pi/6} = 12` },
        ]}
        check={<>Places 0 and 12 have the same mark. That&rsquo;s why one hand isn&rsquo;t enough. A second one that turns more slowly tells noon from midnight.</>}
      />
    ),
  },
  {
    id: "tm-5", band: 1,
    statement: <>A model writes 100 words. How often is a key worked out in each layer if nothing is kept, and how often if keys and values are kept? What&rsquo;s the ratio?</>,
    answer: r`5050,\ \ 100,\ \ 50.5`, verify: "5050, 100, 50.5",
    solution: (
      <Solve
        idea={<>Without a memory, step n works out the keys of all n words that are there. That&rsquo;s a <strong>staircase</strong>. With a memory, each word is worked out once, when it comes.</>}
        steps={[
          { do: <>Add up the stairs.</>, math: r`1 + 2 + \dots + 100 = \frac{100\cdot 101}{2} = 5050` },
          { do: <>With the memory.</>, math: r`100` },
          { do: <>The ratio.</>, math: r`\frac{5050}{100} = 50.5` },
        ]}
        check={<>In general it&rsquo;s <M>{r`\tfrac{n+1}{2}`}</M> times as much: for 1,000 words already 500 times. The longer the text, the more the memory saves, and the larger it gets.</>}
      />
    ),
  },
  {
    id: "tm-6", band: 2,
    statement: <>The work of one layer is about <M>{r`2n^2d + 12nd^2`}</M>. For d = 256: at how many words do both parts cost the same? What share of the work are the pairs at n = 512?</>,
    answer: r`1536,\ \ 0.25`, verify: "1536, 0.25",
    solution: (
      <Solve
        idea={<>Set the two parts equal and cancel what they have in common. That gives a rule of thumb you can keep: <strong>n = 6d</strong>.</>}
        steps={[
          { do: <>Set equal, and divide both sides by 2nd.</>, math: r`2n^2d = 12nd^2 \iff n = 6d` },
          { do: <>For d = 256.</>, math: r`n = 6\cdot 256 = 1536` },
          { do: <>At n = 512, which is 2d, compare the parts.</>, math: r`\frac{2n^2d}{2n^2d + 12nd^2} = \frac{n}{n + 6d} = \frac{512}{512 + 1536} = \frac14` },
        ]}
        check={<>So for a text of 512 words, even a method that made the pairs completely free would save only a quarter. Before you speed something up, work out what share of the time it takes.</>}
      />
    ),
  },
  {
    id: "tm-7", band: 2,
    statement: <>Each word sees itself and the 7 words before it. How many layers does it take until word 50 can know something about word 1? And how many if the window has 25 words, itself included?</>,
    answer: r`7,\ \ 3`, verify: "7, 3",
    solution: (
      <Solve
        idea={<>In one layer, news travels at most as far as a word can look back: the window <strong>minus one</strong>. Count how many such jumps cover the distance.</>}
        steps={[
          { do: <>The distance from word 1 to word 50.</>, math: r`50 - 1 = 49` },
          { do: <>Jumps of 7.</>, math: r`\frac{49}{7} = 7` },
          { do: <>With 25 words in the window, jumps of 24, rounded up.</>, math: r`\left\lceil\frac{49}{24}\right\rceil = 3` },
        ]}
        check={<>&ldquo;Can know&rdquo; is all this says. The news has to be passed on by words that have no use for it themselves, seven times in a row, and the network has to learn that. One layer with a full view does it in one step.</>}
      />
    ),
  },
  {
    id: "tm-8", band: 2, many: true,
    statement: <>Your transformer has 12 blocks with the norm <em>after</em> each part. The loss stays exactly where it started. Which steps attack the likely cause?</>,
    options: opts(<>Move the norms in front of the parts.</>, <>Begin with a tiny step size and raise it slowly.</>, <>Use 16 heads instead of 8.</>, <>Collect more text.</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>The loss doesn&rsquo;t move <em>at all</em>, on the training text itself. So the model isn&rsquo;t learning too much or the wrong thing. The <strong>lesson doesn&rsquo;t arrive</strong>, or the first steps destroy more than they build.</>}
        choices={[
          <>Yes. With the norms beside the road, the slope has a clear way from the top to the bottom.</>,
          <>Yes. That&rsquo;s how the first transformers were made to work. Small first steps keep a touchy network from being thrown off before it has found its footing.</>,
          <>No. The number of heads changes who looks where, not whether the lesson gets through.</>,
          <>No. More text helps a model that learns its text by heart. This one doesn&rsquo;t learn anything.</>,
        ]}
        right="A, B"
        check={<>There&rsquo;s a test that costs one minute: train on a single batch, again and again. A healthy model learns it by heart. If yours can&rsquo;t, look for a fault in the machine, not in the data.</>}
      />
    ),
  },
  {
    id: "tm-9", band: 2,
    statement: <>A memory keeps the share a of itself at each step. How large must a be so that half is left after 100 steps? How much is left after 100 steps if a = 0.95?</>,
    answer: r`0.9931,\ \ 0.0059`, verify: "0.9931, 0.0059",
    solution: (
      <Solve
        idea={<>Steps multiply, so after n steps the share is <M>{"a^n"}</M>. To find a from a wished-for result, take the <strong>n-th root</strong>.</>}
        steps={[
          { do: <>Half after 100 steps.</>, math: r`a^{100} = \tfrac12 \iff a = 0.5^{1/100} = 0.9931` },
          { do: <>With 0.95.</>, math: r`0.95^{100} = 0.0059` },
        ]}
        check={<>A rule of thumb: a share of <M>{r`1 - \tfrac1m`}</M> lasts for about m steps, in the sense that a third is left then. 0.95 is <M>{r`1 - \tfrac1{20}`}</M>, so it lasts for about 20 steps, and 100 is five times that.</>}
      />
    ),
  },
  {
    id: "tm-10", band: 2,
    statement: <>A mixture of experts has 16 experts with 50 million weights each, and 200 million weights for everything else. Two experts are asked for each word. How many weights has the model, how many work on one word, and what share is that?</>,
    answer: r`1\,000,\ \ 300,\ \ 0.3 \text{ (in millions)}`, verify: "1000, 300, 0.3",
    solution: (
      <Solve
        idea={<>Everything outside the experts is always at work. Only the experts take turns. So add the <strong>fixed part</strong> in both counts.</>}
        steps={[
          { do: <>All weights, in millions.</>, math: r`16\cdot 50 + 200 = 1000` },
          { do: <>At work for one word.</>, math: r`2\cdot 50 + 200 = 300` },
          { do: <>The share.</>, math: r`\frac{300}{1000} = 0.3` },
        ]}
        check={<>&ldquo;Two of sixteen&rdquo; sounds like an eighth. It&rsquo;s 30%, because the fixed part doesn&rsquo;t sleep. With 2 bytes for each number, the model needs 2 GB of memory and works about as fast as one of 0.6 GB.</>}
      />
    ),
  },
  {
    id: "tm-11", band: 2,
    statement: <>Two heads bring home <M>{r`a`}</M> and <M>{r`b`}</M>, each 0 or 1. A small network with two hidden units works out <M>{r`h_1 = \max(0, a + b)`}</M> and <M>{r`h_2 = \max(0, a + b - 1)`}</M>, and then <M>{r`y = h_1 - 2h_2`}</M>. What&rsquo;s y for the four cases (0,0), (0,1), (1,0), (1,1)?</>,
    answer: r`0,\ 1,\ 1,\ 0`, verify: "0, 1, 1, 0",
    solution: (
      <Solve
        idea={<>Go through the four cases in a small table. The second unit is <strong>asleep</strong> until both inputs are 1. That&rsquo;s the bend.</>}
        steps={[
          { do: <>Both 0.</>, math: r`h_1 = 0,\ h_2 = 0 \ \to\ y = 0` },
          { do: <>One of them is 1, in either order.</>, math: r`h_1 = 1,\ h_2 = 0 \ \to\ y = 1` },
          { do: <>Both are 1.</>, math: r`h_1 = 2,\ h_2 = 1 \ \to\ y = 2 - 2 = 0` },
        ]}
        check={<>y is 1 exactly when a and b differ. A single weighted sum of a and b can&rsquo;t do that. So this is what the second half of a block is for: attention fetched a and b, and here something is <em>concluded</em> from them.</>}
      />
    ),
  },
  {
    id: "tm-12", band: 2,
    statement: <>Queries and keys have 2 numbers and are turned by 90&deg; for each place. A query <M>{r`(1, 0)`}</M> stands at place 3, and a key <M>{r`(1, 0)`}</M> at place 1. What are the two after turning (counter-clockwise), and what&rsquo;s their dot product? What would it be if both stood 40 places further on?</>,
    answer: r`(0, -1),\ (0, 1),\ \ -1,\ \ -1`, verify: "0, -1, 0, 1, -1, -1",
    solution: (
      <Solve
        idea={<>Turning keeps lengths. The dot product after turning depends only on the <strong>difference</strong> of the two angles, so only on how far apart the places are.</>}
        steps={[
          { do: <>The query: three quarter turns, 270 degrees.</>, math: r`(1, 0) \to (0, 1) \to (-1, 0) \to (0, -1)` },
          { do: <>The key: one quarter turn.</>, math: r`(1, 0) \to (0, 1)` },
          { do: <>The dot product.</>, math: r`0\cdot 0 + (-1)\cdot 1 = -1` },
          { do: <>40 places are 10 full turns, and in any case both are turned by the same amount more.</>, math: r`-1` },
        ]}
        check={<>Two places apart are 180 degrees here, so two arrows that agreed now point against each other. Real models use many pairs with small angles, so that near places change little and far places more.</>}
      />
    ),
  },
  {
    id: "tm-13", band: 3,
    statement: <>A reader has read 12 words, and a writer has written 8. Both work with d = 64 and 4 heads. For the look across, how many scores are worked out, over all heads? What does each head divide them by? And how many numbers come out for the writer?</>,
    answer: r`384,\ \ 4,\ \ 512`, verify: "384, 4, 512",
    solution: (
      <Solve
        idea={<>Queries come from the writer, keys from the reader, so the table is <strong>8 by 12</strong>. The heads share out the 64 numbers.</>}
        steps={[
          { do: <>One table for each head.</>, math: r`4\cdot 8\cdot 12 = 384` },
          { do: <>Each head has 64 : 4 = 16 numbers. Divide by the root of that.</>, math: r`\sqrt{16} = 4` },
          { do: <>One vector of 64 numbers for each word of the writer.</>, math: r`8\cdot 64 = 512` },
        ]}
        check={<>The 12 has disappeared from the result. That&rsquo;s why the two texts may have any lengths. And it&rsquo;s why the reader works only once: its keys and values stay the same for all words of the writer.</>}
      />
    ),
  },
  {
    id: "tm-14", band: 3,
    statement: <>Without softmax, attention is <M>{r`(QK^{\top})V`}</M> with tables of n by d. How many multiplications does it take as written, and how many as <M>{r`Q(K^{\top}V)`}</M>? Take n = 10,000 and d = 50. How many times fewer?</>,
    answer: r`10^{10},\ \ 5\cdot 10^{7},\ \ 200`, verify: "10000000000, 50000000, 200",
    solution: (
      <Solve
        idea={<>Multiplying an a by b table with a b by c table takes <strong>a &middot; b &middot; c</strong> multiplications. The brackets decide which table stands in the middle: a huge one, n by n, or a tiny one, d by d.</>}
        steps={[
          { do: <>As written: first n by n, then times V.</>, math: r`n\cdot d\cdot n + n\cdot n\cdot d = 2n^2d = 10^{10}` },
          { do: <>The other way: first d by d, then Q times it.</>, math: r`d\cdot n\cdot d + n\cdot d\cdot d = 2nd^2 = 5\cdot 10^7` },
          { do: <>The ratio is n over d.</>, math: r`\frac{2n^2d}{2nd^2} = \frac{n}{d} = 200` },
        ]}
        check={<>For n = d, both cost the same, and for short texts the second way is even dearer. What keeps ordinary attention from using it is the softmax between Q and K. It has to see the n by n table.</>}
      />
    ),
  },
  {
    id: "tm-15", band: 3,
    statement: <>A model for 100 languages gives 1,000 readers an answer at the same time. It has 40 layers, d = 5,120, and texts of 2,000 words, with 2 bytes for each number. How many gigabytes do keys and values take for one reader? For all? And if every 8 query heads share one set of keys and values?</>,
    answer: r`1.64,\ \ 1638,\ \ 205`, verify: "1.6384, 1638.4, 204.8",
    solution: (
      <Solve
        idea={<>For every word it has read, the model keeps <strong>two vectors in every layer</strong>, a key and a value. Work that out for one reader, then multiply by the number of readers, and divide by what&rsquo;s shared. The number of languages has nothing to do with it.</>}
        steps={[
          { do: <>One reader: two vectors for each word in each layer.</>, math: r`2\cdot 40\cdot 2000\cdot 5120\cdot 2 = 1.638\cdot 10^9 \text{ bytes}` },
          { do: <>In gigabytes, and for a thousand readers.</>, math: r`1.638\ \text{GB}, \qquad 1638\ \text{GB}` },
          { do: <>Shared by eight, the keys and values are an eighth as long.</>, math: r`\frac{1638}{8} = 205\ \text{GB}` },
        ]}
        check={<>The weights of such a model, about <M>{r`12\cdot 40\cdot 5120^2 = 1.26\cdot 10^{10}`}</M>, so 12.6 billion, take 25 GB. So without sharing, the memory for the texts would be 65 times as large as the model. That&rsquo;s why people work so hard on this one number.</>}
      />
    ),
  },
  {
    id: "tm-16", band: 3, many: true,
    statement: <>Somebody wants to replace a well-working GRU by a transformer. Which of these are good reasons?</>,
    options: opts(<>The texts are long, the clue may stand anywhere, and there&rsquo;s a graphics card for training.</>, <>A transformer always needs fewer weights.</>, <>There&rsquo;s a trained model for a similar job that can be taken over.</>, <>The device has very little memory and must answer after every incoming value, for days.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Think of what each of the two is <strong>good at</strong>. Attention: direct looks and side-by-side training. Recurrence: a small memory of fixed size, for as long as you like.</>}
        choices={[
          <>Yes. Direct looks make distant clues as easy to find as near ones, and a graphics card can use the work that lies side by side.</>,
          <>No. It has 12 d&sup2; for each block, and a GRU of the same width about 6 d&sup2;. Which one needs fewer for the same quality has to be measured.</>,
          <>Yes, and it&rsquo;s often the best reason. Most finished models are transformers, and starting from one saves nearly all the data and all the training.</>,
          <>No. That&rsquo;s the home ground of the GRU: one state, the same size on the first day and on the hundredth.</>,
        ]}
        right="A, C"
        check={<>&ldquo;Everybody uses transformers now&rdquo; isn&rsquo;t on the list. What counts is what <em>your</em> data, your device and your deadline ask for, and a comparison on your own test set.</>}
      />
    ),
  },
];
