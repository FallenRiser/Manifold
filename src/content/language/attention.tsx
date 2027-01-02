import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for attention-and-transformers/attention-by-hand. Recomputed in scripts/alg_cases/attn.py.
const r = String.raw;

export const ATTENTION_PROBLEMS: Problem[] = [
  {
    id: "at-a1", band: 1,
    statement: <>Three words have the scores <M>0</M>, <M>{r`\ln 3`}</M> and <M>{r`\ln 4`}</M>. What are their three weights? Their values are 8, 16 and 0. What comes out?</>,
    answer: r`\tfrac18,\ \tfrac38,\ \tfrac12,\ \ 7`, verify: "1/8, 3/8, 1/2, 7",
    solution: (
      <Solve
        idea={<>Attention is a <strong>weighted mean</strong>. The scores say who matters, softmax turns them into shares that add up to 1, and then every value is counted with its share. Logarithms as scores make the first part easy, because e undoes them.</>}
        steps={[
          { do: <>Raise e to each score.</>, math: r`e^0 = 1,\qquad e^{\ln 3} = 3,\qquad e^{\ln 4} = 4` },
          { do: <>Divide by the sum, which is 8.</>, math: r`\tfrac18,\quad \tfrac38,\quad \tfrac48` },
          { do: <>Multiply each value by its share and add.</>, math: r`\tfrac18\cdot 8 + \tfrac38\cdot 16 + \tfrac12\cdot 0 = 1 + 6 + 0 = 7` },
        ]}
        check={<>The result has to lie between the smallest and the largest value, 0 and 16. It does. Notice that the word with the largest weight has the value 0. It still matters: it pulls the result down.</>}
      />
    ),
  },
  {
    id: "at-a2", band: 1,
    statement: <>A query <M>{r`q = (1, 2)`}</M> meets three keys: <M>{r`(2, 0)`}</M>, <M>{r`(0, 1)`}</M> and <M>{r`(1, 1)`}</M>. What are the three scores, if a score is a plain dot product?</>,
    answer: r`2,\ \ 2,\ \ 3`, verify: "2, 2, 3",
    solution: (
      <Solve
        idea={<>The <strong>dot product</strong> measures how well two arrows agree: multiply number by number, then add. A large result means the key offers what the query is asking for.</>}
        steps={[
          { do: <>The first key.</>, math: r`1\cdot 2 + 2\cdot 0 = 2` },
          { do: <>The second key.</>, math: r`1\cdot 0 + 2\cdot 1 = 2` },
          { do: <>The third key.</>, math: r`1\cdot 1 + 2\cdot 1 = 3` },
        ]}
        check={<>The third key wins, although neither of its numbers is the largest. It has a bit of both things that the query wants. The first two are level, so they&rsquo;ll get exactly the same weight, although they&rsquo;re quite different.</>}
      />
    ),
  },
  {
    id: "at-a3", band: 1, many: true,
    statement: <>What&rsquo;s always true of the output of attention?</>,
    options: opts(<>The weights add up to 1.</>, <>If all scores are equal, the output is the plain mean of the values.</>, <>A word with score 0 gets the weight 0.</>, <>For each number of the output, the result lies between the smallest and the largest of that number among the values.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>All four follow from two facts: softmax gives <strong>positive shares that add up to 1</strong>, and the output is the mean of the values with these shares.</>}
        choices={[
          <>True. Every power of e is divided by the sum of all of them.</>,
          <>True. Equal scores give equal shares, and a mean with equal shares is the ordinary mean.</>,
          <>False. <M>{r`e^0 = 1`}</M>, not 0. Among scores of &minus;5 and &minus;8, a 0 even gets nearly everything. Only the <em>differences</em> between scores count.</>,
          <>True. A mean with positive shares can&rsquo;t leave the range of what it&rsquo;s made of. So attention can mix and pick, but it can&rsquo;t make anything larger.</>,
        ]}
        right="A, B, D"
        check={<>To switch a word off completely, its score has to be minus infinity. Programs write &minus;1,000,000,000 for that. You&rsquo;ll need it when a model mustn&rsquo;t look ahead.</>}
      />
    ),
  },
  {
    id: "at-a4", band: 1,
    statement: <>Queries and keys have 16 numbers. A raw score is 12. What&rsquo;s the scaled score? And if queries and keys have 64 random numbers with mean 0 and variance 1, what&rsquo;s the typical size (standard deviation) of a raw score?</>,
    answer: r`3,\ \ 8`, verify: "3, 8",
    solution: (
      <Solve
        idea={<>A raw score is a sum of d products. The more there are, the larger the sum tends to be. Its typical size grows like <M>{r`\sqrt d`}</M>, so <strong>dividing by <M>{r`\sqrt d`}</M></strong> brings it back to about 1.</>}
        steps={[
          { do: <>The root of 16 is 4.</>, math: r`\frac{12}{\sqrt{16}} = \frac{12}{4} = 3` },
          { do: <>For random numbers, each product has mean 0 and variance 1, and variances add up.</>, math: r`\text{variance} = 64\cdot 1 = 64` },
          { do: <>The standard deviation is its root.</>, math: r`\sqrt{64} = 8` },
        ]}
        check={<>Scores of the size 8 are dangerous for softmax: <M>{r`e^8 \approx 2981`}</M>. One word would take nearly everything, just by chance, before anything has been learned.</>}
      />
    ),
  },
  {
    id: "at-a5", band: 1,
    statement: <>7 words ask, 9 words answer, and every vector has 64 numbers. How many scores are worked out? And how many numbers come out in the end?</>,
    answer: r`63,\ \ 448`, verify: "63, 448",
    solution: (
      <Solve
        idea={<>Every asking word is compared with every answering word: that&rsquo;s a <strong>table</strong> of scores. And every asking word gets one output vector, whatever the number of words it looked at.</>}
        steps={[
          { do: <>One score for each pair.</>, math: r`7\cdot 9 = 63` },
          { do: <>One output for each asking word, with 64 numbers.</>, math: r`7\cdot 64 = 448` },
        ]}
        check={<>As shapes: (7, 64) times (64, 9) gives (7, 9), and (7, 9) times (9, 64) gives (7, 64). The 9 has disappeared. That&rsquo;s why the same weights work for a text of 9 words and for one of 900.</>}
      />
    ),
  },
  {
    id: "at-b1", band: 2,
    statement: <>All vectors for scoring have 4 numbers. The query is <M>{r`(2, 0, 0, 0)`}</M>. The keys are <M>{r`(\ln 3, 5, 1, 0)`}</M> and <M>{r`(0, 1, 1, 1)`}</M>, and their values <M>{r`(4, 0)`}</M> and <M>{r`(0, 8)`}</M>. Work out scaled dot-product attention: the two weights, then the output.</>,
    answer: r`\tfrac34,\ \tfrac14,\ \ (3,\ 2)`, verify: "3/4, 1/4, 3, 2",
    solution: (
      <Solve
        idea={<>Always the same five moves: <strong>dot products, divide, e, shares, mean</strong>. The keys decide the weights. The values come in only at the last move.</>}
        steps={[
          { do: <>Dot products. Only the first number of the query isn&rsquo;t 0, so only the first number of each key counts.</>, math: r`2\ln 3, \qquad 0` },
          { do: <>Divide by the root of 4.</>, math: r`\ln 3, \qquad 0` },
          { do: <>e to the power of it, then divide by the sum 4.</>, math: r`3,\ 1 \ \to\ \tfrac34,\ \tfrac14` },
          { do: <>The mean of the values.</>, math: r`\tfrac34(4, 0) + \tfrac14(0, 8) = (3, 0) + (0, 2) = (3, 2)` },
        ]}
        check={<>The 5 in the first key looks impressive and changes nothing, because the query has a 0 there. It didn&rsquo;t ask for that. A key can offer many things. The query decides which of them count.</>}
      />
    ),
  },
  {
    id: "at-b2", band: 2,
    statement: <>Two words have the scores 0 and <M>{r`\ln 4`}</M>. What&rsquo;s the weight of the second? What does it become if all scores are doubled, and if they&rsquo;re halved?</>,
    answer: r`\tfrac45,\ \ \tfrac{16}{17},\ \ \tfrac23`, verify: "4/5, 16/17, 2/3",
    solution: (
      <Solve
        idea={<>Doubling a logarithm <strong>squares</strong> the number inside, halving takes the <strong>root</strong>. So stretching the scores makes the choice sharper, and shrinking them makes it softer.</>}
        steps={[
          { do: <>As they are.</>, math: r`\frac{4}{1 + 4} = \frac45` },
          { do: <>Doubled: twice ln 4 is ln 16.</>, math: r`\frac{16}{1 + 16} = \frac{16}{17} = 0.94` },
          { do: <>Halved: half of ln 4 is ln 2.</>, math: r`\frac{2}{1 + 2} = \frac23` },
        ]}
        check={<>Go to the limits. With scores multiplied by a thousand, the second word gets everything: a hard choice. Multiplied by 0, each gets one half: no choice at all. The same dial is called <em>temperature</em> when a language model picks its next word.</>}
      />
    ),
  },
  {
    id: "at-b3", band: 2,
    statement: <>By how much must one score be larger than the other, so that its word gets 99% of the weight, if there are only two words? And if there are ten, with the other nine all at the same score?</>,
    answer: r`4.60,\ \ 6.79`, verify: "4.595, 6.792",
    solution: (
      <Solve
        idea={<>Look at the <strong>ratio</strong> of what the winner has to what everybody else has together: 99 to 1. A difference of scores becomes a ratio of weights by way of e.</>}
        steps={[
          { do: <>Two words: the ratio is e to the difference.</>, math: r`e^{\Delta} = \frac{0.99}{0.01} = 99 \iff \Delta = \ln 99 = 4.595` },
          { do: <>Ten words: nine others share the 1%, so all nine powers of e stand on the other side.</>, math: r`\frac{e^{\Delta}}{9} = 99 \iff \Delta = \ln 891 = 6.792` },
        ]}
        check={<>The difference needed grows with the logarithm of the number of words. For 1,000 words it&rsquo;s <M>{r`\ln(999\cdot 99) = 11.5`}</M>. So the longer the text, the louder a query has to shout to get a clear answer. That&rsquo;s one reason why very long texts are hard, even for models that can see all of them.</>}
      />
    ),
  },
  {
    id: "at-b4", band: 2, many: true,
    statement: <>Why are the scores divided by <M>{r`\sqrt d`}</M>?</>,
    options: opts(<>Because otherwise the weights wouldn&rsquo;t add up to 1.</>, <>Because raw scores get larger as the vectors get longer.</>, <>Because softmax with very large scores puts nearly everything on one word, and there its slope is nearly 0.</>, <>Because it saves multiplications.</>),
    verify: "B, C",
    solution: (
      <Solve
        idea={<>Follow the chain: longer vectors, larger dot products, sharper softmax, <strong>smaller slopes</strong>, slower learning. The division breaks the chain at its first link.</>}
        choices={[
          <>False. Softmax always gives shares that add up to 1, whatever goes in.</>,
          <>True. A sum of d products of random numbers has a typical size of <M>{r`\sqrt d`}</M>. For d = 1024 that&rsquo;s 32.</>,
          <>True. The slope of a weight a is <M>{r`a(1 - a)`}</M>. If a is nearly 1 or nearly 0, that&rsquo;s nearly 0. Then the network can&rsquo;t learn to look somewhere else.</>,
          <>False. It costs a little, because there&rsquo;s one more division for each score. It&rsquo;s done for the learning, not for the speed.</>,
        ]}
        right="B, C"
        check={<>Try d = 4: the root is 2, and hardly anything changes. That&rsquo;s why small examples run fine without it. The trouble starts with long vectors, and the division is there so that you don&rsquo;t have to think about it.</>}
      />
    ),
  },
  {
    id: "at-b5", band: 2,
    statement: <>If the score of a word goes up a little, its weight a grows with the slope <M>{r`a(1 - a)`}</M>. How large is that slope at a = 0.5, and at a = 0.99? How many times slower does the second one learn?</>,
    answer: r`0.25,\ \ 0.0099,\ \ 25.3`, verify: "0.25, 0.0099, 25.3",
    solution: (
      <Solve
        idea={<>The slope says how much a small push on the score moves the weight. Where softmax has already made up its mind, a push moves <strong>hardly anything</strong>.</>}
        steps={[
          { do: <>Undecided.</>, math: r`0.5\cdot 0.5 = 0.25` },
          { do: <>Nearly decided.</>, math: r`0.99\cdot 0.01 = 0.0099` },
          { do: <>The ratio.</>, math: r`\frac{0.25}{0.0099} = 25.3` },
        ]}
        check={<>At a = 0.01 the slope is just as small as at 0.99, because the formula treats a and 1 &minus; a alike. So a word that&rsquo;s wrongly ignored has the same trouble: it can hardly tell anybody that it should have been looked at.</>}
      />
    ),
  },
  {
    id: "at-c1", band: 3,
    statement: <>Queries and keys all have length 1. Two keys have the dot products 0.8 and 0.5 with the query. How far is the first key from the query, as a distance? The scores are divided by a temperature of 0.1. How many times as much weight does the first key get as the second?</>,
    answer: r`0.632,\ \ 20.1`, verify: "0.632, 20.1",
    solution: (
      <Solve
        idea={<>For arrows of length 1, a dot product and a distance say the same thing: <M>{r`|q - k|^2 = 2 - 2\,q\cdot k`}</M>. So attention looks at the <strong>nearest neighbours</strong>, softly. And a ratio of weights depends only on the difference of the scores.</>}
        steps={[
          { do: <>Work out the square of the distance.</>, math: r`|q - k|^2 = |q|^2 - 2\,q\cdot k + |k|^2 = 1 - 1.6 + 1 = 0.4` },
          { do: <>Take the root.</>, math: r`\sqrt{0.4} = 0.632` },
          { do: <>The scores after dividing by the temperature.</>, math: r`\frac{0.8}{0.1} = 8, \qquad \frac{0.5}{0.1} = 5` },
          { do: <>The ratio of the weights.</>, math: r`e^{8 - 5} = e^3 = 20.1` },
        ]}
        check={<>With a temperature of 1, the ratio would be only <M>{r`e^{0.3} = 1.35`}</M>. Arrows of length 1 have dot products between &minus;1 and 1, and that&rsquo;s too little for a clear choice. So models that use them need a small temperature, and often learn it.</>}
      />
    ),
  },
  {
    id: "at-c2", band: 3,
    statement: <>Queries have 100 random numbers with mean 0 and variance 4, keys have mean 0 and variance 1, all independent. What&rsquo;s the standard deviation of a raw score? And after dividing by <M>{r`\sqrt d`}</M>?</>,
    answer: r`20,\ \ 2`, verify: "20, 2",
    solution: (
      <Solve
        idea={<>For independent numbers with mean 0, the variance of a <strong>product</strong> is the product of the variances. And the variance of a <strong>sum</strong> is the sum of the variances.</>}
        steps={[
          { do: <>One product.</>, math: r`4\cdot 1 = 4` },
          { do: <>The sum of 100 of them.</>, math: r`100\cdot 4 = 400 \ \Rightarrow\ \text{standard deviation } 20` },
          { do: <>Divide by the root of 100.</>, math: r`\frac{20}{10} = 2` },
        ]}
        check={<>The division takes care of the length d, not of the size of the numbers. If training makes the queries larger, the scores grow, and the choice gets sharper. That&rsquo;s intended: it&rsquo;s how a head learns to be decided. Only the <em>start</em> should be soft.</>}
      />
    ),
  },
  {
    id: "at-c3", band: 3,
    statement: <>A word looks at 16 words with equal scores. What weight does each get? Now one of the scores is raised by <M>{r`\ln 15`}</M>. What&rsquo;s its weight? By how much would you have to raise it for a weight of 0.9?</>,
    answer: r`\tfrac1{16},\ \ \tfrac12,\ \ \ln 135`, verify: "1/16, 1/2, 4.905",
    solution: (
      <Solve
        idea={<>Set the equal scores to 0. That&rsquo;s allowed, because only differences count. Then each of them contributes <strong>1</strong> to the sum, and the raised one contributes e to its raise.</>}
        steps={[
          { do: <>All equal.</>, math: r`\frac{1}{16}` },
          { do: <>One raised by ln 15, fifteen others at 1.</>, math: r`\frac{15}{15 + 15} = \frac12` },
          { do: <>For 0.9, the raised one must be nine times as large as the other fifteen together.</>, math: r`e^{\Delta} = 9\cdot 15 = 135 \ \Rightarrow\ \Delta = \ln 135 = 4.905` },
        ]}
        check={<>Put it back in: <M>{r`135/(135 + 15) = 0.9`}</M>. In general, against m others at 0, a weight of a takes <M>{r`\Delta = \ln\frac{a\,m}{1 - a}`}</M>. That one line answers every question of this kind.</>}
      />
    ),
  },
  {
    id: "at-c4", band: 3,
    statement: <>Every place in a text has a key of its own: a 1 at its own number and 0 elsewhere. A query is 5 times the key of place 3. No scaling. What weight does place 3 get in a text of 8 words? And in one of 101 words?</>,
    answer: r`0.955,\ \ 0.597`, verify: "0.955, 0.597",
    solution: (
      <Solve
        idea={<>The query has a dot product of 5 with the right key and <strong>0 with all others</strong>. So this is &ldquo;one against many&rdquo; again, and the many get stronger as the text grows.</>}
        steps={[
          { do: <>The winner has e to the 5.</>, math: r`e^5 = 148.4` },
          { do: <>Eight words: seven others with 1 each.</>, math: r`\frac{148.4}{148.4 + 7} = 0.955` },
          { do: <>101 words: a hundred others.</>, math: r`\frac{148.4}{148.4 + 100} = 0.597` },
        ]}
        check={<>Same query, same key, and the look gets blurred only because more words are standing around. If a model was trained on short texts and has learned a strength of 5, that&rsquo;s fine there and not enough for long ones. It&rsquo;s one of the reasons why models get worse on texts longer than those they were trained on.</>}
      />
    ),
  },
];
