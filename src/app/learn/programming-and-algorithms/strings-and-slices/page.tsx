import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Snippet } from "@/components/Snippet";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { StringSliceLab } from "@/components/labs/StringSliceLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { STRING_PROBLEMS } from "@/content/algorithms/strings";

export const metadata = {
  title: "Strings and slices — Manifold",
  description:
    "Where a slice starts, where it stops and why the end isn't included. Steps and negative steps, strings that can't be changed, the methods worth knowing, and why “10” comes before “9”. With a lab, four worked examples and fourteen problems.",
};

const IRIS = "var(--c-code)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "9px 18px 9px 0", verticalAlign: "top", lineHeight: 1.6 };
const r = String.raw;

export default function StringsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Reading Python", "Beginner"]}
        title={<>Strings and slices</>}
        intro={<>Cut a ribbon at the 2 cm and the 7 cm mark and you&rsquo;re holding 5 cm. Nobody asks whether the 7 is included. Python slices work like the ruler, not like the ribbon.</>}
      />

      <div className="lesson">
        <h2>The numbers mark the cuts</h2>
        <p>
          <code>s[i]</code> is the letter at position <code>i</code>, counting from 0. A slice, <code>s[i:j]</code>, takes everything from cut <code>i</code> to cut <code>j</code>. So it has{" "}
          <M>{r`j - i`}</M> letters, and letter <code>j</code> isn&rsquo;t one of them. Two things follow at once:
        </p>
        <ul>
          <li><code>s[:k]</code> is the first <code>k</code> letters and <code>s[k:]</code> is the rest. Put together, they&rsquo;re always <code>s</code> again.</li>
          <li>Negative numbers count from the end. <code>s[-1]</code> is the last letter, and <code>s[-3:]</code> is the last three.</li>
        </ul>
        <p>
          A third number is the step. <code>s[::2]</code> takes every second letter. With a negative step you walk backwards: start on the first number, and stop before you reach the second. Leave
          them out and it starts at the end, so <code>s[::-1]</code> is <code>s</code> reversed.
        </p>

        <PredictPrompt
          accent={IRIS}
          prompt={<>In <code>s = &quot;ALGORITHM&quot;</code> the letters have positions 0 to 8. What is <code>s[7:2:-2]</code>?</>}
          options={["HIO", "OIH", "HTIRO", "an empty string"]}
          nudge="Locked in. Set the three sliders to 7, 2 and −2."
        />

        <LabFrame
          accent={IRIS}
          tryThis={<>Slide the stop past the end of the word, then below the start. Then make the step negative <em>without</em> touching the other two. What do you get, and how do you fix it?</>}
          insight={<>A slice never complains. Too far just means &ldquo;up to the end&rdquo;, and the wrong direction gives an empty string. So a slip with a slice doesn&rsquo;t crash. It quietly gives you
            nothing. When the step turns negative, the start has to be the larger one.</>}
        >
          <StringSliceLab accent={IRIS} />
        </LabFrame>

        <p>
          A single position is stricter. If <code>s</code> has 9 letters, <code>s[9]</code> is an error, while <code>s[9:]</code> is just empty. Everything here works on lists as well.
        </p>

        <h2>A string can&rsquo;t be changed</h2>
        <p>
          <code>s[0] = &quot;B&quot;</code> is an error. Every method that seems to change a string <strong>gives you a new one</strong> and leaves the old one alone. So <code>s.upper()</code> on a line
          by itself does nothing at all. You have to keep the result: <code>s = s.upper()</code>.
        </p>
        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 520 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>Write</th><th style={cell}>Get</th><th style={cell}>Worth knowing</th></tr>
            </thead>
            <tbody>
              {METHODS.map(([a, b, c], i) => (
                <tr key={a} style={i < METHODS.length - 1 ? { borderBottom: "1px solid var(--border)" } : undefined}><td style={cell}><code>{a}</code></td><td style={cell}><code>{b}</code></td><td style={cell}>{c}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Building a long string with <code>s += c</code> in a loop makes a new string every round. Collecting the pieces in a list and joining once at the end avoids all that copying.
        </p>

        <h2>Strings compare like words in a dictionary</h2>
        <p>
          Python compares the first letters. If they&rsquo;re equal it goes to the second, and so on. If one string runs out first, it&rsquo;s the smaller one. Letters are compared by their code
          number, and in that list the digits come first, then all the capitals, then all the small letters. So <code>&quot;Zoo&quot; &lt; &quot;apple&quot;</code>. <code>ord(&quot;a&quot;)</code> gives the
          code, 97, and <code>chr(97)</code> gives the letter back.
        </p>

        <Callout color={IRIS} title="“10” comes before “9”">
          <p style={{ marginBottom: 0 }}>
            As numbers, 9 is smaller. As strings, the first characters decide, and <code>&quot;1&quot;</code> comes before <code>&quot;9&quot;</code>. Numbers read from a file or typed by a user are strings
            until you convert them with <code>int</code> or <code>float</code>. Forget it and your sorted list starts 1, 10, 100, 2.
          </p>
        </Callout>

        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeStrings} />
        <CodeOutput>{outStrings}</CodeOutput>
        <p>
          The last line is an <strong>f-string</strong>. Inside the curly brackets, a colon introduces the format: <code>.3f</code> is three decimals, <code>&gt;6</code> means at the right of six
          places, and <code>03d</code> fills up with zeros.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="246, 678, 753"
          title="Three slices"
          technique="write the positions under the letters, then walk"
          given={<>What three numbers are printed? <Snippet>{w1}</Snippet></>}
          read={<>Every character is its own position, so the string is its own ruler.</>}
          plan={<>Turn negative numbers into positions first, by adding 10. Then walk from the start and stop before the stop.</>}
          steps={[
            { do: <>Every character is the number of its own position. That makes it easy to read off.</> },
            { do: <><strong><code>s[2:7:2]</code></strong> starts at 2, goes up in steps of 2, and stops before 7.</>, math: r`2, \; 4, \; 6` },
            { do: <><strong><code>s[-4:-1]</code>.</strong> A negative position counts from the end. With 10 characters, −4 is <M>{r`10 - 4 = 6`}</M>, and −1 is 9. So it’s <code>s[6:9]</code>: from 6, and stop before 9.</>, math: r`6, \; 7, \; 8` },
            { do: <><strong><code>s[7:2:-2]</code></strong> starts at 7, goes <em>down</em> in steps of 2, and stops before it reaches 2.</>, math: r`7, \; 5, \; 3` },
          ]}
          answer={<>246, 678 and 753.</>}
          check={<>Lengths: <M>{r`(7-2)/2`}</M> rounded up is 3, <M>{r`9 - 6 = 3`}</M>, and <M>{r`(7-2)/2`}</M> rounded up is 3 again.</>}
          trap={<>Taking the last slice as the first one reversed. Backwards from 7 lands on 7, 5, 3 and not on 6, 4, 2.</>}
        />

        <Worked
          n={2}
          verify="10, 100, 25, 9"
          title="Sorting numbers that are strings"
          technique="compare character by character; the shorter one wins a tie"
          given={<>In which order are the four printed? <Snippet>{w2}</Snippet></>}
          read={<>They look like numbers and they&rsquo;re in quotes. That&rsquo;s the question.</>}
          plan={<>Compare first characters. Where they tie, go to the second.</>}
          steps={[
            { do: <>They’re strings, because of the quotes. Strings are compared like words in a dictionary: first by the first character.</>, math: r`\texttt{"9"} \to 9, \quad \texttt{"10"} \to 1, \quad \texttt{"100"} \to 1, \quad \texttt{"25"} \to 2` },
            { do: <>The two that start with 1 come first, then “25”, and then “9”.</> },
            { do: <>Now compare “10” with “100”. The first two characters agree. Then “10” is over, and the shorter one comes first.</>, why: <>Like “car” and “card” in a dictionary.</> },
          ]}
          answer={<>10, 100, 25, 9.</>}
          check={<>With <code>key=int</code> it would be 9, 10, 25, 100.</>}
          trap={<>Sorting them as numbers without noticing the quotes.</>}
        />

        <Worked
          n={3}
          verify="202403, 3034, 6"
          title="Which lines did anything?"
          technique="a method changes nothing unless you keep its result"
          given={<>What three numbers are printed? <Snippet>{w3}</Snippet></>}
          read={<>Two calls of <code>replace</code>. One result is kept and one isn&rsquo;t.</>}
          plan={<>Follow the two names. Ignore any line that throws its result away.</>}
          steps={[
            { do: <>A string can’t be changed. <code>replace</code> always makes a new one. So ask of every line: is the new string kept?</>, why: <><Snippet>{"s = \"2024\"\nt = s.replace(\"2\", \"3\")     # kept as t: \"3034\"     s: \"2024\"\ns.replace(\"0\", \"9\")         # not kept              s: \"2024\""}</Snippet></> },
            { do: <><code>t[1:3]</code> takes the positions 1 and 2 of “3034”. That’s “03”. It’s put behind <code>s</code>.</>, why: <><Snippet>{"s += t[1:3]                 # s: \"202403\""}</Snippet></> },
            { do: <>It prints <code>s</code>, <code>t</code> and the length of <code>s</code>: 202403, 3034 and 6.</> },
          ]}
          answer={<>202403, 3034 and 6.</>}
          check={<>With strings, <code>+</code> puts them side by side. If they were numbers it would have added.</>}
          trap={<>Using the 9 from the third line anywhere.</>}
        />

        <Worked
          n={4}
          verify="55, 10"
          title="How many slices are there?"
          technique="a slice is a choice of two cuts"
          given={<>A string has 10 letters. How many choices of <code>i &lt; j</code> give a slice <code>s[i:j]</code> with at least one letter? If all ten letters are the same, how many
            <em> different</em> strings do those slices make?</>}
          read={<>First count pairs of cuts. Then count results, where many pairs may give the same one.</>}
          plan={<>There are 11 cuts, 0 to 10. For the second part, ask what a slice of <code>AAAAAAAAAA</code> depends on.</>}
          parts={[
            {
              title: <>The slices</>,
              steps: [
                { do: <>A slice is fixed by two cuts. With 10 letters there are 11 places for a cut: before the first letter, between two letters, and after the last.</> },
                { do: <>Choose two different ones. The smaller is <code>i</code>, and the larger is <code>j</code>.</>, math: r`\binom{11}{2} = \frac{11 \cdot 10}{2} = 55` },
              ],
              so: <>55</>,
            },
            {
              title: <>Different strings</>,
              steps: [
                { do: <>If all letters are the same, you can’t see where a slice comes from. Only its length matters, and that runs from 1 to 10.</> },
              ],
              so: <>10</>,
            },
          ]}
          answer={<>55 slices, but only 10 different strings.</>}
          check={<>By length: ten slices of one letter, nine of two, …, one of ten. <M>{r`10 + 9 + \cdots + 1 = 55`}</M>.</>}
          trap={<>Counting pairs of <em>letters</em>, <M>{r`\binom{10}{2} = 45`}</M>. That misses the ten slices with a single letter.</>}
        />

        <Proof title="how long is s[a:b:k]?" color={IRIS}>
          <p>
            Take <M>{r`a < b`}</M>, both inside the string, and a step <M>{r`k > 0`}</M>. The positions are <M>{r`a,\ a + k,\ a + 2k, \ldots`}</M> for as long as they stay below <M>b</M>. Position{" "}
            <M>{r`a + mk`}</M> is taken when
          </p>
          <MathBlock>{r`a + mk < b \iff m < \frac{b - a}{k}.`}</MathBlock>
          <p>
            The whole numbers from 0 up to but not including <M>{r`(b-a)/k`}</M> are <M>{r`\lceil (b-a)/k \rceil`}</M> many. So
          </p>
          <MathBlock>{r`\text{length} = \left\lceil \frac{b-a}{k} \right\rceil.`}</MathBlock>
          <p>
            Walking backwards with step <M>{r`-k`}</M> from <M>a</M> down to but not including <M>b</M> is the same count with <M>{r`a - b`}</M> on top. And <code>range(a, b, k)</code> has exactly the
            same length, because it follows the same rule. That&rsquo;s why loops and slices can be counted in the same way.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          The strings here are too long to write out. Say what one step does to the length, or to a position, or to the number of 1s, and then do that many times over at once.
        </p>
        <Practice accent={IRIS} problems={STRING_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/operators-and-truth", label: "Operators and truth" }}
          next={{ href: "/learn/programming-and-algorithms/lists-sets-and-dictionaries", label: "Lists, sets and dictionaries" }}
        />
        <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
          Lowercase, strip, split, count: that&rsquo;s the first step of most text classifiers.{" "}
          <Link href="/learn/naive-bayes/naive-bayes-for-text" style={link}>Naive Bayes for text</Link> starts there.
        </p>
      </div>
    </article>
  );
}

const METHODS = [
  ["\"a,b,,c\".split(\",\")", "['a', 'b', '', 'c']", "Two commas in a row leave an empty piece. split() with nothing inside cuts at any stretch of spaces"],
  ["\"-\".join([\"a\", \"b\"])", "\"a-b\"", "The glue comes first, the pieces inside"],
  ["\"banana\".find(\"na\")", "2", "The first place, or −1 if it isn’t there"],
  ["\"banana\".count(\"ana\")", "1", "Matches may not overlap"],
  ["\"banana\".replace(\"a\", \"o\")", "\"bonono\"", "All of them, unless you give a number"],
  ["\"  hi \".strip()", "\"hi\"", "Only the ends, never the middle"],
  ["\"42\".isdigit()", "True", "False for \"-42\" and \"4.2\""],
];

const w1 = `s = "0123456789"
print(s[2:7:2], s[-4:-1], s[7:2:-2])`;

const w2 = `print(*sorted(["9", "10", "100", "25"]))`;

const w3 = `s = "2024"
t = s.replace("2", "3")
s.replace("0", "9")
s += t[1:3]
print(s, t, len(s))`;

const codeStrings = `s = "ALGORITHM"
print(s[2:5], s[:3], s[-3:], s[::2], s[::-1])
print(s[:4] + s[4:] == s, repr(s[5:2]), repr(s[20:]))

line = "  name, age ,city "
print([w.strip() for w in line.split(",")], "-".join("abc"))
print("Zoo" < "apple", "10" < "9", ord("a"), chr(ord("a") + 3))
print(f"{2 / 3:.3f}|{42:>6}|{'left':<6}|{7:03d}")`;

const outStrings = `GOR ALG THM AGRTM MHTIROGLA
True '' ''
['name', 'age', 'city'] a-b-c
True True 97 d
0.667|    42|left  |007`;
