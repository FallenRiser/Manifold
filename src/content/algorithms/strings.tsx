import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for programming-and-algorithms/strings-and-slices. scripts/alg_cases/text.py runs the code.
const r = String.raw;

export const STRING_PROBLEMS: Problem[] = [
  {
    id: "tx-a1", band: 1,
    statement: <>What three numbers are printed?</>,
    code: `s = "3141592653"
print(s[2:6], s[-3:], s[1::4])`,
    answer: r`4159,\ \ 653,\ \ 193`, verify: "4159, 653, 193",
    solution: (
      <Solve
        idea={<>Write the positions above the letters. A slice <code>s[i:j]</code> begins at i and stops <strong>before</strong> j. A negative number counts from the end. A third number is the step.</>}
        steps={[
          { do: <>Write the positions above the characters, starting from 0.</>, why: <><RowTable cols="position 0 1 2 3 4 5 6 7 8 9" rows="letter 3 1 4 1 5 9 2 6 5 3" /></> },
          { do: <>The slice <code>[2:6]</code> takes the positions 2 to 5. The end isn’t included.</>, math: r`4159` },
          { do: <><code>[-3:]</code> starts three from the end and goes on to the end.</>, math: r`653` },
          { do: <>From position 1 in steps of 4: positions 1, 5 and 9.</>, math: r`193` },
        ]}
        check={<>The lengths: <M>{r`6 - 2 = 4`}</M>, then 3, then the positions 1, 5, 9, so 3. If you leave out a number, the slice goes to the end (or begins at the start).</>}
      />
    ),
  },
  {
    id: "tx-a2", band: 1, many: true,
    statement: <>After <code>s = &quot;data&quot;</code>, which of these stop with an error?</>,
    options: opts(<code>s[0] = &quot;D&quot;</code>, <code>s[1:99]</code>, <code>s[4]</code>, <code>s.upper()[0]</code>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Two rules. A string can’t be changed <strong>in place</strong>. And a <strong>single</strong> position must exist, while a slice simply takes what’s there.</>}
        choices={[
          <>A string can’t be changed once it’s made. So writing into one of its places is a <code>TypeError</code>.</>,
          <>A slice takes what’s there and stops at the end without complaining. So you simply get <code>{"\"ata\""}</code>.</>,
          <>The four characters have the positions 0 to 3. There’s no position 4, and asking for a single place that doesn’t exist is an <code>IndexError</code>.</>,
          <><code>upper</code> makes a new string, and that has a first letter: <code>{"\"D\""}</code>.</>,
        ]}
        right="A, C"
        check={<><code>s[4:]</code> would have been fine: an empty string. To “change” a letter you build a new string: <code>{"s = \"D\" + s[1:]"}</code>.</>}
      />
    ),
  },
  {
    id: "tx-a3", band: 1,
    statement: <>What three numbers are printed? (<code>rfind</code> is <code>find</code> starting from the right.)</>,
    code: `print(len("a,b,,c".split(",")), "banana".count("ana"), "banana".rfind("a"))`,
    answer: r`4,\ \ 1,\ \ 5`, verify: "4, 1, 5",
    solution: (
      <Solve
        idea={<><code>{"split(\",\")"}</code> cuts at every comma, and two commas side by side give an <strong>empty</strong> piece. <code>count</code> counts places that don’t overlap. <code>rfind</code> looks from the right.</>}
        steps={[
          { do: <>The pieces: a, b, nothing, c.</>, math: r`4` },
          { do: <>“ana” in “banana”: found at position 1, then it goes on behind it, where only “na” is left.</>, math: r`1` },
          { do: <>The last a stands at position 5.</>, math: r`5` },
        ]}
        check={<>The number of pieces is always the number of separators plus one: 3 commas, 4 pieces. If overlaps counted, “ana” would be there twice, at 1 and at 3.</>}
      />
    ),
  },
  {
    id: "tx-a4", band: 1, many: true,
    statement: <>Which of these are true?</>,
    options: opts(<code>&quot;Z&quot; &lt; &quot;a&quot;</code>, <code>&quot;apple&quot; &lt; &quot;app&quot;</code>, <code>&quot;2&quot; &lt; &quot;10&quot;</code>, <code>&quot;&quot; &lt; &quot;a&quot;</code>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>Texts are compared <strong>letter by letter</strong> from the left. The first difference decides. If one text ends before that, it’s the smaller one. And all capitals come before all small letters, digits before both.</>}
        choices={[
          <>Python compares the numbers of the characters. All capital letters come before all small ones: “Z” is 90 and “a” is 97. So it’s true.</>,
          <>The first three letters agree, and then “app” is finished. The text that ends first is the smaller one. So “app” is smaller, and the statement is false.</>,
          <>These are texts, so they’re compared character by character. The first ones decide: “2” comes after “1”. So “2” is larger than “10” here.</>,
          <>The empty text ends before the “a” even comes. If one text runs out first, it’s the smaller one, as in a dictionary.</>,
        ]}
        right="A, D"
        check={<>C is a classic trap: “2” and “10” are compared as texts here, not as numbers. If you sort file names, “10” comes before “2” for the same reason.</>}
      />
    ),
  },
  {
    id: "tx-a5", band: 1,
    statement: <>What four numbers are printed?</>,
    code: `s = "abcdefgh"
print(len(s[2:7]), len(s[-3:]), len(s[::3]), len(s[6:2]))`,
    answer: r`5,\ \ 3,\ \ 3,\ \ 0`, verify: "5, 3, 3, 0",
    solution: (
      <Solve
        idea={<>The length of a slice with step 1 is <strong>end minus start</strong>, if both lie inside. With a larger step only every so-many-th counts. And if the start lies behind the end, nothing is left.</>}
        steps={[
          { do: <><code>s[2:7]</code> begins at 2 and stops before 7. So it has this many characters.</>, math: r`7 - 2 = 5` },
          { do: <><code>s[-3:]</code> takes the last three.</>, math: r`3` },
          { do: <>Every third: positions 0, 3, 6.</>, math: r`3` },
          { do: <>From 6 to 2 with the step +1: the wrong direction.</>, math: r`0` },
        ]}
        check={<>For the third: <M>{r`8/3`}</M>, rounded up, is 3. To go backwards from 6 you’d need a negative step: <code>s[6:2:-1]</code> has 4 letters.</>}
      />
    ),
  },
  {
    id: "tx-b1", band: 2,
    statement: <>What number is printed?</>,
    code: `s = "a1b22c3"
t = 0
for c in s:
    if c.isdigit():
        t = t * 10 + int(c)
print(t)`,
    answer: r`1223`, verify: "1223",
    solution: (
      <Solve
        idea={<><code>t * 10 + digit</code> puts a digit <strong>at the end</strong> of the number t. Letters are skipped. So the program collects the digits into one number.</>}
        steps={[
          { do: <>Go through the digits. Each time, what you have so far moves one place to the left.</>, why: <><RowTable cols="c t" rows="1 0·10_+_1_=_1 | 2 1·10_+_2_=_12 | 2 12·10_+_2_=_122 | 3 122·10_+_3_=_1223" /><MathBlock tight>{r`1223`}</MathBlock></> },
        ]}
        check={<>Four digits in the text, four in the answer. With <code>t = t + int(c)</code> it would be the sum of the digits, 8. And <code>int(c)</code> turns the letter “2” into the number 2.</>}
      />
    ),
  },
  {
    id: "tx-b2", band: 2,
    statement: <>What number is printed?</>,
    code: `s = "aaabccdd"
out, k = "", 1
for i in range(1, len(s) + 1):
    if i < len(s) and s[i] == s[i - 1]:
        k += 1
    else:
        out += str(k)
        k = 1
print(out)`,
    answer: r`3122`, verify: "3122",
    solution: (
      <Solve
        idea={<>The loop compares each letter with the one <strong>before</strong> it. As long as they’re equal, k counts up. When something new comes (or the text ends), the length of the stretch is written down and k begins again.</>}
        steps={[
          { do: <>The stretches of “aaabccdd”.</>, why: <><RowTable cols="letter a b c d" rows="length 3 1 2 2" /><MathBlock tight>{r`3122`}</MathBlock></> },
        ]}
        check={<>The lengths must add up to the length of the text: <M>{r`3 + 1 + 2 + 2 = 8`}</M>. The loop goes one step past the end so that the <strong>last</strong> stretch gets written too. And the test <code>{"i < len(s)"}</code> stands first so that <code>s[i]</code> is never out of range.</>}
      />
    ),
  },
  {
    id: "tx-b3", band: 2, many: true,
    statement: <><code>s</code> is any string with at least two characters. Which are always true?</>,
    options: opts(<code>s[::-1][::-1] == s</code>, <code>s[:3] + s[3:] == s</code>, <code>s[-1] == s[len(s) - 1]</code>, <code>s.strip() == s</code>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>To test an “always”, look for a text that breaks it. Good candidates are the awkward ones: a very short text, one with spaces at the ends, one with equal letters. If you find none, say why it must hold.</>}
        choices={[
          <><code>[::-1]</code> turns the text round. Turn it round twice, and you have the text you started with.</>,
          <>Cutting at one place and joining changes nothing, even if the cut lies behind the end.</>,
          <>A negative index counts from the end: −1 is short for <code>len(s) - 1</code>. So both name the last character.</>,
          <><code>strip</code> takes away the spaces at both ends. If <code>s</code> begins or ends with a space, the result is shorter than <code>s</code>. So it isn’t always true.</>,
        ]}
        right="A, B, C"
        check={<>Test B on <code>{"\"ab\""}</code>: <code>s[:3]</code> is “ab” and <code>s[3:]</code> is empty. Together “ab”. And D fails for <code>{"\" ab\""}</code>, for example.</>}
      />
    ),
  },
  {
    id: "tx-b4", band: 2,
    statement: <>What two numbers are printed?</>,
    code: `v = "123456789"
print(v[::-3], v[-2:2:-2])`,
    answer: r`963,\ \ 864`, verify: "963, 864",
    solution: (
      <Solve
        idea={<>A negative step goes <strong>backwards</strong>. Without a start it then begins at the end. And here’s a help: in “123456789” each digit is one more than its position.</>}
        steps={[
          { do: <>From position 8 in steps of −3: the positions 8, 5, 2.</>, math: r`963` },
          { do: <>−2 is position 7. From there 7, 5, 3. The next would be 1, but it stops before 2.</>, math: r`864` },
        ]}
        check={<>In the second, the stop 2 isn’t included, just as with forward slices. Position 3 is still allowed, position 1 is past it.</>}
      />
    ),
  },
  {
    id: "tx-b5", band: 2,
    statement: <>What three numbers are printed?</>,
    code: `words = "to be or not to be".split()
print(len(set(words)), len("".join(words)), " ".join(words[::-1]).find("to"))`,
    answer: r`4,\ \ 13,\ \ 3`, verify: "4, 13, 3",
    solution: (
      <Solve
        idea={<><code>split()</code> cuts at the spaces: six words. <code>set</code> keeps each only once. <code>join</code> puts the pieces together, with the text in front between them. <code>words[::-1]</code> reverses the <strong>list</strong>, not the words.</>}
        steps={[
          { do: <>Different words: to, be, or, not.</>, math: r`4` },
          { do: <>All letters without spaces.</>, math: r`2 + 2 + 2 + 3 + 2 + 2 = 13` },
          { do: <>Reversed: “be to not or be to”. Where does the first “to” begin?</>, math: r`3` },
        ]}
        check={<>b, e, space are the positions 0, 1, 2. So “to” begins at 3. If the letters were reversed as well, you’d get “eb ot”, and no “to” near the front.</>}
      />
    ),
  },
  {
    id: "tx-c1", band: 3,
    statement: <>What two numbers are printed?</>,
    code: `s = "01"
for _ in range(10):
    s = s + s[::-1]
print(len(s), s.count("1"))`,
    hints: [<span key="1">You don&rsquo;t need to know the string. What does one round do to its length? To the number of 1s?</span>, <span key="2">A reversed copy has the same letters. So both numbers double.</span>],
    answer: r`2048,\ \ 1024`, verify: "2048, 1024",
    technique: "follow only what the question asks for, not the whole object",
    solution: (
      <Solve
        idea={<>In each round the text is joined with its own <strong>reverse</strong>. That has the same length and the same number of ones. So both double every time. You don’t need the text itself.</>}
        steps={[
          { do: <>Every round doubles both numbers. So after 10 rounds they’ve grown by <M>{r`2^{10}`}</M>.</>, math: r`2 \cdot 2^{10} = 2048, \qquad 1 \cdot 2^{10} = 1024` },
        ]}
        check={<>Two rounds by hand: 01, 0110, 01100110. The lengths are 2, 4, 8 with 1, 2 and 4 ones.</>}
      />
    ),
  },
  {
    id: "tx-c2", band: 3,
    statement: <>What two numbers are printed?</>,
    code: `s = "ab" * 50
print(sum(s[i:i + 3] == "aba" for i in range(100)), s.count("aba"))`,
    hints: [<span key="1">Both look for the same three letters. Which one allows matches that overlap?</span>, <span key="2">The first tries every start. The second jumps to the end of each match, and then has to find the next <code>a</code>.</span>],
    answer: r`49,\ \ 25`, verify: "49, 25",
    technique: "write down where matches start, then see which starts each method can reach",
    solution: (
      <Solve
        idea={<>The first counts <strong>every</strong> position where “aba” begins, also overlapping ones. <code>count</code> goes on <strong>behind</strong> each match, so overlaps are lost.</>}
        steps={[
          { do: <>The text is abab…ab, 100 letters. A match begins at every even position that still has three letters.</>, math: r`0, 2, 4, \ldots, 96 \quad\Rightarrow\quad 49` },
          { do: <><code>count</code>: the match at 0 takes the positions 0, 1, 2. At 3 there’s a b. The next match begins at 4, then 8, and so on to 96.</>, math: r`\frac{96}{4} + 1 = 25` },
        ]}
        check={<>A small case, “ababab”: matches at 0 and 2, so 2. And <code>count</code> gives 1. Whenever a pattern can overlap itself, remember this difference.</>}
      />
    ),
  },
  {
    id: "tx-c3", band: 3,
    statement: <>What number is printed?</>,
    code: `s = "ABCDEFGHIJ"
for _ in range(1003):
    s = s[3:] + s[:3]
print(s.index("A"))`,
    hints: [<span key="1">One round moves the first three letters to the back. What does that do to the position of A?</span>, <span key="2">Every letter moves 3 places to the left, round a ring of 10. How far is that after 1003 rounds?</span>],
    answer: r`1`, verify: "1",
    technique: "cutting and swapping the two parts is turning a ring, and turns add up",
    solution: (
      <Solve
        idea={<>Each round takes the first three letters and puts them at the end: a turn by 3 to the <strong>left</strong>. Many turns are one large turn. And after 10 places everything is as before.</>}
        steps={[
          { do: <>First put all the turns together. Full circles of 10 don’t matter, so keep the remainder.</>, math: r`3 \cdot 1003 = 3009, \qquad 3009 = 300 \cdot 10 + 9` },
          { do: <>9 places to the left. A was at 0.</>, math: r`(0 - 9) \bmod 10 = 1` },
        ]}
        check={<>Nine to the left is the same as one to the right. So the text is JABCDEFGHI, and A stands at position 1.</>}
      />
    ),
  },
  {
    id: "tx-c4", band: 3, many: true,
    statement: <>For which of these pairs is <code>x + y == y + x</code>?</>,
    options: opts(<><code>x = &quot;ab&quot;</code>, <code>y = &quot;abab&quot;</code></>, <><code>x = &quot;aa&quot;</code>, <code>y = &quot;a&quot;</code></>, <><code>x = &quot;ab&quot;</code>, <code>y = &quot;ba&quot;</code></>, <><code>x = &quot;&quot;</code>, <code>y = &quot;q&quot;</code></>),
    hints: [<span key="1">You could join all four both ways. But what do the pairs that work have in common?</span>, <span key="2">Look for a block that both strings are made of.</span>],
    verify: "A, B, D",
    technique: "two strings can change places exactly when both are repeats of one block",
    solution: (
      <Solve
        idea={<>When does the order of joining not matter? If both texts are repeats of the <strong>same block</strong>. Then the result is just that block, several times.</>}
        choices={[
          <>The first is “ab” once, the second “ab” twice. Either way you get “ab” three times.</>,
          <>x + y is “aa” and then “a”, and y + x is “a” and then “aa”. Both give “aaa”, so they’re equal.</>,
          <>x + y is “abba”, and y + x is “baab”. They already differ in the first letter.</>,
          <>The empty text adds nothing, in front or behind. Both ways you get “q”.</>,
        ]}
        right="A, B, D"
        check={<>It also holds the other way round: if <code>x + y == y + x</code>, then both are repeats of one block. The empty text is zero repeats of anything.</>}
      />
    ),
  },
];
