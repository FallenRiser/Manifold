import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Temperature, cuts and masks, worked out on paper. Recomputed in scripts/alg_cases/wordodds.py.
const r = String.raw;

export const SAMPLING_PROBLEMS: Problem[] = [
  {
    id: "sm-a1", band: 1,
    statement: <>A model gives three words the chances 0.5, 0.3 and 0.2. With top-k and k = 2, what are the chances afterwards?</>,
    answer: r`0.625,\ 0.375,\ 0`, verify: "0.625, 0.375, 0",
    solution: (
      <Solve
        idea={<>Top-k keeps the k likeliest words. The others get 0. What&rsquo;s left no longer adds up to 1, so divide each by the <strong>new sum</strong>.</>}
        steps={[
          { do: <>The two likeliest are 0.5 and 0.3. Their sum is</>, math: r`0.5 + 0.3 = 0.8` },
          { do: <>Divide each by it.</>, math: r`\frac{0.5}{0.8} = 0.625, \qquad \frac{0.3}{0.8} = 0.375` },
        ]}
        check={<>0.625 + 0.375 = 1. And their ratio is still 5 to 3, as before. A cut changes which words may come, but not how the remaining ones compare with each other.</>}
      />
    ),
  },
  {
    id: "sm-a2", band: 1,
    statement: <>The chances are 0.4, 0.25, 0.15, 0.1, 0.06 and 0.04. You use top-p with p = 0.75. How many words stay, and what do their chances add up to?</>,
    answer: r`3,\ \ 0.8`, verify: "3, 0.8",
    solution: (
      <Solve
        idea={<>Go down the list from the top and add up, until the sum has <strong>reached</strong> p for the first time. The word that gets you there still belongs to it.</>}
        steps={[
          { do: <>One word.</>, math: r`0.4 < 0.75` },
          { do: <>Two words.</>, math: r`0.4 + 0.25 = 0.65 < 0.75` },
          { do: <>Three words. That&rsquo;s enough.</>, math: r`0.65 + 0.15 = 0.8 \ge 0.75` },
        ]}
        check={<>So what stays usually has a bit more than p, here 0.8. If you stopped before the third word, you&rsquo;d have only 0.65. The rule wants at least p.</>}
      />
    ),
  },
  {
    id: "sm-a3", band: 1,
    statement: <>Word A is 9 times as likely as word B. How many times as likely is it at temperature 2? And at temperature 0.5?</>,
    answer: r`3,\ \ 81`, verify: "3, 81",
    solution: (
      <Solve
        idea={<>A temperature T raises every <strong>ratio</strong> of two chances to the power 1/T. You don&rsquo;t need the scores for that.</>}
        steps={[
          { do: <>T = 2 means the power of one half, so the root.</>, math: r`9^{1/2} = 3` },
          { do: <>T = 0.5 means the power of 2.</>, math: r`9^{2} = 81` },
        ]}
        check={<>Warmer brings the two closer together, cooler moves them apart. That&rsquo;s the right direction. And at T = 1 it stays 9, because <M>{r`9^1 = 9`}</M>.</>}
      />
    ),
  },
  {
    id: "sm-a4", band: 1,
    statement: <>The scores of two words are <M>{r`\ln 3`}</M> and 0. What are their chances at temperature 1? What are they at temperature 0.5?</>,
    answer: r`\tfrac34, \tfrac14;\ \ \tfrac{9}{10}, \tfrac{1}{10}`, verify: "3/4, 1/4, 9/10, 1/10",
    solution: (
      <Solve
        idea={<>Take e to the power of each score, then divide by the sum. With <M>{r`\ln`}</M> in the scores, the powers come out as <strong>whole numbers</strong>.</>}
        steps={[
          { do: <>At T = 1.</>, math: r`e^{\ln 3} = 3, \quad e^0 = 1 \;\Rightarrow\; \tfrac34,\ \tfrac14` },
          { do: <>At T = 0.5, both scores are divided by 0.5, so doubled.</>, math: r`e^{2\ln 3} = 9, \quad e^0 = 1 \;\Rightarrow\; \tfrac{9}{10},\ \tfrac{1}{10}` },
        ]}
        check={<>The ratio was 3 to 1 and is now 9 to 1. That&rsquo;s the square, as it should be for T = 0.5.</>}
      />
    ),
  },
  {
    id: "sm-a5", band: 1,
    statement: <>The answer must be &ldquo;yes&rdquo; or &ldquo;no&rdquo;, and everything else is forbidden. The model gives <em>Well</em> 0.5, <em>yes</em> 0.12, <em>no</em> 0.08 and other words the rest. What are the chances after the mask?</>,
    answer: r`0.6,\ \ 0.4`, verify: "0.6, 0.4",
    solution: (
      <Solve
        idea={<>A mask gives forbidden words the score minus infinity, so the chance 0. What&rsquo;s allowed is <strong>scaled up</strong> until it adds up to 1.</>}
        steps={[
          { do: <>What&rsquo;s allowed has altogether</>, math: r`0.12 + 0.08 = 0.2` },
          { do: <>Divide by it.</>, math: r`\frac{0.12}{0.2} = 0.6, \qquad \frac{0.08}{0.2} = 0.4` },
        ]}
        check={<>From 12% and 8%, it became 60% and 40%. That sounds decided, but it only means that yes was one and a half times as likely as no. The model actually wanted to say something else.</>}
      />
    ),
  },
  {
    id: "sm-b1", band: 2,
    statement: <>Four words have the scores <M>{r`\ln 8,\ \ln 4,\ \ln 2,\ 0`}</M>. Work out the chances at T = 1. Then use top-p with p = 0.75 and give the new chances of the words that stay.</>,
    answer: r`\tfrac{8}{15}, \tfrac{4}{15}, \tfrac{2}{15}, \tfrac{1}{15};\ \ \tfrac23, \tfrac13`, verify: "8/15, 4/15, 2/15, 1/15, 2/3, 1/3",
    solution: (
      <Solve
        idea={<>Turn the scores into chances first. Then cut off the unlikely words, and at the end divide by what&rsquo;s left, so that it adds up to 1 again. Always in <strong>this order</strong>, because the cut looks at the chances.</>}
        steps={[
          { do: <>The powers of e.</>, math: r`8,\ 4,\ 2,\ 1 \qquad \text{sum } 15` },
          { do: <>The chances.</>, math: r`\tfrac{8}{15} = 0.533,\ \tfrac{4}{15} = 0.267,\ \tfrac{2}{15} = 0.133,\ \tfrac{1}{15} = 0.067` },
          { do: <>Add from the top until 0.75 is reached.</>, math: r`0.533 < 0.75, \qquad \tfrac{12}{15} = 0.8 \ge 0.75` },
          { do: <>Two words stay. Divide by 12/15.</>, math: r`\tfrac{8}{12} = \tfrac23, \qquad \tfrac{4}{12} = \tfrac13` },
        ]}
        check={<>The ratio 2 to 1 between the first two is the same before and after. You can use that as a shortcut: 8 and 4 stay, sum 12, done.</>}
      />
    ),
  },
  {
    id: "sm-b2", band: 2,
    statement: <>A model always takes the likeliest word. For the first word, A has 0.6 and B has 0.4. After A, the best next word has 0.3. After B, it has 0.9. Which two-word text does it write, and how likely is that text? Which text is really the likeliest, and how likely is it?</>,
    options: opts(<>It writes the one with A, 0.18. The likeliest is the one with B, 0.36.</>, <>It writes the one with B, 0.36, and that&rsquo;s the likeliest as well.</>, <>It writes the one with A, 0.18, and that&rsquo;s the likeliest.</>, <>It writes the one with A, 0.9. The likeliest is the one with B, 1.3.</>),
    verify: "A",
    solution: (
      <Solve
        idea={<>The chance of a text is the <strong>product</strong> of the chances of its words. Taking the best word each time doesn&rsquo;t have to give the best product.</>}
        choices={[
          <>Right. 0.6 is larger than 0.4, so it takes A, and gets <M>{r`0.6\cdot 0.3 = 0.18`}</M>. The way through B would have given <M>{r`0.4\cdot 0.9 = 0.36`}</M>, twice as much.</>,
          <>No. For that, it would have to look one word ahead. Greedy looks only at the present word, and there A is ahead.</>,
          <>No. 0.36 is more than 0.18. The best beginning led to a bad place.</>,
          <>No. Here the chances were added. For things that must <em>both</em> happen, you multiply. And 1.3 can&rsquo;t be a chance.</>,
        ]}
        right="A"
        check={<>Beam search with two paths would have found B, because it keeps both beginnings. That&rsquo;s good for translations. For stories, the likeliest text is dull anyway.</>}
      />
    ),
  },
  {
    id: "sm-b3", band: 2,
    statement: <>The tail of unlikely words has 2% altogether at each place. How likely is it that a text of 100 words has none of them in it? How many tail words are to be expected? What must the tail have at most, so that 100 words stay clean with 90%? (As a percentage, to two decimals.)</>,
    answer: r`0.133,\ \ 2,\ \ 0.11`, verify: "0.133, 2, 0.11",
    solution: (
      <Solve
        idea={<>For <strong>no</strong> tail word, every single place must be fine. So take a power. For the expected number, multiply.</>}
        steps={[
          { do: <>100 times in a row, the 98% must happen.</>, math: r`0.98^{100} = 0.133` },
          { do: <>Expected number.</>, math: r`100\cdot 0.02 = 2` },
          { do: <>Now the other way round: q is what the tail has.</>, math: r`(1 - q)^{100} = 0.9 \;\Rightarrow\; 1 - q = 0.9^{0.01} = 0.99895` },
          { do: <>As a percentage.</>, math: r`q = 0.00105 = 0.11\%` },
        ]}
        check={<>Quick estimate: 10% shared out over 100 places is 0.1% each. That&rsquo;s nearly it. So 2% in the tail sounds like little, but it&rsquo;s twenty times too much for a clean paragraph.</>}
      />
    ),
  },
  {
    id: "sm-b4", band: 2,
    statement: <>Min-p with 0.1 keeps every word that has at least a tenth of the favourite&rsquo;s chance. How many words stay with the chances 0.8, 0.09, 0.05, 0.04, 0.02? And with 0.2, 0.18, 0.15, 0.12, 0.1, 0.1, 0.08, 0.05, 0.02? How many would top-p with 0.9 keep in each case?</>,
    answer: r`2,\ 9;\ \ 3,\ 7`, verify: "2, 9, 3, 7",
    solution: (
      <Solve
        idea={<>Min-p compares each word with the <strong>first one</strong>. Top-p looks at the <strong>sum</strong>. Work out the limit for each list anew.</>}
        steps={[
          { do: <>First list: the limit is a tenth of 0.8.</>, math: r`0.08: \quad 0.8,\ 0.09 \;\Rightarrow\; 2` },
          { do: <>Second list: a tenth of 0.2.</>, math: r`0.02: \quad \text{all nine} \;\Rightarrow\; 9` },
          { do: <>Top-p in the first list.</>, math: r`0.8 + 0.09 = 0.89 < 0.9, \quad +\,0.05 = 0.94 \;\Rightarrow\; 3` },
          { do: <>Top-p in the second one.</>, math: r`0.85 \text{ after six},\quad +\,0.08 = 0.93 \;\Rightarrow\; 7` },
        ]}
        check={<>Both follow the situation: few words where the model is sure, many where it isn&rsquo;t. Min-p does so more strongly.</>}
      />
    ),
  },
  {
    id: "sm-b5", band: 2, many: true,
    statement: <>Which statements about temperature are true?</>,
    options: opts(<>The order of the words, from likely to unlikely, never changes.</>, <>At a very high temperature, all words get nearly the same chance.</>, <>At a low temperature, the model knows more.</>, <>With T = 1, the chances are those that the model has learned.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Dividing all scores by the same positive number stretches or squeezes the distances, but it <strong>swaps nothing</strong> and adds no knowledge.</>}
        choices={[
          <>True. If one score is larger than another, it still is after dividing by T. So the ranking stays.</>,
          <>True. All scores divided by something very large are nearly 0, and equal scores give equal chances.</>,
          <>False. It only says its favourite more often. If the favourite is wrong, it&rsquo;s now wrong more reliably.</>,
          <>True. Dividing the scores by 1 changes nothing, so softmax gives exactly the chances from the training.</>,
        ]}
        right="A, B, D"
        check={<>From A it follows that temperature and top-k don&rsquo;t get in each other&rsquo;s way: the k likeliest are the same at every temperature. With top-p it&rsquo;s different, because there the sizes count.</>}
      />
    ),
  },
  {
    id: "sm-c1", band: 3,
    statement: <>The chances are 0.6, 0.3 and 0.1. At which temperature is the first word exactly 4 times as likely as the second? Give T exactly, and to two decimals.</>,
    answer: r`\tfrac12,\ \ 0.5`, verify: "1/2, 0.5",
    solution: (
      <Solve
        idea={<>The ratio is 2 now and should become 4. The temperature raises ratios to the <strong>power 1/T</strong>. So look for the power.</>}
        steps={[
          { do: <>The ratio at T = 1.</>, math: r`0.6 : 0.3 = 2` },
          { do: <>What we want.</>, math: r`2^{1/T} = 4 = 2^2` },
          { do: <>Compare the exponents.</>, math: r`\tfrac1T = 2 \;\Rightarrow\; T = \tfrac12` },
        ]}
        check={<>Square all three: 0.36, 0.09, 0.01, with the sum 0.46. The first gets 0.783 and the second 0.196, and that&rsquo;s 4 to 1. The third, by the way, falls from 10% to 2%.</>}
      />
    ),
  },
  {
    id: "sm-c2", band: 3,
    statement: <>The chances are 0.5, 0.25 and 0.25. How many bits of surprise does a drawn word have on average? How many at T = 0.5, to three decimals? And how many equally likely words would that correspond to at T = 1, to two decimals?</>,
    answer: r`1.5,\ \ 1.252,\ \ 2.83`, verify: "1.5, 1.252, 2.83",
    solution: (
      <Solve
        idea={<>The mean surprise is the <strong>entropy</strong>: each chance times its bits. And 2 to the power of it says how many equally likely words would be just as uncertain.</>}
        steps={[
          { do: <>At T = 1: half the time 1 bit, otherwise 2 bits.</>, math: r`0.5\cdot 1 + 0.25\cdot 2 + 0.25\cdot 2 = 1.5` },
          { do: <>At T = 0.5, square and divide by the sum.</>, math: r`0.25,\ 0.0625,\ 0.0625 \;\Rightarrow\; \tfrac23,\ \tfrac16,\ \tfrac16` },
          { do: <>The entropy of that.</>, math: r`\tfrac23\log_2\tfrac32 + 2\cdot\tfrac16\log_2 6 = 0.390 + 0.862 = 1.252` },
          { do: <>Equally likely words at T = 1.</>, math: r`2^{1.5} = 2.83` },
        ]}
        check={<>Cooler means less surprise, so 1.252 must be below 1.5. And 2.83 lies below 3, because the three words aren&rsquo;t equally likely.</>}
      />
    ),
  },
  {
    id: "sm-c3", band: 3,
    statement: <>A small model writes 4 words ahead, and the large one checks them in one pass. The large one agrees with each guessed word with a chance of 0.8, one after the other, and stops at the first disagreement. In every pass, it also contributes one word of its own. How many words come out of a pass on average, to two decimals? The small model needs 0.1 passes&rsquo; worth of time for each word. How many times faster is it than the large one alone, to two decimals?</>,
    answer: r`3.36,\ \ 2.40`, verify: "3.36, 2.40",
    solution: (
      <Solve
        idea={<>The k-th guessed word survives only if <strong>all before it</strong> survived as well. So its chance is a power of 0.8. Add these chances up.</>}
        steps={[
          { do: <>Guessed words that survive, on average.</>, math: r`0.8 + 0.64 + 0.512 + 0.4096 = 2.3616` },
          { do: <>Plus the large model&rsquo;s own word.</>, math: r`3.3616` },
          { do: <>The time for one round: one large pass and four small ones.</>, math: r`1 + 4\cdot 0.1 = 1.4` },
          { do: <>Words for each pass&rsquo;s worth of time.</>, math: r`\frac{3.3616}{1.4} = 2.40` },
        ]}
        check={<>If the small one always guessed right, it would be 5 words in 1.4, so 3.57 times. If it never did, 1 word in 1.4, which is slower than without it. So a bad guesser does harm.</>}
      />
    ),
  },
  {
    id: "sm-c4", band: 3,
    statement: <>You ask a model the same question 5 times and take the most frequent answer. A single answer is right with a chance of 0.7, and all wrong ones are the same. How often is the majority right, to three decimals? And with 0.4 instead of 0.7?</>,
    answer: r`0.837,\ \ 0.317`, verify: "0.837, 0.317",
    solution: (
      <Solve
        idea={<>The majority of 5 is right if at least 3 are right. That&rsquo;s a <strong>binomial</strong> sum over 3, 4 and 5.</>}
        steps={[
          { do: <>Three, four or five right with 0.7.</>, math: r`10\cdot 0.7^3\cdot 0.3^2 + 5\cdot 0.7^4\cdot 0.3 + 0.7^5` },
          { do: <>Work it out.</>, math: r`0.3087 + 0.36015 + 0.16807 = 0.837` },
          { do: <>The same with 0.4.</>, math: r`10\cdot 0.4^3\cdot 0.6^2 + 5\cdot 0.4^4\cdot 0.6 + 0.4^5 = 0.2304 + 0.0768 + 0.01024 = 0.317` },
        ]}
        check={<>Voting makes something good better and something bad worse. Whoever is right in fewer than half of the cases loses by it. In practice, wrong answers are usually <em>different</em>, and then it helps below one half as well.</>}
      />
    ),
  },
];
