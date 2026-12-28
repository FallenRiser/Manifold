import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for programming-and-algorithms/simple-sorts. scripts/alg_cases/slow.py runs the three
// sorts and the shown code, and lists every order of a short list for the "which are true" questions.
const r = String.raw;

export const SORT_PROBLEMS: Problem[] = [
  {
    id: "so-a1", band: 1,
    statement: <>Selection sort runs on 8 3 6 1 9 4. What is the list after three passes? Give the six numbers in order.</>,
    answer: r`1,\ 3,\ 4,\ 8,\ 9,\ 6`, verify: "1, 3, 4, 8, 9, 6",
    solution: (
      <Solve
        idea={<><strong>Selection sort</strong>: in each pass find the smallest of what’s left, and <strong>swap</strong> it with the first of what’s left. So after three passes the three smallest are in their places.</>}
        steps={[
          { do: <>In each pass, find the smallest number that’s left and swap it to the next place.</>, why: <><RowTable cols="pass swaps list" rows="1 1_and_8 1_3_6_8_9_4 | 2 3_stays 1_3_6_8_9_4 | 3 4_and_6 1_3_4_8_9_6" /><MathBlock tight>{r`1, \ 3, \ 4, \ 8, \ 9, \ 6`}</MathBlock></> },
        ]}
        check={<>The first three places hold the three smallest numbers. And the 6 stands where the 4 was: selection sort swaps two items, it doesn’t move the others along.</>}
      />
    ),
  },
  {
    id: "so-a2", band: 1, many: true,
    statement: <>Bubble sort has just finished its second full pass over eight different numbers. Which are certain?</>,
    options: opts(<>the two largest are in the last two places</>, <>the two smallest are in the first two places</>, <>the first three are in order</>, <>the last two places won&rsquo;t change again</>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>In each pass <strong>bubble sort</strong> carries the largest of what’s left to the right end. So after two passes you know something about the end, and nothing about the front.</>}
        choices={[
          <>The first pass carries the largest number to the end, and the second pass the second largest to the place before it.</>,
          <>Small numbers move only one place to the left in each pass.</>,
          <>The passes only settle the <strong>end</strong> of the list. At the front the numbers may still stand in any order.</>,
          <>The two largest are there, in order. Nothing later can push them away.</>,
        ]}
        right="A, D"
        check={<>Try a reversed list: 8 7 6 5 4 3 2 1 becomes 6 5 4 3 2 1 7 8 after two passes. The end is right, and the front is as wrong as it could be.</>}
      />
    ),
  },
  {
    id: "so-a3", band: 1,
    statement: <>Selection sort runs on 12 different numbers in some order. How many comparisons does it make? At most how many swaps?</>,
    answer: r`66,\ \ 11`, verify: "66, 11",
    solution: (
      <Solve
        idea={<>In the first pass the smallest of 12 is found: 11 comparisons. Then the smallest of 11: 10, and so on. It always looks at <strong>everything</strong> that’s left, whatever the order. And each pass swaps at most once.</>}
        steps={[
          { do: <>In the first pass you compare 11 times, then 10, and so on down to 1.</>, math: r`11 + 10 + \cdots + 1 = \frac{12 \cdot 11}{2} = 66` },
          { do: <>Each of the 11 passes makes at most one swap.</>, math: r`11` },
        ]}
        check={<>66 is also the number of pairs, <M>{r`\binom{12}{2}`}</M>. And why not 12 passes? When 11 items are in their places, the twelfth has only one place left.</>}
      />
    ),
  },
  {
    id: "so-a4", band: 1, many: true,
    statement: <>Which are true for lists of ten different numbers?</>,
    options: opts(
      <>selection sort makes the same number of comparisons on all of them</>,
      <>insertion sort makes its fewest comparisons when the list is already sorted</>,
      <>bubble sort <em>without</em> an early stop makes fewer comparisons on a sorted list than on a reversed one</>,
      <>after three passes of insertion sort, the first four places are final</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>Ask for each method whether it <strong>reacts</strong> to the list. Selection sort doesn’t. Insertion sort does: a sorted list is its best case. Bubble sort only with the early stop.</>}
        choices={[
          <>To find the smallest, it always has to look at everything that’s left. So the order of the list makes no difference to the number of comparisons.</>,
          <>Each item is compared once with its left neighbour, and stays: 9 comparisons.</>,
          <>Without the early stop its loops always run in full, 45. Only the swaps differ.</>,
          <>They’re in order among themselves, but a smaller number may still come.</>,
        ]}
        right="A, B"
        check={<>For D put the smallest number last. Then the first place still changes in the very last pass.</>}
      />
    ),
  },
  {
    id: "so-a5", band: 1,
    statement: <>How many swaps does bubble sort make on 4 1 3 5 2?</>,
    answer: r`5`, verify: "5",
    solution: (
      <Solve
        idea={<>A swap of two neighbours repairs exactly <strong>one</strong> pair that stands in the wrong order. So the number of swaps is the number of such pairs. Count for each item how many smaller ones come after it.</>}
        steps={[
          { do: <>Each swap repairs one pair in the wrong order. So count for each number the smaller ones behind it.</>, why: <><RowTable cols="item smaller number" rows="4 1,_3,_2 3 | 1 none 0 | 3 2 1 | 5 2 1 | 2 none 0" /><MathBlock tight>{r`3 + 0 + 1 + 1 + 0 = 5`}</MathBlock></> },
        ]}
        check={<>Run it: 4 1 3 5 2 becomes 1 3 4 2 5 (3 swaps), then 1 3 2 4 5 (1), then 1 2 3 4 5 (1). Five.</>}
      />
    ),
  },
  {
    id: "so-b1", band: 2,
    statement: <>What five numbers are printed, in order?</>,
    code: `def insertion(v):
    shifts = 0
    for i in range(1, len(v)):
        x, j = v[i], i - 1
        while j >= 0 and v[j] > x:
            v[j + 1] = v[j]
            shifts += 1
            j -= 1
        v[j + 1] = x
        if i == 3:
            print(*v[:4])
    return shifts

print(insertion([5, 9, 2, 7, 1, 6]))`,
    answer: r`2,\ 5,\ 7,\ 9,\ \ 9`, verify: "2, 5, 7, 9, 9",
    solution: (
      <Solve
        idea={<>This is <strong>insertion sort</strong>. Instead of swapping, it moves larger items one place to the right and then drops x into the gap. Each move repairs one pair in the wrong order. After the pass with i = 3 the first <strong>four</strong> items are sorted among themselves.</>}
        steps={[
          { do: <>The first four of the list are 5, 9, 2, 7. Sorted:</>, math: r`2 \ 5 \ 7 \ 9` },
          { do: <>The moves: for each item, the smaller ones that come later. 5 has 2, 1. 9 has 2, 7, 1, 6. 2 has 1. 7 has 1, 6. 1 has none.</>, math: r`2 + 4 + 1 + 2 + 0 = 9` },
        ]}
        check={<>Count by arrival: 9 moves nothing, 2 moves two, 7 moves one, 1 moves four, 6 moves two. <M>{r`0 + 2 + 1 + 4 + 2 = 9`}</M>.</>}
      />
    ),
  },
  {
    id: "so-b2", band: 2, many: true,
    statement: <>A list started as 3 6 2 8 5 1. Partway through a sort, at the end of a pass, it reads 2 3 6 8 5 1. Which could be true?</>,
    options: opts(<>selection sort, one pass done</>, <>bubble sort, one pass done</>, <>insertion sort, two passes done</>, <>insertion sort, three passes done</>),
    verify: "C, D",
    solution: (
      <Solve
        idea={<>Each method leaves a <strong>trace</strong>. After one pass of selection sort the smallest is first. After one pass of bubble sort the largest is last. After <M>{r`k`}</M> passes of insertion sort the first <M>{r`k + 1`}</M> items are sorted, and the rest hasn’t been touched.</>}
        choices={[
          <>Selection sort puts the smallest item at the front in its first pass. So the list would have to begin with 1, and it begins with 2.</>,
          <>Bubble sort carries the largest item to the end in its first pass. So the 8 would have to stand last, and a 1 stands there.</>,
          <>The first three, 3 6 2, are sorted to 2 3 6. The rest, 8 5 1, is untouched. Fits.</>,
          <>The third pass looks at 8. It’s larger than 6 and stays. The same list. Fits.</>,
        ]}
        right="C, D"
        check={<>The last two, 5 and 1, are where they were at the start. That alone points to insertion sort. A pass can also change nothing, and that’s why D is right as well.</>}
      />
    ),
  },
  {
    id: "so-b3", band: 2,
    statement: <>Each list has 30 different numbers. How many comparisons does insertion sort make on a sorted one, insertion sort on a reversed one, and selection sort on
      a sorted one?</>,
    answer: r`29,\ \ 435,\ \ 435`, verify: "29, 435, 435",
    solution: (
      <Solve
        idea={<>Insertion sort takes each item and compares it to the left until something smaller stops it. On a sorted list that’s at once. On a reversed list each item has to go past <strong>all</strong> before it. Selection sort always does the same.</>}
        steps={[
          { do: <>Sorted: 29 items, one comparison each.</>, math: r`29` },
          { do: <>Reversed: each new item has to go past all the ones before it.</>, math: r`1 + 2 + \cdots + 29 = \frac{30 \cdot 29}{2} = 435` },
          { do: <>Selection sort: every pair, as always.</>, math: r`435` },
        ]}
        check={<>In the reversed case nobody is stopped by a smaller item, so there’s no extra comparison on top. That’s why it’s exactly the number of pairs.</>}
      />
    ),
  },
  {
    id: "so-b4", band: 2, many: true,
    statement: <>Selection sort, swapping as on this page, sorts by the number only. When it has a choice of equal items it takes the first. For which lists do 2a and 2b end
      up in the order they came in?</>,
    options: opts(<>3, 2a, 2b, 1</>, <>2a, 3, 2b, 1</>, <>2a, 1, 2b, 3</>, <>2a, 2b, 4, 1</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>The danger for equal items is a <strong>swap over a distance</strong>: it can throw 2a past 2b. So follow the first pass: which item is thrown to where?</>}
        choices={[
          <>The 1 is last, and 3 goes there. It belongs there. 2a and 2b don’t move.</>,
          <>The smallest is the 1, and it stands last. So the first pass swaps it with 2a. Now 2a stands behind 2b, and they’ve changed their order.</>,
          <>The 1 is second. 2a moves one place and still stands before 2b.</>,
          <>Here too the 1 stands last, and the first pass swaps it with 2a. So 2a ends up behind 2b.</>,
        ]}
        right="A, C"
        check={<>B in full: 1 3 2b 2a, then 1 2b 3 2a, then 1 2b 2a 3. So “not stable” means that ties <strong>can</strong> change places, not that they always do.</>}
      />
    ),
  },
  {
    id: "so-b5", band: 2,
    statement: <>A log holds 100 entries in order. Five new entries are added at the end, in any order and with any values. At most how many comparisons does insertion sort
      need to put all 105 in order? How many does selection sort need?</>,
    answer: r`609,\ \ 5460`, verify: "609, 5460",
    solution: (
      <Solve
        idea={<>Insertion sort doesn’t notice that the first 100 are sorted, but it’s quick with them: one comparison each. Only the five new ones may have to go far to the left. Selection sort looks at all pairs, whatever is given.</>}
        steps={[
          { do: <>The first 100, after the first.</>, math: r`99` },
          { do: <>The new ones, at worst past everything.</>, math: r`100 + 101 + 102 + 103 + 104 = 510` },
          { do: <>Add both parts.</>, math: r`99 + 510 = 609` },
          { do: <>Selection sort always compares every pair, whatever the order.</>, math: r`\frac{105 \cdot 104}{2} = 5460` },
        ]}
        check={<>The worst case happens if each new entry is smaller than everything before it. Even then insertion sort is nine times as cheap. That’s why it’s used for lists that are nearly in order.</>}
      />
    ),
  },
  {
    id: "so-c1", band: 3,
    statement: <>The list is 51, 52, …, 100, 1, 2, …, 50. How many swaps does selection sort make, and how many does bubble sort make?</>,
    hints: [<span key="1">Don&rsquo;t follow the passes. For selection, look at what the first swap does to both of the items it moves.</span>, <span key="2">Selection sends 1 and 51 home together. For bubble, count inverted pairs between the two blocks.</span>],
    answer: r`50,\ \ 2500`, verify: "50, 2500",
    technique: "a long jump can put two items home at once; a neighbour swap fixes only one pair",
    solution: (
      <Solve
        idea={<>Selection sort swaps 1 with 51: both land exactly where they belong. The same with 2 and 52. Bubble sort can only swap neighbours, so each pair in the wrong order costs a swap of its own.</>}
        steps={[
          { do: <>Selection sort: after 50 swaps everything is in place.</>, math: r`50` },
          { do: <>Bubble sort: each of the first 50 is larger than each of the last 50. Inside the blocks nothing is wrong.</>, math: r`50 \cdot 50 = 2500` },
        ]}
        check={<>Try it small: 3 4 1 2 takes 2 swaps with selection and 4 with bubble. <M>{r`2`}</M> and <M>{r`2^2`}</M>. It fits.</>}
      />
    ),
  },
  {
    id: "so-c2", band: 3,
    statement: <>Bubble sort with an early stop runs on 3 7 4 1 8 2 6 5. How many passes does it make, counting the last one that swaps nothing?</>,
    hints: [<span key="1">Watch one item that has to go left. How far can a single pass move it?</span>, <span key="2">For each item, count the bigger ones standing before it. What does a pass do to that count?</span>],
    answer: r`5`, verify: "5",
    technique: "follow the number that falls by exactly one each pass",
    solution: (
      <Solve
        idea={<>Count for each item how many <strong>larger</strong> ones stand before it. In one pass exactly one larger item is carried over it. So this number falls by 1 in each pass, until it’s 0. The largest of these numbers decides.</>}
        steps={[
          { do: <>For each number, count the larger ones in front of it. In each pass, one of them gets past.</>, why: <><RowTable cols="item 3 7 4 1 8 2 6 5" rows="larger_before 0 0 1 3 0 4 2 3" /></> },
          { do: <>The largest is 4, so after 4 passes everything is sorted. One more pass finds nothing to swap and stops.</>, math: r`4 + 1 = 5` },
        ]}
        check={<>The 2 stands in sixth place and belongs in second. Small items move only one step to the left in each pass. So at least four passes.</>}
      />
    ),
  },
  {
    id: "so-c3", band: 3,
    statement: <>The numbers 1 to 5 are written in some order. For how many of the 120 orders does a <em>single</em> pass of bubble sort leave the list completely
      sorted?</>,
    hints: [<span key="1">What must be true of each item for one pass to be enough? Think about the bigger items before it.</span>, <span key="2">At most one bigger item before each. Now build the order by placing 5, then 4, then 3, and count the choices.</span>],
    answer: r`16`, verify: "16",
    technique: "turn “sorted after one pass” into a condition on each item, then count by placing the largest first",
    solution: (
      <Solve
        idea={<>By so-c2, one pass is enough exactly if <strong>no</strong> item has more than one larger one before it. So count such orders. Build them from the largest to the smallest, and look at the choices for each.</>}
        steps={[
          { do: <>Write down 5. Then place 4: before or after it.</>, math: r`2` },
          { do: <>Place 3 among the larger ones: it may have none or one of them before it.</>, math: r`2` },
          { do: <>For 2 and for 1 there are two choices each as well.</>, math: r`2 \cdot 2 \cdot 2 \cdot 2 = 16` },
        ]}
        check={<>For the numbers 1 to 3 it gives 4: 123, 132, 213 and 312. The other two, 231 and 321, both have two larger items before the 1.</>}
      />
    ),
  },
  {
    id: "so-c4", band: 3,
    statement: <>Insertion sort makes 300 swaps on a list of 40 different numbers. How many does it make on the same list read backwards?</>,
    hints: [<span key="1">You don&rsquo;t know the list and don&rsquo;t need it. What happens to one pair when the list is reversed?</span>, <span key="2">Every pair is inverted in exactly one of the two lists.</span>],
    answer: r`480`, verify: "480",
    technique: "a list and its reverse share the pairs out between them",
    solution: (
      <Solve
        idea={<>The number of swaps is the number of pairs in the wrong order. If you read the list backwards, every wrong pair becomes right and every right pair wrong. So the two numbers add up to <strong>all</strong> pairs.</>}
        steps={[
          { do: <>Count all pairs of the 40 numbers.</>, math: r`\binom{40}{2} = \frac{40 \cdot 39}{2} = 780` },
          { do: <>In the reversed list, exactly the other pairs are in the wrong order.</>, math: r`780 - 300 = 480` },
        ]}
        check={<>A sorted list has 0, and its reverse all 780. A list in the middle, with 390, needs just as many both ways.</>}
      />
    ),
  },
];
