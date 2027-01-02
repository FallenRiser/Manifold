import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { TokenRuleLab } from "@/components/labs/TokenRuleLab";
import { CAFE_SETUP } from "@/lib/runtimeSetup";
import facts from "@/data/textFacts.json";
import { big } from "@/lib/say";

export const metadata = {
  title: "Tokens: what's one word? — Manifold",
  description:
    "Before you count words, you have to decide what a word is. Splitting at spaces makes 'cake' and 'cake,' two different words, and keeping only letters turns $12.50 into nothing. Four rules, one lab, and how much the choice changes on 11,314 real messages.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/text-as-numbers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const F = facts.cut;

const codeTokens = `text = "Great coffee, GREAT cake. Lunch cost $12.50, not $1,250!"

# Rule 1: cut at every space.
at_spaces = text.split()
print("at spaces:", at_spaces)

# Rule 2: lowercase first, then keep every run of letters.
only_letters = re.findall(r"[a-z]+", text.lower())
print("letters:  ", only_letters)

# Rule 3: words, and also whole numbers with their dots and commas.
word = r"[a-z]+(?:'[a-z]+)?"
number = r"\\d+(?:[.,]\\d+)*"
both = re.findall(word + "|" + number, text.lower())
print("both:     ", both)

# How often does "great" come up, for each rule?
for name, pieces in [("spaces", at_spaces), ("letters", only_letters)]:
    print(name, "count of great:", pieces.count("great"))`;
const outTokens = `at spaces: ['Great', 'coffee,', 'GREAT', 'cake.', 'Lunch', 'cost', '$12.50,', 'not', '$1,250!']
letters:   ['great', 'coffee', 'great', 'cake', 'lunch', 'cost', 'not']
both:      ['great', 'coffee', 'great', 'cake', 'lunch', 'cost', '12.50', 'not', '1,250']
spaces count of great: 0
letters count of great: 2`;

export default function TokensPage() {
  return (
    <article>
      <LessonHeader
        chips={["Language & sequences", "Beginner"]}
        title={<>Tokens: what&rsquo;s one word?</>}
        intro={<>Count the word <em>cake</em> in &ldquo;I love cake. Cake, cake!&rdquo; You say three. Cut the text at its spaces, and a computer finds none.</>}
      />

      <div className="lesson">
        <h2>A computer sees characters, not words</h2>
        <p>
          For a computer, a text is one long row of characters. Letters, spaces, commas and smileys are all the same to it. Where one word ends and the next begins is something <em>you</em> have to tell it. Each piece that you cut out is called a <strong>token</strong>, and the rule that does the cutting is a{" "}
          <strong>tokeniser</strong>.
        </p>
        <p>
          The rule that everybody tries first is &ldquo;cut at the spaces&rdquo;. In the sentence above it gives <code>I</code>, <code>love</code>, <code>cake.</code>, <code>Cake,</code> and <code>cake!</code>. Those are three different strings of characters, so they get three different columns. None of them is{" "}
          <code>cake</code>.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>{big(F.train)} real messages, cut at the spaces, give {big(F.spaces)} different &ldquo;words&rdquo;. Now you keep only runs of letters, so that commas and dots stop sticking to the words. How many different ones are left?</>}
          options={["About 200,000", "Fewer than half as many", "About a tenth"]}
          nudge="Locked in. First cut a few texts yourself. The number comes right after the lab."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Cut the first text with all four rules. Which rule finds <em>cake</em> twice? What happens to <em>don&rsquo;t</em>? Then take the price, and see which rule still knows it. Last, try the text without spaces.</>}
          insight={<>Spaces glue the comma to <em>cake</em>. Runs of letters find it twice, but they tear <em>don&rsquo;t</em> into <em>don</em> and <em>t</em>, and the price disappears completely. The third rule keeps both. And in Chinese there are no spaces to cut at, so only single characters give
            more than one piece.</>}
        >
          <TokenRuleLab />
        </LabFrame>

        <h2>It changes your table a lot</h2>
        <p>
          On the {big(F.train)} messages, cutting at spaces gives <strong>{big(F.spaces)}</strong> different tokens. Keeping only runs of letters (with an apostrophe inside allowed) gives <strong>{big(F.letters_case)}</strong>. That&rsquo;s fewer than half. More than 100,000 columns only
          held a word glued to some comma or bracket, or a number, or an address.
        </p>
        <p>
          Those extra columns don&rsquo;t only waste space. They split the evidence. If <code>cake</code>, <code>cake,</code> and <code>cake.</code> are three words, the model has to learn three times that cake is a good sign, and it gets only a part of the examples each time.
        </p>

        <h2>No rule is right for every job</h2>
        <ul>
          <li><strong>Prices and dates.</strong> &ldquo;$12.50&rdquo; is noise if you sort messages by topic. It&rsquo;s the whole point if you look for cheap offers.</li>
          <li><strong>Capital letters.</strong> GREAT may be louder than great. The <Link href={`${R}/same-word`} style={link}>next page</Link> deals with that.</li>
          <li><strong>Marks.</strong> An exclamation mark says nothing about hockey, but quite a bit about spam or anger.</li>
          <li><strong>Other languages.</strong> Chinese, Japanese and Thai don&rsquo;t put spaces between words. German glues words together: <em>Kaffeetasse</em> is a coffee cup.</li>
        </ul>
        <p>
          So write down what your job needs, look at twenty real texts, and check what your rule does to them. That takes ten minutes, and it finds more trouble than any later tuning.
        </p>

        <CodeBlock setup={CAFE_SETUP} fromScratch={codeTokens} />
        <CodeOutput>{outTokens}</CodeOutput>
        <p>
          The rules are written as <em>regular expressions</em>, a small language for patterns. <code>[a-z]+</code> means &ldquo;one or more letters in a row&rdquo;. Look at the last two lines: the same text, the same question, and two different counts.
        </p>

        <Callout color={BLUE} title="The same knife in training and in use">
          <p style={{ marginBottom: 0 }}>
            Use exactly the same rule when you train and when new texts arrive. If the training table has a column <code>dont</code> and the live system produces <code>don&rsquo;t</code>, that word is lost, and nothing crashes. The model just gets quietly worse. Save the tokeniser together with the model.
          </p>
        </Callout>
      </div>

      <PrevNext prev={{ href: "/learn/text-as-numbers", label: "A computer can’t read" }} next={{ href: "/learn/text-as-numbers/same-word", label: "When are two words the same?" }} />
    </article>
  );
}
