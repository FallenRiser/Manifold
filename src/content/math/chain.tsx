import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/chain-rule. Recomputed in scripts/alg_cases/chain.py.
const r = String.raw;

export const CHAIN_PROBLEMS: Problem[] = [
  {
    id: "ch-a1", band: 1,
    statement: <>What is the slope of <M>{r`(3x - 2)^4`}</M> at 1?</>,
    answer: r`12`, verify: "12",
    solution: (
      <Solve
        idea={<>Here one function sits inside another: first you work out <M>{r`3x - 2`}</M>, then you take the fourth power. The <strong>chain rule</strong> says: slope of the outside (leave the inside as it is), times the slope of the inside.</>}
        steps={[
          { do: <>The outside is “something to the power 4”. Its slope is 4 times that something to the power 3.</>, math: r`4(3x - 2)^3` },
          { do: <>The inside is <M>{r`3x - 2`}</M>. Its slope is 3.</>, math: r`3` },
          { do: <>Multiply them, and put in <M>{r`x = 1`}</M>. The inside is <M>{r`3 - 2 = 1`}</M> there.</>, math: r`4 \cdot 1^3 \cdot 3 = 12` },
        ]}
        check={<>Take a small step to <M>{r`x = 1.01`}</M>. The inside becomes 1.03, three times the step. Its fourth power is <M>{r`1.03^4 = 1.1255`}</M>, so about 0.12 more for a step of 0.01. That’s 12 for each unit.</>}
      />
    ),
  },
  {
    id: "ch-a2", band: 1,
    statement: <>Find three slopes: <M>{r`e^{5x}`}</M> at 0, <M>{r`\ln(2x + 1)`}</M> at 1, and <M>{r`\sqrt{x^2 + 9}`}</M> at 4.</>,
    answer: r`5,\ \ \tfrac23,\ \ \tfrac45`, verify: "5, 2/3, 4/5",
    solution: (
      <Solve
        idea={<>Three times the same pattern: slope of the outside, times slope of the inside. For <M>{r`e^{\ldots}`}</M> the outside stays as it is. For <M>{r`\ln(\ldots)`}</M> you get “inside slope over inside”. For <M>{r`\sqrt{\ldots}`}</M> you get “inside slope over twice the root”.</>}
        steps={[
          { do: <><M>{r`e^{5x}`}</M>: the inside is <M>{r`5x`}</M> with the slope 5.</>, math: r`5e^{5x}, \qquad \text{at } 0: \quad 5e^0 = 5` },
          { do: <><M>{r`\ln(2x + 1)`}</M>: the inside has the slope 2.</>, math: r`\frac{2}{2x + 1}, \qquad \text{at } 1: \quad \frac23` },
          { do: <><M>{r`\sqrt{x^2 + 9}`}</M>: the inside has the slope <M>{r`2x`}</M>. The 2s cancel.</>, math: r`\frac{2x}{2\sqrt{x^2 + 9}} = \frac{x}{\sqrt{x^2 + 9}}, \qquad \text{at } 4: \quad \frac{4}{\sqrt{25}} = \frac45` },
        ]}
        check={<>Think about the last one: for large <M>{r`x`}</M> the root is almost <M>{r`x`}</M>, so its slope must stay below 1 and come close to it. <M>{r`\tfrac45`}</M> fits. And the first: <M>{r`e^{0.05} = 1.0513`}</M>, so about 0.05 more for a step of 0.01.</>}
      />
    ),
  },
  {
    id: "ch-a3", band: 1,
    statement: <>What is the slope of <M>{r`\sin 3x`}</M> at 0? And of <M>{r`\cos^2x`}</M> at <M>{r`\tfrac\pi4`}</M>?</>,
    answer: r`3,\ \ -1`, verify: "3, -1",
    solution: (
      <Solve
        idea={<>Find out what’s inside and what’s outside. In <M>{r`\sin 3x`}</M> the inside is <M>{r`3x`}</M>. In <M>{r`\cos^2 x`}</M> the square is done <strong>last</strong>, because it means <M>{r`(\cos x)^2`}</M>. So there the cosine is the inside and the square is the outside.</>}
        steps={[
          { do: <><M>{r`\sin 3x`}</M>: the outside gives <M>{r`\cos(3x)`}</M>, the inside gives 3.</>, math: r`3\cos 3x, \qquad \text{at } 0: \quad 3 \cdot 1 = 3` },
          { do: <><M>{r`(\cos x)^2`}</M>: the outside gives <M>{r`2\cos x`}</M>, the inside gives <M>{r`-\sin x`}</M>.</>, math: r`-2\cos x \sin x` },
          { do: <>At <M>{r`\tfrac\pi4`}</M> (45°) both are <M>{r`\tfrac{1}{\sqrt 2}`}</M>.</>, math: r`-2 \cdot \frac{1}{\sqrt 2} \cdot \frac{1}{\sqrt 2} = -2 \cdot \frac12 = -1` },
        ]}
        check={<>Use another form: <M>{r`\cos^2 x = \tfrac12 + \tfrac12\cos 2x`}</M>. Its slope is <M>{r`\tfrac12 \cdot (-\sin 2x) \cdot 2 = -\sin 2x`}</M>. At <M>{r`\tfrac\pi4`}</M> that’s <M>{r`-\sin\tfrac\pi2 = -1`}</M>.</>}
      />
    ),
  },
  {
    id: "ch-a4", band: 1, many: true,
    statement: <>Which of these are right?</>,
    options: opts(<M>{r`\left(e^{x^2}\right)' = 2x\,e^{x^2}`}</M>, <M>{r`(\ln 5x)' = \tfrac1x`}</M>, <M>{r`(\sin 2x)' = \cos 2x`}</M>, <M>{r`\left((1 - x)^3\right)' = 3(1 - x)^2`}</M>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>The usual mistake with the chain rule is to forget the slope of the inside. So for each one, name the inside, find its slope, and look whether that factor is there. A quick test with the sign often helps too.</>}
        choices={[
          <>The inside is <M>{r`x^2`}</M> with the slope <M>{r`2x`}</M>, and the outside stays <M>{r`e^{x^2}`}</M>. All there.</>,
          <>The inside is <M>{r`5x`}</M> with the slope 5: <M>{r`\tfrac{5}{5x} = \tfrac1x`}</M>. The 5s cancel. You also see it from <M>{r`\ln 5x = \ln 5 + \ln x`}</M>, since <M>{r`\ln 5`}</M> is just a number.</>,
          <>By the chain rule, the slope of the inside has to come along as a factor. The inside is <M>{r`2x`}</M>, with the slope 2. So it should be <M>{r`2\cos 2x`}</M>.</>,
          <>The inside <M>{r`1 - x`}</M> has the slope <M>{r`-1`}</M>, and it’s missing. It should be <M>{r`-3(1 - x)^2`}</M>.</>,
        ]}
        right="A, B"
        check={<>For D: <M>{r`(1 - x)^3`}</M> falls when <M>{r`x`}</M> grows, so its slope can’t be positive. For C: at 0, <M>{r`\sin 2x`}</M> climbs twice as fast as <M>{r`\sin x`}</M>: <M>{r`\sin 0.02 = 0.02`}</M> for a step of 0.01. So the slope there is 2, not <M>{r`\cos 0 = 1`}</M>.</>}
      />
    ),
  },
  {
    id: "ch-a5", band: 1,
    statement: <>You know <M>{r`g(1) = 2`}</M>, <M>{r`g'(1) = 4`}</M>, <M>{r`f'(1) = 7`}</M> and <M>{r`f'(2) = 3`}</M>. What is the slope of <M>{r`f(g(x))`}</M> at 1?</>,
    answer: r`12`, verify: "12",
    solution: (
      <Solve
        idea={<>The chain rule at one place: <M>{r`f'(g(1)) \cdot g'(1)`}</M>. The important part is <strong>where</strong> the outer slope is taken. The outer function doesn’t get to see <M>{r`x = 1`}</M>. It sees <M>{r`g(1)`}</M>. So its slope is needed there.</>}
        steps={[
          { do: <>What does the outer function get?</>, math: r`g(1) = 2` },
          { do: <>So take the slope of <M>{r`f`}</M> at 2, not at 1.</>, math: r`f'(2) = 3` },
          { do: <>Multiply it by the inside slope.</>, math: r`3 \cdot g'(1) = 3 \cdot 4 = 12`, why: <>The number <M>{r`f'(1) = 7`}</M> is there to mislead you.</> },
        ]}
        check={<>Follow a small step. <M>{r`x`}</M> goes from 1 to 1.01. Then <M>{r`g`}</M> goes from 2 to about 2.04, four times the step. And <M>{r`f`}</M>, with slope 3 near 2, changes by about <M>{r`3 \cdot 0.04 = 0.12`}</M>. That’s 12 for each unit.</>}
      />
    ),
  },
  {
    id: "ch-b1", band: 2,
    statement: <>Where is <M>{r`x\sqrt{8 - x^2}`}</M> largest, and what is its largest value?</>,
    answer: r`2,\ \ 4`, verify: "2, 4",
    solution: (
      <Solve
        idea={<>At the highest point the slope is 0. The function is a product, <M>{r`x`}</M> times a root, and the root has an inside. So you need the product rule, with the chain rule in its second part. Then put everything over one fraction line, because a fraction is 0 only if its top is.</>}
        steps={[
          { do: <>The slope of the root: the inside <M>{r`8 - x^2`}</M> has the slope <M>{r`-2x`}</M>.</>, math: r`\left(\sqrt{8 - x^2}\right)' = \frac{-2x}{2\sqrt{8 - x^2}} = \frac{-x}{\sqrt{8 - x^2}}` },
          { do: <>It’s a product: slope of <M>{r`x`}</M> times the root, plus <M>{r`x`}</M> times the slope of the root.</>, math: r`1 \cdot \sqrt{8 - x^2} + x \cdot \frac{-x}{\sqrt{8 - x^2}}` },
          { do: <>Put it over one fraction line. The first term becomes <M>{r`\tfrac{8 - x^2}{\sqrt{8 - x^2}}`}</M>.</>, math: r`\frac{8 - x^2 - x^2}{\sqrt{8 - x^2}} = \frac{8 - 2x^2}{\sqrt{8 - x^2}}` },
          { do: <>A fraction is 0 if its top is 0. The top is <M>{r`8 - 2x^2`}</M>.</>, math: r`x^2 = 4 \quad\Rightarrow\quad x = 2 \text{ or } x = -2` },
          { do: <>At <M>{r`-2`}</M> the function is negative, so the highest point is at 2.</>, math: r`2 \cdot \sqrt{8 - 4} = 4` },
        ]}
        check={<>Without calculus: the square of the function is <M>{r`x^2 \cdot (8 - x^2)`}</M>. These are two numbers with the sum 8, and their product is largest when they’re equal, 4 and 4. So <M>{r`x^2 = 4`}</M>, and the square is 16.</>}
      />
    ),
  },
  {
    id: "ch-b2", band: 2,
    statement: <>Air flows into a round balloon, 100 cubic centimetres every second. How fast does its radius grow at the moment when it&rsquo;s 5 cm? Give four decimal places, in cm per second. (<M>{r`V = \tfrac43\pi R^3`}</M>)</>,
    answer: r`0.3183`, verify: "0.3183",
    solution: (
      <Solve
        idea={<>Three things hang together: time, radius, volume. The volume depends on the radius, and the radius on time. So by the chain rule the speeds multiply: <M>{r`\tfrac{dV}{dt} = \tfrac{dV}{dR} \cdot \tfrac{dR}{dt}`}</M>. You know the first, you can work out the second, and you want the third.</>}
        steps={[
          { do: <>The slope of the volume in <M>{r`R`}</M>.</>, math: r`\left(\frac43\pi R^3\right)' = 4\pi R^2` },
          { do: <>Put in the radius <M>{r`R = 5`}</M>:</>, math: r`4\pi \cdot 25 = 100\pi` },
          { do: <>Put what you know into the chain rule.</>, math: r`100 = 100\pi \cdot \frac{dR}{dt}` },
          { do: <>Divide by <M>{r`100\pi`}</M>.</>, math: r`\frac{dR}{dt} = \frac1\pi \approx 0.3183` },
        ]}
        check={<><M>{r`4\pi R^2`}</M> is the surface of the ball, about 314 square centimetres. In one second, 100 cubic centimetres of new air are spread over it in a thin layer. So the layer is about <M>{r`\tfrac{100}{314} \approx 0.318`}</M> cm thick. That’s how much the radius grows.</>}
      />
    ),
  },
  {
    id: "ch-b3", band: 2,
    statement: <>What is the slope of <M>{r`\ln\dfrac{1 + x}{1 - x}`}</M> at <M>{r`\tfrac12`}</M>?</>,
    answer: r`\tfrac83`, verify: "8/3",
    solution: (
      <Solve
        idea={<>You could use the chain rule with the quotient rule inside it. But look first whether the function can be made simpler. The logarithm turns a quotient into a difference, and then you only have two easy pieces.</>}
        steps={[
          { do: <>The logarithm of a fraction is the difference of two logarithms. That’s much easier to differentiate.</>, math: r`\ln\frac{1 + x}{1 - x} = \ln(1 + x) - \ln(1 - x)` },
          { do: <>Differentiate the first piece. The inside slope is 1.</>, math: r`\frac{1}{1 + x}` },
          { do: <>The second piece has the inside slope <M>{r`-1`}</M>, and there’s a minus in front. Together that’s a plus.</>, math: r`-\frac{-1}{1 - x} = \frac{1}{1 - x}` },
          { do: <>Put in <M>{r`\tfrac12`}</M>.</>, math: r`\frac{1}{1.5} + \frac{1}{0.5} = \frac23 + 2 = \frac83` },
        ]}
        check={<>Put both fractions together: <M>{r`\tfrac{(1 - x) + (1 + x)}{(1 + x)(1 - x)} = \tfrac{2}{1 - x^2}`}</M>. At <M>{r`\tfrac12`}</M> that’s <M>{r`2 : \tfrac34 = \tfrac83`}</M>.</>}
      />
    ),
  },
  {
    id: "ch-b4", band: 2,
    statement: <>Find the slope of <M>{r`(1 + x)^x`}</M> at 1, to four decimal places.</>,
    answer: r`2.3863`, verify: "2.3863",
    solution: (
      <Solve
        idea={<>The <M>{r`x`}</M> stands in the base <strong>and</strong> in the exponent, so neither the power rule nor the exponential rule fits. Take the logarithm: it brings the exponent down, and you get an ordinary product. The slope of <M>{r`\ln y`}</M> is <M>{r`\tfrac{y'}{y}`}</M>, so at the end multiply by <M>{r`y`}</M>.</>}
        steps={[
          { do: <>Take the logarithm of <M>{r`y = (1 + x)^x`}</M>.</>, math: r`\ln y = x\ln(1 + x)` },
          { do: <>Differentiate both sides. On the right use the product rule.</>, math: r`\frac{y'}{y} = \ln(1 + x) + \frac{x}{1 + x}` },
          { do: <>Put in 1. <M>{r`\ln(1 + 1)`}</M> is <M>{r`\ln 2`}</M>.</>, math: r`\frac{y'}{y} = \ln 2 + \frac12 \approx 1.19315` },
          { do: <>At 1, <M>{r`y = 2^1 = 2`}</M>. Multiply by it.</>, math: r`y' = 2 \cdot 1.19315 \approx 2.3863` },
        ]}
        check={<>Take a small step: <M>{r`2.01^{1.01} \approx 2.0241`}</M>. That’s 0.0241 more than 2 for a step of 0.01, so a slope of about 2.4.</>}
      />
    ),
  },
  {
    id: "ch-b5", band: 2,
    statement: <><M>{r`f(x) = x^5 + 2x + 1`}</M> only rises, so it has an inverse. Find the slope of <M>{r`f^{-1}`}</M> at 4, and at 1.</>,
    answer: r`\tfrac17,\ \ \tfrac12`, verify: "1/7, 1/2",
    solution: (
      <Solve
        idea={<>You can’t write the inverse as a formula, but you don’t need to. If <M>{r`f`}</M> takes <M>{r`x`}</M> to <M>{r`y`}</M> with slope <M>{r`m`}</M>, the inverse takes <M>{r`y`}</M> back to <M>{r`x`}</M> with slope <M>{r`\tfrac1m`}</M>. (The graph is mirrored, so “up per right” becomes “right per up”.) The catch: take the slope of <M>{r`f`}</M> at the <M>{r`x`}</M> that belongs to the given <M>{r`y`}</M>.</>}
        steps={[
          { do: <>Which <M>{r`x`}</M> gives <M>{r`f(x) = 4`}</M>? Try 1.</>, math: r`1 + 2 + 1 = 4` },
          { do: <>So <M>{r`f(1) = 4`}</M>. Take the slope of <M>{r`f`}</M> at 1.</>, math: r`f'(x) = 5x^4 + 2, \qquad f'(1) = 7` },
          { do: <>The inverse has the reciprocal slope.</>, math: r`(f^{-1})'(4) = \frac17` },
          { do: <>Which <M>{r`x`}</M> gives <M>{r`f(x) = 1`}</M>? That’s 0.</>, math: r`f'(0) = 2 \quad\Rightarrow\quad (f^{-1})'(1) = \frac12` },
        ]}
        check={<>Take a step: <M>{r`f(1.01) = 1.0510 + 2.02 + 1 = 4.0710`}</M>. So when the input of the inverse goes from 4 to 4.071, its output goes from 1 to 1.01: <M>{r`\tfrac{0.01}{0.071} \approx 0.141`}</M>, close to <M>{r`\tfrac17 \approx 0.143`}</M>. The trap is <M>{r`\tfrac{1}{f'(4)}`}</M>, which uses the slope at the wrong place.</>}
      />
    ),
  },
  {
    id: "ch-b6", band: 2, many: true,
    statement: <>Let <M>{r`\sigma(x) = \dfrac{1}{1 + e^{-x}}`}</M>, the sigmoid. Which are true?</>,
    options: opts(<>Its slope is never above <M>{r`\tfrac14`}</M>.</>, <>Its slopes at <M>x</M> and at <M>{r`-x`}</M> are equal.</>, <>The slope of <M>{r`\sigma(2x)`}</M> at 0 is <M>{r`\tfrac12`}</M>.</>, <>The slope of <M>{r`\ln\sigma(x)`}</M> is <M>{r`\sigma(x)`}</M>.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>The one fact to know about the sigmoid: its slope is <M>{r`\sigma'(x) = \sigma(x)(1 - \sigma(x))`}</M>. The values run from 0 to 1, and <M>{r`\sigma(-x) = 1 - \sigma(x)`}</M>. With that, all four statements are short.</>}
        choices={[
          <><M>{r`\sigma`}</M> and <M>{r`1 - \sigma`}</M> are two numbers with the sum 1. Their product is largest when both are <M>{r`\tfrac12`}</M>, and then it’s <M>{r`\tfrac14`}</M>.</>,
          <>Going from <M>{r`x`}</M> to <M>{r`-x`}</M> swaps <M>{r`\sigma`}</M> and <M>{r`1 - \sigma`}</M>. Their product stays the same.</>,
          <>The chain rule brings the inside slope 2: <M>{r`2 \cdot \sigma'(0) = 2 \cdot \tfrac14 = \tfrac12`}</M>.</>,
          <><M>{r`\ln`}</M> of something has the slope “inside slope over inside”: <M>{r`\tfrac{\sigma(1 - \sigma)}{\sigma} = 1 - \sigma(x)`}</M>. So it’s one minus the sigmoid, not the sigmoid.</>,
        ]}
        right="A, B, C"
        check={<>For D look far to the right: <M>{r`\sigma`}</M> is nearly 1 there, so <M>{r`\ln\sigma`}</M> is flat near 0, and its slope must go to 0. <M>{r`1 - \sigma`}</M> does that, and <M>{r`\sigma`}</M> would go to 1. For A: this limit of <M>{r`\tfrac14`}</M> is why gradients fade when many sigmoid layers are stacked.</>}
      />
    ),
  },
  {
    id: "ch-b7", band: 2,
    statement: <>A model predicts <M>{r`wx + b`}</M>, and its loss on one example is <M>{r`L = (wx + b - y)^2`}</M>. The example has <M>{r`x = 2`}</M> and <M>{r`y = 1`}</M>, and right now <M>{r`w = 1`}</M> and <M>{r`b = 1`}</M>. What is the slope of <M>L</M> in <M>w</M>, and what is it in <M>b</M>?</>,
    answer: r`8,\ \ 4`, verify: "8, 4",
    solution: (
      <Solve
        idea={<>This is one training step of the simplest model. The inside is the <strong>miss</strong>, <M>{r`wx + b - y`}</M>, and the outside is the square. By the chain rule, both slopes start with “twice the miss”. Then comes the slope of the inside, and that depends on which number you wiggle: it’s <M>{r`x`}</M> for <M>{r`w`}</M>, and 1 for <M>{r`b`}</M>.</>}
        steps={[
          { do: <>First work out the miss with the numbers of today.</>, math: r`wx + b - y = 1 \cdot 2 + 1 - 1 = 2` },
          { do: <>The outside slope is twice the miss.</>, math: r`2 \cdot 2 = 4` },
          { do: <>For <M>{r`w`}</M>, multiply by <M>{r`x = 2`}</M>.</>, math: r`4 \cdot 2 = 8` },
          { do: <>For <M>{r`b`}</M>, the inside slope is 1.</>, math: r`4 \cdot 1 = 4` },
        ]}
        check={<>Raise <M>{r`w`}</M> a little, to 1.01. The miss becomes 2.02, and the loss <M>{r`2.02^2 = 4.0804`}</M> instead of 4: 0.08 more for 0.01, so 8. The signs make sense too: the prediction 3 is too high, both slopes are positive, so both numbers should go down.</>}
      />
    ),
  },
  {
    id: "ch-b8", band: 2,
    statement: <>Let <M>{r`f(x) = e^{-x^2}`}</M>. Differentiate twice, and find <M>{r`f''(0)`}</M> and <M>{r`f''(1)`}</M>. Give four decimal places for the second.</>,
    answer: r`-2,\ \ 0.7358`, verify: "-2, 0.7358",
    solution: (
      <Solve
        idea={<>Differentiate once with the chain rule: the inside is <M>{r`-x^2`}</M> with the slope <M>{r`-2x`}</M>. The result is a <strong>product</strong>, <M>{r`-2x`}</M> times <M>{r`e^{-x^2}`}</M>. So the second time you need the product rule, and inside it the chain rule again.</>}
        steps={[
          { do: <>The first derivative: the outside stays, times the slope of <M>{r`-x^2`}</M>.</>, math: r`f'(x) = -2x\,e^{-x^2}` },
          { do: <>Second derivative: slope of <M>{r`-2x`}</M> times the rest, plus <M>{r`-2x`}</M> times the slope of the rest.</>, math: r`f''(x) = -2e^{-x^2} + (-2x)(-2x)e^{-x^2} = (4x^2 - 2)\,e^{-x^2}` },
          { do: <>At 0:</>, math: r`(0 - 2) \cdot e^0 = -2` },
          { do: <>At 1:</>, math: r`(4 - 2) \cdot e^{-1} = 2 \cdot 0.36788 \approx 0.7358` },
        ]}
        check={<><M>{r`e^{-x^2}`}</M> is a bell. At its top the curve bends down, so the second derivative is negative. Further out it bends up again, so it’s positive. The signs agree. The change happens where <M>{r`4x^2 = 2`}</M>, at <M>{r`x \approx 0.71`}</M>, between the two places.</>}
      />
    ),
  },
  {
    id: "ch-c1", band: 3,
    statement: <>Let <M>{r`f(x) = x^2 - x`}</M>. You apply <M>f</M> five times in a row: <M>{r`g(x) = f(f(f(f(f(x)))))`}</M>. What is <M>{r`g'(2)`}</M>?</>,
    hints: [
      <span key="h1">Don&rsquo;t write <M>g</M> out. It has degree 32. What does <M>f</M> do to the number 2?</span>,
      <span key="h2"><M>{r`f(2) = 2`}</M>. So at which place is each of the five slopes taken?</span>,
    ],
    answer: r`243`, verify: "243",
    solution: (
      <Solve
        idea={<>Written out, <M>{r`g`}</M> has the degree 32. But the chain rule only needs slopes at five places: <M>{r`g'(2)`}</M> is the product of the slopes of <M>{r`f`}</M> at all the points that you pass on the way. So follow the 2 through the machine first.</>}
        steps={[
          { do: <>Where does 2 go?</>, math: r`f(2) = 4 - 2 = 2`, why: <>It stays. So every one of the five functions gets a 2.</> },
          { do: <>2 goes to 2 every time. So you always need the slope of <M>{r`f`}</M> at 2.</>, math: r`f'(x) = 2x - 1, \qquad f'(2) = 3` },
          { do: <>By the chain rule, multiply the slopes of the five steps.</>, math: r`3 \cdot 3 \cdot 3 \cdot 3 \cdot 3 = 3^5 = 243` },
        ]}
        check={<>Start a tiny bit off, at 2.001. After one round the distance to 2 is about 0.003, then 0.009, 0.027, 0.081 and 0.243. So a step of 0.001 has become about 0.243. This is also how gradients explode in deep networks.</>}
      />
    ),
    technique: "at a point that stays put, repeated steps just multiply one slope",
  },
  {
    id: "ch-c2", band: 3,
    statement: <>Find <M>{r`f'(0)`}</M> for <M>{r`f(x) = (x + 1)(x + 2)^2(x + 3)^3`}</M>.</>,
    hints: [
      <span key="h1">The product rule with six factors gives a long sum. What turns products into sums?</span>,
      <span key="h2">Take the log. The slope of <M>{r`\ln f`}</M> is <M>{r`\tfrac{f'}{f}`}</M>.</span>,
    ],
    answer: r`324`, verify: "324",
    solution: (
      <Solve
        idea={<>With the product rule you’d get three long terms. The logarithm makes it short: it turns the product into a sum and the powers into factors. The slope of <M>{r`\ln f`}</M> is <M>{r`\tfrac{f'}{f}`}</M>. So work that out at 0, and multiply by <M>{r`f(0)`}</M> at the end.</>}
        steps={[
          { do: <>Six factors would be long. The logarithm turns the product into a sum.</>, math: r`\ln f(x) = \ln(x + 1) + 2\ln(x + 2) + 3\ln(x + 3)` },
          { do: <>Differentiate both sides.</>, math: r`\frac{f'(x)}{f(x)} = \frac{1}{x + 1} + \frac{2}{x + 2} + \frac{3}{x + 3}` },
          { do: <>Put in 0.</>, math: r`1 + \frac22 + \frac33 = 3` },
          { do: <>Now the value of <M>{r`f`}</M> at 0.</>, math: r`f(0) = 1 \cdot 2^2 \cdot 3^3 = 1 \cdot 4 \cdot 27 = 108` },
          { do: <>The fraction was 3. So multiply by the value of <M>{r`f`}</M>.</>, math: r`f'(0) = 3 \cdot 108 = 324` },
        ]}
        check={<><M>{r`\tfrac{f'}{f} = 3`}</M> is a relative growth: a step of 0.01 brings about 3%. 3% of 108 is 3.24. And directly: <M>{r`1.01 \cdot 2.01^2 \cdot 3.01^3 = 1.01 \cdot 4.0401 \cdot 27.2709 = 111.28`}</M>, which is about 3.28 more.</>}
      />
    ),
    technique: "logs turn a product into a sum, and f′ = f · (ln f)′",
  },
  {
    id: "ch-c3", band: 3,
    statement: <><M>f</M> is even and <M>g</M> is odd, and both have a slope everywhere. You know that <M>{r`f'(3) = 5`}</M> and <M>{r`g'(3) = 5`}</M>. Find <M>{r`f'(-3)`}</M>, <M>{r`g'(-3)`}</M> and <M>{r`f'(0)`}</M>.</>,
    hints: [
      <span key="h1">You have no formula, but you have an equation that holds for every <M>x</M>.</span>,
      <span key="h2">Differentiate both sides of <M>{r`f(-x) = f(x)`}</M>. The left side has an inside.</span>,
    ],
    answer: r`-5,\ \ 5,\ \ 0`, verify: "-5, 5, 0",
    solution: (
      <Solve
        idea={<><strong>Even</strong> means <M>{r`f(-x) = f(x)`}</M>, mirrored at the vertical axis. <strong>Odd</strong> means <M>{r`g(-x) = -g(x)`}</M>, turned by half a turn round the origin. Differentiate these two equations with the chain rule. The inside <M>{r`-x`}</M> has the slope <M>{r`-1`}</M>, and that decides everything.</>}
        steps={[
          { do: <>Differentiate <M>{r`f(-x) = f(x)`}</M>.</>, math: r`-f'(-x) = f'(x)` },
          { do: <>Put in <M>{r`x = 3`}</M>. The minus comes from the inside.</>, math: r`f'(-3) = -f'(3) = -5` },
          { do: <>Differentiate <M>{r`g(-x) = -g(x)`}</M>.</>, math: r`-g'(-x) = -g'(x) \quad\Rightarrow\quad g'(-3) = g'(3) = 5` },
          { do: <>Put <M>{r`x = 0`}</M> into the first equation.</>, math: r`-f'(0) = f'(0) \quad\Rightarrow\quad f'(0) = 0` },
        ]}
        check={<>Take <M>{r`x^2`}</M>, which is even: its slope <M>{r`2x`}</M> is 6 at 3 and <M>{r`-6`}</M> at <M>{r`-3`}</M>. And <M>{r`x^3`}</M>, which is odd: its slope <M>{r`3x^2`}</M> is 27 at both places. In a picture: a mirrored hill that rises on the right falls on the left.</>}
      />
    ),
    technique: "an equation that holds everywhere may be differentiated on both sides",
  },
  {
    id: "ch-c4", band: 3,
    statement: <>For <M>{r`x > 0`}</M>, the slope of <M>{r`f(x^2)`}</M> is <M>{r`10x^4`}</M>. What is <M>{r`f'(4)`}</M>?</>,
    hints: [
      <span key="h1">Don&rsquo;t look for <M>f</M> first. Write the slope of <M>{r`f(x^2)`}</M> with the chain rule.</span>,
      <span key="h2"><M>{r`f'(x^2) \cdot 2x = 10x^4`}</M>. Which <M>x</M> puts a 4 into <M>{r`f'`}</M>?</span>,
    ],
    answer: r`40`, verify: "40",
    solution: (
      <Solve
        idea={<>You’re told the slope of the <strong>whole</strong> <M>{r`f(x^2)`}</M>, not the slope of <M>{r`f`}</M>. By the chain rule the whole is <M>{r`f'(x^2) \cdot 2x`}</M>. So divide by <M>{r`2x`}</M> to get <M>{r`f'(x^2)`}</M> alone. Then choose <M>{r`x`}</M> so that the inside becomes 4.</>}
        steps={[
          { do: <>By the chain rule, the slope of <M>{r`f(x^2)`}</M> is the outside slope times <M>{r`2x`}</M>.</>, math: r`f'(x^2) \cdot 2x = 10x^4` },
          { do: <>Divide by <M>{r`2x`}</M>, so that <M>{r`f'`}</M> stands alone.</>, math: r`f'(x^2) = 5x^3` },
          { do: <>We want <M>{r`f'(4)`}</M>, so the inside <M>{r`x^2`}</M> has to be 4.</>, math: r`x = 2` },
          { do: <><M>{r`x^2 = 4`}</M> means <M>{r`x = 2`}</M>. Put it in.</>, math: r`f'(4) = 5 \cdot 2^3 = 40` },
        ]}
        check={<>Find such a function: <M>{r`f(t) = 2t^{5/2}`}</M> gives <M>{r`f(x^2) = 2x^5`}</M> with the slope <M>{r`10x^4`}</M>, as wanted. And <M>{r`f'(t) = 5t^{3/2}`}</M>, so <M>{r`f'(4) = 5 \cdot 8 = 40`}</M>. The trap is to put 4 in for <M>{r`x`}</M>: that would answer a different question.</>}
      />
    ),
    technique: "divide the inside slope out, then choose the x that hits the place you want",
  },
];
