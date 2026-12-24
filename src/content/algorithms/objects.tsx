import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for programming-and-algorithms/classes-and-objects. scripts/alg_cases/objects.py runs the code.
const r = String.raw;

export const OBJECT_PROBLEMS: Problem[] = [
  {
    id: "ob-a1", band: 1,
    statement: <>What four numbers are printed?</>,
    code: `class Tank:
    def __init__(self, litres):
        self.litres = litres
    def use(self, k):
        if k <= self.litres:
            self.litres -= k
            return k
        return 0

t = Tank(10)
print(t.use(4), t.use(8), t.use(6), t.litres)`,
    answer: r`4,\ \ 0,\ \ 6,\ \ 0`, verify: "4, 0, 6, 0",
    solution: (
      <>
        <p>After using 4, there are 6 left. 8 is too much, so nothing changes and it returns 0. Then 6 fits exactly, and the tank is empty.</p>
        <p><strong>Check:</strong> what was taken and what&rsquo;s left add up to the start: <M>{r`4 + 0 + 6 + 0 = 10`}</M>.</p>
      </>
    ),
  },
  {
    id: "ob-a2", band: 1, many: true,
    statement: <><code>Dog</code> is a class with a method <code>bark(self)</code>, and <code>a = Dog(&quot;Rex&quot;)</code>. Which statements are true?</>,
    options: opts(<><code>a.bark()</code> does the same as <code>Dog.bark(a)</code></>, <><code>__init__</code> has to return the new object</>, <><code>self</code> is a reserved word in Python</>, <>two dogs can hold different values under the same name</>),
    verify: "A, D",
    solution: (
      <>
        <p>A is what the dot means. D is the point of having objects. <strong>B:</strong> <code>__init__</code> fills an object that exists already, and returns nothing. <strong>C:</strong>{" "}
          <code>self</code> is only a habit. Any name would work for the first parameter.</p>
        <p><strong>Check:</strong> returning something other than <code>None</code> from <code>__init__</code> is even an error.</p>
      </>
    ),
  },
  {
    id: "ob-a3", band: 1,
    statement: <>What three numbers are printed?</>,
    code: `class P:
    x = 1

a, b = P(), P()
a.x = 5
P.x = 7
c = P()
print(a.x, b.x, c.x)`,
    answer: r`5,\ \ 7,\ \ 7`, verify: "5, 7, 7",
    solution: (
      <>
        <p>a has an <code>x</code> of its own now. b and c have none, so they find the one in the class, which is 7 at the time of printing.</p>
        <p><strong>Check:</strong> b was made <em>before</em> the class changed and still sees 7. Nothing was copied when it was made.</p>
      </>
    ),
  },
  {
    id: "ob-a4", band: 1,
    statement: <>What two numbers are printed?</>,
    code: `class Box:
    def __init__(self, v):
        self.v = v

def change(b, c):
    b.v += 1
    c = Box(100)
    c.v += 1

a, d = Box(3), Box(4)
change(a, d)
e = a
e.v *= 10
print(a.v, d.v)`,
    answer: r`40,\ \ 4`, verify: "40, 4",
    solution: (
      <>
        <p><code>b</code> is another name for the same box as <code>a</code>, so its value goes to 4. <code>c</code> is pointed at a new box, and the old one, <code>d</code>, never hears about it. Then{" "}
          <code>e</code> is <code>a</code> again: <M>{r`4 \times 10 = 40`}</M>.</p>
        <p><strong>Check:</strong> only three boxes were ever made, and only two are left at the end.</p>
      </>
    ),
  },
  {
    id: "ob-a5", band: 1, many: true,
    statement: <>Given <code>class Cat(Animal)</code> and <code>c = Cat()</code>, which of these are true?</>,
    options: opts(<code>isinstance(c, Animal)</code>, <code>isinstance(c, Cat)</code>, <code>type(c) == Animal</code>, <code>issubclass(Animal, Cat)</code>),
    verify: "A, B",
    solution: (
      <>
        <p>Every cat is an animal, so A and B hold. The exact type of c is <code>Cat</code>, so C is false. D says that every animal is a cat.</p>
        <p><strong>Check:</strong> <code>isinstance</code> follows the parents upwards. <code>type</code> doesn&rsquo;t.</p>
      </>
    ),
  },
  {
    id: "ob-b1", band: 2,
    statement: <>What three numbers are printed?</>,
    code: `class A:
    def __init__(self):
        self.n = 1
    def add(self, k):
        self.n += k

class B(A):
    def __init__(self):
        super().__init__()
        self.n *= 5
    def add(self, k):
        super().add(2 * k)
        return self.n

b = B()
print(b.add(3), b.add(1), A().n)`,
    answer: r`11,\ \ 13,\ \ 1`, verify: "11, 13, 1",
    solution: (
      <>
        <p>Making b runs the parent&rsquo;s <code>__init__</code> first, so <code>n</code> is 1, then 5. <code>add(3)</code> adds 6: 11. <code>add(1)</code> adds 2: 13. A fresh A starts at 1.</p>
        <p><strong>Check:</strong> without the <code>super().__init__()</code> line, <code>self.n *= 5</code> would fail, since there&rsquo;s no <code>n</code> yet.</p>
      </>
    ),
  },
  {
    id: "ob-b2", band: 2,
    statement: <>What three numbers are printed?</>,
    code: `class C:
    total = 0
    def add(self, k):
        self.total += k

a, b = C(), C()
a.add(3)
a.add(4)
C.total = 100
b.add(5)
print(a.total, b.total, C.total)`,
    answer: r`7,\ \ 105,\ \ 100`, verify: "7, 105, 100",
    solution: (
      <>
        <p>a&rsquo;s first <code>add</code> reads 0 from the class and writes 3 into a. From then on a uses its own: 7. b hasn&rsquo;t written anything yet when the class changes, so it reads 100 and writes 105 into itself.
          The class keeps 100.</p>
        <p><strong>Check:</strong> <code>self.total += k</code> is short for <code>self.total = self.total + k</code>. The right side searches, the left side doesn&rsquo;t.</p>
      </>
    ),
  },
  {
    id: "ob-b3", band: 2, many: true,
    statement: <>The class <code>P</code> stores its argument as <code>self.x</code> and defines no <code>__eq__</code>. After <code>a = P(1)</code>, <code>b = P(1)</code>, <code>c = a</code>, which are true?</>,
    options: opts(<code>a == b</code>, <code>a == c</code>, <code>a is c</code>, <code>a.x == b.x</code>),
    verify: "B, C, D",
    solution: (
      <>
        <p>Without an <code>__eq__</code>, <code>==</code> asks whether it&rsquo;s the same object. a and c are, a and b aren&rsquo;t. D compares two numbers, and those are equal.</p>
        <p><strong>Check:</strong> add <code>def __eq__(self, o): return self.x == o.x</code> and A becomes true as well. C can never be changed like that.</p>
      </>
    ),
  },
  {
    id: "ob-b4", band: 2,
    statement: <>What number is printed?</>,
    code: `class Item:
    rate = 10
    def __init__(self, price):
        self.price = price
    def tax(self):
        return self.price * self.rate // 100

class Book(Item):
    rate = 0

class Drink(Item):
    rate = 20
    def tax(self):
        return super().tax() + 1

print(sum(x.tax() for x in [Item(50), Book(80), Drink(30), Drink(5)]))`,
    answer: r`14`, verify: "14",
    solution: (
      <>
        <p>The tax formula is in <code>Item</code>, but <code>self.rate</code> is found in the object&rsquo;s own class. Item: <M>{r`50 \times 10 \mathbin{//} 100 = 5`}</M>. Book: 0. Drinks:{" "}
          <M>{r`6 + 1 = 7`}</M> and <M>{r`1 + 1 = 2`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`5 + 0 + 7 + 2 = 14`}</M>. The loop never asks what kind of item it has. That&rsquo;s the benefit.</p>
      </>
    ),
  },
  {
    id: "ob-b5", band: 2,
    statement: <>What four numbers are printed?</>,
    code: `class Bag:
    def __init__(self, v):
        self.v = list(v)
    def __len__(self):
        return len(set(self.v))
    def __getitem__(self, i):
        return self.v[-1 - i]

b = Bag("1213")
print(len(b), b[0], b[3], int(bool(Bag(""))))`,
    answer: r`3,\ \ 3,\ \ 1,\ \ 0`, verify: "3, 3, 1, 0",
    solution: (
      <>
        <p><code>len</code> counts different items: 1, 2, 3. The square brackets count from the back: <code>b[0]</code> is <code>v[-1]</code>, 3, and <code>b[3]</code> is <code>v[-4]</code>, the first, 1. An object
          whose length is 0 counts as false.</p>
        <p><strong>Check:</strong> four items are stored and <code>len</code> says 3. The class decides what its length means, sensible or not.</p>
      </>
    ),
  },
  {
    id: "ob-c1", band: 3,
    statement: <>What two numbers are printed?</>,
    code: `class A:
    def f(self):
        return 1

class B(A):
    def f(self):
        return 2 * super().f()

class C(A):
    def f(self):
        return 10 + super().f()

class D(B, C):
    pass

print(B().f(), D().f())`,
    hints: [<span key="1">Write down the order in which a D object is searched. Where does A stand?</span>, <span key="2">D, B, C, A. And <code>super()</code> inside B means the next one in <em>that</em> line.</span>],
    answer: r`2,\ \ 22`, verify: "2, 22",
    technique: "super() is the next class in the object's own line, not always the parent",
    solution: (
      <>
        <p>For a plain B the line is B, A, so <M>{r`2 \times 1 = 2`}</M>.</p>
        <p>For a D object it&rsquo;s D, B, C, A. D has no <code>f</code>, so B&rsquo;s is used. Its <code>super()</code> leads to C, and C&rsquo;s leads to A:</p>
        <MathBlock>{r`2 \times (10 + 1) = 22.`}</MathBlock>
        <p><strong>Check:</strong> A&rsquo;s <code>f</code> runs once, although two classes ask for it. That&rsquo;s what the single line is for.</p>
      </>
    ),
  },
  {
    id: "ob-c2", band: 3,
    statement: <>What two numbers are printed?</>,
    code: `class A:
    def __init__(self):
        self.n = self.start()
    def start(self):
        return 1

class B(A):
    def start(self):
        return 2 * A().n + 5

print(A().n, B().n)`,
    hints: [<span key="1">B has no <code>__init__</code>. Whose runs, and what is <code>self</code> then?</span>, <span key="2">The parent&rsquo;s runs with self a B, so it calls B&rsquo;s <code>start</code>. That one makes a separate, plain A.</span>],
    answer: r`1,\ \ 7`, verify: "1, 7",
    technique: "ask what kind of object self is before you follow a method call",
    solution: (
      <>
        <p>A plain A: <code>start</code> gives 1. For B, A&rsquo;s <code>__init__</code> runs and calls <code>self.start()</code>, which finds B&rsquo;s. That makes a new A, whose <code>n</code> is 1, and returns{" "}
          <M>{r`2 \times 1 + 5 = 7`}</M>.</p>
        <p><strong>Check:</strong> with <code>B().n</code> instead of <code>A().n</code> in that line, it would call itself for ever.</p>
      </>
    ),
  },
  {
    id: "ob-c3", band: 3,
    statement: <>What number is printed?</>,
    code: `class T:
    made = 0
    def __init__(self, n):
        T.made += 1
        self.kids = [T(k) for k in range(n)]

T(10)
print(T.made)`,
    hints: [<span key="1">Making one object makes others. Let <M>{r`c(n)`}</M> be how many <code>T(n)</code> makes in all. What&rsquo;s <M>{r`c(0)`}</M>, <M>{r`c(1)`}</M>, <M>{r`c(2)`}</M>?</span>, <span key="2"><M>{r`c(n) = 1 + c(0) + c(1) + \cdots + c(n-1)`}</M>. Compare it with the line for <M>{r`n - 1`}</M>.</span>],
    answer: r`1024`, verify: "1024",
    technique: "turn the code into a recurrence and subtract neighbouring lines",
    solution: (
      <>
        <p>The first few are 1, 2, 4, 8. In general <M>{r`c(n)`}</M> has one term more than <M>{r`c(n-1)`}</M>, namely <M>{r`c(n-1)`}</M> itself. So it doubles each time:</p>
        <MathBlock>{r`c(n) = 2^n, \qquad c(10) = 1024.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`c(3) = 1 + 1 + 2 + 4 = 8`}</M>.</p>
      </>
    ),
  },
  {
    id: "ob-c4", band: 3, many: true,
    statement: <><code>a.x</code> gives a value, but there&rsquo;s no <code>x</code> in a&rsquo;s own bag. Which of these must be true?</>,
    options: opts(<><code>x</code> is in a&rsquo;s class or one of its parents</>, <><code>del a.x</code> raises an error</>, <><code>a.x = 1</code> changes the class</>, <>another object of the same class can read <code>x</code> too</>),
    hints: [<span key="1">Where can the value have come from? Go through the search rule.</span>, <span key="2">Writing and deleting don&rsquo;t search. They only touch the object&rsquo;s own bag.</span>],
    verify: "A, B, D",
    technique: "reading searches upwards; writing and deleting stay at the object",
    solution: (
      <>
        <p>If it isn&rsquo;t in the object, it was found in the class or above: <strong>A</strong>. Any other object of that class searches the same places: <strong>D</strong>. Deleting works on a&rsquo;s own bag, and
          there&rsquo;s nothing there to delete: <strong>B</strong>. And <strong>C</strong> is false, because writing puts a new <code>x</code> into a and leaves the class alone.</p>
        <p><strong>Check:</strong> after <code>a.x = 1</code>, <code>del a.x</code> works. Then <code>a.x</code> gives the old value again.</p>
      </>
    ),
  },
];
