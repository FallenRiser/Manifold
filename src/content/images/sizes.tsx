import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for convolutional-networks/sizes-by-hand. Recomputed in scripts/alg_cases/convsize.py.
const r = String.raw;

export const SIZE_PROBLEMS: Problem[] = [
  {
    id: "cs-a1", band: 1,
    statement: <>A picture of 28 by 28 goes through windows of 5 by 5, one step at a time. How large is the result without padding? And with 2 extra pixels on each side?</>,
    answer: r`24,\ \ 28`, verify: "24, 28",
    solution: (
      <Solve
        idea={<>Work in one direction only, the other is the same. Padding makes the picture <strong>longer on both sides</strong>, the window takes away its own size less one, and the stride divides what&rsquo;s left.</>}
        steps={[
          { do: <>The formula.</>, math: r`\text{out} = \left\lfloor\frac{n + 2p - k}{s}\right\rfloor + 1` },
          { do: <>Without padding.</>, math: r`\frac{28 - 5}{1} + 1 = 24` },
          { do: <>With 2 on each side.</>, math: r`\frac{28 + 4 - 5}{1} + 1 = 28` },
        ]}
        check={<>To keep the size with a stride of 1, you need <M>{r`p = \frac{k - 1}{2}`}</M>: 1 for windows of 3, 2 for 5, 3 for 7. That works only for odd windows, and it&rsquo;s the reason why nearly all windows are odd.</>}
      />
    ),
  },
  {
    id: "cs-a2", band: 1,
    statement: <>Windows of 3 by 3 with 1 pixel of padding go over the picture in steps of 2. How large is the result for a picture of 32 by 32, and for one of 33 by 33?</>,
    answer: r`16,\ \ 17`, verify: "16, 17",
    solution: (
      <Solve
        idea={<>With a stride of 2, the size is about <strong>halved</strong>. If the division doesn&rsquo;t come out even, the last step that no longer fits is dropped, so you round down before you add 1.</>}
        steps={[
          { do: <>32 pixels.</>, math: r`\left\lfloor\frac{32 + 2 - 3}{2}\right\rfloor + 1 = \lfloor 15.5\rfloor + 1 = 16` },
          { do: <>33 pixels.</>, math: r`\left\lfloor\frac{33 + 2 - 3}{2}\right\rfloor + 1 = 16 + 1 = 17` },
        ]}
        check={<>For 32, the last column of pixels is seen only by the edge of a window. That&rsquo;s harmless here. But if two parts of a network must have the same size to be added, a 16 meeting a 17 stops the program. Sizes that are powers of two avoid the trouble.</>}
      />
    ),
  },
  {
    id: "cs-a3", band: 1, many: true,
    statement: <>What changes the number of weights of a convolutional layer?</>,
    options: opts(<>the size of the picture</>, <>the number of channels that come in</>, <>the size of the window</>, <>the stride</>),
    verify: "B, C",
    solution: (
      <Solve
        idea={<>The weights are the windows themselves. One window has <strong>height &times; width &times; channels in</strong> numbers, and there&rsquo;s one window for each channel that goes out. How often it&rsquo;s used plays no part.</>}
        choices={[
          <>No. The same window slides over a small or a large picture. That&rsquo;s why a trained network can be used on pictures of another size.</>,
          <>Yes. A window goes through all channels at once. For a colour picture, it has three layers.</>,
          <>Yes. 5 by 5 has 25 weights for each channel, 3 by 3 has 9.</>,
          <>No. The stride says how far the window moves. The window stays the same, and there are only fewer results.</>,
        ]}
        right="B, C"
        check={<>A and D change the <em>work</em> and the size of the result, not the size of the model. For a plain layer it&rsquo;s different: there, every pixel has weights of its own, and a larger picture needs a larger model.</>}
      />
    ),
  },
  {
    id: "cs-a4", band: 1,
    statement: <>A colour picture of 32 by 32 goes into a layer with 16 windows of 5 by 5, with a bias for each window. How many weights is that? And how many has a plain layer from the same picture to 16 units?</>,
    answer: r`1216,\ \ 49\,168`, verify: "1216, 49168",
    solution: (
      <Solve
        idea={<>For the windows, count <strong>one</strong> and multiply by 16. For the plain layer, every one of the 16 units has a weight for every number of the picture.</>}
        steps={[
          { do: <>One window goes through all 3 colours, plus its bias.</>, math: r`5\cdot 5\cdot 3 + 1 = 76` },
          { do: <>Sixteen of them.</>, math: r`16\cdot 76 = 1216` },
          { do: <>The plain layer.</>, math: r`(32\cdot 32\cdot 3 + 1)\cdot 16 = 3073\cdot 16 = 49\,168` },
        ]}
        check={<>Forty times fewer. And the windows give much more: 16 whole maps, one for each window, where the plain layer gives 16 single numbers. That&rsquo;s what sharing weights buys.</>}
      />
    ),
  },
  {
    id: "cs-a5", band: 1,
    statement: <>8 maps of 14 by 14 go through max pooling with windows of 2 by 2 in steps of 2. How many numbers come out? How many weights has this layer?</>,
    answer: r`392,\ \ 0`, verify: "392, 0",
    solution: (
      <Solve
        idea={<>Pooling works on each map <strong>on its own</strong> and keeps one number out of each square of four. It has nothing to learn.</>}
        steps={[
          { do: <>Each map is halved in both directions.</>, math: r`14 : 2 = 7` },
          { do: <>Eight maps of 7 by 7.</>, math: r`8\cdot 7\cdot 7 = 392` },
          { do: <>&ldquo;Take the largest&rdquo; needs no weights.</>, math: r`0` },
        ]}
        check={<>Before, there were <M>{r`8\cdot 196 = 1568`}</M> numbers, so three quarters are gone. The number of maps stays the same. That surprises many people: pooling makes maps smaller, not fewer.</>}
      />
    ),
  },
  {
    id: "cs-b1", band: 2,
    statement: <>8 maps of 28 by 28 go into a layer with 16 windows of 3 by 3, with padding that keeps the size. How many weights has it, with biases? And how many multiplications does one picture cost?</>,
    answer: r`1168,\ \ 903\,168`, verify: "1168, 903168",
    solution: (
      <Solve
        idea={<>Weights and work are two different counts. The work is: weights without biases, times the number of <strong>places</strong> at which each window is laid down.</>}
        steps={[
          { do: <>One window with its bias.</>, math: r`3\cdot 3\cdot 8 + 1 = 73` },
          { do: <>Sixteen of them.</>, math: r`16\cdot 73 = 1168` },
          { do: <>For one result: 72 multiplications. There are 16 maps of 28 by 28 results.</>, math: r`72\cdot 16\cdot 784 = 903\,168` },
        ]}
        check={<>A thousand weights and almost a million multiplications. In convolutional networks, the early layers are small and <em>slow</em>, because their maps are large. The plain layers at the end are the other way round: many weights, little work.</>}
      />
    ),
  },
  {
    id: "cs-b2", band: 2,
    statement: <>Three layers of 3 by 3 windows stand on top of each other, all with a stride of 1. How many pixels in one direction can a unit of the third layer see? And if there are only two such layers, with 2 by 2 pooling in between?</>,
    answer: r`7,\ \ 8`, verify: "7, 8",
    solution: (
      <Solve
        idea={<>Keep two numbers: how much a unit <strong>sees</strong>, and how many pixels of the picture lie between two <strong>neighbours</strong> in the current map. A window of k adds k &minus; 1 such distances.</>}
        steps={[
          { do: <>Three layers, neighbours are always 1 pixel apart.</>, math: r`1 + 2 + 2 + 2 = 7` },
          { do: <>With pooling: after the first layer.</>, math: r`1 + 2 = 3` },
          { do: <>Pooling adds one distance, and then neighbours are 2 pixels apart.</>, math: r`3 + 1 = 4` },
          { do: <>The second layer adds two distances of 2.</>, math: r`4 + 2\cdot 2 = 8` },
        ]}
        check={<>Two layers with pooling see more than three without. After each pooling, every further window covers twice as much of the picture. That&rsquo;s how a network gets from edges to whole faces in ten or twenty layers.</>}
      />
    ),
  },
  {
    id: "cs-b3", band: 2,
    statement: <>64 maps go in and 64 come out. How many weights have three layers of 3 by 3 windows, and how many has one layer of 7 by 7? (No biases.) Both see 7 pixels. How many times fewer does the first way need?</>,
    answer: r`110\,592,\ \ 200\,704,\ \ 1.81`, verify: "110592, 200704, 1.81",
    solution: (
      <Solve
        idea={<>The part with the channels, <M>{r`64\cdot 64`}</M>, is the same in both. So only the windows have to be compared: three times 9 against <strong>once 49</strong>.</>}
        steps={[
          { do: <>Three small ones.</>, math: r`3\cdot 9\cdot 64^2 = 27\cdot 4096 = 110\,592` },
          { do: <>One large one.</>, math: r`49\cdot 64^2 = 200\,704` },
          { do: <>The ratio.</>, math: r`\frac{49}{27} = 1.81` },
        ]}
        check={<>Fewer weights, and three bends instead of one. This argument, made in 2014, has nearly driven out large windows. In the last years they&rsquo;ve come back in another form: one large window for each channel on its own, which is cheap.</>}
      />
    ),
  },
  {
    id: "cs-b4", band: 2, many: true,
    statement: <>You want a unit to see more of the picture without adding many weights. What works?</>,
    options: opts(<>pooling, or a stride of 2, early on</>, <>more windows in each layer</>, <>windows with gaps between their weights</>, <>another layer of 3 by 3 windows</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>What a unit sees depends on the <strong>size of the windows, the strides and the number of layers</strong>. How many windows lie side by side in a layer doesn&rsquo;t come into it.</>}
        choices={[
          <>Yes. It costs no weights at all, and everything after it sees twice as far for each step.</>,
          <>No. More windows mean more kinds of patterns, all of the same size. The view stays the same.</>,
          <>Yes. It&rsquo;s called dilation. A 3 by 3 window with a gap of one between its weights covers 5 by 5 pixels, still with 9 weights.</>,
          <>Yes. Each layer adds a little, for 9 weights for each pair of channels.</>,
        ]}
        right="A, C, D"
        check={<>A has a price: where exactly something was gets lost. If you want a label for the whole picture, that&rsquo;s fine. If you want one for each pixel, prefer C, which keeps the size of the maps.</>}
      />
    ),
  },
  {
    id: "cs-b5", band: 2,
    statement: <>A small network for grey pictures of 28 by 28: 8 windows of 3 by 3, pooling by 2, 16 windows of 3 by 3, pooling by 2, then a plain layer to 10 scores. Padding keeps the sizes, and there are biases everywhere. How many numbers go into the plain layer? How many weights has the whole network?</>,
    answer: r`784,\ \ 9098`, verify: "784, 9098",
    solution: (
      <Solve
        idea={<>Go through it layer by layer and write down two things each time: the <strong>shape</strong> that comes out and the <strong>weights</strong>. The shape of one layer is what the next one needs.</>}
        steps={[
          { do: <>First layer: 8 maps of 28 by 28.</>, math: r`(9\cdot 1 + 1)\cdot 8 = 80` },
          { do: <>Pooling makes them 14 by 14. Second layer: 16 maps.</>, math: r`(9\cdot 8 + 1)\cdot 16 = 1168` },
          { do: <>Pooling makes them 7 by 7. Laid out in one row:</>, math: r`16\cdot 7\cdot 7 = 784` },
          { do: <>The plain layer.</>, math: r`(784 + 1)\cdot 10 = 7850` },
          { do: <>Together.</>, math: r`80 + 1168 + 7850 = 9098` },
        ]}
        check={<>86% of the weights sit in the plain layer at the end, the part that isn&rsquo;t convolutional at all. Modern networks therefore take the mean of each map first. Then only 16 numbers go into the last layer, and it needs 170 weights.</>}
      />
    ),
  },
  {
    id: "cs-c1", band: 3,
    statement: <>64 maps go in, 128 come out, with windows of 3 by 3 and no biases. How many weights has an ordinary layer? Now it&rsquo;s split: first one 3 by 3 window for each of the 64 maps on its own, then 128 windows of one pixel that mix the maps. How many weights is that, and how many times fewer?</>,
    answer: r`73\,728,\ \ 8768,\ \ 8.41`, verify: "73728, 8768, 8.41",
    solution: (
      <Solve
        idea={<>An ordinary window does two jobs at once: it looks at the <strong>neighbours</strong> and it mixes the <strong>channels</strong>. If you do the two one after the other, you add two small numbers instead of multiplying them.</>}
        steps={[
          { do: <>Ordinary.</>, math: r`9\cdot 64\cdot 128 = 73\,728` },
          { do: <>One window for each map.</>, math: r`9\cdot 64 = 576` },
          { do: <>Mixing with windows of one pixel.</>, math: r`1\cdot 1\cdot 64\cdot 128 = 8192` },
          { do: <>Together, and compared.</>, math: r`576 + 8192 = 8768, \qquad \frac{73\,728}{8768} = 8.41` },
        ]}
        check={<>The ratio is close to 9, the size of the window, and gets closer the more channels there are. This is how networks for phones are built. The price: a pattern that depends on neighbours <em>and</em> channels together can only be put together from separate pieces.</>}
      />
    ),
  },
  {
    id: "cs-c2", band: 3,
    statement: <>A block takes 256 maps down to 64 with windows of one pixel, does 3 by 3 windows on these 64, and goes back up to 256 with windows of one pixel. How many weights is that, without biases? And how many would 3 by 3 windows from 256 to 256 need?</>,
    answer: r`69\,632,\ \ 589\,824`, verify: "69632, 589824",
    solution: (
      <Solve
        idea={<>The expensive part is the 3 by 3 window, and its price grows with <strong>channels in times channels out</strong>. So make the channels few just before it, and many again after it. It&rsquo;s called a bottleneck.</>}
        steps={[
          { do: <>Down to 64.</>, math: r`256\cdot 64 = 16\,384` },
          { do: <>The work in the narrow part.</>, math: r`9\cdot 64\cdot 64 = 36\,864` },
          { do: <>Back up to 256.</>, math: r`64\cdot 256 = 16\,384` },
          { do: <>Together, against the direct way.</>, math: r`69\,632 \quad\text{against}\quad 9\cdot 256^2 = 589\,824` },
        ]}
        check={<>8.5 times fewer. Isn&rsquo;t information lost in the narrow part? It would be, but in residual networks there&rsquo;s a skip round the whole block, so that the 256 maps go past it untouched. The block only has to work out what should be added.</>}
      />
    ),
  },
  {
    id: "cs-c3", band: 3,
    statement: <>A unit should see a whole picture of 28 pixels in one direction. How many layers of 3 by 3 windows does that take, all with a stride of 1? And how many, if there&rsquo;s 2 by 2 pooling after the second, after the fourth, and so on after every second layer?</>,
    answer: r`14,\ \ 6`, verify: "14, 6",
    solution: (
      <Solve
        idea={<>Without pooling, each layer adds the same 2 pixels. With it, the steps get <strong>longer and longer</strong>: 2, then 4, then 8 for each layer.</>}
        steps={[
          { do: <>Without pooling: 1 + 2L must be at least 28.</>, math: r`L \ge 13.5 \ \Rightarrow\ L = 14` },
          { do: <>With it: two layers, then pooling.</>, math: r`1 + 2 + 2 = 5, \qquad 5 + 1 = 6` },
          { do: <>Two layers with neighbours 2 apart, then pooling.</>, math: r`6 + 4 + 4 = 14, \qquad 14 + 2 = 16` },
          { do: <>Two layers with neighbours 4 apart.</>, math: r`16 + 8 = 24, \qquad 24 + 8 = 32` },
          { do: <>After the fifth layer it&rsquo;s 24, too few. After the sixth, 32.</>, math: r`L = 6` },
        ]}
        check={<>For a photo of 224 pixels, it would be 112 layers against about 12. Being <em>able</em> to see isn&rsquo;t the same as looking, though: units pay most attention to the middle of their view.</>}
      />
    ),
  },
  {
    id: "cs-c4", band: 3,
    statement: <>A window of 3 slides over a row of 6 pixels, without padding. You write the whole thing as one matrix that takes 6 numbers to the results. How many entries has it, how many of them aren&rsquo;t 0, and how many <em>different</em> weights are in it?</>,
    answer: r`24,\ \ 12,\ \ 3`, verify: "24, 12, 3",
    solution: (
      <Solve
        idea={<>Sliding a window is a <strong>matrix multiplication</strong> like any other. Each row of the matrix holds the window at one place, with zeros everywhere else.</>}
        steps={[
          { do: <>There are 6 &minus; 3 + 1 = 4 results.</>, math: r`4\cdot 6 = 24` },
          { do: <>Write it down.</>, math: r`\begin{pmatrix}a&b&c&0&0&0\\0&a&b&c&0&0\\0&0&a&b&c&0\\0&0&0&a&b&c\end{pmatrix}` },
          { do: <>Three in each of the four rows.</>, math: r`3\cdot 4 = 12` },
          { do: <>And always the same three.</>, math: r`a,\ b,\ c \ \to\ 3` },
        ]}
        check={<>So a convolutional layer is a plain layer with two promises: most weights are 0, and the others repeat. A plain layer <em>could</em> learn exactly this matrix. It just has to find it among all possible ones, with 24 numbers to set instead of 3.</>}
      />
    ),
  },
];
