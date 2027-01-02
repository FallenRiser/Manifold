import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/seqFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { SeaLab } from "@/components/labs/SeaLab";

export const metadata = {
  title: "Numbers over time — Manifold",
  description:
    "Forecasting the temperature of the sea off Peru, one, three and six months ahead: recurrent networks against 'the same as now', 'the usual for the month', and a formula with one number. An honest race, and what it teaches about every forecast.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const N = facts.nino as unknown as Record<string, Record<string, number>> & Record<string, { size: number; steps: number; starts: number[] }>;
const WAYS: [string, string][] = [["the same as now", "the same as now"], ["the same month last year", "the same month last year"], ["the usual for the month", "the usual for the month"], ["usual plus part of today's surprise", "the usual plus part of today’s surprise"], ["a straight line on 12 months", "a straight line on 12 months"], ["RNN", "plain recurrent network"], ["GRU", "GRU"]];
const codeSea = `import numpy as np

# Two years of sea temperature off Peru, January 1999 to December 2000 (a short piece of the data)
sea = np.array([24.2, 25.7, 26.5, 24.5, 23.6, 22.1, 21.4, 20.7, 20.1, 20.5, 20.6, 22.4,
                24.0, 25.4, 25.7, 25.5, 24.3, 22.9, 21.5, 20.1, 20.6, 20.9, 20.7, 22.1])

def typical_miss(forecast, truth):
    return np.sqrt(np.mean((forecast - truth) ** 2))

truth = sea[12:]                                 # we forecast the year 2000
same_as_now = sea[11:23]                         # last month's value
last_year = sea[0:12]                            # the same month in 1999
print("the same as last month:  ", round(typical_miss(same_as_now, truth), 2))
print("the same month last year:", round(typical_miss(last_year, truth), 2))`;
const outSea = `the same as last month:   1.09
the same month last year: 0.56`;

export default function NumbersOverTimePage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Case study"]}
        title={<>Numbers over time</>}
        intro={<>Everybody&rsquo;s first idea for a forecast is an LSTM. Before you train one, there are three rivals you can write on a napkin. One of them will win today.</>}
      />

      <div className="lesson">
        <h2>A sentence made of temperatures</h2>
        <p>
          A recurrent network doesn&rsquo;t care whether it reads words or numbers. Give it one temperature for each month, and ask at the end for the next one. No word vectors are needed, because the numbers are numbers already.
        </p>
        <p>
          The data is the <Link href="https://www.statsmodels.org/stable/datasets/generated/elnino.html" style={link}>temperature of the sea off Peru</Link>, month by month from 1950 to 2010, {facts.nino.months} values. It has a strong yearly rhythm. And in some years it breaks out of it: that&rsquo;s <em>El Ni&ntilde;o</em>, which changes the weather of half the world. Learning happens on 1950 to 1999, and the {facts.nino.test} months from 2000 to 2010 are the test.
        </p>

        <h2>Write down the rivals first</h2>
        <p>Before any training, ask: what would somebody say who knows <em>nothing</em> about networks?</p>
        <ol>
          <li><strong>The same as now.</strong> Next month will be like this month.</li>
          <li><strong>The same month last year.</strong></li>
          <li><strong>The usual for the month.</strong> The mean of all Marches for March, of all Aprils for April. Twelve numbers.</li>
          <li><strong>The usual, plus part of today&rsquo;s surprise.</strong> If the sea is one degree warmer than usual now, it will probably still be <em>somewhat</em> warmer next month. How much of the surprise is left? One single number, found by <Link href="/learn/linear-regression" style={link}>least squares</Link>:</li>
        </ol>
        <MathBlock>{String.raw`\text{forecast} = \text{usual} + \varphi\cdot(\text{today} - \text{usual today}), \qquad \varphi_{1} = ${facts.nino["phi 1"]},\quad \varphi_{3} = ${facts.nino["phi 3"]},\quad \varphi_{6} = ${facts.nino["phi 6"]}`}</MathBlock>
        <p>One month ahead, about nine tenths of a surprise are still there. Three months ahead it&rsquo;s about three quarters, and after half a year less than half.</p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>Two recurrent networks, tuned on the nineties and trained from five starts each, against these four. Forecast: <em>three</em> months ahead. Who wins?</>}
          options={["The networks, clearly", "The networks, by a hair", "The usual for the month, twelve numbers without any training"]}
          nudge="Locked in. Switch the lab to 3 months ahead."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Start with one month ahead and go through the five ways. Then do it with 3 and with 6 months. Which way gets better in the ranking the further you look ahead? Look at the picture for &ldquo;the same as now&rdquo;: what&rsquo;s wrong with it, although it has the right shape?</>}
          insight={<>One month ahead, the one-number formula misses by 0.47 degrees and the network by 0.46, which is the same. Three months ahead, &ldquo;the usual for the month&rdquo; is best with 0.77, and the network misses by 0.91. &ldquo;The same as now&rdquo; copies the true curve exactly, only too late. That&rsquo;s the picture to be afraid of: it looks wonderful and forecasts nothing.</>}
        >
          <SeaLab />
        </LabFrame>

        <h2>The whole table</h2>
        <Facts
          head={["Typical miss in degrees", "1 month", "3 months", "6 months"]}
          nums={[1, 2, 3]}
          rows={WAYS.map(([k, name]) => [name, ...["1", "3", "6"].map((h) => N[h][k].toFixed(2))])}
        />
        <p>
          (For the networks, it&rsquo;s the mean of five starts. Their size and training time were chosen on 1990 to 1999, never on the test years.)
        </p>
        <p>
          One month ahead, four rows lie so close together that the starts of the networks differ more than the rows do. A formula with <em>one</em> learned number is as good as a trained network. Three months ahead, the usual for the month beats everybody, and after half a year the networks are a quarter worse than it.
        </p>
        <p>
          Why do the networks lose? They have about 600 examples, one for each month. That&rsquo;s tiny. And the few strong El Ni&ntilde;os among them teach a lesson that doesn&rsquo;t hold for the quieter years after 2000. The twelve means can&rsquo;t learn anything wrong, because they learn hardly anything.
        </p>

        <CodeBlock setup="" fromScratch={codeSea} />
        <CodeOutput>{outSea}</CodeOutput>
        <p>Here it is with two years, small enough to check. Notice that the winner depends on the year: 2000 was much like 1999, so &ldquo;last year&rdquo; is hard to beat. In the full test, it isn&rsquo;t.</p>

        <h2>Three rules for every forecast</h2>
        <ol>
          <li><strong>The past teaches, the future tests.</strong> Split by time, never at random. With a random split, the network sees the month before <em>and</em> the month after each test month, and filling a gap is easy.</li>
          <li><strong>Name the rival in the same sentence.</strong> &ldquo;Our network misses by 0.91 degrees&rdquo; says nothing. &ldquo;The usual for the month misses by 0.77&rdquo; says everything.</li>
          <li><strong>Say how far ahead.</strong> A method that wins for tomorrow can lose for next month.</li>
        </ol>

        <h2>So when do networks win at forecasting?</h2>
        <p>
          When there are <em>many</em> series that resemble each other. A chain with 3,000 shops and 50,000 products has millions of short histories, and one network can learn from all of them what happens before a holiday. When many other things are known in advance, such as prices, weather and campaigns. And when the rhythm is complicated and there&rsquo;s a lot of it, as in speech or heartbeats. One lonely series with 600 values is the home ground of the napkin.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>A colleague shows a chart in which the forecast follows the true share price almost perfectly. What do you look for first?</>,
            options: ["Whether the forecast is the true curve moved by one step", "How many layers the network has", "Whether the colours are right"],
            answer: 0,
            explain: <>&ldquo;The same as now&rdquo; gives exactly this picture. Ask for the error of the lazy forecast on the same days. In most of these charts, it&rsquo;s the same or smaller.</>,
          }]}
        />

        <Callout color={BLUE} title="The lazy rival has a name">
          <p style={{ marginBottom: 0 }}>
            Forecasters call &ldquo;the same as now&rdquo; the <em>naive forecast</em> and &ldquo;the same as a season ago&rdquo; the <em>seasonal naive forecast</em>. A good way to report an error is as a share of theirs. Below 1, you&rsquo;ve earned your money.
          </p>
        </Callout>

        <Backlinks items={[{ label: "The line and its error", href: "/learn/linear-regression" }, { label: "Splitting data without leaks", href: "/learn/model-selection" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/stacking", label: "Stacking layers, and dropout" }} next={{ href: "/learn/recurrent-networks/reader-and-writer", label: "A reader and a writer" }} />
    </article>
  );
}
