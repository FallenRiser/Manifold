import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Mixed set of the large-language-models track. Recomputed in scripts/alg_cases/llmmix.py.
const r = String.raw;

export const LLM_PROBLEMS: Problem[] = [
  {
    id: "lx-1", band: 1,
    statement: <>A model gives the four words of a sentence the chances 0.5, 0.25, 0.125 and 0.5. How many bits does a word cost on average? What&rsquo;s the perplexity, to two decimals?</>,
    answer: r`1.75,\ \ 3.36`, verify: "1.75, 3.36",
    solution: (
      <Solve
        idea={<>The surprise of a word is minus the logarithm to the base 2 of its chance. Take the <strong>mean</strong>, and then 2 to the power of it.</>}
        steps={[
          { do: <>Bits for each word.</>, math: r`1,\ 2,\ 3,\ 1` },
          { do: <>The mean.</>, math: r`\frac{1 + 2 + 3 + 1}{4} = \frac74 = 1.75` },
          { do: <>The perplexity.</>, math: r`2^{1.75} = 3.36` },
        ]}
        check={<>The model was as uncertain as if it had to choose among 3.36 equally likely words each time. That lies between 2 and 8, as it should, because the chances lie between one half and one eighth.</>}
      />
    ),
  },
  {
    id: "lx-2", band: 1,
    statement: <>A model has 13 billion weights. How many gigabytes do they take in 16 bits, in 8 bits and in 4 bits?</>,
    answer: r`26,\ 13,\ 6.5`, verify: "26, 13, 6.5",
    solution: (
      <Solve
        idea={<>Turn bits into <strong>bytes</strong> first by dividing by 8, then multiply by the number of weights. A gigabyte is a billion bytes, so the billions cancel out.</>}
        steps={[
          { do: <>16 bits are 2 bytes.</>, math: r`13\cdot 2 = 26` },
          { do: <>8 bits are 1 byte.</>, math: r`13\cdot 1 = 13` },
          { do: <>4 bits are half a byte.</>, math: r`13\cdot 0.5 = 6.5` },
        ]}
        check={<>That&rsquo;s for the weights alone. For the conversation&rsquo;s notes and the program, add about 20%. So with 4 bits, it needs roughly 8 GB and fits into many laptops.</>}
      />
    ),
  },
  {
    id: "lx-3", band: 1,
    statement: <>A table has 4,096 rows and 4,096 columns. With LoRA and r = 16, how many numbers learn? What share of the table is that, in per cent, to two decimals?</>,
    answer: r`131\,072,\ \ 0.78`, verify: "131072, 0.78",
    solution: (
      <Solve
        idea={<>Two thin tables: one with r columns and as many <strong>rows</strong> as the large one, the other with r rows and as many <strong>columns</strong>.</>}
        steps={[
          { do: <>B and A together.</>, math: r`4096\cdot 16 + 16\cdot 4096 = 131\,072` },
          { do: <>The large table.</>, math: r`4096^2 = 16\,777\,216` },
          { do: <>The share.</>, math: r`\frac{131\,072}{16\,777\,216} = \frac{1}{128} = 0.78\%` },
        ]}
        check={<>For a square table, the share is always <M>{r`2r/d`}</M>, here 32 of 4,096. Doubling r doubles it, doubling d halves it.</>}
      />
    ),
  },
  {
    id: "lx-4", band: 1, many: true,
    statement: <>Your assistant gives wrong opening hours. Which measures attack the cause?</>,
    options: opts(<>look the hours up in the database and put them into the prompt</>, <>temperature 0</>, <>a tool that asks for the hours of a given day</>, <>fine-tuning on last year&rsquo;s conversations</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Ask what&rsquo;s <strong>missing</strong>. The model doesn&rsquo;t know a fact that changes. So the fact must come from outside, and fresh.</>}
        choices={[
          <>Yes. Then the right hours stand in front of it, and it only has to read them out.</>,
          <>No. At 0 it says its likeliest answer, reliably the same one. If that&rsquo;s wrong, it&rsquo;s now wrong every time.</>,
          <>Yes. That&rsquo;s the same idea, only that the model itself decides when to ask.</>,
          <>No. Last year&rsquo;s hours are in there. It would learn exactly the wrong ones.</>,
        ]}
        right="A, C"
        check={<>And if the database is empty for a day? Then the assistant must be allowed to say so. Otherwise it fills the gap by itself again.</>}
      />
    ),
  },
  {
    id: "lx-5", band: 1,
    statement: <>An agent needs 6 steps in a row, each of which succeeds with 90%. How often does the whole job succeed, to three decimals? How good would each step have to be so that it succeeds in 90% of the cases, to three decimals?</>,
    answer: r`0.531,\ \ 0.983`, verify: "0.531, 0.983",
    solution: (
      <Solve
        idea={<>All steps have to work, so <strong>multiply</strong>. For the second question, take the 6th root instead of the 6th power.</>}
        steps={[
          { do: <>Six times 90%.</>, math: r`0.9^6 = 0.531` },
          { do: <>The other way round.</>, math: r`p^6 = 0.9 \;\Rightarrow\; p = 0.9^{1/6} = 0.983` },
        ]}
        check={<>Estimate: 10% of failures shared out over 6 steps are about 1.7% each, so 98.3%. Whoever wants 90% for the whole must be much better in each single step.</>}
      />
    ),
  },
  {
    id: "lx-6", band: 2,
    statement: <>A model with 32 layers and vectors of 4,096 numbers keeps a key and a value for each word and layer, in 16 bits. How many megabytes are that for 1,000 words (1 MB = 1,000,000 bytes)? 20 GB are free. How many readers with 4,000 words each fit in? And if every four heads share their keys and values?</>,
    answer: r`524,\ \ 9,\ \ 38`, verify: "524, 9, 38",
    solution: (
      <Solve
        idea={<>Work out the bytes for <strong>one word</strong> first. Everything else is multiplication, and rounding down at the end, because half a reader doesn&rsquo;t exist.</>}
        steps={[
          { do: <>One word: layers, two vectors, size, bytes.</>, math: r`32\cdot 2\cdot 4096\cdot 2 = 524\,288` },
          { do: <>1,000 words.</>, math: r`524\,288\,000 \approx 524\text{ MB}` },
          { do: <>One reader with 4,000 words, and how many of them.</>, math: r`2.097\text{ GB}, \qquad \frac{20}{2.097} = 9.5 \;\to\; 9` },
          { do: <>A quarter of the notes for each.</>, math: r`0.524\text{ GB}, \qquad \frac{20}{0.524} = 38.1 \;\to\; 38` },
        ]}
        check={<>Four times 9.5 is 38, that fits. Sharing the notes costs hardly any quality and serves four times as many people. That&rsquo;s why nearly all new models do it.</>}
      />
    ),
  },
  {
    id: "lx-7", band: 2,
    statement: <>Training takes about 6 operations for each weight and each token. You have a budget of <M>{r`3\cdot 10^{21}`}</M> operations and want 20 tokens for each weight. How many weights can the model have, and how many tokens does it read?</>,
    answer: r`5\cdot 10^{9},\ \ 10^{11}`, verify: "5e9, 1e11",
    solution: (
      <Solve
        idea={<>Two conditions, two unknowns. Put D = 20N into the formula for the work, and only <strong>N squared</strong> is left.</>}
        steps={[
          { do: <>The budget.</>, math: r`6\cdot N\cdot D = 3\cdot 10^{21}` },
          { do: <>With D = 20N.</>, math: r`120\,N^2 = 3\cdot 10^{21} \;\Rightarrow\; N^2 = 2.5\cdot 10^{19}` },
          { do: <>Take the root.</>, math: r`N = 5\cdot 10^{9}` },
          { do: <>The tokens.</>, math: r`D = 20\cdot 5\cdot 10^{9} = 10^{11}` },
        ]}
        check={<>5 billion weights, 100 billion tokens. Because N comes in squared, ten times the budget only gives a model that&rsquo;s 3.2 times as large, with 3.2 times as much text.</>}
      />
    ),
  },
  {
    id: "lx-8", band: 2,
    statement: <>The search finds the right piece in 70% of the questions. If it&rsquo;s there, the model answers correctly in 90% of the cases, and if not, in 10%. How often is the answer right? You can either raise the search to 85%, or the reading to 98%. Which brings more, and what do you get then?</>,
    answer: r`0.66;\ \ 0.78 \text{ against } 0.716`, verify: "0.66, 0.78, 0.716",
    solution: (
      <Solve
        idea={<>There are two ways to a right answer: found and read correctly, <strong>or</strong> not found and lucky. Multiply along each way and add the two.</>}
        steps={[
          { do: <>As it is now.</>, math: r`0.7\cdot 0.9 + 0.3\cdot 0.1 = 0.63 + 0.03 = 0.66` },
          { do: <>A better search.</>, math: r`0.85\cdot 0.9 + 0.15\cdot 0.1 = 0.765 + 0.015 = 0.78` },
          { do: <>Better reading.</>, math: r`0.7\cdot 0.98 + 0.3\cdot 0.1 = 0.686 + 0.03 = 0.716` },
        ]}
        check={<>Each point of search is worth <M>{r`0.9 - 0.1 = 0.8`}</M> points in the end, each point of reading only 0.7, and there&rsquo;s less room left there. Work on the weaker part first.</>}
      />
    ),
  },
  {
    id: "lx-9", band: 2,
    statement: <>A table for 8 bits has the largest weight 1.27. What&rsquo;s the step? As which whole number is 0.334 kept, and what does it become again? How large is the error at most for any weight?</>,
    answer: r`0.01,\ 33,\ 0.33,\ 0.005`, verify: "0.01, 33, 0.33, 0.005",
    solution: (
      <Solve
        idea={<>With 8 bits, there are whole numbers from &minus;127 to 127. The <strong>largest weight</strong> gets the 127, and that sets the step.</>}
        steps={[
          { do: <>The step.</>, math: r`\frac{1.27}{127} = 0.01` },
          { do: <>Divide by it and round.</>, math: r`\frac{0.334}{0.01} = 33.4 \;\to\; 33` },
          { do: <>Back again.</>, math: r`33\cdot 0.01 = 0.33` },
          { do: <>Rounding is wrong by half a step at most.</>, math: r`0.005` },
        ]}
        check={<>The error here is 0.004, which is below 0.005. If there were one outlier of 12.7, the step would be 0.1, and 0.334 would become 0.3.</>}
      />
    ),
  },
  {
    id: "lx-10", band: 2,
    statement: <>Two reward scores differ by <M>{r`r_A - r_B = \ln 3`}</M>. With what chance does the model of preferences say that people like A better? A person now chooses B. How large is the loss <M>{r`-\ln P`}</M> for this pair, to two decimals? How large would it be if the person had chosen A?</>,
    answer: r`0.75,\ \ 1.39,\ \ 0.29`, verify: "0.75, 1.39, 0.29",
    solution: (
      <Solve
        idea={<>The chance comes from the sigmoid of the <strong>difference</strong>. The loss is the surprise about what the person did.</>}
        steps={[
          { do: <>The sigmoid.</>, math: r`\frac{1}{1 + e^{-\ln 3}} = \frac{1}{1 + \frac13} = \frac34` },
          { do: <>B was chosen, and that had a chance of one quarter.</>, math: r`-\ln\tfrac14 = 1.39` },
          { do: <>A was chosen.</>, math: r`-\ln\tfrac34 = 0.29` },
        ]}
        check={<>The unexpected choice costs nearly five times as much, and so it also moves the scores more. If the two were equal, both losses would be <M>{r`\ln 2 = 0.69`}</M>.</>}
      />
    ),
  },
  {
    id: "lx-11", band: 2,
    statement: <>A judge model and a person judge 200 pairs. Both say A in 90 cases and both say B in 60. In 30 cases, only the person says A, and in 20 only the model does. In how many per cent do they agree? What&rsquo;s chance worth, and what&rsquo;s kappa, to three decimals?</>,
    answer: r`0.75,\ \ 0.51,\ \ 0.490`, verify: "0.75, 0.51, 0.490",
    solution: (
      <Solve
        idea={<>Work out how often the two would agree if they judged <strong>independently</strong>, each with their own fondness for A. Then see how much of the rest they manage.</>}
        steps={[
          { do: <>Agreed.</>, math: r`\frac{90 + 60}{200} = 0.75` },
          { do: <>How often does each say A? Person, model.</>, math: r`\frac{120}{200} = 0.6, \qquad \frac{110}{200} = 0.55` },
          { do: <>By chance: both A, or both B.</>, math: r`0.6\cdot 0.55 + 0.4\cdot 0.45 = 0.33 + 0.18 = 0.51` },
          { do: <>Kappa.</>, math: r`\frac{0.75 - 0.51}{1 - 0.51} = \frac{0.24}{0.49} = 0.490` },
        ]}
        check={<>75% sounds like a lot, but more than half of it is chance. Kappa 0.49 means that they manage about half of what was still open. That&rsquo;s useful for large differences and not for small ones.</>}
      />
    ),
  },
  {
    id: "lx-12", band: 2, many: true,
    statement: <>A model solves 88% of a famous test. Which observations suggest that the test was in its training text?</>,
    options: opts(<>With changed numbers, it solves only 61%.</>, <>It finishes half-shown questions word for word.</>, <>It solves tasks from after the end of its training text just as well.</>, <>Shown only the answers A to D, without the question, it&rsquo;s right in 55%.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Look for signs of <strong>remembering</strong>. Whoever can really do it copes with a small change and needs the question.</>}
        choices={[
          <>Suspicious. The way to the solution is the same with other numbers. If it falls by 27 points, it had known many of the results.</>,
          <>Suspicious. The question itself is stored, and then the answer probably is, too.</>,
          <>No, on the contrary. It can&rsquo;t have seen these tasks, and it&rsquo;s just as good. That speaks for real ability.</>,
          <>Suspicious. Guessing gives 25%. Whoever is right in 55% without knowing the question recognises the choices.</>,
        ]}
        right="A, B, D"
        check={<>None of the three is proof alone. A could mean that the new numbers are harder, D that the wrong choices look silly. Together, they&rsquo;re hard to explain in any other way.</>}
      />
    ),
  },
  {
    id: "lx-13", band: 3,
    statement: <>In a test, a right answer gives 1 point, a wrong one costs m points, and &ldquo;I don&rsquo;t know&rdquo; gives 0. A model is right with chance p. Above which p does answering pay? For which m should it only answer if it&rsquo;s at least 80% sure? A model with 60% certain knowledge guesses the rest with p = 0.5. How many points does the guessing bring on 100 questions with this m?</>,
    answer: r`p > \frac{m}{1+m};\ \ m = 4;\ \ -60`, verify: "4, -60",
    solution: (
      <Solve
        idea={<>Compare the <strong>expected</strong> points of answering with the 0 points for passing. The border is where the two are equal.</>}
        steps={[
          { do: <>What answering brings.</>, math: r`p - (1 - p)\,m > 0 \;\Rightarrow\; p > \frac{m}{1 + m}` },
          { do: <>The border should be 0.8.</>, math: r`\frac{m}{1 + m} = 0.8 \;\Rightarrow\; m = 0.8 + 0.8m \;\Rightarrow\; m = 4` },
          { do: <>Guessing on the 40 others.</>, math: r`40\cdot(0.5 - 0.5\cdot 4) = 40\cdot(-1.5) = -60` },
        ]}
        check={<>The 60 points from what it really knows are gone completely. With m = 0, the same guessing would have brought +20. The way you count decides whether bluffing pays.</>}
      />
    ),
  },
  {
    id: "lx-14", band: 3,
    statement: <>The old model gives an answer y the chance 0.2 and another one, z, 0.8. Their scores are <M>{r`r(y) = \ln 4`}</M> and <M>{r`r(z) = 0`}</M>. The best model is <M>{r`\pi^* \propto \pi_{\text{old}}\,e^{r/\beta}`}</M>. What are the chances of y for <M>{r`\beta = 1`}</M> and for <M>{r`\beta = 0.5`}</M>? What happens as <M>{r`\beta`}</M> gets very large?</>,
    answer: r`0.5,\ \ 0.8,\ \ 0.2`, verify: "0.5, 0.8, 0.2",
    solution: (
      <Solve
        idea={<>Multiply each old chance by its factor, then make the two add up to 1. A smaller &beta; makes the factor <strong>larger</strong>, because it stands below the line.</>}
        steps={[
          { do: <>For &beta; = 1, the factor for y is 4.</>, math: r`0.2\cdot 4 : 0.8\cdot 1 = 0.8 : 0.8 \;\Rightarrow\; 0.5` },
          { do: <>For &beta; = 0.5, it&rsquo;s 4&sup2; = 16.</>, math: r`0.2\cdot 16 : 0.8 = 3.2 : 0.8 \;\Rightarrow\; \frac{3.2}{4} = 0.8` },
          { do: <>For a very large &beta;, the factor goes to 1.</>, math: r`0.2 : 0.8 \;\Rightarrow\; 0.2` },
        ]}
        check={<>Small &beta;: the model runs after the score. Large &beta;: it stays the way it was. The &beta; is like a temperature for the wish to change.</>}
      />
    ),
  },
  {
    id: "lx-15", band: 3,
    statement: <>One word stands out from the others: its score is s higher, and all n others have the same score. What share of the attention does it get? How large must s be so that it gets one half when n = 1,000, to one decimal? And when n = 1,000,000?</>,
    answer: r`\frac{e^s}{e^s + n};\ \ 6.9,\ \ 13.8`, verify: "6.9, 13.8",
    solution: (
      <Solve
        idea={<>Set the score of all others to 0. Each of them then contributes <strong>1</strong> to the sum in softmax, together n.</>}
        steps={[
          { do: <>The share.</>, math: r`\frac{e^s}{e^s + n}` },
          { do: <>One half means that both parts of the sum are equal.</>, math: r`e^s = n \;\Rightarrow\; s = \ln n` },
          { do: <>For the two lengths.</>, math: r`\ln 1000 = 6.9, \qquad \ln 1\,000\,000 = 13.8` },
        ]}
        check={<>A thousand times as many words need only twice the lead, because the logarithm grows slowly. That&rsquo;s why long texts are possible at all. It gets hard when many others also have a high score.</>}
      />
    ),
  },
  {
    id: "lx-16", band: 3,
    statement: <>A large model alone costs 1 cent for each question. A small one costs 0.05 cents and is sure in 80% of the cases. In the other 20%, the question is passed on to the large one, after the small one has already been asked. What does a question cost on average? Where it&rsquo;s sure, the small one is right in 97%, and the large one is right in 95% of everything passed on. How many are right altogether, as a percentage to one decimal? The large one alone would have 96%. What does this tell you?</>,
    answer: r`0.25,\ \ 96.6`, verify: "0.25, 96.6",
    solution: (
      <Solve
        idea={<>The small model is asked <strong>every time</strong>, the large one only for the rest. For the quality, weigh both parts by how often they occur.</>}
        steps={[
          { do: <>The cost.</>, math: r`0.05 + 0.2\cdot 1 = 0.25` },
          { do: <>What&rsquo;s right.</>, math: r`0.8\cdot 0.97 + 0.2\cdot 0.95 = 0.776 + 0.19 = 0.966` },
        ]}
        check={<>A quarter of the cost, and even slightly better. But it stands and falls with &ldquo;sure&rdquo; meaning something. If the small one is sure and wrong, nobody checks it. So first <strong>measure</strong> how often it&rsquo;s right when it says it&rsquo;s sure.</>}
      />
    ),
  },
];
