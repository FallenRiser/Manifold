import { DecisionPoint } from "@/components/DecisionPoint";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { BankPanel } from "@/components/figures/BankPanel";
import { AnalystQuestion, TransferBox } from "@/components/capstone/pedagogy";

export const metadata = {
  title: "Transfer test II · Bank marketing (far) — Manifold",
  description:
    "The last graduation: 41,188 phone calls from a Portuguese bank. One column already knows the answer, the calls have an order, and most features aren't numbers. Find the traps before the model does.",
};

const BANK = "var(--good)";

export default function TransferFarPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "Act 6 · Transfer test"]}
        title={<>Transfer test II · Bank marketing (far)</>}
        intro={<>No sky this time. A bank rings its customers to sell them a savings product, and wants to know whom to ring first. You’ve never worked in a bank. Good.</>}
      />

      <div className="lesson">
        <BankPanel>
          <div style={{ fontSize: 14, color: "var(--bank-accent)", fontWeight: 700, marginBottom: 8 }}>The dataset: Bank Marketing</div>
          <div style={{ fontSize: 16.5, lineHeight: 1.6, color: "var(--bank-ink)", maxWidth: "54ch" }}>
            41,188 calls by a Portuguese bank, in order of date, from May 2008 to November 2010. The label: did the customer{" "}
            <strong>say yes</strong>? About 11% did. Twenty columns, among them <em>age</em>, <em>job</em>,{" "}
            <em>education</em>, <em>month</em>, <em>duration</em> (the length of the call in seconds),{" "}
            <em>campaign</em> (how often they were rung this time), the result of the last campaign, and five figures about
            the economy.
          </div>
          <div style={{ fontSize: 13.5, color: "var(--bank-faint)", marginTop: 12 }}>From the UCI Machine Learning Repository, by Sérgio Moro and colleagues.</div>
        </BankPanel>

        <AnalystQuestion>Can I do this in a field I know nothing about, with a trap I’ve never seen?</AnalystQuestion>

        <h2>Five decisions before you fit anything</h2>
        <DecisionPoint
          accent={BANK}
          question={<><strong>The trap.</strong> One of the columns will give you a wonderful score and a useless model. Which one?</>}
          options={[
            { label: "age", verdict: "miss", response: <>The bank knows a customer’s age before it dials. There’s nothing wrong with it.</> },
            { label: "duration", verdict: "best", response: <>You only know how long a call lasted when it’s <em>over</em>, and by then you also know the answer. People who say yes stay on the line to sort it out. The data’s own notes say to throw this column away if you want a realistic model. It takes two minutes to read them.</> },
            { label: "the result of the last campaign", verdict: "close", response: <>It’s a strong column, so it’s right to be suspicious. But that campaign was over long before this call. You’d have the number on the day.</> },
          ]}
        />
        <DecisionPoint
          accent={BANK}
          question={<><strong>The split.</strong> There’s no customer number, and the calls are in order of date. How do you hold some back?</>}
          options={[
            { label: "At random, keeping the share of yes equal", verdict: "miss", response: <>Then you train on calls from 2010 and test on calls from 2008. A financial crisis hit while these calls were being made, so the two aren’t the same world. In real life you never get to look ahead.</> },
            { label: "Train on the earlier calls, test on the later ones", verdict: "best", response: <>That’s how the model will be used: learn from the past, ring people tomorrow. The score will be lower than with a random split. The difference is what the future was worth.</> },
            { label: "By customer, as with the asteroids", verdict: "close", response: <>You’d like to, but the file doesn’t say who’s who. Time is the structure you can see, so use that one, and note the other.</> },
          ]}
        />
        <DecisionPoint
          accent={BANK}
          question={<><strong>New ground.</strong> <code>job</code> has values such as “admin.”, “student” and “retired”. A model wants numbers. What do you give it?</>}
          options={[
            { label: "admin. = 1, student = 2, retired = 3, and so on", verdict: "miss", response: <>Now you’ve told a linear model that retired is three times admin. It will believe you.</> },
            { label: "A yes-or-no column for each job", verdict: "best", response: <>It’s called one-hot encoding. No order is invented, and every job gets its own weight. The asteroids never needed this, because all of their features were numbers already.</> },
            { label: "Leave the column out", verdict: "close", response: <>It would work, and it may cost you something. Students and pensioners could well answer differently from everybody else. Check before you drop it.</> },
          ]}
        />
        <DecisionPoint
          accent={BANK}
          question={<><strong>The cost.</strong> The call centre can make 2,000 calls next week. Which number matters most?</>}
          options={[
            { label: "Accuracy at a cut-off of 0.5", verdict: "miss", response: <>With 11% saying yes, “nobody will” is right 89% of the time and sells nothing.</> },
            { label: "How many of the top 2,000 say yes", verdict: "best", response: <>That’s precision, at the point where the money runs out. The budget sets the cut-off, and the model only has to get the order right.</> },
            { label: "PR-AUC", verdict: "close", response: <>It’s good for choosing between models. But the manager will ask about the 2,000 calls, so have both.</> },
          ]}
        />
        <DecisionPoint
          accent={BANK}
          question={<><strong>The result.</strong> You left out <code>duration</code>, split by time, and your score has collapsed next to what others post online. What do you tell the bank?</>}
          options={[
            { label: "That you need more time to tune it", verdict: "miss", response: <>The gap isn’t a tuning problem. The other scores were made with a number that nobody has before the call.</> },
            { label: "Your score, the simple rule beside it, and why the others can’t be used", verdict: "best", response: <>“If we ring the people who said yes last time first, we get this many. With the model, we get this many more. The higher scores you’ve seen need to know how long the call will last.” That’s an honest result, and a manager can act on it.</> },
            { label: "Both scores, and let them choose", verdict: "miss", response: <>They’ll choose the big one, and find out what it’s worth in the first week.</> },
          ]}
        />

        <Callout color={BANK} title={<>If you got here, you can do this anywhere</>}>
          The asteroids had a leak in the split and a wrong row. The pulsars had a question the file couldn’t answer. The bank had
          a column from the future. Nobody can teach you all the traps. What you can keep is the habit of asking.
        </Callout>

        <TransferBox>
          Run it, then find a third dataset on your own, from your work or your hobby. Write what one row is on the first line.
          Everything else follows from there.
        </TransferBox>

        <PrevNext
          prev={{ href: "/learn/asteroid-hazard-capstone/transfer-near", label: "Transfer test I · Pulsars (near)" }}
          next={{ href: "/learn/asteroid-hazard-capstone", label: "Back to the capstone overview", lead: "" }}
        />
      </div>
    </article>
  );
}
