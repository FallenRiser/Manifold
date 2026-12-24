import { M, MathBlock } from "@/components/Math";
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
      <>
        <MathBlock>{r`\begin{gathered} P(\text{red}) = \tfrac13\cdot\tfrac34 + \tfrac23\cdot\tfrac14 = \tfrac14 + \tfrac16 = \tfrac5{12} = 0.4167, \\ P(\text{box 1} \mid \text{red}) = \frac{1/4}{5/12} = 0.6. \end{gathered}`}</MathBlock>
        <p><strong>Check:</strong> red is evidence for box 1, so its chance should rise from <M>{r`1/3`}</M>. It does.</p>
      </>
    ),
  },
  {
    id: "p-a2", band: 1,
    statement: <>A cause <M>C</M> has probability 0.3. It produces an effect <M>E</M> 80% of the time, and without <M>C</M> the
      effect still appears 20% of the time. Find <M>{r`P(E)`}</M> and <M>{r`P(C \mid E)`}</M>, the second to four places.</>,
    answer: r`0.38,\ \ 0.6316`, verify: "0.38, 0.6316",
    solution: (
      <>
        <MathBlock>{r`P(E) = 0.3 \times 0.8 + 0.7 \times 0.2 = 0.38, \qquad P(C \mid E) = \frac{0.24}{0.38} = 0.6316.`}</MathBlock>
        <p><strong>Check:</strong> of 100 cases, 24 show the effect with the cause and 14 without it. 24 out of 38.</p>
      </>
    ),
  },
  {
    id: "p-a3", band: 1,
    statement: <>It rains on 20% of days. Your app predicts rain on 90% of the days when it does rain, and on 30% of the days when
      it doesn&rsquo;t. Today it says <em>no rain</em>. What is the chance that it rains? Give four decimal places.</>,
    answer: r`0.0345`, verify: "0.0345",
    solution: (
      <>
        <p>The evidence is &ldquo;no rain predicted&rdquo;, so use the chances of <em>that</em>: 10% on wet days, 70% on dry
          ones.</p>
        <MathBlock>{r`\frac{0.2 \times 0.1}{0.2 \times 0.1 + 0.8 \times 0.7} = \frac{0.02}{0.58} = 0.0345.`}</MathBlock>
        <p><strong>Check:</strong> of 100 days, 2 are wet and missed, 56 are dry and called right.</p>
      </>
    ),
  },
  {
    id: "p-a4", band: 1, many: true,
    statement: <>A detector flags 95% of frauds: <M>{r`P(\text{flag} \mid \text{fraud}) = 0.95`}</M>. Which of these, <em>added
      to that</em>, are enough to work out <M>{r`P(\text{fraud} \mid \text{flag})`}</M>?</>,
    options: opts(<><M>{r`P(\text{fraud})`}</M> and <M>{r`P(\text{flag} \mid \text{not fraud})`}</M></>, <><M>{r`P(\text{fraud})`}</M> and <M>{r`P(\text{flag})`}</M></>, <><M>{r`P(\text{flag} \mid \text{not fraud})`}</M> only</>, <><M>{r`P(\text{fraud and flag})`}</M> and <M>{r`P(\text{flag})`}</M></>),
    verify: "A, B, D",
    solution: (
      <>
        <p>You need the top, <M>{r`P(\text{fraud and flag})`}</M>, and the bottom, <M>{r`P(\text{flag})`}</M>. D gives both. B gives
          the bottom, and the top is <M>{r`P(\text{fraud}) \times 0.95`}</M>. A gives the top the same way and builds the bottom
          from both groups.</p>
        <p><strong>C isn&rsquo;t enough:</strong> with no idea how common fraud is, the answer could be almost anything.</p>
        <p><strong>Check:</strong> take a false-flag rate of 5%. If half of cases are fraud the answer is 0.95. If one in a
          thousand is, it&rsquo;s 0.019.</p>
      </>
    ),
  },
  {
    id: "p-a5", band: 1,
    statement: <>The odds that a cause is present are 1 to 4. Some evidence is 6 times as likely when it&rsquo;s present as when
      it&rsquo;s absent. What are the odds now, as a single number? What is the probability?</>,
    answer: r`1.5,\ \ 0.6`, verify: "1.5, 0.6",
    solution: (
      <>
        <MathBlock>{r`\frac14 \times 6 = 1.5, \qquad \frac{1.5}{1 + 1.5} = 0.6.`}</MathBlock>
        <p><strong>Check:</strong> start from <M>{r`P = 0.2`}</M> and likelihoods 0.6 and 0.1:{" "}
          <M>{r`0.12/(0.12 + 0.08) = 0.6`}</M>.</p>
      </>
    ),
  },
  {
    id: "p-b1", band: 2,
    statement: <>40% of messages are spam. The word &ldquo;free&rdquo; is in 50% of spam and 10% of the rest. &ldquo;Offer&rdquo; is in
      30% of spam and 20% of the rest. Within each group the two words appear independently. A message has both. What is the chance
      it&rsquo;s spam? Give four decimal places.</>,
    answer: r`0.8333`, verify: "0.8333",
    solution: (
      <>
        <MathBlock>{r`\begin{aligned} \text{spam:}&\quad 0.4 \times 0.5 \times 0.3 = 0.06 \\ \text{not:}&\quad 0.6 \times 0.1 \times 0.2 = 0.012 \end{aligned} \qquad \frac{0.06}{0.072} = 0.8333.`}</MathBlock>
        <p><strong>Check:</strong> in odds, <M>{r`\frac46 \times 5 \times 1.5 = 5`}</M>, and 5 to 1 is <M>{r`5/6`}</M>.</p>
        <p>This is a naive Bayes classifier, worked by hand.</p>
      </>
    ),
  },
  {
    id: "p-b2", band: 2,
    statement: <>A disease affects 5% of the people tested, and the test catches 90% of the sick. You want a positive result to mean
      at least a 50% chance of being sick. What is the smallest <em>specificity</em> (the share of healthy people it clears) that
      does it? Give four decimal places.</>,
    answer: r`0.9526`, verify: "0.9526",
    solution: (
      <>
        <p>The answer reaches 50% when false positives are no more common than true ones:</p>
        <MathBlock>{r`0.95\,(1 - s) \le 0.05 \times 0.9 = 0.045 \;\Rightarrow\; s \ge 1 - \frac{0.045}{0.95} = 0.9526.`}</MathBlock>
        <p><strong>Check:</strong> of 1,000 people, 45 are true positives. The 950 healthy ones may give at most 45 false alarms, a
          rate of 4.74%.</p>
      </>
    ),
  },
  {
    id: "p-b3", band: 2,
    statement: <>Nine coins in a bag are fair and one has two heads. You draw one at random and flip it three times: three heads. What is
      the chance you hold the two-headed coin? What is the chance the next flip is heads? Give four decimal places.</>,
    answer: r`0.4706,\ \ 0.7353`, verify: "0.4706, 0.7353",
    solution: (
      <>
        <MathBlock>{r`\frac{0.1 \times 1}{0.1 \times 1 + 0.9 \times \frac18} = \frac{0.1}{0.2125} = 0.4706.`}</MathBlock>
        <p>For the next flip, split on which coin it is, using the <em>new</em> chances:</p>
        <MathBlock>{r`0.4706 \times 1 + 0.5294 \times 0.5 = 0.7353.`}</MathBlock>
        <p><strong>Check:</strong> directly, <M>{r`\frac{0.1 + 0.9/16}{0.1 + 0.9/8} = \frac{0.15625}{0.2125} = 0.7353`}</M>, four
          heads over three heads.</p>
      </>
    ),
  },
  {
    id: "p-b4", band: 2, many: true,
    statement: <>A test catches 90% of the sick and clears 90% of the healthy, and those two rates stay fixed. The disease becomes more
      common. Which of these are true?</>,
    options: opts(<>A positive result now means a higher chance of being sick.</>, <>A negative result now means a lower chance of being healthy.</>, <>The test catches a larger share of the sick.</>, <>A larger share of all tests come back positive.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p><strong>A and B:</strong> a higher prior pushes every posterior toward &ldquo;sick&rdquo;. <strong>D:</strong> positives make
          up <M>{r`0.9p + 0.1(1-p) = 0.1 + 0.8p`}</M>, which grows with <M>p</M>.</p>
        <p><strong>C is false:</strong> that share is the 90% you were told stays fixed. It describes the test, not the
          population.</p>
        <p><strong>Check:</strong> at 1% prevalence a positive means 8.3%. At 50% it means 90%.</p>
      </>
    ),
  },
  {
    id: "p-b5", band: 2,
    statement: <>Class 1 has prior 0.7 and class 2 has 0.3. A point <M>x</M> has likelihood 0.2 under class 1 and 0.6 under class 2.
      Which class is more probable, 1 or 2? If you predict that class, what is the chance you&rsquo;re wrong?</>,
    answer: r`2,\ \ 0.4375`, verify: "2, 0.4375",
    solution: (
      <>
        <MathBlock>{r`0.7 \times 0.2 = 0.14, \qquad 0.3 \times 0.6 = 0.18.`}</MathBlock>
        <p>Class 2 has the bigger product. You&rsquo;re wrong when it was class 1: <M>{r`0.14/0.32 = 0.4375`}</M>.</p>
        <p><strong>Check:</strong> with two classes, the best choice is never wrong more than half the time.</p>
      </>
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
      <>
        <p><strong>Host who knows.</strong> An empty door appears for certain, wherever the prize is, so it says nothing about
          door 1. It stays at <M>{r`1/3`}</M>, and the other closed door has <M>{r`2/3`}</M>.</p>
        <p><strong>Host who guesses.</strong> If you&rsquo;re right (<M>{r`1/3`}</M>) an empty door is certain. If you&rsquo;re wrong
          (<M>{r`2/3`}</M>) it appears half the time. Those weigh <M>{r`1/3`}</M> and <M>{r`1/3`}</M>, so it&rsquo;s even.</p>
        <p><strong>Check:</strong> with the guessing host, a third of games end with the prize revealed. Those games were the ones
          where swapping would have won.</p>
      </>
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
      <>
        <p>Two worlds, two draws each, four equal cases. If the hidden counter was white, both draws are white, and white remains both
          times. If it was black, one draw is white, and black remains.</p>
        <p>Three cases show white, and in two of them the one left is white.</p>
        <p><strong>Check:</strong> by the rule,{" "}
          <M>{r`\frac{\frac12 \cdot 1}{\frac12 \cdot 1 + \frac12\cdot\frac12} = \frac23`}</M>.</p>
      </>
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
      <>
        <p>After one relay, unchanged minus changed is <M>{r`0.9 - 0.1 = 0.8`}</M>. Every relay multiplies that by 0.8, so after three
          it&rsquo;s <M>{r`0.512`}</M>. The two chances add to 1 and differ by 0.512:</p>
        <MathBlock>{r`P(\text{unchanged}) = \frac{1 + 0.8^3}{2} = 0.756.`}</MathBlock>
        <p>Both bits were equally likely, so this is also the chance that a 1 was sent.</p>
        <p><strong>Check:</strong> no flips or exactly two: <M>{r`0.729 + 3 \times 0.01 \times 0.9 = 0.756`}</M>.</p>
      </>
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
      <>
        <MathBlock>{r`\text{odds of bad} = \frac19 \times \left(\frac{0.8}{0.98}\right)^3 = 0.0604 \;\Rightarrow\; P = \frac{0.0604}{1.0604} = 0.0570.`}</MathBlock>
        <p>Below 1% means odds below <M>{r`1/99`}</M>, so you need <M>{r`(0.8163)^n < 9/99 = 0.0909`}</M>:</p>
        <MathBlock>{r`n > \frac{\ln 0.0909}{\ln 0.8163} = 11.8 \;\Rightarrow\; n = 12.`}</MathBlock>
        <p><strong>Check:</strong> three fine items only move the chance from 10% to 5.7%. Fine items are common in bad shipments too, so
          each one is weak evidence.</p>
      </>
    ),
  },
];
