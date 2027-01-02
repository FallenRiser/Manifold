import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Mixed set of the convolutional-networks track. Recomputed in scripts/alg_cases/convmix.py.
const r = String.raw;

export const CONVOLUTION_PROBLEMS: Problem[] = [
  {
    id: "cx-1", band: 1,
    statement: <>A colour picture of 64 by 64 goes into a layer with 24 windows of 3 by 3, padding 1 and stride 2. What&rsquo;s the shape of the result (maps, height, width)? How many weights has the layer, with biases?</>,
    answer: r`24 \times 32 \times 32,\ \ 672`, verify: "24, 32, 32, 672",
    solution: (
      <Solve
        idea={<>The number of windows decides how many <strong>maps</strong> come out. Padding and stride decide how <strong>large</strong> they are. The weights depend on neither padding nor stride.</>}
        steps={[
          { do: <>One map for each window.</>, math: r`24` },
          { do: <>The size.</>, math: r`\left\lfloor\frac{64 + 2 - 3}{2}\right\rfloor + 1 = 31 + 1 = 32` },
          { do: <>One window goes through 3 colours and has a bias.</>, math: r`(9\cdot 3 + 1)\cdot 24 = 28\cdot 24 = 672` },
        ]}
        check={<>12,288 numbers went in, 24,576 came out. A layer with stride 2 usually doubles the number of maps, so that not too much gets lost at once. Here it went from 3 to 24, because the first layer has to unfold the colours.</>}
      />
    ),
  },
  {
    id: "cx-2", band: 1,
    statement: <>The map <M>{r`\begin{pmatrix}1&5&2&0\\3&4&1&1\\0&2&6&3\\1&1&0&3\end{pmatrix}`}</M> goes through pooling with squares of 2. What does max pooling give, and what does the mean give? (Row by row.)</>,
    answer: r`\begin{pmatrix}5&2\\2&6\end{pmatrix},\ \begin{pmatrix}3.25&1\\1&3\end{pmatrix}`, verify: "5, 2, 2, 6, 3.25, 1, 1, 3",
    solution: (
      <Solve
        idea={<>Cut the map into four squares that <strong>don&rsquo;t overlap</strong>, and replace each by a single number.</>}
        steps={[
          { do: <>Top left: 1, 5, 3, 4.</>, math: r`\max = 5, \qquad \tfrac{13}{4} = 3.25` },
          { do: <>Top right: 2, 0, 1, 1.</>, math: r`2, \qquad 1` },
          { do: <>Bottom left: 0, 2, 1, 1.</>, math: r`2, \qquad 1` },
          { do: <>Bottom right: 6, 3, 0, 3.</>, math: r`6, \qquad 3` },
        ]}
        check={<>The mean of the four means is <M>{r`8.25/4 = 2.06`}</M>, the same as the mean of all 16 numbers. The means keep the total, the maxima don&rsquo;t. They answer another question: &ldquo;was it there at all?&rdquo;</>}
      />
    ),
  },
  {
    id: "cx-3", band: 1, many: true,
    statement: <>Your network should tell <em>b</em> from <em>d</em> and <em>p</em> from <em>q</em>. Which ways of bending the training pictures may you use?</>,
    options: opts(<>move by a few pixels</>, <>mirror from left to right</>, <>turn by up to 8 degrees</>, <>turn by 180 degrees</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>One question decides: would a person still give the bent picture the <strong>same label</strong>? Try it with a <em>b</em> on a piece of paper.</>}
        choices={[
          <>Yes. A b that stands a little further to the left is still a b.</>,
          <>No. A mirrored b is a d. You&rsquo;d be teaching that the two are the same, although telling them apart is the whole job.</>,
          <>Yes. People write a bit slanted, so such pictures will really turn up.</>,
          <>No. A b that&rsquo;s turned by 180 degrees is a q, and q is one of the other classes. So the label would be wrong.</>,
        ]}
        right="A, C"
        check={<>For cats and dogs, B would be fine. The same change can be a help or a lie, depending on the labels. That&rsquo;s why there&rsquo;s no list that&rsquo;s right for all jobs.</>}
      />
    ),
  },
  {
    id: "cx-4", band: 1,
    statement: <>A network ends with 512 maps of 7 by 7, and there are 10 classes. How many weights does the last layer need if all pixels are laid out in a row? And how many if the mean of each map is taken first? (With biases.)</>,
    answer: r`250\,890,\ \ 5130`, verify: "250890, 5130",
    solution: (
      <Solve
        idea={<>The last layer is a plain one. It has a weight from <strong>every number that comes in</strong> to every class. So what counts is how many numbers come in.</>}
        steps={[
          { do: <>All pixels.</>, math: r`512\cdot 7\cdot 7 = 25\,088` },
          { do: <>Times 10 classes, with a bias for each.</>, math: r`(25\,088 + 1)\cdot 10 = 250\,890` },
          { do: <>One mean for each map.</>, math: r`(512 + 1)\cdot 10 = 5130` },
        ]}
        check={<>49 times fewer, once for each pixel of a map. And there&rsquo;s a second gain: the network with the means also takes pictures of another size, because there are always 512 means. The first one accepts only 7 by 7.</>}
      />
    ),
  },
  {
    id: "cx-5", band: 1,
    statement: <>A window gives the values &minus;4, 1, 6, 0, 3 along a row. Its bias is &minus;2, then comes ReLU. What&rsquo;s left? A pooling over the whole row follows. What does it pass on, and to how many of the five places does the lesson go back?</>,
    answer: r`0, 0, 4, 0, 1;\ \ 4;\ \ 1`, verify: "0, 0, 4, 0, 1, 4, 1",
    solution: (
      <Solve
        idea={<>Go through the chain: <strong>sum, bias, cut, choose</strong>. On the way back, only those who had a say in the result get a lesson.</>}
        steps={[
          { do: <>Add the bias.</>, math: r`-6,\ -1,\ 4,\ -2,\ 1` },
          { do: <>Cut off below 0.</>, math: r`0,\ 0,\ 4,\ 0,\ 1` },
          { do: <>The largest is passed on.</>, math: r`4` },
          { do: <>Only the winner&rsquo;s place hears about the mistake.</>, math: r`1` },
        ]}
        check={<>The fifth place gave 1 and hears nothing: a tiny change there wouldn&rsquo;t change the maximum. With the mean instead of the maximum, the third and the fifth place would each get a fifth. The other three stay silent in any case, because ReLU has cut them off.</>}
      />
    ),
  },
  {
    id: "cx-6", band: 2,
    statement: <>A block takes 128 maps, squeezes them to 32 with windows of one pixel, does 3 by 3 windows on the 32, and widens to 128 again. No biases. How many weights has it? How many has a direct 3 by 3 layer from 128 to 128? How many times fewer is that, to one decimal?</>,
    answer: r`17\,408,\ \ 147\,456,\ \ 8.5`, verify: "17408, 147456, 8.5",
    solution: (
      <Solve
        idea={<>Three layers, each with <strong>window size squared &times; in &times; out</strong>. The expensive factor 9 is paid only where there are few maps.</>}
        steps={[
          { do: <>Squeeze and widen.</>, math: r`128\cdot 32 + 32\cdot 128 = 8192` },
          { do: <>Look around in the narrow part.</>, math: r`9\cdot 32\cdot 32 = 9216` },
          { do: <>Together.</>, math: r`17\,408` },
          { do: <>Directly.</>, math: r`9\cdot 128^2 = 147\,456, \qquad \frac{147\,456}{17\,408} = 8.5` },
        ]}
        check={<>The ratio is the same as for 256 and 64, because both numbers were halved, and every product became a quarter. So &ldquo;squeeze to a quarter&rdquo; always saves about 8.5 times.</>}
      />
    ),
  },
  {
    id: "cx-7", band: 2,
    statement: <>Layers over letters, each with a window of 3 letters. The gaps are 1, 2, 4 and 8. How many letters does a unit at the top see? And how many would four layers without gaps see?</>,
    answer: r`31,\ \ 9`, verify: "31, 9",
    solution: (
      <Solve
        idea={<>A window of 3 reaches two distances further than a single point. With gaps, each distance is as long as the <strong>gap</strong>. Add up what all layers contribute.</>}
        steps={[
          { do: <>With gaps.</>, math: r`1 + 2\cdot(1 + 2 + 4 + 8) = 1 + 30 = 31` },
          { do: <>Without.</>, math: r`1 + 2\cdot 4 = 9` },
        ]}
        check={<>The weights are the same in both cases: 3 for each layer and pair of maps. With L layers and doubling gaps, the view is <M>{r`2^{L+1} - 1`}</M>. For 1,000 letters, nine layers are enough, where you&rsquo;d need 500 without gaps.</>}
      />
    ),
  },
  {
    id: "cx-8", band: 2,
    statement: <>A unit adds up 400 pixels, each with a weight of 0.05 or &minus;0.05. Somebody changes every pixel by 0.02, always in the direction of the weight&rsquo;s sign. By how much does the sum change? How large is the typical change if the directions are drawn by lot?</>,
    answer: r`0.4,\ \ 0.02`, verify: "0.4, 0.02",
    solution: (
      <Solve
        idea={<>Changes that all pull the <strong>same way</strong> add up. Changes in random directions mostly cancel, and their sum grows only with the root of their number.</>}
        steps={[
          { do: <>On purpose: every pixel adds the same amount.</>, math: r`400\cdot 0.05\cdot 0.02 = 0.4` },
          { do: <>By chance: each contributes plus or minus 0.001. The variances add up.</>, math: r`\sqrt{400}\cdot 0.001 = 20\cdot 0.001 = 0.02` },
        ]}
        check={<>Twenty times as strong, and exactly as invisible. In general the ratio is <M>{r`\sqrt n`}</M>, so for a photo with 150,000 numbers it&rsquo;s almost 400. That&rsquo;s why chance hardly bothers a network, while a chosen change of the same size can turn it round.</>}
      />
    ),
  },
  {
    id: "cx-9", band: 2, many: true,
    statement: <>Your network recognises ships with 99% on test photos from the same collection. On photos from another harbour, it&rsquo;s 61%. Covering places shows that it looks at the water. What helps?</>,
    options: opts(<>photos from many different harbours, and of water without ships</>, <>training longer on the same photos</>, <>pasting ships onto other backgrounds as additional training pictures</>, <>a deeper network</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>It has learned &ldquo;blue area means ship&rdquo;, because in the training photos that was <strong>true</strong>. As long as it&rsquo;s true there, no training will drive it out. The photos have to break the link.</>}
        choices={[
          <>Yes. Water without a ship, labelled &ldquo;no ship&rdquo;, is exactly the example that contradicts the false rule.</>,
          <>No. More of the same makes it only more certain of the wrong rule.</>,
          <>Yes. A ship on a lawn looks silly, but it teaches that the water doesn&rsquo;t decide.</>,
          <>No. A larger network learns the same shortcut, perhaps even faster.</>,
        ]}
        right="A, C"
        check={<>And change the test as well. As long as you test with photos from the old collection, you&rsquo;ll never see whether anything has improved. The 61% was the honest number all along.</>}
      />
    ),
  },
  {
    id: "cx-10", band: 2,
    statement: <>A block adds its input to its output: <M>{r`y = x + F(x)`}</M>. The slope of <M>F</M> with respect to x is 0.1 in every block, and everything is one-dimensional. What share of the lesson arrives below 20 such blocks? And what would arrive without the skips?</>,
    answer: r`6.73,\ \ 10^{-20}`, verify: "6.727, 1e-20",
    solution: (
      <Solve
        idea={<>Going back through a block multiplies by its slope. With the skip that&rsquo;s <M>{r`1 + F'`}</M>, without it only <M>{r`F'`}</M>. Twenty blocks make a <strong>power</strong>.</>}
        steps={[
          { do: <>One block with a skip.</>, math: r`\frac{dy}{dx} = 1 + 0.1 = 1.1` },
          { do: <>Twenty of them.</>, math: r`1.1^{20} = 6.73` },
          { do: <>Without skips.</>, math: r`0.1^{20} = 10^{-20}` },
        ]}
        check={<>With skips, it&rsquo;s even more than 1, so it can grow. That&rsquo;s why such networks also need norms, which keep things in bounds. But between 6.7 and a hundredth of a billionth of a billionth, there&rsquo;s no doubt which of the two can learn.</>}
      />
    ),
  },
  {
    id: "cx-11", band: 2,
    statement: <>You have 600 photos of 60 bridges, ten of each, and split them at random into 480 for training and 120 for the test. How many of the test photos show a bridge that also appears in training, roughly? What should you do instead, and how many bridges go into the test then?</>,
    answer: r`\approx 120;\ \ 12`, verify: "120, 12",
    solution: (
      <Solve
        idea={<>Ten photos of the same bridge are nearly the same photo. Ask for one test photo: what&rsquo;s the chance that <strong>none</strong> of its nine sisters is in training?</>}
        steps={[
          { do: <>Each sister is in the test with a chance of about one fifth.</>, math: r`0.2^9 = 0.0000005` },
          { do: <>So practically every test photo has a sister in training.</>, math: r`\approx 120 \text{ of } 120` },
          { do: <>Split the bridges instead of the photos: a fifth of 60.</>, math: r`60\cdot 0.2 = 12` },
        ]}
        check={<>With the random split, the network only has to recognise a bridge it has seen. The score will be wonderful and worth nothing. The honest test has 120 photos as well, but of 12 bridges that nobody has shown it.</>}
      />
    ),
  },
  {
    id: "cx-12", band: 2,
    statement: <>A layer has 64 windows of 7 by 7 on 64 maps. It&rsquo;s split into one 7 by 7 window for each map and a mix with windows of one pixel. No biases. How many weights before and after? What share of the new ones belongs to the large windows?</>,
    answer: r`200\,704,\ \ 7232,\ \ 0.434`, verify: "200704, 7232, 0.434",
    solution: (
      <Solve
        idea={<>A full window looks at the neighbours and mixes the maps in one sum, so you <strong>multiply</strong> window, maps in and maps out. Once the two jobs are done one after the other, you only <strong>add</strong> window times maps in and maps in times maps out.</>}
        steps={[
          { do: <>Before.</>, math: r`49\cdot 64\cdot 64 = 200\,704` },
          { do: <>One window for each map.</>, math: r`49\cdot 64 = 3136` },
          { do: <>The mix.</>, math: r`64\cdot 64 = 4096` },
          { do: <>Together, and the share.</>, math: r`7232, \qquad \frac{3136}{7232} = 0.434` },
        ]}
        check={<>27.8 times fewer. With 512 maps, the large windows would make up only 9% of the weights. That&rsquo;s why the newest networks dare to use 7 by 7 again: once a layer is split, a large window is nearly free.</>}
      />
    ),
  },
  {
    id: "cx-13", band: 3,
    statement: <>Two windows of 3 by 3, W and V, follow each other without a bend. In one direction they are <M>{r`(1, 0, -1)`}</M> and <M>{r`(1, 2, 1)`}</M>. Which single window of 5 does the same? What does it answer to an evenly bright row?</>,
    answer: r`(1, 2, 0, -2, -1),\ \ 0`, verify: "1, 2, 0, -2, -1, 0",
    solution: (
      <Solve
        idea={<>Two sliding sums make one. To get the weights of the joint window, slide one window over the other, with <strong>zeros</strong> all round, as if the first were a small picture.</>}
        steps={[
          { do: <>Take 1 times V, starting at place 1.</>, math: r`(1,\ 2,\ 1,\ 0,\ 0)` },
          { do: <>Take 0 times V, starting at place 2.</>, math: r`(0,\ 0,\ 0,\ 0,\ 0)` },
          { do: <>Take &minus;1 times V, starting at place 3.</>, math: r`(0,\ 0,\ -1,\ -2,\ -1)` },
          { do: <>Add them.</>, math: r`(1,\ 2,\ 0,\ -2,\ -1)` },
          { do: <>On an even row: the sum of the weights.</>, math: r`1 + 2 + 0 - 2 - 1 = 0` },
        ]}
        check={<>The sum of the joint window is the product of the two sums: <M>{r`0\cdot 4 = 0`}</M>. In words: first blur, then look for a change, and that&rsquo;s a calmer edge finder. As long as there&rsquo;s no bend in between, two layers can&rsquo;t do more than one.</>}
      />
    ),
  },
  {
    id: "cx-14", band: 3,
    statement: <>A photo of 224 by 224 goes through a network that halves the size five times. Its last maps are used to say where things are. How many pixels of the photo does one pixel of the last map stand for, in one direction? A thing is 20 pixels wide. How many pixels wide is it in the last map?</>,
    answer: r`32,\ \ 0.625`, verify: "32, 0.625",
    solution: (
      <Solve
        idea={<>Each halving doubles the piece of the photo that a pixel stands for. Five of them make a <strong>power of two</strong>.</>}
        steps={[
          { do: <>Five halvings.</>, math: r`2^5 = 32` },
          { do: <>The last map.</>, math: r`224 : 32 = 7 \text{ pixels wide}` },
          { do: <>The thing.</>, math: r`20 : 32 = 0.625` },
        ]}
        check={<>Less than one pixel. The thing has practically disappeared, and two of them side by side can&rsquo;t be told apart. That&rsquo;s why networks that look for small things also use earlier, larger maps.</>}
      />
    ),
  },
  {
    id: "cx-15", band: 3, many: true,
    statement: <>&ldquo;A convolutional network recognises a cat wherever it is in the picture.&rdquo; Under which conditions is that nearly true?</>,
    options: opts(<>It ends with one number for each map, such as the largest or the mean.</>, <>It was trained on pictures with cats at many places.</>, <>It has windows with shared weights, that&rsquo;s enough.</>, <>The cat is cut off at the edge of the picture.</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>Shared weights only promise that the maps <strong>move along</strong> with the picture. To make the answer the same, the place has to be thrown away, or the network must have learned that it doesn&rsquo;t matter.</>}
        choices={[
          <>Yes. The largest value of a map is the same wherever it stands. Only near the edge and because of strides there are small differences.</>,
          <>Yes. Then even a network with a plain layer at the end can learn it, though it needs more pictures for that.</>,
          <>No. That&rsquo;s the widespread mistake. If a plain layer with a weight for each place follows, the network has learned about the places in the training pictures only.</>,
          <>No. Then a part of the cat is missing, and the zeros round the picture make false edges. It gets harder.</>,
        ]}
        right="A, B"
        check={<>The two technical words are worth knowing: <em>equivariant</em> means that the result moves along, <em>invariant</em> that it stays the same. Windows give the first, pooling and data the second.</>}
      />
    ),
  },
  {
    id: "cx-16", band: 3,
    statement: <>A borrowed network has 25 million weights and turns each picture into 2,048 numbers. You have 6 classes with 50 pictures each. How many weights learn if only a new last layer is trained, with biases? How many is that for each training picture? How many would it be if everything learned?</>,
    answer: r`12\,294,\ \ 41,\ \ 83\,374`, verify: "12294, 41, 83374",
    solution: (
      <Solve
        idea={<>Compare what can be <strong>adjusted</strong> with what&rsquo;s there to learn from. It&rsquo;s only a rough measure, but it shows why freezing is so sensible with few pictures.</>}
        steps={[
          { do: <>The new layer.</>, math: r`(2048 + 1)\cdot 6 = 12\,294` },
          { do: <>For each of the 300 pictures.</>, math: r`\frac{12\,294}{300} \approx 41` },
          { do: <>Everything: 25 million and the new layer.</>, math: r`\frac{25\,012\,294}{300} \approx 83\,374` },
        ]}
        check={<>Even 41 weights for each picture are a lot. In a straight-line model, you&rsquo;d want it the other way round. It works because the 2,048 numbers are already good, and because the training is short and careful. A bit of weight decay on the new layer helps.</>}
      />
    ),
  },
];
