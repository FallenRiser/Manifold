import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";
import { Chain } from "@/components/labs/PointerLab";

// Practice set for programming-and-algorithms/linked-lists. scripts/alg_cases/linked.py runs the code and
// counts every `next` that is followed on real lists.
const r = String.raw;

const llB4 = `1 2 3`;

export const LINKED_PROBLEMS: Problem[] = [
  {
    id: "ll-a1", band: 1,
    statement: <>What three numbers are printed?</>,
    code: `class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

head = None
for v in [4, 1, 3]:
    head = Node(v, head)

p = head
while p:
    print(p.value, end=" ")
    p = p.next`,
    answer: r`3,\ \ 1,\ \ 4`, verify: "3, 1, 4",
    solution: (
      <>
        <p>Each new node points at the old head and becomes the new one, so every item goes in at the front. The last to arrive is printed first: 3 1 4.</p>
        <p><strong>Check:</strong> adding at the front is a push. This linked list is a stack, and it comes out in stack order.</p>
      </>
    ),
  },
  {
    id: "ll-a2", band: 1, many: true,
    statement: <>A singly linked list has <M>n</M> nodes, and all you keep is <code>head</code>. Which of these take a fixed amount of work, however large{" "}
      <M>n</M> is?</>,
    options: opts("putting a new item first", "reading the last item", "removing the first item", "adding an item after a node you already have a name for"),
    verify: "A, C, D",
    solution: (
      <>
        <p>A, C and D change one or two arrows near something you&rsquo;re already holding. To read the last item you have to walk there: <M>{r`n - 1`}</M>{" "}
          steps.</p>
        <p><strong>Check:</strong> ask of each one, &ldquo;am I already there?&rdquo; Only for the last item is the answer no. Keeping a second name, <code>tail</code>,
          would fix it.</p>
      </>
    ),
  },
  {
    id: "ll-a3", band: 1,
    statement: <>You want the new node <code>x</code> to come straight after <code>p</code>, with the rest of the list after it. Which two lines, in this order, do it?</>,
    options: opts(<code>x.next = p.next; p.next = x</code>, <code>p.next = x; x.next = p.next</code>, <code>p.next = x; x.next = p</code>, <code>x.next = p; p.next = x.next</code>),
    verify: "A",
    solution: (
      <>
        <p><code>x</code> first takes hold of the rest, then <code>p</code> lets go of it. In B, <code>p.next</code> is already <code>x</code> by the time it&rsquo;s read, so{" "}
          <code>x</code> ends up pointing to itself. C makes a loop of two. D makes <code>p</code> point to itself.</p>
        <p><strong>Check:</strong> read the right-hand sides. The old value of <code>p.next</code> is the only way to the rest, so it has to be read before it&rsquo;s
          overwritten.</p>
      </>
    ),
  },
  {
    id: "ll-a4", band: 1,
    statement: <>A linked list has 50 nodes and you start at <code>head</code>, the first one. How many times do you follow <code>next</code> to stand on the 20th node? How many
      times to reach <code>None</code> at the end?</>,
    answer: r`19,\ \ 50`, verify: "19, 50",
    solution: (
      <>
        <p>You already stand on the first node, so the 20th is 19 steps away. The last node is 49 steps away, and one more step leads to <code>None</code>.</p>
        <p><strong>Check:</strong> with one node, 0 steps reach it and 1 step reaches <code>None</code>.</p>
      </>
    ),
  },
  {
    id: "ll-a5", band: 1,
    statement: <>What two numbers are printed?</>,
    code: `class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

head = None
for v in range(9, 0, -1):
    head = Node(v, head)            # the list is 1, 2, ..., 9

p = head
while p and p.next:
    p.next = p.next.next
    p = p.next

count, total, p = 0, 0, head
while p:
    count, total, p = count + 1, total + p.value, p.next
print(count, total)`,
    answer: r`5,\ \ 25`, verify: "5, 25",
    solution: (
      <>
        <p><code>p.next = p.next.next</code> skips over the following node, which removes it. Then <code>p</code> moves on to the one after. So every second node goes: 1, 3, 5, 7,
          9 remain. That&rsquo;s 5 nodes with total 25.</p>
        <p><strong>Check:</strong> the removed ones are 2, 4, 6, 8, which add to 20, and <M>{r`25 + 20 = 45 = 1 + 2 + \cdots + 9`}</M>.</p>
      </>
    ),
  },
  {
    id: "ll-b1", band: 2,
    statement: <>What does this print?</>,
    code: `class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def f(head, k):
    prev, cur = None, head
    for _ in range(k):
        rest = cur.next
        cur.next = prev
        prev = cur
        cur = rest
    head.next = cur
    return prev

p = f(Node(1, Node(2, Node(3, Node(4, Node(5, Node(6)))))), 4)
while p:
    print(p.value, end=" ")
    p = p.next`,
    options: opts(<code>4 3 2 1 5 6</code>, <code>4 3 2 1</code>, <code>6 5 4 3 2 1</code>, <code>1 2 6 5 4 3</code>),
    verify: "A",
    solution: (
      <>
        <p>The loop is the usual reversal, stopped after 4 nodes. At that point <code>prev</code> is on 4, <code>cur</code> is on 5, and node 1 has become the end of the reversed
          part. <code>head.next = cur</code> joins node 1 to node 5: 4 3 2 1 5 6.</p>
        <p><strong>Check:</strong> without that line you&rsquo;d get B, and 5 and 6 would be lost when the function ends.</p>
      </>
    ),
  },
  {
    id: "ll-b2", band: 2,
    statement: <>To find the 7th node from the end of a 30-node list, one pointer is sent 7 steps ahead of <code>head</code>. Then a second pointer starts at <code>head</code>, and
      both move one step at a time until the first one is <code>None</code>. How many steps does the second pointer make? Which node is it on, counting from 1?</>,
    answer: r`23,\ \ 24`, verify: "23, 24",
    solution: (
      <>
        <p>From <code>head</code> to <code>None</code> is 30 steps. The first pointer has done 7 of them, so 23 are left, and the second makes the same 23. It started on node 1, so
          it&rsquo;s on node 24.</p>
        <p><strong>Check:</strong> nodes 24, 25, …, 30 are seven nodes, so 24 is the 7th from the end. The gap between the pointers never changes, and you never had to know the
          length.</p>
      </>
    ),
  },
  {
    id: "ll-b3", band: 2, many: true,
    statement: <>The same <M>n</M> items are stored in an array and in a singly linked list. Which statements are true?</>,
    options: opts("Reading item number 500 takes constant time in the array but not in the linked list.", "If the items are sorted, binary search takes Θ(log n) time in both.",
      "Removing the first item takes constant time in the linked list but not in the array.", "The linked list needs less memory."),
    verify: "A, C",
    solution: (
      <>
        <p><strong>A:</strong> an array works out the address, a list has to walk. <strong>C:</strong> the list moves one name, the array moves everyone up.</p>
        <p><strong>B</strong> fails because binary search has to jump to the middle, and here walking to the first middle alone takes about <M>{r`n/2`}</M> steps.{" "}
          <strong>D</strong> fails because every node stores an extra pointer.</p>
        <p><strong>Check:</strong> A and C are the whole trade. Arrays are good at jumping and linked lists are good at splicing.</p>
      </>
    ),
  },
  {
    id: "ll-b4", band: 2,
    statement: <>The list <code>a</code> starts like this. What four numbers are printed? <Chain list={llB4} names={{ a: 0 }} /></>,
    code: `class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

a = Node(1, Node(2, Node(3)))
b = Node(9, a.next)
b.next.value = 7
a.next = b

p = a
while p:
    print(p.value, end=" ")
    p = p.next`,
    answer: r`1,\ \ 9,\ \ 7,\ \ 3`, verify: "1, 9, 7, 3",
    solution: (
      <>
        <p><code>b</code> is a new node, 9, pointing at the <em>same</em> node 2 that <code>a</code> points at. Changing <code>b.next.value</code> changes that shared node to 7. Then{" "}
          <code>a.next = b</code> puts 9 between 1 and it: 1 9 7 3.</p>
        <p><strong>Check:</strong> only two nodes were ever touched, the shared one and node 1. Nothing was copied, so a change made through one name shows through the
          other.</p>
      </>
    ),
  },
  {
    id: "ll-b5", band: 2, many: true,
    statement: <>The only name you have is <code>p</code>, somewhere in the middle of a singly linked list. You don&rsquo;t have <code>head</code>. Which of these can you do in a fixed
      amount of work?</>,
    options: opts(<>add an item just after <code>p</code></>, <>remove the item just after <code>p</code></>, <>make the list read as if <code>p</code>&rsquo;s own item had been removed</>,
      <>find the node just before <code>p</code></>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A and B are the ordinary two lines and one line. C looks impossible, since the node before <code>p</code> is out of reach. But you can copy the next item into{" "}
          <code>p</code> and then remove the next node. The list reads right.</p>
        <p>D can&rsquo;t be done at all, at any price: every arrow points away from it.</p>
        <p><strong>Check:</strong> the trick in C needs a next node. If <code>p</code> were last, you&rsquo;d be stuck, which is why the question says &ldquo;in the middle&rdquo;.</p>
      </>
    ),
  },
  {
    id: "ll-c1", band: 3,
    statement: <>A list has 21 nodes in a row, and then it runs into a loop of 10 nodes. A slow pointer moves 1 node per turn and a fast one 2, both from <code>head</code>. On which
      turn do they first stand on the same node? And if the fast one moved 3 nodes per turn?</>,
    hints: [<span key="1">Once both are in the loop, only the gap between them matters. How fast does it grow?</span>, <span key="2">After <M>t</M> turns the fast one is <M>t</M> ahead, or{" "}
      <M>{r`2t`}</M> in the second case. They meet when that&rsquo;s a multiple of 10 and the slow one is already in the loop.</span>],
    answer: r`30,\ \ 25`, verify: "30, 25",
    technique: "in a loop only the gap matters, counted round the loop",
    solution: (
      <>
        <p>They can only meet inside the loop, because on the way in the fast one is always ahead. The slow one enters after 21 turns. From then on, they&rsquo;re together exactly when the
          fast one is ahead by a whole number of loops.</p>
        <p><strong>Two at a time:</strong> it&rsquo;s ahead by <M>t</M>, so <M>t</M> must be a multiple of 10 and at least 21: turn 30.</p>
        <p><strong>Three at a time:</strong> it&rsquo;s ahead by <M>{r`2t`}</M>, so <M>t</M> must be a multiple of 5 and at least 21: turn 25.</p>
        <p><strong>Check:</strong> at turn 25, slow has gone 4 past the entrance. Fast has gone <M>{r`75 - 21 = 54`}</M>, which is 5 loops and 4 more. Same node.</p>
      </>
    ),
  },
  {
    id: "ll-c2", band: 3,
    statement: <>What two numbers are printed?</>,
    code: `class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def total(p):
    s = 0
    while p:
        s, p = s + p.value, p.next
    return s

head = None
for v in range(100, 0, -1):
    head = Node(v, head)            # the list is 1, 2, ..., 100
second = head.next

p = head
while p:
    rest = p.next
    p.next = rest.next if rest else None
    p = rest
print(total(head), total(second))`,
    hints: [<span key="1">Do it for a list of 5 nodes and draw the arrows. Where does each node point afterwards?</span>, <span key="2">Every node now points two places on. So what does a walk from
      node 1 see, and a walk from node 2?</span>],
    answer: r`2500,\ \ 2550`, verify: "2500, 2550",
    technique: "say what one round does to every node, then step back and look at the shape",
    solution: (
      <>
        <p>Each node, in order, is pointed at the node two places on. When node <M>k</M> is handled, node <M>{r`k + 1`}</M> still has its old arrow, so the target is right. The list has
          unzipped into two: 1, 3, 5, … and 2, 4, 6, ….</p>
        <MathBlock>{r`1 + 3 + \cdots + 99 = 50^2 = 2500, \qquad 2 + 4 + \cdots + 100 = 50 \times 51 = 2550.`}</MathBlock>
        <p><strong>Check:</strong> together they make <M>{r`5050 = 1 + 2 + \cdots + 100`}</M>, so no node was lost. And each even number is 1 more than the odd one before it, a difference of
          50.</p>
      </>
    ),
  },
  {
    id: "ll-c3", band: 3,
    statement: <>What two numbers are printed?</>,
    code: `class Node:
    def __init__(self, value, next=None):
        self.value, self.next = value, next

def f(head):
    p = head.next
    while p.next:
        x = p.next
        p.next = x.next
        x.next = head.next
        head.next = x

head = None
for v in range(10, 0, -1):
    head = Node(v, head)            # the list is 1, 2, ..., 10

for _ in range(101):
    f(head)

items = []
while head:
    items.append(head.value)
    head = head.next
print(items[2], items[-1])`,
    hints: [<span key="1">Work out what one call does, using 1, 2, 3, 4. Then ask what a second call does.</span>, <span key="2">It takes each later node and puts it right behind the first. That turns everything
      after the first node round.</span>],
    answer: r`9,\ \ 2`, verify: "9, 2",
    technique: "find what doing it twice does",
    solution: (
      <>
        <p>One call on 1, 2, 3, 4: <code>p</code> stays on 2. The 3 is moved behind the 1, giving 1 3 2 4. Then the 4, giving 1 4 3 2. So <code>f</code> keeps the first node and
          reverses the rest.</p>
        <p>Reversing twice changes nothing, so 101 calls do the same as one: 1 10 9 8 … 2. The third item is 9 and the last is 2.</p>
        <p><strong>Check:</strong> the loop ends when <code>p</code>, which is always on the 2 in the first call, has no next. So 2 finishes last.</p>
      </>
    ),
  },
  {
    id: "ll-c4", band: 3, many: true,
    statement: <>There are 10 nodes, and every one of them points to one of the 10, possibly itself. Nobody points to <code>None</code>. You start on some node and keep following{" "}
      <code>next</code>. Which of these must be true?</>,
    options: opts("Within 10 steps you stand on a node you've already been on.", "You visit all 10 nodes sooner or later.", "At least one node lies on a loop.",
      "If no two nodes point to the same node, you come back to where you started."),
    hints: [<span key="1">You can&rsquo;t stop and there are only 10 places. What has to happen?</span>, <span key="2">For the last one, look at the first node you visit twice. How many arrows arrive at it?</span>],
    verify: "A, C, D",
    technique: "finite places and no way out means a repeat; the first repeat is where two arrows meet",
    solution: (
      <>
        <p><strong>A:</strong> after 10 steps you&rsquo;ve stood on 11 nodes, counting the start, and there are only 10. So one repeats. From one visit to the next is a loop, which gives{" "}
          <strong>C</strong>.</p>
        <p><strong>D:</strong> take the first node you visit twice. If it isn&rsquo;t the start, you came to it from two different nodes: once on the way in, once round the loop. That&rsquo;s two arrows into
          one node, which isn&rsquo;t allowed. So it&rsquo;s the start.</p>
        <p><strong>B</strong> fails at once if the start points to itself.</p>
        <p><strong>Check:</strong> the picture is always a straight part leading into a ring, like the letter rho. D says that the straight part has length 0.</p>
      </>
    ),
  },
];
