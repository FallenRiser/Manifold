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
import { LookupLab } from "@/components/labs/LookupLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { OBJECT_PROBLEMS } from "@/content/algorithms/objects";

export const metadata = {
  title: "Classes and objects — Manifold",
  description:
    "An object is a bag of names with a link to its class, and one rule about where Python looks explains the rest: self, shared attributes, inheritance, super and operators of your own. With a lab, four worked examples and fourteen problems.",
};

const IRIS = "var(--c-code)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "9px 18px 9px 0", verticalAlign: "top", lineHeight: 1.6 };
const r = String.raw;

export default function ObjectsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Reading Python", "Core idea"]}
        title={<>Classes and objects</>}
        intro={<>At a bank, the rules for savings accounts are written down once. Your account holds only what&rsquo;s yours: a name and a balance. A class is the rule book. An object is one
          account.</>}
      />

      <div className="lesson">
        <h2>A bag of names, and a link to the rules</h2>
        <Snippet>{`class Account:
    def __init__(self, owner):
        self.owner = owner
        self.balance = 0
    def deposit(self, k):
        self.balance += k

a = Account("Ana")
a.deposit(50)`}</Snippet>
        <p>
          <code>Account(&quot;Ana&quot;)</code> does two things. It makes a new, empty object, and then it calls <code>__init__</code> to fill it. The object ends up as a bag with two names in it,{" "}
          <code>owner</code> and <code>balance</code>. The functions stay in the class.
        </p>
        <p>
          <code>self</code> is nothing magical. It&rsquo;s the first parameter, and Python fills it in for you: <code>a.deposit(50)</code> means <code>Account.deposit(a, 50)</code>. So inside a method,{" "}
          <code>self.balance</code> is the balance of whichever object stood in front of the dot.
        </p>

        <h2>The one rule: object, class, parents</h2>
        <p>When you <strong>read</strong> <code>a.x</code>, Python looks in three kinds of place and takes the first hit:</p>
        <ol>
          <li>the object&rsquo;s own bag</li>
          <li>its class</li>
          <li>the class&rsquo;s parent, then <em>its</em> parent, and so on</li>
        </ol>
        <p>When you <strong>write</strong> <code>a.x = 5</code>, there&rsquo;s no search. It always goes into the object&rsquo;s own bag.</p>

        <PredictPrompt
          accent={IRIS}
          prompt={<>A class says <code>legs = 4</code>. <code>a</code> and <code>b</code> are two objects of it. Now run <code>a.legs = 3</code> and then <code>Dog.legs = 5</code>. What are{" "}
            <code>a.legs</code> and <code>b.legs</code>?</>}
          options={["3 and 4", "3 and 5", "5 and 5", "3 and 3"]}
          nudge="Locked in. The lab has both lines as buttons."
        />

        <LabFrame
          accent={IRIS}
          tryThis={<>Look up <code>legs</code> for a and for b. Run the two lines and look again. Then choose <code>speak()</code>, and see where it finds the method and where it finds the sound.</>}
          insight={<>After <code>a.legs = 3</code> the search for <code>a</code> ends one step earlier, and the class can change as it likes. <code>b</code> has nothing of its own, so it sees 5. And{" "}
            <code>speak</code> is written in <code>Dog</code>, but <code>self</code> is still the puppy, so the search for <code>sound</code> starts at the puppy again and finds
            &ldquo;yip&rdquo;.</>}
        >
          <LookupLab accent={IRIS} />
        </LabFrame>

        <h2>Shared or not?</h2>
        <p>
          A name written directly in the class is <strong>shared</strong> by every object that has no such name of its own. That&rsquo;s useful for constants and for counting how many objects were made. It turns
          nasty with a list:
        </p>
        <ul>
          <li><code>self.size += 1</code> reads the shared value, adds 1, and <em>writes</em> into the object. From then on this object has its own <code>size</code>.</li>
          <li><code>self.members.append(x)</code> only <em>reads</em> <code>members</code>, finds the one in the class, and changes it. Everyone sees that.</li>
        </ul>
        <p>So lists and dictionaries that belong to one object have to be made in <code>__init__</code>.</p>

        <h2>Children: keep, replace or extend</h2>
        <p>
          <code>class Puppy(Dog)</code> makes <code>Dog</code> the parent. The child finds everything in the parent by the search rule. If it has a method with the same name, its own is found first, which is called{" "}
          <strong>overriding</strong>. To use the parent&rsquo;s version as well, call <code>super().name(…)</code>. If a child has its own <code>__init__</code>, the parent&rsquo;s doesn&rsquo;t run unless you
          call it like that.
        </p>
        <p>
          With two parents, <code>class D(B, C)</code>, the search goes from left to right: D, B, C. A grandparent that B and C share waits until both have been tried. <code>super()</code> means &ldquo;the next one
          in that line&rdquo;, so inside <code>B</code> it can lead to <code>C</code>.
        </p>

        <h2>Operators of your own</h2>
        <p>Names with two underscores on each side are called by Python itself:</p>
        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 440 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>You write</th><th style={cell}>Python calls</th></tr>
            </thead>
            <tbody>
              {SPECIAL.map(([a, b], i) => (
                <tr key={a} style={i < SPECIAL.length - 1 ? { borderBottom: "1px solid var(--border)" } : undefined}><td style={cell}><code>{a}</code></td><td style={cell}><code>{b}</code></td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeShapes} />
        <CodeOutput>{outShapes}</CodeOutput>
        <p>
          <code>__str__</code> is written once, in <code>Shape</code>, and prints the right area for each kind, because <code>self.area()</code> starts its search at the object.
        </p>

        <Callout color={IRIS} title="Two equal objects aren't equal until you say so">
          <p style={{ marginBottom: 0 }}>
            Without an <code>__eq__</code>, <code>a == b</code> asks whether they&rsquo;re the <em>same object</em>, just like <code>is</code>. Two points with the same x and y come out as different. Write{" "}
            <code>__eq__</code> to compare what&rsquo;s inside.
          </p>
        </Callout>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="9, 11, 2"
          title="Own numbers and a shared one"
          technique="keep one column per object and one for the class"
          given={<>What three numbers are printed? <Snippet>{w1}</Snippet></>}
          read={<><code>n</code> belongs to each object. <code>made</code> belongs to the class.</>}
          plan={<>Three columns: a, b and the class. Since <code>up</code> returns <code>self</code>, calls can be strung together.</>}
          steps={[
            { do: <>Making the two objects runs <code>__init__</code> twice. Each time, <code>n</code> is set for that object, and the class counts one more.</>, why: <><Snippet>{"a, b = Counter(5), Counter(10)     # a.n = 5   b.n = 10   made = 2"}</Snippet></> },
            { do: <><code>a.up().up(3)</code> starts with <code>a.up()</code>. No value is given, so <code>k</code> is 1.</>, why: <><Snippet>{"a.up()                             # a.n = 6"}</Snippet></> },
            { do: <>It returns <code>self</code>, and that’s <code>a</code> again. So <code>.up(3)</code> works on the same object.</>, why: <><Snippet>{"  .up(3)                           # a.n = 9"}</Snippet></> },
            { do: <>The last call changes the other object.</>, why: <><Snippet>{"b.up()                             # b.n = 11"}</Snippet></> },
            { do: <>It prints <code>a.n</code>, <code>b.n</code> and <code>Counter.made</code>: 9, 11 and 2.</> },
          ]}
          answer={<>9, 11 and 2.</>}
          check={<>The class was called twice, so <code>made</code> is 2, however often <code>up</code> was used.</>}
          trap={<>Expecting <code>a.up().up(3)</code> to work on a copy. There&rsquo;s one object.</>}
        />

        <Worked
          n={2}
          verify="3, 3, 2, 1, 0"
          title="The list everybody shares"
          technique="reading and changing finds the shared one; writing makes a private one"
          given={<>What five numbers are printed? <Snippet>{w2}</Snippet></>}
          read={<>Both <code>members</code> and <code>size</code> are written in the class. They behave differently.</>}
          plan={<>For each line of <code>add</code>, ask: does it write to <code>self.something</code>, or only read it?</>}
          parts={[
            {
              title: <>The list <code>members</code></>,
              steps: [
                { do: <>It’s written in the class, so there’s one list for everybody. <code>self.members.append(x)</code> only <em>reads</em> the name <code>members</code>, and finds that list.</> },
                { do: <>All three calls put a name into the same list: Ana, Bo and Cy.</> },
              ],
              so: <><code>len(a.members)</code> and <code>len(b.members)</code> are both 3.</>,
            },
            {
              title: <>The number <code>size</code></>,
              steps: [
                { do: <><code>self.size += 1</code> means <code>self.size = self.size + 1</code>. The right side reads 0 from the class. The left side then <em>writes</em> into the object.</> },
                { do: <>So from the first call on, each object has a <code>size</code> of its own. <code>a</code> was used twice, and <code>b</code> once.</> },
                { do: <>Nobody has written to the class itself.</> },
              ],
              so: <><code>Team.size</code> is still 0.</>,
            },
          ]}
          answer={<>3 3 2 1 0.</>}
          check={<>The sizes add to 3, the number of people. Only the lists are wrong for a team of its own.</>}
          trap={<>Answering 2 and 1 for the lengths. That&rsquo;s what the author wanted, and it needs <code>self.members = []</code> in <code>__init__</code>.</>}
        />

        <Worked
          n={3}
          verify="10, 30"
          title="Which f does the parent call?"
          technique="self stays the object; every self.name starts the search again"
          given={<>What two numbers are printed? <Snippet>{w3}</Snippet></>}
          read={<><code>g</code> is written only in <code>A</code>, and it calls <code>self.f()</code>.</>}
          plan={<>For each call, write down what kind of object <code>self</code> is. Then search from there.</>}
          parts={[
            {
              title: <>A().g()</>,
              steps: [
                { do: <>The object is an A. Its <code>g</code> asks for <code>self.f()</code>, and that’s the <code>f</code> of A. It returns 1.</>, math: r`10 \cdot 1 = 10` },
              ],
              so: <>10</>,
            },
            {
              title: <>B().g()</>,
              steps: [
                { do: <>B has no <code>g</code> of its own, so Python takes the one from A. But the object is still a B.</> },
                { do: <>So <code>self.f()</code> starts looking in B, and finds the <code>f</code> there. It returns 2 plus the result of <code>super().f()</code>, which is the <code>f</code> of A.</>, math: r`2 + 1 = 3` },
                { do: <>Back in <code>g</code>:</>, math: r`10 \cdot 3 = 30` },
              ],
              so: <>30</>,
            },
          ]}
          answer={<>10 and 30.</>}
          check={<>If the parent&rsquo;s code always used the parent&rsquo;s <code>f</code>, overriding would be pointless.</>}
          trap={<>Answering 10 twice, because <code>g</code> stands in <code>A</code>.</>}
        />

        <Worked
          n={4}
          verify="7, 0, 1, 0"
          title="Arithmetic with your own objects"
          technique="translate each operator into its method"
          given={<>What four numbers are printed? <Snippet>{w4}</Snippet></>}
          read={<>A small vector class with <code>+</code>, <code>*</code> and <code>==</code>.</>}
          plan={<>The operators keep their usual strength, so <code>b * 2</code> goes first. Each one makes a new object.</>}
          parts={[
            {
              title: <>The vector c</>,
              steps: [
                { do: <>Times is stronger than plus, so <code>b * 2</code> comes first. It calls <code>__mul__</code>.</>, math: r`(3, -1) \cdot 2 = (6, -2)` },
                { do: <>Then the plus calls <code>__add__</code>.</>, math: r`(1, 2) + (6, -2) = (7, 0)` },
              ],
              so: <><code>c.x</code> is 7 and <code>c.y</code> is 0.</>,
            },
            {
              title: <>a * 3 == V(3, 6)</>,
              steps: [
                { do: <>The left side is a new vector.</>, math: r`(1, 2) \cdot 3 = (3, 6)` },
                { do: <><code>==</code> calls <code>__eq__</code>, and that compares the numbers inside. They’re equal, and <code>int(True)</code> is 1.</> },
              ],
              so: <>1</>,
            },
            {
              title: <>a is V(1, 2)</>,
              steps: [
                { do: <><code>is</code> asks whether both sides are the same object. <code>V(1, 2)</code> has just been made, so it’s another one, even with the same numbers in it.</> },
              ],
              so: <>0</>,
            },
          ]}
          answer={<>7 0 1 0.</>}
          check={<>a and b haven&rsquo;t changed: all three methods return something new.</>}
          trap={<>Adding first and doubling afterwards, which gives (8, 2).</>}
        />

        <Proof title="the order Python searches in, exactly" color={IRIS}>
          <p>
            Every class carries a fixed list called its <strong>method resolution order</strong>: the class itself, then all its ancestors, in the order they&rsquo;re searched. You can print it with{" "}
            <code>D.__mro__</code>. It obeys two rules:
          </p>
          <ul>
            <li>a class always comes before its parents</li>
            <li>parents come in the order they&rsquo;re written in the brackets</li>
          </ul>
          <p>Take a diamond, where <code>B</code> and <code>C</code> both have the parent <code>A</code>, and <code>class D(B, C)</code>. The rules demand</p>
          <MathBlock>{r`D \prec B \prec C, \qquad B \prec A, \qquad C \prec A,`}</MathBlock>
          <p>
            and only one line-up of the four does that: D, B, C, A. So A comes last, although B is its child. If the rules contradict each other, Python refuses to make the class at all. It&rsquo;s a{" "}
            <Link href="/learn/programming-and-algorithms/topological-order" style={link}>topological order</Link> of the family tree.
          </p>
          <p>
            <code>super()</code> written in class <code>X</code> means: find X in the list <em>of the object&rsquo;s own class</em>, and go on from the next place. For a plain B object, the next one after B is A. For a
            D object it&rsquo;s C.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Which object is <code>self</code>, and where does the search start? Three of the four come down to that. The other asks you to turn a class into a recurrence and forget that it&rsquo;s about objects.
        </p>
        <Practice accent={IRIS} problems={OBJECT_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/programming-and-algorithms/scope-and-closures", label: "Scope and closures" }}
          next={{ href: "/learn/programming-and-algorithms/reading-recursion", label: "Reading recursion" }}
        />
        <p style={{ fontSize: 13.5, color: "var(--muted)" }}>
          Models in Python libraries are objects of just this kind: settings go in when you make one, <code>fit</code> stores what was learned in <code>self</code>, and <code>predict</code> reads it back. You can see it at
          work in <Link href="/learn/data-workflow/pipelines-and-the-fold" style={link}>pipelines</Link>.
        </p>
      </div>
    </article>
  );
}

const SPECIAL = [
  ["C(…)", "__init__(self, …)"],
  ["str(a), print(a)", "__str__(self)"],
  ["len(a)", "__len__(self), and it also decides whether a counts as true"],
  ["a[i]", "__getitem__(self, i)"],
  ["a + b, a * b", "__add__(self, other), __mul__(self, other)"],
  ["a == b, a < b", "__eq__(self, other), __lt__(self, other), which sorted uses"],
];

const w1 = `class Counter:
    made = 0
    def __init__(self, start):
        self.n = start
        Counter.made += 1
    def up(self, k=1):
        self.n += k
        return self

a, b = Counter(5), Counter(10)
a.up().up(3)
b.up()
print(a.n, b.n, Counter.made)`;

const w2 = `class Team:
    members = []
    size = 0
    def add(self, x):
        self.members.append(x)
        self.size += 1

a, b = Team(), Team()
a.add("Ana")
a.add("Bo")
b.add("Cy")
print(len(a.members), len(b.members), a.size, b.size, Team.size)`;

const w3 = `class A:
    def f(self):
        return 1
    def g(self):
        return 10 * self.f()

class B(A):
    def f(self):
        return 2 + super().f()

print(A().g(), B().g())`;

const w4 = `class V:
    def __init__(self, x, y):
        self.x, self.y = x, y
    def __add__(self, o):
        return V(self.x + o.x, self.y + o.y)
    def __mul__(self, k):
        return V(self.x * k, self.y * k)
    def __eq__(self, o):
        return (self.x, self.y) == (o.x, o.y)

a, b = V(1, 2), V(3, -1)
c = a + b * 2
print(c.x, c.y, int(a * 3 == V(3, 6)), int(a is V(1, 2)))`;

const codeShapes = `class Shape:
    count = 0
    def __init__(self, name):
        self.name = name
        Shape.count += 1
    def area(self):
        return 0
    def __str__(self):
        return f"{self.name} of area {self.area()}"
    def __lt__(self, other):
        return self.area() < other.area()

class Box(Shape):
    def __init__(self, a, b):
        super().__init__("box")
        self.a, self.b = a, b
    def area(self):
        return self.a * self.b

class Square(Box):
    def __init__(self, a):
        super().__init__(a, a)
        self.name = "square"

things = [Box(2, 5), Square(3), Shape("dot")]
for t in sorted(things):
    print(t)
print(Shape.count, isinstance(things[1], Shape), [c.__name__ for c in Square.__mro__])`;

const outShapes = `dot of area 0
square of area 9
box of area 10
3 True ['Square', 'Box', 'Shape', 'object']`;
