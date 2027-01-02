import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { M, MathBlock } from "@/components/Math";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/secondFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { SameMistakesLab } from "@/components/labs/SameMistakesLab";

export const metadata = {
  title: "Same mistakes, another R² — Manifold",
  description:
    "R² compares your model with the average of the rows you test it on. So the same model with the same misses gets 0.88 on a mixed set of houses and 0.02 on similar ones. What the number really tells you, and when you may compare two of them.",
};

const TEAL = "var(--c-metrics)";
const R = "/learn/evaluation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const S = facts.spread as unknown as Record<string, [number, number]> & { "off by 30": number };
const ROWS = ["all sizes", "80 to 160", "100 to 140", "115 to 125"];
const all = S["all sizes"], few = S["100 to 140"];

export default function SameMistakesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Evaluation & metrics", "Practitioner"]}
        title={<>Same mistakes, another R²</>}
        intro={<>Your colleague&rsquo;s model has an R² of 0.88. Yours has 0.31. Yours is exactly as good. How can that be?</>}
      />

      <div className="lesson">
        <h2>First, a reminder</h2>
        <p>
          R² asks how much smaller your misses are than those of the laziest rival, who always says the average:
        </p>
        <MathBlock>{r`R^2 = 1 - \frac{\text{your squared misses, added up}}{\text{the squared misses of the average, added up}}`}</MathBlock>
        <p>
          Where the formula comes from, and why it never goes down when you add a useless column, is on <Link href="/learn/linear-regression/r-squared-and-adjusted" style={link}>R² and adjusted R²</Link>. Here you&rsquo;ll see the part that surprises people later: <strong>the rival isn&rsquo;t always equally good.</strong>
        </p>

        <PredictPrompt
          accent={TEAL}
          prompt={<>A model predicts house prices and is off by about 38 thousand, for small and large houses alike. You test it on all houses first, and then only on houses between 100 and 140 square metres. What happens to R²?</>}
          options={["It stays the same, the misses are the same", "It goes up, similar houses are easier", "It drops a lot"]}
          nudge="Locked in. Make the range narrower in the lab and watch the last tile."
        />
        <LabFrame
          accent={TEAL}
          tryThis={<>Start with all houses. Then make the range narrower, step by step. Watch the first tile and the third. Which one changes?</>}
          insight={<>The model misses by roughly the same amount all the time. But among similar houses, the average is already a good guess. The dashed rival gets better, the lead of the model shrinks, and R² falls towards zero. Nothing about the model has changed.</>}
        >
          <SameMistakesLab />
        </LabFrame>
        <p>Ninety houses have their luck, so here it is with 200,000:</p>
        <Facts
          head={["Tested on houses of", "The model misses by", "R²"]}
          nums={[1, 2]}
          rows={ROWS.map((k) => [k === "all sizes" ? "all sizes, 40 to 200 m²" : `${k} m²`, `${S[k][0].toFixed(0)} thousand`, S[k][1].toFixed(2)])}
        />

        <h2>What the number does tell you</h2>
        <p>
          Take 1 minus R², and then the root. That&rsquo;s how large your misses are compared with those of the average:
        </p>
        <Facts
          head={["R²", "1 − R²", "Its root", "In words"]}
          nums={[0, 1, 2]}
          rows={[
            ["0.99", "0.01", "0.10", "a tenth of the rival’s misses"],
            ["0.88", "0.12", "0.35", "about a third"],
            ["0.75", "0.25", "0.50", "half"],
            ["0.50", "0.50", "0.71", "still 71% as large"],
            ["0.31", "0.69", "0.83", "only a sixth smaller"],
          ]}
        />
        <p>
          So an R² of 0.5 sounds like &ldquo;half right&rdquo;, and it means that your misses are 29% smaller than if you&rsquo;d never looked at the house.
        </p>

        <h2>Below zero</h2>
        <p>
          On new rows, R² can be negative. Say your model is 30 thousand too high everywhere, because prices have fallen since you trained it. For houses between 100 and 140 square metres, R² is then {S["off by 30"].toFixed(2).replace("-", "−")}. The lazy rival, who only knows today&rsquo;s average, beats you. On the training rows this can&rsquo;t happen to a line with an intercept, because it could always have copied the average.
        </p>

        <h2>Is the average the right rival at all?</h2>
        <p>
          You forecast tomorrow&rsquo;s temperature and get an R² of 0.93. Great? The average it&rsquo;s compared with is the average of the whole year. In January, that&rsquo;s a silly guess, and anybody beats it. The honest rival is &ldquo;<Link href="/learn/recurrent-networks/numbers-over-time" style={link}>the same as today</Link>&rdquo;. Whenever your rows have a season or a trend, compare with that instead.
        </p>

        <Callout color={TEAL} title={<>When may you compare two R²?</>}>
          Only when both were measured on the <strong>same rows</strong>. Then the rival is the same, and the larger one is better. Between two towns, two years or two papers, compare the misses in real units, such as {all[0].toFixed(0)} thousand here, and say what the average alone would miss by.
        </Callout>

        <Quiz
          accent={TEAL}
          questions={[
            { q: "Model A: R² 0.9 on flats from 20 to 300 m². Model B: R² 0.4 on flats from 60 to 70 m². Which is better?", options: ["A", "B", "You can’t tell from this"], answer: 2, explain: "B was tested on flats that are nearly alike, where the average is a strong rival. Test both on the same flats, or compare how far off they are in money." },
            { q: "The average alone misses by 50, your model by 25 (both as RMSE). What’s your R²?", options: ["0.50", "0.75", "0.25"], answer: 1, explain: "Your misses are half as large, so their squares are a quarter: (25/50)² = 0.25. And 1 − 0.25 = 0.75." },
            { q: "On new rows, R² is −0.2. What does that mean?", options: ["A bug, R² can’t be negative", "The model is worse than always saying the average of these rows", "The model predicts the opposite"], answer: 1, explain: "Your squared misses add up to 1.2 times those of the average. It happens when the world has shifted since training, or when the model learned noise." },
          ]}
        />
        <Backlinks label="More on this" items={[{ label: "R² and adjusted R²", href: "/learn/linear-regression/r-squared-and-adjusted" }, { label: "Start with a baseline", href: "/learn/data-workflow/start-with-a-baseline" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/evaluation/the-guess-each-error-wants", label: "The guess each error wants" }} next={{ href: "/learn/evaluation/by-hand", label: "Metrics by hand" }} />
    </article>
  );
}
