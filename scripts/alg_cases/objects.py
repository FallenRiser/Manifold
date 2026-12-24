"""Answers for programming-and-algorithms/classes-and-objects: the shown code is run, and each statement is tried
on real classes."""
import math_cases as mc

CONTENT, PAGE = "src/content/algorithms/objects.tsx", mc.ALG + "classes-and-objects/page.tsx"


class Dog:
    def __init__(self, name):
        self.name = name

    def bark(self):
        return self.name + "!"


class Animal:
    x = 4


class Cat(Animal):
    pass


class P:
    def __init__(self, x):
        self.x = x


def fails(f):
    try:
        f()
        return False
    except (AttributeError, TypeError):
        return True


def compute():
    c, w = mc.shown(CONTENT), mc.shown(PAGE)
    out = {f"o-w{i}": mc.ints(mc.run(w[f"w{i}"])) for i in range(1, 5)}
    for k in ("a1", "a3", "a4", "b1", "b2", "b4", "b5", "c1", "c2", "c3"):
        out[f"ob-{k}"] = mc.ints(mc.run(c[f"ob-{k}"]))
    a, b = Dog("Rex"), Dog("Pip")
    import keyword
    out["ob-a2"] = mc.letters(a.bark() == Dog.bark(a), Dog.__init__(a, "Rex") is a, keyword.iskeyword("self"), a.name != b.name)
    cat = Cat()
    out["ob-a5"] = mc.letters(isinstance(cat, Animal), isinstance(cat, Cat), type(cat) == Animal, issubclass(Animal, Cat))
    p, q = P(1), P(1)
    s = p
    out["ob-b3"] = mc.letters(p == q, p == s, p is s, p.x == q.x)
    # cat.x is found in the parent, not in the cat
    assert cat.x == 4 and "x" not in vars(cat)
    gone = fails(lambda: delattr(cat, "x"))
    other = Cat().x == 4
    cat.x = 1
    out["ob-c4"] = mc.letters(any("x" in vars(k) for k in type(cat).__mro__), gone, Animal.x != 4 or "x" in vars(Cat), other)
    # the prediction, and the order of search claimed in the text
    assert mc.run("class Dog:\n    legs = 4\na, b = Dog(), Dog()\na.legs = 3\nDog.legs = 5\nprint(a.legs, b.legs)") == ["3 5"]
    assert mc.run("class A: pass\nclass B(A): pass\nclass C(A): pass\nclass D(B, C): pass\nprint(*[k.__name__ for k in D.__mro__[:4]])") == ["D B C A"]
    return out
