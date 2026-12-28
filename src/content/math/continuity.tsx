import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/continuity-and-differentiability. Recomputed in scripts/alg_cases/smooth.py.
const r = String.raw;

export const CONTINUITY_PROBLEMS: Problem[] = [
  {
    id: "co-a1", band: 1,
    statement: <>Which value at 0 makes <M>{r`\dfrac{\sin 5x}{x}`}</M> continuous there? And which one for <M>{r`\dfrac{1 - \cos x}{x^2}`}</M>?</>,
    answer: r`5,\ \ \tfrac12`, verify: "5, 1/2",
    solution: (
      <Solve
        idea={<>A function is <strong>continuous</strong> at a point if its value there is what the neighbours lead you to expect: value = limit. These two have no value at 0, only <M>{r`\tfrac00`}</M>. So work out the limit, and that number fills the hole.</>}
        steps={[
          { do: <>For the first, bring <M>{r`5x`}</M> below the sine.</>, math: r`\frac{\sin 5x}{x} = 5 \cdot \frac{\sin 5x}{5x} \to 5 \cdot 1 = 5` },
          { do: <>For the second, multiply top and bottom by <M>{r`1 + \cos x`}</M>. The top becomes <M>{r`1 - \cos^2 x = \sin^2 x`}</M>.</>, math: r`\frac{\sin^2 x}{x^2(1 + \cos x)} = \left(\frac{\sin x}{x}\right)^2 \cdot \frac{1}{1 + \cos x} \to 1 \cdot \frac12 = \frac12` },
        ]}
        check={<>At <M>{r`x = 0.1`}</M> the first is <M>{r`\tfrac{0.4794}{0.1} = 4.79`}</M>, and at 0.01 it’s 4.998. The second is <M>{r`\tfrac{0.0049958}{0.01} = 0.4996`}</M>. Each has a single missing point, and one number mends it.</>}
      />
    ),
  },
  {
    id: "co-a2", band: 1,
    statement: <><M>{r`\dfrac{x + 1}{x^2 - x - 2}`}</M> has two breaks. One is a hole. Which value fills it, and at which <M>x</M> does the function run off to infinity?</>,
    answer: r`-\tfrac13,\ \ 2`, verify: "-1/3, 2",
    solution: (
      <Solve
        idea={<>A fraction breaks where its bottom is 0. If the top is 0 there as well, a factor cancels, and you have a hole that one number can fill. If the top isn’t 0, the fraction runs off to infinity, and nothing can mend that. So factor top and bottom.</>}
        steps={[
          { do: <>Factor the bottom. Product <M>{r`-2`}</M> and sum <M>{r`-1`}</M> (the number in front of <M>{r`x`}</M> is <M>{r`-1`}</M>):</>, math: r`x^2 - x - 2 = (x + 1)(x - 2)`, why: <>So the breaks are at <M>{r`-1`}</M> and at 2.</> },
          { do: <>At <M>{r`-1`}</M> the top is 0 too. Cancel <M>{r`x + 1`}</M>.</>, math: r`\frac{x + 1}{(x + 1)(x - 2)} = \frac{1}{x - 2}` },
          { do: <>Put <M>{r`-1`}</M> into what’s left.</>, math: r`\frac{1}{-1 - 2} = -\frac13` },
          { do: <>At <M>{r`x = 2`}</M> nothing cancels: the top is 3 and the bottom goes to 0. That’s where it runs off to infinity.</> },
        ]}
        check={<>Close to <M>{r`-1`}</M>, at <M>{r`x = -0.99`}</M>: <M>{r`\tfrac{0.01}{0.9801 + 0.99 - 2} = \tfrac{0.01}{-0.0299} = -0.334`}</M>. Close to 2, at 2.01: <M>{r`\tfrac{3.01}{0.0301} = 100`}</M>.</>}
      />
    ),
  },
  {
    id: "co-a3", band: 1, many: true,
    statement: <>Which of these are <em>not</em> differentiable at 0?</>,
    options: opts(<M>{r`|x|`}</M>, <M>{r`x^{1/3}`}</M>, <M>{r`x|x|`}</M>, <M>{r`|x|^3`}</M>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>The derivative at 0 is the limit of <M>{r`\tfrac{f(h) - f(0)}{h}`}</M>. All four functions are 0 at 0, so just look at <M>{r`\tfrac{f(h)}{h}`}</M>. It must go to one finite number, the same from both sides. Two ways to fail: a <strong>corner</strong> (two different numbers), or a <strong>vertical</strong> tangent (infinity).</>}
        choices={[
          <><M>{r`\tfrac{|h|}{h}`}</M> is 1 on the right and <M>{r`-1`}</M> on the left. A corner.</>,
          <><M>{r`\tfrac{h^{1/3}}{h} = h^{-2/3} = \tfrac{1}{h^{2/3}}`}</M>. That grows without limit as <M>{r`h \to 0`}</M>. A vertical tangent.</>,
          <><M>{r`\tfrac{h|h|}{h} = |h| \to 0`}</M> from both sides. So the slope is 0.</>,
          <>Look at the slope from 0 to <M>{r`h`}</M>: <M>{r`\tfrac{|h|^3}{h} = h|h|`}</M>, and that goes to 0 from both sides. So the slope is 0, and the function is differentiable there.</>,
        ]}
        right="A, B"
        check={<>Careful with the question: it asks for the ones that are <strong>not</strong> differentiable, so “right” here means that the slope fails. An absolute value makes a corner only if what’s inside passes through 0 with a slope. In D, <M>{r`|x|^3 = |x^3|`}</M>, and <M>{r`x^3`}</M> arrives flat.</>}
      />
    ),
  },
  {
    id: "co-a4", band: 1,
    statement: <>Which <M>c</M> does the mean value theorem promise for <M>{r`x^2 - 4x`}</M> on 1 to 5?</>,
    answer: r`3`, verify: "3",
    solution: (
      <Solve
        idea={<>The <strong>mean value theorem</strong>: if a smooth function gets from one height to another, then somewhere on the way its slope equals the average slope. (If you drive 100 km in 1 hour, your speedometer showed 100 at some moment.) So work out the average slope, and find the place where the derivative has that value.</>}
        steps={[
          { do: <>The heights at both ends.</>, math: r`f(1) = 1 - 4 = -3, \qquad f(5) = 25 - 20 = 5` },
          { do: <>The average slope is the difference of the heights divided by the length.</>, math: r`\frac{5 - (-3)}{5 - 1} = \frac84 = 2` },
          { do: <>The slope at <M>{r`c`}</M> is <M>{r`2c - 4`}</M>. Set it equal.</>, math: r`2c - 4 = 2 \quad\Rightarrow\quad c = 3` },
        ]}
        check={<>3 lies between 1 and 5, as promised. And it’s exactly the middle, <M>{r`\tfrac{1 + 5}{2} = 3`}</M>. For a parabola that’s always so.</>}
      />
    ),
  },
  {
    id: "co-a5", band: 1, many: true,
    statement: <><M>f</M> is continuous on 0 to 1, with <M>{r`f(0) = -1`}</M> and <M>{r`f(1) = 2`}</M>. Which must be true?</>,
    options: opts(<><M>f</M> has a zero between 0 and 1.</>, <><M>f</M> takes the value 1 somewhere.</>, <>The largest value of <M>f</M> is 2.</>, <><M>f</M> has a largest value.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Two theorems about continuous functions on an interval with its ends. <strong>Intermediate values</strong>: going from <M>{r`-1`}</M> to 2 without lifting the pen, you pass every height in between. <strong>Extreme values</strong>: there’s a highest and a lowest point. Neither says that the extremes are at the ends.</>}
        choices={[
          <>The function runs from <M>{r`-1`}</M> to 2 without a jump, and 0 lies between them. So by the intermediate value theorem it has to pass 0 somewhere.</>,
          <>The function runs from <M>{r`-1`}</M> to 2 without a jump. 1 lies between these two, so by the intermediate value theorem the function has to pass it somewhere.</>,
          <>The function may climb to 5 in the middle and come back to 2. Nothing forbids that.</>,
          <>A continuous function on an interval that includes its ends has a largest and a smallest value. That’s the theorem on extreme values.</>,
        ]}
        right="A, B, D"
        check={<>Try a real function for C: <M>{r`f(x) = -1 + 3x + 10x(1 - x)`}</M>. <M>{r`f(0) = -1`}</M> and <M>{r`f(1) = 2`}</M>, but <M>{r`f(0.5) = -1 + 1.5 + 2.5 = 3`}</M>. And see why continuity matters: a function that jumps from <M>{r`-1`}</M> straight to 2 is never 0.</>}
      />
    ),
  },
  {
    id: "co-b1", band: 2,
    statement: <><M>{r`f(x) = ax^2 + b`}</M> for <M>{r`x < 1`}</M>, and <M>{r`f(x) = \ln x + 3`}</M> for <M>{r`x \ge 1`}</M>. Which <M>a</M> and <M>b</M> make <M>f</M> differentiable
      at 1?</>,
    answer: r`\tfrac12,\ \ \tfrac52`, verify: "1/2, 5/2",
    solution: (
      <Solve
        idea={<>Two pieces join smoothly at the seam if two things agree there: the <strong>heights</strong> (so there’s no jump) and the <strong>slopes</strong> (so there’s no corner). That’s two equations for the two unknowns <M>{r`a`}</M> and <M>{r`b`}</M>.</>}
        steps={[
          { do: <>The slopes: <M>{r`2ax`}</M> on the left, <M>{r`\tfrac1x`}</M> on the right. At <M>{r`x = 1`}</M>:</>, math: r`2a = 1 \quad\Rightarrow\quad a = \frac12` },
          { do: <>The heights: <M>{r`a + b`}</M> on the left, <M>{r`\ln 1 + 3 = 3`}</M> on the right.</>, math: r`a + b = 3 \quad\Rightarrow\quad b = 3 - \frac12 = \frac52` },
        ]}
        check={<>At the seam both pieces have the height <M>{r`\tfrac12 + \tfrac52 = 3`}</M> and the slope 1. Just left of it, at 0.9: <M>{r`0.405 + 2.5 = 2.905`}</M>. Just right, at 1.1: <M>{r`0.0953 + 3 = 3.095`}</M>. The steps, 0.095 each, match.</>}
      />
    ),
  },
  {
    id: "co-b2", band: 2,
    statement: <>Find <M>{r`f'(0)`}</M> for <M>{r`f(x) = x(x+1)(x+2)(x+3)(x+4)(x+5)`}</M>.</>,
    answer: r`120`, verify: "120",
    solution: (
      <Solve
        idea={<>Don’t multiply six brackets. Use the definition of the slope at 0: <M>{r`\tfrac{f(h) - f(0)}{h}`}</M>. Because of the factor <M>{r`x`}</M> in front, <M>{r`f(0) = 0`}</M>, and the <M>{r`h`}</M> below cancels the one on top.</>}
        steps={[
          { do: <>Write down the slope from 0 to <M>{r`h`}</M>. <M>{r`f(0)`}</M> is 0, because the first factor is.</>, math: r`\frac{f(h) - f(0)}{h} = \frac{h(h + 1)(h + 2)(h + 3)(h + 4)(h + 5)}{h}` },
          { do: <>Cancel <M>{r`h`}</M>, and let <M>{r`h`}</M> go to 0.</>, math: r`(h + 1)(h + 2)(h + 3)(h + 4)(h + 5) \to 1 \cdot 2 \cdot 3 \cdot 4 \cdot 5` },
          { do: <>Multiply the numbers that are left: <M>{r`1 \cdot 2 \cdot 3 \cdot 4 \cdot 5`}</M>.</>, math: r`120` },
        ]}
        check={<>Look at it with the product rule: you get six terms, and in each a different bracket is differentiated. In five of them the factor <M>{r`x`}</M> is still there, and it’s 0 at 0. Only the term where <M>{r`x`}</M> itself was differentiated survives, and that’s <M>{r`1 \cdot 2 \cdot 3 \cdot 4 \cdot 5`}</M>.</>}
      />
    ),
  },
  {
    id: "co-b3", band: 2,
    statement: <>Find the derivative of <M>{r`x^x`}</M> at 2, to four decimal places. For <M>{r`f(x) = x^3 + x`}</M>, find <M>{r`(f^{-1})'(10)`}</M>.</>,
    answer: r`6.7726,\ \ \tfrac1{13}`, verify: "6.7726, 1/13",
    solution: (
      <Solve
        idea={<>In <M>{r`x^x`}</M> the <M>{r`x`}</M> stands below <strong>and</strong> above. So neither the rule for powers nor the one for exponentials fits. Write it with the base <M>{r`e`}</M>: <M>{r`x^x = e^{x \ln x}`}</M>. For the inverse function there’s a simple rule: its slope is one over the slope of the original, taken at the matching point.</>}
        steps={[
          { do: <>The outside <M>{r`e^{\ldots}`}</M> stays, times the slope of the exponent <M>{r`x \ln x`}</M>, which is <M>{r`\ln x + x \cdot \tfrac1x`}</M>.</>, math: r`(x^x)' = x^x(\ln x + 1)` },
          { do: <>Put in 2. <M>{r`2^2`}</M> is 4, and <M>{r`\ln 2 \approx 0.693147`}</M>.</>, math: r`4(0.693147 + 1) = 6.7726` },
          { do: <>For the inverse: which <M>{r`x`}</M> gives <M>{r`f(x) = 10`}</M>? Try 2.</>, math: r`2^3 + 2 = 10` },
          { do: <>That’s <M>{r`x = 2`}</M>. Take the slope of <M>{r`f`}</M> there.</>, math: r`f'(x) = 3x^2 + 1, \qquad f'(2) = 13` },
          { do: <>The inverse has the reciprocal slope.</>, math: r`(f^{-1})'(10) = \frac{1}{13}` },
        ]}
        check={<>Take a small step for the first: <M>{r`2.001^{2.001} \approx 4.00678`}</M>, which is 0.00678 more for a step of 0.001. For the second: at 2.01, <M>{r`f`}</M> is <M>{r`8.1206 + 2.01 = 10.1306`}</M>. So the inverse moves by 0.01 when its input moves by 0.1306, and <M>{r`\tfrac{0.01}{0.1306} \approx 0.077 = \tfrac{1}{13}`}</M>.</>}
      />
    ),
  },
  {
    id: "co-b4", band: 2,
    statement: <><M>{r`f(0) = 3`}</M> and <M>{r`|f'(x)| \le 2`}</M> everywhere. What are the smallest and the largest possible values of <M>{r`f(5)`}</M>?</>,
    answer: r`-7,\ \ 13`, verify: "-7, 13",
    solution: (
      <Solve
        idea={<>Read <M>{r`f'`}</M> as a speed. “The speed is never more than 2 in size” limits how far you can get in 5 units of time. The mean value theorem makes it exact: <M>{r`f(5) - f(0) = 5 \cdot f'(c)`}</M> for some <M>{r`c`}</M> in between.</>}
        steps={[
          { do: <><M>{r`f'(c)`}</M> lies between <M>{r`-2`}</M> and 2. Multiply by 5.</>, math: r`-10 \le f(5) - f(0) \le 10` },
          { do: <>Add the start, <M>{r`f(0) = 3`}</M>.</>, math: r`3 - 10 = -7 \le f(5) \le 3 + 10 = 13` },
        ]}
        check={<>Both limits are really reached. The line <M>{r`3 - 2x`}</M> has the slope <M>{r`-2`}</M> everywhere and gives <M>{r`3 - 10 = -7`}</M>. The line <M>{r`3 + 2x`}</M> gives 13.</>}
      />
    ),
  },
  {
    id: "co-b5", band: 2, many: true,
    statement: <>Which functions are differentiable at 0, although <M>{r`|x|`}</M> isn&rsquo;t?</>,
    options: opts(<M>{r`x + |x|`}</M>, <M>{r`x\,|x|`}</M>, <M>{r`|x|^2`}</M>, <M>{r`|x^3|`}</M>),
    verify: "B, C, D",
    solution: (
      <Solve
        idea={<><M>{r`|x|`}</M> has a corner at 0. But combined with something else, the corner may vanish. The rules (sum, product, chain) don’t help here, because they only speak about functions that have a slope. So go back to the definition: look at <M>{r`\tfrac{f(h) - f(0)}{h}`}</M> from both sides.</>}
        choices={[
          <>Right of 0 it’s <M>{r`2x`}</M> with the slope 2, left of 0 it’s 0 with the slope 0. The corner stays.</>,
          <>Look at the slope from 0 to <M>{r`h`}</M>: <M>{r`\tfrac{h|h|}{h} = |h|`}</M>, and that goes to 0 from both sides. So the slope at 0 exists, and it’s 0.</>,
          <>A square is never negative, so <M>{r`|x|^2 = x^2`}</M>. The absolute value has disappeared, and <M>{r`x^2`}</M> is smooth everywhere.</>,
          <><M>{r`\tfrac{|h^3|}{h}`}</M> is <M>{r`h^2`}</M> on the right and <M>{r`-h^2`}</M> on the left. Both go to 0.</>,
        ]}
        right="B, C, D"
        check={<>Picture B: right of 0 it’s <M>{r`x^2`}</M>, left of 0 it’s <M>{r`-x^2`}</M>. The two half parabolas both arrive flat, so they meet without a corner. In A, one half is flat and the other isn’t.</>}
      />
    ),
  },
  {
    id: "co-b6", band: 2,
    statement: <>For <M>{r`f(x) = \ln(1 + e^x)`}</M>, find <M>{r`f'(0)`}</M> and <M>{r`f''(0)`}</M>.</>,
    answer: r`\tfrac12,\ \ \tfrac14`, verify: "1/2, 1/4",
    solution: (
      <Solve
        idea={<>The chain rule: the slope of <M>{r`\ln(\text{inside})`}</M> is <M>{r`\tfrac{\text{slope of the inside}}{\text{inside}}`}</M>. For the second derivative you have a fraction, so use the quotient rule: “slope of the top times the bottom, minus the top times the slope of the bottom, over the bottom squared”.</>}
        steps={[
          { do: <>The inside is <M>{r`1 + e^x`}</M>, and its slope is <M>{r`e^x`}</M>.</>, math: r`f'(x) = \frac{e^x}{1 + e^x}` },
          { do: <>Put in 0. <M>{r`e^0`}</M> is 1.</>, math: r`f'(0) = \frac{1}{1 + 1} = \frac12` },
          { do: <>Differentiate the fraction. Part of the top cancels: <M>{r`e^x(1 + e^x) - e^x \cdot e^x = e^x`}</M>.</>, math: r`f''(x) = \frac{e^x(1 + e^x) - e^x \cdot e^x}{(1 + e^x)^2} = \frac{e^x}{(1 + e^x)^2}` },
          { do: <>Put in 0 again.</>, math: r`f''(0) = \frac{1}{2^2} = \frac14` },
        ]}
        check={<><M>{r`f'`}</M> is the sigmoid <M>{r`s`}</M>, and you may know that its slope is <M>{r`s(1 - s)`}</M>. At 0 that’s <M>{r`\tfrac12 \cdot \tfrac12 = \tfrac14`}</M>. The function <M>{r`\ln(1 + e^x)`}</M> is called softplus, a smooth version of ReLU.</>}
      />
    ),
  },
  {
    id: "co-b7", band: 2, many: true,
    statement: <><M>{r`|f(x)| \le x^2`}</M> for every <M>x</M>. Which must be true?</>,
    options: opts(<M>{r`f(0) = 0`}</M>, <><M>f</M> is continuous at 0.</>, <><M>{r`f'(0) = 0`}</M></>, <><M>{r`f''(0)`}</M> exists.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>You don’t have a formula, only a limit: the graph lies between the parabolas <M>{r`-x^2`}</M> and <M>{r`x^2`}</M>. Near 0 these two squeeze it very tightly. See how far that takes you: value, continuity, slope. The second derivative needs more, because it’s about the slopes at the neighbours, and you know nothing about those.</>}
        choices={[
          <>Put <M>{r`x = 0`}</M> into the limit: <M>{r`|f(0)| \le 0`}</M>. An absolute value is never below 0, so <M>{r`f(0) = 0`}</M>.</>,
          <><M>{r`f`}</M> lies between <M>{r`-x^2`}</M> and <M>{r`x^2`}</M>, and both go to 0. So <M>{r`f(x) \to 0 = f(0)`}</M>.</>,
          <><M>{r`\left|\tfrac{f(h) - 0}{h}\right| \le \tfrac{h^2}{|h|} = |h| \to 0`}</M>. So the slope is 0.</>,
          <>Let <M>{r`f`}</M> be <M>{r`x^2`}</M> at all fractions and 0 at all other numbers. It fits the condition, but everywhere except at 0 it jumps. So there’s no slope at the neighbours, and no second derivative.</>,
        ]}
        right="A, B, C"
        check={<>Draw the two parabolas. Any scribble between them has to pass through the origin, and it has to pass flat. That’s A, B and C. How wild the scribble is further out, the picture doesn’t say. That’s D.</>}
      />
    ),
  },
  {
    id: "co-b8", band: 2,
    statement: <>In how many points between 0 and 2 (ends not included) does <M>{r`\lfloor x^2 \rfloor`}</M> jump? In how many points between 0 and 3 (ends not included) is{" "}
      <M>{r`\lfloor x \rfloor + |x - \tfrac12|`}</M> not differentiable?</>,
    answer: r`3,\ \ 3`, verify: "3, 3",
    solution: (
      <Solve
        idea={<><M>{r`\lfloor u \rfloor`}</M> is the largest whole number that isn’t above <M>{r`u`}</M>. It jumps exactly when <M>{r`u`}</M> passes a whole number. So for <M>{r`\lfloor x^2 \rfloor`}</M>, find where <M>{r`x^2`}</M> is whole. For the second function, collect all trouble spots: jumps of the floor, and corners of the absolute value.</>}
        steps={[
          { do: <>Between 0 and 2, <M>{r`x^2`}</M> runs from 0 to 4. The whole numbers strictly in between are 1, 2 and 3.</>, math: r`x = 1, \quad \sqrt 2, \quad \sqrt 3`, why: <>That’s 3 jumps. <M>{r`x^2 = 4`}</M> happens only at 2, and that end isn’t included.</> },
          { do: <>In the second function, <M>{r`\lfloor x \rfloor`}</M> jumps at the whole numbers between 0 and 3.</>, math: r`x = 1, \quad 2` },
          { do: <><M>{r`|x - \tfrac12|`}</M> has a corner where its inside is 0.</>, math: r`x = \frac12` },
          { do: <>Add the jumps and the corner:</>, math: r`2 + 1 = 3` },
        ]}
        check={<>Could a jump and a corner cancel each other? Only if they were at the same place, and they aren’t. At 1 the function goes from nearly <M>{r`0 + \tfrac12`}</M> to <M>{r`1 + \tfrac12`}</M>, a clear jump.</>}
      />
    ),
  },
  {
    id: "co-c1", band: 3,
    statement: <>For all <M>x</M> and <M>y</M>, <M>{r`f(x + y) = f(x) + f(y) + 2xy`}</M>, and <M>{r`f'(0) = 3`}</M>. Find <M>{r`f(2)`}</M>.</>,
    hints: [<span key="1">You have no formula. Write the derivative at <M>x</M> from its definition.</span>, <span key="2">Put <M>{r`y = h`}</M>. What is <M>{r`f(0)`}</M>?</span>],
    answer: r`10`, verify: "10",
    technique: "put a small step into the equation and read off the derivative",
    solution: (
      <Solve
        idea={<>You get a rule instead of a formula. First put in simple numbers to learn a value. Then use the rule inside the definition of the slope: with <M>{r`y = h`}</M> it tells you <M>{r`f(x + h) - f(x)`}</M>. That gives the slope everywhere, and from the slope the function.</>}
        steps={[
          { do: <>Put in <M>{r`x = y = 0`}</M>. That gives an equation for <M>{r`f(0)`}</M>.</>, math: r`f(0) = f(0) + f(0) + 0 \quad\Rightarrow\quad f(0) = 0` },
          { do: <>Put in <M>{r`y = h`}</M>, and take <M>{r`f(x)`}</M> to the other side.</>, math: r`f(x + h) - f(x) = f(h) + 2xh` },
          { do: <>Divide by <M>{r`h`}</M> and let it go to 0. Since <M>{r`f(0) = 0`}</M>, <M>{r`\tfrac{f(h)}{h}`}</M> goes to <M>{r`f'(0) = 3`}</M>.</>, math: r`f'(x) = \frac{f(h)}{h} + 2x \to 3 + 2x` },
          { do: <>Which function has the slope <M>{r`3 + 2x`}</M> and is 0 at 0?</>, math: r`f(x) = 3x + x^2` },
          { do: <>So <M>{r`f(x) = 3x + x^2`}</M>. Put in 2.</>, math: r`f(2) = 6 + 4 = 10` },
        ]}
        check={<>Test the rule with <M>{r`x = 1`}</M> and <M>{r`y = 1`}</M>: <M>{r`f(2) = f(1) + f(1) + 2 = 4 + 4 + 2 = 10`}</M>. It holds.</>}
      />
    ),
  },
  {
    id: "co-c2", band: 3,
    statement: <>How many real solutions does <M>{r`x^5 + 5x = 6`}</M> have? At most how many can <M>{r`x^4 + ax + b = 0`}</M> have, whatever <M>a</M> and <M>b</M> are?</>,
    hints: [<span key="1">Between two zeros of a function there&rsquo;s a zero of its slope.</span>, <span key="2">How many zeros does <M>{r`4x^3 + a`}</M> have?</span>],
    answer: r`1,\ \ 2`, verify: "1, 2",
    technique: "count zeros of the derivative (Rolle)",
    solution: (
      <Solve
        idea={<>Between two zeros of a smooth function there must be a place with slope 0, because it has to turn round. So the number of zeros is at most <strong>one more</strong> than the number of places with slope 0. You don’t have to solve the equation at all.</>}
        steps={[
          { do: <>Take <M>{r`f(x) = x^5 + 5x - 6`}</M>. Its slope:</>, math: r`f'(x) = 5x^4 + 5` },
          { do: <>That’s at least 5, never 0. So <M>{r`f`}</M> only rises, and there’s at most one zero.</> },
          { do: <>Find it by trying small numbers.</>, math: r`f(1) = 1 + 5 - 6 = 0`, why: <>So exactly 1 solution.</> },
          { do: <>For <M>{r`g(x) = x^4 + ax + b`}</M> the slope is <M>{r`4x^3 + a`}</M>. It’s 0 where</>, math: r`x^3 = -\frac a4` },
          { do: <>A cube takes every value exactly once. So there’s exactly one such place, whatever <M>{r`a`}</M> is, and at most two zeros.</>, math: r`1 + 1 = 2` },
        ]}
        check={<>Two is really possible: <M>{r`x^4 - 1`}</M> has the zeros 1 and <M>{r`-1`}</M>. And it can be fewer: <M>{r`x^4 + 1`}</M> has none. That’s why the question says “at most”.</>}
      />
    ),
  },
  {
    id: "co-c3", band: 3,
    statement: <>What is the largest <M>n</M> for which <M>{r`f(x) = x^3|x|`}</M> has an <M>n</M>-th derivative at 0?</>,
    hints: [<span key="1">Write <M>f</M> without the bars, once for each side.</span>, <span key="2">Each derivative keeps the form of a number times a power times <M>{r`|x|`}</M>. When is only <M>{r`|x|`}</M> left?</span>],
    answer: r`3`, verify: "3",
    technique: "differentiate until the corner comes to the surface",
    solution: (
      <Solve
        idea={<>Write the function without the absolute value: it’s <M>{r`x^4`}</M> on the right and <M>{r`-x^4`}</M> on the left. Differentiate each side, and see how long the two sides fit together at 0. The trouble starts when a bare <M>{r`|x|`}</M> is left, because that has a corner.</>}
        steps={[
          { do: <>First derivative: <M>{r`4x^3`}</M> on the right, <M>{r`-4x^3`}</M> on the left. In one formula:</>, math: r`4x^2|x|` },
          { do: <>Second: <M>{r`12x^2`}</M> and <M>{r`-12x^2`}</M>.</>, math: r`12x|x|` },
          { do: <>The third derivative is <M>{r`24x`}</M> on the right and <M>{r`-24x`}</M> on the left. Together that’s</>, math: r`24|x|` },
          { do: <>That one exists at 0, with the value 0. But it has a corner there, so it can’t be differentiated again.</>, math: r`n = 3` },
        ]}
        check={<>The fourth would be 24 on the right and <M>{r`-24`}</M> on the left. The two don’t agree. A smaller example of the same kind: <M>{r`x|x|`}</M> has the slope <M>{r`2|x|`}</M>, so it has a first derivative at 0 and no second.</>}
      />
    ),
  },
  {
    id: "co-c4", band: 3,
    statement: <>How many real solutions does <M>{r`\sin x = \dfrac{x}{10}`}</M> have?</>,
    hints: [<span key="1">Outside a certain interval there can&rsquo;t be any. Which one?</span>, <span key="2">Count crossings for <M>{r`x > 0`}</M> hill by hill. Then use symmetry.</span>],
    answer: r`7`, verify: "7",
    technique: "bound the region, count crossings, use oddness",
    solution: (
      <Solve
        idea={<>You can’t solve this with a formula, but you can count crossings in a picture. The sine swings between <M>{r`-1`}</M> and 1. The line <M>{r`\tfrac{x}{10}`}</M> rises slowly and leaves that strip at <M>{r`x = 10`}</M>. So only the part up to 10 matters. And both functions are <strong>odd</strong>, so the left side is a mirror image of the right.</>}
        steps={[
          { do: <><M>{r`x = 0`}</M> is a solution, since both sides are 0. Now look at <M>{r`x > 0`}</M>.</>, math: r`1 \text{ solution at } 0` },
          { do: <>First hill of the sine, from 0 to <M>{r`\pi \approx 3.14`}</M>. The sine starts steeper (slope 1 against 0.1) and comes back to 0, so the line crosses it once on the way down.</>, math: r`1 \text{ solution}` },
          { do: <>From <M>{r`\pi`}</M> to <M>{r`2\pi \approx 6.28`}</M> the sine is negative and the line positive. Nothing.</> },
          { do: <>Second hill, from 6.28 to 9.42. Its top, 1, is at <M>{r`x \approx 7.85`}</M>, and the line is at 0.785 there. So the hill rises above the line and comes back down.</>, math: r`2 \text{ solutions}` },
          { do: <>The third hill starts at <M>{r`4\pi \approx 12.57`}</M>, where the line is above 1 already. Nothing more.</> },
          { do: <>Mirror the three positive ones, and add 0.</>, math: r`3 + 3 + 1 = 7` },
        ]}
        check={<>The count had to be odd: the positive and negative solutions come in pairs, and 0 is alone. If you flatten the line, say <M>{r`\tfrac{x}{100}`}</M>, more hills reach above it, and there are many more solutions.</>}
      />
    ),
  },
];
