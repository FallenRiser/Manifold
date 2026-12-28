import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<>A <strong>linked list</strong> is a chain of nodes, each with a value and an arrow to the next. <code>Node(v, head)</code> makes a node that points at the old first one, and then <code>head</code> moves to the new one. So every item goes in <strong>at the front</strong>.</>}
        steps={[
          { do: <>Follow the chain step by step.</>, why: <><RowTable cols="v chain" rows="4 4 | 1 1_→_4 | 3 3_→_1_→_4" /></> },
          { do: <>The second loop walks along and prints.</>, math: r`3 \ 1 \ 4` },
        ]}
        check={<>The last to arrive is printed first. So adding at the front makes a <strong>stack</strong>. To keep the order you’d have to add at the end, and for that you need to know where the end is.</>}
      />
    ),
  },
  {
    id: "ll-a2", band: 1, many: true,
    statement: <>A singly linked list has <M>n</M> nodes, and all you keep is <code>head</code>. Which of these take a fixed amount of work, however large{" "}
      <M>n</M> is?</>,
    options: opts("putting a new item first", "reading the last item", "removing the first item", "adding an item after a node you already have a name for"),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>Ask for each: am I already <strong>there</strong>? Changing an arrow or two is a fixed amount of work. Walking along the list isn’t.</>}
        choices={[
          <>Make a new node, let it point to the old first node, and let <code>head</code> name the new one. That’s the same work for every length.</>,
          <>From <code>head</code> you can only walk from node to node. The last one is <M>{r`n - 1`}</M> steps away, so a longer list takes longer.</>,
          <>You only have to move <code>head</code> on to the second node. That’s one step, whether the list has 5 nodes or 5 million.</>,
          <>You’re already at the right place. The new node takes over the rest of the list, and the old node points to the new one. Two arrows, whatever the length.</>,
        ]}
        right="A, C, D"
        check={<>Only for the last item is the answer no. A second name, <code>tail</code>, that always points to the last node would repair it.</>}
      />
    ),
  },
  {
    id: "ll-a3", band: 1,
    statement: <>You want the new node <code>x</code> to come straight after <code>p</code>, with the rest of the list after it. Which two lines, in this order, do it?</>,
    options: opts(<code>x.next = p.next; p.next = x</code>, <code>p.next = x; x.next = p.next</code>, <code>p.next = x; x.next = p</code>, <code>x.next = p; p.next = x.next</code>),
    verify: "A",
    solution: (
      <Solve
        idea={<>The arrow <code>p.next</code> is the <strong>only way</strong> to the rest of the list. If you overwrite it first, the rest is lost. So the new node must take hold of the rest <strong>before</strong> <code>p</code> lets go.</>}
        choices={[
          <>First <code>x</code> takes hold of everything behind <code>p</code>. Only then does <code>p</code> let go and point to <code>x</code>. So nothing gets lost.</>,
          <>When <code>p.next</code> is read in the second line, it’s already <code>x</code>. So <code>x</code> points to itself.</>,
          <>After the first line, <code>p</code> points to <code>x</code>. After the second, <code>x</code> points back to <code>p</code>. The two form a loop, and the rest of the list is lost.</>,
          <>After the first line, <code>x.next</code> is <code>p</code>. The second line then lets <code>p</code> point to <code>x.next</code>, and that’s <code>p</code> itself. So <code>p</code> points to itself, and the rest is lost.</>,
        ]}
        right="A"
        check={<>Read the right-hand sides. The old value of <code>p.next</code> has to be read before it’s overwritten. In Python you could write both in one line: <code>x.next, p.next = p.next, x</code>.</>}
      />
    ),
  },
  {
    id: "ll-a4", band: 1,
    statement: <>A linked list has 50 nodes and you start at <code>head</code>, the first one. How many times do you follow <code>next</code> to stand on the 20th node? How many
      times to reach <code>None</code> at the end?</>,
    answer: r`19,\ \ 50`, verify: "19, 50",
    solution: (
      <Solve
        idea={<>You already <strong>stand</strong> on the first node. So to get to node number <M>{r`k`}</M>, you follow the arrow <M>{r`k - 1`}</M> times. And after the last node there’s one more arrow, to <code>None</code>.</>}
        steps={[
          { do: <>You start on the first item, so the 20th is 19 steps away.</>, math: r`20 - 1 = 19` },
          { do: <>To the last, and one more.</>, math: r`49 + 1 = 50` },
        ]}
        check={<>Test with one node: 0 steps reach it, 1 step reaches <code>None</code>. That’s the pattern: <M>{r`n - 1`}</M> and <M>{r`n`}</M>.</>}
      />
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
      <Solve
        idea={<>The first loop makes the list 1, 2, …, 9 (it counts downwards, and each goes to the front). In the second, <code>p.next = p.next.next</code> jumps over the next node, and that removes it. Then <code>p</code> moves on. So <strong>every second</strong> node goes.</>}
        steps={[
          { do: <>Standing on 1, remove 2. Move to 3, remove 4. And so on.</>, math: r`1, \ 3, \ 5, \ 7, \ 9` },
          { do: <>The odd numbers from 1 to 9 are left. Count them, and add them up.</>, math: r`5, \qquad 1 + 3 + 5 + 7 + 9 = 25` },
        ]}
        check={<>The removed ones are 2, 4, 6, 8 with the sum 20. And <M>{r`25 + 20 = 45 = 1 + 2 + \cdots + 9`}</M>. Nothing was lost by accident.</>}
      />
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
      <Solve
        idea={<>The loop is the usual way to <strong>reverse</strong> a list, but it stops after 4 nodes. At that moment <code>prev</code> is on the last node that was turned round, and <code>cur</code> on the first that wasn’t. The original first node is now the <strong>end</strong> of the reversed part.</>}
        steps={[
          { do: <>After 4 rounds: <code>prev</code> leads along 4, 3, 2, 1. <code>cur</code> is on 5.</> },
          { do: <><code>head</code> is still node 1. <code>head.next = cur</code> joins 1 to 5.</>, math: r`4 \ 3 \ 2 \ 1 \ 5 \ 6` },
        ]}
        choices={[
          <>The first four arrows get turned round, so 1 2 3 4 becomes 4 3 2 1. The rest, 5 6, is hung on at the end as it was.</>,
          <>That’s what you’d get without the line <code>head.next = cur</code>. This line hangs the rest, 5 6, on again behind the four turned ones.</>,
          <>For this, all six arrows would have to be turned round. But the loop runs only four times.</>,
          <>It’s the first four that are reversed, not the last four.</>,
        ]}
        right="A"
        check={<>Nothing may be lost: six numbers went in, six come out. Without the joining line, 5 and 6 would be gone as soon as the function ends.</>}
      />
    ),
  },
  {
    id: "ll-b2", band: 2,
    statement: <>To find the 7th node from the end of a 30-node list, one pointer is sent 7 steps ahead of <code>head</code>. Then a second pointer starts at <code>head</code>, and
      both move one step at a time until the first one is <code>None</code>. How many steps does the second pointer make? Which node is it on, counting from 1?</>,
    answer: r`23,\ \ 24`, verify: "23, 24",
    solution: (
      <Solve
        idea={<>Two pointers with a <strong>fixed gap</strong> of 7. When the front one falls off the end, the back one is 7 before the end. The clever part: you never need to know the length.</>}
        steps={[
          { do: <>From <code>head</code> to <code>None</code> it’s 30 steps. The first has done 7 already. What’s left, both do together.</>, math: r`30 - 7 = 23` },
          { do: <>The second started on node 1.</>, math: r`1 + 23 = 24` },
        ]}
        check={<>The nodes 24, 25, …, 30 are seven nodes. So node 24 is the 7th from the end, as wanted.</>}
      />
    ),
  },
  {
    id: "ll-b3", band: 2, many: true,
    statement: <>The same <M>n</M> items are stored in an array and in a singly linked list. Which statements are true?</>,
    options: opts("Reading item number 500 takes constant time in the array but not in the linked list.", "If the items are sorted, binary search takes Θ(log n) time in both.",
      "Removing the first item takes constant time in the linked list but not in the array.", "The linked list needs less memory."),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>An <strong>array</strong> can calculate where item number <M>{r`i`}</M> lies, so it can jump. A <strong>linked list</strong> has to walk, but it can insert and remove without moving anybody. And it needs room for the arrows.</>}
        choices={[
          <>The array works out where item 500 lies and jumps there. The linked list has to walk from node to node, about 500 steps.</>,
          <>Binary search has to jump to the middle. In the list, just getting to the first middle takes <M>{r`n/2`}</M> steps.</>,
          <>The list moves one name. The array moves everybody up one place.</>,
          <>Every node stores an arrow as well as its value. So for the same values the linked list needs <strong>more</strong> memory.</>,
        ]}
        right="A, C"
        check={<>A and C are the whole trade: arrays are good at jumping, linked lists at splicing. Ask yourself which of the two you do more often.</>}
      />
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
      <Solve
        idea={<>Draw the nodes as boxes and the names as arrows. <code>Node(9, a.next)</code> makes one new box that points at the <strong>same</strong> node 2. Nothing is copied. So a change through one name shows through the other.</>}
        steps={[
          { do: <>Go through the lines one by one, and note which arrow points where.</>, why: <><RowTable cols="line effect" rows="b_=_Node(9,_a.next) 9_points_at_node_2 | b.next.value_=_7 the_shared_node_becomes_7 | a.next_=_b 1_points_at_9" /></> },
          { do: <>Start at <code>a</code> and follow the arrows to the end.</>, math: r`1 \ 9 \ 7 \ 3` },
        ]}
        check={<>Only two old nodes were touched: the shared one (new value) and node 1 (new arrow). The chain is now 1 → 9 → 7 → 3, four nodes: the old three and the new one.</>}
      />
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
      <Solve
        idea={<>From <code>p</code> you can only go forwards. All arrows point <strong>away</strong> from it. So whatever happens after <code>p</code> is easy. What’s before <code>p</code> is out of reach.</>}
        choices={[
          <>The new node takes over what came after <code>p</code>, and then <code>p</code> points to the new node. You need only <code>p</code> for that, not <code>head</code>.</>,
          <>Write <code>p.next = p.next.next</code>. Then <code>p</code> points past its neighbour, and the neighbour has dropped out of the list. You don’t need <code>head</code> for that.</>,
          <>It looks impossible, but there’s a trick: copy the next item into <code>p</code>, and then remove the next <strong>node</strong>. The list reads right.</>,
          <>No arrow leads back. It can’t be done at all, not even slowly.</>,
        ]}
        right="A, B, C"
        check={<>The trick in C needs a next node. If <code>p</code> were the last one, you’d be stuck. That’s why the question says “somewhere in the middle”.</>}
      />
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
      <Solve
        idea={<>They can only meet inside the loop, because on the way in the fast one is always ahead. In the loop they’re on the same node exactly if the fast one is ahead by a <strong>whole number of rounds</strong>, so by a multiple of 10.</>}
        steps={[
          { do: <>The slow one is on the entrance of the loop after 21 turns. So the turn <M>{r`t`}</M> must be at least 21.</> },
          { do: <>Two at a time: ahead by <M>{r`2t - t = t`}</M>. The first multiple of 10 from 21 on.</>, math: r`30` },
          { do: <>Three at a time: ahead by <M>{r`2t`}</M>. That’s a multiple of 10 if <M>{r`t`}</M> is a multiple of 5.</>, math: r`25` },
        ]}
        check={<>Turn 25: the slow one has gone <M>{r`25 - 21 = 4`}</M> past the entrance. The fast one <M>{r`75 - 21 = 54`}</M>, that’s 5 rounds and 4 more. The same node. And if they never meet and the fast one reaches <code>None</code>, there’s no loop.</>}
      />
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
      <Solve
        idea={<>Read the loop as a sentence: “point each node at the node <strong>two</strong> places on”. It goes from the front, and <code>rest</code> remembers the way. When node <M>{r`k`}</M> is handled, node <M>{r`k + 1`}</M> still has its old arrow, so its target is right.</>}
        steps={[
          { do: <>So 1 points to 3, 2 to 4, 3 to 5, and so on. The list has been unzipped into two.</> },
          { do: <>From <code>head</code>: the odd numbers. From <code>second</code>: the even ones.</>, math: r`1 + 3 + \cdots + 99 = 50^2 = 2500`, why: <><MathBlock tight>{r`2 + 4 + \cdots + 100 = 50 \cdot 51 = 2550`}</MathBlock></> },
        ]}
        check={<>Together <M>{r`2500 + 2550 = 5050 = 1 + 2 + \cdots + 100`}</M>. No node was lost. And each even number is 1 more than its odd neighbour: 50 pairs, a difference of 50.</>}
      />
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
      <Solve
        idea={<>Try <code>f</code> on 1, 2, 3, 4. <code>p</code> stays on the 2 all the time. Each round takes the node <strong>after</strong> <code>p</code> and puts it right behind the first. So <code>f</code> keeps the first node and <strong>reverses</strong> the rest. Doing that twice changes nothing.</>}
        steps={[
          { do: <>Follow one call on four nodes. Each round takes the next item to the place right after the head.</>, math: r`1\,2\,3\,4 \ \to\ 1\,3\,2\,4 \ \to\ 1\,4\,3\,2` },
          { do: <>101 is odd, so 101 calls do the same as one. For ten nodes.</>, math: r`1, \ 10, \ 9, \ 8, \ 7, \ 6, \ 5, \ 4, \ 3, \ 2` },
          { do: <>The third item and the last.</>, math: r`9, \qquad 2` },
        ]}
        check={<>The loop ends when <code>p</code>, on the 2, has no next any more. So 2 must be the last one after the first call. It fits.</>}
      />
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
      <Solve
        idea={<>Only 10 nodes, and you never get stuck. So sooner or later you must stand on a node for the <strong>second</strong> time. From then on you go in circles. The picture is a straight part that leads into a ring.</>}
        choices={[
          <>After 10 steps you’ve stood on 11 nodes, counting the start. There are only 10, so one repeats.</>,
          <>If the start points to itself, you never see another node.</>,
          <>You stand on the same node for the second time. Between the two visits you only followed arrows. So those arrows lead round in a loop.</>,
          <>Take the first node that you meet twice. If it isn’t the start, you came to it from two different nodes: that’s forbidden. So it’s the start.</>,
        ]}
        right="A, C, D"
        check={<>D says that the straight part has length 0. If nobody shares a target, the whole picture falls apart into rings, like a shuffled pack of cards.</>}
      />
    ),
  },
];
