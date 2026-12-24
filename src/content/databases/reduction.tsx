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
      <>
        <MathBlock>{r`\frac{45 - 5}4 = 10, \qquad \text{edges } 5,\ 15,\ 25,\ 35,\ 45.`}</MathBlock>
        <p>27 lies between 25 and 35, so in the third bin.</p>
        <p><strong>Check:</strong> <M>{r`(27 - 5)/10 = 2.2`}</M>. Two whole bins lie to its left. The number of rows never appeared: equal width only looks at the two ends.</p>
      </>
    ),
  },
  {
    id: "rd-a2", band: 1,
    statement: <>The values 1, 2, 6, 8, 9, 10, 12, 15, 18, 20, 26, 29 go into 4 bins of equal depth. What&rsquo;s the mean of the second bin? If you smooth by the nearer boundary instead, what does 26 become?</>,
    answer: r`9,\ \ 29`, verify: "9, 29",
    solution: (
      <>
        <p>12 rows in 4 bins, so 3 in each: (1, 2, 6), (8, 9, 10), (12, 15, 18), (20, 26, 29). The second one has the mean 9.</p>
        <p>26 is in the last bin, between the boundaries 20 and 29. It&rsquo;s 6 away from the first and 3 from the second, so it becomes 29.</p>
        <p><strong>Check:</strong> equal depth only counts rows. So sort first, always. The bins would be wrong if the column came unsorted.</p>
      </>
    ),
  },
  {
    id: "rd-a3", band: 1, many: true,
    statement: <>After which of these can you get the original column back exactly?</>,
    options: opts(<>run-length coding</>, <>rounding prices to whole euros</>, <>replacing city names by numbers, and keeping the list of names</>, <>keeping 3 of 8 principal components</>),
    verify: "A, C",
    solution: (
      <>
        <p>A and C only write the same thing in another way. &ldquo;5 times A&rdquo; is AAAAA again, and the list turns each number back into its city.</p>
        <p><strong>B</strong>: 19.80 and 20.30 both become 20. Nobody can tell afterwards which one it was.</p>
        <p><strong>D</strong>: what the other five components held is gone. (Unless it was exactly 0.)</p>
        <p><strong>Check:</strong> the test is always the same. Can two different columns end in the same result? Then it&rsquo;s lossy.</p>
      </>
    ),
  },
  {
    id: "rd-a4", band: 1,
    statement: <>A column of 15 letters reads <code>AAAABBBCCCCCCAA</code>. In run-length code, each run is stored as one byte for the letter and one for its length. How many bytes is that? How many would it be for the 15 letters <code>ABABABABABABABA</code>?</>,
    answer: r`8,\ \ 30`, verify: "8, 30",
    solution: (
      <>
        <p>The runs are 4 A, 3 B, 6 C and 2 A. Four runs take 8 bytes instead of 15.</p>
        <p>In the second column every letter is a run of its own. 15 runs take 30 bytes, twice as much as before.</p>
        <p><strong>Check:</strong> the A comes back at the end, and that&rsquo;s a new run. Run-length code pays off for sorted columns, and it can hurt for mixed ones.</p>
      </>
    ),
  },
  {
    id: "rd-a5", band: 1, many: true,
    statement: <>Which of these are right?</>,
    options: opts(<>From a list of 1,000 names you take every 20th, with a random start. That&rsquo;s a systematic sample.</>, <>You pick 4 of 30 villages at random and ask every household there. That&rsquo;s a stratified sample.</>, <>You pick 10 people at random from each age group. That&rsquo;s a stratified sample.</>, <>You draw 50 names and put each one back before the next draw. The same person can appear twice.</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A: a fixed step through a list. C: some from <em>every</em> group. D: that&rsquo;s what drawing with replacement means.</p>
        <p><strong>B</strong> takes <em>all</em> from <em>some</em> groups. That&rsquo;s a cluster sample.</p>
        <p><strong>Check:</strong> ask whether each group is present. Stratified: yes, always. Cluster: most of them are missing.</p>
      </>
    ),
  },
  {
    id: "rd-b1", band: 2,
    statement: <>In a column, six letters appear 1, 2, 4, 8, 16 and 32 times. How many bits does the whole column take with a Huffman code? How long is the longest code word?</>,
    answer: r`119,\ \ 5`, verify: "119, 5",
    solution: (
      <>
        <p>Merge the two smallest again and again. The bits are the sum of all merged weights:</p>
        <MathBlock>{r`1 + 2 = 3, \quad 3 + 4 = 7, \quad 7 + 8 = 15, \quad 15 + 16 = 31, \quad 31 + 32 = 63.`}</MathBlock>
        <p>Together that&rsquo;s 119. The two rarest letters were part of all five merges, so their code words have 5 bits.</p>
        <p><strong>Check:</strong> by lengths, <M>{r`32 \cdot 1 + 16 \cdot 2 + 8 \cdot 3 + 4 \cdot 4 + 2 \cdot 5 + 1 \cdot 5 = 119`}</M>. With 3 bits for every letter it would be 189.</p>
      </>
    ),
  },
  {
    id: "rd-b2", band: 2,
    statement: <>A column has 1,000,000 rows, each with a city name of 20 bytes. Only 300 different names appear. You store each name once in a list, and in each row only its number in the list, with as few bits as possible (the same for all rows). How many bits is that for a row?
      And how many bytes do the numbers and the list take together?</>,
    answer: r`9,\ \ 1{,}131{,}000`, verify: "9, 1131000",
    solution: (
      <>
        <p><M>{r`2^8 = 256`}</M> is too few numbers, and <M>{r`2^9 = 512`}</M> is enough. So 9 bits.</p>
        <MathBlock>{r`\frac{9{,}000{,}000}8 = 1{,}125{,}000, \qquad 300 \cdot 20 = 6{,}000.`}</MathBlock>
        <p>Together 1,131,000 bytes.</p>
        <p><strong>Check:</strong> before, it was 20,000,000 bytes, almost 18 times as much. The list hardly counts, because it doesn&rsquo;t grow with the rows.</p>
      </>
    ),
  },
  {
    id: "rd-b3", band: 2,
    statement: <>A company has 800 people in the office, 150 drivers and 50 pilots. You draw 40, 40 and 20 of them at random. How many people does each person in your sample stand for: someone from the office, a driver, a pilot?</>,
    answer: r`20,\ \ 3.75,\ \ 2.5`, verify: "20, 3.75, 2.5",
    solution: (
      <>
        <MathBlock>{r`\frac{800}{40} = 20, \qquad \frac{150}{40} = 3.75, \qquad \frac{50}{20} = 2.5.`}</MathBlock>
        <p>These are the weights you need when you calculate a mean for the whole company. Without them the pilots count far too much.</p>
        <p><strong>Check:</strong> <M>{r`40 \cdot 20 + 40 \cdot 3.75 + 20 \cdot 2.5 = 800 + 150 + 50`}</M>. Everybody is represented once.</p>
      </>
    ),
  },
  {
    id: "rd-b4", band: 2, many: true,
    statement: <>Which are true?</>,
    options: opts(<>One outlier can push nearly all rows into a single bin of equal width.</>, <>With equal depth, two rows with the same value can end up in different bins.</>, <>Bins of equal width hold the same number of rows if the values are all different.</>, <>If a length is given in centimetres instead of metres, bins of equal width group the rows differently.</>),
    verify: "A, B",
    solution: (
      <>
        <p>A: the outlier alone decides the width. B: if 7 appears four times and a bin holds three rows, the cut goes through the sevens. (Programs often keep equal values together, and then the depths differ a little.)</p>
        <p><strong>C</strong>: 1, 2, 3, 100 are all different, and with two bins they split into 3 rows and 1.</p>
        <p><strong>D</strong>: the ends and the width are all multiplied by 100, and so is every value. Each row stays in its bin.</p>
        <p><strong>Check:</strong> D fails for a change such as <M>{r`x \to \log x`}</M>. It squeezes large values together, so the bins of equal width do group the rows differently. Bins of equal depth still don&rsquo;t, because the order is the same.</p>
      </>
    ),
  },
  {
    id: "rd-b5", band: 2,
    statement: <>Ten customers are sorted by age, and you know who bought. Cut P leaves 4 rows on the left, all of them buyers, and on the right 3 buyers and 3 others. Cut Q leaves 5 buyers on the left, and on the right 2 buyers and 3 others. What&rsquo;s the weighted entropy of P,
      and of Q? (<M>{r`H(\tfrac25) = 0.971`}</M>.)</>,
    answer: r`0.6,\ \ 0.4855`, verify: "0.6, 0.4855",
    solution: (
      <>
        <p>A pure side has the entropy 0, and a side that&rsquo;s half and half has 1.</p>
        <MathBlock>{r`P:\ \tfrac4{10} \cdot 0 + \tfrac6{10} \cdot 1 = 0.6, \qquad Q:\ \tfrac5{10} \cdot 0 + \tfrac5{10} \cdot 0.971 = 0.4855.`}</MathBlock>
        <p>Q is better, because it leaves less uncertainty.</p>
        <p><strong>Check:</strong> Q moves one more buyer to the pure side. The left stays pure and grows, and the right becomes less mixed. Both help.</p>
      </>
    ),
  },
  {
    id: "rd-b6", band: 2,
    statement: <>Two bins hold the values 2, 4, 9 and 10, 10, 13. Smoothing replaces each value. How large is the sum of the squared changes if you use the mean of each bin? And if you use the nearer boundary?</>,
    answer: r`32,\ \ 4`, verify: "32, 4",
    solution: (
      <>
        <p>The means are 5 and 11:</p>
        <MathBlock>{r`(9 + 1 + 16) + (1 + 1 + 4) = 26 + 6 = 32.`}</MathBlock>
        <p>With the boundaries, 2 and 9 stay, and 4 moves to 2. In the second bin nothing moves, because the middle 10 equals the lower boundary. So the sum is <M>{r`2^2 = 4`}</M>.</p>
        <p><strong>Check:</strong> the mean is the best <em>single</em> value for a bin. The boundaries are two values, so they can be closer. But they keep the extremes, and it&rsquo;s often the extremes that are noise.</p>
      </>
    ),
  },
  {
    id: "rd-b7", band: 2, many: true,
    statement: <>A café has one row of sales for each day of the last ten years. You start at a random one of the first 7 rows and take every 7th row from there. Which are true?</>,
    options: opts(<>Before you choose the start, every day has the same chance of being taken.</>, <>The sample contains all days of the week.</>, <>The mean of the sample is close to the mean of all days, because the sample has more than 500 rows.</>, <>With every 10th row instead, all days of the week would appear.</>),
    verify: "A, D",
    solution: (
      <>
        <p>A: each row belongs to exactly one of the 7 possible starts, so the chance is <M>{r`\tfrac17`}</M>. D: 10 and 7 share no factor, so the steps run through all seven days: 0, 3, 6, 2, 5, 1, 4.</p>
        <p><strong>B</strong>: every step is exactly one week. If you start on a Sunday, you only get Sundays.</p>
        <p><strong>C</strong>: with only Sundays, 500 rows help as little as 5. A larger sample doesn&rsquo;t repair a wrong one.</p>
        <p><strong>Check:</strong> A and B together show that the same chance for everybody isn&rsquo;t enough. The rows aren&rsquo;t drawn independently of each other.</p>
      </>
    ),
  },
  {
    id: "rd-b8", band: 2,
    statement: <>The code words are A = 0, B = 10, C = 110, D = 111. How many letters are in the message 0110100111? And how many bits does a column take in which A, B, C and D appear 50, 25, 15 and 10 times?</>,
    answer: r`5,\ \ 175`, verify: "5, 175",
    solution: (
      <>
        <p>Read from the left, and write a letter as soon as one fits: 0, 110, 10, 0, 111 is A C B A D. You never have to go back, because no code word is the beginning of another.</p>
        <MathBlock>{r`50 \cdot 1 + 25 \cdot 2 + 15 \cdot 3 + 10 \cdot 3 = 175.`}</MathBlock>
        <p><strong>Check:</strong> Huffman&rsquo;s merges give <M>{r`25 + 50 + 100 = 175`}</M> too, so this code is as good as it gets. With 2 bits for each letter it would be 200.</p>
      </>
    ),
  },
  {
    id: "rd-c1", band: 3,
    statement: <>Ten letters appear equally often. In their Huffman code, how many letters get a code word of 4 bits? And how many bits does a letter take on average?</>,
    hints: [<span key="1">With equal weights, the tree becomes as even as it can. What do its levels look like with ten leaves?</span>, <span key="2">A tree with all leaves on level 3 has 8 of them. Each leaf you split gives one more leaf.</span>],
    answer: r`4,\ \ 3.4`, verify: "4, 3.4",
    technique: "equal weights give the flattest tree",
    solution: (
      <>
        <p>Eight leaves fill level 3. For ten, split two of them: 6 leaves stay on level 3, and 4 land on level 4.</p>
        <MathBlock>{r`\frac{6 \cdot 3 + 4 \cdot 4}{10} = 3.4.`}</MathBlock>
        <p><strong>Check:</strong> the entropy is <M>{r`\log_2 10 \approx 3.32`}</M>, and no code can be below that. A fixed length needs 4 bits.</p>
      </>
    ),
  },
  {
    id: "rd-c2", band: 3,
    statement: <>A column of 1,000 rows holds 5 different values. The most frequent one fills 600 rows. You may sort the rows as you like. What&rsquo;s the smallest number of runs the column can have, and what&rsquo;s the largest?</>,
    hints: [<span key="1">The smallest is easy. For the largest, no two equal values should be neighbours. Can that work here?</span>, <span key="2">600 equal rows have only 400 others to separate them.</span>],
    answer: r`5,\ \ 801`, verify: "5, 801",
    technique: "count the separators",
    solution: (
      <>
        <p>Sorted, each value is one run: 5.</p>
        <p>For the most runs, use the 400 others as separators, each one alone. They cut the 600 into at most 401 groups. So there are at most <M>{r`401 + 400 = 801`}</M> runs, and with single separators everywhere you get them all.</p>
        <p><strong>Check:</strong> without that one frequent value it would be up to 1,000 runs, one for each row. So the order of the rows decides between 5 and 801. That&rsquo;s why databases sort a column before they compress it.</p>
      </>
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
      <>
        <p>A is the meaning of entropy. B: the lengths are 1, 2, 3 and 3, and the average is <M>{r`\tfrac12 + \tfrac12 + \tfrac38 + \tfrac38 = 1.75`}</M>. Those lengths are exactly <M>{r`\log_2 \tfrac1p`}</M>, so it&rsquo;s the entropy too. C: choose for each letter
          the length <M>{r`\log_2 \tfrac1p`}</M>, rounded up. That&rsquo;s less than 1 bit too much, and Huffman is at least as good.</p>
        <p><strong>D</strong>: two letters need 1 bit each, so the average is 1. The entropy is only about 0.08.</p>
        <p><strong>Check:</strong> in D, a code for blocks of several letters does much better. Whole bits for single letters are the problem, not Huffman.</p>
      </>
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
      <>
        <p>One from each half (stratified): always <M>{r`(10 + 30)/2 = 20`}</M>. The variance is 0.</p>
        <p>Two at random: 10, 20 or 30 with the chances <M>{r`\tfrac14, \tfrac12, \tfrac14`}</M>. The variance is <M>{r`\tfrac14 \cdot 100 + \tfrac14 \cdot 100 = 50`}</M>.</p>
        <p>One whole half (a cluster): 10 or 30, always 10 away from the truth. The variance is 100.</p>
        <p><strong>Check:</strong> the last plan asks half the town and does worst, and the first asks two people and does best. Stratify when the groups differ from each other. Use clusters when each group looks like the whole.</p>
      </>
    ),
  },
];
