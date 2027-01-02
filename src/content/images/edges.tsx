import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for convolutional-networks/edges-by-hand. Recomputed in scripts/alg_cases/convo.py.
const r = String.raw;

export const EDGE_PROBLEMS: Problem[] = [
  {
    id: "ed-a1", band: 1,
    statement: <>A row of pixels reads 1, 4, 4, 2. The window <M>{r`(-1, 1)`}</M> slides over it. What are the three results?</>,
    answer: r`3,\ \ 0,\ \ -2`, verify: "3, 0, -2",
    solution: (
      <Solve
        idea={<>Lay the window on the first two pixels, multiply pixel by weight, add up. Then move it on by <strong>one pixel</strong> and do the same again. The weights never change.</>}
        steps={[
          { do: <>On 1 and 4.</>, math: r`-1\cdot 1 + 1\cdot 4 = 3` },
          { do: <>On 4 and 4.</>, math: r`-1\cdot 4 + 1\cdot 4 = 0` },
          { do: <>On 4 and 2.</>, math: r`-1\cdot 4 + 1\cdot 2 = -2` },
        ]}
        check={<>This window works out &ldquo;right minus left&rdquo;. It gives 0 where nothing changes, a positive number where it gets brighter and a negative one where it gets darker. Add up all results: 3 + 0 &minus; 2 = 1, and that&rsquo;s the last pixel minus the first. It has to be.</>}
      />
    ),
  },
  {
    id: "ed-a2", band: 1,
    statement: <>The window <M>{r`\left(\tfrac13, \tfrac13, \tfrac13\right)`}</M> slides over the row 3, 6, 9, 0. What are the two results, and what does this window do?</>,
    answer: r`6,\ \ 5`, verify: "6, 5",
    solution: (
      <Solve
        idea={<>Three equal weights that add up to 1 make a <strong>mean</strong>. So each result is the mean of three neighbours, and the row gets smoother.</>}
        steps={[
          { do: <>The first three pixels.</>, math: r`\frac{3 + 6 + 9}{3} = 6` },
          { do: <>The next three.</>, math: r`\frac{6 + 9 + 0}{3} = 5` },
        ]}
        check={<>The jump from 9 to 0 has nearly gone: the results are 6 and 5. That&rsquo;s a <em>blur</em>. It removes noise, and it removes edges along with it.</>}
      />
    ),
  },
  {
    id: "ed-a3", band: 1, many: true,
    statement: <>What&rsquo;s true about a small window that slides over a picture?</>,
    options: opts(<>It uses the same weights at every place.</>, <>If its weights add up to 0, it gives 0 wherever the picture is evenly bright.</>, <>If its weights add up to 1, it leaves an evenly bright picture as it is.</>, <>The result always has as many pixels as the picture.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>On an evenly bright patch, every pixel has the same value c. Then the result is c times the <strong>sum of the weights</strong>. That one line answers B and C.</>}
        choices={[
          <>True. That&rsquo;s what makes it a convolution. A window that has learned to find an edge at the top left finds it everywhere.</>,
          <>True. c times 0 is 0. Such windows look for <em>changes</em>, and a flat patch has none.</>,
          <>True. c times 1 is c. Such windows blur or sharpen without making the picture brighter or darker.</>,
          <>False. A window of 3 can&rsquo;t be centred on the outermost pixels, so a frame of one pixel gets lost, unless you put extra pixels round the picture first.</>,
        ]}
        right="A, B, C"
        check={<>Look at the last two problems: the weights &minus;1 and 1 add up to 0, and the result on 4, 4 was 0. Three thirds add up to 1, and the mean of equal numbers is the number itself.</>}
      />
    ),
  },
  {
    id: "ed-a4", band: 1,
    statement: <>A patch of a picture is <M>{r`\begin{pmatrix}1&2&0\\0&1&3\\2&1&0\end{pmatrix}`}</M>, and the window <M>{r`\begin{pmatrix}0&1&0\\1&-4&1\\0&1&0\end{pmatrix}`}</M> lies on it. What&rsquo;s the result? A bias of &minus;3 is added, and then ReLU. What&rsquo;s left?</>,
    answer: r`2,\ \ 0`, verify: "2, 0",
    solution: (
      <Solve
        idea={<>Nine products, one for each pair of numbers at the <strong>same place</strong>. Don&rsquo;t do a matrix multiplication here. The four corners of the window are 0, so you can skip them.</>}
        steps={[
          { do: <>The four neighbours of the middle count once each.</>, math: r`2 + 0 + 3 + 1 = 6` },
          { do: <>The middle counts minus four times.</>, math: r`6 - 4\cdot 1 = 2` },
          { do: <>Add the bias, and cut off below 0.</>, math: r`\max(0,\ 2 - 3) = 0` },
        ]}
        check={<>The window asks: how much brighter are my neighbours than I am? Here, a little. The bias of &minus;3 says: only tell me if it&rsquo;s more than 3. So a bias is the <em>threshold</em> of a filter.</>}
      />
    ),
  },
  {
    id: "ed-a5", band: 1,
    statement: <>A picture has 6 rows and 5 columns. At how many places does a 3 by 3 window fit completely? And a window of 4 on a row of 10 pixels?</>,
    answer: r`12,\ \ 7`, verify: "12, 7",
    solution: (
      <Solve
        idea={<>In one direction, a window of size k can start at pixel 1, 2, and so on, until its end hits the border. That makes <M>{"n - k + 1"}</M> places. For a picture, <strong>multiply</strong> the two directions.</>}
        steps={[
          { do: <>Downwards and across.</>, math: r`6 - 3 + 1 = 4, \qquad 5 - 3 + 1 = 3` },
          { do: <>Together.</>, math: r`4\cdot 3 = 12` },
          { do: <>The row.</>, math: r`10 - 4 + 1 = 7` },
        ]}
        check={<>Try the smallest case: a window of 3 on 3 pixels fits exactly once, and 3 &minus; 3 + 1 = 1. The forgotten &ldquo;+ 1&rdquo; is the most frequent mistake here.</>}
      />
    ),
  },
  {
    id: "ed-b1", band: 2,
    statement: <>The picture <M>{r`\begin{pmatrix}3&3&0\\3&3&0\\3&3&0\end{pmatrix}`}</M> meets the window <M>{r`\begin{pmatrix}1&-1\\1&-1\end{pmatrix}`}</M>. What are the four results, row by row?</>,
    answer: r`\begin{pmatrix}0&6\\0&6\end{pmatrix}`, verify: "0, 6, 0, 6",
    solution: (
      <Solve
        idea={<>The window takes the left column and subtracts the right one. So it answers strongly where it&rsquo;s <strong>bright on the left and dark on the right</strong>.</>}
        steps={[
          { do: <>Top left: both columns are 3.</>, math: r`(3 + 3) - (3 + 3) = 0` },
          { do: <>Top right: 3 on the left, 0 on the right.</>, math: r`(3 + 3) - (0 + 0) = 6` },
          { do: <>The two lower places see the same as the upper ones.</>, math: r`0,\quad 6` },
        ]}
        check={<>The result is a small map with a bright column where the edge runs. If you mirror the picture, you get &minus;6 there. With ReLU after it, that would be 0. So a network needs one filter for bright-to-dark and another for dark-to-bright.</>}
      />
    ),
  },
  {
    id: "ed-b2", band: 2,
    statement: <>The row 4, 4, 4 gets one 0 on each side, so that the result is as long as the row. The window is <M>{r`(1, 1, 1)`}</M>. What are the three results? What would they be without the border of the picture?</>,
    answer: r`8,\ 12,\ 8;\ \ 12`, verify: "8, 12, 8, 12",
    solution: (
      <Solve
        idea={<>Extra pixels round the picture are called <strong>padding</strong>. They keep the size, but they aren&rsquo;t real: the window at the border sees a dark frame that isn&rsquo;t there.</>}
        steps={[
          { do: <>The row with its padding.</>, math: r`0,\ 4,\ 4,\ 4,\ 0` },
          { do: <>Left end, middle, right end.</>, math: r`0 + 4 + 4 = 8, \qquad 12, \qquad 4 + 4 + 0 = 8` },
          { do: <>If the picture went on evenly, every result would be the same.</>, math: r`4 + 4 + 4 = 12` },
        ]}
        check={<>An evenly bright picture gets darker towards its border. A network can use that: it lets a filter find out how close it is to the edge, although it was meant to be blind to places. That&rsquo;s one of the small leaks in the promise of &ldquo;the same everywhere&rdquo;.</>}
      />
    ),
  },
  {
    id: "ed-b3", band: 2,
    statement: <>The window <M>{r`(1, 1, 1)`}</M> goes over 1, 0, 2, 3, 1, 1, 4 in steps of 2. What are the results?</>,
    answer: r`3,\ \ 6,\ \ 6`, verify: "3, 6, 6",
    solution: (
      <Solve
        idea={<>The step size is called <strong>stride</strong>. With a stride of 2, the window starts at pixels 1, 3 and 5 and leaves out the places in between. The result is about half as long.</>}
        steps={[
          { do: <>Pixels 1 to 3.</>, math: r`1 + 0 + 2 = 3` },
          { do: <>Pixels 3 to 5.</>, math: r`2 + 3 + 1 = 6` },
          { do: <>Pixels 5 to 7.</>, math: r`1 + 1 + 4 = 6` },
        ]}
        check={<>The number of places: <M>{r`\frac{7 - 3}{2} + 1 = 3`}</M>. Pixels 3 and 5 were seen twice, the others once. With a stride of 3 or more, some pixels would never be looked at if the window has only 2.</>}
      />
    ),
  },
  {
    id: "ed-b4", band: 2,
    statement: <>The window <M>{r`(1, 2, 1)`}</M> goes over 0, 1, 5, 1, 0, 0, 0. What&rsquo;s the largest result, and at which place is it (count from 1)? Now the whole row is moved one pixel to the right. Where&rsquo;s the largest result now?</>,
    answer: r`12,\ \ 2,\ \ 3`, verify: "12, 2, 3",
    solution: (
      <Solve
        idea={<>The window looks for a small hill: high in the middle, lower on both sides. Because it uses the same weights everywhere, a hill that has moved gives the <strong>same answer, moved</strong>.</>}
        steps={[
          { do: <>The five results.</>, math: r`7,\ 12,\ 7,\ 1,\ 0` },
          { do: <>The largest is 12, at place 2.</>, math: r`1\cdot 1 + 2\cdot 5 + 1\cdot 1 = 12` },
          { do: <>Moved by one: 0, 0, 1, 5, 1, 0, 0.</>, math: r`1,\ 7,\ 12,\ 7,\ 1` },
          { do: <>The 12 is now at place 3.</>, math: r`3` },
        ]}
        check={<>The value stayed at 12. Only its place changed. So if you take the <em>largest</em> result of the whole row, you get 12 in both cases, and the network no longer notices the move at all. That&rsquo;s what pooling is for.</>}
      />
    ),
  },
  {
    id: "ed-b5", band: 2, many: true,
    statement: <>Which of these windows answer with a number other than 0 to an edge that runs from top to bottom, dark on the left (0) and bright on the right (1), when they lie across it?</>,
    options: opts(<M>{r`\begin{pmatrix}-1&0&1\\-1&0&1\\-1&0&1\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}-1&-1&-1\\0&0&0\\1&1&1\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}0&1&0\\1&-4&1\\0&1&0\end{pmatrix}`}</M>, <M>{r`\begin{pmatrix}0&0&0\\0&1&0\\0&0&0\end{pmatrix}`}</M>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>Take a patch with the edge in it, for example the columns 0, 1, 1, and work out all four. All its <strong>rows are the same</strong>, and that decides about the second window.</>}
        choices={[
          <>Yes. Right column minus left column gives 3. This is the window for exactly this kind of edge.</>,
          <>No. It subtracts the top row from the bottom row, and the rows are equal, so the result is 0. It&rsquo;s blind to edges that run from top to bottom.</>,
          <>Yes. The middle is 1, its neighbours are 1, 1, 0 and 1. So the result is 3 &minus; 4 = &minus;1. It answers to edges in any direction, only weakly.</>,
          <>Yes, but that means little. It only repeats the pixel in the middle, here 1. On an evenly bright patch it would say the same.</>,
        ]}
        right="A, C, D"
        check={<>So &ldquo;it answers&rdquo; isn&rsquo;t enough for a good edge finder. It must also be <em>silent</em> where there&rsquo;s no edge. For that, its weights have to add up to 0, as in A, B and C.</>}
      />
    ),
  },
  {
    id: "ed-c1", band: 3,
    statement: <>A soft blur in two directions is made from the row <M>{r`\tfrac14(1, 2, 1)`}</M>, once across and once down. What&rsquo;s the weight in the middle of the 3 by 3 window that does both at once, and the weight in a corner? How many multiplications does each pixel need with the full window, and how many with the two rows one after the other?</>,
    answer: r`\tfrac14,\ \tfrac1{16},\ \ 9,\ \ 6`, verify: "1/4, 1/16, 9, 6",
    solution: (
      <Solve
        idea={<>First across, then down: each weight of the big window is the <strong>product</strong> of a weight from the column and one from the row. Such a window is called separable, and it can be taken apart to save work.</>}
        steps={[
          { do: <>The middle: 2 from the row times 2 from the column.</>, math: r`\tfrac24\cdot\tfrac24 = \tfrac14` },
          { do: <>A corner: 1 times 1.</>, math: r`\tfrac14\cdot\tfrac14 = \tfrac1{16}` },
          { do: <>The full window has nine weights.</>, math: r`3\cdot 3 = 9` },
          { do: <>Two rows of three.</>, math: r`3 + 3 = 6` },
        ]}
        check={<>All nine weights: four corners of 1/16, four sides of 1/8 and the middle of 1/4 add up to 1. For a window of 15 by 15, it&rsquo;s 225 against 30. In mathematics: a window can be taken apart like this exactly if its matrix has <em>rank 1</em>.</>}
      />
    ),
  },
  {
    id: "ed-c2", band: 3,
    statement: <>A row goes through the window <M>{r`(1, 1)`}</M> three times, one after the other. Which single window does the same in one go?</>,
    answer: r`(1, 3, 3, 1)`, verify: "1, 3, 3, 1",
    solution: (
      <Solve
        idea={<>Write down what a result is made of. After one round, it&rsquo;s the sum of two neighbours. After two rounds, it&rsquo;s the sum of two such sums, and the pixel in the middle is in <strong>both</strong>.</>}
        steps={[
          { do: <>Two rounds: (a + b) and (b + c), added.</>, math: r`a + 2b + c \ \Rightarrow\ (1, 2, 1)` },
          { do: <>Three rounds: (a + 2b + c) and (b + 2c + d), added.</>, math: r`a + 3b + 3c + d \ \Rightarrow\ (1, 3, 3, 1)` },
        ]}
        check={<>These are the rows of Pascal&rsquo;s triangle. Two lessons: windows on top of each other see further, three windows of 2 see 4 pixels. And without a bend in between, they&rsquo;re only one larger window in disguise. That&rsquo;s why every layer is followed by ReLU.</>}
      />
    ),
  },
  {
    id: "ed-c3", band: 3,
    statement: <>A window of three weights <M>{r`(a, b, c)`}</M> with a = 1 should give 0 on every even row and on every row that rises evenly, such as 2, 4, 6, 8. What are b and c? What does it say to 0, 0, 3, 3?</>,
    answer: r`-2,\ 1;\ \ 3,\ -3`, verify: "-2, 1, 3, -3",
    solution: (
      <Solve
        idea={<>Two wishes give <strong>two equations</strong>. An even row of ones must give 0, and the row &minus;1, 0, 1 must give 0. Every evenly rising row is a mixture of the two.</>}
        steps={[
          { do: <>Even: the weights add up to 0.</>, math: r`1 + b + c = 0` },
          { do: <>Rising: minus the first plus the last is 0.</>, math: r`-1 + c = 0 \ \Rightarrow\ c = 1,\ b = -2` },
          { do: <>On 0, 0, 3 and on 0, 3, 3.</>, math: r`0 - 0 + 3 = 3, \qquad 0 - 6 + 3 = -3` },
        ]}
        check={<>On 2, 4, 6 it gives <M>{r`2 - 8 + 6 = 0`}</M>. It works out the <em>second</em> difference: how much the slope changes. A gentle light across a wall doesn&rsquo;t bother it. At a sharp edge it answers twice, with a plus and a minus, and the edge lies in between.</>}
      />
    ),
  },
  {
    id: "ed-c4", band: 3,
    statement: <>A window <M>{r`(1, 3, 1)`}</M> looks for the pattern 1, 3, 1. What does it say to the pattern itself, and to the evenly bright patch 4, 4, 4? Now take the mean of the weights away from each weight. What does the new window say to both?</>,
    answer: r`11,\ 20;\ \ \tfrac83,\ 0`, verify: "11, 20, 8/3, 0",
    solution: (
      <Solve
        idea={<>A result is a <strong>dot product</strong>, and that grows with brightness as well as with likeness. A window whose weights add up to 0 no longer cares how bright it is, only what the <em>shape</em> is.</>}
        steps={[
          { do: <>The pattern and the even patch.</>, math: r`1 + 9 + 1 = 11, \qquad 4 + 12 + 4 = 20` },
          { do: <>The mean of the weights is 5/3. Take it away.</>, math: r`\left(-\tfrac23,\ \tfrac43,\ -\tfrac23\right)` },
          { do: <>The pattern.</>, math: r`-\tfrac23 + 4 - \tfrac23 = \tfrac83` },
          { do: <>The even patch.</>, math: r`-\tfrac83 + \tfrac{16}3 - \tfrac83 = 0` },
        ]}
        check={<>With the first window, a boring bright wall beat the very pattern it was looking for, 20 to 11. Networks learn to avoid that. If you look at trained filters, most of them have weights that add up to nearly 0.</>}
      />
    ),
  },
];
