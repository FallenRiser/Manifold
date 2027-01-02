import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Autoencoders, GANs, diffusion and flows in one set. Recomputed in scripts/alg_cases/genmix.py.
const r = String.raw;

export const GENERATE_PROBLEMS: Problem[] = [
  {
    id: "gx-a1", band: 1,
    statement: <>An encoder gives &mu; = 1 and &sigma; = 1 for a single hidden number. How large is the KL divergence to the standard bell curve? What if there are three such numbers?</>,
    answer: r`0.5,\ 1.5`, verify: "0.5, 1.5",
    solution: (
      <Solve
        idea={<>For each hidden number, the KL part is <M>{r`\tfrac12(\mu^2 + \sigma^2 - 1 - \ln\sigma^2)`}</M>. Independent hidden numbers simply <strong>add up</strong>.</>}
        steps={[
          { do: <>One number.</>, math: r`\tfrac12(1 + 1 - 1 - \ln 1) = \tfrac12` },
          { do: <>Three numbers.</>, math: r`3\cdot\tfrac12 = 1.5` },
        ]}
        check={<>With the right spread (&sigma; = 1), only the distance from 0 costs anything, &mu;&sup2;/2. At &mu; = 0, it would be 0.</>}
      />
    ),
  },
  {
    id: "gx-a2", band: 1,
    statement: <>A photo with 512 by 512 pixels in three colours is squeezed into a code with 64 by 64 places and 4 numbers each. How many times smaller is it? In the network, tiles of 2 by 2 places look at each other. How many tiles is that, and how many would it be with tiles of 2 by 2 on the photo itself?</>,
    answer: r`48;\ 1024;\ 65536`, verify: "48, 1024, 65536",
    solution: (
      <Solve
        idea={<>&ldquo;How many times smaller&rdquo; is a ratio, so count <strong>all numbers</strong> before and after, width times height times channels. For the tiles, divide each side by 2 first and then multiply the two sides.</>}
        steps={[
          { do: <>Numbers before and after.</>, math: r`512\cdot 512\cdot 3 = 786{,}432, \qquad 64\cdot 64\cdot 4 = 16{,}384` },
          { do: <>The ratio.</>, math: r`786{,}432/16{,}384 = 48` },
          { do: <>Tiles in the small space.</>, math: r`32\cdot 32 = 1024` },
          { do: <>Tiles on the photo.</>, math: r`256\cdot 256 = 65{,}536` },
        ]}
        check={<>64 times fewer tiles. And since each one looks at each other one, there are 64&sup2; = 4,096 times fewer pairs. That&rsquo;s the real gain.</>}
      />
    ),
  },
  {
    id: "gx-a3", band: 1,
    statement: <>In a certain kind of picture, the real data has the density 0.12, the forger&rsquo;s has 0.04. What does the best detective say? What does it say as soon as both are equal?</>,
    answer: r`0.75,\ 0.5`, verify: "0.75, 0.5",
    solution: (
      <Solve
        idea={<>Imagine collecting many pictures of exactly this kind, real ones and forged ones. The best verdict is the <strong>share of real ones</strong> among them: real density divided by both densities together.</>}
        steps={[
          { do: <>The share.</>, math: r`\frac{0.12}{0.12 + 0.04} = \frac{0.12}{0.16} = 0.75` },
          { do: <>Equal densities.</>, math: r`\frac{a}{a + a} = 0.5` },
        ]}
        check={<>Only the ratio matters, 3 to 1. With 12 and 4, it would be the same. So 0.75 means: of four such pictures, three are real.</>}
      />
    ),
  },
  {
    id: "gx-a4", band: 1,
    statement: <>z comes from a standard bell curve, whose height at 0 is 0.399. You take x = 4z &minus; 2. At which x is the density greatest, and how large is it there (four decimals)?</>,
    answer: r`-2,\ 0.0997`, verify: "-2, 0.0997",
    solution: (
      <Solve
        idea={<>Stretching thins out. <strong>Go back to z</strong>, take the density there, and divide by how much was stretched.</>}
        steps={[
          { do: <>The densest place is z = 0.</>, math: r`x = 4\cdot 0 - 2 = -2` },
          { do: <>It&rsquo;s stretched by a factor of 4 everywhere.</>, math: r`0.3989/4 = 0.0997` },
        ]}
        check={<>x is a bell curve around &minus;2 with a spread of 4. Its height is 1/(4&radic;(2&pi;)) = 0.0997. The same.</>}
      />
    ),
  },
  {
    id: "gx-a5", band: 1, many: true,
    statement: <>Which of these generators gives you a new picture with a <em>single</em> pass through a network?</>,
    options: opts(<>GAN</>, <>VAE</>, <>Diffusion model with 50 steps</>, <>Normalising flow</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Ask for each generator what happens between the throw of the dice and the finished picture, and count <strong>how often a network has to run</strong> on the way.</>}
        choices={[
          <>Yes. Random numbers go into the forger, and a finished picture comes out, all in one pass.</>,
          <>Yes. Draw a code from the bell curve, one pass through the decoder.</>,
          <>No. The network runs at each of the 50 steps, and twice each time if you push towards an order.</>,
          <>Yes. The bell curve goes through all the layers once, only in the opposite direction to training.</>,
        ]}
        right="A, B, D"
        check={<>That&rsquo;s why there are students for diffusion models which learn to get by with one to four steps.</>}
      />
    ),
  },
  {
    id: "gx-a6", band: 1,
    statement: <>A diffusion model makes a picture in 30 steps, with a push towards the order. One pass takes 40 milliseconds, unfolding the code takes another 200. How long does one picture take? How long with a student that needs 4 steps and no push?</>,
    answer: r`2.6\,\text{s},\ 0.36\,\text{s}`, verify: "2.6, 0.36",
    solution: (
      <Solve
        idea={<>The time is the number of passes times the time for one pass, plus the unfolding at the end. Count carefully: with a push towards the order, the network runs <strong>twice</strong> in every step, once with and once without the order.</>}
        steps={[
          { do: <>With a push: 30 steps, two passes each.</>, math: r`60\cdot 40 = 2400\ \text{ms}` },
          { do: <>Plus the unfolding.</>, math: r`2400 + 200 = 2600\ \text{ms} = 2.6\ \text{s}` },
          { do: <>The student.</>, math: r`4\cdot 40 + 200 = 360\ \text{ms} = 0.36\ \text{s}` },
        ]}
        check={<>The network has become 15 times faster, but the whole thing only 7 times. Now the unfolding takes more than half of the time, so that&rsquo;s where to go on.</>}
      />
    ),
  },
  {
    id: "gx-b1", band: 2,
    statement: <>A tool for recognising made-up pictures finds 80% of them and reports 3% of the real ones by mistake. On a platform, 5% of the pictures are made up. How large is the share of truly made-up ones among the reported ones (three decimals)?</>,
    answer: r`0.584`, verify: "0.584",
    solution: (
      <Solve
        idea={<>&ldquo;Among the reported ones&rdquo; is a different question from &ldquo;among the made-up ones&rdquo;. Imagine <strong>10,000 pictures</strong>, count who gets reported rightly and who wrongly, and take the share.</>}
        steps={[
          { do: <>Made up: 500. Found.</>, math: r`0.80\cdot 500 = 400` },
          { do: <>Real: 9,500. Reported by mistake.</>, math: r`0.03\cdot 9500 = 285` },
          { do: <>The share.</>, math: r`\frac{400}{400 + 285} = 0.584` },
        ]}
        check={<>More than four in ten reports hit somebody innocent, although the tool is wrong in only 3% of the real ones. There are simply many more real ones.</>}
      />
    ),
  },
  {
    id: "gx-b2", band: 2,
    statement: <>A network with a squared error is to complete a covered pixel. In the training data, it was white (1) in 60% of such cases, black (0) in 30% and grey (0.5) in 10%. What does the network paint? What does a generator that draws from the distribution paint most often?</>,
    answer: r`0.65,\ 1`, verify: "0.65, 1",
    solution: (
      <Solve
        idea={<>The squared error is smallest at the <strong>mean</strong> of the possible answers. Drawing means: roll the dice, each answer as often as it really occurs.</>}
        steps={[
          { do: <>The mean.</>, math: r`0.6\cdot 1 + 0.3\cdot 0 + 0.1\cdot 0.5 = 0.65` },
          { do: <>When drawing, the most frequent value has the best chance.</>, math: r`P(1) = 0.6` },
        ]}
        check={<>0.65 never occurred in the data. That&rsquo;s where the blur comes from. With an absolute error, it would be the median, so 1.</>}
      />
    ),
  },
  {
    id: "gx-b3", band: 2,
    statement: <>One layer of a normalising flow leaves a as it is and makes <M>{r`b' = b\,e^{s} + m`}</M>, with s = ln 2 &middot; a and m = a&sup2;. In go a = 1 and b = 3. What comes out? What&rsquo;s the logarithm of the determinant (three decimals)? Which b belongs to the output (a, b&prime;) = (2, 12)?</>,
    answer: r`(1, 7),\ 0.693,\ 2`, verify: "1, 7, 0.693, 2",
    solution: (
      <Solve
        idea={<>a goes through unchanged, so you know s and m in <strong>both directions</strong>. Forwards: stretch, then shift. Backwards: shift back, then squeeze.</>}
        steps={[
          { do: <>Forwards with a = 1.</>, math: r`e^{\ln 2} = 2, \quad m = 1, \qquad b' = 3\cdot 2 + 1 = 7` },
          { do: <>The logarithm of the determinant is simply s.</>, math: r`s = \ln 2 = 0.693` },
          { do: <>Backwards with a = 2.</>, math: r`e^{2\ln 2} = 4, \quad m = 4, \qquad b = \frac{12 - 4}{4} = 2` },
        ]}
        check={<>Forwards again: 2 &middot; 4 + 4 = 12. Right. And at no point did you have to undo the functions s and m themselves.</>}
      />
    ),
  },
  {
    id: "gx-b4", band: 2,
    statement: <>A model has <M>{r`\bar\alpha_T`}</M> = 0.0047 left at its last step, instead of 0. All training pictures are snowy landscapes with a mean brightness of 0.8 (on the scale from &minus;1 to 1). What mean brightness does the network see at step T? For a picture with a million pixels, how large is the spread of the noise in the mean over all pixels? (Three decimals each.)</>,
    answer: r`0.055,\ 0.001`, verify: "0.055, 0.001",
    solution: (
      <Solve
        idea={<>The picture is multiplied by the <strong>root</strong> of what&rsquo;s left. The noise averages out over many pixels like <M>{r`1/\sqrt n`}</M>.</>}
        steps={[
          { do: <>What&rsquo;s left of the brightness.</>, math: r`\sqrt{0.0047}\cdot 0.8 = 0.0686\cdot 0.8 = 0.055` },
          { do: <>The noise in the mean of a million pixels.</>, math: r`\frac{\sqrt{1 - 0.0047}}{\sqrt{10^6}} \approx 0.001` },
        ]}
        check={<>So the brightness stands out 55 times from the noise. The network can read it off perfectly and relies on it. In use, you start with pure noise and a mean of 0, and the snow comes out grey.</>}
      />
    ),
  },
  {
    id: "gx-b5", band: 2,
    statement: <>Two generators are compared with three starts each. Model A: distances 4.0, 5.2, 4.6. Model B: 4.4, 4.5, 4.3. What are the two means? How large is the spread of A (divide by n &minus; 1)? What do you conclude?</>,
    answer: r`4.6,\ 4.4,\ 0.6`, verify: "4.6, 4.4, 0.6",
    solution: (
      <Solve
        idea={<>Work out both means first. A difference between means says little by itself. It has to be large against the <strong>spread between starts</strong>, because that&rsquo;s how much the result changes by chance alone.</>}
        steps={[
          { do: <>Mean of A.</>, math: r`(4.0 + 5.2 + 4.6)/3 = 4.6` },
          { do: <>Mean of B.</>, math: r`(4.4 + 4.5 + 4.3)/3 = 4.4` },
          { do: <>Spread of A: distances from the mean are &minus;0.6, 0.6 and 0.</>, math: r`\sqrt{\frac{0.36 + 0.36 + 0}{2}} = 0.6` },
        ]}
        check={<>The lead of 0.2 is only a third of A&rsquo;s spread, so it proves nothing. What can be said: B is much more reliable. And whoever had shown only A&rsquo;s best start (4.0) would have claimed the opposite.</>}
      />
    ),
  },
  {
    id: "gx-b6", band: 2, many: true,
    statement: <>Your generator makes good single pictures, but among 1,000 faces, there are hardly any old ones, although 20% in the data are old. Which steps make sense?</>,
    options: opts(<>Push less towards the order.</>, <>Measure variety separately, not only quality.</>, <>Pick the finest 100 pictures for the report.</>, <>Check how many old faces there are among the real ones that the jury knows clearly.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>The trouble is <strong>variety</strong>. So look for dials that cost variety, and for measurements that make the lack visible.</>}
        choices={[
          <>Yes. A strong push makes everything more typical, and the rare gets lost.</>,
          <>Yes. A score for single pictures doesn&rsquo;t notice that a kind is missing.</>,
          <>No. Showing only the finest pictures hides the trouble from others instead of solving it.</>,
          <>Yes. Perhaps the jury can&rsquo;t recognise old faces, and they are there after all.</>,
        ]}
        right="A, B, D"
        check={<>The last one is easily forgotten: whenever a number looks bad, test the instrument first.</>}
      />
    ),
  },
  {
    id: "gx-c1", band: 3,
    statement: <>z is uniformly distributed between 0 and 1. You take <M>{r`x = -\ln(1 - z)`}</M>. What density does x have at x = 1 (three decimals), and what mean?</>,
    answer: r`0.368,\ 1`, verify: "0.368, 1",
    solution: (
      <Solve
        idea={<>Stretching again: go back to z, take its density (1 everywhere) and divide by <M>{r`dx/dz`}</M>. Then see which well-known distribution it is.</>}
        steps={[
          { do: <>Back.</>, math: r`z = 1 - e^{-x}` },
          { do: <>The density is dz/dx.</>, math: r`p(x) = \frac{dz}{dx} = e^{-x}` },
          { do: <>At x = 1.</>, math: r`e^{-1} = 0.368` },
          { do: <>That&rsquo;s the exponential distribution with rate 1.</>, math: r`\mathbb E[x] = \int_0^\infty x\,e^{-x}\,dx = 1` },
        ]}
        check={<>This is how a computer makes exponential random numbers from uniform ones. A normalising flow does the same, only with learned functions.</>}
      />
    ),
  },
  {
    id: "gx-c2", band: 3,
    statement: <>An autoencoder without bends, with a single hidden number, is trained on points in the plane. Their covariance matrix has the rows (5, 2) and (2, 2). How large is the smallest possible mean squared error (sum over both coordinates)? What share of the variance does the hidden number keep (three decimals)?</>,
    answer: r`1,\ 0.857`, verify: "1, 0.857",
    solution: (
      <Solve
        idea={<>Without bends, the best autoencoder does the same as <strong>PCA</strong>: it keeps the direction with the largest variance. What&rsquo;s lost is the sum of the other eigenvalues.</>}
        steps={[
          { do: <>Eigenvalues from trace 7 and determinant 5 &middot; 2 &minus; 2 &middot; 2 = 6.</>, math: r`\lambda^2 - 7\lambda + 6 = 0 \;\Rightarrow\; \lambda = 6,\ 1` },
          { do: <>The error is the smaller one.</>, math: r`1` },
          { do: <>The share that&rsquo;s kept.</>, math: r`6/7 = 0.857` },
        ]}
        check={<>The eigenvalues add up to the trace: 6 + 1 = 7. More layers don&rsquo;t help here as long as there&rsquo;s no bend.</>}
      />
    ),
  },
  {
    id: "gx-c3", band: 3,
    statement: <>Data: half of the points lie at 0, half at 4. Noise: a single point at &epsilon; = 2 (just for this problem). You train straight paths. Which speed does the network learn at the start, at t = 0? Where do you end up if you walk with one single step, and what&rsquo;s the squared distance to the nearest data point there?</>,
    answer: r`0,\ 2,\ 4`, verify: "0, 2, 4",
    solution: (
      <Solve
        idea={<>At t = 0, all paths start at the <strong>same</strong> place. The network can&rsquo;t know which goal belongs to it, so it learns the mean of the speeds.</>}
        steps={[
          { do: <>The two possible speeds.</>, math: r`0 - 2 = -2, \qquad 4 - 2 = 2` },
          { do: <>Their mean.</>, math: r`\tfrac12(-2 + 2) = 0` },
          { do: <>One single step.</>, math: r`2 + 1\cdot 0 = 2` },
          { do: <>The distance to 0 or 4.</>, math: r`2^2 = 4` },
        ]}
        check={<>You stay in the middle, at a place where there&rsquo;s no data at all. With real noise, the start points would be spread out: those further left would have more paths to 0 going through them later, and with many steps, they&rsquo;d turn off to the left.</>}
      />
    ),
  },
  {
    id: "gx-c4", band: 3,
    statement: <>A pixel is mixed with noise twice, independently: <M>{r`y_1 = x + n_1`}</M> and <M>{r`y_2 = x + n_2`}</M>. A network sees only <M>{"y_1"}</M> and is trained with a squared error to hit <M>{"y_2"}</M>. The clean x has variance 4 and mean 0, and each noise has variance 1 (all bell curves). By which factor does the best network multiply <M>{"y_1"}</M>? How large is its smallest error, and how much of it could no one avoid?</>,
    answer: r`0.8,\ 1.8,\ 1`, verify: "0.8, 1.8, 1",
    solution: (
      <Solve
        idea={<>The second noise has nothing to do with <M>{"y_1"}</M>, so it can&rsquo;t be guessed. The best the network can do is guess the <strong>clean x</strong>, although it never sees a clean picture.</>}
        steps={[
          { do: <>The best factor is covariance over variance.</>, math: r`\frac{\mathrm{Cov}(y_1, y_2)}{\mathrm{Var}(y_1)} = \frac{4}{4 + 1} = 0.8` },
          { do: <>What&rsquo;s left when guessing x.</>, math: r`4 - 0.8\cdot 4 = 0.8` },
          { do: <>Plus the second noise.</>, math: r`0.8 + 1 = 1.8` },
          { do: <>The second noise is the part that nobody can avoid.</>, math: r`\mathrm{Var}(n_2) = 1` },
        ]}
        check={<>With the clean x as the target, the best factor would be 0.8 as well. So you can teach a network to clean pictures with pairs of <em>dirty</em> ones. That&rsquo;s used in microscopy, where nobody has a clean picture.</>}
      />
    ),
  },
];
