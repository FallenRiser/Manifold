import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { Backlinks } from "@/components/Backlinks";
import { FastRoute } from "@/components/FastRoute";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { RNN_PROBLEMS } from "@/content/language/recurrent";

export const metadata = {
  title: "A recurrent network by hand — Manifold",
  description:
    "Read three words, count the weights, walk the lesson back through time, and see how quickly it fades. Four worked examples, then fourteen problems in three bands with complete solutions.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function RecurrentByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Practice"]}
        title={<>A recurrent network by hand</>}
        intro={<>A cell, two weights, three words. If you can take these numbers forwards and back again with a pencil, no recurrent network will ever look mysterious to you.</>}
      />

      <div className="lesson">
        <h2>Four things to know by heart</h2>
        <p>One step reads a word and rewrites the note. In most problems here the squashing function is left out, or given, so that the numbers stay small:</p>
        <MathBlock>{r`h_t = f(\,w\,x_t + u\,h_{t-1} + b\,)`}</MathBlock>
        <p>The number of weights for words of e numbers, a state of d and o scores. The length of the text isn&rsquo;t in it:</p>
        <MathBlock>{r`\underbrace{e\cdot d}_{W} + \underbrace{d\cdot d}_{U} + \underbrace{d}_{b} + \underbrace{d\cdot o + o}_{\text{scores}}`}</MathBlock>
        <p>Going back in time, the slope at a state is multiplied by the memory weight and by the slope of f, once for each step:</p>
        <MathBlock>{r`d_{t-1} = d_t\cdot f'\cdot u \qquad\text{for tanh: } f' = 1 - h_t^2`}</MathBlock>
        <p>And since u was used at every step, its slope is the <em>sum</em> of what all the steps say:</p>
        <MathBlock>{r`\frac{\partial L}{\partial u} = \sum_t d_t\,f'\,h_{t-1}`}</MathBlock>

        <FastRoute
          accent={BLUE}
          moves={[
            [<>&ldquo;What are the states?&rdquo;</>, <>Left to right. Bracket first, then the function, then carry the result on.</>],
            [<>&ldquo;How many weights?&rdquo;</>, <>Count tables, not words. If the question mentions the length of the text, it&rsquo;s there to distract you.</>],
            [<>&ldquo;What&rsquo;s the slope for u?&rdquo;</>, <>Without a squashing function, write the last state as <em>one</em> formula in w and u and take its slope. For up to four steps that&rsquo;s the quickest way, and a good check for the long one.</>],
            [<>&ldquo;After how many steps&hellip;?&rdquo;</>, <>The logarithm of the target over the logarithm of the factor, then up to the next whole number.</>],
            [<>&ldquo;Is the first word overwritten?&rdquo;</>, <>Compare the loudest thing a new word can say with the loudest thing the note can say.</>],
            [<>&ldquo;What&rsquo;s the perplexity?&rdquo;</>, <>Chances to bits, take the mean, 2 to the power of it.</>],
          ]}
          heart={[<>The slope of tanh is <M>{r`1 - h^2`}</M>. You need only the state, not what went in.</>, <>For small states and w, u below 1, the last words count most. With u above 1 and no squashing, the first ones do.</>]}
          careful={[<>Pass on the state, after the function, not the number inside the bracket.</>, <>All steps share the weights, so <em>add</em> their shares. The last step alone isn&rsquo;t the slope.</>]}
        />

        <h2>Four worked examples</h2>

        <Worked
          n={1} accent={BLUE} verify="1, 0, 3"
          title="Three words through one cell"
          technique="left to right, one step at a time"
          given={<>A cell with <M>{r`h_t = \max(0,\ 2x_t + \tfrac12 h_{t-1} - 1)`}</M> starts at 0 and reads 1, 0, 2. What are its three states?</>}
          read={<>A single unit with ReLU instead of tanh: whatever is below 0 becomes 0.</>}
          plan={<>For each step, work out the bracket first and only then apply the function. Then carry the result to the next line.</>}
          steps={[
            { do: <>The first word is 1 and the note is empty.</>, math: r`2\cdot 1 + \tfrac12\cdot 0 - 1 = 1 \ \to\ h_1 = 1` },
            { do: <>The second word is 0. Half of the old note is left, and the bias takes away more than that.</>, math: r`2\cdot 0 + \tfrac12\cdot 1 - 1 = -\tfrac12 \ \to\ h_2 = 0` },
            { do: <>The third word is 2, and the note is empty again.</>, math: r`2\cdot 2 + \tfrac12\cdot 0 - 1 = 3 \ \to\ h_3 = 3` },
          ]}
          answer={<>1, then 0, then 3.</>}
          check={<>After the second step, the note is exactly 0. So the third state would be the same whatever the first word was. This cell has forgotten it completely, and not just a little.</>}
          trap={<>Don&rsquo;t carry the &minus;&frac12; into the next step. What&rsquo;s passed on is the state, after the function, never the number inside the bracket.</>}
        />

        <Worked
          n={2} accent={BLUE} verify="725, 1125"
          title="How many weights?"
          technique="one table for every arrow"
          given={<>Words have 10 numbers, the state has 20, and there are 5 scores at the end. How many weights has the recurrent network? And how many has a network that puts the vectors of 5 words side by side, followed by a layer of 20 units and the same 5 scores?</>}
          read={<>Both have biases for the state and for the scores.</>}
          plan={<>Draw the arrows: from what to what? Each arrow is one table. Then add the biases.</>}
          parts={[
            { title: <>The recurrent network</>, steps: [
              { do: <>Word to state, and old state to new state.</>, math: r`10\cdot 20 + 20\cdot 20 = 200 + 400 = 600` },
              { do: <>A bias for each of the 20 state numbers.</>, math: r`600 + 20 = 620` },
              { do: <>State to scores, with biases.</>, math: r`620 + 20\cdot 5 + 5 = 725` },
            ], so: <>725, for texts of any length.</> },
            { title: <>The window</>, steps: [
              { do: <>Five words of 10 numbers are 50 inputs.</>, math: r`50\cdot 20 + 20 = 1020` },
              { do: <>The same scores at the end.</>, math: r`1020 + 105 = 1125` },
            ], so: <>1,125, for exactly five words.</> },
          ]}
          answer={<>725 and 1,125.</>}
          check={<>For 10 words, the window needs 2,125 and the recurrent network still 725. For two words, the window is smaller: 525. The table U, 400 weights, is the price for not having a limit.</>}
        />

        <Worked
          n={3} accent={BLUE} verify="-6, -2"
          title="Back through time"
          technique="forwards for the states, backwards for the slopes, then add"
          given={<>The cell <M>{r`h_t = w\,x_t + u\,h_{t-1}`}</M> has <M>{r`w = 1`}</M> and <M>{r`u = \tfrac12`}</M>. It starts at 0, reads 2, 1, 0, and should end at 3. The loss is <M>{r`L = \tfrac12(h_3 - 3)^2`}</M>. What are the slopes for u and for w?</>}
          read={<>No squashing here, so the slope of f is 1 everywhere.</>}
          plan={<>Write down all states first, because you&rsquo;ll need them on the way back. Then go backwards with a factor u for each step, and let every step add its share.</>}
          parts={[
            { title: <>Forwards</>, steps: [
              { do: <>Read the three numbers.</>, math: r`h_1 = 2,\quad h_2 = 1 + \tfrac12\cdot 2 = 2,\quad h_3 = 0 + \tfrac12\cdot 2 = 1` },
            ], so: <>It ends at 1 instead of 3.</> },
            { title: <>Backwards</>, steps: [
              { do: <>The slope at the last state is the error.</>, math: r`d_3 = 1 - 3 = -2` },
              { do: <>Each step back multiplies by u.</>, math: r`d_2 = -2\cdot\tfrac12 = -1, \qquad d_1 = -1\cdot\tfrac12 = -\tfrac12` },
            ], so: <>The first state hears a quarter of what the last one hears.</> },
            { title: <>Add up</>, steps: [
              { do: <>For u: each slope times the state before it.</>, math: r`-2\cdot 2 + (-1)\cdot 2 + (-\tfrac12)\cdot 0 = -6` },
              { do: <>For w: each slope times what came in.</>, math: r`-2\cdot 0 + (-1)\cdot 1 + (-\tfrac12)\cdot 2 = -2` },
            ], so: <>Both are negative, so both weights should grow.</> },
          ]}
          answer={<>&minus;6 for u and &minus;2 for w.</>}
          check={<>Without steps, <M>{r`h_3 = 2u^2w + uw`}</M>. Its slope for u at <M>{r`u = \tfrac12`}</M> is <M>{r`4u + 1 = 3`}</M>, times the error &minus;2 gives &minus;6. For w it&rsquo;s <M>{r`2u^2 + u = 1`}</M>, times &minus;2 gives &minus;2.</>}
          trap={<>Don&rsquo;t take only the last step. It would give &minus;4 for u and 0 for w. The weights were used three times, and all three uses count.</>}
        />

        <Worked
          n={4} accent={BLUE} verify="0.9, 44"
          title="How quickly the lesson fades"
          technique="one factor for each step, then a power"
          given={<>A tanh cell has the memory weight 2.5, and its state stays at 0.8 through a long sentence. By what factor is the gradient multiplied for each step back? After how many steps is less than 1% left?</>}
          read={<>The words in between bring nothing new, so every step has the same factor.</>}
          plan={<>Find the slope of tanh from the state, multiply by the weight, and look for the power that falls below 0.01.</>}
          steps={[
            { do: <>The slope of tanh, written with the state.</>, math: r`1 - 0.8^2 = 0.36` },
            { do: <>Times the memory weight.</>, math: r`2.5\cdot 0.36 = 0.9` },
            { do: <>Look for the exponent.</>, math: r`0.9^n < 0.01 \iff n > \frac{\ln 0.01}{\ln 0.9} = 43.7` },
            { do: <>The first whole step.</>, math: r`n = 44` },
          ]}
          answer={<>0.9 for each step, and less than 1% after 44 steps.</>}
          check={<>0.9 halves about every 6.6 steps, and a hundredth is 6.6 halvings. 6.6 times 6.6 is 44.</>}
          trap={<>A memory weight above 1 doesn&rsquo;t mean that the gradient grows. The slope of tanh is part of the factor, and it&rsquo;s small wherever the state is large.</>}
        />

        <h2>Practice</h2>
        <Practice accent={BLUE} problems={RNN_PROBLEMS} />

        <Backlinks items={[{ label: "Backpropagation by hand", href: "/learn/backpropagation/backprop-by-hand" }, { label: "The chain rule", href: "/learn/math-foundations/chain-rule" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/one-answer-or-many", label: "One answer, or one per word" }} next={{ href: "/learn/recurrent-networks/through-time", label: "Backpropagation through time" }} />
    </article>
  );
}
