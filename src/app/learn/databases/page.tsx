import Link from "next/link";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { ErDraw } from "@/components/dbDraw";
import { LinkRulesLab } from "@/components/labs/LinkRulesLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { ENTITY_PROBLEMS } from "@/content/databases/entities";

export const metadata = {
  title: "Entities and relationships — Manifold",
  description:
    "Draw what exists before you make a single table. Entities, the four kinds of attribute, one-to-many and its variants, who has to take part, weak entities, links between three things, and specialisation. A lab, four worked examples and a graded problem set.",
};

const SKY = "var(--c-metrics)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function EntitiesPage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Databases", color: SKY }, { label: "Beginner", color: SKY }]}
        time="about 45 minutes, and the practice is most of it"
        title={<>Entities and relationships</>}
        intro={<>A shop keeps everything in one big sheet. One customer&rsquo;s address is typed three hundred times, and a customer who hasn&rsquo;t ordered yet can&rsquo;t be in it at
          all. What should it have drawn first?</>}
      />

      <div className="lesson">
        <h2>Things, facts and links</h2>
        <p>Before you make a single table, draw what exists. An <strong>entity-relationship diagram</strong> has three kinds of symbol:</p>
        <ul>
          <li>A rectangle is an <strong>entity set</strong>: things of one kind, such as customers. One customer is an <em>entity</em>.</li>
          <li>An oval is an <strong>attribute</strong>: a fact about each of them, such as a name.</li>
          <li>A diamond is a <strong>relationship</strong>: it links things to things. A customer <em>places</em> an order.</li>
        </ul>
        <ErDraw
          h={212}
          label="Customer, with id, name, phone and age, places Order, with number and total. One customer, many orders, and every order takes part."
          nodes={[["thing", "Customer", 78, 112], ["link", "places", 212, 112], ["thing", "Order", 346, 112], ["key", "id", 28, 48], ["fact", "name", 92, 26], ["many", "phone", 44, 180], ["worked", "age", 128, 186], ["key", "number", 318, 40], ["fact", "total", 372, 182]]}
          lines={[["id", "Customer"], ["name", "Customer"], ["phone", "Customer"], ["age", "Customer"], ["number", "Order"], ["total", "Order"], ["Customer", "places", "1"], ["Order", "places", "N", "total"]]}
        />
        <p>That one picture already uses most of the language. The rest of this page reads it, piece by piece.</p>

        <h2>Four kinds of attribute</h2>
        <ul>
          <li><strong>Key</strong>, underlined: no two customers share an <code>id</code>.</li>
          <li><strong>Composite</strong>: it has parts, like an address with a street and a city. The parts get ovals of their own.</li>
          <li><strong>Multivalued</strong>, double oval: a customer may have several values, like phone numbers.</li>
          <li><strong>Derived</strong>, dashed oval: you can work it out, like the age from a date of birth. So you needn&rsquo;t store it.</li>
        </ul>
        <p>
          A relationship can have attributes too. The date on which a student enrolled in a course isn&rsquo;t a fact about the student, and it isn&rsquo;t a fact about the course. It belongs
          to the <em>link</em>.
        </p>

        <h2>How many on each side?</h2>
        <p>Ask two questions, one from each end. How many orders can one customer have? How many customers can one order have?</p>
        <ul>
          <li>at most one, both ways: <strong>one-to-one</strong></li>
          <li>many one way and at most one the other way: <strong>one-to-many</strong></li>
          <li>many, both ways: <strong>many-to-many</strong></li>
        </ul>
        <p>
          In the picture, the 1 stands beside Customer and the N beside Order. Read across the diamond: one customer has N orders, and one order has 1 customer. Some books write no
          labels and draw an arrow instead. It points at the side with the 1.
        </p>

        <PredictPrompt
          accent={SKY}
          prompt={<>You look at today&rsquo;s data. Every customer has at most one order, and every order has one customer. Is the relationship one-to-one?</>}
          options={["Yes, the data shows it", "No, it's one-to-many", "You can't tell from the data", "Only if every customer has an order"]}
          nudge="Locked in. In the lab, add one link at a time and watch which rules survive."
        />

        <LabFrame
          accent={SKY}
          tryThis={<>Tap a customer, then an order, to link them or to cut the link. Break &ldquo;an order has at most one customer&rdquo; first. Then try to break
            &ldquo;many-to-many&rdquo;.</>}
          insight={<>Data can <em>break</em> a rule, and it can never prove one. Links that look one-to-one today may stop doing so tomorrow. And nothing breaks many-to-many, because it
            doesn&rsquo;t forbid anything. The right label is a decision about what may ever happen, and only the people who run the shop can make it.</>}
        >
          <LinkRulesLab />
        </LabFrame>

        <h2>Who has to take part?</h2>
        <p>
          The labels 1 and N say how many <em>at most</em>. Participation says how many <em>at least</em>. If every order must have a customer, the participation of Order is{" "}
          <strong>total</strong>, and it&rsquo;s drawn as a double line. If a customer may have no order, that side is <strong>partial</strong>, a single line.
        </p>
        <p>
          Some diagrams write both numbers at once, as <code>(min, max)</code> next to each entity. An order takes part <code>(1, 1)</code> times, and a customer <code>(0, N)</code> times.
          Watch the sides: with this notation, the numbers beside Customer count the <em>orders</em> of a customer.
        </p>

        <Callout color={SKY} title={<>A pair can be linked only once</>}>
          <p style={{ marginBottom: 0 }}>
            A relationship is a <em>set</em> of links. If a student fails a course and takes it again next year, &ldquo;takes&rdquo; can&rsquo;t hold both, because it&rsquo;s the same student
            and the same course. Then the attempt is a thing of its own, with a year, and it deserves a rectangle.
          </p>
        </Callout>

        <h2>Things that can&rsquo;t stand alone</h2>
        <p>
          Room 12 exists in every building. Its number doesn&rsquo;t identify it until you say which building. Room is a <strong>weak entity</strong>. It has no key of its own, only a{" "}
          <strong>partial key</strong> with a dashed underline, and it borrows the key of its owner through an <strong>identifying relationship</strong>. Both are drawn with a double
          outline.
        </p>
        <ErDraw
          h={150}
          max={470}
          label="Room is a weak entity, owned by Building through the identifying relationship has"
          nodes={[["thing", "Building", 78, 100], ["owns", "has", 212, 100], ["weak", "Room", 346, 100], ["key", "name", 78, 28], ["part", "number", 318, 28], ["fact", "size", 394, 40]]}
          lines={[["name", "Building"], ["number", "Room"], ["size", "Room"], ["Building", "has", "1"], ["Room", "has", "N", "total"]]}
        />
        <p>A weak entity always takes part totally, and it always has exactly one owner. Without the building there&rsquo;s no room.</p>

        <h2>Links between three things, or with itself</h2>
        <p>
          The <strong>degree</strong> of a relationship is the number of entity sets that take part. &ldquo;Supplier S delivers part P for project J&rdquo; has degree three, and you
          can&rsquo;t break it into pairs without losing something. The fourth worked example and the proof show why.
        </p>
        <p>
          An entity set can also be linked to itself. An employee manages employees. Then each end gets a <strong>role</strong>, manager and report, since the label alone no longer says
          who&rsquo;s who.
        </p>

        <h2>Kinds of a kind</h2>
        <p>
          Students and teachers are both persons. <strong>Specialisation</strong> draws Person on top and the two kinds below it, joined by a triangle that says <em>is a</em>. Students have all
          the attributes of a person and some of their own. Two questions again:
        </p>
        <ul>
          <li>Can one person be both? Then it&rsquo;s <strong>overlapping</strong>, otherwise <strong>disjoint</strong>.</li>
          <li>Must every person be at least one of them? Then it&rsquo;s <strong>total</strong>, otherwise <strong>partial</strong>.</li>
        </ul>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeEr} />
        <CodeOutput>{outEr}</CodeOutput>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={SKY}
          verify="40, 8, 5"
          title="How many links can there be?"
          technique="count from the side that is limited"
          given={<>There are 5 customers and 8 products. What is the largest number of links if the relationship is many-to-many? One-to-many, with each product reserved for at most one
            customer? One-to-one?</>}
          read={<>The label limits how often each thing may be used.</>}
          plan={<>Many-to-many limits nothing. Otherwise, count from the side that has &ldquo;at most one&rdquo;.</>}
          steps={[
            { why: <>Many-to-many: every pair may be linked, <code>5 × 8 = 40</code>.</> },
            { why: <>One-to-many: each of the 8 products has at most one link, so 8.</> },
            { why: <>One-to-one: each product at most one <em>and</em> each customer at most one, so the smaller number, 5.</> },
          ]}
          answer={<>40, 8 and 5.</>}
          check={<>Every extra rule can only lower the count, and it does: 40, then 8, then 5.</>}
          trap={<>Taking 5 for one-to-many. It&rsquo;s the many side that sets the limit, since one customer may hold all 8.</>}
        />

        <Worked
          n={2}
          accent={SKY}
          verify="6, 15"
          title="From rules to a range"
          technique="count the links from both sides"
          given={<>A company has 60 employees. Each works in exactly one department, and each department has between 4 and 10 employees. What are the smallest and the largest possible number of
            departments?</>}
          read={<><code>(1, 1)</code> on one side and <code>(4, 10)</code> on the other.</>}
          plan={<>The number of links is the same whichever side you count from.</>}
          steps={[
            { why: <>From the employees: 60 links, exactly one each.</> },
            { why: <>From <code>d</code> departments: between <code>4d</code> and <code>10d</code> links.</> },
            { why: <>So <code>4d ≤ 60 ≤ 10d</code>, which gives <code>6 ≤ d ≤ 15</code>.</> },
          ]}
          answer={<>From 6 to 15.</>}
          check={<>6 departments with 10 each, or 15 with 4 each. Both use all 60.</>}
          trap={<>Swapping them. The <em>largest</em> department size gives the <em>fewest</em> departments.</>}
        />

        <Worked
          n={3}
          accent={SKY}
          verify="60, 20, 2"
          title="A key that needs help"
          technique="the owner's key plus the partial key"
          given={<>A campus has 3 buildings, and in each of them the rooms are numbered from 1 to 20. How many room entities are there, how many different room numbers, and how many attributes
            does the key of a room have?</>}
          read={<>Rooms are weak, and buildings own them.</>}
          plan={<>Compare the number of rooms with the number of values that the number alone can take.</>}
          steps={[
            { why: <><code>3 × 20 = 60</code> rooms.</> },
            { why: <>Only 20 different numbers, so each stands for three rooms. The number isn&rsquo;t a key.</> },
            { why: <>Building and number together: <code>3 × 20 = 60</code> pairs, one for each room. Two attributes.</> },
          ]}
          answer={<>60, 20 and 2.</>}
          check={<>A key needs at least as many values as there are entities. 20 is too few, and 60 is enough.</>}
          trap={<>Calling the number a key because it&rsquo;s underlined. The dashed line means partial.</>}
        />

        <Worked
          n={4}
          accent={SKY}
          verify="72, 54"
          title="One link of three, or three links of two"
          technique="multiply for one relationship, add for several"
          given={<>There are 3 suppliers, 4 parts and 6 projects. How many links can one ternary relationship between them hold? How many can the three binary ones hold together (supplier with
            part, part with project, supplier with project)?</>}
          read={<>In both cases no label limits anything.</>}
          plan={<>A ternary link is a triple. A binary one is a pair.</>}
          steps={[
            { why: <>Triples: <code>3 × 4 × 6 = 72</code>.</> },
            { why: <>Pairs: <code>3 × 4 + 4 × 6 + 3 × 6 = 12 + 24 + 18 = 54</code>.</> },
          ]}
          answer={<>72 and 54.</>}
          check={<>With 54 yes-or-no facts you can describe at most 2 to the power 54 situations, and there are 2 to the power 72 sets of triples. So pairs can&rsquo;t tell all of them
            apart.</>}
          trap={<>Thinking that the two designs say the same. The pairs can&rsquo;t say <em>which</em> project a supplier delivered a part for.</>}
        />

        <Proof title="three pairs can't replace a triple" color={SKY}>
          <p>Take three deliveries, written as supplier, part, project:</p>
          <p><code>(s1, p1, j2)</code>, <code>(s1, p2, j1)</code>, <code>(s2, p1, j1)</code></p>
          <p>
            Now keep only the pairs. Supplier with part: <code>s1 p1</code>, <code>s1 p2</code>, <code>s2 p1</code>. Part with project: <code>p1 j2</code>, <code>p2 j1</code>,{" "}
            <code>p1 j1</code>. Supplier with project: <code>s1 j2</code>, <code>s1 j1</code>, <code>s2 j1</code>.
          </p>
          <p>
            Look for <code>(s1, p1, j1)</code>. Its three pairs are all there, each from a different delivery. So the pairs look exactly the same whether that delivery took place or not. It
            didn&rsquo;t, and nobody can tell any more.
          </p>
          <p>
            If you want only binary relationships, turn the delivery into an entity with a key of its own, and link it to one supplier, one part and one project. That keeps everything. The pages
            on splitting tables come back to this.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Turning labels into numbers. Every label is a limit on a count, so count the links from each side and see which limit is reached first.</p>
        <Practice accent={SKY} problems={ENTITY_PROBLEMS} />

        <PrevNext
          prev={{ href: "/map", label: <>← The map</> }}
          next={{ href: "/learn/databases/from-diagram-to-tables", label: <>Next up · From diagram to tables →</> }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: a training set comes from joining tables like these. Overlook a one-to-many link, and one customer becomes forty rows. That&rsquo;s the question of{" "}
          <Link href="/learn/data-workflow/the-unit-of-analysis" style={link}>what one row stands for</Link>.
        </p>
      </div>
    </article>
  );
}

const codeEr = `customers, orders = ["Ana", "Ben", "Cem"], [10, 11, 12, 13]
links = {("Ana", 10), ("Ana", 11), ("Ben", 12), ("Cem", 13)}

per_customer = [sum(c == name for name, _ in links) for c in customers]
per_order = [sum(o == number for _, number in links) for o in orders]
print("orders per customer", per_customer, "  customers per order", per_order)

print("an order has at most one customer :", max(per_order) <= 1)
print("a customer has at most one order  :", max(per_customer) <= 1)
print("every order takes part            :", min(per_order) >= 1)

links.add(("Ben", 13))                       # one new link is enough to break a rule
print("after adding Ben and 13           :", max(sum(o == number for _, number in links) for o in orders) <= 1)`;

const outEr = `orders per customer [2, 1, 1]   customers per order [1, 1, 1, 1]
an order has at most one customer : True
a customer has at most one order  : False
every order takes part            : True
after adding Ben and 13           : False`;
