import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for recurrent-networks/gates-by-hand. Recomputed in scripts/alg_cases/gates.py.
const r = String.raw;

export const GATE_PROBLEMS: Problem[] = [
  {
    id: "gt-a1", band: 1,
    statement: <>An LSTM cell holds 2. At the next word its forget gate is 0.5, its input gate 0.25, the new content &minus;0.8 and its output gate 0.5. What does the memory hold now, and what does the cell show to the outside? Use <M>{r`\tanh(0.8) = 0.664`}</M>.</>,
    answer: r`0.8,\ \ 0.332`, verify: "0.8, 0.332",
    solution: (
      <Solve
        idea={<>An LSTM does two things one after the other. First it <strong>updates the memory</strong>: a share of the old content plus a share of the new. Then it <strong>shows</strong> something: the memory, squashed, times the output gate. What it shows never flows back into the memory at this step.</>}
        steps={[
          { do: <>Keep half of the old content.</>, math: r`0.5\cdot 2 = 1` },
          { do: <>Let in a quarter of the new content.</>, math: r`0.25\cdot(-0.8) = -0.2` },
          { do: <>Add the two. That&rsquo;s the new memory.</>, math: r`c = 1 - 0.2 = 0.8` },
          { do: <>Squash it and multiply by the output gate.</>, math: r`h = 0.5\cdot\tanh(0.8) = 0.5\cdot 0.664 = 0.332` },
        ]}
        check={<>The memory isn&rsquo;t squashed when it&rsquo;s stored, so it could be 0.8 or 80. What&rsquo;s shown always lies between &minus;1 and 1. If you squashed the memory itself at each step, you&rsquo;d be back at the plain network and its fading.</>}
      />
    ),
  },
  {
    id: "gt-a2", band: 1,
    statement: <>The numbers going into two gates are <M>{r`\ln 4`}</M> and <M>{r`-\ln 4`}</M>. How far are the gates open? And what goes into a gate that&rsquo;s exactly half open?</>,
    answer: r`0.8,\ \ 0.2,\ \ 0`, verify: "0.8, 0.2, 0",
    solution: (
      <Solve
        idea={<>A gate is a <strong>sigmoid</strong>: <M>{r`\sigma(z) = \frac{1}{1 + e^{-z}}`}</M>. With a logarithm inside, the e and the ln cancel, and a plain fraction is left.</>}
        steps={[
          { do: <>For ln 4, the power of e is one over four.</>, math: r`\sigma(\ln 4) = \frac{1}{1 + \frac14} = \frac45 = 0.8` },
          { do: <>For minus ln 4, it&rsquo;s four.</>, math: r`\sigma(-\ln 4) = \frac{1}{1 + 4} = 0.2` },
          { do: <>Half open means one half, so the power of e must be 1.</>, math: r`\frac{1}{1 + e^{-z}} = \frac12 \iff e^{-z} = 1 \iff z = 0` },
        ]}
        check={<>0.8 and 0.2 add up to 1. That&rsquo;s always so for z and &minus;z. It also shows that a gate is never <em>quite</em> shut: with z = &minus;10 it still lets through 0.00005. That&rsquo;s why a memory still leaks a little, even when the network means to keep it.</>}
      />
    ),
  },
  {
    id: "gt-a3", band: 1, many: true,
    statement: <>What&rsquo;s true about the gates of an LSTM?</>,
    options: opts(<>With a forget gate of 1 and an input gate of 0, a memory cell keeps its content exactly.</>, <>There&rsquo;s one forget gate for the whole state.</>, <>How far a gate opens depends on the word and on the last state.</>, <>A forget gate of 1 means: forget everything.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Put the numbers into <M>{r`c_t = f\,c_{t-1} + i\,\tilde c`}</M> and see what happens. Then ask where f comes from: it&rsquo;s computed fresh at every step, <strong>for every memory cell on its own</strong>.</>}
        choices={[
          <>True. <M>{r`1\cdot c + 0\cdot\tilde c = c`}</M>. The value passes through the step untouched, and the gradient on its way back does too.</>,
          <>False. A state of 64 cells has 64 forget gates. One cell can hold on to the subject while its neighbour wipes itself clean at every comma.</>,
          <>True. Each gate has its own weights for the new word and for the last shown state. The same word can open a gate in one sentence and shut it in another.</>,
          <>False, and it&rsquo;s the usual trap. The gate says how much is <em>kept</em>. With 1, nothing is forgotten. &ldquo;Keep gate&rdquo; would have been the better name.</>,
        ]}
        right="A, C"
        check={<>If you ever mix it up, test with the formula: <M>{r`f = 1`}</M> multiplies the old content by 1. So nothing goes missing.</>}
      />
    ),
  },
  {
    id: "gt-a4", band: 1,
    statement: <>Words have 16 numbers, the state has 32. How many weights has an LSTM, with one bias for each number of each of its four parts? And how many has a GRU, which has three parts?</>,
    answer: r`6272,\ \ 4704`, verify: "6272, 4704",
    solution: (
      <Solve
        idea={<>Each part, whether it&rsquo;s a gate or the new content, is a small plain recurrent layer: a table for the word, a table for the last state, and a bias. Count <strong>one</strong> part and multiply.</>}
        steps={[
          { do: <>One part: word to state, state to state, bias.</>, math: r`16\cdot 32 + 32\cdot 32 + 32 = 512 + 1024 + 32 = 1568` },
          { do: <>An LSTM has four: forget, input, output, and the new content.</>, math: r`4\cdot 1568 = 6272` },
          { do: <>A GRU has three: two gates and the new content.</>, math: r`3\cdot 1568 = 4704` },
        ]}
        check={<>So a GRU is three quarters of an LSTM, and a plain network one quarter. If you compare them at the <em>same state size</em>, the LSTM has the most weights to work with. A fair race gives all three about the same number of weights, or lets each choose its size. (Some libraries store two biases for each part, and then the count is slightly higher.)</>}
      />
    ),
  },
  {
    id: "gt-a5", band: 1,
    statement: <>A GRU cell holds 0.6. Its keep gate is 0.75 and the new content is &minus;0.2. What does it hold after the step? And with a keep gate of 0?</>,
    answer: r`0.4,\ \ -0.2`, verify: "0.4, -0.2",
    solution: (
      <Solve
        idea={<>A GRU has one gate for two jobs. Whatever share it <strong>keeps</strong>, the rest is filled with the new. So the new state is a weighted mean of old and new, and the two weights add up to 1.</>}
        steps={[
          { do: <>Three quarters of the old, one quarter of the new.</>, math: r`0.75\cdot 0.6 + 0.25\cdot(-0.2)` },
          { do: <>Work it out.</>, math: r`0.45 - 0.05 = 0.4` },
          { do: <>With a keep gate of 0, everything is replaced.</>, math: r`0\cdot 0.6 + 1\cdot(-0.2) = -0.2` },
        ]}
        check={<>A weighted mean always lies between its two values: 0.4 lies between &minus;0.2 and 0.6. That&rsquo;s why a GRU needs no extra squashing. The memory of an LSTM can grow without limit, because its two gates are independent and may both be open.</>}
      />
    ),
  },
  {
    id: "gt-b1", band: 2,
    statement: <>A forget gate stays at 0.9. What share of the memory is left after 20 steps? And after how many steps is it less than 1%?</>,
    answer: r`0.122,\ \ 44`, verify: "0.122, 44",
    solution: (
      <Solve
        idea={<>Keeping nine tenths at each step is multiplying by 0.9 again and again: a <strong>power</strong>. It&rsquo;s the same sum as for a fading gradient, because along the memory both are multiplied by the same gate.</>}
        steps={[
          { do: <>After 20 steps.</>, math: r`0.9^{20} = 0.1216` },
          { do: <>For less than 1%, look for the exponent.</>, math: r`0.9^n < 0.01 \iff n > \frac{\ln 0.01}{\ln 0.9} = 43.7` },
          { do: <>The first whole step at which that&rsquo;s so.</>, math: r`n = 44` },
        ]}
        check={<>&ldquo;Ninety percent open&rdquo; sounds like a good memory. Over a sentence of 20 words, seven eighths are gone. To carry something across 100 words, the gate has to stand at 0.99 or higher: <M>{r`0.99^{100} = 0.37`}</M>.</>}
      />
    ),
  },
  {
    id: "gt-b2", band: 2,
    statement: <>At the start, all weights are tiny and only the bias counts. You want a memory that still holds <em>half</em> of its content after 10 steps. How far must the forget gate be open, and which bias does that take?</>,
    answer: r`0.933,\ \ 2.634`, verify: "0.933, 2.634",
    solution: (
      <Solve
        idea={<>Work backwards. First from &ldquo;half after 10 steps&rdquo; to the share for <strong>one</strong> step, which is a tenth root. Then from the gate to the number that goes into the sigmoid, which is the <strong>log of the odds</strong>.</>}
        steps={[
          { do: <>Ten equal factors make one half.</>, math: r`f^{10} = \tfrac12 \iff f = 0.5^{1/10} = 0.933` },
          { do: <>Solve the sigmoid for what goes in.</>, math: r`f = \frac{1}{1 + e^{-b}} \iff b = \ln\frac{f}{1 - f}` },
          { do: <>Put the number in.</>, math: r`b = \ln\frac{0.933}{0.067} = \ln 13.93 = 2.634` },
        ]}
        check={<>Compare with a bias of 0: the gate is half open, and after 10 steps <M>{r`0.5^{10} = 0.001`}</M> is left. That one number, set before training, decides whether the cell can remember ten words on its first day. You&rsquo;ll see on the page about it how much that matters.</>}
      />
    ),
  },
  {
    id: "gt-b3", band: 2,
    statement: <>On four steps in a row, a forget gate is 0.9, 0.8, 1 and 0.5. What share of the gradient gets through along the memory? A plain cell with memory weight 1 has the state 0.6 on all four steps. What share gets through there?</>,
    answer: r`0.36,\ \ 0.168`, verify: "0.36, 0.168",
    solution: (
      <Solve
        idea={<>Going back one step multiplies by the slope of that step. Along the memory line of an LSTM, <M>{r`c_t = f\,c_{t-1} + \dots`}</M>, the slope is simply <strong>the gate</strong>. In a plain cell it&rsquo;s the memory weight times the slope of tanh, <M>{r`1 - h^2`}</M>.</>}
        steps={[
          { do: <>Multiply the four gates.</>, math: r`0.9\cdot 0.8\cdot 1\cdot 0.5 = 0.36` },
          { do: <>One step of the plain cell.</>, math: r`1\cdot(1 - 0.6^2) = 0.64` },
          { do: <>Four of them.</>, math: r`0.64^4 = 0.168` },
        ]}
        check={<>The important difference isn&rsquo;t the size of the two numbers. The gate can <em>choose</em> to be 1, and then nothing is lost, whatever the memory holds. The plain cell can only reach a factor of 1 by having the right weight and the right state at once, and it&rsquo;s gone with the next word. (Along the shown state there are further, smaller paths. This sum follows the main line only.)</>}
      />
    ),
  },
  {
    id: "gt-b4", band: 2, many: true,
    statement: <>Which of these are good reasons for taking a GRU or an LSTM instead of a plain recurrent network?</>,
    options: opts(<>The clue often lies twenty steps before the place where it&rsquo;s needed.</>, <>A gated network can never have vanishing gradients.</>, <>You want the network to be able to <em>erase</em> something at the right moment.</>, <>You have very little data and need as few weights as possible.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Gates buy one thing: the network can <strong>choose</strong> what to keep and what to drop. They cost three or four times the weights. So ask whether the job needs choosing, and be careful with the word &ldquo;never&rdquo;.</>}
        choices={[
          <>True. In our test with a clue 20 steps back, a plain network was right in about 22% of the cases, where a guess gets 12%, and a GRU in all of them.</>,
          <>False. The gradient fades as soon as the gates aren&rsquo;t open, and at the start of training they aren&rsquo;t. It fades more slowly, and training can open the gates.</>,
          <>True. A forget gate near 0 wipes a cell clean in one step. A plain network can only overwrite, and its old content fades at the same pace everywhere.</>,
          <>False. At the same state size, a GRU has three times the weights of a plain network. With very little data, first try something without any recurrence, such as counting.</>,
        ]}
        right="A, C"
        check={<>B is the sentence you&rsquo;ll hear most often. Ask back: &ldquo;And when the forget gate is at one half?&rdquo; Then 40 steps leave <M>{r`0.5^{40}`}</M>, about a millionth of a millionth.</>}
      />
    ),
  },
  {
    id: "gt-b5", band: 2,
    statement: <>The numbers 2, 5, 3 come in one after the other. The memory starts at 0. At each step there are two valves: keep the old (at steps 2 and 3) and write the new (at all three), each fully open or shut. In how many of the 32 settings does the memory end at 5?</>,
    answer: r`4`, verify: "4",
    solution: (
      <Solve
        idea={<>Ask first <strong>how a 5 can come about</strong> at all: which of the three numbers may be in it? Then count, for each way, the settings of the valves that don&rsquo;t matter.</>}
        steps={[
          { do: <>From 2, 5 and 3, there are two sums that make 5: the 5 alone, or 2 + 3.</>, math: r`5 = 5, \qquad 5 = 2 + 3` },
          { do: <>The 5 alone: write it at step 2, keep it at step 3, and don&rsquo;t write the 3. The 2 must not be in it. Either it was never written, or step 2 dropped it.</>, math: r`w_2 = 1,\ k_3 = 1,\ w_3 = 0,\quad\text{not }(w_1 = 1\text{ and }k_2 = 1)` },
          { do: <>Of the four settings of <M>w_1</M> and <M>k_2</M>, only one is forbidden.</>, math: r`4 - 1 = 3` },
          { do: <>2 + 3: write the 2, keep it twice, skip the 5, write the 3. Every valve is fixed.</>, math: r`1` },
          { do: <>Together.</>, math: r`3 + 1 = 4` },
        ]}
        check={<>Is a 5 possible with an empty memory at step 3? Then only the 3 or nothing could be in it. No. So <M>{r`k_3 = 1`}</M> is needed in every case, and it is in all four. An LSTM searches among settings like these, only with valves that open bit by bit.</>}
      />
    ),
  },
  {
    id: "gt-c1", band: 3,
    statement: <>A memory cell counts brackets. Its forget gate and its input gate are always 1. The new content is +1 for &ldquo;(&rdquo;, &minus;1 for &ldquo;)&rdquo; and 0 for anything else. It reads <strong>( a ( ( b ) c ) ( </strong>. What does it hold at the end, and what was the largest number it held on the way?</>,
    answer: r`2,\ \ 3`, verify: "2, 3",
    solution: (
      <Solve
        idea={<>With both gates open, the memory is a <strong>running sum</strong>. So this cell always knows how many brackets are still open. Go through the text and note the sum after each sign.</>}
        steps={[
          { do: <>Write what each sign adds.</>, math: r`+1,\ 0,\ +1,\ +1,\ 0,\ -1,\ 0,\ -1,\ +1` },
          { do: <>Add up as you go.</>, math: r`1,\ 1,\ 2,\ 3,\ 3,\ 2,\ 2,\ 1,\ 2` },
          { do: <>The last one is what&rsquo;s still open, and the largest is the depth.</>, math: r`\text{end: }2, \qquad \text{largest: }3` },
        ]}
        check={<>Four brackets were opened and two closed, so two are still open. A plain tanh cell can&rsquo;t do this for long, because its state can&rsquo;t pass 1 and the steps from 7 to 8 open brackets get too small to see. Researchers have found cells in trained LSTMs that count exactly like this one.</>}
      />
    ),
  },
  {
    id: "gt-c2", band: 3,
    statement: <>A GRU cell starts at 0. Its keep gate stays at 0.5, and the new content is always 1. What does it hold after 5 steps? After how many steps does it hold more than 0.99?</>,
    answer: r`0.96875,\ \ 7`, verify: "0.96875, 7",
    solution: (
      <Solve
        idea={<>Watch the <strong>distance to 1</strong> instead of the value. Each step keeps half of the old state and adds half of 1, so the distance is halved.</>}
        steps={[
          { do: <>The distance after a step.</>, math: r`1 - h_t = 1 - (0.5\,h_{t-1} + 0.5) = 0.5\,(1 - h_{t-1})` },
          { do: <>It starts at 1, so after t steps it&rsquo;s a power of one half.</>, math: r`h_t = 1 - 0.5^t` },
          { do: <>After five steps.</>, math: r`1 - \tfrac1{32} = 0.96875` },
          { do: <>More than 0.99 means a distance below 0.01.</>, math: r`0.5^t < 0.01 \iff 2^t > 100 \ \Rightarrow\ t = 7` },
        ]}
        check={<><M>{r`2^6 = 64`}</M> isn&rsquo;t enough and <M>{r`2^7 = 128`}</M> is. You&rsquo;ve met this cell before: with fixed gates, a GRU is a <em>fading mean</em> of what comes in, just like the memory in momentum. The gate only adds that the pace can change from word to word.</>}
      />
    ),
  },
  {
    id: "gt-c3", band: 3,
    statement: <>Words have 10 numbers. An LSTM layer has 1,104 weights, with one bias for each number of each part. How large is its state? And what&rsquo;s the largest state a GRU can have without using more weights?</>,
    answer: r`12,\ \ 14`, verify: "12, 14",
    solution: (
      <Solve
        idea={<>Write the number of weights as a formula in the state size d, and solve it. One part has <M>{r`10d + d^2 + d`}</M> weights, and that can be written as <strong>one product</strong>.</>}
        steps={[
          { do: <>One part, with d taken out.</>, math: r`10d + d^2 + d = d(d + 11)` },
          { do: <>The LSTM has four parts.</>, math: r`4\,d(d + 11) = 1104 \iff d(d + 11) = 276` },
          { do: <>Look for two numbers with a distance of 11 whose product is 276.</>, math: r`12\cdot 23 = 276 \ \Rightarrow\ d = 12` },
          { do: <>The GRU has three parts, so each may have a third of the total.</>, math: r`d(d + 11) \le 368` },
          { do: <>Try whole numbers.</>, math: r`14\cdot 25 = 350, \qquad 15\cdot 26 = 390` },
        ]}
        check={<>350 fits, 390 doesn&rsquo;t, so it&rsquo;s 14. With equal numbers of weights, the GRU gets a somewhat larger memory: 14 cells against 12. But the LSTM carries two rows of 12, its memory and what it shows. Which of them does better is something you measure, not something you count.</>}
      />
    ),
  },
  {
    id: "gt-c4", band: 3,
    statement: <>Before training, all gates stand where their bias puts them. Along the memory, how much of the gradient is left after 40 steps if the forget bias is 0? And if it&rsquo;s 2? Give both to two digits.</>,
    answer: r`9.1\cdot 10^{-13},\ \ 0.0062`, verify: "9.1e-13, 0.0062",
    solution: (
      <Solve
        idea={<>Two steps: from the bias to the gate with a <strong>sigmoid</strong>, then from one step to forty with a <strong>power</strong>.</>}
        steps={[
          { do: <>Bias 0: the gate is half open.</>, math: r`\sigma(0) = 0.5, \qquad 0.5^{40} = 9.1\cdot 10^{-13}` },
          { do: <>Bias 2.</>, math: r`\sigma(2) = \frac{1}{1 + e^{-2}} = 0.8808` },
          { do: <>Forty steps of it.</>, math: r`0.8808^{40} = e^{40\,\ln 0.8808} = e^{-5.077} = 0.0062` },
        ]}
        check={<>The ratio is about 7 billion. From one starting number! In a real LSTM the gap is smaller, because the gradient also finds other ways back, through the shown state and the gates. Measured in our small networks, it&rsquo;s about 12 million. Still enough to decide whether anything is learned.</>}
      />
    ),
  },
];
