import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<>The <strong>score</strong> of a class is its share times the shares of all feature values inside it. That’s the naive assumption: inside a class the features are independent, so you may multiply. To get a probability, divide by the sum of the scores.</>}
        steps={[
          { do: <>A score is the share of the class times the shares of the features.</>, math: r`0.6 \cdot 0.5 \cdot 0.2 = 0.06, \qquad 0.4 \cdot 0.5 \cdot 0.9 = 0.18` },
          { do: <>Divide B’s score by the sum of both.</>, math: r`\frac{0.18}{0.06 + 0.18} = \frac{0.18}{0.24} = 0.75` },
        ]}
        check={<>The first feature is equally common in both classes. Leave it out, and you get 0.12 and 0.36, with the same 0.75. So it says nothing here.</>}
      />
    ),
  },
  {
    id: "nb-a2", band: 1,
    statement: <>A class has 20 training rows. A feature with 4 possible values takes the value &ldquo;north&rdquo; in none of them and &ldquo;south&rdquo; in 5. You smooth by adding 1 to every count. What are the two shares?</>,
    answer: r`\tfrac1{24},\ \ \tfrac14`, verify: "1/24, 1/4",
    solution: (
      <Solve
        idea={<>If a value never came up in training, its share would be 0, and a single 0 wipes out the whole product. <strong>Smoothing</strong> adds 1 to every count. Then below you must add 1 for <strong>each possible value</strong>.</>}
        steps={[
          { do: <>For “north”, add 1 to the count on top, and 4 below, one for each possible value.</>, math: r`\frac{0 + 1}{20 + 4} = \frac{1}{24}` },
          { do: <>For “south”, the same.</>, math: r`\frac{5 + 1}{20 + 4} = \frac{6}{24} = \frac14` },
        ]}
        check={<>The four counts together are 20, and with 1 added to each 24. So the four shares still add up to 1. If you added only 1 below, they wouldn’t.</>}
      />
    ),
  },
  {
    id: "nb-a3", band: 1, many: true,
    statement: <>What does naive Bayes assume, or need, when it compares classes?</>,
    options: opts(<>Inside each class, the features are independent of each other.</>, <>Over all rows together, the features are independent of each other.</>, <>All classes are equally frequent.</>, <>The probability of the features themselves, <M>{r`P(\mathbf x)`}</M>, isn&rsquo;t needed for the comparison.</>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>What exactly is “naive”? The features are assumed to be independent <strong>inside each class</strong>, not overall. And for the comparison of classes, everything that’s the same for all of them can be left out.</>}
        choices={[
          <>That’s the “naive” part. Within one class, the method multiplies the chances of the single features, and that’s only right if they don’t influence each other.</>,
          <>Something else. If spam often contains both “free” and “prize”, the two go together over all messages, even if they’re independent inside each class.</>,
          <>The share of each class is a factor of its own and can be anything.</>,
          <>Every score would be divided by the same number. The order doesn’t change.</>,
        ]}
        right="A, D"
        check={<>Many people say “naive Bayes assumes independent features” and stop there. The words “given the class” are the whole point.</>}
      />
    ),
  },
  {
    id: "nb-a4", band: 1,
    statement: <>Yes and no are equally frequent. The first feature has the share 0.8 in yes and 0.4 in no. The second one has 0.3 in yes and 0.9 in no. A row has only the first feature, because the second is missing. What&rsquo;s the probability of yes? And if the second one turns up too?</>,
    answer: r`\tfrac23,\ \ 0.4`, verify: "2/3, 0.4",
    solution: (
      <Solve
        idea={<>A missing feature is no problem for naive Bayes: simply leave out its factor. When it turns up later, multiply it in. The classes are equally frequent, so their shares cancel.</>}
        steps={[
          { do: <>With the first feature only.</>, math: r`\frac{0.8}{0.8 + 0.4} = \frac23` },
          { do: <>With both features, multiply all shares. The class shares are equal and cancel.</>, math: r`0.8 \cdot 0.3 = 0.24, \qquad 0.4 \cdot 0.9 = 0.36, \qquad \frac{0.24}{0.60} = 0.4` },
        ]}
        check={<>With odds: 2 to 1, times <M>{r`\frac{0.3}{0.9} = \frac13`}</M>, gives 2 to 3. And 2 out of 5 is 0.4. The second feature has turned the decision round.</>}
      />
    ),
  },
  {
    id: "nb-a5", band: 1, many: true,
    statement: <>A feature value has exactly the same share in every class. Which are true for a naive Bayes model, for rows with that value?</>,
    options: opts(<>The factor never changes which class wins.</>, <>It multiplies all scores by the same number.</>, <>It raises the probability of the most frequent class.</>, <>You get the same probabilities if you leave the factor out.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>If a value has the same share in every class, its factor is the <strong>same number</strong> in every score. Multiplying all scores by the same number changes neither their order nor the probabilities.</>}
        choices={[
          <>The class with the largest score wins. If all scores are multiplied by the same number, the largest stays the largest.</>,
          <>“The same share in every class” means that every score gets the same factor for this value. So all scores are multiplied by one and the same number.</>,
          <>With 0.6 and 0.4 and a factor of 0.5 in both, the probabilities are 0.6 and 0.4 as before.</>,
          <>The factor stands in every score, so it also stands in their sum. When you divide, it cancels. So you may leave it out from the start.</>,
        ]}
        right="A, B, D"
        check={<>So a useless feature does no harm here, apart from a little noise in the counts. For nearest neighbours the same feature would disturb every distance.</>}
      />
    ),
  },
  {
    id: "nb-b1", band: 2,
    statement: <><p style={{ margin: "0 0 8px" }}>Is the café full? Use naive Bayes without smoothing for a sunny work day. What&rsquo;s the score of yes, the score of no, and the probability of yes?</p><RowTable cols="sky day full" rows="sun free yes | sun free yes | sun work yes | sun work yes | rain free yes | rain work no | rain work no | sun work no | rain free no" accent={PINK} /></>,
    answer: r`\tfrac8{45},\ \ \tfrac1{12},\ \ \tfrac{32}{47}`, verify: "8/45, 1/12, 32/47",
    solution: (
      <Solve
        idea={<>First count within each class: how many yes rows are sunny, how many are work days? Then multiply with the share of the class. All shares come from the table.</>}
        steps={[
          { do: <>Count in the table: how many rows each class has, and how many of them are sunny, or work days.</>, why: <><RowTable cols="class rows sun work" rows="yes 5 4 2 | no 4 1 3" /></> },
          { do: <>The scores, out of 9 rows.</>, math: r`\frac59 \cdot \frac45 \cdot \frac25 = \frac{8}{45}, \qquad \frac49 \cdot \frac14 \cdot \frac34 = \frac{1}{12}` },
          { do: <>With the common denominator 180.</>, math: r`\frac{32/180}{32/180 + 15/180} = \frac{32}{47} \approx 0.68` },
        ]}
        check={<>Three rows of the table are sunny work days, two yes and one no. That would be <M>{r`\frac23 \approx 0.67`}</M>. The model got to 0.68 without ever looking at the combination.</>}
      />
    ),
  },
  {
    id: "nb-b2", band: 2,
    statement: <>There are 4 classes, and features with 3, 3, 5 and 2 possible values. How many probabilities do you have to estimate for naive Bayes, not counting those that follow from the others? And how many without the assumption, with a full table for each class?</>,
    answer: r`39,\ \ 359`, verify: "39, 359",
    solution: (
      <Solve
        idea={<>Count the <strong>free</strong> probabilities. Shares that add up to 1 have one that follows from the others. Naive Bayes needs a small table for each feature in each class. Without the assumption you need one for every <strong>combination</strong> of values.</>}
        steps={[
          { do: <>Four class shares add up to 1. So the last one follows from the others.</>, math: r`4 - 1 = 3` },
          { do: <>In each class: <M>{r`v - 1`}</M> for a feature with v values.</>, math: r`2 + 2 + 4 + 1 = 9, \qquad 3 + 4 \cdot 9 = 39` },
          { do: <>Without the assumption: all combinations.</>, math: r`3 \cdot 3 \cdot 5 \cdot 2 = 90, \qquad 3 + 4 \cdot 89 = 359` },
        ]}
        check={<>Add another feature with 5 values: the first count grows by 16, the second to <M>{r`3 + 4 \cdot 449 = 1799`}</M>. Adding against multiplying: that’s what the assumption buys.</>}
      />
    ),
  },
  {
    id: "nb-b3", band: 2, many: true,
    statement: <>For which kinds of naive Bayes with two classes is the boundary always linear in the features?</>,
    options: opts(<>all features are 0 or 1</>, <>all features are normal, and each has the same variance in both classes</>, <>all features are normal, with different variances in the two classes</>, <>the features are word counts, and each class has its own shares of the words</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Look at the logarithm of the ratio of the two scores. Products become sums. If each feature then contributes something <strong>linear</strong> in <M>{r`x_j`}</M>, the boundary is linear.</>}
        choices={[
          <>Each feature adds one of two numbers. That’s <M>{r`w_j x_j + c_j`}</M>.</>,
          <>The terms with <M>{r`x^2`}</M> are the same in both classes and cancel.</>,
          <>In the logarithm, each bell gives a term with <M>{r`x^2`}</M>, divided by its variance. With different variances these terms don’t cancel when you compare the classes. So an <M>{r`x^2`}</M> stays, and the boundary is curved.</>,
          <>A word that comes x times brings its factor x times. So x times a logarithm.</>,
        ]}
        right="A, B, D"
        check={<>So A, B and D have the same form as logistic regression, <M>{r`b + \mathbf w \cdot \mathbf x`}</M>. They only find the weights in another way: by counting, not by walking downhill.</>}
      />
    ),
  },
  {
    id: "nb-b4", band: 2,
    statement: <>The classes yes and no are equally frequent. One feature value is three times as common in yes as in no. What&rsquo;s the probability of yes with this feature alone? By mistake, the same column is in the table three times. What does naive Bayes say now?</>,
    answer: r`0.75,\ \ \tfrac{27}{28}`, verify: "0.75, 27/28",
    solution: (
      <Solve
        idea={<>One hint that’s three times as common in yes gives the odds 3 to 1. Three equal columns are really still <strong>one</strong> hint. But naive Bayes takes them for three independent ones and multiplies.</>}
        steps={[
          { do: <>The classes are equal, so the odds are 3.</>, math: r`\frac{3}{3 + 1} = 0.75` },
          { do: <>If the column stands there three times, the 3 is multiplied three times.</>, math: r`3 \cdot 3 \cdot 3 = 27, \qquad \frac{27}{28} \approx 0.96` },
        ]}
        check={<>Nothing new was learned, and the model is much surer. The winner is the same, though. That’s typical: with related features the probabilities are too extreme, and the decision is often still right.</>}
      />
    ),
  },
  {
    id: "nb-b5", band: 2,
    statement: <>The spam messages hold 20 words in all, &ldquo;free&rdquo; 4 times and &ldquo;now&rdquo; once. The others hold 30 words, &ldquo;free&rdquo; once and &ldquo;now&rdquo; twice. There are 10 different words, and you add 1 to every count. What&rsquo;s the share of &ldquo;free&rdquo; in spam, and in the others? Both
      classes are equally frequent. What are the odds of spam for the message &ldquo;free free now&rdquo;?</>,
    answer: r`\tfrac16,\ \ \tfrac1{20},\ \ \tfrac{800}{81}`, verify: "1/6, 1/20, 800/81",
    solution: (
      <Solve
        idea={<>Here <strong>words</strong> are counted, not messages. The share of a word in a class: its count plus 1, divided by all words of the class plus the number of different words. In a message, each word brings its factor, a word that comes twice brings it twice.</>}
        steps={[
          { do: <>“free” in spam and in the others.</>, math: r`\frac{4 + 1}{20 + 10} = \frac16, \qquad \frac{1 + 1}{30 + 10} = \frac{1}{20}` },
          { do: <>“now”, in spam and in the others. The denominators are <M>{r`20 + 10`}</M> and <M>{r`30 + 10`}</M>.</>, math: r`\frac{1 + 1}{30} = \frac{1}{15}, \qquad \frac{2 + 1}{40} = \frac{3}{40}` },
          { do: <>The odds for “free free now”.</>, math: r`\left(\frac{1/6}{1/20}\right)^2 \cdot \frac{1/15}{3/40} = \left(\frac{10}{3}\right)^2 \cdot \frac89 = \frac{100}{9} \cdot \frac89 = \frac{800}{81} \approx 9.9` },
        ]}
        check={<>“free” speaks strongly for spam, <M>{r`\frac{10}{3}`}</M> each time, and “now” slightly against it, <M>{r`\frac89`}</M>. The number of messages wasn’t needed, because words are counted.</>}
      />
    ),
  },
  {
    id: "nb-b6", band: 2, many: true,
    statement: <>You smooth by adding the same number <M>{r`\alpha > 0`}</M> to every count. Which are true?</>,
    options: opts(<>No estimated share is 0 any more.</>, <>The larger <M>{r`\alpha`}</M> is, the closer the shares of the values of a feature are to each other.</>, <>The winning class never changes.</>, <>The shares of all values of a feature inside a class still add up to 1.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Smoothing adds the same amount to every count. That lifts the zeros and pulls all shares a little towards each other. Whether it changes the winner, test with a class that has a zero.</>}
        choices={[
          <>Smoothing adds <M>{r`\alpha`}</M> to every count. So every count is at least <M>{r`\alpha`}</M>, which is above 0, and no share can be 0 any more.</>,
          <>For a huge <M>{r`\alpha`}</M> the real counts hardly matter, and all values get the same share.</>,
          <>Before smoothing, a class with one zero has the score 0 and always loses. Afterwards it can win.</>,
          <>That’s why <M>{r`\alpha`}</M> times the number of values is added below.</>,
        ]}
        right="A, B, D"
        check={<>So <M>{r`\alpha`}</M> is a setting to be chosen, like the penalty in ridge regression. Try a few values with cross-validation.</>}
      />
    ),
  },
  {
    id: "nb-b7", band: 2,
    statement: <>Two equally frequent classes have one normal feature with the mean 0. In class A the variance is 1, in class B it&rsquo;s 4. The boundary is where <M>{r`x^2 = c \cdot \ln 2`}</M>. Find <M>c</M>. How many boundary points are there on the line?</>,
    answer: r`\tfrac83,\ \ 2`, verify: "8/3, 2",
    solution: (
      <Solve
        idea={<>On the boundary both bells have the same height (the classes are equally frequent). The height has a factor in front, 1 over the standard deviation. Take logarithms, and only <M>{r`x^2`}</M> is left.</>}
        steps={[
          { do: <>The standard deviations are 1 and 2.</>, math: r`e^{-x^2/2} = \frac12 e^{-x^2/8}` },
          { do: <>On the boundary both bells are equally high. Take the logarithm, and collect the <M>{r`x^2`}</M>.</>, math: r`-\frac{x^2}{2} = -\ln 2 - \frac{x^2}{8} \quad\Rightarrow\quad \frac{x^2}{2} - \frac{x^2}{8} = \ln 2` },
          { do: <>Divide by <M>{r`\frac38`}</M>.</>, math: r`\frac38 x^2 = \ln 2 \quad\Rightarrow\quad x^2 = \frac83 \ln 2` },
          { do: <>Two solutions, plus and minus.</>, math: r`c = \frac83, \qquad 2 \text{ points}` },
        ]}
        check={<>That’s <M>{r`x \approx \pm 1.36`}</M>. Between them the narrow class A wins, outside the wide class B. The means are equal, so a single cut can’t separate anything.</>}
      />
    ),
  },
  {
    id: "nb-b8", band: 2,
    statement: <>A word appears in 80% of the spam messages and in 20% of the others. By which factor does it multiply the odds of spam if it&rsquo;s there? By which if it&rsquo;s not there? Written as a logistic regression with <M>{r`x = 1`}</M> for &ldquo;there&rdquo;, what&rsquo;s{" "}
      <M>{r`e^w`}</M> for this word?</>,
    answer: r`4,\ \ \tfrac14,\ \ 16`, verify: "4, 1/4, 16",
    solution: (
      <Solve
        idea={<>Each word multiplies the odds by the ratio of its shares. If it’s <strong>not</strong> there, that’s evidence too: use the shares of “not there”. The weight of logistic regression is about the <strong>step</strong> from 0 to 1.</>}
        steps={[
          { do: <>If the word is there, divide its share in spam by its share in the others.</>, math: r`\frac{0.8}{0.2} = 4` },
          { do: <>If it’s not there, divide the shares of the messages without it.</>, math: r`\frac{1 - 0.8}{1 - 0.2} = \frac{0.2}{0.8} = \frac14` },
          { do: <>The step from “not there” to “there”.</>, math: r`e^w = \frac{4}{1/4} = 16` },
        ]}
        check={<>The factor <M>{r`\frac14`}</M> goes into the intercept. If you count the words of a text instead, as in nb-b5, words that aren’t there bring no factor at all.</>}
      />
    ),
  },
  {
    id: "nb-c1", band: 3,
    statement: <>Only one in 1,001 parts is faulty, so the odds are 1 to 1,000. There are many tests, and each is twice as likely to ring for a faulty part as for a good one. You only count the tests that ring. How many must ring at least before naive Bayes calls the part faulty? And what&rsquo;s the probability then?</>,
    hints: [<span key="1">Don&rsquo;t work with two scores. What does each ringing test do to the odds?</span>, <span key="2">It doubles them. Which power of 2 is larger than 1,000?</span>],
    answer: r`10,\ \ \tfrac{128}{253}`, verify: "10, 128/253",
    technique: "one number, the odds, and a factor for each hint",
    solution: (
      <Solve
        idea={<>Each test that rings doubles the odds. The odds begin at 1 to 1,000. So ask how many doublings bring them above 1.</>}
        steps={[
          { do: <>Each test that rings doubles the odds. So look for the power of 2 that passes 1,000.</>, math: r`2^9 = 512 < 1000 < 1024 = 2^{10} \quad\Rightarrow\quad 10` },
          { do: <>After ten of them, the odds are the old ones times 1,024.</>, math: r`\frac{1024}{1000}` },
          { do: <>Turn the odds into a probability: divide by the sum of both sides.</>, math: r`\frac{1024}{1024 + 1000} = \frac{1024}{2024} = \frac{128}{253} \approx 0.51` },
        ]}
        check={<>Ten rings, and it’s still nearly a coin toss, because faulty parts are so rare. The starting share is as strong as ten tests that point the other way.</>}
      />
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
      <Solve
        idea={<>Odds after = odds before times the factor of the features. The factor belongs to what’s <strong>inside</strong> the classes, and that hasn’t changed. Only the odds before are new.</>}
        steps={[
          { do: <>Find the factor: 0.5 means the odds 1.</>, math: r`1 = \frac{0.2}{0.8} \cdot L \quad\Rightarrow\quad L = 4` },
          { do: <>Now yes and no are equally frequent, so the odds start at 1. Multiply by the same factor.</>, math: r`\frac{0.5}{0.5} \cdot 4 = 4 \quad\Rightarrow\quad p = \frac45 = 0.8` },
        ]}
        check={<>So when the shares of the classes shift, you replace one number and don’t have to train again. That’s an advantage of models that keep the two parts separate.</>}
      />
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
      <Solve
        idea={<>The yes rows are (0, 1) and (1, 0), the no rows (0, 0) and (1, 1). So look at one feature <strong>alone</strong> inside each class: it’s 1 half of the time, in both. Naive Bayes sees nothing else.</>}
        choices={[
          <>Each class has two rows. In each feature one of them has a 1 and the other a 0. So every share is 1 out of 2.</>,
          <>Each score is the share of the class times two shares of <M>{r`\frac12`}</M>, so <M>{r`\frac12 \cdot \frac12 \cdot \frac12 = \frac18`}</M>. It’s the same for yes and no, whatever the row is.</>,
          <>A full table knows the chance of each <strong>pair</strong> of values. It knows that (0, 1) only happens in yes and (0, 0) only in no. So it gets all four rows right.</>,
          <>The shares are already exactly right. It isn’t data that’s missing. The model can’t express the rule.</>,
        ]}
        right="A, B, C"
        check={<>Inside the class yes, the first feature tells you the second. That’s as far from “independent given the class” as it gets.</>}
      />
    ),
  },
  {
    id: "nb-c4", band: 3,
    statement: <>All features are 0 or 1. Without the naive assumption, one class needs a full table. From how many features on does it need more than a million free probabilities? And how many does naive Bayes need for one class with that many features?</>,
    hints: [<span key="1">How many combinations of <M>d</M> yes-or-no features are there?</span>, <span key="2"><M>{r`2^{10}`}</M> is a little more than a thousand. A million is a thousand times a thousand.</span>],
    answer: r`20,\ \ 20`, verify: "20, 20",
    technique: "2 to the 10 is about a thousand",
    solution: (
      <Solve
        idea={<>A full table for d yes/no features has <M>{r`2^d`}</M> entries, one of which follows from the others. It doubles with every feature. Naive Bayes needs just <strong>one</strong> number for each feature.</>}
        steps={[
          { do: <>Look for the first power above a million.</>, math: r`2^{19} = 524288, \qquad 2^{20} = 1048576`, why: <><MathBlock tight>{r`20 \text{ features}`}</MathBlock></> },
          { do: <>Naive Bayes needs only one number for each feature. So for 20 features that’s</>, math: r`20` },
        ]}
        check={<>To fill a million places with counts you’d need many millions of rows. For 20 shares a few hundred are enough. The assumption is nearly always wrong, and it’s the reason why the method works with so little data.</>}
      />
    ),
  },
];
