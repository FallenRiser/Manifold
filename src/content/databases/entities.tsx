import { M } from "@/components/Math";
import { Solve } from "@/components/Solve";
import { RowTable, ErDraw } from "@/components/dbDraw";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for /learn/databases. Recomputed in scripts/alg_cases/er.py.

const r = String.raw;

export const ENTITY_PROBLEMS: Problem[] = [
  {
    id: "er-a1", band: 1, many: true,
    statement: <>Which of these are best drawn as derived attributes, with a dashed oval?</>,
    options: opts(<>a person&rsquo;s age, when the date of birth is stored</>, <>the number of orders a customer has placed</>, <>a customer&rsquo;s phone numbers</>, <>the total of an order, when its lines and prices are stored</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>A <strong>derived attribute</strong> is one that you can work out from other data that’s stored. You don’t have to store it, and it’s better not to: a stored age is wrong after the next birthday. The test for each: if the value were deleted, could you get it back?</>}
        choices={[
          <>Today’s date minus the date of birth gives the age. Derived.</>,
          <>You can work it out at any time: count the orders of this customer. An attribute that can be worked out from the rest is called derived.</>,
          <>Nothing else in the data tells you a phone number. It can have several values, so it’s <strong>multivalued</strong>: a double oval, not a dashed one.</>,
          <>Multiply the price and the number in each line, and add. Derived.</>,
        ]}
        right="A, B, D"
        check={<>Dashed and double answer two different questions. Dashed: “can I work it out?” Double: “can there be several?” An attribute can even be both, such as the ages of a person’s children.</>}
      />
    ),
  },
  {
    id: "er-a2", band: 1,
    statement: <>A has 6 entities and B has 9. How many links are possible at most if the relationship is many-to-many? And if it&rsquo;s one-to-many from A to B, so that each B has at most one A?</>,
    answer: String.raw`54,\ \ 9`, verify: "54, 9",
    solution: (
      <Solve
        idea={<>A <strong>link</strong> joins one entity of A with one entity of B. In a many-to-many relationship every pair may be linked. In a one-to-many relationship from A to B, each B has <strong>at most one</strong> A, so count from the side that’s limited.</>}
        steps={[
          { do: <>Many-to-many: each of the 6 with each of the 9.</>, math: r`6 \cdot 9 = 54` },
          { do: <>One-to-many: each of the 9 brings at most one link.</>, math: r`9` },
        ]}
        check={<>All 9 could belong to the same A, and that’s allowed: “many” sits on their side. If it were one-to-one, each A would have at most one B as well, and the limit would be 6.</>}
      />
    ),
  },
  {
    id: "er-a3", band: 1,
    statement: <>&ldquo;Each order belongs to exactly one customer. A customer may have any number of orders, or none.&rdquo; Which description fits?</>,
    options: opts(<>one customer to many orders, and every order takes part</>, <>one customer to many orders, and every customer takes part</>, <>many-to-many, and every order takes part</>, <>one-to-one, and every order takes part</>),
    verify: "A",
    solution: (
      <Solve
        idea={<>“Exactly one” is two rules in one: <strong>at most</strong> one and <strong>at least</strong> one. “At most one” is the label 1 or N on the line. “At least one” is a <strong>total</strong> participation, the double line. Take the sentence apart like this.</>}
        steps={[
          { do: <>“Each order belongs to exactly one customer.” At most one: so it’s one customer to many orders. At least one: so every order takes part.</> },
          { do: <>“A customer may have any number of orders, or none.” Any number: many. Or none: the customers’ side is <strong>partial</strong>, a single line.</> },
        ]}
        choices={[
          <>Each order has one customer, and a customer may have many orders: that’s one to many. “Exactly one” also means that no order may be without a customer, so every order takes part.</>,
          <>This forces every customer to have an order. The sentence says “or none”.</>,
          <>With many-to-many, an order could have several customers.</>,
          <>With one-to-one, a customer could have only one order. But the sentence allows any number.</>,
        ]}
        right="A"
        check={<>Test with a tiny example: Ada with 3 orders, Ben with none. That should be allowed. In A it is. B refuses Ben, D refuses Ada.</>}
      />
    ),
  },
  {
    id: "er-a4", band: 1,
    statement: <>120 students each live in exactly one hostel, and a hostel houses between 15 and 40 students. What are the smallest and the largest possible number of hostels?</>,
    answer: String.raw`3,\ \ 8`, verify: "3, 8",
    solution: (
      <Solve
        idea={<>Count the <strong>links</strong>. Each student has exactly one hostel, so there are as many links as students. Each hostel takes between 15 and 40 of them. Few hostels means that each is as full as possible, many hostels that each is as empty as possible.</>}
        steps={[
          { do: <>Each student lives in exactly one hostel. So there’s one link for each of them.</>, math: r`120` },
          { do: <>If every hostel is full, you need the fewest.</>, math: r`\frac{120}{40} = 3` },
          { do: <>If every hostel has only the 15 it needs at least, you get the most.</>, math: r`\frac{120}{15} = 8` },
        ]}
        check={<>Try 9 hostels: they’d need at least <M>{r`9 \cdot 15 = 135`}</M> students. And 2 hostels hold only 80. So everything from 3 to 8 is possible.</>}
      />
    ),
  },
  {
    id: "er-a5", band: 1, many: true,
    statement: <>Which are true of a weak entity?</>,
    options: opts(<>Its own attributes don&rsquo;t make a key.</>, <>It takes part totally in its identifying relationship.</>, <>Each one has exactly one owner through that relationship.</>, <>It can&rsquo;t take part in any other relationship.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>A <strong>weak entity</strong> can’t be identified by its own attributes. A room with the number 12 exists in many hotels. It needs the key of an <strong>owner</strong> as well: room 12 in the hotel Alpha. From that you can work out the rest.</>}
        choices={[
          <>That’s what “weak” means. A room number, for example, says nothing by itself, because every building has a room 12. It needs the key of its owner as well.</>,
          <>Without an owner it would have no name. So it must take part in the identifying relationship: totally, a double line.</>,
          <>With two owners it would have two names. So exactly one.</>,
          <>Nothing stops a room from being linked to bookings, guests or cleaners as well.</>,
        ]}
        right="A, B, C"
        check={<>Careful with the other direction. Total participation alone doesn’t make an entity weak. An order must have a customer, and it still has an order number of its own. So it’s strong.</>}
      />
    ),
  },
  {
    id: "er-b1", band: 2, many: true,
    statement: <>Customers are a, b, c and d. Orders are 1, 2, 3 and 4. The links are a1, a2, b3 and c3. Which rules does this data <em>not</em> break?</>,
    options: opts(<>Each order has at most one customer.</>, <>Each customer has at most two orders.</>, <>Every customer has an order.</>, <>The relationship is many-to-many.</>),
    verify: "B, D",
    solution: (
      <Solve
        idea={<>Data can <strong>break</strong> a rule, and then you know that the rule is false. Data can never prove a rule: it only says “nothing speaks against it so far”. So look for each rule whether some row breaks it.</>}
        steps={[
          { do: <>Write the links from both sides.</>, why: <><RowTable cols="order customers" rows="1 a | 2 a | 3 b,_c | 4 none" /><RowTable cols="customer orders" rows="a 1,_2 | b 3 | c 3 | d none" /></> },
        ]}
        choices={[
          <>Look at order 3: it’s linked to b and to c. Two customers for one order break the rule.</>,
          <>Customer a has two orders, and nobody has more. So this data doesn’t speak against the rule.</>,
          <>No link mentions customer d. So there’s a customer without an order, and the rule is broken.</>,
          <>Many-to-many allows any number on both sides. So there’s no data at all that could break it.</>,
        ]}
        right="B, D"
        check={<>“Not broken” isn’t “true”. Tomorrow a may place a third order, and B falls. Whether a rule holds, only somebody who knows the business can say.</>}
      />
    ),
  },
  {
    id: "er-b2", band: 2,
    statement: <>A school offers 30 courses. Each has between 1 and 3 teachers, and each teacher teaches exactly 2 courses. What are the smallest and the largest possible number of teachers?</>,
    answer: String.raw`15,\ \ 45`, verify: "15, 45",
    solution: (
      <Solve
        idea={<>Count the links twice, once from each side. The two counts must agree. From the courses you get a range, and from the teachers a fixed number for each.</>}
        steps={[
          { do: <>From the courses: each has 1 to 3 links.</>, math: r`30 \cdot 1 = 30 \quad \text{to} \quad 30 \cdot 3 = 90` },
          { do: <>Each teacher uses exactly 2 links. So divide.</>, math: r`\frac{30}{2} = 15, \qquad \frac{90}{2} = 45` },
        ]}
        check={<>45 teachers with 2 courses each make 90 links, and that’s 3 for each of the 30 courses. It works. With 46 teachers there would be 92 links, and some course would have a fourth teacher.</>}
      />
    ),
  },
  {
    id: "er-b3", band: 2, many: true,
    statement: <>Each employee works in at most one department, and a department has many employees. You want to store the date when the employee joined that department. Where can it go without
      losing anything?</>,
    options: opts(<>on the relationship</>, <>on Employee</>, <>on Department</>, <>nowhere: it needs an entity of its own</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>The date says something about the <strong>pair</strong>: this person in this department. So it belongs on the relationship. But sometimes you can move it to one side without loss: to the side where each entity has <strong>at most one</strong> link. There, one link means one date.</>}
        choices={[
          <>The date says when <strong>this</strong> employee joined <strong>this</strong> department. It belongs to the pair, so the relationship is the natural place for it.</>,
          <>Each employee has at most one department, so at most one joining date. It fits into one cell.</>,
          <>A department has many employees, who joined on different days. One cell can’t hold all those dates.</>,
          <>Not needed. The relationship itself can carry an attribute.</>,
        ]}
        right="A, B"
        check={<>Now change the rule: an employee may work in several departments. Then B fails too, because one person has several dates. With many-to-many only the relationship is left.</>}
      />
    ),
  },
  {
    id: "er-b4", band: 2,
    statement: <>A company has 50 employees. Everyone except the boss has exactly one manager, who is another employee, and nobody ends up above themselves. How many links does &ldquo;manages&rdquo; have? What are the
      largest and the smallest possible number of employees who manage nobody?</>,
    answer: String.raw`49,\ \ 49,\ \ 1`, verify: "49, 49, 1",
    solution: (
      <Solve
        idea={<>The relationship links employees with employees. Everyone but the boss has one manager, and nobody is above themselves. So it’s a <strong>tree</strong>: the boss is the root, and the ones who manage nobody are the leaves.</>}
        steps={[
          { do: <>One link for everyone who has a manager.</>, math: r`50 - 1 = 49` },
          { do: <>Most people without staff: the boss manages all the others directly.</>, math: r`49` },
          { do: <>Fewest: a chain, in which each manages just the next. Only the last one manages nobody.</>, math: r`1` },
        ]}
        check={<>Could it be 0? Then everybody would manage somebody. Follow the chain downwards from any person: with 50 people you’d have to meet somebody twice, and that person would be above themselves. That’s forbidden.</>}
      />
    ),
  },
  {
    id: "er-b5", band: 2, many: true,
    statement: <>Person is specialised into Student and Teacher. The specialisation is <em>overlapping</em> and <em>total</em>. Which can exist?</>,
    options: opts(<>a person who&rsquo;s both a student and a teacher</>, <>a person who&rsquo;s neither</>, <>a student who isn&rsquo;t a person</>, <>a teacher who isn&rsquo;t a student</>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>A <strong>specialisation</strong> splits a general entity into special ones. Two separate questions. May someone be in several? <strong>Overlapping</strong> says yes, <strong>disjoint</strong> no. Must everyone be in at least one? <strong>Total</strong> says yes, <strong>partial</strong> no.</>}
        choices={[
          <>Overlapping means that one person may be in several of the special groups. So somebody who studies and teaches is allowed.</>,
          <>Total forbids it: every person is at least one of the two.</>,
          <>Never. Each student <strong>is</strong> a person. That’s what the triangle in the diagram means.</>,
          <>Overlapping allows both roles, but it doesn’t demand them.</>,
        ]}
        right="A, D"
        check={<>Go through the four combinations for “both” and “neither”. Overlapping and total: both yes, neither no. Disjoint and total: both no, neither no. Overlapping and partial: yes, yes. Disjoint and partial: no, yes.</>}
      />
    ),
  },
  {
    id: "er-b6", band: 2,
    statement: <>Among 200 people there are 150 students and 90 employees. If the specialisation is total, how many people are both? If it&rsquo;s partial, how many can be both at most?</>,
    answer: String.raw`40,\ \ 90`, verify: "40, 90",
    solution: (
      <Solve
        idea={<>Add the students and the employees. Whoever is both has been counted twice. So the sum minus the number of people in at least one group gives the number in both. <strong>Total</strong> fixes that number: it’s everybody.</>}
        steps={[
          { do: <>Total: all 200 are in at least one group.</>, math: r`150 + 90 - 200 = 40` },
          { do: <>Partial: the overlap can’t be larger than the smaller group. Let all employees be students.</>, math: r`90` },
        ]}
        check={<>In the second case <M>{r`150 + 90 - 90 = 150`}</M> people are in a group, and 50 are in none. That’s allowed, because it’s partial. In the first case: 110 only students, 50 only employees, 40 both. Together 200.</>}
      />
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
      <Solve
        idea={<>Read each line of the diagram for itself. The label at the <strong>far end</strong> says how many partners one entity may have. A double line says that it must have at least one. And an entity with a key of its own is a thing, so two of them can look alike in everything else.</>}
        choices={[
          <>From Visit, both lines lead to a 1, and both are double. So exactly one doctor and one patient.</>,
          <>The line at Patient is single, so a patient needn’t take part. A patient without a visit is allowed.</>,
          <>A doctor can have N visits, and each may be with another patient.</>,
          <>Each visit has a number. So visit 7 and visit 8 can have the same doctor and the same patient.</>,
        ]}
        right="A, B, D"
        check={<>Compare with a plain diamond between Doctor and Patient. There a pair is linked or not, and “twice” can’t be drawn. That’s the reason to make Visit an entity.</>}
      />
    ),
  },
  {
    id: "er-b8", band: 2,
    statement: <>A room is identified by its number within a floor, and a floor by its number within a building. A building has a key with one attribute. How many attributes identify a room? How many rooms are there in 4
      buildings with 5 floors each and 12 rooms on each floor?</>,
    answer: String.raw`3,\ \ 240`, verify: "3, 240",
    solution: (
      <Solve
        idea={<>A weak entity is named by its owner’s key plus its own number. If the owner is weak itself, you need the owner’s <strong>whole</strong> key, which already contains another key. So it grows step by step.</>}
        steps={[
          { do: <>Building: one attribute. Floor: building and floor number.</>, math: r`1, \qquad 1 + 1 = 2` },
          { do: <>Room: the floor’s two and its own number.</>, math: r`2 + 1 = 3` },
          { do: <>Multiply buildings, floors and rooms.</>, math: r`4 \cdot 5 \cdot 12 = 240` },
        ]}
        check={<>Say it as an address: “building B, floor 3, room 7”. Leave out one part, and several rooms fit. So all three are needed.</>}
      />
    ),
  },
  {
    id: "er-c1", band: 3,
    statement: <>30 students can enrol in 6 courses. A student may take at most 4 courses, and a course has at most 15 places. How many enrolments can there be at most?</>,
    hints: [<span key="1">How many could there be if only the first limit existed? And if only the second did?</span>, <span key="2">Both limits hold together. Which one is reached first?</span>],
    answer: "90", verify: "90",
    technique: "count from both sides and take the smaller",
    solution: (
      <Solve
        idea={<>Each enrolment is a link, and it uses up something on both sides: one of the student’s 4 choices and one of the course’s 15 places. So there are two limits, and the smaller one counts. But then check that it can really be reached.</>}
        steps={[
          { do: <>From the side of the students: each takes at most 4 courses.</>, math: r`30 \cdot 4 = 120` },
          { do: <>From the side of the courses: each has at most 15 places.</>, math: r`6 \cdot 15 = 90` },
          { do: <>Both limits must hold, so the smaller one decides.</>, math: r`90` },
          { do: <>Can it be reached? Spread them evenly: 3 courses for each student. That’s allowed, and the places are full.</>, math: r`\frac{90}{30} = 3 \le 4` },
        ]}
        check={<>There’s a third limit, the number of pairs: <M>{r`30 \cdot 6 = 180`}</M>. It isn’t the smallest here. It would matter if a course had more places than there are students.</>}
      />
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
      <Solve
        idea={<>Go through the four entities of A one after the other, and count the choices for each. Then multiply. If each B may be used only once, there’s one choice fewer each time. That’s a one-to-one relationship.</>}
        steps={[
          { do: <>If each B may be used only once, there’s one choice fewer each time.</>, math: r`6 \cdot 5 \cdot 4 \cdot 3 = 360` },
          { do: <>No limit on B: always 6 choices.</>, math: r`6 \cdot 6 \cdot 6 \cdot 6 = 1296` },
        ]}
        check={<>“Exactly one B for each A” is what a <strong>function</strong> is, so the second number counts all functions from 4 things to 6. The first counts those that never use a value twice. That must be fewer.</>}
      />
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
      <Solve
        idea={<>A <strong>ternary</strong> link joins three things: a doctor, a drug and a patient. A rule like “for each drug and patient at most one doctor” means: every pair (drug, patient) appears in at most one link. So count the pairs.</>}
        steps={[
          { do: <>With the first rule: one link at most for each pair of drug and patient.</>, math: r`10 \cdot 20 = 200` },
          { do: <>With both rules, take one patient. Each drug has at most one doctor, and each doctor at most one drug. That’s one-to-one between 10 drugs and 5 doctors.</>, math: r`\text{at most } 5 \text{ links for each patient}` },
          { do: <>Multiply by the number of patients.</>, math: r`20 \cdot 5 = 100` },
        ]}
        check={<>The second rule alone gives a limit of its own: the pairs of doctor and patient, <M>{r`5 \cdot 20 = 100`}</M>. So the answer is the smaller of the two limits, 200 and 100. And it can be reached: give the five doctors of each patient five different drugs.</>}
      />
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
      <Solve
        idea={<>A diagram can only say <strong>how many</strong>: at most, at least, both or not both. It can’t compare two values, and it can’t say that one link depends on another one. So ask of each rule: is it a count?</>}
        choices={[
          <>The rule compares two salaries. The lines and numbers of a diagram can only say <strong>how many</strong> partners somebody has.</>,
          <>It ties two relationships together: every link of “sits the final” must also be a link of “is enrolled in”. The labels can’t say that.</>,
          <>That’s a count, and the diagram has a place for it: write <code>(3, 8)</code> at the line beside Project.</>,
          <>Donor and recipient as a <strong>disjoint</strong> specialisation of Person.</>,
        ]}
        right="A, B"
        check={<>Rules like A and B are written as a sentence next to the diagram. Later they become a check in the database or in the program. If you forget them there, nobody enforces them.</>}
      />
    ),
  },
];
