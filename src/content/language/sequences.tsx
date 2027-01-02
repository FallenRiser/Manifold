import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Mixed set of the recurrent-networks track. Recomputed in scripts/alg_cases/seqmix.py.
const r = String.raw;

export const SEQUENCE_PROBLEMS: Problem[] = [
  {
    id: "rm-1", band: 1,
    statement: <>You mark where the words end in a text without spaces. There are 10 true ends. You mark 12 places, and 9 of them are right. What are your precision, your recall and your F1?</>,
    answer: r`0.75,\ \ 0.9,\ \ 0.818`, verify: "0.75, 0.9, 0.818",
    solution: (
      <Solve
        idea={<>Two questions. Of the places you marked, how many are right? That&rsquo;s <strong>precision</strong>. Of the true ends, how many did you find? That&rsquo;s <strong>recall</strong>. F1 joins them into one number that&rsquo;s only high if both are.</>}
        steps={[
          { do: <>Precision: right ones out of the marked ones.</>, math: r`\frac{9}{12} = 0.75` },
          { do: <>Recall: right ones out of the true ones.</>, math: r`\frac{9}{10} = 0.9` },
          { do: <>F1: twice the hits, over marked plus true.</>, math: r`\frac{2\cdot 9}{12 + 10} = \frac{18}{22} = 0.818` },
        ]}
        check={<>F1 lies between the two and closer to the smaller one. Why not simply count the letters that were labelled right? Because most letters aren&rsquo;t the end of a word. A lazy model that never marks anything would get about 80% of the letters right, and an F1 of 0.</>}
      />
    ),
  },
  {
    id: "rm-2", band: 1,
    statement: <>A series reads 20, 22, 21, 25. The laziest forecast says: next time will be the same as now. It makes three forecasts here. What&rsquo;s its root mean squared error?</>,
    answer: r`2.65`, verify: "2.65",
    solution: (
      <Solve
        idea={<>Write down what was forecast and what came. Then the errors, their squares, the <strong>mean</strong> of the squares, and at the end the root, so that the result is in the unit of the series again.</>}
        steps={[
          { do: <>Forecast and truth for the three later values.</>, math: r`20\to 22,\qquad 22\to 21,\qquad 21\to 25` },
          { do: <>The errors.</>, math: r`2,\quad -1,\quad 4` },
          { do: <>Squares, and their mean.</>, math: r`\frac{4 + 1 + 16}{3} = 7` },
          { do: <>The root.</>, math: r`\sqrt7 = 2.65` },
        ]}
        check={<>The mean size of the errors, without squares, is <M>{r`7/3 = 2.33`}</M>. The root of the squares is larger, because it counts the miss of 4 extra. Before you show anybody a network, show this number. If the network isn&rsquo;t clearly below it, there&rsquo;s nothing to show.</>}
      />
    ),
  },
  {
    id: "rm-3", band: 1,
    statement: <>A right answer has the words &ldquo;the small dog sleeps&rdquo;. A model writes &ldquo;the dog sleeps the&rdquo;. What share of its single words is found in the right answer, if each may be counted only as often as it stands there? And what share of its pairs?</>,
    answer: r`\tfrac34,\ \ \tfrac13`, verify: "3/4, 1/3",
    solution: (
      <Solve
        idea={<>Go through what the <strong>model</strong> wrote, piece by piece, and tick off the pieces that are in the right answer. A word that was ticked off is used up. Otherwise a model could write &ldquo;the the the the&rdquo; and get full marks.</>}
        steps={[
          { do: <>Single words: the, dog, sleeps are found. The second <em>the</em> isn&rsquo;t, because the right answer has only one.</>, math: r`\frac34` },
          { do: <>The model&rsquo;s pairs.</>, math: r`\text{the dog},\quad \text{dog sleeps},\quad \text{sleeps the}` },
          { do: <>The pairs of the right answer.</>, math: r`\text{the small},\quad \text{small dog},\quad \text{dog sleeps}` },
          { do: <>Only one of the three is in both.</>, math: r`\frac13` },
        ]}
        check={<>Longer pieces are harder to hit: 3/4, then 1/3. The next one, triples, gives 0 of 2, and with a 0 among its factors the whole BLEU score is 0. That&rsquo;s why it isn&rsquo;t used for single short sentences, only for many together.</>}
      />
    ),
  },
  {
    id: "rm-4", band: 1, many: true,
    statement: <>For which jobs may a network read the text from both sides?</>,
    options: opts(<>Guessing the next word while somebody types.</>, <>Marking all names in a finished document.</>, <>Deciding whether a finished review is friendly.</>, <>Switching off a machine as soon as its noise sounds wrong.</>),
    verify: "B, C",
    solution: (
      <Solve
        idea={<>A reader from the right starts at the <strong>end</strong>. So one question decides: when the answer is needed, is the end already there?</>}
        choices={[
          <>No. The words to the right don&rsquo;t exist yet. In training they do, and that&rsquo;s the danger: the network would learn to copy the next word from the right, and would be useless later.</>,
          <>Yes. The document is finished. Whether &ldquo;May&rdquo; is a month or a person is often decided by what comes after it.</>,
          <>Yes. The review is there from beginning to end before you ask.</>,
          <>No. &ldquo;As soon as&rdquo; means that you can&rsquo;t wait for the end. You could read a short stretch ahead and accept that delay, but not the whole recording.</>,
        ]}
        right="B, C"
        check={<>If a model is suspiciously perfect at guessing the next step, check whether it can see it. That&rsquo;s one of the most frequent mistakes with sequences, and reading both ways is the usual way to make it.</>}
      />
    ),
  },
  {
    id: "rm-5", band: 1,
    statement: <>A translator gets each word right with a chance of 0.95, if everything before it was right. A sentence has 12 words. What&rsquo;s the chance that the whole sentence is right? How good would each word have to be for 90% whole sentences?</>,
    answer: r`0.540,\ \ 0.9913`, verify: "0.540, 0.9913",
    solution: (
      <Solve
        idea={<>The sentence is right only if the first word is right <strong>and</strong> the second <strong>and</strong> so on. Chances joined by &ldquo;and&rdquo;, each given the ones before, are multiplied.</>}
        steps={[
          { do: <>Twelve times the same factor.</>, math: r`0.95^{12} = 0.540` },
          { do: <>For the second question, undo the power with a twelfth root.</>, math: r`p^{12} = 0.9 \iff p = 0.9^{1/12} = 0.9913` },
        ]}
        check={<>From 95% to 99.13% for a word looks like a small step. It means making one mistake in 115 words instead of one in 20. That&rsquo;s why &ldquo;95% of words right&rdquo; and &ldquo;about half of the sentences wrong&rdquo; describe the same translator.</>}
      />
    ),
  },
  {
    id: "rm-6", band: 2,
    statement: <>A writer chooses its first word: <em>A</em> with 0.6 or <em>B</em> with 0.4. After A, the best second word has 0.5 and the best third 0.4. After B, it&rsquo;s 0.9 and 0.9. How likely is the sentence that greedy search writes, and how likely the one that a beam of 2 finds? (No other words matter.)</>,
    answer: r`0.12,\ \ 0.324`, verify: "0.12, 0.324",
    solution: (
      <Solve
        idea={<>The chance of a sentence is the <strong>product</strong> along its path. Greedy looks at one step only. A beam of 2 keeps the two best beginnings, so it can still change its mind.</>}
        steps={[
          { do: <>Greedy takes A, because 0.6 is more than 0.4, and has to go on from there.</>, math: r`0.6\cdot 0.5\cdot 0.4 = 0.12` },
          { do: <>The beam keeps both. After the second word, they stand like this.</>, math: r`A:\ 0.6\cdot 0.5 = 0.30, \qquad B:\ 0.4\cdot 0.9 = 0.36` },
          { do: <>B has overtaken. After the third word.</>, math: r`A:\ 0.30\cdot 0.4 = 0.12, \qquad B:\ 0.36\cdot 0.9 = 0.324` },
        ]}
        check={<>The better sentence is 2.7 times as likely, and greedy threw it away at the first word. A beam looks at only a little more: two paths instead of one. It&rsquo;s still no guarantee. With a width of 2, the third-best beginning is gone for good.</>}
      />
    ),
  },
  {
    id: "rm-7", band: 2,
    statement: <>Two finished sentences. The first has 2 words with chances 0.5 and 0.5. The second has 5 words with 0.7 each. Which one wins if you compare the chance of the whole sentence? And which one if you compare the mean of the logarithms for each word? Give the chance of the whole for both, then the winner by the mean.</>,
    answer: r`0.25,\ \ 0.168,\ \ \text{the second}`, verify: "0.25, 0.168, 2",
    solution: (
      <Solve
        idea={<>Every further word multiplies by a number below 1. So a longer sentence <strong>always</strong> loses something, even if each of its words is good. Taking the mean for each word makes lengths comparable.</>}
        steps={[
          { do: <>The first, as a whole.</>, math: r`0.5^2 = 0.25` },
          { do: <>The second, as a whole.</>, math: r`0.7^5 = 0.168` },
          { do: <>By the whole, the short one wins, with much weaker words.</>, math: r`0.25 > 0.168` },
          { do: <>By the mean logarithm, it&rsquo;s simply the chance of a typical word that counts.</>, math: r`\ln 0.5 = -0.693 \;<\; \ln 0.7 = -0.357` },
        ]}
        check={<>So the second one wins by the mean. A wide beam finds more of these short sentences, because it searches better for what it was told to look for. That&rsquo;s why translations sometimes get <em>worse</em> with a wider beam. The repair is in the score, not in the search.</>}
      />
    ),
  },
  {
    id: "rm-8", band: 2,
    statement: <>A right answer has 8 words. A model writes 6 words. Its shares of single words, pairs, triples and runs of four that are found in the right answer are <M>{r`\tfrac56`}</M>, <M>{r`\tfrac35`}</M>, <M>{r`\tfrac24`}</M> and <M>{r`\tfrac13`}</M>. What&rsquo;s the punishment for being short, and what&rsquo;s the BLEU score?</>,
    answer: r`0.717,\ \ 0.385`, verify: "0.717, 0.385",
    solution: (
      <Solve
        idea={<>BLEU has two parts: the <strong>geometric mean</strong> of the four shares, and a factor for length. The factor is 1 if the model wrote enough, and otherwise <M>{r`e^{1 - r/c}`}</M>, with r words wanted and c words written.</>}
        steps={[
          { do: <>The factor for length.</>, math: r`e^{1 - 8/6} = e^{-0.333} = 0.717` },
          { do: <>Multiply the four shares.</>, math: r`\tfrac56\cdot\tfrac35\cdot\tfrac24\cdot\tfrac13 = \tfrac1{12} = 0.0833` },
          { do: <>Take the fourth root.</>, math: r`0.0833^{1/4} = 0.537` },
          { do: <>Multiply by the factor.</>, math: r`0.717\cdot 0.537 = 0.385` },
        ]}
        check={<>These are the numbers for &ldquo;cinq mille trois cent nonante sept&rdquo;, 5,397 as it&rsquo;s said in Brussels, compared with the Paris version. It&rsquo;s a perfect translation with a score of 0.385. In the lab on scoring, a <em>wrong</em> number gets 0.84.</>}
      />
    ),
  },
  {
    id: "rm-9", band: 2,
    statement: <>The usual for a month is known. The last four surprises (measured minus usual) were 2, 1, 1, 0. You forecast the next surprise as <M>{r`\varphi`}</M> times the last one. Which <M>{r`\varphi`}</M> makes the squared errors over these four values smallest?</>,
    answer: r`0.5`, verify: "0.5",
    solution: (
      <Solve
        idea={<>That&rsquo;s a <strong>line through the origin</strong>: the last surprise is x, the next one is y. The best slope is the sum of the products over the sum of the squares of x.</>}
        steps={[
          { do: <>Write the pairs (last, next).</>, math: r`(2, 1),\quad (1, 1),\quad (1, 0)` },
          { do: <>Products, added.</>, math: r`2\cdot 1 + 1\cdot 1 + 1\cdot 0 = 3` },
          { do: <>Squares of the last ones, added.</>, math: r`4 + 1 + 1 = 6` },
          { do: <>Divide.</>, math: r`\varphi = \frac36 = 0.5` },
        ]}
        check={<>Try it: the errors are <M>{r`1 - 1 = 0`}</M>, <M>{r`1 - 0.5 = 0.5`}</M> and <M>{r`0 - 0.5 = -0.5`}</M>, squares together 0.5. With <M>{r`\varphi = 1`}</M> it&rsquo;s <M>{r`1 + 0 + 1 = 2`}</M>. &ldquo;The usual, plus half of today&rsquo;s surprise&rdquo; is a serious rival. For sea temperatures one month ahead, it did as well as the recurrent networks.</>}
      />
    ),
  },
  {
    id: "rm-10", band: 2,
    statement: <>For one more word, an LSTM of size d needs about <M>{r`8d^2`}</M> multiplications. A model that looks back at everything needs about <M>{r`4d^2 + 2dn`}</M> after n words. For d = 128, after how many words do they need the same? And how many numbers does each keep in memory at that point, if the LSTM keeps 2d and the other one 2d for <em>each</em> word?</>,
    answer: r`256,\ \ 256,\ \ 65\,536`, verify: "256, 256, 65536",
    solution: (
      <Solve
        idea={<>One cost stays the same and the other grows with every word. Set them <strong>equal</strong> and solve for n.</>}
        steps={[
          { do: <>Set equal.</>, math: r`8d^2 = 4d^2 + 2dn \iff 4d^2 = 2dn \iff n = 2d` },
          { do: <>With d = 128.</>, math: r`n = 256` },
          { do: <>The LSTM keeps two rows, whatever it has read.</>, math: r`2\cdot 128 = 256` },
          { do: <>The other one keeps two rows for each of the 256 words.</>, math: r`2\cdot 128\cdot 256 = 65\,536` },
        ]}
        check={<>For the first 256 words, looking back is even cheaper. That surprises most people. The bill comes later: at 25,600 words it needs about 50 times the work for each word, and it holds 6.5 million numbers. The LSTM still holds 256.</>}
      />
    ),
  },
  {
    id: "rm-11", band: 2,
    statement: <>A list of words gives these chances: <em>no</em> 0.02, <em>where</em> 0.004, <em>now</em> 0.01, <em>here</em> 0.006, <em>nowhere</em> 0.0001. You split a text so that the product of the chances is largest. How do you split &ldquo;nowhere&rdquo;? Give the chance of the winner. Then the word <em>nowhere</em> turns out to be half as frequent. Who wins now, and with what?</>,
    answer: r`0.0001,\ \ 0.00008`, verify: "0.0001, 0.00008",
    solution: (
      <Solve
        idea={<>There are three ways to cut it with words from the list. Multiply the chances for each and <strong>compare</strong>. A long word has only one factor, and that&rsquo;s its advantage.</>}
        steps={[
          { do: <>In one piece.</>, math: r`\text{nowhere}:\ 0.0001` },
          { do: <>Cut after two letters.</>, math: r`\text{no where}:\ 0.02\cdot 0.004 = 0.00008` },
          { do: <>Cut after three.</>, math: r`\text{now here}:\ 0.01\cdot 0.006 = 0.00006` },
          { do: <>One piece wins. If its chance is halved, the second one does.</>, math: r`0.00005 < 0.00008` },
        ]}
        check={<>&ldquo;Now here&rdquo; never wins, even in &ldquo;we are now here&rdquo;, because this method looks at each word on its own. For that you&rsquo;d need the words around it. A network that reads both ways sees them, but it knows no words. The two make different mistakes.</>}
      />
    ),
  },
  {
    id: "rm-12", band: 2,
    statement: <>A reader and a writer are both GRUs with a state of 64. The words of both languages have 32 numbers each. There are 31 words to read and 29 to write, with &ldquo;begin&rdquo; and &ldquo;stop&rdquo; counted as words. Count the weights: two tables of word vectors, two GRUs with one bias for each number of each part, and the table with biases that turns the writer&rsquo;s state into scores.</>,
    answer: r`41\,053`, verify: "41053",
    solution: (
      <Solve
        idea={<>Go through the machine from front to back and note every <strong>table</strong>. The two GRUs are of the same size, but they don&rsquo;t share their weights.</>}
        steps={[
          { do: <>Word vectors for both languages.</>, math: r`31\cdot 32 + 29\cdot 32 = 992 + 928 = 1920` },
          { do: <>One GRU: three parts, each with a table for the word, one for the state, and a bias.</>, math: r`3\,(32\cdot 64 + 64\cdot 64 + 64) = 3\cdot 6208 = 18\,624` },
          { do: <>Two of them.</>, math: r`37\,248` },
          { do: <>Scores for 29 words, with biases.</>, math: r`64\cdot 29 + 29 = 1885` },
          { do: <>Add up.</>, math: r`1920 + 37\,248 + 1885 = 41\,053` },
        ]}
        check={<>Nine tenths of it sit in the two GRUs. And the length of the sentences came up nowhere, neither for the reader nor for the writer.</>}
      />
    ),
  },
  {
    id: "rm-13", band: 3,
    statement: <>A list of 16 digits is to be stored in one vector of 32 numbers. How many bits of information are in the list? How many bits does each number of the vector have to carry? Could it fit, if a number is stored with 32 bits?</>,
    answer: r`53.15,\ \ 1.66`, verify: "53.15, 1.66",
    solution: (
      <Solve
        idea={<>Count the <strong>possible lists</strong>. If there are N, you need <M>{r`\log_2 N`}</M> bits to say which one it was. Then share them out among the numbers of the vector.</>}
        steps={[
          { do: <>Ten choices for each of the 16 places.</>, math: r`N = 10^{16}` },
          { do: <>In bits.</>, math: r`\log_2 10^{16} = 16\cdot\log_2 10 = 16\cdot 3.3219 = 53.15` },
          { do: <>For each of the 32 numbers.</>, math: r`\frac{53.15}{32} = 1.66` },
        ]}
        check={<>1.66 bits is next to nothing for a number with 32 bits. So the list fits easily, about nineteen times over. And yet the networks in our test lost many of the digits. The vector isn&rsquo;t too <em>small</em>. It&rsquo;s too hard to learn how to pack it so tightly and to unpack it again without a mistake.</>}
      />
    ),
  },
  {
    id: "rm-14", band: 3, many: true,
    statement: <>You train a recurrent network on very long texts and stop the lesson after 20 steps back, but you carry the state on. What&rsquo;s true?</>,
    options: opts(<>The memory used for training no longer grows with the length of the text.</>, <>The network can&rsquo;t use anything that lies more than 20 steps back.</>, <>The slope that you get is no longer the exact slope of the loss.</>, <>Later, when it reads, the network also has to stop after 20 steps.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Keep two things apart: how far the <strong>state</strong> reaches and how far the <strong>lesson</strong> reaches. Only the lesson is cut. The state still flows from the first word to the last.</>}
        choices={[
          <>True. For the way back, every state of the way there must be kept. With a cut, only the last 20 are needed. That&rsquo;s the reason for doing it.</>,
          <>False. The state still carries traces of what lies further back, and the weights that keep something alive over the last 20 steps are the same weights that kept it alive before. In our test, a GRU that was told only about its last 5 steps still learned a clue from 21 steps back.</>,
          <>True. All shares from further back are missing. It&rsquo;s a useful direction, but not the true slope, and it favours what&rsquo;s near.</>,
          <>False. Reading needs no way back at all. It goes on for as long as you like, with one state.</>,
        ]}
        right="A, C"
        check={<>B is in many textbooks as if it were certain. It&rsquo;s a <em>risk</em>, not a law. The further away the clue, the weaker its trace in the state, and at some distance there&rsquo;s nothing left that a short lesson could strengthen.</>}
      />
    ),
  },
  {
    id: "rm-15", band: 3,
    statement: <>A model of a text has two kinds of places. At nine out of ten, it gives the right word a chance of <M>{r`\tfrac12`}</M>. At the tenth, it gives it <M>{r`\tfrac1{1024}`}</M>. What&rsquo;s its perplexity? What would it be if you repaired only the rare places, so that they get <M>{r`\tfrac1{16}`}</M>?</>,
    answer: r`3.73,\ \ 2.46`, verify: "3.73, 2.46",
    solution: (
      <Solve
        idea={<>Surprises are averaged in <strong>bits</strong>, not in chances. So a rare but huge surprise can weigh as much as all the small ones together.</>}
        steps={[
          { do: <>Bits at the two kinds of places.</>, math: r`\log_2 2 = 1, \qquad \log_2 1024 = 10` },
          { do: <>The mean, with nine parts of one and one part of ten.</>, math: r`0.9\cdot 1 + 0.1\cdot 10 = 1.9` },
          { do: <>Back to a number of choices.</>, math: r`2^{1.9} = 3.73` },
          { do: <>After the repair: a sixteenth is 4 bits.</>, math: r`0.9 + 0.1\cdot 4 = 1.3, \qquad 2^{1.3} = 2.46` },
        ]}
        check={<>One place in ten caused more than half of all the surprise, 1.0 of 1.9 bits. Before you make a model better everywhere, look for the places where it hurts most. In our sentences, that&rsquo;s nearly always the verb.</>}
      />
    ),
  },
  {
    id: "rm-16", band: 3, many: true,
    statement: <>A colleague says: &ldquo;My LSTM forecasts tomorrow&rsquo;s sales with an error of 4%.&rdquo; What do you want to know before you&rsquo;re impressed?</>,
    options: opts(<>The error of &ldquo;the same as on this weekday last week&rdquo;.</>, <>Whether the test days lie after all training days.</>, <>How many layers it has.</>, <>Whether tomorrow&rsquo;s figure is hidden somewhere in the inputs.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>A number alone says nothing. It needs a <strong>rival</strong>, and it needs a test that&rsquo;s like the real job: the future is unknown.</>}
        choices={[
          <>Yes. Sales repeat every week. If the lazy forecast also misses by 4%, the network has learned what a calendar knows.</>,
          <>Yes. If days are drawn at random, the network has seen the day before <em>and</em> the day after each test day. Filling a gap is much easier than forecasting.</>,
          <>No. That&rsquo;s how it was made. Whether it&rsquo;s any good shows in the comparison, and one layer that beats the rival is worth more than five that don&rsquo;t.</>,
          <>Yes. A mean over the week that includes tomorrow, or stock figures that were written down in the evening, give the answer away. Then the error is wonderful until the day it&rsquo;s used.</>,
        ]}
        right="A, B, D"
        check={<>Our own numbers for sea temperatures: three months ahead, the recurrent networks missed by 0.89 and 0.91 degrees. &ldquo;The usual for this month&rdquo;, twelve numbers and no training, missed by 0.77.</>}
      />
    ),
  },
];
