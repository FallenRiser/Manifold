import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// The contrastive loss with small arrows and round numbers. Recomputed in scripts/alg_cases/twinloss.py.
const r = String.raw;

export const TWIN_PROBLEMS: Problem[] = [
  {
    id: "vt-a1", band: 1,
    statement: <>Two arrows: a = (3, 4) and b = (4, 3). What&rsquo;s their dot product after both have been brought to length 1?</>,
    answer: r`0.96`, verify: "0.96",
    solution: (
      <Solve
        idea={<>Divide each arrow by its length. After that, the dot product is the <strong>cosine</strong> of the angle between them, so it says how alike their directions are.</>}
        steps={[
          { do: <>Both lengths.</>, math: r`\sqrt{3^2 + 4^2} = 5, \qquad \sqrt{4^2 + 3^2} = 5` },
          { do: <>The arrows with length 1.</>, math: r`(0.6,\ 0.8), \qquad (0.8,\ 0.6)` },
          { do: <>The dot product.</>, math: r`0.6\cdot 0.8 + 0.8\cdot 0.6 = 0.96` },
        ]}
        check={<>Close to 1, so nearly the same direction. You could also have divided 24 by 5 &middot; 5 at the end.</>}
      />
    ),
  },
  {
    id: "vt-a2", band: 1,
    statement: <>A heap has 64 pictures, and each is bent twice. How many arrows are there? How many others does each arrow have to choose from when it looks for its twin? What loss would pure guessing give (natural logarithm, two decimals)?</>,
    answer: r`128,\ 127,\ 4.84`, verify: "128, 127, 4.84",
    solution: (
      <Solve
        idea={<>Twice as many arrows as pictures. Nobody may choose themselves. Guessing gives each of the others the same chance.</>}
        steps={[
          { do: <>Arrows.</>, math: r`2\cdot 64 = 128` },
          { do: <>To choose from: all but yourself.</>, math: r`128 - 1 = 127` },
          { do: <>Guessing.</>, math: r`-\ln\tfrac{1}{127} = \ln 127 = 4.84` },
        ]}
        check={<>That&rsquo;s where the loss starts. If you see a number above 5 at the beginning, something&rsquo;s wrong. And with larger heaps, the starting value is higher, so don&rsquo;t compare losses between different heap sizes.</>}
      />
    ),
  },
  {
    id: "vt-a3", band: 1,
    statement: <>An arrow is alike its twin by 0.8, and by 0.2 to each of three others. The heat is 0.2. What&rsquo;s the chance for the twin (three decimals)?</>,
    answer: r`0.87`, verify: "0.870",
    solution: (
      <Solve
        idea={<>Divide each number by the heat, take e to the power of it, and look at the twin&rsquo;s <strong>share</strong> of the sum. Only differences count, so you can subtract the same number from all.</>}
        steps={[
          { do: <>Divided by the heat.</>, math: r`0.8/0.2 = 4, \qquad 0.2/0.2 = 1` },
          { do: <>The share.</>, math: r`\frac{e^4}{e^4 + 3e^1} = \frac{1}{1 + 3e^{-3}}` },
          { do: <>Work it out.</>, math: r`\frac{1}{1 + 3\cdot 0.0498} = \frac{1}{1.149} = 0.870` },
        ]}
        check={<>With heat 1, it would only be 1/(1 + 3e<sup>&minus;0.6</sup>) = 0.38. Low heat makes differences larger.</>}
      />
    ),
  },
  {
    id: "vt-a4", band: 1, many: true,
    statement: <>Which ways of bending are suitable for making pairs of pictures of <em>handwritten digits</em>?</>,
    options: opts(<>Moving by a few pixels.</>, <>Turning upside down.</>, <>A little noise.</>, <>Mirroring left and right.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Whatever you use for bending, the network learns to <strong>ignore</strong>. So ask: would a person still see the same digit?</>}
        choices={[
          <>This is suitable. A 5 that lies a little further to the right is still a 5, and the network should ignore the place.</>,
          <>This isn&rsquo;t suitable. A 6 turned upside down looks like a 9, so two different digits would become twins.</>,
          <>This is suitable. A little noise doesn&rsquo;t change which digit it is, and real pictures are never quite clean.</>,
          <>This isn&rsquo;t suitable. A mirrored 2 isn&rsquo;t a digit at all, and a mirrored 5 resembles a 2.</>,
        ]}
        right="A, C"
        check={<>For pictures of cats, mirroring would be fine. It depends on the task, not on the method.</>}
      />
    ),
  },
  {
    id: "vt-a5", band: 1,
    statement: <>After training, all pictures get the same arrow (1, 0). What&rsquo;s the loss with &ldquo;only pull&rdquo;, taken as minus the cosine? What&rsquo;s the loss with pull and push for a heap of 4 arrows (three decimals)?</>,
    answer: r`-1,\ 1.099`, verify: "-1, 1.099",
    solution: (
      <Solve
        idea={<>&ldquo;Only pull&rdquo; looks at twins alone. &ldquo;Pull and push&rdquo; asks who&rsquo;s the twin among all the others, and if all are the same, that&rsquo;s <strong>guessing</strong>.</>}
        steps={[
          { do: <>Only pull: the cosine of an arrow with itself is 1.</>, math: r`-1` },
          { do: <>Pull and push: three others, all equally alike.</>, math: r`-\ln\tfrac13 = \ln 3 = 1.099` },
        ]}
        check={<>&minus;1 is the best possible value of &ldquo;only pull&rdquo;, so the collapse gets rewarded. With pushing, the collapse is just as bad as knowing nothing.</>}
      />
    ),
  },
  {
    id: "vt-b1", band: 2,
    statement: <>Four arrows of length 1 in the plane: a = (1, 0), its twin b = (0.8, 0.6), and two others c = (0, 1), d = (&minus;1, 0). The heat is 0.5. How large is the loss for a (three decimals)?</>,
    answer: r`0.206`, verify: "0.206",
    solution: (
      <Solve
        idea={<>Compare a with the three others, divide by the heat, and take minus the logarithm of the twin&rsquo;s share.</>}
        steps={[
          { do: <>How alike?</>, math: r`a\cdot b = 0.8, \quad a\cdot c = 0, \quad a\cdot d = -1` },
          { do: <>Divided by 0.5 and raised.</>, math: r`e^{1.6} = 4.953, \quad e^0 = 1, \quad e^{-2} = 0.135` },
          { do: <>The twin&rsquo;s share.</>, math: r`\frac{4.953}{4.953 + 1 + 0.135} = \frac{4.953}{6.088} = 0.8135` },
          { do: <>The loss.</>, math: r`-\ln 0.8135 = 0.206` },
        ]}
        check={<>d lies exactly opposite and hardly counts any more: 0.135 of 6.088. The push goes mostly to c, which is closer.</>}
      />
    ),
  },
  {
    id: "vt-b2", band: 2,
    statement: <>The table shows how alike three pictures (rows) and three sentences (columns) are, already divided by the heat: (2, 0, 0), (0, 2, 0), (2, 0, 2). What&rsquo;s the loss of the third picture, looking for its sentence? And the loss of the first sentence, looking for its picture? (Three decimals.)</>,
    answer: r`0.759,\ 0.759`, verify: "0.759, 0.759",
    solution: (
      <Solve
        idea={<>Pictures look along their <strong>row</strong>, sentences down their <strong>column</strong>. The right partner is on the diagonal.</>}
        steps={[
          { do: <>Row 3: (2, 0, 2), the right one is the third.</>, math: r`\frac{e^2}{e^2 + 1 + e^2} = \frac{7.389}{15.778} = 0.4683` },
          { do: <>Its loss.</>, math: r`-\ln 0.4683 = 0.759` },
          { do: <>Column 1: (2, 0, 2), the right one is the first.</>, math: r`\frac{e^2}{e^2 + 1 + e^2} = 0.4683 \;\Rightarrow\; 0.759` },
        ]}
        check={<>One single wrong number, the 2 at the bottom left, disturbs both a row and a column. That&rsquo;s why the loss has two directions.</>}
      />
    ),
  },
  {
    id: "vt-b3", band: 2,
    statement: <>How is the push divided? An arrow has two others besides its twin, one alike by 0.7 and one by 0.1. What share of the push goes to the first one, with heat 0.1 and with heat 1 (three decimals)?</>,
    answer: r`0.998,\ 0.646`, verify: "0.998, 0.646",
    solution: (
      <Solve
        idea={<>The push on each other arrow is proportional to its own <M>{r`e^{s/\tau}`}</M>. In the ratio of the two, only the difference 0.6 counts.</>}
        steps={[
          { do: <>Heat 0.1.</>, math: r`\frac{1}{1 + e^{-0.6/0.1}} = \frac{1}{1 + e^{-6}} = 0.998` },
          { do: <>Heat 1.</>, math: r`\frac{1}{1 + e^{-0.6}} = 0.646` },
        ]}
        check={<>At low heat, practically only the most similar one gets pushed. That forces fine distinctions, but if it happens to be of the same kind, it hurts.</>}
      />
    ),
  },
  {
    id: "vt-b4", band: 2,
    statement: <>A heap has 256 pictures of ten kinds that are equally frequent. An arrow looks at the 510 arrows that don&rsquo;t come from its own picture. How many of them are of the same kind on average, so wrongly pushed away? What share is that (three decimals)?</>,
    answer: r`51,\ 0.1`, verify: "51, 0.1",
    solution: (
      <Solve
        idea={<>Each of the 255 other pictures is of the same kind with a chance of 1/10, and each one has two arrows. Expected values <strong>add up</strong>.</>}
        steps={[
          { do: <>Other pictures of the same kind.</>, math: r`255\cdot\tfrac{1}{10} = 25.5` },
          { do: <>Two arrows each.</>, math: r`2\cdot 25.5 = 51` },
          { do: <>The share.</>, math: r`51/510 = 0.1` },
        ]}
        check={<>The share doesn&rsquo;t depend on the size of the heap. With 1,000 kinds, it would only be 0.1%. So for few kinds, this method hurts itself more.</>}
      />
    ),
  },
  {
    id: "vt-b5", band: 2,
    statement: <>A picture transformer gets 224 by 224 pixels with tiles of 16. In training, 75% are hidden, and the encoder sees only the rest. How many tiles does it see? By what factor does the number of pairs shrink?</>,
    answer: r`49,\ 16`, verify: "49, 16",
    solution: (
      <Solve
        idea={<>First count all the tiles, then keep the quarter that stays visible. In attention, each tile looks at each other one, so the number of pairs grows with the <strong>square</strong> of the number of tiles.</>}
        steps={[
          { do: <>All tiles.</>, math: r`(224/16)^2 = 14^2 = 196` },
          { do: <>Visible.</>, math: r`196\cdot 0.25 = 49` },
          { do: <>Pairs.</>, math: r`\frac{196^2}{49^2} = 4^2 = 16` },
        ]}
        check={<>That&rsquo;s why this training is so cheap: the large part of the network does only a sixteenth of the attention work.</>}
      />
    ),
  },
  {
    id: "vt-c1", band: 3,
    statement: <>Three arrows of length 1 in the plane are to be spread out so that the largest dot product between two of them becomes as small as possible. How large is it? How large for four arrows in three-dimensional space?</>,
    answer: r`-\tfrac12,\ -\tfrac13`, verify: "-1/2, -1/3",
    solution: (
      <Solve
        idea={<>Look at the length of the <strong>sum</strong> of all arrows. It can&rsquo;t be negative, and that gives a limit for the mean dot product.</>}
        steps={[
          { do: <>For n arrows of length 1.</>, math: r`0 \le \Big\|\sum z_i\Big\|^2 = n + n(n-1)\,\bar s` },
          { do: <>So the mean dot product is at least this.</>, math: r`\bar s \ge -\frac{1}{n - 1}` },
          { do: <>The largest one is at least the mean. n = 3: angles of 120&deg;.</>, math: r`-\tfrac12` },
          { do: <>n = 4: the corners of a tetrahedron.</>, math: r`-\tfrac13` },
        ]}
        check={<>cos 120&deg; = &minus;&frac12;. Right. With many arrows, the limit goes towards 0: a thousand arrows can&rsquo;t all be opposite to each other, at best at right angles.</>}
      />
    ),
  },
  {
    id: "vt-c2", band: 3,
    statement: <>Let s be how alike the twins are, and all n others have a dot product of 0. The loss is <M>{r`-\ln\frac{e^{s/\tau}}{e^{s/\tau} + n}`}</M>. How large is its derivative with respect to s, for s = 0.5, &tau; = 0.5 and n = 3 (three decimals)?</>,
    answer: r`-1.049`, verify: "-1.049",
    solution: (
      <Solve
        idea={<>Call the twin&rsquo;s chance p. As with every cross-entropy with softmax, the derivative with respect to the raw score is <strong>p &minus; 1</strong>. The heat brings in a factor of 1/&tau;.</>}
        steps={[
          { do: <>The twin&rsquo;s chance.</>, math: r`p = \frac{e^1}{e^1 + 3} = \frac{2.718}{5.718} = 0.4754` },
          { do: <>The derivative.</>, math: r`\frac{p - 1}{\tau} = \frac{-0.5246}{0.5}` },
          { do: <>Work it out.</>, math: r`-1.049` },
        ]}
        check={<>Negative: a larger s makes the loss smaller, so the twins get pulled together. When p is nearly 1, the pull stops.</>}
      />
    ),
  },
  {
    id: "vt-c3", band: 3,
    statement: <>The spread of arrows with 4 numbers: all arrows have length 1, and each number has the same variance and the mean 0. How large is the spread of a single number? In a run, you measure spreads of 0.5, 0.5, 0.02 and 0.01. How many of the four directions are still really in use?</>,
    answer: r`\tfrac12,\ 2`, verify: "1/2, 2",
    solution: (
      <Solve
        idea={<>The squares of the four numbers add up to 1. If they&rsquo;re evenly distributed, each one has a quarter of it on average.</>}
        steps={[
          { do: <>The variance of each number.</>, math: r`4\sigma^2 = 1 \;\Rightarrow\; \sigma^2 = \tfrac14` },
          { do: <>The spread.</>, math: r`\sigma = \tfrac12 = \tfrac{1}{\sqrt 4}` },
          { do: <>Two numbers have the full spread, two hardly vary any more.</>, math: r`2` },
        ]}
        check={<>That&rsquo;s a <em>partial</em> collapse: not everything falls together, but half of the numbers are unused. You only notice it if you look at each number by itself.</>}
      />
    ),
  },
  {
    id: "vt-c4", band: 3,
    statement: <>A detector with sentences must decide whether a picture shows a cat or a dog. Raw scores: 0.26 for &ldquo;a photo of a cat&rdquo; and 0.24 for &ldquo;a photo of a dog&rdquo;. The model multiplies by 100 before the softmax. What chance does it give the cat (three decimals)? What if a third sentence with 0.27 comes along?</>,
    answer: r`0.881,\ 0.259`, verify: "0.881, 0.259",
    solution: (
      <Solve
        idea={<>Multiplying by 100 turns tiny differences into large ones. Then the usual share of the e-powers.</>}
        steps={[
          { do: <>Two sentences: the difference is 2.</>, math: r`\frac{1}{1 + e^{-2}} = 0.881` },
          { do: <>Three: relative to the cat, the dog is at &minus;2 and the new one at +1.</>, math: r`\frac{1}{1 + e^{-2} + e^{1}} = \frac{1}{3.854}` },
          { do: <>Work it out: e<sup>&minus;2</sup> = 0.135, e = 2.718.</>, math: r`\frac{1}{3.8536} = 0.259` },
        ]}
        check={<>The raw scores 0.26 and 0.24 are both low and nearly the same. 88% sounds certain, but it only means: rather cat than dog. The third sentence shows how little it was.</>}
      />
    ),
  },
];
