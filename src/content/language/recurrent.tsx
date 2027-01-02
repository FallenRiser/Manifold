import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for recurrent-networks/recurrent-by-hand. Recomputed in scripts/alg_cases/recur.py.
const r = String.raw;

export const RNN_PROBLEMS: Problem[] = [
  {
    id: "rn-a1", band: 1,
    statement: <>A cell without a squashing function: <M>{r`h_t = 1\cdot x_t + 2\cdot h_{t-1}`}</M>. It starts at <M>{r`h_0 = 0`}</M> and reads 2, &minus;1, 3. What are its three states?</>,
    answer: r`2,\ \ 3,\ \ 9`, verify: "2, 3, 9",
    solution: (
      <Solve
        idea={<>A recurrent cell has two things to add up at each step: what comes <strong>in</strong>, times one weight, and its <strong>own last state</strong>, times another. The result is the new state, and it&rsquo;s used again at the next step. So you go strictly from left to right and never look back further than one step.</>}
        steps={[
          { do: <>Step 1. The 2 comes in, and the old state is 0.</>, math: r`h_1 = 1\cdot 2 + 2\cdot 0 = 2` },
          { do: <>Step 2. Now &minus;1 comes in, and the old state is the 2 from just now.</>, math: r`h_2 = 1\cdot(-1) + 2\cdot 2 = 3` },
          { do: <>Step 3. The same two weights again, with 3 and the state 3.</>, math: r`h_3 = 1\cdot 3 + 2\cdot 3 = 9` },
        ]}
        check={<>Write the last state in terms of the inputs: the first word has been doubled twice, the second once. <M>{r`4\cdot 2 + 2\cdot(-1) + 3 = 9`}</M>. With a memory weight of 2, the oldest word counts <em>most</em>. With 0.5 it would count least. That one weight decides how long the past stays important.</>}
      />
    ),
  },
  {
    id: "rn-a2", band: 1,
    statement: <>A network reads word vectors of 8 numbers, has a state of 16 numbers and gives 4 scores at the end. Count its weights, with a bias for each state number and each score. How many more does it need for texts that are twice as long?</>,
    answer: r`468,\ \ 0`, verify: "468, 0",
    solution: (
      <Solve
        idea={<>Every arrow between two rows of numbers is a <strong>table</strong>, and a table from a numbers to b numbers has a times b weights. There are three of them: from the word to the state, from the old state to the new one, and from the state to the answer.</>}
        steps={[
          { do: <>From the word to the state.</>, math: r`8\cdot 16 = 128` },
          { do: <>From the old state to the new one. This table is always square.</>, math: r`16\cdot 16 = 256` },
          { do: <>One bias for each state number.</>, math: r`16` },
          { do: <>From the state to the scores, with a bias for each score.</>, math: r`16\cdot 4 + 4 = 68` },
          { do: <>Add up.</>, math: r`128 + 256 + 16 + 68 = 468` },
        ]}
        check={<>The length of the text came up nowhere. The same tables are used at every step, so a text of 500 words needs the same 468 weights as one of 5. It only takes a hundred times as long to read.</>}
      />
    ),
  },
  {
    id: "rn-a3", band: 1, many: true,
    statement: <>What&rsquo;s true about a plain recurrent network?</>,
    options: opts(<>At step 7 it uses the same weights as at step 1.</>, <>Its state gets longer with every word that it reads.</>, <>The state after word 5 can&rsquo;t depend on word 6.</>, <>It can only read texts of the length it was trained on.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Two things are fixed when the network is built: its weights, and the <strong>size</strong> of its state. Two things change while it reads: the content of the state, and the number of steps. Sort every statement into one of the two.</>}
        choices={[
          <>True. There&rsquo;s one set of weights, and every step uses it. That&rsquo;s what makes the network recurrent.</>,
          <>False. A state of 64 numbers stays 64 numbers, after 3 words and after 3,000. That&rsquo;s its strength, because memory never grows, and its weakness, because everything has to fit in there.</>,
          <>True. It reads from left to right. The state after word 5 is made from words 1 to 5 and nothing else. If you need to know what comes later, you need a second network that reads from the right.</>,
          <>False. Any number of steps works, because the same step is repeated. Whether it works <em>well</em> on longer texts is another question, and one you have to test.</>,
        ]}
        right="A, C"
        check={<>B and D are the two mistakes that come from the picture. An unrolled network <em>looks</em> as if it had a layer for each word. It&rsquo;s one layer, drawn many times.</>}
      />
    ),
  },
  {
    id: "rn-a4", band: 1,
    statement: <>A cell with one number of memory: <M>{r`h_t = \tanh(\ln 2\cdot x_t + \tfrac53\ln 3\cdot h_{t-1})`}</M>, starting at 0. It reads a 1 and then a 0. What are the two states? Use <M>{r`\tanh(\ln 2) = 0.6`}</M> and <M>{r`\tanh(\ln 3) = 0.8`}</M>.</>,
    answer: r`0.6,\ \ 0.8`, verify: "0.6, 0.8",
    solution: (
      <Solve
        idea={<>First add up what goes <strong>into</strong> the bracket, and only then squash it. The weights were chosen so that the bracket comes out as a logarithm you&rsquo;re given.</>}
        steps={[
          { do: <>Step 1. The input is 1 and the old state is 0, so only the first part is left.</>, math: r`h_1 = \tanh(\ln 2\cdot 1 + 0) = 0.6` },
          { do: <>Step 2. The input is 0. What goes in is only the memory.</>, math: r`\tfrac53\ln 3\cdot 0.6 = \ln 3` },
          { do: <>Squash it.</>, math: r`h_2 = \tanh(\ln 3) = 0.8` },
        ]}
        check={<>Nothing came in at step 2, and yet the state grew from 0.6 to 0.8. The memory weight is about 1.83, more than 1, so the state pushes itself up. It can&rsquo;t pass 1, because tanh is a lid. A cell like that holds on to what it has seen first.</>}
      />
    ),
  },
  {
    id: "rn-a5", band: 1,
    statement: <>A model guesses four words in a row. Before each word, it had given the right one a chance of <M>{r`\tfrac12`}</M>, <M>{r`\tfrac18`}</M>, <M>{r`\tfrac14`}</M> and <M>{r`\tfrac14`}</M>. What&rsquo;s its mean surprise in bits, and what&rsquo;s its perplexity?</>,
    answer: r`2,\ \ 4`, verify: "2, 4",
    solution: (
      <Solve
        idea={<>The <strong>surprise</strong> of a word is the number of halvings from 1 down to its chance. The <strong>perplexity</strong> turns the mean surprise back into a number of choices: two to the power of it.</>}
        steps={[
          { do: <>Halvings for each word: one half is one halving, one eighth is three, one quarter is two.</>, math: r`-\log_2\tfrac12 = 1,\quad -\log_2\tfrac18 = 3,\quad -\log_2\tfrac14 = 2` },
          { do: <>Take the mean over the four words.</>, math: r`\frac{1 + 3 + 2 + 2}{4} = 2\ \text{bits}` },
          { do: <>Turn it back.</>, math: r`2^2 = 4` },
        ]}
        check={<>There&rsquo;s a second way: multiply the chances and take the fourth root of one over it. <M>{r`\tfrac12\cdot\tfrac18\cdot\tfrac14\cdot\tfrac14 = \tfrac1{256}`}</M>, and <M>{r`\sqrt[4]{256} = 4`}</M>. In words: this model was as unsure as somebody who picks from four equally likely words each time.</>}
      />
    ),
  },
  {
    id: "rn-b1", band: 2,
    statement: <>You learn to guess letters by counting, from this text: <strong>a b b a b a b b a a b a</strong>. Looking at the last <em>two</em> letters, what&rsquo;s the chance that <strong>a</strong> comes after &ldquo;b a&rdquo;, and that <strong>a</strong> comes after &ldquo;a b&rdquo;?</>,
    answer: r`\tfrac13,\ \ \tfrac12`, verify: "1/3, 1/2",
    solution: (
      <Solve
        idea={<>Look at every place in the text where the two letters stand, and note what comes <strong>next</strong>. The chance is a share: how often it was an a, out of all the places. A place at the very end has no next letter, so it doesn&rsquo;t count.</>}
        steps={[
          { do: <>Number the letters.</>, math: r`a_1\, b_2\, b_3\, a_4\, b_5\, a_6\, b_7\, b_8\, a_9\, a_{10}\, b_{11}\, a_{12}` },
          { do: <>&ldquo;b a&rdquo; stands at 3&ndash;4, 5&ndash;6, 8&ndash;9 and 11&ndash;12. After the last one there&rsquo;s nothing.</>, math: r`\text{next: } b_5,\ b_7,\ a_{10}` },
          { do: <>One a out of three.</>, math: r`P(a\mid b\,a) = \tfrac13` },
          { do: <>&ldquo;a b&rdquo; stands at 1&ndash;2, 4&ndash;5, 6&ndash;7 and 10&ndash;11.</>, math: r`\text{next: } b_3,\ a_6,\ b_8,\ a_{12}` },
          { do: <>Two a out of four.</>, math: r`P(a\mid a\,b) = \tfrac24 = \tfrac12` },
        ]}
        check={<>There are eleven pairs of neighbours in twelve letters, and ten of them have a next letter. &ldquo;b a&rdquo; took three of them and &ldquo;a b&rdquo; four. The other three are &ldquo;b b&rdquo; twice, at 2&ndash;3 and 7&ndash;8, and &ldquo;a a&rdquo; once, at 9&ndash;10. Together ten.</>}
      />
    ),
  },
  {
    id: "rn-b2", band: 2,
    statement: <>The cell <M>{r`h_t = w\,x_t + u\,h_{t-1}`}</M> has <M>{r`w = 1`}</M>, <M>{r`u = 2`}</M> and <M>{r`h_0 = 0`}</M>. It reads 1, 0, 1 and should end at 4. The loss is <M>{r`L = \tfrac12(h_3 - 4)^2`}</M>. Go back through time. What&rsquo;s the slope of the loss for <M>u</M>, and for <M>w</M>?</>,
    answer: r`4,\ \ 5`, verify: "4, 5",
    solution: (
      <Solve
        idea={<>First forwards, to get the states. Then <strong>backwards</strong>: start with the slope at the last state, and multiply by u for each step back. The weight u was used at every step, so every step sends its own share, and the shares are <strong>added</strong>. The share for u is the slope at that state times the state before it. The share for w is the slope times what came in.</>}
        steps={[
          { do: <>Forwards.</>, math: r`h_1 = 1,\quad h_2 = 0 + 2\cdot 1 = 2,\quad h_3 = 1 + 2\cdot 2 = 5` },
          { do: <>The slope at the last state is the error.</>, math: r`d_3 = h_3 - 4 = 1` },
          { do: <>Backwards: times u for each step.</>, math: r`d_2 = 2\cdot 1 = 2,\qquad d_1 = 2\cdot 2 = 4` },
          { do: <>The shares for u: each slope times the state <em>before</em> it.</>, math: r`d_3 h_2 + d_2 h_1 + d_1 h_0 = 1\cdot 2 + 2\cdot 1 + 4\cdot 0 = 4` },
          { do: <>The shares for w: each slope times what came in.</>, math: r`d_3 x_3 + d_2 x_2 + d_1 x_1 = 1\cdot 1 + 2\cdot 0 + 4\cdot 1 = 5` },
        ]}
        check={<>Without steps: <M>{r`h_3 = w(u^2 + 1)`}</M>, because the first word was multiplied by u twice. So <M>{r`\partial h_3/\partial u = 2uw = 4`}</M> and <M>{r`\partial h_3/\partial w = u^2 + 1 = 5`}</M>, both times the error 1. The same two numbers. For three steps that&rsquo;s easier. For three hundred, only the way back works.</>}
      />
    ),
  },
  {
    id: "rn-b3", band: 2,
    statement: <>At each step back in time, a gradient is multiplied by 0.9. After how many steps is less than one hundredth of it left? Now the factor is 1.1. After how many steps is it more than a hundred times as large?</>,
    answer: r`44,\ \ 49`, verify: "44, 49",
    solution: (
      <Solve
        idea={<>The same factor again and again gives a <strong>power</strong>. You look for the exponent, and exponents are found with a logarithm. Round <em>up</em>, because you need the first whole step at which it has happened.</>}
        steps={[
          { do: <>Shrinking: 0.9 to the power n should be below 0.01.</>, math: r`0.9^n < 0.01 \iff n > \frac{\ln 0.01}{\ln 0.9} = \frac{-4.605}{-0.1054} = 43.7` },
          { do: <>So the first whole step is 44. Dividing by ln 0.9 turned the sign round, because it&rsquo;s negative.</>, math: r`n = 44` },
          { do: <>Growing: 1.1 to the power n should be above 100.</>, math: r`n > \frac{\ln 100}{\ln 1.1} = \frac{4.605}{0.0953} = 48.3 \ \Rightarrow\ n = 49` },
        ]}
        check={<>Quick estimate: 0.9 halves about every 7 steps, since <M>{r`0.9^7 \approx 0.48`}</M>. A hundredth is a bit less than 7 halvings, so about 46 steps. Close to 44. Notice how small the difference between 0.9 and 1.1 looks, and how large it is after 50 words.</>}
      />
    ),
  },
  {
    id: "rn-b4", band: 2,
    statement: <>A cell answers only with &minus;1, 0 or 1: <M>{r`h_t = \operatorname{sign}(3x_t + u\,h_{t-1})`}</M>, and <M>{r`\operatorname{sign}(0) = 0`}</M>. The inputs are &minus;1, 0 or 1 too. What&rsquo;s the smallest whole number <M>u</M> for which the first input that isn&rsquo;t 0 is <em>never</em> overwritten? And with that u, what&rsquo;s the last state after 0, &minus;1, 1, 1, 0?</>,
    answer: r`4,\ \ -1`, verify: "4, -1",
    solution: (
      <Solve
        idea={<>Two voices speak in the bracket: the new word with strength 3, and the memory with strength u. The sign is decided by the <strong>louder</strong> one. The memory survives if it&rsquo;s louder than the loudest word that speaks against it.</>}
        steps={[
          { do: <>The worst case: the memory is 1, and &minus;1 comes in. The bracket has to stay positive.</>, math: r`3\cdot(-1) + u\cdot 1 > 0 \iff u > 3` },
          { do: <>With u = 3 the two cancel, the sign of 0 is 0, and the memory is lost. So the smallest whole number is 4.</>, math: r`u = 4` },
          { do: <>Now read. The 0 at the start leaves the state at 0, and then &minus;1 comes in.</>, math: r`h_1 = 0,\qquad h_2 = \operatorname{sign}(-3 + 0) = -1` },
          { do: <>Both 1s try to turn it round, and the last 0 doesn&rsquo;t even try.</>, math: r`h_3 = \operatorname{sign}(3 - 4) = -1,\quad h_4 = -1,\quad h_5 = \operatorname{sign}(0 - 4) = -1` },
        ]}
        check={<>That&rsquo;s the whole trick for &ldquo;the dog near the cats runs&rdquo;. Let &minus;1 stand for a singular noun, 1 for a plural one and 0 for any other word. The last state is the number of the <em>first</em> noun, however long the sentence gets. One unit can do it.</>}
      />
    ),
  },
  {
    id: "rn-b5", band: 2,
    statement: <>32 texts of 20 words each are read at once. A word has 50 numbers, the state has 64. How many numbers are all states of all texts together? How many if you keep only the last state of each text? And how many multiplications does one word of one text cost, without the answer at the end?</>,
    answer: r`40\,960,\ \ 2048,\ \ 7296`, verify: "40960, 2048, 7296",
    solution: (
      <Solve
        idea={<>A block of data has three directions here: <strong>texts, steps, numbers</strong>. Multiply the three. If you keep only the last state, the direction &ldquo;steps&rdquo; is gone. For the work, count one multiplication for each weight that&rsquo;s used.</>}
        steps={[
          { do: <>All states: every text, every step, 64 numbers.</>, math: r`32\cdot 20\cdot 64 = 40\,960` },
          { do: <>Only the last ones.</>, math: r`32\cdot 64 = 2048` },
          { do: <>One step: the word times its table, and the old state times its table.</>, math: r`50\cdot 64 + 64\cdot 64 = 3200 + 4096 = 7296` },
        ]}
        check={<>The first is 20 times the second, once for each step. When a real program complains about shapes, this is what it means: you gave it (32, 20, 64) where it wanted (32, 64), or the other way round. A model that labels each word needs the first block, and one that judges the whole text needs the second.</>}
      />
    ),
  },
  {
    id: "rn-c1", band: 3,
    statement: <>A state of three numbers, without squashing. The first becomes the new input, the second takes over the <em>old</em> first, and the third takes over the old second. It reads 5, 2, 7, 4 from <M>{r`(0,0,0)`}</M>. What&rsquo;s the state at the end? And what does the network answer if the answer is the sum of the three?</>,
    answer: r`(4, 7, 2),\ \ 13`, verify: "4, 7, 2, 13",
    solution: (
      <Solve
        idea={<>Write &ldquo;takes over&rdquo; as a table of zeros and ones. Each step pushes everything one place on and puts the new number in front. A network that does this has built itself a <strong>window</strong> of the last three inputs.</>}
        steps={[
          { do: <>As a formula: the input goes only to the first place, and the memory table moves the rest.</>, math: r`h_t = \begin{pmatrix}1\\0\\0\end{pmatrix}x_t + \begin{pmatrix}0&0&0\\1&0&0\\0&1&0\end{pmatrix}h_{t-1}` },
          { do: <>Read the first three numbers.</>, math: r`(5,0,0)\ \to\ (2,5,0)\ \to\ (7,2,5)` },
          { do: <>The 4 comes in, and the 5 falls out at the end.</>, math: r`(4, 7, 2)` },
          { do: <>Add up.</>, math: r`4 + 7 + 2 = 13` },
        ]}
        check={<>So counting the last n words is something a recurrent network <em>can</em> do: n places of memory and a table of zeros and ones. It isn&rsquo;t forced to, though. With training, it can use its places for something better than the last three words, for example for the subject of the sentence.</>}
      />
    ),
  },
  {
    id: "rn-c2", band: 3,
    statement: <>A gradient <M>{r`(3, 4)`}</M> goes back in time. At each step it&rsquo;s multiplied by the table <M>{r`Q = \begin{pmatrix}0.6 & -0.8\\ 0.8 & 0.6\end{pmatrix}`}</M>. How long is it after 100 steps? And if the table is <M>{r`0.9\,Q`}</M>, how long is it after 2 steps?</>,
    answer: r`5,\ \ 4.05`, verify: "5, 4.05",
    solution: (
      <Solve
        idea={<>You don&rsquo;t have to multiply a hundred times. Look at what the table does to <strong>lengths</strong>. Its two columns have length 1 and stand at a right angle, so it only turns a vector and never stretches it.</>}
        steps={[
          { do: <>The columns have length 1.</>, math: r`0.6^2 + 0.8^2 = 0.36 + 0.64 = 1` },
          { do: <>And their dot product is 0, so they stand at a right angle.</>, math: r`0.6\cdot(-0.8) + 0.8\cdot 0.6 = 0` },
          { do: <>A turn keeps the length, once or a hundred times.</>, math: r`\sqrt{3^2 + 4^2} = 5` },
          { do: <>With 0.9 in front, each step turns and shrinks by 0.9.</>, math: r`5\cdot 0.9^2 = 5\cdot 0.81 = 4.05` },
        ]}
        check={<>Do one step by hand: <M>{r`Q\,(3,4) = (1.8 - 3.2,\ 2.4 + 2.4) = (-1.4,\ 4.8)`}</M>, and <M>{r`\sqrt{1.96 + 23.04} = 5`}</M>. That&rsquo;s why people like to start the memory table as a pure turn (&ldquo;orthogonal&rdquo;): the lesson neither fades nor explodes. But only at the start, and only without the squashing function, which shrinks it again.</>}
      />
    ),
  },
  {
    id: "rn-c3", band: 3,
    statement: <>After &ldquo;the cats&rdquo; you&rsquo;ve seen <em>run</em> 3 times and <em>sleep</em> once. <em>Wait</em> never came, but a model with less context gives it a chance of <M>{r`\tfrac1{10}`}</M>, and <em>run</em> <M>{r`\tfrac15`}</M>. Blend them: <M>{r`P(w) = \dfrac{\text{count}(w) + k\cdot P_{\text{less}}(w)}{N + k}`}</M>, where N is the number of times you&rsquo;ve seen the context and k the number of <em>different</em> words that followed. What are the chances of <em>run</em> and <em>wait</em>?</>,
    answer: r`\tfrac{17}{30},\ \ \tfrac1{30}`, verify: "17/30, 1/30",
    solution: (
      <Solve
        idea={<>Plain counting gives <em>wait</em> a chance of 0, and one word with chance 0 makes the surprise infinite. So part of the trust goes to a model that looks back <strong>less far</strong>, and that has seen more. How much? If many different words followed, a new one is likely, so k is larger.</>}
        steps={[
          { do: <>Read off N and k: four sightings, two different words.</>, math: r`N = 3 + 1 = 4,\qquad k = 2` },
          { do: <><em>Run</em>: three sightings, and its share from the simpler model.</>, math: r`\frac{3 + 2\cdot\frac15}{4 + 2} = \frac{3.4}{6} = \frac{17}{30}` },
          { do: <><em>Wait</em>: no sighting, only the share from the simpler model.</>, math: r`\frac{0 + 2\cdot\frac1{10}}{6} = \frac{0.2}{6} = \frac1{30}` },
        ]}
        check={<>Do all chances still add up to 1? The counts add up to 4, and the simpler model&rsquo;s chances add up to 1, so the tops add up to <M>{r`4 + 2\cdot 1 = 6`}</M>. Yes. With <em>run</em>, 0.75 has come down to 0.57. That&rsquo;s the price for not being absurdly sure after four examples.</>}
      />
    ),
  },
  {
    id: "rn-c4", band: 3,
    statement: <>One tanh unit has been trained so well that its state sits at 0.99 through a whole sentence. Its memory weight is 3. By what factor does the gradient change at each step back? And with the same weight, at which state would it neither shrink nor grow?</>,
    answer: r`0.0597,\ \ 0.816`, verify: "0.0597, 0.816",
    solution: (
      <Solve
        idea={<>One step back means: times the slope of tanh, times the memory weight. The slope of tanh can be written with the <strong>state itself</strong>: it&rsquo;s <M>{r`1 - h^2`}</M>. A state near 1 or &minus;1 sits where the curve is flat.</>}
        steps={[
          { do: <>The slope at 0.99.</>, math: r`1 - 0.99^2 = 1 - 0.9801 = 0.0199` },
          { do: <>Times the weight.</>, math: r`3\cdot 0.0199 = 0.0597` },
          { do: <>For the second question, set the factor to 1 and solve for h.</>, math: r`3(1 - h^2) = 1 \iff h^2 = \tfrac23` },
          { do: <>Take the root.</>, math: r`h = \sqrt{\tfrac23} = 0.816` },
        ]}
        check={<>After five steps, <M>{r`0.0597^5 \approx 8\cdot 10^{-7}`}</M> is left. So the better a tanh unit holds on to something, the less it can still learn about it. A firm memory and a gradient that gets through pull in opposite directions here. That&rsquo;s the problem that gates were invented for.</>}
      />
    ),
  },
];
