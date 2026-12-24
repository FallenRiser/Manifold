import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import { RowTable } from "@/components/dbDraw";
import type { Problem } from "@/components/Practice";

// Practice set for naive-bayes/by-hand. Recomputed in scripts/alg_cases/nbayes.py.
const r = String.raw;
const PINK = "var(--c-classification)";

export const NAIVE_BAYES_PROBLEMS: Problem[] = [
  {
    id: "nb-a1", band: 1,
    statement: <>Class A has the share 0.6 and class B 0.4. A new row has two features. Their shares are 0.5 and 0.2 inside A, and 0.5 and 0.9 inside B. What are the two scores, A first? And what&rsquo;s the probability of B?</>,
    answer: r`0.06,\ \ 0.18,\ \ 0.75`, verify: "0.06, 0.18, 0.75",
    solution: (
      <>
        <MathBlock>{r`0.6 \cdot 0.5 \cdot 0.2 = 0.06, \qquad 0.4 \cdot 0.5 \cdot 0.9 = 0.18, \qquad \frac{0.18}{0.06 + 0.18} = 0.75.`}</MathBlock>
        <p><strong>Check:</strong> the first feature is equally common in both classes. Leave it out, and you get 0.12 and 0.36, with the same 0.75.</p>
      </>
    ),
  },
  {
    id: "nb-a2", band: 1,
    statement: <>A class has 20 training rows. A feature with 4 possible values takes the value &ldquo;north&rdquo; in none of them and &ldquo;south&rdquo; in 5. You smooth by adding 1 to every count. What are the two shares?</>,
    answer: r`\tfrac1{24},\ \ \tfrac14`, verify: "1/24, 1/4",
    solution: (
      <>
        <MathBlock>{r`\frac{0 + 1}{20 + 4} = \frac1{24}, \qquad \frac{5 + 1}{20 + 4} = \frac14.`}</MathBlock>
        <p>Below you add 4, one for each possible value.</p>
        <p><strong>Check:</strong> all four counts together are 20, and with 1 added to each they&rsquo;re 24. So the four shares still add up to 1.</p>
      </>
    ),
  },
  {
    id: "nb-a3", band: 1, many: true,
    statement: <>What does naive Bayes assume, or need, when it compares classes?</>,
    options: opts(<>Inside each class, the features are independent of each other.</>, <>Over all rows together, the features are independent of each other.</>, <>All classes are equally frequent.</>, <>The probability of the features themselves, <M>{r`P(\mathbf x)`}</M>, isn&rsquo;t needed for the comparison.</>),
    verify: "A, D",
    solution: (
      <>
        <p>A is the naive assumption. D: every score would be divided by the same <M>{r`P(\mathbf x)`}</M>, so the order doesn&rsquo;t change.</p>
        <p><strong>B</strong> is something else. If spam contains both &ldquo;free&rdquo; and &ldquo;prize&rdquo; often, and normal mail neither, the two words go together over all messages, even if they&rsquo;re independent inside each class.</p>
        <p><strong>C</strong>: the share of each class is a factor of its own, and it can be anything.</p>
        <p><strong>Check:</strong> a common mistake is to say &ldquo;naive Bayes assumes independent features&rdquo; and stop there. The words &ldquo;given the class&rdquo; are the whole point.</p>
      </>
    ),
  },
  {
    id: "nb-a4", band: 1,
    statement: <>Yes and no are equally frequent. The first feature has the share 0.8 in yes and 0.4 in no. The second one has 0.3 in yes and 0.9 in no. A row has only the first feature, because the second is missing. What&rsquo;s the probability of yes? And if the second one turns up too?</>,
    answer: r`\tfrac23,\ \ 0.4`, verify: "2/3, 0.4",
    solution: (
      <>
        <p>Leave out the factor that&rsquo;s missing: 0.8 against 0.4, so <M>{r`\tfrac{0.8}{1.2} = \tfrac23`}</M>. With both: <M>{r`0.8 \cdot 0.3 = 0.24`}</M> against <M>{r`0.4 \cdot 0.9 = 0.36`}</M>, and <M>{r`\tfrac{0.24}{0.60} = 0.4`}</M>.</p>
        <p><strong>Check:</strong> the odds go from 2 to 1, times <M>{r`\tfrac{0.3}{0.9} = \tfrac13`}</M>, to 2 to 3. And 2 out of 5 is 0.4.</p>
      </>
    ),
  },
  {
    id: "nb-a5", band: 1, many: true,
    statement: <>A feature value has exactly the same share in every class. Which are true for a naive Bayes model, for rows with that value?</>,
    options: opts(<>The factor never changes which class wins.</>, <>It multiplies all scores by the same number.</>, <>It raises the probability of the most frequent class.</>, <>You get the same probabilities if you leave the factor out.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>B is what the statement says. A number that multiplies every score keeps their order (A), and it cancels when you divide by the sum (D).</p>
        <p><strong>C</strong>: with shares of 0.6 and 0.4 for the classes and a factor of 0.5 in both, the probabilities are 0.6 and 0.4 as before.</p>
        <p><strong>Check:</strong> so a useless feature does no harm here, apart from a little noise in the counts. For nearest neighbours the same feature would disturb every distance.</p>
      </>
    ),
  },
  {
    id: "nb-b1", band: 2,
    statement: <><p style={{ margin: "0 0 8px" }}>Is the café full? Use naive Bayes without smoothing for a sunny work day. What&rsquo;s the score of yes, the score of no, and the probability of yes?</p><RowTable cols="sky day full" rows="sun free yes | sun free yes | sun work yes | sun work yes | rain free yes | rain work no | rain work no | sun work no | rain free no" accent={PINK} /></>,
    answer: r`\tfrac8{45},\ \ \tfrac1{12},\ \ \tfrac{32}{47}`, verify: "8/45, 1/12, 32/47",
    solution: (
      <>
        <p>Of the 5 yes rows, 4 are sunny and 2 are work days. Of the 4 no rows, 1 is sunny and 3 are work days.</p>
        <MathBlock>{r`\tfrac59 \cdot \tfrac45 \cdot \tfrac25 = \tfrac8{45}, \qquad \tfrac49 \cdot \tfrac14 \cdot \tfrac34 = \tfrac1{12}, \qquad \frac{32/180}{32/180 + 15/180} = \frac{32}{47}.`}</MathBlock>
        <p><strong>Check:</strong> three rows of the table are sunny work days, two yes and one no. That would be <M>{r`\tfrac23`}</M>, and the model says <M>{r`\tfrac{32}{47} \approx 0.68`}</M>. It got there without looking at the combination.</p>
      </>
    ),
  },
  {
    id: "nb-b2", band: 2,
    statement: <>There are 4 classes, and features with 3, 3, 5 and 2 possible values. How many probabilities do you have to estimate for naive Bayes, not counting those that follow from the others? And how many without the assumption, with a full table for each class?</>,
    answer: r`39,\ \ 359`, verify: "39, 359",
    solution: (
      <>
        <p>The shares of the 4 classes add up to 1, so 3 are free. In each class, a feature with <M>v</M> values needs <M>{r`v - 1`}</M>:</p>
        <MathBlock>{r`3 + 4\,(2 + 2 + 4 + 1) = 39.`}</MathBlock>
        <p>Without the assumption, each of the <M>{r`3 \cdot 3 \cdot 5 \cdot 2 = 90`}</M> combinations has its own probability in each class, 89 of them free: <M>{r`3 + 4 \cdot 89 = 359`}</M>.</p>
        <p><strong>Check:</strong> add another feature with 5 values. The first count grows by 16, the second one to <M>{r`3 + 4 \cdot 449 = 1799`}</M>. Adding against multiplying, that&rsquo;s what the assumption buys.</p>
      </>
    ),
  },
  {
    id: "nb-b3", band: 2, many: true,
    statement: <>For which kinds of naive Bayes with two classes is the boundary always linear in the features?</>,
    options: opts(<>all features are 0 or 1</>, <>all features are normal, and each has the same variance in both classes</>, <>all features are normal, with different variances in the two classes</>, <>the features are word counts, and each class has its own shares of the words</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>Look at the logarithm of the ratio of the two scores. A: each feature adds one of two numbers, and that&rsquo;s <M>{r`w_jx_j + c_j`}</M>. B: the terms with <M>{r`x^2`}</M> are the same in both classes and cancel. D: a word that appears <M>x</M> times brings its
          factor <M>x</M> times, so <M>x</M> times a logarithm.</p>
        <p><strong>C</strong>: here the <M>{r`x^2`}</M> terms don&rsquo;t cancel. With the means equal and the variances different, the narrow class wins in the middle and the wide one on both sides.</p>
        <p><strong>Check:</strong> so A, B and D have the same form as logistic regression, <M>{r`b + \mathbf w \cdot \mathbf x`}</M>. They only find the weights in another way: by counting, not by walking downhill.</p>
      </>
    ),
  },
  {
    id: "nb-b4", band: 2,
    statement: <>The classes yes and no are equally frequent. One feature value is three times as common in yes as in no. What&rsquo;s the probability of yes with this feature alone? By mistake, the same column is in the table three times. What does naive Bayes say now?</>,
    answer: r`0.75,\ \ \tfrac{27}{28}`, verify: "0.75, 27/28",
    solution: (
      <>
        <p>One column: the odds are 3, so <M>{r`\tfrac34`}</M>. Three columns: the model takes them for three independent hints, and multiplies <M>{r`3 \cdot 3 \cdot 3 = 27`}</M>. That&rsquo;s <M>{r`\tfrac{27}{28} \approx 0.96`}</M>.</p>
        <p><strong>Check:</strong> nothing new was learned, and the model is much surer. The winner is the same, though. That&rsquo;s typical: with related features the probabilities are too extreme, and the decision is often still right.</p>
      </>
    ),
  },
  {
    id: "nb-b5", band: 2,
    statement: <>The spam messages hold 20 words in all, &ldquo;free&rdquo; 4 times and &ldquo;now&rdquo; once. The others hold 30 words, &ldquo;free&rdquo; once and &ldquo;now&rdquo; twice. There are 10 different words, and you add 1 to every count. What&rsquo;s the share of &ldquo;free&rdquo; in spam, and in the others? Both
      classes are equally frequent. What are the odds of spam for the message &ldquo;free free now&rdquo;?</>,
    answer: r`\tfrac16,\ \ \tfrac1{20},\ \ \tfrac{800}{81}`, verify: "1/6, 1/20, 800/81",
    solution: (
      <>
        <MathBlock>{r`\frac{4 + 1}{20 + 10} = \frac16, \qquad \frac{1 + 1}{30 + 10} = \frac1{20}, \qquad \text{now: } \frac2{30} = \frac1{15} \text{ and } \frac3{40}.`}</MathBlock>
        <p>Every word brings a factor, and &ldquo;free&rdquo; brings it twice:</p>
        <MathBlock>{r`\left(\frac{1/6}{1/20}\right)^2 \cdot \frac{1/15}{3/40} = \frac{100}9 \cdot \frac89 = \frac{800}{81} \approx 9.9.`}</MathBlock>
        <p><strong>Check:</strong> &ldquo;now&rdquo; speaks slightly against spam, with the factor <M>{r`\tfrac89`}</M>, and &ldquo;free&rdquo; strongly for it, with <M>{r`\tfrac{10}3`}</M> each time. The other classes&rsquo; count of messages wasn&rsquo;t needed: here you count words.</p>
      </>
    ),
  },
  {
    id: "nb-b6", band: 2, many: true,
    statement: <>You smooth by adding the same number <M>{r`\alpha > 0`}</M> to every count. Which are true?</>,
    options: opts(<>No estimated share is 0 any more.</>, <>The larger <M>{r`\alpha`}</M> is, the closer the shares of the values of a feature are to each other.</>, <>The winning class never changes.</>, <>The shares of all values of a feature inside a class still add up to 1.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: every count is at least <M>{r`\alpha`}</M>. B: for a huge <M>{r`\alpha`}</M> the real counts hardly matter, and all values get the same share. D: that&rsquo;s why <M>{r`\alpha`}</M> times the number of values is added below.</p>
        <p><strong>C</strong>: before smoothing, a class with one count of 0 has the score 0 and always loses. Afterwards it can win.</p>
        <p><strong>Check:</strong> in the lab, take &ldquo;free&rdquo;, &ldquo;prize&rdquo; and &ldquo;meeting&rdquo;. Without smoothing both scores are 0. With 1 added, spam wins.</p>
      </>
    ),
  },
  {
    id: "nb-b7", band: 2,
    statement: <>Two equally frequent classes have one normal feature with the mean 0. In class A the variance is 1, in class B it&rsquo;s 4. The boundary is where <M>{r`x^2 = c \cdot \ln 2`}</M>. Find <M>c</M>. How many boundary points are there on the line?</>,
    answer: r`\tfrac83,\ \ 2`, verify: "8/3, 2",
    solution: (
      <>
        <p>The heights of the two bells are equal. The factor in front is 1 over the standard deviation:</p>
        <MathBlock>{r`e^{-x^2/2} = \tfrac12e^{-x^2/8} \qquad\Rightarrow\qquad \frac{x^2}2 - \frac{x^2}8 = \ln 2, \qquad x^2 = \tfrac83\ln 2.`}</MathBlock>
        <p>That has two solutions, <M>{r`x \approx \pm1.36`}</M>. Between them A wins, outside B wins.</p>
        <p><strong>Check:</strong> the means are equal, so a single cut can&rsquo;t separate anything. It&rsquo;s the spread that tells the classes apart, and that needs a bent boundary.</p>
      </>
    ),
  },
  {
    id: "nb-b8", band: 2,
    statement: <>A word appears in 80% of the spam messages and in 20% of the others. By which factor does it multiply the odds of spam if it&rsquo;s there? By which if it&rsquo;s not there? Written as a logistic regression with <M>{r`x = 1`}</M> for &ldquo;there&rdquo;, what&rsquo;s{" "}
      <M>{r`e^w`}</M> for this word?</>,
    answer: r`4,\ \ \tfrac14,\ \ 16`, verify: "4, 1/4, 16",
    solution: (
      <>
        <MathBlock>{r`\frac{0.8}{0.2} = 4, \qquad \frac{0.2}{0.8} = \frac14, \qquad e^w = \frac{4}{1/4} = 16.`}</MathBlock>
        <p>The weight is about the step from <M>{r`x = 0`}</M> to <M>{r`x = 1`}</M>, so it&rsquo;s the ratio of the two factors. The factor <M>{r`\tfrac14`}</M> goes into the intercept.</p>
        <p><strong>Check:</strong> a missing word is evidence too, if you count yes and no for each word. If you count words in a text instead, words that aren&rsquo;t there bring no factor.</p>
      </>
    ),
  },
  {
    id: "nb-c1", band: 3,
    statement: <>Only one in 1,001 parts is faulty, so the odds are 1 to 1,000. There are many tests, and each is twice as likely to ring for a faulty part as for a good one. You only count the tests that ring. How many must ring at least before naive Bayes calls the part faulty? And what&rsquo;s the probability then?</>,
    hints: [<span key="1">Don&rsquo;t work with two scores. What does each ringing test do to the odds?</span>, <span key="2">It doubles them. Which power of 2 is larger than 1,000?</span>],
    answer: r`10,\ \ \tfrac{128}{253}`, verify: "10, 128/253",
    technique: "one number, the odds, and a factor for each hint",
    solution: (
      <>
        <p><M>{r`2^9 = 512`}</M> is too little, and <M>{r`2^{10} = 1024`}</M> is enough. So 10 tests. The odds are then <M>{r`\tfrac{1024}{1000}`}</M>, and</p>
        <MathBlock>{r`p = \frac{1024}{2024} = \frac{128}{253} \approx 0.51.`}</MathBlock>
        <p><strong>Check:</strong> ten rings, and it&rsquo;s still nearly a coin toss, because faulty parts are so rare. The prior is as strong as ten tests that point the other way.</p>
      </>
    ),
  },
  {
    id: "nb-c2", band: 3,
    statement: <>A model was trained where 20% of the cases were &ldquo;yes&rdquo;. For some row it says 0.5. By which factor do the features of this row speak for yes? Now the model is used where half of the cases are &ldquo;yes&rdquo;, and nothing else has changed. What should it say
      for the same row?</>,
    hints: [<span key="1">Split the odds into the part from the class shares and the part from the features.</span>, <span key="2">The odds are 1. The class shares alone would give <M>{r`\tfrac14`}</M>.</span>],
    answer: r`4,\ \ 0.8`, verify: "4, 0.8",
    technique: "swap the prior, keep the evidence",
    solution: (
      <>
        <MathBlock>{r`1 = \tfrac{0.2}{0.8} \cdot L \;\Rightarrow\; L = 4, \qquad \tfrac{0.5}{0.5} \cdot 4 = 4 \;\Rightarrow\; p = \tfrac45.`}</MathBlock>
        <p><strong>Check:</strong> the factor belongs to the features inside the classes, and that part didn&rsquo;t change. This is an advantage of models that keep the two parts separate: when the shares of the classes shift, you replace one number and don&rsquo;t have to train again.</p>
      </>
    ),
  },
  {
    id: "nb-c3", band: 3, many: true,
    statement: <>Two features are 0 or 1. A row is &ldquo;yes&rdquo; if exactly one of them is 1, and &ldquo;no&rdquo; otherwise. All four combinations are equally frequent. You train naive Bayes on very many rows. Which are true?</>,
    hints: [<span key="1">Among the yes rows, how often is the first feature 1? And among the no rows?</span>, <span key="2">Half of the time, in both. So what does that feature say, taken alone?</span>],
    options: opts(<>Every share <M>{r`P(x_j = 1 \mid \text{class})`}</M> is <M>{r`\tfrac12`}</M>.</>, <>The model gives yes and no the same probability for every row.</>, <>A full table for each class, without the naive assumption, would make no errors.</>, <>With more training rows, naive Bayes would learn the rule.</>),
    verify: "A, B, C",
    technique: "each feature alone says nothing, only the pair does",
    solution: (
      <>
        <p>The yes rows are (0, 1) and (1, 0), the no rows (0, 0) and (1, 1). A: in both classes each feature is 1 half of the time. B: so all scores are <M>{r`\tfrac12 \cdot \tfrac12 \cdot \tfrac12`}</M>. C: the full table knows that (0, 1) never happens in no.</p>
        <p><strong>D</strong>: the shares are already exactly right. It isn&rsquo;t the data that&rsquo;s missing. The model can&rsquo;t express the rule.</p>
        <p><strong>Check:</strong> inside the class yes, knowing the first feature tells you the second. That&rsquo;s as far from &ldquo;independent given the class&rdquo; as it gets.</p>
      </>
    ),
  },
  {
    id: "nb-c4", band: 3,
    statement: <>All features are 0 or 1. Without the naive assumption, one class needs a full table. From how many features on does it need more than a million free probabilities? And how many does naive Bayes need for one class with that many features?</>,
    hints: [<span key="1">How many combinations of <M>d</M> yes-or-no features are there?</span>, <span key="2"><M>{r`2^{10}`}</M> is a little more than a thousand. A million is a thousand times a thousand.</span>],
    answer: r`20,\ \ 20`, verify: "20, 20",
    technique: "2 to the 10 is about a thousand",
    solution: (
      <>
        <p>The table has <M>{r`2^d - 1`}</M> free entries. <M>{r`2^{20} = 1024^2 = 1{,}048{,}576`}</M> is over a million, and <M>{r`2^{19}`}</M> is only half of that. So 20 features. Naive Bayes needs one number for each feature: 20.</p>
        <p><strong>Check:</strong> to fill a million places with counts, you&rsquo;d need many millions of rows. With 20 shares, a few hundred rows are enough. The assumption is wrong nearly always, and it&rsquo;s the reason why the method works with so little data.</p>
      </>
    ),
  },
];
