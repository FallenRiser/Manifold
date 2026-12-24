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
      <>
        <p>Positions 2, 3, 4, 5 hold 4 1 5 9. The last three are 6 5 3. From position 1 in steps of 4: positions 1, 5, 9, which hold 1 9 3.</p>
        <p><strong>Check:</strong> the first slice has <M>{r`6 - 2 = 4`}</M> characters. The third has <M>{r`(10 - 1)/4`}</M> rounded up, which is 3.</p>
      </>
    ),
  },
  {
    id: "tx-a2", band: 1, many: true,
    statement: <>After <code>s = &quot;data&quot;</code>, which of these stop with an error?</>,
    options: opts(<code>s[0] = &quot;D&quot;</code>, <code>s[1:99]</code>, <code>s[4]</code>, <code>s.upper()[0]</code>),
    verify: "A, C",
    solution: (
      <>
        <p><strong>A:</strong> strings can&rsquo;t be changed in place. <strong>C:</strong> the positions are 0 to 3, so there&rsquo;s no letter 4.</p>
        <p><strong>B</strong> is <code>&quot;ata&quot;</code>, since slices stop at the end without complaining. <strong>D</strong> takes the first letter of a new string, <code>&quot;D&quot;</code>.</p>
        <p><strong>Check:</strong> <code>s[4:]</code> would have been fine: an empty string. A single position has to exist. A slice doesn&rsquo;t.</p>
      </>
    ),
  },
  {
    id: "tx-a3", band: 1,
    statement: <>What three numbers are printed? (<code>rfind</code> is <code>find</code> starting from the right.)</>,
    code: `print(len("a,b,,c".split(",")), "banana".count("ana"), "banana".rfind("a"))`,
    answer: r`4,\ \ 1,\ \ 5`, verify: "4, 1, 5",
    solution: (
      <>
        <p>Three commas cut the string into four pieces, one of them empty. <code>count</code> finds <code>ana</code> at position 1 and then carries on <em>after</em> it, where only{" "}
          <code>na</code> is left. The last <code>a</code> is at position 5.</p>
        <p><strong>Check:</strong> the number of pieces is always the number of separators plus one.</p>
      </>
    ),
  },
  {
    id: "tx-a4", band: 1, many: true,
    statement: <>Which of these are true?</>,
    options: opts(<code>&quot;Z&quot; &lt; &quot;a&quot;</code>, <code>&quot;apple&quot; &lt; &quot;app&quot;</code>, <code>&quot;2&quot; &lt; &quot;10&quot;</code>, <code>&quot;&quot; &lt; &quot;a&quot;</code>),
    verify: "A, D",
    solution: (
      <>
        <p><strong>A:</strong> all capitals come before all small letters. <strong>B:</strong> <code>app</code> runs out first, so it&rsquo;s the smaller one. <strong>C:</strong> the first
          characters decide, and 2 comes after 1. <strong>D:</strong> an empty string runs out at once, so it&rsquo;s smaller than everything else.</p>
        <p><strong>Check:</strong> in a paper dictionary, <em>app</em> stands before <em>apple</em> as well.</p>
      </>
    ),
  },
  {
    id: "tx-a5", band: 1,
    statement: <>What four numbers are printed?</>,
    code: `s = "abcdefgh"
print(len(s[2:7]), len(s[-3:]), len(s[::3]), len(s[6:2]))`,
    answer: r`5,\ \ 3,\ \ 3,\ \ 0`, verify: "5, 3, 3, 0",
    solution: (
      <>
        <p><M>{r`7 - 2 = 5`}</M>. The last three. Positions 0, 3, 6. And from 6 to 2 with a step of <M>{r`+1`}</M> goes the wrong way: nothing.</p>
        <p><strong>Check:</strong> <M>{r`8/3`}</M> rounded up is 3.</p>
      </>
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
      <>
        <p>Letters are skipped. Each digit is put at the end of <code>t</code>: 1, 12, 122, 1223.</p>
        <p><strong>Check:</strong> four digits in the string, four digits in the answer. With <code>t = t + int(c)</code> it would have been the sum, 8.</p>
      </>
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
      <>
        <p>It measures the stretches of equal letters: three a&rsquo;s, one b, two c&rsquo;s, two d&rsquo;s. The lengths are written side by side.</p>
        <p><strong>Check:</strong> <M>{r`3 + 1 + 2 + 2 = 8`}</M>, the length of the string. The loop goes one step past the end so that the last stretch gets written too, and the test{" "}
          <code>i &lt; len(s)</code> comes first so that <code>s[i]</code> is never out of range.</p>
      </>
    ),
  },
  {
    id: "tx-b3", band: 2, many: true,
    statement: <><code>s</code> is any string with at least two characters. Which are always true?</>,
    options: opts(<code>s[::-1][::-1] == s</code>, <code>s[:3] + s[3:] == s</code>, <code>s[-1] == s[len(s) - 1]</code>, <code>s.strip() == s</code>),
    verify: "A, B, C",
    solution: (
      <>
        <p>Reversing twice changes nothing. Cutting at one place and joining changes nothing, even if the cut is beyond the end. <code>-1</code> is short for <code>len(s) - 1</code>. But{" "}
          <code>strip</code> takes spaces off the ends, if there are any.</p>
        <p><strong>Check:</strong> try B on <code>&quot;ab&quot;</code>: <code>s[:3]</code> is <code>&quot;ab&quot;</code> and <code>s[3:]</code> is empty.</p>
      </>
    ),
  },
  {
    id: "tx-b4", band: 2,
    statement: <>What two numbers are printed?</>,
    code: `v = "123456789"
print(v[::-3], v[-2:2:-2])`,
    answer: r`963,\ \ 864`, verify: "963, 864",
    solution: (
      <>
        <p>Backwards from the end in threes: 9, 6, 3. For the second, <code>-2</code> is position 7, which holds 8. Then positions 5 and 3, holding 6 and 4. Position 1 is past the stop at 2.</p>
        <p><strong>Check:</strong> here each digit is one more than its position, which is worth writing down before you start.</p>
      </>
    ),
  },
  {
    id: "tx-b5", band: 2,
    statement: <>What three numbers are printed?</>,
    code: `words = "to be or not to be".split()
print(len(set(words)), len("".join(words)), " ".join(words[::-1]).find("to"))`,
    answer: r`4,\ \ 13,\ \ 3`, verify: "4, 13, 3",
    solution: (
      <>
        <p>Four different words. Without spaces there are <M>{r`2 + 2 + 2 + 3 + 2 + 2 = 13`}</M> letters. Reversed word by word it&rsquo;s <code>be to not or be to</code>, and the first{" "}
          <code>to</code> starts at position 3.</p>
        <p><strong>Check:</strong> <code>words[::-1]</code> reverses the <em>list</em>. The words themselves aren&rsquo;t reversed.</p>
      </>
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
      <>
        <MathBlock>{r`2 \times 2^{10} = 2048, \qquad 1 \times 2^{10} = 1024.`}</MathBlock>
        <p><strong>Check:</strong> two rounds by hand: 01, 0110, 01101001. Lengths 2, 4, 8 with 1, 2 and 4 ones.</p>
      </>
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
      <>
        <p>A match starts at every even position that still has three letters: 0, 2, …, 96. That&rsquo;s 49.</p>
        <p><code>count</code> takes the match at 0 and goes on from position 3, which is a <code>b</code>. The next match starts at 4, then 8, and so on up to 96: 25.</p>
        <p><strong>Check:</strong> on <code>&quot;ababab&quot;</code> it&rsquo;s 2 and 1.</p>
      </>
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
      <>
        <p>All together it&rsquo;s <M>{r`3 \times 1003 = 3009`}</M> places to the left, and full circles of 10 don&rsquo;t matter: 9 places. From 0, nine places to the left is{" "}
          <M>{r`-9 \bmod 10 = 1`}</M>.</p>
        <p><strong>Check:</strong> nine to the left is one to the right. So the string is <code>JABCDEFGHI</code>, with A at 1.</p>
      </>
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
      <>
        <p>In A both are repeats of <code>ab</code>: one of them and two of them. Either way round you get three. In B both are repeats of <code>a</code>. In D one is empty, zero repeats of
          anything. In C you get <code>abba</code> against <code>baab</code>.</p>
        <p><strong>Check:</strong> if both are repeats of a block, the joined string is that block over and over, and the order can&rsquo;t show.</p>
      </>
    ),
  },
];
