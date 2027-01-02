import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Boxes, overlaps, tidying up and average precision with small numbers. Recomputed in scripts/alg_cases/boxing.py.
const r = String.raw;

export const BOX_PROBLEMS: Problem[] = [
  {
    id: "vb-a1", band: 1,
    statement: <>Two boxes, given as (left, top, right, bottom): A = (0, 0, 6, 4) and B = (2, 1, 8, 5). How large is the common area, how large the covered one, and what&rsquo;s the IoU?</>,
    answer: r`12,\ 36,\ \tfrac13`, verify: "12, 36, 1/3",
    solution: (
      <Solve
        idea={<>The common part is a box as well. Its left edge is the <strong>larger</strong> of the two left edges, its right edge the <strong>smaller</strong> of the two right ones. The same goes for top and bottom.</>}
        steps={[
          { do: <>Width of the common part.</>, math: r`\min(6, 8) - \max(0, 2) = 6 - 2 = 4` },
          { do: <>Its height.</>, math: r`\min(4, 5) - \max(0, 1) = 4 - 1 = 3` },
          { do: <>Common area.</>, math: r`4\cdot 3 = 12` },
          { do: <>Covered: both areas, minus what was counted twice.</>, math: r`24 + 24 - 12 = 36` },
          { do: <>The score.</>, math: r`12/36 = \tfrac13` },
        ]}
        check={<>Half of each box lies in the other one, and still the score is only a third. That&rsquo;s typical of IoU.</>}
      />
    ),
  },
  {
    id: "vb-a2", band: 1,
    statement: <>A = (0, 0, 4, 4) and C = (5, 6, 9, 9). A colleague works out the common area as (4 &minus; 5) &middot; (4 &minus; 6) = 2. What went wrong, and what&rsquo;s the true IoU?</>,
    answer: r`0`, verify: "0",
    solution: (
      <Solve
        idea={<>A negative width means: there&rsquo;s a <strong>gap</strong> between the boxes. Two negative numbers give a positive product, so you have to cut each of them off at 0 <em>before</em> multiplying.</>}
        steps={[
          { do: <>Width and height, cut off at 0.</>, math: r`\max(0, 4 - 5) = 0, \qquad \max(0, 4 - 6) = 0` },
          { do: <>Common area and IoU.</>, math: r`0\cdot 0 = 0, \qquad \mathrm{IoU} = 0` },
        ]}
        check={<>Draw it: C begins to the right of A and below it. They don&rsquo;t touch. This mistake has got into many programs because it only shows when <em>both</em> directions have a gap.</>}
      />
    ),
  },
  {
    id: "vb-a3", band: 1,
    statement: <>After three rounds of pooling by 2, a picture of 416 by 416 pixels has become a map. How many places does it have? The network gives 5 numbers plus one for each of 80 kinds at each place. How many numbers is that in total? (Each place reports at most one thing.)</>,
    answer: r`2704,\ 229840`, verify: "2704, 229840",
    solution: (
      <Solve
        idea={<>Each pooling by 2 halves the side of the map, so three of them divide it by 8. Each place of the small map then answers the <strong>same list of questions</strong>, so multiply the number of places by the length of that list.</>}
        steps={[
          { do: <>The side of the map.</>, math: r`416/2^3 = 52` },
          { do: <>Places.</>, math: r`52\cdot 52 = 2704` },
          { do: <>Numbers per place: 1 for &ldquo;there?&rdquo;, 4 for the box, 80 for the kinds.</>, math: r`5 + 80 = 85` },
          { do: <>In total.</>, math: r`2704\cdot 85 = 229{,}840` },
        ]}
        check={<>That&rsquo;s nearly half as many numbers as the colour picture has (519,168). But they all come from a single pass.</>}
      />
    ),
  },
  {
    id: "vb-a4", band: 1,
    statement: <>A detector makes 40 reports, and 30 of them are right. There are 50 things in the pictures. What are precision and recall? What&rsquo;s F1 (three decimals)?</>,
    answer: r`0.75,\ 0.6,\ 0.667`, verify: "0.75, 0.6, 0.667",
    solution: (
      <Solve
        idea={<><strong>Precision</strong> asks: of everything it reported, how much was right? <strong>Recall</strong> asks: of everything that was there, how much did it find? The 30 hits are on top in both, and only the number below changes.</>}
        steps={[
          { do: <>Of all reports.</>, math: r`30/40 = 0.75` },
          { do: <>Of all things.</>, math: r`30/50 = 0.6` },
          { do: <>F1.</>, math: r`\frac{2\cdot 0.75\cdot 0.6}{0.75 + 0.6} = \frac{0.9}{1.35} = 0.667` },
        ]}
        check={<>F1 can also be written as 2 &middot; hits / (reports + things) = 60/90 = 2/3. The same.</>}
      />
    ),
  },
  {
    id: "vb-a5", band: 1, many: true,
    statement: <>Which of these reports count as false alarms at an IoU threshold of 0.5?</>,
    options: opts(<>Right label, IoU 0.45.</>, <>Right label, IoU 0.8, but a surer report has already claimed the same thing.</>, <>Wrong label, IoU 0.95.</>, <>Right label, IoU 0.52, the only report for this thing.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>A hit needs all three: the right label, enough overlap, and a true box that&rsquo;s <strong>still free</strong>.</>}
        choices={[
          <>This is a false alarm, because 0.45 is below the threshold of 0.5, even if the box looks nearly right.</>,
          <>This is a false alarm as well. Each thing can be found only once, so the second report has nothing left to find.</>,
          <>This is a false alarm. The box sits excellently, but the name is wrong, and both have to be right.</>,
          <>This is a hit. An overlap of 0.52 is enough, the label is right, and nobody else has claimed the thing.</>,
        ]}
        right="A, B, C"
        check={<>Case A hurts twice: a false alarm is added, <em>and</em> the thing counts as not found.</>}
      />
    ),
  },
  {
    id: "vb-b1", band: 2,
    statement: <>Four boxes with their certainty: A = (0, 0, 10, 10) 0.9; B = (1, 0, 11, 10) 0.8; C = (6, 0, 16, 10) 0.7; D = (20, 0, 30, 10) 0.6. Which boxes stay with a limit of 0.5? How many stay with a limit of 0.2?</>,
    answer: r`A,\ C,\ D;\ \ 2`, verify: "A, C, D, 2",
    solution: (
      <Solve
        idea={<>The surest box stays and throws out everybody who overlaps it by <strong>more</strong> than the limit. Then the next surest of those who are left has its turn.</>}
        steps={[
          { do: <>A against B: common 9 &middot; 10.</>, math: r`\frac{90}{200 - 90} = 0.82` },
          { do: <>A against C: common 4 &middot; 10. A against D: nothing.</>, math: r`\frac{40}{200 - 40} = 0.25, \qquad 0` },
          { do: <>Limit 0.5: B goes. C and D stay, and they don&rsquo;t touch each other.</>, math: r`A,\ C,\ D` },
          { do: <>Limit 0.2: C goes as well, since 0.25 &gt; 0.2.</>, math: r`A,\ D: \text{ two boxes}` },
        ]}
        check={<>B and C overlap by 50/150 = 0.33, but that plays no part: B is gone already, and whoever is gone throws nobody out.</>}
      />
    ),
  },
  {
    id: "vb-b2", band: 2,
    statement: <>Five reports, sorted by certainty: right, wrong, right, right, wrong. There are four things. What&rsquo;s the average precision, with the smoothed precision (three decimals)?</>,
    answer: r`0.625`, verify: "0.625",
    solution: (
      <Solve
        idea={<>After each report, note the precision. Each hit moves the recall up by one quarter. Add up for each hit: a quarter times the <strong>best precision from there on</strong>.</>}
        steps={[
          { do: <>Precision after each report.</>, math: r`1,\ \tfrac12,\ \tfrac23,\ \tfrac34,\ \tfrac35` },
          { do: <>Smoothed: the largest value from here to the end.</>, math: r`1,\ \tfrac34,\ \tfrac34,\ \tfrac34,\ \tfrac35` },
          { do: <>The hits are reports 1, 3 and 4.</>, math: r`\tfrac14\big(1 + \tfrac34 + \tfrac34\big) = \tfrac14\cdot 2.5 = 0.625` },
        ]}
        check={<>The fourth thing was never found, so the last quarter counts as 0. Even with perfect reports, more than 0.75 wouldn&rsquo;t have been possible.</>}
      />
    ),
  },
  {
    id: "vb-b3", band: 2,
    statement: <>The place in row 2, column 6 (counted from 0) of a map in which each place stands for 8 by 8 pixels reports: shift (&minus;0.25, 0.5) in places, size (ln 2, 0) as a logarithm of multiples of 16 pixels. Where does the box lie (left, top, right, bottom)?</>,
    answer: r`(34,\ 16,\ 66,\ 32)`, verify: "34, 16, 66, 32",
    solution: (
      <Solve
        idea={<>First the middle of the place in pixels, then the shift, then the size from the logarithm. At the end, half of the size to each side.</>}
        steps={[
          { do: <>The middle of the place: column gives x, row gives y.</>, math: r`(6.5\cdot 8,\ 2.5\cdot 8) = (52,\ 20)` },
          { do: <>The shift, in places of 8 pixels.</>, math: r`(52 - 2,\ 20 + 4) = (50,\ 24)` },
          { do: <>The size.</>, math: r`16\,e^{\ln 2} = 32, \qquad 16\,e^0 = 16` },
          { do: <>The edges.</>, math: r`(50 - 16,\ 24 - 8,\ 50 + 16,\ 24 + 8) = (34, 16, 66, 32)` },
        ]}
        check={<>Width 66 &minus; 34 = 32, height 32 &minus; 16 = 16. The most frequent mistake is swapping row and column.</>}
      />
    ),
  },
  {
    id: "vb-b4", band: 2,
    statement: <>A box of n by n pixels gets shifted by 2 pixels to the right and by 2 pixels downwards. For which whole n is the IoU at least 0.5 for the first time?</>,
    answer: r`11`, verify: "11",
    solution: (
      <Solve
        idea={<>Both have the same area. Call the common share s = (n &minus; 2)&sup2;/n&sup2;. Then IoU = s/(2 &minus; s), and that&rsquo;s at least 0.5 exactly if <strong>s &ge; 2/3</strong>.</>}
        steps={[
          { do: <>From IoU to the common share.</>, math: r`\frac{s}{2 - s} \ge \frac12 \;\Leftrightarrow\; s \ge \frac23` },
          { do: <>Take the root.</>, math: r`\frac{n - 2}{n} \ge \sqrt{\tfrac23} = 0.8165` },
          { do: <>Solve for n.</>, math: r`n \ge \frac{2}{1 - 0.8165} = 10.9` },
          { do: <>The next whole number.</>, math: r`n = 11` },
        ]}
        check={<>n = 11: 81/(242 &minus; 81) = 0.503. n = 10: 64/136 = 0.471. So for a thing of 10 pixels, two pixels are too many already.</>}
      />
    ),
  },
  {
    id: "vb-b5", band: 2,
    statement: <>A mask of 1,000 pixels: 20 belong to a crack. A network marks 25 pixels, 15 of them rightly. What share of all pixels is labelled correctly? What&rsquo;s the IoU of the crack, and what&rsquo;s its Dice score, 2 &middot; common / (marked + true)? (Three decimals.)</>,
    answer: r`0.985,\ 0.5,\ 0.667`, verify: "0.985, 0.5, 0.667",
    solution: (
      <Solve
        idea={<>Count the four cases: rightly marked, wrongly marked, missed, rightly left out. IoU and Dice ignore the last case, and that&rsquo;s exactly why they&rsquo;re useful here.</>}
        steps={[
          { do: <>Rightly marked 15, wrongly marked 10, missed 5. The rest is right.</>, math: r`\frac{1000 - 15}{1000} = 0.985` },
          { do: <>IoU: common over covered.</>, math: r`\frac{15}{15 + 10 + 5} = 0.5` },
          { do: <>Dice.</>, math: r`\frac{2\cdot 15}{25 + 20} = 0.667` },
        ]}
        check={<>Both measure the same thing on different scales: Dice = 2 &middot; IoU/(1 + IoU) = 1/1.5 = 0.667. And a network that marks nothing would get 98% of the pixels right.</>}
      />
    ),
  },
  {
    id: "vb-c1", band: 3,
    statement: <>Two boxes of the same size (width w, height h) lie side by side, shifted only to the right by d &lt; w. What&rsquo;s the IoU as a formula in d and w? From which share d/w on would duplicates survive if the limit is 0.5?</>,
    answer: r`\frac{w-d}{w+d},\ \tfrac13`, verify: "(w-d)/(w+d), 1/3",
    solution: (
      <Solve
        idea={<>Both boxes have the same height, so it stands above and below the line and <strong>cancels out</strong>. What&rsquo;s left is a question about widths: they have w &minus; d in common, and together they cover w + d.</>}
        steps={[
          { do: <>Common and covered.</>, math: r`(w - d)h, \qquad 2wh - (w - d)h = (w + d)h` },
          { do: <>Divide.</>, math: r`\mathrm{IoU} = \frac{w - d}{w + d}` },
          { do: <>Set it equal to one half.</>, math: r`2(w - d) = w + d \;\Rightarrow\; d = \tfrac{w}{3}` },
        ]}
        check={<>d = 0 gives 1, d = w gives 0. And two people standing next to each other whose boxes are shifted by less than a third are melted into one with this limit.</>}
      />
    ),
  },
  {
    id: "vb-c2", band: 3,
    statement: <>Two detectors on the same 10 things. Detector 1: 6 reports, all right. Detector 2: its first 5 reports are right, then come 5 wrong ones, then 5 right ones. What&rsquo;s the average precision of each (three decimals)? Which one would you take for a search in which nothing may be missed?</>,
    answer: r`0.6,\ 0.833`, verify: "0.6, 0.833",
    solution: (
      <Solve
        idea={<>Each hit is worth a tenth of the recall, times the best precision from there on. Whatever isn&rsquo;t found gives 0.</>}
        steps={[
          { do: <>Detector 1: six hits, each at precision 1.</>, math: r`\tfrac{1}{10}\cdot 6 = 0.6` },
          { do: <>Detector 2, the first five hits.</>, math: r`\tfrac{1}{10}\cdot 5 = 0.5` },
          { do: <>The later hits are reports 11 to 15. Precision there: 6/11, 7/12, 8/13, 9/14, 10/15. The best from there on is always the last one.</>, math: r`\tfrac{1}{10}\cdot 5\cdot\tfrac{10}{15} = 0.333` },
          { do: <>Together.</>, math: r`0.5 + 0.333 = 0.833` },
        ]}
        check={<>For the search, take number 2: it finds all ten, even if a third of its reports are wrong. Number 1 never invents anything, but four things stay lost whatever threshold you choose.</>}
      />
    ),
  },
  {
    id: "vb-c3", band: 3,
    statement: <>At each of 6,400 places, a network says with p = 0.01 that something is there. At 10 places, there really is something. How large is the sum of the cross-entropies over the empty places, and how large over the 10 others (natural logarithm, one decimal)? With the focal loss, each term is multiplied by (1 &minus; p<sub>right</sub>)&sup2;, where p<sub>right</sub> is the chance that it gave to the right answer. How large are the two sums now (three decimals for the first, one for the second)?</>,
    answer: r`64.2,\ 46.1;\ \ 0.006,\ 45.1`, verify: "64.2, 46.1, 0.006, 45.1",
    solution: (
      <Solve
        idea={<>One easy place costs nearly nothing, but there are 6,390 of them. The additional factor makes easy places <strong>nearly free</strong> and leaves the hard ones as they are.</>}
        steps={[
          { do: <>The empty ones: chance for the right answer is 0.99.</>, math: r`6390\cdot(-\ln 0.99) = 6390\cdot 0.01005 = 64.2` },
          { do: <>The others: chance for the right answer is 0.01.</>, math: r`10\cdot(-\ln 0.01) = 10\cdot 4.605 = 46.1` },
          { do: <>Focal, empty: factor 0.01&sup2;.</>, math: r`64.2\cdot 0.0001 = 0.006` },
          { do: <>Focal, the others: factor 0.99&sup2;.</>, math: r`46.05\cdot 0.9801 = 45.1` },
        ]}
        check={<>Before, more than half of the loss came from places that had long been right. After, practically all of it comes from the ten that matter.</>}
      />
    ),
  },
  {
    id: "vb-c4", band: 3,
    statement: <>A detector&rsquo;s first stage proposes boxes and catches 95% of the things. The second stage names 90% of those correctly, and for 80% of these the box sits well enough (independently of each other). What&rsquo;s the recall of the whole? Which improvement helps more: raising the first stage to 99%, or the third number to 85%?</>,
    answer: r`0.684,\ 0.7128,\ 0.72675`, verify: "0.684, 0.7128, 0.72675",
    solution: (
      <Solve
        idea={<>All three must succeed one after another, so <strong>multiply</strong>. An improvement helps by the ratio of new to old.</>}
        steps={[
          { do: <>Now.</>, math: r`0.95\cdot 0.90\cdot 0.80 = 0.684` },
          { do: <>First stage at 99%.</>, math: r`0.99\cdot 0.90\cdot 0.80 = 0.7128` },
          { do: <>Box at 85%.</>, math: r`0.95\cdot 0.90\cdot 0.85 = 0.72675` },
        ]}
        check={<>Ratios: 99/95 = 1.042 against 85/80 = 1.0625. So the better box helps more. In a chain, work on the weakest link first.</>}
      />
    ),
  },
];
