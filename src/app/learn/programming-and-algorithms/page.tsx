import Link from "next/link";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Snippet } from "@/components/Snippet";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { TraceLab } from "@/components/labs/TraceLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { NAMES_PROBLEMS } from "@/content/algorithms/names";

const r = String.raw;
export const metadata = {
  title: "Names and what they point to — Manifold",
  description:
    "Why changing one list can change another, why a function can alter your data without returning anything, and why a default argument remembers. The one picture that explains all three, with a lab that steps through real Python, four worked examples and fourteen problems.",
};

const IRIS = "var(--c-code)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function NamesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Reading Python", "Beginner"]}
        title={<>Names and what they point to</>}
        intro={<>You pass a list to a function. It returns nothing, yet your list has changed. Nobody warned you. One picture explains
          why, and most &ldquo;what does this print?&rdquo; questions come down to it.</>}
      />

      <div className="lesson">
        <h2>A name is a label, not a box</h2>
        <p>
          It&rsquo;s tempting to imagine that <code>a = [1, 2]</code> puts a list <em>inside</em> <code>a</code>. It doesn&rsquo;t. Python
          makes the list somewhere in memory and ties the label <code>a</code> to it. Then <code>b = a</code> ties a second label to the{" "}
          <em>same</em> list.
        </p>
        <p>
          So here&rsquo;s the rule that everything else follows from: <strong>an assignment never copies. It points a name at an
          object.</strong>
        </p>

        <PredictPrompt
          accent={IRIS}
          prompt={<><code>a = [1, 2]</code>, then <code>b = a</code>, then <code>c = a[:]</code>. You append 3 to <code>b</code> and 9 to{" "}
            <code>c</code>. What is <code>a</code> now?</>}
          options={["[1, 2]", "[1, 2, 3]", "[1, 2, 9]", "[1, 2, 3, 9]"]}
          nudge="Locked in. Step through “Two names, one list” and count the boxes."
        />

        <LabFrame
          accent={IRIS}
          tryThis={<>Step slowly and watch the arrows, not the values. In each program, find the moment when two arrows reach the same
            box, or when an arrow leaves one box for another.</>}
          insight={<>There are only two things a line can do. It can move an arrow (<code>x = …</code>), which nobody else notices. Or it can
            change a box (<code>x.append</code>, <code>x[0] = …</code>), which everyone pointing at it sees. Ask which one it is and the output
            follows.</>}
        >
          <TraceLab cases={["alias", "argument", "default", "grid"]} accent={IRIS} />
        </LabFrame>

        <h2>Some objects can change and some can&rsquo;t</h2>
        <p>
          Lists, dictionaries and sets are <strong>mutable</strong>: you can change them in place. Numbers, strings, booleans and tuples
          are <strong>immutable</strong>. You can&rsquo;t change the 5, you can only point the name at a 6.
        </p>
        <p>
          Sharing is harmless for things that can&rsquo;t change. That&rsquo;s why <code>y = x</code> with numbers behaves the way
          you&rsquo;d hope, and the same line with lists surprises people.
        </p>
        <p>
          One operator hides the difference. <code>n += 1</code> builds a new number and moves the arrow. <code>items += [1]</code> extends
          the list in place. Same symbol, opposite effect on anyone else pointing there.
        </p>

        <h2>Equal is not the same as identical</h2>
        <p>
          <code>a == b</code> asks whether two objects hold equal values. <code>a is b</code> asks whether they&rsquo;re one object. Two
          lists typed out separately can be equal and still be different boxes.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeSame} />
        <CodeOutput>{outSame}</CodeOutput>
        <p>
          The last two lines are the ones to remember. A slice makes a new outer list, but the inner lists are still shared. That&rsquo;s a{" "}
          <strong>shallow copy</strong>. For a full copy, use <code>copy.deepcopy</code>.
        </p>

        <Callout color={IRIS} title="The copied row">
          <p style={{ marginBottom: 0 }}>
            <code>[[0] * 3] * 3</code> looks like a 3 by 3 grid. It&rsquo;s one row with three arrows to it, so writing in one row writes in all of
            them. Build grids with <code>[[0] * 3 for _ in range(3)]</code>, which makes a new row each time round.
          </p>
        </Callout>

        <h2>Passing something to a function is an assignment</h2>
        <p>
          When you call <code>update(score, box)</code>, the function&rsquo;s own names <code>n</code> and <code>items</code> are pointed at your
          objects. No copies. So inside the function:
        </p>
        <ul>
          <li><code>items.append(1)</code> changes your list. You&rsquo;ll see it when the function is done.</li>
          <li><code>items = [&quot;new&quot;]</code> moves the function&rsquo;s arrow. Your list never hears about it.</li>
        </ul>

        <h2>A default value is made once</h2>
        <p>
          The expression after <code>=</code> in <code>def count(word, seen={"{}"})</code> runs a single time, when Python reads the{" "}
          <code>def</code>. Every call that leaves <code>seen</code> out gets that one dictionary, still holding whatever earlier calls put
          there. The usual cure is to default to <code>None</code> and make the dictionary inside:
        </p>
        <Snippet>{`def count(word, seen=None):
    if seen is None:
        seen = {}`}</Snippet>

        <h2>How to trace on paper</h2>
        <p>
          Draw names on the left and boxes on the right. For each line, ask <em>arrow or box?</em> Cross out an old arrow when a name moves.
          Never copy a box unless the line builds something new: a slice, <code>list(…)</code>, <code>.copy()</code>, <code>+</code>, or a
          literal like <code>[1, 2]</code>. It feels slow for two lines and saves you by the fifth.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="3, 4, 0, 3"
          title="Which names share a box?"
          technique="= shares, + builds"
          given={<>What are the four numbers printed? <Snippet>{w1}</Snippet></>}
          read={<>Three names. The question is how many lists there are.</>}
          plan={<>Go through the first three lines only to count boxes. Then apply the changes to the right ones.</>}
          steps={[
            { do: <>Go through the first three lines, and count how many lists get built.</>, why: <><Snippet>{"x = [3, 1]        # list A: [3, 1]\ny = x             # no new list. y is another name for A\nz = x + [2]       # a + builds a new one. List B: [3, 1, 2]"}</Snippet>Two lists. <code>x</code> and <code>y</code> are two names for the same one.</> },
            { do: <>Now follow the two changes.</>, why: <><Snippet>{"y.append(4)       # list A: [3, 1, 4]\nz[0] = 0          # list B: [0, 1, 2]"}</Snippet></> },
            { do: <>Read the four answers off. <code>len(x)</code> and <code>x[-1]</code> ask about list A: it has 3 items, and the last is 4.</> },
            { do: <><code>z[0]</code> and <code>len(z)</code> ask about list B: 0, and 3 items.</> },
          ]}
          answer={<>3, 4, 0, 3.</>}
          check={<>Only one line mentions <code>x</code> after it&rsquo;s made, and only to read it. Any change you see in <code>x</code> has to have come
            through <code>y</code>.</>}
          trap={<>Thinking that <code>z</code> shares too, because it was made <em>from</em> <code>x</code>. <code>+</code> always builds.</>}
        />

        <Worked
          n={2}
          verify="2, 4"
          title="Append, then reassign"
          technique="find the line where the parameter lets go of the caller's object"
          given={<>What are the two numbers printed? <Snippet>{w2}</Snippet></>}
          read={<>One function, one list passed in, one list returned. Are they the same list?</>}
          plan={<>Follow <code>a</code>. Until it&rsquo;s reassigned it <em>is</em> the caller&rsquo;s list. After that it isn&rsquo;t.</>}
          steps={[
            { do: <>At the call, <code>a</code> becomes another name for the list <code>p</code>. Follow the lines.</>, why: <><Snippet>{"a.append(b)       # p and a: [0, 1]"}</Snippet></> },
            { do: <>The next line has a <code>+</code>. That builds a new list, and <code>a</code> moves over to it. <code>p</code> stays with the old one.</>, why: <><Snippet>{"a = a + [b]       # p: [0, 1]     a: [0, 1, 1]"}</Snippet></> },
            { do: <>The last append only changes the new list.</>, why: <><Snippet>{"a.append(b)       # p: [0, 1]     a: [0, 1, 1, 1]"}</Snippet></> },
            { do: <>The new list is returned and called <code>q</code>. So <code>p</code> has 2 items and <code>q</code> has 4.</> },
          ]}
          answer={<>2 and 4.</>}
          check={<>Swap the middle line for <code>a += [b]</code>. That extends in place, so there&rsquo;d be one list and both numbers would be 4.</>}
          trap={<>Assuming a function either changes its argument or doesn&rsquo;t. This one does, and then stops.</>}
        />

        <Worked
          n={3}
          verify="4, 6, 4"
          title="The average that won't reset"
          technique="a mutable default belongs to the function, not to the call"
          given={<>What are the three numbers printed? <Snippet>{w3}</Snippet></>}
          read={<>Three calls, and none of them passes <code>seen</code>.</>}
          plan={<>Keep one list for <code>seen</code> across all three calls, and write its state after each.</>}
          steps={[
            { do: <>The default list <code>[]</code> is made once, when Python reads the <code>def</code>. All calls without a second value share it.</> },
            { do: <>Write down that one list after every call.</>, why: <><Snippet>{"mean(4)     # seen: [4]\nmean(8)     # seen: [4, 8]\nmean(0)     # seen: [4, 8, 0]"}</Snippet></> },
            { do: <>Each call returns the sum of the list divided by its length.</>, math: r`\begin{aligned}\frac{4}{1} &= 4.0\\ \frac{4 + 8}{2} &= 6.0\\ \frac{4 + 8 + 0}{3} &= 4.0\end{aligned}` },
          ]}
          answer={<>4.0, 6.0 and 4.0.</>}
          check={<>With a fresh list each time you&rsquo;d get 4, 8 and 0, the inputs themselves.</>}
          trap={<>Reading <code>seen=[]</code> as &ldquo;start empty&rdquo;. It means &ldquo;start with this one list&rdquo;.</>}
        />

        <Worked
          n={4}
          verify="1, 3, 0"
          title="Looping over one row three times"
          technique="count the distinct objects a loop visits"
          given={<>What are the three numbers printed? <Snippet>{w4}</Snippet></>}
          read={<>It prints the last row, which was never mentioned by name.</>}
          plan={<>First decide how many rows really exist. Then the loop is easy.</>}
          steps={[
            { do: <>How many rows are there? <code>[[0] * 3] * 3</code> builds one row, and then puts the same row into the list three times.</>, why: <>One row, with three names: <code>board[0]</code>, <code>board[1]</code> and <code>board[2]</code>.</> },
            { do: <>Change its first entry.</>, why: <><Snippet>{"board[0][0] = 1     # the row: [1, 0, 0]"}</Snippet></> },
            { do: <>The loop runs three times. Each time, <code>r</code> is that same row, and its middle entry goes up by 1.</>, why: <><Snippet>{"r[1] += 1           # the row: [1, 1, 0]\nr[1] += 1           # the row: [1, 2, 0]\nr[1] += 1           # the row: [1, 3, 0]"}</Snippet></> },
            { do: <><code>board[2]</code> is the same row again. So it prints 1, 3 and 0.</> },
          ]}
          answer={<>1, 3 and 0.</>}
          check={<>Sum the grid as Python sees it: three arrows to a row that adds to 4, so 12. With three real rows it would be 1 + 3 = 4.</>}
          trap={<>Getting <code>[1, 1, 0]</code>: seeing that the rows are shared but forgetting that the loop still goes round three times.</>}
        />

        <Proof title="when 'is' surprises you" color={IRIS}>
          <p>
            Python is free to reuse an immutable object, because nobody could ever tell. The standard interpreter keeps the small integers
            from −5 to 256 ready-made, so <code>a = 256; b = 256; a is b</code> is <code>True</code>. For 257 typed at two separate prompts it&rsquo;s
            usually <code>False</code>.
          </p>
          <p>
            That&rsquo;s a detail of one interpreter, not a rule of the language. Never use <code>is</code> to compare numbers or strings. Use it
            for one thing: <code>x is None</code>. There&rsquo;s only one <code>None</code>, so the question makes sense.
          </p>
          <p>
            For mutable objects the rule is firm. Each time <code>[]</code>, <code>{"{}"}</code> or <code>[…]</code> is evaluated, a new object is
            made. That&rsquo;s why the comprehension builds different rows, and why a default, which is evaluated once, gives you only one.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          The last four look like long traces. Each is short if you first count how many <em>different</em> objects there are, and only then
          follow the changes.
        </p>
        <Practice accent={IRIS} problems={NAMES_PROBLEMS} />

        <PrevNext
          prev={{ href: "/map", label: "The map" }}
          next={{ href: "/learn/programming-and-algorithms/operators-and-truth", label: "Operators and truth" }}
        />
        <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
          New to reading code at all? Any <Link href="/learn/linear-regression/roll-downhill" style={link}>lesson with a Run button</Link> lets you
          press Edit, change a line and see what happens. That&rsquo;s the fastest way to settle a doubt.
        </p>
      </div>
    </article>
  );
}

const w1 = `x = [3, 1]
y = x
z = x + [2]
y.append(4)
z[0] = 0
print(len(x), x[-1], z[0], len(z))`;

const w2 = `def f(a, b):
    a.append(b)
    a = a + [b]
    a.append(b)
    return a

p = [0]
q = f(p, 1)
print(len(p), len(q))`;

const w3 = `def mean(v, seen=[]):
    seen.append(v)
    return sum(seen) / len(seen)

print(mean(4), mean(8), mean(0))`;

const w4 = `board = [[0] * 3] * 3
board[0][0] = 1
for r in board:
    r[1] += 1
print(board[2][0], board[2][1], board[2][2])`;

const codeSame = `a = [1, 2]
b = [1, 2]
print("equal", a == b, "  same object", a is b)

outer = [[1], [2]]
copy = outer[:]
print("outer copied", copy is not outer, "  inner copied", copy[0] is not outer[0])
copy[0].append(99)
print("original is now", outer)`;

const outSame = `equal True   same object False
outer copied True   inner copied False
original is now [[1, 99], [2]]`;
