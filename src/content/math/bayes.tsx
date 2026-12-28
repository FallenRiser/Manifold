import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/bayes. Recomputed with exact fractions in scripts/math_cases.py.
const r = String.raw;

export const BAYES_PROBLEMS: Problem[] = [
  {
    id: "p-a1", band: 1,
    statement: <>Box 1 holds 3 red balls and 1 blue. Box 2 holds 1 red and 3 blue. You pick box 1 with probability{" "}
      <M>{r`1/3`}</M> and box 2 otherwise, then draw a ball. What is the chance it&rsquo;s red (to four places)? If it&rsquo;s
      red, what is the chance it came from box 1?</>,
    answer: r`0.4167,\ \ 0.6`, verify: "0.4167, 0.6",
    solution: (
      <Solve
        idea={<>You see a result (red) and ask for its cause (which box). First go <strong>forwards</strong>: list every way to get red, and work out the chance of each. Add them, and you have the chance of red. Then look <strong>backwards</strong>: which share of the red comes from box 1? That’s Bayes’ rule.</>}
        steps={[
          { do: <>Red from box 1: choose it, then draw one of 3 reds among 4 balls.</>, math: r`\frac13 \cdot \frac34 = \frac14` },
          { do: <>Red from box 2, in the same way.</>, math: r`\frac23 \cdot \frac14 = \frac16` },
          { do: <>The ball is red in either of these cases. So add them.</>, math: r`\frac14 + \frac16 = \frac{5}{12} \approx 0.4167` },
          { do: <>The share that comes from box 1.</>, math: r`\frac14 : \frac{5}{12} = \frac{12}{20} = 0.6` },
        ]}
        check={<>Imagine 12 draws. 4 use box 1, and 3 of them are red. 8 use box 2, and 2 of them are red. Of the 5 reds, 3 come from box 1: 0.6. And it makes sense that the chance rose from <M>{r`\tfrac13`}</M>, because box 1 has more red.</>}
      />
    ),
  },
  {
    id: "p-a2", band: 1,
    statement: <>A cause <M>C</M> has probability 0.3. It produces an effect <M>E</M> 80% of the time, and without <M>C</M> the
      effect still appears 20% of the time. Find <M>{r`P(E)`}</M> and <M>{r`P(C \mid E)`}</M>, the second to four places.</>,
    answer: r`0.38,\ \ 0.6316`, verify: "0.38, 0.6316",
    solution: (
      <Solve
        idea={<>The effect can appear with the cause or without it. Work out both ways and add them for <M>{r`P(E)`}</M>. Then <M>{r`P(C \mid E)`}</M> is the share of the first way in the total. Don’t confuse it with <M>{r`P(E \mid C) = 0.8`}</M>, which looks in the other direction.</>}
        steps={[
          { do: <>The cause is there, and the effect follows.</>, math: r`0.3 \cdot 0.8 = 0.24` },
          { do: <>The cause isn’t there, and the effect appears all the same.</>, math: r`0.7 \cdot 0.2 = 0.14` },
          { do: <>Add the two ways to get the effect.</>, math: r`P(E) = 0.24 + 0.14 = 0.38` },
          { do: <>Which share of all effects comes with the cause? Divide.</>, math: r`P(C \mid E) = \frac{0.24}{0.38} \approx 0.6316` },
        ]}
        check={<>Take 100 cases. 30 have the cause, and 24 of those show the effect. 70 don’t, and 14 of those show it anyway. So 38 show it, and 24 of the 38 have the cause.</>}
      />
    ),
  },
  {
    id: "p-a3", band: 1,
    statement: <>It rains on 20% of days. Your app predicts rain on 90% of the days when it does rain, and on 30% of the days when
      it doesn&rsquo;t. Today it says <em>no rain</em>. What is the chance that it rains? Give four decimal places.</>,
    answer: r`0.0345`, verify: "0.0345",
    solution: (
      <Solve
        idea={<>The evidence today is “<strong>no</strong> rain predicted”. So you need the chances of that, not of a prediction of rain. They’re the opposites: on a rainy day the app misses it 10% of the time, and on a dry day it’s right 70% of the time.</>}
        steps={[
          { do: <>Rainy, and the app says no rain.</>, math: r`0.2 \cdot 0.1 = 0.02` },
          { do: <>Dry, and the app says no rain.</>, math: r`0.8 \cdot 0.7 = 0.56` },
          { do: <>Add up all days on which the app says “no rain”.</>, math: r`0.02 + 0.56 = 0.58` },
          { do: <>Which share of them is rainy after all?</>, math: r`\frac{0.02}{0.58} \approx 0.0345` },
        ]}
        check={<>Take 100 days: 2 are rainy and missed, 56 are dry and called right. So 2 out of 58. The chance fell from 20% to about 3.4%, as it should after good news.</>}
      />
    ),
  },
  {
    id: "p-a4", band: 1, many: true,
    statement: <>A detector flags 95% of frauds: <M>{r`P(\text{flag} \mid \text{fraud}) = 0.95`}</M>. Which of these, <em>added
      to that</em>, are enough to work out <M>{r`P(\text{fraud} \mid \text{flag})`}</M>?</>,
    options: opts(<><M>{r`P(\text{fraud})`}</M> and <M>{r`P(\text{flag} \mid \text{not fraud})`}</M></>, <><M>{r`P(\text{fraud})`}</M> and <M>{r`P(\text{flag})`}</M></>, <><M>{r`P(\text{flag} \mid \text{not fraud})`}</M> only</>, <><M>{r`P(\text{fraud and flag})`}</M> and <M>{r`P(\text{flag})`}</M></>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<><M>{r`P(\text{fraud} \mid \text{flag})`}</M> is a fraction: <M>{r`P(\text{fraud and flag})`}</M> on top and <M>{r`P(\text{flag})`}</M> below. So for each choice, ask whether you can build both.</>}
        choices={[
          <>The top is <M>{r`P(\text{fraud}) \cdot 0.95`}</M>. For the bottom, add the false flags: <M>{r`P(\text{not fraud}) \cdot P(\text{flag} \mid \text{not fraud})`}</M>. Everything is there.</>,
          <>The bottom is given, and the top is <M>{r`P(\text{fraud}) \cdot 0.95`}</M>.</>,
          <>You don’t know how common fraud is. Without that there’s neither a top nor a bottom.</>,
          <>Both parts of the fraction are given directly. So divide one by the other. You don’t even need the 95%.</>,
        ]}
        right="A, B, D"
        check={<>See how much C leaves open. With a false flag rate of 5%: if half of all cases are fraud, the answer is <M>{r`\tfrac{0.475}{0.475 + 0.025} = 0.95`}</M>. If one in a thousand is, it’s <M>{r`\tfrac{0.00095}{0.00095 + 0.04995} = 0.019`}</M>. The same test, and completely different answers.</>}
      />
    ),
  },
  {
    id: "p-a5", band: 1,
    statement: <>The odds that a cause is present are 1 to 4. Some evidence is 6 times as likely when it&rsquo;s present as when
      it&rsquo;s absent. What are the odds now, as a single number? What is the probability?</>,
    answer: r`1.5,\ \ 0.6`, verify: "1.5, 0.6",
    solution: (
      <Solve
        idea={<><strong>Odds</strong> compare “yes” with “no”: odds of 1 to 4 mean 1 case with the cause for every 4 without. The nice thing: new evidence simply <strong>multiplies</strong> the odds, by the factor that says how much more likely it is with the cause. At the end turn the odds back into a probability.</>}
        steps={[
          { do: <>Write the odds of 1 to 4 as one number.</>, math: r`\frac14 = 0.25` },
          { do: <>Evidence multiplies the odds by its factor.</>, math: r`0.25 \cdot 6 = 1.5` },
          { do: <>1.5 to 1 means 1.5 cases out of 2.5.</>, math: r`\frac{1.5}{1 + 1.5} = 0.6` },
        ]}
        check={<>Do it with probabilities. Odds 1 to 4 are a chance of <M>{r`\tfrac15 = 0.2`}</M>. Take evidence with the chances 0.6 with the cause and 0.1 without, a factor of 6. Then <M>{r`\tfrac{0.2 \cdot 0.6}{0.2 \cdot 0.6 + 0.8 \cdot 0.1} = \tfrac{0.12}{0.2} = 0.6`}</M>.</>}
      />
    ),
  },
  {
    id: "p-b1", band: 2,
    statement: <>40% of messages are spam. The word &ldquo;free&rdquo; is in 50% of spam and 10% of the rest. &ldquo;Offer&rdquo; is in
      30% of spam and 20% of the rest. Within each group the two words appear independently. A message has both. What is the chance
      it&rsquo;s spam? Give four decimal places.</>,
    answer: r`0.8333`, verify: "0.8333",
    solution: (
      <Solve
        idea={<>Two groups, spam and not spam. For each, multiply three things: how common the group is, the chance of “free” in it, and the chance of “offer” in it. (Multiplying the two words is allowed because they’re independent <strong>within</strong> each group.) Then take the share of spam. That’s what a naive Bayes classifier does.</>}
        steps={[
          { do: <>Spam, and both words in it. Inside the group they’re independent, so multiply.</>, math: r`0.4 \cdot 0.5 \cdot 0.3 = 0.06` },
          { do: <>Not spam, with both words.</>, math: r`0.6 \cdot 0.1 \cdot 0.2 = 0.012` },
          { do: <>All messages with both words.</>, math: r`0.06 + 0.012 = 0.072` },
          { do: <>Divide the spam part by the whole.</>, math: r`\frac{0.06}{0.072} \approx 0.8333` },
        ]}
        check={<>With odds it’s quicker: start with 4 to 6. “Free” is 5 times as likely in spam, “offer” 1.5 times. <M>{r`\tfrac46 \cdot 5 \cdot 1.5 = 5`}</M>. Odds of 5 to 1 are <M>{r`\tfrac56 = 0.8333`}</M>.</>}
      />
    ),
  },
  {
    id: "p-b2", band: 2,
    statement: <>A disease affects 5% of the people tested, and the test catches 90% of the sick. You want a positive result to mean
      at least a 50% chance of being sick. What is the smallest <em>specificity</em> (the share of healthy people it clears) that
      does it? Give four decimal places.</>,
    answer: r`0.9526`, verify: "0.9526",
    solution: (
      <Solve
        idea={<>“A positive result means at least 50%” says: among the positives, the sick must be at least as many as the healthy. So compare two numbers: true positives and false positives. The specificity <M>{r`s`}</M> controls the false ones, since a share of <M>{r`1 - s`}</M> of the healthy is flagged by mistake.</>}
        steps={[
          { do: <>Of 100 people 5 are sick, and 90% of them are found.</>, math: r`0.05 \cdot 0.9 = 0.045` },
          { do: <>95 are healthy. With the specificity <M>{r`s`}</M>, the share <M>{r`1 - s`}</M> of them gets a false alarm.</>, math: r`0.95 \cdot (1 - s)` },
          { do: <>They mustn’t be more than the true ones.</>, math: r`0.95(1 - s) \le 0.045 \quad\Rightarrow\quad 1 - s \le \frac{0.045}{0.95} \approx 0.04737` },
          { do: <>Solve for the specificity. So</>, math: r`s \ge 1 - 0.04737 \approx 0.9526` },
        ]}
        check={<>Take 1000 people: 50 are sick and 45 of them are found. 950 are healthy, and 4.74% of them is 45. So there are 45 right and 45 wrong positives: exactly 50%. If a disease is rare, the test must almost never be wrong about the healthy.</>}
      />
    ),
  },
  {
    id: "p-b3", band: 2,
    statement: <>Nine coins in a bag are fair and one has two heads. You draw one at random and flip it three times: three heads. What is
      the chance you hold the two-headed coin? What is the chance the next flip is heads? Give four decimal places.</>,
    answer: r`0.4706,\ \ 0.7353`, verify: "0.4706, 0.7353",
    solution: (
      <Solve
        idea={<>First update your belief about the coin with the three heads. Then predict the next flip with the <strong>new</strong> belief: it’s a mix of the two coins, weighted by how likely each is now.</>}
        steps={[
          { do: <>The two-headed coin is drawn with chance 0.1 and always gives three heads.</>, math: r`0.1 \cdot 1 = 0.1` },
          { do: <>A fair coin is drawn with 0.9 and gives three heads with <M>{r`\tfrac18`}</M>.</>, math: r`0.9 \cdot \frac18 = 0.1125` },
          { do: <>The share of the two-headed coin.</>, math: r`\frac{0.1}{0.1 + 0.1125} = \frac{0.1}{0.2125} \approx 0.4706` },
          { do: <>The next flip: heads for certain with that coin, half the time with a fair one.</>, math: r`0.4706 \cdot 1 + 0.5294 \cdot 0.5 = 0.7353` },
        ]}
        check={<>Another route: “four heads in a row” divided by “three heads in a row”. <M>{r`\tfrac{0.1 + 0.9/16}{0.1 + 0.9/8} = \tfrac{0.15625}{0.2125} = 0.7353`}</M>.</>}
      />
    ),
  },
  {
    id: "p-b4", band: 2, many: true,
    statement: <>A test catches 90% of the sick and clears 90% of the healthy, and those two rates stay fixed. The disease becomes more
      common. Which of these are true?</>,
    options: opts(<>A positive result now means a higher chance of being sick.</>, <>A negative result now means a lower chance of being healthy.</>, <>The test catches a larger share of the sick.</>, <>A larger share of all tests come back positive.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Keep apart what belongs to the <strong>test</strong> and what belongs to the <strong>population</strong>. “Catches 90% of the sick” is a property of the test, and it stays. How many people are sick is a property of the population, and that’s what changes. Every chance that looks from the result back to the person changes with it.</>}
        choices={[
          <>More of the positives are now really sick, because there are more sick people to begin with.</>,
          <>More of the negatives are missed cases, for the same reason.</>,
          <>The test catches 90% of the sick, and that rate was fixed. It’s a property of the test and doesn’t depend on how many people are sick.</>,
          <>The positives are <M>{r`0.9p + 0.1(1 - p) = 0.1 + 0.8p`}</M>. That grows with <M>{r`p`}</M>.</>,
        ]}
        right="A, B, D"
        check={<>Put in numbers. With 1% sick, a positive result means <M>{r`\tfrac{0.009}{0.009 + 0.099} = 0.083`}</M>. With 50% sick it means <M>{r`\tfrac{0.45}{0.45 + 0.05} = 0.9`}</M>. The test didn’t change at all.</>}
      />
    ),
  },
  {
    id: "p-b5", band: 2,
    statement: <>Class 1 has prior 0.7 and class 2 has 0.3. A point <M>x</M> has likelihood 0.2 under class 1 and 0.6 under class 2.
      Which class is more probable, 1 or 2? If you predict that class, what is the chance you&rsquo;re wrong?</>,
    answer: r`2,\ \ 0.4375`, verify: "2, 0.4375",
    solution: (
      <Solve
        idea={<>For each class multiply “how common is it” (the prior) by “how well does this point fit it” (the likelihood). The larger product wins. The chance of being wrong is then the share of the class you did <strong>not</strong> choose.</>}
        steps={[
          { do: <>For each class, multiply its share by the likelihood of <M>{r`x`}</M>. Class 1:</>, math: r`0.7 \cdot 0.2 = 0.14` },
          { do: <>Class 2:</>, math: r`0.3 \cdot 0.6 = 0.18` },
          { do: <>The larger one is class 2, although class 1 is more common.</>, math: r`2` },
          { do: <>You’re wrong if it was class 1 after all.</>, math: r`\frac{0.14}{0.14 + 0.18} = \frac{0.14}{0.32} = 0.4375` },
        ]}
        check={<>The chance of being right is <M>{r`\tfrac{0.18}{0.32} = 0.5625`}</M>, and the two add up to 1. With two classes, the better choice is never wrong more than half of the time. If it were, you’d choose the other one.</>}
      />
    ),
  },
  {
    id: "p-c1", band: 3,
    statement: <>A prize is behind one of three doors. You pick door 1. The host, who knows where it is, always opens a different door with
      nothing behind it, and offers you a swap. What is your chance of winning if you swap? Now suppose the host opens one of the
      other two doors <em>at random</em> and it happens to be empty. What is it then?</>,
    hints: [<span key="1">What you see is the same in both stories. What differs is how likely you were to see it.</span>, <span key="2">For each place the prize could be, ask: how likely was the host to show me an empty door?</span>],
    answer: r`\tfrac23,\ \ \tfrac12`, verify: "2/3, 1/2",
    technique: "the evidence includes how it was produced: put the host's rule into the likelihood",
    solution: (
      <Solve
        idea={<>Ask what the open door <strong>tells</strong> you. A host who knows will always show an empty door, whatever you picked. So seeing one is no news about your door. A host who guesses might have shown the prize. That he didn’t is news, and it speaks a little for your door.</>}
        steps={[
          { do: <>Your door has the prize with chance <M>{r`\tfrac13`}</M>. The host who knows can’t change that.</>, math: r`P(\text{your door}) = \frac13` },
          { do: <>One other door is still closed. It has the rest.</>, math: r`1 - \frac13 = \frac23` },
          { do: <>Now the host who guesses. If you’re right (<M>{r`\tfrac13`}</M>), he shows an empty door for certain.</>, math: r`\frac13 \cdot 1 = \frac13` },
          { do: <>If you’re wrong (<M>{r`\tfrac23`}</M>), one of his two doors has the prize, so he shows an empty one half of the time.</>, math: r`\frac23 \cdot \frac12 = \frac13` },
          { do: <>Both cases weigh the same, so swapping wins with</>, math: r`\frac13 : \left(\frac13 + \frac13\right) = \frac12` },
        ]}
        check={<>Play 300 games with each host. Host who knows: you’re right in 100, so swapping wins the other 200. Host who guesses: in 100 games he shows the prize, and those games are over. Of the 200 left, you were right in 100 and wrong in 100.</>}
      />
    ),
  },
  {
    id: "p-c2", band: 3,
    statement: <>A bag holds one counter, equally likely to be white or black. You drop in a white counter, shake, and draw one out.
      It&rsquo;s white. What is the chance that the counter still in the bag is white?</>,
    hints: [<span key="1">The answer isn&rsquo;t a half. A white draw is more likely in one of the two worlds.</span>, <span key="2">Label the counters. Which equally likely draws came out white?</span>],
    answer: r`\tfrac23`, verify: "2/3",
    technique: "count equally likely cases after labelling, then remove the ones the evidence rules out",
    solution: (
      <Solve
        idea={<>The tempting answer is <M>{r`\tfrac12`}</M>, because nothing seems to have happened. But the draw is evidence: if both counters are white, you’re <strong>sure</strong> to draw a white one. If the hidden one is black, you draw white only half of the time. So list all equally likely cases.</>}
        steps={[
          { do: <>Hidden counter white (chance <M>{r`\tfrac12`}</M>): the bag holds two whites, and you draw white for certain.</>, math: r`\frac12 \cdot 1 = \frac12` },
          { do: <>Hidden counter black: the bag holds one white and one black.</>, math: r`\frac12 \cdot \frac12 = \frac14` },
          { do: <>After a white draw, the counter left is white only in the first case.</>, math: r`\frac12 : \left(\frac12 + \frac14\right) = \frac23` },
        ]}
        check={<>Count four equal cases: (white 1 drawn, white 2 left), (white 2 drawn, white 1 left), (white drawn, black left), (black drawn, white left). The last one doesn’t fit. Of the three others, two leave a white counter.</>}
      />
    ),
  },
  {
    id: "p-c3", band: 3,
    statement: <>A bit, equally likely to be 0 or 1, passes through three relays. Each one flips it with probability 0.1, independently. It
      arrives as a 1. What is the chance that a 1 was sent?</>,
    hints: [<span key="1">You can list the eight patterns of flips. Look for something that shrinks at every relay.</span>, <span key="2">Follow the difference <M>{r`P(\text{unchanged}) - P(\text{changed})`}</M>.</span>],
    answer: r`0.756`, verify: "0.756",
    technique: "track the difference: each relay multiplies it by 0.9 − 0.1",
    solution: (
      <Solve
        idea={<>The bit arrives right if it was flipped an <strong>even</strong> number of times: 0 or 2. Flipped twice means back to the start. So add the chances of these two cases. And because 0 and 1 were equally likely to be sent, the chance that a 1 was sent is just the chance that the bit arrived as it was.</>}
        steps={[
          { do: <>The bit arrives unchanged if no relay flips it.</>, math: r`0.9^3 = 0.729` },
          { do: <>Exactly two flips. There are 3 ways to choose the relay that doesn’t flip.</>, math: r`3 \cdot 0.1 \cdot 0.1 \cdot 0.9 = 0.027` },
          { do: <>Two flips cancel. So both cases bring the bit through. Add them.</>, math: r`0.729 + 0.027 = 0.756` },
        ]}
        check={<>There’s a quick way for long chains. “Unchanged minus changed” is <M>{r`0.9 - 0.1 = 0.8`}</M> after one relay, and every relay multiplies it by 0.8. After three it’s <M>{r`0.8^3 = 0.512`}</M>. The two chances add up to 1 and differ by 0.512, so the larger is <M>{r`\tfrac{1 + 0.512}{2} = 0.756`}</M>.</>}
      />
    ),
  },
  {
    id: "p-c4", band: 3,
    statement: <>10% of shipments are bad. In a bad shipment 20% of items are faulty, in a good one 2%. You test three items from a large
      shipment and all three are fine. What is the chance the shipment is bad (to four places)? How many fine items in a row does it take
      to push that below 1%?</>,
    hints: [<span key="1">Every fine item is the same piece of evidence. What does one of them do to the odds?</span>, <span key="2">It multiplies the odds of &ldquo;bad&rdquo; by <M>{r`0.8/0.98`}</M>. Now it&rsquo;s a question about powers.</span>],
    answer: r`0.0570,\ \ 12`, verify: "0.0570, 12",
    technique: "work in odds: each repeat of the evidence multiplies by the same factor",
    solution: (
      <Solve
        idea={<>Use odds, because each fine item then multiplies by the same factor. A fine item has the chance 0.8 in a bad shipment and 0.98 in a good one. So every fine item multiplies the odds of “bad” by <M>{r`\tfrac{0.8}{0.98}`}</M>, a little less than 1.</>}
        steps={[
          { do: <>The odds at the start: 10% to 90%.</>, math: r`\frac{0.1}{0.9} = \frac19` },
          { do: <>Each fine item multiplies the odds by <M>{r`\frac{0.8}{0.98}`}</M>.</>, math: r`\frac19 \cdot \left(\frac{0.8}{0.98}\right)^3 = \frac19 \cdot 0.5440 \approx 0.0604` },
          { do: <>Turn the odds back into a probability.</>, math: r`\frac{0.0604}{1 + 0.0604} \approx 0.0570` },
          { do: <>Below 1% means odds below <M>{r`\tfrac{0.01}{0.99} = \tfrac{1}{99}`}</M>. So the factor must bring <M>{r`\tfrac19`}</M> down to <M>{r`\tfrac{1}{99}`}</M>.</>, math: r`\left(\frac{0.8}{0.98}\right)^n < \frac{9}{99} = \frac{1}{11}` },
          { do: <>Take logarithms. <M>{r`\ln\tfrac{0.8}{0.98}`}</M> is negative, so the sign turns when you divide.</>, math: r`n > \frac{\ln 11}{\ln 1.225} = \frac{2.3979}{0.2029} \approx 11.8 \quad\Rightarrow\quad n = 12` },
        ]}
        check={<>Test 12 and 11: <M>{r`\left(\tfrac{0.8}{0.98}\right)^{12} \approx 0.0876`}</M>, below 0.0909, and for 11 it’s 0.1073, above. Each fine item is weak evidence, because fine items are common in bad shipments too.</>}
      />
    ),
  },
];
