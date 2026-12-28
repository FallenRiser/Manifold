import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<>An <strong>object</strong> carries its own data, here <code>litres</code>. The method <code>use</code> takes something out if there’s enough, and returns how much it gave. Follow <code>t.litres</code> through the calls, from left to right.</>}
        steps={[
          { do: <>Go call by call. Is there enough? Then take it away. If not, nothing changes.</>, why: <><RowTable cols="call enough returns left" rows="use(4) yes 4 6 | use(8) no 0 6 | use(6) yes 6 0" /><MathBlock tight>{r`4 \quad 0 \quad 6 \quad 0`}</MathBlock></> },
        ]}
        check={<>What was taken and what’s left must add up to the start: <M>{r`4 + 0 + 6 + 0 = 10`}</M>. And the third call works because the test is <code>{"<="}</code>: exactly 6 are enough.</>}
      />
    ),
  },
  {
    id: "ob-a2", band: 1, many: true,
    statement: <><code>Dog</code> is a class with a method <code>bark(self)</code>, and <code>a = Dog(&quot;Rex&quot;)</code>. Which statements are true?</>,
    options: opts(<><code>a.bark()</code> does the same as <code>Dog.bark(a)</code></>, <><code>__init__</code> has to return the new object</>, <><code>self</code> is a reserved word in Python</>, <>two dogs can hold different values under the same name</>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>A <strong>class</strong> is a plan, an object is one thing built from it. The dot in <code>a.bark()</code> means: look up <code>bark</code> in the class, and hand over <code>a</code> as the first value. That’s what <code>self</code> is.</>}
        choices={[
          <>That’s just what the dot does: Python looks up <code>bark</code> in the class and puts <code>a</code> in as the first value, <code>self</code>. So both lines run the same function with the same object.</>,
          <><code>__init__</code> fills an object that exists already. It returns nothing.</>,
          <><code>self</code> is only a habit. Any name would work for the first parameter.</>,
          <>Each object has a bag of its own. That’s the point of having objects.</>,
        ]}
        right="A, D"
        check={<>For B, returning something other than <code>None</code> from <code>__init__</code> is even an error. And do keep writing <code>self</code>: everybody who reads your code expects it.</>}
      />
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
      <Solve
        idea={<>When you <strong>read</strong> <code>a.x</code>, Python looks in the object first, and then in the class. When you <strong>write</strong> <code>a.x = …</code>, it always goes into the object. So a gets an x of its own, and the others go on using the one in the class.</>}
        steps={[
          { do: <><code>a.x = 5</code>: a has its own now.</> },
          { do: <><code>P.x = 7</code>: the class changes.</> },
          { do: <>b and c have none of their own, so they find the 7.</>, math: r`5 \quad 7 \quad 7` },
        ]}
        check={<>b was made <strong>before</strong> the class changed, and still sees 7. Nothing was copied when it was made: it looks each time.</>}
      />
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
      <Solve
        idea={<>Again boxes and arrows. In <code>change</code>, <code>b</code> is a second name for the box a, and <code>c</code> for the box d. <code>b.v += 1</code> changes the box. <code>c = Box(100)</code> only moves the name <code>c</code>.</>}
        steps={[
          { do: <>Go line by line, and always ask which of the two objects is meant.</>, why: <><RowTable cols="line a.v d.v" rows="at_the_start 3 4 | b.v_+=_1 4 4 | c_=_Box(100) 4 4 | c.v_+=_1 4 4 | e_=_a 4 4 | e.v_*=_10 40 4" /><MathBlock tight>{r`40 \quad 4`}</MathBlock></> },
        ]}
        check={<>The new box went from 100 to 101, and nobody ever saw it. <code>e</code> is just another name for a, so <M>{r`4 \cdot 10 = 40`}</M> shows up in <code>a.v</code>.</>}
      />
    ),
  },
  {
    id: "ob-a5", band: 1, many: true,
    statement: <>Given <code>class Cat(Animal)</code> and <code>c = Cat()</code>, which of these are true?</>,
    options: opts(<code>isinstance(c, Animal)</code>, <code>isinstance(c, Cat)</code>, <code>type(c) == Animal</code>, <code>issubclass(Animal, Cat)</code>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<><code>class Cat(Animal)</code> means: every cat <strong>is an</strong> animal. <code>isinstance</code> follows this upwards. <code>type</code> asks for the exact class and doesn’t look up.</>}
        choices={[
          <><code>isinstance</code> also counts the classes above. <code>Cat</code> was built from <code>Animal</code>, so every cat is an animal too.</>,
          <><code>c</code> was made by calling <code>Cat</code>, so it’s a cat in the most direct sense.</>,
          <><code>type(c)</code> gives the exact class, and that’s <code>Cat</code>. <code>Cat</code> and <code>Animal</code> are two different classes, so the comparison is False.</>,
          <>This asks “is every animal a cat?”, and that’s the wrong way round. <code>issubclass(Cat, Animal)</code> would be True.</>,
        ]}
        right="A, B"
        check={<><code>issubclass(Cat, Animal)</code> would be True. In practice use <code>isinstance</code>: it still works if somebody later makes a class <code>Kitten(Cat)</code>.</>}
      />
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
      <Solve
        idea={<>B inherits from A and <strong>extends</strong> its methods: <code>super()</code> calls the version of the parent. Follow <code>n</code> through the constructor and the two calls. The third value uses a fresh object of class A.</>}
        steps={[
          { do: <>Making b: the parent’s <code>__init__</code> sets n to 1, then <code>n *= 5</code>.</>, math: r`n = 5` },
          { do: <><code>add(3)</code>: the parent adds <M>{r`2 \cdot 3`}</M>.</>, math: r`5 + 6 = 11` },
          { do: <><code>add(1)</code>: it adds <M>{r`2 \cdot 1`}</M>.</>, math: r`11 + 2 = 13` },
          { do: <><code>A()</code> makes a new object of the parent class. It has nothing to do with b, so its n is</>, math: r`1` },
        ]}
        check={<>Without the line <code>super().__init__()</code>, <code>self.n *= 5</code> would fail: there’s no <code>n</code> yet. Python doesn’t call the parent’s constructor by itself.</>}
      />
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
      <Solve
        idea={<><code>self.total += k</code> means <code>self.total = self.total + k</code>. The right side <strong>reads</strong>: first in the object, then in the class. The left side <strong>writes</strong>, always into the object. So the first <code>add</code> gives the object a total of its own.</>}
        steps={[
          { do: <>a.add(3): reads 0 from the class, writes 3 into a. a.add(4): reads 3, writes 7.</> },
          { do: <><code>C.total = 100</code> changes the class only.</> },
          { do: <>b.add(5): b has none yet, so it reads 100 and writes 105 into b.</>, math: r`7 \quad 105 \quad 100` },
        ]}
        check={<>So a value in the class works like a starting value, until the object writes its own. If you want one counter for all, write <code>C.total += k</code>.</>}
      />
    ),
  },
  {
    id: "ob-b3", band: 2, many: true,
    statement: <>The class <code>P</code> stores its argument as <code>self.x</code> and defines no <code>__eq__</code>. After <code>a = P(1)</code>, <code>b = P(1)</code>, <code>c = a</code>, which are true?</>,
    options: opts(<code>a == b</code>, <code>a == c</code>, <code>a is c</code>, <code>a.x == b.x</code>),
    verify: "B, C, D",
    solution: (
      <Solve
        idea={<>Without an <code>__eq__</code>, a class doesn’t know what “equal” should mean. Then <code>==</code> asks the same as <code>is</code>: is it the <strong>same object</strong>? But <code>.x</code> gives numbers, and numbers know how to compare.</>}
        choices={[
          <>Without an <code>__eq__</code>, <code>==</code> asks whether it’s the same object. <code>P(1)</code> was called twice, so <code>a</code> and <code>b</code> are two objects. The answer is False, although both hold a 1.</>,
          <><code>c = a</code> makes no new object, it only gives the old one a second name. An object is always equal to itself, so this is True.</>,
          <><code>is</code> asks whether both names stand for the same object. They do, since <code>c = a</code> copied nothing.</>,
          <>Now you compare the two numbers inside, not the two objects. Both are 1, and <code>1 == 1</code> is True.</>,
        ]}
        right="B, C, D"
        check={<>Add <code>def __eq__(self, o): return self.x == o.x</code>, and A becomes True as well. C can never be changed like that: <code>is</code> can’t be redefined.</>}
      />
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
      <Solve
        idea={<>The formula stands once, in <code>Item</code>. But <code>self.rate</code> is looked up in the object’s <strong>own</strong> class first. So each kind brings its own rate, and <code>Drink</code> also changes the formula a little.</>}
        steps={[
          { do: <>Take the items one at a time, with the rate of their own class, and add up the taxes.</>, why: <><RowTable cols="item rate tax" rows="Item(50) 10 5 | Book(80) 0 0 | Drink(30) 20 6_+_1 | Drink(5) 20 1_+_1" /><MathBlock tight>{r`5 + 0 + 7 + 2 = 14`}</MathBlock></> },
        ]}
        check={<>The loop never asks what kind of item it has. If you add a class <code>Toy</code> tomorrow, the loop stays as it is. That’s what classes are good for.</>}
      />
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
      <Solve
        idea={<>The names with two underscores say what the ordinary signs do for this class: <code>len(b)</code> calls <code>__len__</code>, <code>b[i]</code> calls <code>__getitem__</code>. So look into the class to see what they mean <strong>here</strong>.</>}
        steps={[
          { do: <><code>len</code> counts the <strong>different</strong> items of 1, 2, 1, 3.</>, math: r`3` },
          { do: <><code>b[i]</code> counts from the back: <code>b[0]</code> is <code>v[-1]</code>, <code>b[3]</code> is <code>v[-4]</code>.</>, math: r`3, \qquad 1` },
          { do: <>An object with the length 0 counts as false.</>, math: r`0` },
        ]}
        check={<>Four items are stored, and <code>len</code> says 3. The class decides what its length means, sensible or not. The first <code>3</code> is a number, the second a letter; printed they look the same.</>}
      />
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
      <Solve
        idea={<>With two parents Python puts all classes into <strong>one line</strong>, in which every class stands before its parents. <code>super()</code> means: the next one <strong>in this line</strong>, and that needn’t be the parent.</>}
        steps={[
          { do: <>For a B object the line is B, A.</>, math: r`2 \cdot 1 = 2` },
          { do: <>For a D object the line is D, B, C, A. D has no <code>f</code>, so B’s is used. Its <code>super()</code> leads to C, and C’s to A.</>, math: r`2 \cdot (10 + 1) = 22` },
        ]}
        check={<>A’s <code>f</code> runs only once, although two classes ask for it. That’s what the single line is for. You can look at it with <code>D.__mro__</code>.</>}
      />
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
      <Solve
        idea={<>A’s <code>__init__</code> calls <code>self.start()</code>. Which <code>start</code>? The one of the object’s <strong>own</strong> class. So if a B is being made, A’s constructor uses B’s version, although A knows nothing of B.</>}
        steps={[
          { do: <>A plain A: <code>start</code> gives 1.</>, math: r`n = 1` },
          { do: <>A B: B’s <code>start</code> makes a new A (with n = 1) and works out</>, math: r`2 \cdot 1 + 5 = 7` },
        ]}
        check={<>With <code>B().n</code> in place of <code>A().n</code> in that line, making a B would need another B, and so on for ever. Python would stop with a <code>RecursionError</code>.</>}
      />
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
      <Solve
        idea={<>Let <M>{r`c(n)`}</M> be the number of objects that <code>T(n)</code> makes: itself, and everything its children make. It has the children <code>T(0)</code>, <code>T(1)</code>, …, <code>T(n - 1)</code>. Write out the first few and look for the pattern.</>}
        steps={[
          { do: <><code>T(0)</code> has no kids, so it makes only itself.</>, math: r`c(0) = 1` },
          { do: <>Each next one makes itself and then all the smaller ones.</>, math: r`c(1) = 1 + 1 = 2, \quad c(2) = 1 + 1 + 2 = 4, \quad c(3) = 1 + 1 + 2 + 4 = 8` },
          { do: <>Each has one term more than the one before, namely <M>{r`c(n - 1)`}</M> itself. So it doubles.</>, math: r`c(10) = 2^{10} = 1024` },
        ]}
        check={<>Why does it double? <M>{r`c(n) = [1 + c(0) + \cdots + c(n-2)] + c(n-1)`}</M>, and the bracket is <M>{r`c(n-1)`}</M>. All of them count in the class: <code>T.made</code>, not <code>self.made</code>.</>}
      />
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
      <Solve
        idea={<>Reading looks in the object first, then in its class, then in the parents. Writing and deleting work <strong>only</strong> on the object’s own bag. So if <code>a.x</code> gives something and a has no x, it came from above.</>}
        choices={[
          <>If the object itself doesn’t have <code>x</code>, Python looks in its class and then in the classes above. There’s nowhere else it could have come from.</>,
          <><code>del a.x</code> only looks in the object’s own bag. There’s no <code>x</code> in it, so there’s nothing to delete, and you get an <code>AttributeError</code>.</>,
          <>Writing always goes into the object itself. So <code>a</code> gets an <code>x</code> of its own that hides the one in the class. The class stays as it was.</>,
          <>If <code>x</code> isn’t in the object’s own bag, Python finds it in the class or in a class above. Another object of the same class searches in exactly these places, so it finds the same <code>x</code>.</>,
        ]}
        right="A, B, D"
        check={<>After <code>a.x = 1</code>, <code>del a.x</code> works. Then <code>a.x</code> gives the old value from the class again. So an entry in the object only <strong>covers</strong> the one in the class.</>}
      />
    ),
  },
];
