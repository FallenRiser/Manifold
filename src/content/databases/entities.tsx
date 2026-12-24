import { ErDraw } from "@/components/dbDraw";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for /learn/databases. Recomputed in scripts/alg_cases/er.py.

export const ENTITY_PROBLEMS: Problem[] = [
  {
    id: "er-a1", band: 1, many: true,
    statement: <>Which of these are best drawn as derived attributes, with a dashed oval?</>,
    options: opts(<>a person&rsquo;s age, when the date of birth is stored</>, <>the number of orders a customer has placed</>, <>a customer&rsquo;s phone numbers</>, <>the total of an order, when its lines and prices are stored</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A, B and D can be worked out from what&rsquo;s stored already.</p>
        <p><strong>C</strong> is multivalued, a double oval. Nothing else in the data tells you a phone number.</p>
        <p><strong>Check:</strong> ask what happens if you delete it. Can you get it back?</p>
      </>
    ),
  },
  {
    id: "er-a2", band: 1,
    statement: <>A has 6 entities and B has 9. How many links are possible at most if the relationship is many-to-many? And if it&rsquo;s one-to-many from A to B, so that each B has at most one A?</>,
    answer: String.raw`54,\ \ 9`, verify: "54, 9",
    solution: (
      <>
        <p>Every pair: <code>6 × 9 = 54</code>. With at most one A for each B, there&rsquo;s at most one link for each of the 9.</p>
        <p><strong>Check:</strong> all 9 could belong to the same A. Nothing forbids that.</p>
      </>
    ),
  },
  {
    id: "er-a3", band: 1,
    statement: <>&ldquo;Each order belongs to exactly one customer. A customer may have any number of orders, or none.&rdquo; Which description fits?</>,
    options: opts(<>one customer to many orders, and every order takes part</>, <>one customer to many orders, and every customer takes part</>, <>many-to-many, and every order takes part</>, <>one-to-one, and every order takes part</>),
    verify: "A",
    solution: (
      <>
        <p>&ldquo;Exactly one&rdquo; is two rules: at most one (the label 1 beside Customer) and at least one (a double line at Order). &ldquo;Or none&rdquo; keeps the customer&rsquo;s side
          partial.</p>
        <p><strong>Check:</strong> B would forbid a customer without orders.</p>
      </>
    ),
  },
  {
    id: "er-a4", band: 1,
    statement: <>120 students each live in exactly one hostel, and a hostel houses between 15 and 40 students. What are the smallest and the largest possible number of hostels?</>,
    answer: String.raw`3,\ \ 8`, verify: "3, 8",
    solution: (
      <>
        <p>120 links in all. Full hostels: <code>120 / 40 = 3</code>. The emptiest allowed: <code>120 / 15 = 8</code>.</p>
        <p><strong>Check:</strong> with 9 hostels you&rsquo;d need at least 135 students.</p>
      </>
    ),
  },
  {
    id: "er-a5", band: 1, many: true,
    statement: <>Which are true of a weak entity?</>,
    options: opts(<>Its own attributes don&rsquo;t make a key.</>, <>It takes part totally in its identifying relationship.</>, <>Each one has exactly one owner through that relationship.</>, <>It can&rsquo;t take part in any other relationship.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A is the definition. B and C follow: without its owner it can&rsquo;t be named, and with two owners it would have two names.</p>
        <p><strong>D</strong> is wrong. A room can be linked to bookings, for example.</p>
        <p><strong>Check:</strong> total participation alone doesn&rsquo;t make an entity weak. An order must have a customer, and it still has a number of its own.</p>
      </>
    ),
  },
  {
    id: "er-b1", band: 2, many: true,
    statement: <>Customers are a, b, c and d. Orders are 1, 2, 3 and 4. The links are a1, a2, b3 and c3. Which rules does this data <em>not</em> break?</>,
    options: opts(<>Each order has at most one customer.</>, <>Each customer has at most two orders.</>, <>Every customer has an order.</>, <>The relationship is many-to-many.</>),
    verify: "B, D",
    solution: (
      <>
        <p><strong>A</strong> is broken by order 3, which has b and c. <strong>C</strong> is broken by d.</p>
        <p>B holds: a has two and nobody has more. D can&rsquo;t be broken by any data.</p>
        <p><strong>Check:</strong> &ldquo;not broken&rdquo; isn&rsquo;t &ldquo;true&rdquo;. Tomorrow, a may get a third order.</p>
      </>
    ),
  },
  {
    id: "er-b2", band: 2,
    statement: <>A school offers 30 courses. Each has between 1 and 3 teachers, and each teacher teaches exactly 2 courses. What are the smallest and the largest possible number of teachers?</>,
    answer: String.raw`15,\ \ 45`, verify: "15, 45",
    solution: (
      <>
        <p>From the courses there are between 30 and 90 links. Each teacher uses exactly 2, so there are between 15 and 45 teachers.</p>
        <p><strong>Check:</strong> 45 teachers with 2 links make 90, which is 3 for each course.</p>
      </>
    ),
  },
  {
    id: "er-b3", band: 2, many: true,
    statement: <>Each employee works in at most one department, and a department has many employees. You want to store the date when the employee joined that department. Where can it go without
      losing anything?</>,
    options: opts(<>on the relationship</>, <>on Employee</>, <>on Department</>, <>nowhere: it needs an entity of its own</>),
    verify: "A, B",
    solution: (
      <>
        <p>It&rsquo;s a fact about the link. And since each employee has at most one link, a fact about the link is also a fact about the employee.</p>
        <p><strong>C</strong> has only one value for the whole department, though its people joined on different days.</p>
        <p><strong>Check:</strong> with many-to-many, B would fail too, and only the relationship is left.</p>
      </>
    ),
  },
  {
    id: "er-b4", band: 2,
    statement: <>A company has 50 employees. Everyone except the boss has exactly one manager, who is another employee, and nobody ends up above themselves. How many links does &ldquo;manages&rdquo; have? What are the
      largest and the smallest possible number of employees who manage nobody?</>,
    answer: String.raw`49,\ \ 49,\ \ 1`, verify: "49, 49, 1",
    solution: (
      <>
        <p>One link for each of the 49 who have a manager.</p>
        <p>If the boss manages everyone, the other 49 manage nobody. If they form a chain, each managing the next, only the last one manages nobody.</p>
        <p><strong>Check:</strong> it&rsquo;s a tree with 50 nodes, and these are its edges and its leaves.</p>
      </>
    ),
  },
  {
    id: "er-b5", band: 2, many: true,
    statement: <>Person is specialised into Student and Teacher. The specialisation is <em>overlapping</em> and <em>total</em>. Which can exist?</>,
    options: opts(<>a person who&rsquo;s both a student and a teacher</>, <>a person who&rsquo;s neither</>, <>a student who isn&rsquo;t a person</>, <>a teacher who isn&rsquo;t a student</>),
    verify: "A, D",
    solution: (
      <>
        <p>Overlapping allows A, and it doesn&rsquo;t demand it, so D is fine too.</p>
        <p><strong>B</strong> is ruled out by total. <strong>C</strong> is never possible: each student <em>is</em> a person.</p>
        <p><strong>Check:</strong> disjoint would rule out A, and partial would allow B.</p>
      </>
    ),
  },
  {
    id: "er-b6", band: 2,
    statement: <>Among 200 people there are 150 students and 90 employees. If the specialisation is total, how many people are both? If it&rsquo;s partial, how many can be both at most?</>,
    answer: String.raw`40,\ \ 90`, verify: "40, 90",
    solution: (
      <>
        <p>Total: everyone is counted, so <code>150 + 90 − 200 = 40</code> are counted twice.</p>
        <p>Partial: all 90 employees could be students, with 50 people who are neither.</p>
        <p><strong>Check:</strong> then <code>150 + 90 − 90 = 150</code> people are in one or both, and 50 are left.</p>
      </>
    ),
  },
  {
    id: "er-b7", band: 2, many: true,
    statement: (
      <>
        Read the diagram. Which statements agree with it?
        <ErDraw
          h={178} max={440}
          label="Doctor one to many Visit, Visit many to one Patient. Visit takes part totally in both, and it has the key number."
          nodes={[["thing", "Doctor", 58, 30], ["link", "sees", 90, 112], ["thing", "Visit", 210, 146], ["link", "for", 330, 112], ["thing", "Patient", 362, 30], ["key", "number", 210, 88]]}
          lines={[["number", "Visit"], ["Doctor", "sees", "1"], ["Visit", "sees", "N", "total"], ["Visit", "for", "N", "total"], ["Patient", "for", "1"]]}
        />
      </>
    ),
    options: opts(<>Each visit has exactly one doctor and one patient.</>, <>A patient may have no visit.</>, <>A doctor sees at most one patient.</>, <>The same doctor and patient can meet in two visits.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>The 1s and the double lines give A. The single line at Patient gives B. D is fine because a visit has a number of its own, so two visits are two things.</p>
        <p><strong>C</strong> confuses the sides. A doctor has N visits, and each may be for someone else.</p>
        <p><strong>Check:</strong> if Visit were only a diamond between Doctor and Patient, D would fail.</p>
      </>
    ),
  },
  {
    id: "er-b8", band: 2,
    statement: <>A room is identified by its number within a floor, and a floor by its number within a building. A building has a key with one attribute. How many attributes identify a room? How many rooms are there in 4
      buildings with 5 floors each and 12 rooms on each floor?</>,
    answer: String.raw`3,\ \ 240`, verify: "3, 240",
    solution: (
      <>
        <p>Floor is weak, with building and floor number as its key. Room is weak as well, and it borrows both: building, floor, room number. And <code>4 × 5 × 12 = 240</code>.</p>
        <p><strong>Check:</strong> a weak entity can own another weak entity. The key gets one attribute longer at every step.</p>
      </>
    ),
  },
  {
    id: "er-c1", band: 3,
    statement: <>30 students can enrol in 6 courses. A student may take at most 4 courses, and a course has at most 15 places. How many enrolments can there be at most?</>,
    hints: [<span key="1">How many could there be if only the first limit existed? And if only the second did?</span>, <span key="2">Both limits hold together. Which one is reached first?</span>],
    answer: "90", verify: "90",
    technique: "count from both sides and take the smaller",
    solution: (
      <>
        <p>From the students: at most <code>30 × 4 = 120</code>. From the courses: at most <code>6 × 15 = 90</code>. So at most 90, and it can be reached with 3 courses for each student.</p>
        <p><strong>Check:</strong> the number of pairs, <code>30 × 6 = 180</code>, isn&rsquo;t the limit here.</p>
      </>
    ),
  },
  {
    id: "er-c2", band: 3,
    statement: <>A has 4 entities and B has 6. Every A must be linked to exactly one B. In how many different ways can the links be drawn if each B may be used at most once? And if there&rsquo;s no limit on
      B?</>,
    hints: [<span key="1">Choose the partner of the first A, then of the second, and so on.</span>, <span key="2">In the first case a used B is gone. In the second it isn&rsquo;t.</span>],
    answer: String.raw`360,\ \ 1296`, verify: "360, 1296",
    technique: "links from a total one-sided relationship are a function",
    solution: (
      <>
        <p><code>6 × 5 × 4 × 3 = 360</code> and <code>6 × 6 × 6 × 6 = 1296</code>.</p>
        <p><strong>Check:</strong> &ldquo;exactly one B for each A&rdquo; is what a function is. One-to-one makes it a function that never repeats a value.</p>
      </>
    ),
  },
  {
    id: "er-c3", band: 3,
    statement: <>A ternary relationship links 5 doctors, 10 drugs and 20 patients. For each drug and patient there&rsquo;s at most one doctor who prescribed it. How many links can there be? What if, in addition, for each doctor
      and patient there&rsquo;s at most one drug?</>,
    hints: [<span key="1">A rule for each pair limits the links by the number of pairs.</span>, <span key="2">For the second part, fix one patient. What do the links look like between doctors and drugs?</span>],
    answer: String.raw`200,\ \ 100`, verify: "200, 100",
    technique: "fix one entity and see which binary relationship is left",
    solution: (
      <>
        <p>There are <code>10 × 20 = 200</code> pairs of drug and patient, with one doctor each at most.</p>
        <p>With both rules, for a fixed patient each drug has at most one doctor and each doctor at most one drug. That&rsquo;s one-to-one, so at most 5 links. And <code>20 × 5 = 100</code>.</p>
        <p><strong>Check:</strong> or count pairs of doctor and patient: <code>5 × 20 = 100</code>, the smaller of the two limits.</p>
      </>
    ),
  },
  {
    id: "er-c4", band: 3, many: true,
    statement: <>Labels, <code>(min, max)</code> numbers, double lines and specialisation are all you have. Which rules can you <em>not</em> draw?</>,
    hints: [<span key="1">The symbols count links, and they say which kinds may overlap. What don&rsquo;t they look at?</span>, <span key="2">Which rules compare values, or compare one relationship with another?</span>],
    options: opts(<>A manager earns more than each of their employees.</>, <>A student may only sit the final of a course they&rsquo;re enrolled in.</>, <>A project has between 3 and 8 members.</>, <>Nobody is both a donor and a recipient.</>),
    verify: "A, B",
    technique: "the symbols count links, and they never compare values",
    solution: (
      <>
        <p>A compares two values. B says that every link of one relationship must also be in another. Neither is a count.</p>
        <p>C is <code>(3, 8)</code> beside Project. D is a disjoint specialisation.</p>
        <p><strong>Check:</strong> rules like A and B are written next to the diagram, and later into the database or the program.</p>
      </>
    ),
  },
];
