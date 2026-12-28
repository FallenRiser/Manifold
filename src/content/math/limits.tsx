import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for math-foundations/limits. Recomputed by sympy and by coming close in scripts/alg_cases/limit.py.
const r = String.raw;

export const LIMIT_PROBLEMS: Problem[] = [
  {
    id: "li-a1", band: 1,
    statement: <>Find <M>{r`\displaystyle\lim_{x \to 2}\frac{x^3 - 8}{x - 2}`}</M> and <M>{r`\displaystyle\lim_{x \to 1}\frac{x^2 + 3}{x + 1}`}</M>.</>,
    answer: r`12,\ \ 2`, verify: "12, 2",
    solution: (
      <Solve
        idea={<>A <strong>limit</strong> asks where a value is heading as <M>{r`x`}</M> comes close to a number. First put the number in. If you get an ordinary number, that’s the limit. If you get <M>{r`\tfrac00`}</M>, the top and the bottom both contain a factor that becomes 0. Find it, cancel it, and put the number in again.</>}
        steps={[
          { do: <>Put <M>{r`x = 2`}</M> into the first.</>, math: r`\frac{8 - 8}{2 - 2} = \frac00`, why: <>So <M>{r`x - 2`}</M> must be a factor of the top.</> },
          { do: <>Split the top. A difference of cubes is <M>{r`a^3 - b^3 = (a - b)(a^2 + ab + b^2)`}</M>.</>, math: r`\frac{(x - 2)(x^2 + 2x + 4)}{x - 2} = x^2 + 2x + 4`, why: <>You may cancel, because <M>{r`x`}</M> comes close to 2 but never is 2.</> },
          { do: <>The factor <M>{r`x - 2`}</M> has cancelled. Now nothing stops you from putting in 2.</>, math: r`4 + 4 + 4 = 12` },
          { do: <>In the second one, putting in 1 works straight away.</>, math: r`\frac{1 + 3}{1 + 1} = \frac42 = 2` },
        ]}
        check={<>Come close with a calculator: at <M>{r`x = 2.01`}</M> the first is <M>{r`\tfrac{8.120601 - 8}{0.01} = 12.06`}</M>. And it’s the definition of the slope of <M>{r`x^3`}</M> at 2, which is <M>{r`3 \cdot 2^2 = 12`}</M>.</>}
      />
    ),
  },
  {
    id: "li-a2", band: 1,
    statement: <>What are the limits of <M>{r`\dfrac{|x - 2|}{x - 2}`}</M> at 2, from the left and from the right?</>,
    answer: r`-1,\ \ 1`, verify: "-1, 1",
    solution: (
      <Solve
        idea={<><M>{r`|x - 2|`}</M> is the size of <M>{r`x - 2`}</M> without the sign. So the fraction is a number divided by its own size, and that’s always 1 or <M>{r`-1`}</M>. Which of the two depends only on the sign of <M>{r`x - 2`}</M>, so look at each side separately.</>}
        steps={[
          { do: <>Left of 2, for example at 1.9: <M>{r`x - 2 = -0.1`}</M>, and its size is 0.1.</>, math: r`\frac{0.1}{-0.1} = -1`, why: <>The same for every <M>{r`x`}</M> below 2. So the limit from the left is <M>{r`-1`}</M>.</> },
          { do: <>Right of 2, for example at 2.1: <M>{r`x - 2 = 0.1`}</M>.</>, math: r`\frac{0.1}{0.1} = 1`, why: <>So the limit from the right is 1.</> },
        ]}
        check={<>The graph is a step: flat at <M>{r`-1`}</M>, then a jump, then flat at 1. The two sides don’t agree, so “the” limit at 2 doesn’t exist. At 2 itself you’d have <M>{r`\tfrac00`}</M>, so there’s no value either.</>}
      />
    ),
  },
  {
    id: "li-a3", band: 1,
    statement: <>Find <M>{r`\displaystyle\lim_{x \to \infty}\frac{5x^3 - 2x}{1 - 2x^3}`}</M> and <M>{r`\displaystyle\lim_{x \to \infty}\frac{x + 1}{x^2}`}</M>.</>,
    answer: r`-\tfrac52,\ \ 0`, verify: "-5/2, 0",
    solution: (
      <Solve
        idea={<>When <M>{r`x`}</M> gets huge, only the highest power in each line matters, because <M>{r`1000^3`}</M> is a thousand times larger than <M>{r`1000^2`}</M>. To make that exact, divide the top and the bottom by the highest power that appears. Every term with an <M>{r`x`}</M> left below it then goes to 0.</>}
        steps={[
          { do: <>In the first the highest power is <M>{r`x^3`}</M>. Divide top and bottom by it.</>, math: r`\frac{5x^3 - 2x}{1 - 2x^3} = \frac{5 - \frac{2}{x^2}}{\frac{1}{x^3} - 2}` },
          { do: <>Let <M>{r`x`}</M> grow. The two small fractions go to 0.</>, math: r`\frac{5 - 0}{0 - 2} = -\frac52` },
          { do: <>In the second the highest power is <M>{r`x^2`}</M>.</>, math: r`\frac{x + 1}{x^2} = \frac{\frac1x + \frac{1}{x^2}}{1} \to \frac{0 + 0}{1} = 0` },
        ]}
        check={<>Put in <M>{r`x = 100`}</M>. The first gives <M>{r`\tfrac{4999800}{-1999999} \approx -2.4999`}</M>, and the second <M>{r`\tfrac{101}{10000} = 0.0101`}</M>. Watch out for the trap: in <M>{r`1 - 2x^3`}</M> the 1 stands first, but it’s the <M>{r`-2x^3`}</M> that counts.</>}
      />
    ),
  },
  {
    id: "li-a4", band: 1, many: true,
    statement: <>Which of these go to 1 as <M>{r`x \to 0`}</M>?</>,
    options: opts(<M>{r`\dfrac{\sin x}{x}`}</M>, <M>{r`\dfrac{e^x - 1}{x}`}</M>, <M>{r`\dfrac{\tan x}{x}`}</M>, <M>{r`\dfrac{1 - \cos x}{x}`}</M>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>Near 0 each of these functions is almost a straight line: <M>{r`\sin x \approx x`}</M>, <M>{r`e^x \approx 1 + x`}</M>, <M>{r`\tan x \approx x`}</M>. So the fraction is nearly <M>{r`\tfrac xx = 1`}</M>. The cosine is different: it starts flat, <M>{r`\cos x \approx 1 - \tfrac{x^2}{2}`}</M>.</>}
        choices={[
          <>One of the limits to know by heart: <M>{r`\tfrac{\sin x}{x} \to 1`}</M>. (With <M>{r`x`}</M> in radians.)</>,
          <>Near 0, <M>{r`e^x`}</M> is about <M>{r`1 + x`}</M>. So the top is about <M>{r`x`}</M>, the same as the bottom, and the fraction goes to 1.</>,
          <><M>{r`\tan x = \tfrac{\sin x}{\cos x}`}</M>. So it’s <M>{r`\tfrac{\sin x}{x} \cdot \tfrac{1}{\cos x} \to 1 \cdot \tfrac11 = 1`}</M>.</>,
          <>The top is about <M>{r`\tfrac{x^2}{2}`}</M>. Divided by <M>{r`x`}</M> that’s <M>{r`\tfrac x2`}</M>, and it goes to 0.</>,
        ]}
        right="A, B, C"
        check={<>Put in <M>{r`x = 0.1`}</M>: <M>{r`\tfrac{0.09983}{0.1} = 0.9983`}</M>, <M>{r`\tfrac{0.10517}{0.1} = 1.0517`}</M>, <M>{r`\tfrac{0.10033}{0.1} = 1.0033`}</M> and <M>{r`\tfrac{0.004996}{0.1} = 0.04996`}</M>. Three are close to 1, and one is close to 0.</>}
      />
    ),
  },
  {
    id: "li-a5", band: 1,
    statement: <>Find <M>{r`\displaystyle\lim_{x \to 0}\frac{\sin 4x}{7x}`}</M> and <M>{r`\displaystyle\lim_{x \to 0}\frac{\ln(1 + 3x)}{x}`}</M>.</>,
    answer: r`\tfrac47,\ \ 3`, verify: "4/7, 3",
    solution: (
      <Solve
        idea={<>You know <M>{r`\tfrac{\sin u}{u} \to 1`}</M> and <M>{r`\tfrac{\ln(1 + u)}{u} \to 1`}</M> when <M>{r`u \to 0`}</M>. The important word is <strong>the same</strong> <M>{r`u`}</M>: what stands inside must also stand below. If it doesn’t, multiply top and bottom so that it does.</>}
        steps={[
          { do: <>Inside the sine stands <M>{r`4x`}</M>, below stands <M>{r`7x`}</M>. Bring a <M>{r`4x`}</M> below.</>, math: r`\frac{\sin 4x}{7x} = \frac{\sin 4x}{4x} \cdot \frac{4x}{7x} = \frac{\sin 4x}{4x} \cdot \frac47` },
          { do: <>The first factor goes to 1.</>, math: r`1 \cdot \frac47 = \frac47` },
          { do: <>In the second, <M>{r`3x`}</M> stands inside. Bring a <M>{r`3x`}</M> below.</>, math: r`\frac{\ln(1 + 3x)}{x} = \frac{\ln(1 + 3x)}{3x} \cdot 3 \to 1 \cdot 3 = 3` },
        ]}
        check={<>Use the rough versions near 0: <M>{r`\sin 4x \approx 4x`}</M> gives <M>{r`\tfrac{4x}{7x} = \tfrac47`}</M>, and <M>{r`\ln(1 + 3x) \approx 3x`}</M> gives <M>{r`\tfrac{3x}{x} = 3`}</M>.</>}
      />
    ),
  },
  {
    id: "li-b1", band: 2,
    statement: <>Find <M>{r`\displaystyle\lim_{x \to 0}\frac{\sqrt{1 + x} - \sqrt{1 - x}}{x}`}</M> and <M>{r`\displaystyle\lim_{x \to 2}\frac{x - \sqrt{3x - 2}}{x^2 - 4}`}</M>.</>,
    answer: r`1,\ \ \tfrac1{16}`, verify: "1, 1/16",
    solution: (
      <Solve
        idea={<>Both give <M>{r`\tfrac00`}</M>, and the roots hide the factor that has to cancel. The tool is <M>{r`(p - q)(p + q) = p^2 - q^2`}</M>: multiply top and bottom by the same expression with a plus, and the roots on top disappear.</>}
        steps={[
          { do: <>The first: multiply top and bottom by <M>{r`\sqrt{1 + x} + \sqrt{1 - x}`}</M>.</>, math: r`\frac{(1 + x) - (1 - x)}{x\left(\sqrt{1 + x} + \sqrt{1 - x}\right)} = \frac{2x}{x\left(\sqrt{1 + x} + \sqrt{1 - x}\right)}` },
          { do: <>Cancel the <M>{r`x`}</M> on top and below. Then you can put in 0.</>, math: r`\frac{2}{\sqrt 1 + \sqrt 1} = 1` },
          { do: <>The second: multiply top and bottom by <M>{r`x + \sqrt{3x - 2}`}</M>. The top becomes <M>{r`x^2 - (3x - 2)`}</M>.</>, math: r`x^2 - 3x + 2 = (x - 1)(x - 2)` },
          { do: <>The bottom has <M>{r`x^2 - 4 = (x - 2)(x + 2)`}</M>. Cancel <M>{r`x - 2`}</M>.</>, math: r`\frac{x - 1}{(x + 2)\left(x + \sqrt{3x - 2}\right)}` },
          { do: <>Put in 2. The root is <M>{r`\sqrt 4 = 2`}</M>.</>, math: r`\frac{1}{4 \cdot (2 + 2)} = \frac{1}{16}` },
        ]}
        check={<>For the second use slopes. The top <M>{r`x - \sqrt{3x - 2}`}</M> has the slope <M>{r`1 - \tfrac{3}{2 \cdot 2} = \tfrac14`}</M> at 2, and the bottom has the slope <M>{r`2 \cdot 2 = 4`}</M>. <M>{r`\tfrac14 : 4 = \tfrac{1}{16}`}</M>. The same.</>}
      />
    ),
  },
  {
    id: "li-b2", band: 2,
    statement: <>Find <M>{r`\displaystyle\lim_{x \to 0}\frac{e^{2x} - 1 - 2x}{x^2}`}</M>.</>,
    answer: r`2`, verify: "2",
    solution: (
      <Solve
        idea={<>Put in 0, and you get <M>{r`\tfrac{1 - 1 - 0}{0} = \tfrac00`}</M>. <strong>L’Hôpital’s rule</strong> helps: if a fraction becomes <M>{r`\tfrac00`}</M>, differentiate the top and the bottom <strong>separately</strong>, and try again. If it’s still <M>{r`\tfrac00`}</M>, do it once more.</>}
        steps={[
          { do: <>Differentiate top and bottom.</>, math: r`\frac{e^{2x} - 1 - 2x}{x^2} \;\to\; \frac{2e^{2x} - 2}{2x}` },
          { do: <>Put in 0: <M>{r`\tfrac{2 - 2}{0} = \tfrac00`}</M> again. So once more.</>, math: r`\frac{4e^{2x}}{2}` },
          { do: <>After the second time the bottom is just 2, so 0 can be put in.</>, math: r`\frac{4 \cdot 1}{2} = 2` },
        ]}
        check={<>Use the series of the exponential: <M>{r`e^{2x} = 1 + 2x + \tfrac{(2x)^2}{2} + \cdots`}</M>. Take away <M>{r`1 + 2x`}</M>, and <M>{r`2x^2`}</M> is left. Divided by <M>{r`x^2`}</M> that’s 2. The trap is to replace <M>{r`e^{2x}`}</M> by <M>{r`1 + 2x`}</M> only: then the top would be 0, and you’ve thrown away the very term that decides.</>}
      />
    ),
  },
  {
    id: "li-b3", band: 2,
    statement: <>Find <M>{r`\displaystyle\lim_{x \to 0^+} x\ln x`}</M> and <M>{r`\displaystyle\lim_{x \to 0^+} x^x`}</M>.</>,
    answer: r`0,\ \ 1`, verify: "0, 1",
    solution: (
      <Solve
        idea={<>As <M>{r`x`}</M> goes to 0 from the right, <M>{r`\ln x`}</M> runs to <M>{r`-\infty`}</M> while <M>{r`x`}</M> goes to 0. So <M>{r`x \ln x`}</M> is a tug of war, “<M>{r`0 \cdot \infty`}</M>”. Turn it into a fraction, so that L’Hôpital’s rule applies. For <M>{r`x^x`}</M>, take the logarithm first: it brings the exponent down.</>}
        steps={[
          { do: <>Write the product as a fraction.</>, math: r`x \ln x = \frac{\ln x}{1/x}` },
          { do: <>Top and bottom both run off to infinity (in size), so differentiate them separately.</>, math: r`\frac{1/x}{-1/x^2} = -\frac1x \cdot x^2 = \, -x` },
          { do: <><M>{r`-x`}</M> goes to 0 when <M>{r`x`}</M> does. So</>, math: r`\lim_{x \to 0^+} x \ln x = 0` },
          { do: <>For the second, write <M>{r`x`}</M> as <M>{r`e^{\ln x}`}</M>.</>, math: r`x^x = e^{x \ln x} \to e^0 = 1` },
        ]}
        check={<>Put in <M>{r`x = 0.01`}</M>: <M>{r`0.01 \cdot (-4.605) = -0.046`}</M>, close to 0. And <M>{r`0.01^{0.01} = e^{-0.046} = 0.955`}</M>, on its way to 1.</>}
      />
    ),
  },
  {
    id: "li-b4", band: 2,
    statement: <>Find <M>{r`\displaystyle\lim_{n \to \infty}\left(1 - \frac1n\right)^n`}</M> to four decimal places, and{" "}
      <M>{r`\displaystyle\lim_{x \to \infty}\left(1 + \frac2x\right)^{3x}`}</M> to two.</>,
    answer: r`0.3679,\ \ 403.43`, verify: "0.3679, 403.43",
    solution: (
      <Solve
        idea={<>Both look like <M>{r`\left(1 + \text{something small}\right)^{\text{something large}}`}</M>. The base wants to pull the value to 1, and the exponent pushes it away. The result is <M>{r`e`}</M> to a power, and there’s a quick way to find it: <strong>multiply the small part by the exponent</strong> and see where that goes.</>}
        steps={[
          { do: <>In the first the small part is <M>{r`-\tfrac1n`}</M> and the exponent <M>{r`n`}</M>.</>, math: r`n \cdot \left(-\frac1n\right) = -1` },
          { do: <>The small part times <M>{r`n`}</M> is <M>{r`-1`}</M>. So the limit is</>, math: r`e^{-1} \approx 0.3679` },
          { do: <>In the second the small part is <M>{r`\tfrac2x`}</M> and the exponent <M>{r`3x`}</M>.</>, math: r`3x \cdot \frac2x = 6` },
          { do: <>So</>, math: r`e^6 \approx 403.43`, why: <>Why does it work? <M>{r`\ln(1 + u) \approx u`}</M> for small <M>{r`u`}</M>. So the logarithm of the whole thing is about “exponent times small part”.</> },
        ]}
        check={<>For <M>{r`n = 100`}</M> the first is <M>{r`0.99^{100} = 0.366`}</M>, already close. It’s a number you’ll meet again: when you draw <M>{r`n`}</M> rows from <M>{r`n`}</M> rows with putting back, a given row is missed with this chance, about 37%.</>}
      />
    ),
  },
  {
    id: "li-b5", band: 2, many: true,
    statement: <>Which of these have a limit as <M>{r`x \to 0`}</M>?</>,
    options: opts(<M>{r`x\sin\dfrac1x`}</M>, <M>{r`\sin\dfrac1x`}</M>, <M>{r`\dfrac{|x|}{x}`}</M>, <M>{r`\dfrac{x^2}{|x|}`}</M>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>A limit exists if the values settle on <strong>one</strong> number as you come closer to 0. Two things can go wrong: the values keep swinging, or the two sides go to different numbers. Whether the function has a value <strong>at</strong> 0 doesn’t matter. A useful tool is the squeeze: if a function lies between two others that both go to 0, it has to go to 0 too.</>}
        choices={[
          <>The sine is always between <M>{r`-1`}</M> and 1. So <M>{r`x \sin\tfrac1x`}</M> lies between <M>{r`-|x|`}</M> and <M>{r`|x|`}</M>, and both go to 0. Squeezed.</>,
          <>As <M>{r`x \to 0`}</M>, <M>{r`\tfrac1x`}</M> grows without end, and the sine keeps swinging between <M>{r`-1`}</M> and 1, faster and faster. It never settles.</>,
          <>It’s 1 on the right and <M>{r`-1`}</M> on the left. Two different sides.</>,
          <>Write the top as <M>{r`x^2 = |x| \cdot |x|`}</M> and cancel one of the two. That leaves <M>{r`|x|`}</M>, and it goes to 0 from both sides.</>,
        ]}
        right="A, D"
        check={<>For B, find two kinds of points close to 0 with different values: at <M>{r`x = \tfrac{1}{2\pi n}`}</M> the sine is 0, and at <M>{r`x = \tfrac{1}{2\pi n + \pi/2}`}</M> it’s 1. Both kinds come as close to 0 as you like. For A, the same points give 0 and a tiny number.</>}
      />
    ),
  },
  {
    id: "li-b6", band: 2,
    statement: <>For which <M>a</M> does <M>{r`\dfrac{x^2 + ax - 10}{x - 2}`}</M> have a finite limit at 2, and what is that limit?</>,
    answer: r`3,\ \ 7`, verify: "3, 7",
    solution: (
      <Solve
        idea={<>At <M>{r`x = 2`}</M> the bottom is 0. If the top were some other number there, the fraction would run off to infinity. So the only chance for a finite limit is that the <strong>top is 0 as well</strong>. That gives an equation for <M>{r`a`}</M>.</>}
        steps={[
          { do: <>Put <M>{r`x = 2`}</M> into the top and set it to 0.</>, math: r`4 + 2a - 10 = 0 \quad\Rightarrow\quad 2a = 6 \quad\Rightarrow\quad a = 3` },
          { do: <>With <M>{r`a = 3`}</M>, factor the top. Product <M>{r`-10`}</M> and sum 3: that’s 5 and <M>{r`-2`}</M>.</>, math: r`x^2 + 3x - 10 = (x - 2)(x + 5)` },
          { do: <>Cancel <M>{r`x - 2`}</M> and put in 2.</>, math: r`x + 5 \to 2 + 5 = 7` },
        ]}
        check={<>At <M>{r`x = 2.1`}</M> it’s <M>{r`\tfrac{4.41 + 6.3 - 10}{0.1} = 7.1`}</M>. And with another value, say <M>{r`a = 4`}</M>, the top is 2 at <M>{r`x = 2`}</M>, and at 2.1 the fraction is already <M>{r`\tfrac{2.81}{0.1} = 28.1`}</M>.</>}
      />
    ),
  },
  {
    id: "li-b7", band: 2, many: true,
    statement: <>Where may you use L&rsquo;Hôpital&rsquo;s rule directly?</>,
    options: opts(<><M>{r`\dfrac{\sin x}{x}`}</M> at 0</>, <><M>{r`\dfrac{x^2 + 1}{x + 1}`}</M> at 0</>, <><M>{r`\dfrac{\ln x}{x}`}</M> at infinity</>, <><M>{r`\dfrac{e^x}{x^2}`}</M> at 0</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>L’Hôpital’s rule has an entrance check: put the number in, and you must get <M>{r`\tfrac00`}</M> or <M>{r`\tfrac\infty\infty`}</M>. If you get anything else, the rule isn’t just unnecessary. It gives a <strong>wrong</strong> answer.</>}
        choices={[
          <><M>{r`\tfrac{\sin 0}{0} = \tfrac00`}</M>. Allowed. The rule gives <M>{r`\tfrac{\cos x}{1} \to 1`}</M>.</>,
          <>Put in 0: <M>{r`\tfrac{0 + 1}{0 + 1} = 1`}</M>. That’s the limit, and there’s nothing to do. The rule would say <M>{r`\tfrac{2x}{1} \to 0`}</M>, which is wrong.</>,
          <>Both <M>{r`\ln x`}</M> and <M>{r`x`}</M> go to infinity. Allowed. The rule gives <M>{r`\tfrac{1/x}{1} \to 0`}</M>.</>,
          <><M>{r`\tfrac{e^0}{0} = \tfrac10`}</M>. That runs off to infinity. The rule would give <M>{r`\tfrac{e^x}{2x}`}</M>, which goes to <M>{r`+\infty`}</M> on one side and <M>{r`-\infty`}</M> on the other: wrong.</>,
        ]}
        right="A, C"
        check={<>Test B and D with a number. At <M>{r`x = 0.01`}</M>, B is <M>{r`\tfrac{1.0001}{1.01} = 0.990`}</M>, close to 1 and not to 0. And D is <M>{r`\tfrac{1.01}{0.0001} = 10101`}</M>, positive on both sides, because of the square.</>}
      />
    ),
  },
  {
    id: "li-b8", band: 2, many: true,
    statement: <>Which are true as <M>{r`x \to \infty`}</M>?</>,
    options: opts(<M>{r`\dfrac{x^{100}}{1.01^x} \to 0`}</M>, <M>{r`\dfrac{\ln x}{x^{0.01}} \to 0`}</M>, <M>{r`\dfrac{x + \sin x}{x} \to 1`}</M>, <M>{r`\dfrac{e^{x+1}}{e^x} \to 1`}</M>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>For large <M>{r`x`}</M> there’s a fixed order: logarithms are slower than any power of <M>{r`x`}</M>, and powers are slower than any exponential with a base above 1. It holds even if the power is huge and the exponential hardly grows. Only a <strong>constant factor</strong> is something else: it never fades.</>}
        choices={[
          <><M>{r`1.01^x`}</M> is an exponential. In the long run it beats even <M>{r`x^{100}`}</M>.</>,
          <><M>{r`x^{0.01}`}</M> is a power, though a very slow one. It still beats the logarithm.</>,
          <>Split it: <M>{r`1 + \tfrac{\sin x}{x}`}</M>. The sine stays between <M>{r`-1`}</M> and 1 while <M>{r`x`}</M> grows, so the fraction goes to 0.</>,
          <><M>{r`e^{x + 1} = e^x \cdot e`}</M>. So the ratio is <M>{r`e \approx 2.718`}</M> for every <M>{r`x`}</M>, and it doesn’t go to 1.</>,
        ]}
        right="A, B, C"
        check={<>For A take logarithms: <M>{r`100 \ln x`}</M> against <M>{r`x \ln 1.01 \approx 0.00995x`}</M>. At <M>{r`x = 10^6`}</M> that’s about 1382 against 9950, so the exponential has won. For C don’t use L’Hôpital: it would give <M>{r`1 + \cos x`}</M>, which has no limit, and the rule then says nothing.</>}
      />
    ),
  },
  {
    id: "li-c1", band: 3,
    statement: <>Find <M>{r`\displaystyle\lim_{n \to \infty}\frac{1 + 2 + \cdots + n}{n^2}`}</M> and{" "}
      <M>{r`\displaystyle\lim_{n \to \infty}\frac{1^4 + 2^4 + \cdots + n^4}{n^5}`}</M>.</>,
    hints: [<span key="1">You know a formula for the first sum. For the second, avoid looking one up.</span>, <span key="2">Write it as <M>{r`\tfrac1n\sum (\tfrac kn)^4`}</M>. What area do these thin strips fill?</span>],
    answer: r`\tfrac12,\ \ \tfrac15`, verify: "1/2, 1/5",
    technique: "read the sum as strips under a curve",
    solution: (
      <Solve
        idea={<>For the first there’s a formula. For the second you’d need the formula for fourth powers, and hardly anyone knows that. But divide cleverly, and the sum becomes an area: <M>{r`\tfrac1n\sum f\left(\tfrac kn\right)`}</M> adds up <M>{r`n`}</M> thin strips of width <M>{r`\tfrac1n`}</M> under the curve <M>{r`f`}</M> between 0 and 1. In the limit that’s the integral.</>}
        steps={[
          { do: <>The first: <M>{r`1 + 2 + \cdots + n = \tfrac{n(n + 1)}{2}`}</M>.</>, math: r`\frac{n(n + 1)}{2n^2} = \frac12\left(1 + \frac1n\right) \to \frac12` },
          { do: <>The second: share out the <M>{r`n^5`}</M> as <M>{r`n^4 \cdot n`}</M>.</>, math: r`\frac{1^4 + 2^4 + \cdots + n^4}{n^5} = \frac1n\sum_{k=1}^{n}\left(\frac kn\right)^4` },
          { do: <>These are strips under <M>{r`x^4`}</M> from 0 to 1.</>, math: r`\int_0^1 x^4\,dx = \frac{1^5}{5} - 0 = \frac15` },
        ]}
        check={<>The first by the same route: <M>{r`\tfrac1n\sum\tfrac kn \to \int_0^1 x\,dx = \tfrac12`}</M>. It agrees with the formula. And for <M>{r`n = 10`}</M> the second is <M>{r`\tfrac{25333}{100000} = 0.253`}</M>, on its way down to 0.2.</>}
      />
    ),
  },
  {
    id: "li-c2", band: 3,
    statement: <>Find <M>{r`\displaystyle\lim_{n \to \infty}\left(2^n + 3^n + 5^n\right)^{1/n}`}</M>.</>,
    hints: [<span key="1">For large <M>n</M>, one of the three makes the others look tiny.</span>, <span key="2">Pull it out in front of the bracket.</span>],
    answer: r`5`, verify: "5",
    technique: "factor out the largest term",
    solution: (
      <Solve
        idea={<>When <M>{r`n`}</M> is large, <M>{r`5^n`}</M> is so much bigger than <M>{r`3^n`}</M> and <M>{r`2^n`}</M> that the other two hardly matter. So take the largest one out of the bracket. The <M>{r`n`}</M>th root then undoes the power, and what’s left in the bracket goes to 1.</>}
        steps={[
          { do: <>For large <M>{r`n`}</M> the largest term decides. So take out <M>{r`5^n`}</M>.</>, math: r`\left(5^n\left(1 + \left(\tfrac35\right)^n + \left(\tfrac25\right)^n\right)\right)^{1/n}` },
          { do: <>The <M>{r`n`}</M>th root of <M>{r`5^n`}</M> is 5.</>, math: r`5\left(1 + \left(\tfrac35\right)^n + \left(\tfrac25\right)^n\right)^{1/n}` },
          { do: <><M>{r`\tfrac35`}</M> and <M>{r`\tfrac25`}</M> are below 1, so their powers go to 0. The bracket goes to 1, and so does its root.</>, math: r`5 \cdot 1 = 5` },
        ]}
        check={<>Squeeze it. The sum is at least <M>{r`5^n`}</M> and at most <M>{r`3 \cdot 5^n`}</M>. So the root lies between 5 and <M>{r`5 \cdot 3^{1/n}`}</M>, and <M>{r`3^{1/n} \to 1`}</M>. This is why a high power picks out the largest entry, and softmax uses the same effect.</>}
      />
    ),
  },
  {
    id: "li-c3", band: 3,
    statement: <>Find <M>{r`\displaystyle\lim_{x \to 0}\frac{\tan x - \sin x}{x^3}`}</M>.</>,
    hints: [<span key="1">Replacing both by <M>x</M> gives 0 on top. In a difference that&rsquo;s not allowed.</span>, <span key="2">Take out <M>{r`\tan x`}</M>. Then only products are left.</span>],
    answer: r`\tfrac12`, verify: "1/2",
    technique: "factor first, then replace",
    solution: (
      <Solve
        idea={<>L’Hôpital would need three rounds with ugly derivatives. Instead take a common factor out: <M>{r`\tan x - \sin x = \tan x - \tan x\cos x`}</M>, because <M>{r`\sin x = \tan x \cdot \cos x`}</M>. Then the expression falls apart into two limits that you know.</>}
        steps={[
          { do: <>The sine is tangent times cosine. So take out <M>{r`\tan x`}</M>.</>, math: r`\tan x - \sin x = \tan x\,(1 - \cos x)` },
          { do: <>Share out the <M>{r`x^3`}</M> as <M>{r`x \cdot x^2`}</M>.</>, math: r`\frac{\tan x}{x} \cdot \frac{1 - \cos x}{x^2}` },
          { do: <>The first factor goes to 1, the second to <M>{r`\tfrac12`}</M>.</>, math: r`1 \cdot \frac12 = \frac12` },
        ]}
        check={<>At <M>{r`x = 0.1`}</M>: <M>{r`\tan 0.1 = 0.1003347`}</M> and <M>{r`\sin 0.1 = 0.0998334`}</M>. The difference is 0.0005013, and divided by 0.001 that’s 0.5013. Close to a half.</>}
      />
    ),
  },
  {
    id: "li-c4", band: 3,
    statement: <>Find <M>{r`\displaystyle\lim_{n \to \infty} n\left(\sqrt[n]{2} - 1\right)`}</M> to four decimal places.</>,
    hints: [<span key="1">Write <M>{r`\sqrt[n]2`}</M> as a power of <M>e</M>.</span>, <span key="2">Let <M>{r`x = \tfrac1n`}</M>. Which standard limit do you see?</span>],
    answer: r`0.6931`, verify: "0.6931",
    technique: "substitute 1/n, and meet a standard limit",
    solution: (
      <Solve
        idea={<>As <M>{r`n`}</M> grows, <M>{r`\sqrt[n]2 = 2^{1/n}`}</M> goes to 1, so the bracket goes to 0 while <M>{r`n`}</M> goes to infinity. Write <M>{r`x`}</M> for <M>{r`\tfrac1n`}</M>. Then the expression is <M>{r`\tfrac{2^x - 1}{x}`}</M> with <M>{r`x \to 0`}</M>: the slope of <M>{r`2^x`}</M> at 0.</>}
        steps={[
          { do: <>Replace <M>{r`\tfrac1n`}</M> by <M>{r`x`}</M>. Then <M>{r`n = \tfrac1x`}</M>.</>, math: r`n\left(2^{1/n} - 1\right) = \frac{2^x - 1}{x}` },
          { do: <>Write <M>{r`2^x`}</M> with the base <M>{r`e`}</M>.</>, math: r`2^x = e^{x \ln 2}` },
          { do: <>Use <M>{r`\tfrac{e^u - 1}{u} \to 1`}</M> with <M>{r`u = x \ln 2`}</M>. For that the bottom needs the factor <M>{r`\ln 2`}</M>.</>, math: r`\frac{e^{x \ln 2} - 1}{x \ln 2} \cdot \ln 2 \to 1 \cdot \ln 2 \approx 0.6931` },
        ]}
        check={<>Watch it come down: at <M>{r`n = 1`}</M> it’s <M>{r`2 - 1 = 1`}</M>. At <M>{r`n = 2`}</M> it’s <M>{r`2(1.4142 - 1) = 0.8284`}</M>. At <M>{r`n = 10`}</M> it’s <M>{r`10(1.07177 - 1) = 0.7177`}</M>. On its way to 0.693.</>}
      />
    ),
  },
];
