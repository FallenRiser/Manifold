import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/deskFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { ThirtyDaysLab } from "@/components/labs/ThirtyDaysLab";
import { Letter, Redirect, RuleStamp } from "@/components/capstone/postoffice";

export const metadata = {
  title: "New forms — Manifold",
  description:
    "Monitoring without labels: a printed frame ruins the crop on day 16, accuracy falls from 97% to under 40%, and the size of the crop gives it away the same day. Control bands from calm days, what to watch, and what to do when the alarm rings.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/worked-on-my-desk-capstone";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type A = { from: number; to: number; alarm: number };
const W = facts.watch as unknown as { days: [number, number, number, number, number[]][]; size: A; unsure: A; right: A; "with the frame": number; "frame cut away": number };
const mean = (a: number, b: number, k: number) => W.days.slice(a, b).reduce((s, d) => s + (d[k] as number), 0) / (b - a);
const codeBand = `import numpy as np

rng = np.random.default_rng(1)
size = np.r_[rng.normal(0.64, 0.012, 15), rng.normal(0.88, 0.003, 5)]          # mean size of the crop on each day
calm = size[:15]
low, high = calm.mean() - 3 * calm.std(ddof=1), calm.mean() + 3 * calm.std(ddof=1)
print(f"usual range from 15 calm days: {low:.3f} to {high:.3f}")
for day, v in enumerate(size, 1):
    if not low <= v <= high: print(f"day {day}: {v:.3f}  -> call somebody"); break

print("\\nHow often does the alarm ring for nothing, if you watch many numbers? (three spreads, 365 days)")
for numbers in [1, 10, 100]:
    print(f"   {numbers:3} numbers: about {365 * numbers * 0.0027:5.1f} false alarms a year")`;
const outBand = `usual range from 15 calm days: 0.619 to 0.664
day 16: 0.882  -> call somebody

How often does the alarm ring for nothing, if you watch many numbers? (three spreads, 365 days)
     1 numbers: about   1.0 false alarms a year
    10 numbers: about   9.9 false alarms a year
   100 numbers: about  98.6 false alarms a year`;

export default function NewFormsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "After the first week"]}
        title={<>New forms</>}
        intro={<>For two weeks, everything has gone well. On day 16, the office prints prettier forms, with a fine frame around every field. Nobody thinks of telling you.</>}
      />

      <div className="lesson">
        <Letter act={5} page={20}>How would you have noticed it on the same day?</Letter>
        <h2>What a frame does</h2>
        <p>
          The frame is printed, dark, and two pixels thick. For a person, it&rsquo;s a help. For our crop, it&rsquo;s <strong>ink</strong>. It cuts out whatever lies between the outermost dark points, and that&rsquo;s now always the frame. The digit sits inside it, small and lost, and the frame itself fills the edges with ink where there has never been any.
        </p>
        <p>The program runs on without a murmur. Every letter gets a code. {share(W["with the frame"])} of the digits are right.</p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>You don&rsquo;t know the right answers, since nobody checks the letters. Can you still notice on day 16 itself that something&rsquo;s wrong?</>}
          options={["No, only when complaints come in", "Yes, if you watch the input", "Only with a second, better network"]}
          nudge="Locked in. The lab runs through the thirty days."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Set the day to 15, then go on slowly. Compare the three curves: which one leaves its green band on day 16? Watch the bars below as well: what does the machine answer all of a sudden?</>}
          insight={<>All three curves leave the band on the same day. But you&rsquo;ll only ever see the third one weeks later, when the first complaints have been counted. The first two are there in the evening. And the small bars tell the same story once more: suddenly nearly half of all the answers are 4s again, just as on the first day.</>}
        >
          <ThirtyDaysLab />
        </LabFrame>

        <h2>Four kinds of things to watch</h2>
        <Facts
          head={["What", "Here", "When do you have it?"]}
          rows={[
            ["the input", `size of the crop: ${mean(0, 15, 1).toFixed(2)} before, ${mean(15, 30, 1).toFixed(2)} after`, "at once"],
            ["the certainty", `unsure answers: ${share(mean(0, 15, 2))} before, ${share(mean(15, 30, 2))} after`, "at once"],
            ["the answers", "how often each digit is named", "at once"],
            ["the truth", `right: ${share(mean(0, 15, 3))} before, ${share(mean(15, 30, 3))} after`, "weeks later, or never"],
          ]}
        />
        <p>
          You see that the certainty helped here, but don&rsquo;t rely on it: with rows and columns swapped, it <Link href={`${R}/nine-slips`} style={link}>went up</Link>. The input is the most honest witness.
        </p>

        <h2>Where does the band come from?</h2>
        <CodeBlock setup={""} fromScratch={codeBand} />
        <CodeOutput>{outBand}</CodeOutput>
        <p>
          Take two quiet weeks, work out the mean and the spread of the daily values, and allow three spreads up and down. That&rsquo;s a hundred years old and comes from factories. But look at the last lines: if you watch a hundred numbers, there&rsquo;s a false alarm every three or four days. Then nobody looks any more. So: <strong>a few numbers, chosen well</strong>. For us, three are enough.
        </p>

        <h2>And then?</h2>
        <p>
          An alarm without a plan is only noise. Ours says: from now on, <em>all</em> letters go to a person, until somebody has looked at ten fields. Somebody looks, sees the frame, and cuts away the outer edge of each field before cropping. One line. After that: {share(W["frame cut away"])}.
        </p>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>In December, the share of unsure answers rises from 7% to 14%, slowly, over three weeks. The size of the crop stays the same. What do you suspect?</>,
            options: ["The scanner is broken", "Other people are writing, for example many who write only at Christmas. Collect a hundred digits and see", "Nothing, it’s within the normal range"],
            answer: 1,
            explain: <>A sudden jump points to the door, a slow drift to the people. As in act 3, the remedy is then: look at the worst cases, collect, train again.</>,
          }]}
        />

        <Redirect>Which three numbers of your <em>input</em> could you write down every evening? Do you know their usual range? If not, begin today. In two weeks, you&rsquo;ll have your band.</Redirect>
        <RuleStamp page="new-forms" />
      </div>

      <PrevNext prev={{ href: "/learn/worked-on-my-desk-capstone/six-digits", label: "Six digits, one threshold" }} next={{ href: "/learn/worked-on-my-desk-capstone/the-handover", label: "The handover" }} />
    </article>
  );
}
