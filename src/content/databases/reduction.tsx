import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for databases/bins-samples-and-codes. Recomputed in scripts/alg_cases/reduce.py.
const r = String.raw;

export const REDUCTION_PROBLEMS: Problem[] = [
  {
    id: "rd-a1", band: 1,
    statement: <>A column runs from 5 to 45. You cut it into 4 bins of equal width. How wide is each bin? And in which bin, counted from the left, does the value 27 land?</>,
    answer: r`10,\ \ 3`, verify: "10, 3",
    solution: (
      <Solve
        idea={<><strong>Equal width</strong> means: cut the range from the smallest to the largest value into pieces of the same length. Only the two ends matter, not how many rows there are.</>}
        steps={[
          { do: <>Divide the range from the smallest to the largest value into 4 equal parts.</>, math: r`\frac{45 - 5}{4} = 10` },
          { do: <>Start at the smallest value and go up by 10 each time.</>, math: r`5, \quad 15, \quad 25, \quad 35, \quad 45` },
          { do: <>27 lies between 25 and 35.</>, math: r`\text{bin } 3` },
        ]}
        check={<>Without the edges: <M>{r`(27 - 5)/10 = 2.2`}</M>. So two whole bins lie to the left of 27, and it’s in the third.</>}
      />
    ),
  },
  {
    id: "rd-a2", band: 1,
    statement: <>The values 1, 2, 6, 8, 9, 10, 12, 15, 18, 20, 26, 29 go into 4 bins of equal depth. What&rsquo;s the mean of the second bin? If you smooth by the nearer boundary instead, what does 26 become?</>,
    answer: r`9,\ \ 29`, verify: "9, 29",
    solution: (
      <Solve
        idea={<><strong>Equal depth</strong> means: the same <strong>number</strong> of rows in each bin. So sort first and count. <strong>Smoothing</strong> then replaces the values in a bin: by its mean, or each value by the nearer end of the bin.</>}
        steps={[
          { do: <>12 rows in 4 bins, so 3 in each.</>, why: <><RowTable cols="bin values" rows="1 1,_2,_6 | 2 8,_9,_10 | 3 12,_15,_18 | 4 20,_26,_29" /></> },
          { do: <>The second bin holds 8, 9 and 10. Take their mean.</>, math: r`\frac{8 + 9 + 10}{3} = 9` },
          { do: <>26 is in the last bin, between 20 and 29. Compare the distances.</>, math: r`26 - 20 = 6, \qquad 29 - 26 = 3` },
          { do: <>It goes to the nearer one.</>, math: r`29` },
        ]}
        check={<>Always sort first. If the column had come unsorted and you’d just cut it into threes, the bins would mean nothing.</>}
      />
    ),
  },
  {
    id: "rd-a3", band: 1, many: true,
    statement: <>After which of these can you get the original column back exactly?</>,
    options: opts(<>run-length coding</>, <>rounding prices to whole euros</>, <>replacing city names by numbers, and keeping the list of names</>, <>keeping 3 of 8 principal components</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<><strong>Lossless</strong> means: you can get the original back exactly. <strong>Lossy</strong> means: something is gone for good. The test: can two <strong>different</strong> columns end in the same result? If so, nobody can tell afterwards which one it was.</>}
        choices={[
          <>Run-length coding writes “5 times A” in place of AAAAA. From that you can write down the five letters again exactly. Nothing is lost.</>,
          <>19.80 and 20.30 both become 20. From the 20 nobody can tell which it was, so something is lost.</>,
          <>The list says which number stands for which city. So every number can be turned back into its name, and nothing is lost.</>,
          <>What the other five components held is gone. (Unless it was exactly 0.) Lossy.</>,
        ]}
        right="A, C"
        check={<>Lossy isn’t bad. Rounded prices may be good enough and take far less space. But you have to decide that on purpose, because there’s no way back.</>}
      />
    ),
  },
  {
    id: "rd-a4", band: 1,
    statement: <>A column of 15 letters reads <code>AAAABBBCCCCCCAA</code>. In run-length code, each run is stored as one byte for the letter and one for its length. How many bytes is that? How many would it be for the 15 letters <code>ABABABABABABABA</code>?</>,
    answer: r`8,\ \ 30`, verify: "8, 30",
    solution: (
      <Solve
        idea={<>A <strong>run</strong> is a stretch of equal letters. Run-length code stores each run as (letter, length), so 2 bytes, however long the run is. Count the runs, not the letters.</>}
        steps={[
          { do: <>The runs of the first column.</>, why: <><RowTable cols="run letter length" rows="1 A 4 | 2 B 3 | 3 C 6 | 4 A 2" /><MathBlock tight>{r`4 \cdot 2 = 8 \text{ bytes}`}</MathBlock></> },
          { do: <>In the second column every letter differs from the one before. 15 runs.</>, math: r`15 \cdot 2 = 30 \text{ bytes}` },
        ]}
        check={<>The A comes back at the end of the first column, and that’s a <strong>new</strong> run. Without any code the columns take 15 bytes each. So the code saves almost half in one case and doubles the space in the other. It’s made for sorted columns.</>}
      />
    ),
  },
  {
    id: "rd-a5", band: 1, many: true,
    statement: <>Which of these are right?</>,
    options: opts(<>From a list of 1,000 names you take every 20th, with a random start. That&rsquo;s a systematic sample.</>, <>You pick 4 of 30 villages at random and ask every household there. That&rsquo;s a stratified sample.</>, <>You pick 10 people at random from each age group. That&rsquo;s a stratified sample.</>, <>You draw 50 names and put each one back before the next draw. The same person can appear twice.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>Four ways to draw a sample. <strong>Systematic</strong>: every so-many-th from a list. <strong>Stratified</strong>: some from <strong>every</strong> group. <strong>Cluster</strong>: <strong>everybody</strong> from some groups. <strong>With replacement</strong>: put back, so repeats are possible.</>}
        choices={[
          <>A fixed step through a list, with a random start. Systematic.</>,
          <>Everybody from 4 of the 30 villages. That’s a cluster sample, not a stratified one.</>,
          <>The people are first divided into groups, here by age, and then some are drawn from <strong>each</strong> group. That’s what a stratified sample is.</>,
          <>“With replacement” means that each name goes back into the pot before the next draw. So the same person can be drawn again.</>,
        ]}
        right="A, C, D"
        check={<>To tell B and C apart, ask: is every group present? Stratified: yes, always. Cluster: most of them are missing. Clusters are cheap (you travel to only 4 villages), strata are precise.</>}
      />
    ),
  },
  {
    id: "rd-b1", band: 2,
    statement: <>In a column, six letters appear 1, 2, 4, 8, 16 and 32 times. How many bits does the whole column take with a Huffman code? How long is the longest code word?</>,
    answer: r`119,\ \ 5`, verify: "119, 5",
    solution: (
      <Solve
        idea={<><strong>Huffman</strong>: join the two smallest weights again and again. Each join adds one bit to every letter in it. So the total number of bits is simply the <strong>sum of all joined weights</strong>.</>}
        steps={[
          { do: <>Always join the two smallest numbers that are left.</>, math: r`\begin{gathered}1 + 2 = 3\\ 3 + 4 = 7\\ 7 + 8 = 15\\ 15 + 16 = 31\\ 31 + 32 = 63\end{gathered}` },
          { do: <>Each time a letter is part of a join, its code gets one bit longer. So add up all the results.</>, math: r`3 + 7 + 15 + 31 + 63 = 119` },
          { do: <>The longest code word belongs to the letter that was part of the most joins. The rarest was in all five.</>, math: r`5` },
        ]}
        check={<>Count by lengths: <M>{r`32 \cdot 1 + 16 \cdot 2 + 8 \cdot 3 + 4 \cdot 4 + 2 \cdot 5 + 1 \cdot 5 = 119`}</M>. With 3 bits for each of the 63 letters it would be 189.</>}
      />
    ),
  },
  {
    id: "rd-b2", band: 2,
    statement: <>A column has 1,000,000 rows, each with a city name of 20 bytes. Only 300 different names appear. You store each name once in a list, and in each row only its number in the list, with as few bits as possible (the same for all rows). How many bits is that for a row?
      And how many bytes do the numbers and the list take together?</>,
    answer: r`9,\ \ 1{,}131{,}000`, verify: "9, 1131000",
    solution: (
      <Solve
        idea={<>That’s a <strong>dictionary code</strong>: write each name once in a list, and in the rows only its number. With <M>{r`b`}</M> bits you can write <M>{r`2^b`}</M> different numbers. So look for the smallest <M>{r`b`}</M> that’s enough for 300.</>}
        steps={[
          { do: <>With <M>{r`b`}</M> bits you can tell <M>{r`2^b`}</M> names apart. Find the first power of 2 that covers 300.</>, math: r`2^8 = 256 < 300 \le 512 = 2^9 \quad\Rightarrow\quad 9` },
          { do: <>All rows, in bytes (8 bits each).</>, math: r`\frac{1000000 \cdot 9}{8} = 1125000` },
          { do: <>The list holds each name once.</>, math: r`300 \cdot 20 = 6000` },
          { do: <>Add the numbers and the list.</>, math: r`1125000 + 6000 = 1131000` },
        ]}
        check={<>Before, it was <M>{r`1000000 \cdot 20 = 20000000`}</M> bytes, almost 18 times as much. The list hardly counts, because it doesn’t grow with the rows. And nothing is lost.</>}
      />
    ),
  },
  {
    id: "rd-b3", band: 2,
    statement: <>A company has 800 people in the office, 150 drivers and 50 pilots. You draw 40, 40 and 20 of them at random. How many people does each person in your sample stand for: someone from the office, a driver, a pilot?</>,
    answer: r`20,\ \ 3.75,\ \ 2.5`, verify: "20, 3.75, 2.5",
    solution: (
      <Solve
        idea={<>You asked a different <strong>share</strong> of each group. So each person in the sample stands for a different number of people. That number is the group’s size divided by the number asked: the <strong>weight</strong>.</>}
        steps={[
          { do: <>Divide each group by the number drawn from it. So one person stands for this many.</>, math: r`\frac{800}{40} = 20, \qquad \frac{150}{40} = 3.75, \qquad \frac{50}{20} = 2.5` },
        ]}
        check={<>Everybody must be represented once: <M>{r`40 \cdot 20 + 40 \cdot 3.75 + 20 \cdot 2.5 = 800 + 150 + 50 = 1000`}</M>. You need these weights for a mean over the whole company. Without them the pilots, a twentieth of the staff, would count for a fifth.</>}
      />
    ),
  },
  {
    id: "rd-b4", band: 2, many: true,
    statement: <>Which are true?</>,
    options: opts(<>One outlier can push nearly all rows into a single bin of equal width.</>, <>With equal depth, two rows with the same value can end up in different bins.</>, <>Bins of equal width hold the same number of rows if the values are all different.</>, <>If a length is given in centimetres instead of metres, bins of equal width group the rows differently.</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>Equal <strong>width</strong> looks at the ends only. Equal <strong>depth</strong> looks at the order only. Test each claim with a few numbers.</>}
        choices={[
          <>With 1, 2, 3 and 1000, the width is decided by the 1000, and the other three land in the first bin.</>,
          <>If 7 appears four times and a bin holds three rows, the cut goes through the sevens.</>,
          <>1, 2, 3, 100 are all different. Two bins of equal width hold 3 rows and 1 row.</>,
          <>The ends, the width and every value are all multiplied by 100. Each row stays in its bin.</>,
        ]}
        right="A, B"
        check={<>D is false for a change that isn’t a plain factor, such as <M>{r`x \to \log x`}</M>. That squeezes large values together, so rows move to other bins. Bins of equal depth don’t care even then, because the order stays the same.</>}
      />
    ),
  },
  {
    id: "rd-b5", band: 2,
    statement: <>Ten customers are sorted by age, and you know who bought. Cut P leaves 4 rows on the left, all of them buyers, and on the right 3 buyers and 3 others. Cut Q leaves 5 buyers on the left, and on the right 2 buyers and 3 others. What&rsquo;s the weighted entropy of P,
      and of Q? (<M>{r`H(\tfrac25) = 0.971`}</M>.)</>,
    answer: r`0.6,\ \ 0.4855`, verify: "0.6, 0.4855",
    solution: (
      <Solve
        idea={<><strong>Entropy</strong> measures how mixed a group is: 0 if all are alike, 1 for half and half. To judge a cut, take the entropy of both sides and weight each by its share of the rows. The lower the result, the better the cut.</>}
        steps={[
          { do: <>Cut P: left 4 rows, all alike. Right 3 and 3.</>, math: r`\frac{4}{10} \cdot 0 + \frac{6}{10} \cdot 1 = 0.6` },
          { do: <>Cut Q: left 5 rows, all alike. Right 2 buyers of 5.</>, math: r`\frac{5}{10} \cdot 0 + \frac{5}{10} \cdot 0.971 = 0.4855` },
        ]}
        check={<>Q is better. It moves one more buyer to the pure side: that side grows and stays pure, and the right side gets a little less mixed. Both help. This is just how a decision tree chooses its cuts.</>}
      />
    ),
  },
  {
    id: "rd-b6", band: 2,
    statement: <>Two bins hold the values 2, 4, 9 and 10, 10, 13. Smoothing replaces each value. How large is the sum of the squared changes if you use the mean of each bin? And if you use the nearer boundary?</>,
    answer: r`32,\ \ 4`, verify: "32, 4",
    solution: (
      <Solve
        idea={<>Smoothing changes the values a little. Measure the change: for each value, the old minus the new, squared, and add up. Do that once with the mean of the bin, once with the nearer boundary.</>}
        steps={[
          { do: <>Work out the mean of each bin.</>, math: r`\frac{2 + 4 + 9}{3} = 5, \qquad \frac{10 + 10 + 13}{3} = 11` },
          { do: <>The squared changes with the means.</>, math: r`(9 + 1 + 16) + (1 + 1 + 4) = 26 + 6 = 32` },
          { do: <>With the boundaries: 2 and 9 stay. 4 is 2 away from 2 and 5 away from 9, so it becomes 2. In the second bin the middle 10 already equals the boundary.</>, math: r`2^2 = 4` },
        ]}
        check={<>Isn’t the mean supposed to be best? It’s the best <strong>single</strong> value for a bin. The boundaries are two values, so they can be closer. But they keep the extremes, and those are often the noise you wanted to get rid of.</>}
      />
    ),
  },
  {
    id: "rd-b7", band: 2, many: true,
    statement: <>A café has one row of sales for each day of the last ten years. You start at a random one of the first 7 rows and take every 7th row from there. Which are true?</>,
    options: opts(<>Before you choose the start, every day has the same chance of being taken.</>, <>The sample contains all days of the week.</>, <>The mean of the sample is close to the mean of all days, because the sample has more than 500 rows.</>, <>With every 10th row instead, all days of the week would appear.</>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>Two questions about a sample. Has every row the same <strong>chance</strong>? And is the sample a fair <strong>picture</strong>? With a step that matches a rhythm in the data, the first can be true and the second false.</>}
        choices={[
          <>Each row belongs to exactly one of the 7 possible starts. So its chance is 1 in 7.</>,
          <>Every step is exactly one week. If you start on a Sunday, you only get Sundays.</>,
          <>500 Sundays tell you as little about Tuesdays as 5 do. A larger sample doesn’t repair a wrong one.</>,
          <>10 and 7 share no factor. So the steps run through all seven days: 0, 3, 6, 2, 5, 1, 4.</>,
        ]}
        right="A, D"
        check={<>Check D by counting: 10 days later is 3 weekdays further. From Sunday: Wednesday, Saturday, Tuesday, Friday, Monday, Thursday, and then Sunday again. All seven.</>}
      />
    ),
  },
  {
    id: "rd-b8", band: 2,
    statement: <>The code words are A = 0, B = 10, C = 110, D = 111. How many letters are in the message 0110100111? And how many bits does a column take in which A, B, C and D appear 50, 25, 15 and 10 times?</>,
    answer: r`5,\ \ 175`, verify: "5, 175",
    solution: (
      <Solve
        idea={<>In this code no code word is the <strong>beginning</strong> of another one. So you can read from the left and write down a letter as soon as one fits. You never have to go back. For the bits, multiply how often each letter comes by its length.</>}
        steps={[
          { do: <>Read from the left. As soon as the bits so far are a code word, write down its letter.</>, why: <><RowTable cols="bits letter" rows="0 A | 110 C | 10 B | 0 A | 111 D" /><MathBlock tight>{r`5 \text{ letters}`}</MathBlock></> },
          { do: <>For the whole column, multiply each number of letters by the length of its code.</>, math: r`50 \cdot 1 + 25 \cdot 2 + 15 \cdot 3 + 10 \cdot 3 = 50 + 50 + 45 + 30 = 175` },
        ]}
        check={<>Huffman’s joins: <M>{r`10 + 15 = 25`}</M>, then <M>{r`25 + 25 = 50`}</M>, then <M>{r`50 + 50 = 100`}</M>. Together 175 too, so this code is as good as it gets. With 2 bits for each of the 100 letters it would be 200.</>}
      />
    ),
  },
  {
    id: "rd-c1", band: 3,
    statement: <>Ten letters appear equally often. In their Huffman code, how many letters get a code word of 4 bits? And how many bits does a letter take on average?</>,
    hints: [<span key="1">With equal weights, the tree becomes as even as it can. What do its levels look like with ten leaves?</span>, <span key="2">A tree with all leaves on level 3 has 8 of them. Each leaf you split gives one more leaf.</span>],
    answer: r`4,\ \ 3.4`, verify: "4, 3.4",
    technique: "equal weights give the flattest tree",
    solution: (
      <Solve
        idea={<>With equal frequencies, the Huffman tree is as flat as possible. Level 3 has 8 places. For ten letters you need two more, and you get one more each time you <strong>split</strong> a leaf into two on the next level.</>}
        steps={[
          { do: <>Split 2 of the 8 leaves. 6 stay on level 3, and there are</>, math: r`2 \cdot 2 = 4 \text{ on level } 4` },
          { do: <>Together <M>{r`6 + 4 = 10`}</M> letters. The average length.</>, math: r`\frac{6 \cdot 3 + 4 \cdot 4}{10} = \frac{34}{10} = 3.4` },
        ]}
        check={<>The entropy is <M>{r`\log_2 10 \approx 3.32`}</M>, and no code can be below that. A fixed length would need 4 bits. So Huffman lies close to the best.</>}
      />
    ),
  },
  {
    id: "rd-c2", band: 3,
    statement: <>A column of 1,000 rows holds 5 different values. The most frequent one fills 600 rows. You may sort the rows as you like. What&rsquo;s the smallest number of runs the column can have, and what&rsquo;s the largest?</>,
    hints: [<span key="1">The smallest is easy. For the largest, no two equal values should be neighbours. Can that work here?</span>, <span key="2">600 equal rows have only 400 others to separate them.</span>],
    answer: r`5,\ \ 801`, verify: "5, 801",
    technique: "count the separators",
    solution: (
      <Solve
        idea={<>Few runs: put equal values together. Many runs: keep them apart. The frequent value is the problem, because its 600 copies need something <strong>between</strong> them, and there are only 400 other rows.</>}
        steps={[
          { do: <>Sorted: one run for each value.</>, math: r`5` },
          { do: <>For the most runs, put each of the 400 others alone between two copies of the frequent one. They cut the 600 into at most</>, math: r`400 + 1 = 401 \text{ groups}` },
          { do: <>Together with the separators.</>, math: r`401 + 400 = 801` },
        ]}
        check={<>Would another way give more? Every run of the frequent value needs a separator before the next one. So 401 groups is the limit. Without such a frequent value it could be up to 1,000 runs. So the order decides between 5 and 801, and that’s why databases sort a column before they compress it.</>}
      />
    ),
  },
  {
    id: "rd-c3", band: 3, many: true,
    statement: <>A long column has known shares for each letter, and the letters come independently of each other. Which are true for codes that give each letter its own code word?</>,
    hints: [<span key="1">What does the entropy say about the average length?</span>, <span key="2">It&rsquo;s a lower limit for every code. Huffman reaches it only when each share is <M>{r`\tfrac12, \tfrac14, \tfrac18, \dots`}</M>, and it&rsquo;s never more than 1 bit above.</span>],
    options: opts(<>No code that can be read back without doubt has an average length below the entropy.</>, <>If the shares are <M>{r`\tfrac12, \tfrac14, \tfrac18, \tfrac18`}</M>, the average length of the Huffman code equals the entropy.</>, <>The Huffman code is always less than 1 bit above the entropy.</>, <>With shares 0.99 and 0.01, the Huffman code comes close to the entropy.</>),
    verify: "A, B, C",
    technique: "entropy is the floor, and whole bits are the price",
    solution: (
      <Solve
        idea={<>The <strong>entropy</strong> is the number of bits that a letter really carries, on average: <M>{r`\sum p \log_2 \frac1p`}</M>. No code can do with less. Huffman is the best code that gives each letter its own word, but words have <strong>whole</strong> numbers of bits.</>}
        choices={[
          <>The entropy is the average number of bits that’s needed at least, whatever code you choose. A shorter average would mean that two different texts share a code.</>,
          <>The lengths are 1, 2, 3 and 3, exactly <M>{r`\log_2 \frac1p`}</M> each. The average is <M>{r`\frac12 + \frac12 + \frac38 + \frac38 = 1.75`}</M>, and so is the entropy.</>,
          <>Round each <M>{r`\log_2 \frac1p`}</M> up to a whole number. That costs less than 1 bit, and Huffman is at least as good.</>,
          <>Two letters need 1 bit each, so the average is 1. The entropy is only about 0.08.</>,
        ]}
        right="A, B, C"
        check={<>For D: <M>{r`0.99 \cdot 0.0145 + 0.01 \cdot 6.64 \approx 0.08`}</M>. The trouble isn’t Huffman, but whole bits for single letters. A code for blocks of several letters does much better.</>}
      />
    ),
  },
  {
    id: "rd-c4", band: 3,
    statement: <>A town has two halves of equal size. In the first, everybody earns 10, and in the second, everybody earns 30. You estimate the mean from a small sample. Find the variance of your estimate for three plans: one person from each half; two people drawn at random from the whole
      town, with replacement; one half chosen at random, and everybody in it asked.</>,
    hints: [<span key="1">For each plan, list the results that can come out, and how likely they are.</span>, <span key="2">The first plan always gives the same result. The last one gives 10 or 30.</span>],
    answer: r`0,\ \ 50,\ \ 100`, verify: "0, 50, 100",
    technique: "only what differs between samples can go wrong",
    solution: (
      <Solve
        idea={<>The <strong>variance</strong> of an estimate says how far it lies from the truth, squared, on average. The truth here is 20. For each plan, list the possible estimates with their chances.</>}
        steps={[
          { do: <>One person from each half: always one 10 and one 30.</>, math: r`\frac{10 + 30}{2} = 20 \quad\Rightarrow\quad \text{variance } 0` },
          { do: <>Two at random: the estimates 10, 20, 30 with the chances <M>{r`\frac14, \frac12, \frac14`}</M>.</>, math: r`\frac14 \cdot 100 + \frac12 \cdot 0 + \frac14 \cdot 100 = 50` },
          { do: <>One whole half: 10 or 30, always 10 away.</>, math: r`10^2 = 100` },
        ]}
        check={<>The last plan asks half of the town and does worst. The first asks two people and does best. So: stratify if the groups differ from each other. Use clusters only if each group looks like the whole.</>}
      />
    ),
  },
];
