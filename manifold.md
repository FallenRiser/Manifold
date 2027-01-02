# Manifold: the rulebook

Every rule, style choice and technical decision behind the site, in one place. Written 2026-12-23.

**How to use it.** Read parts 1 and 2 before doing anything. Then open the part you need: text, labs, capstones, design, code. Part 18 is the checklist to run before calling a page done.

**What wins when documents disagree.** This file. The files in `docs/` keep the history, the plans and the measurements. Part 19 lists the old rules that were replaced, so nobody brings them back.

**Marks**
- ★ A rule set directly by the site's owner. Don't change it without asking.
- ◇ A recommendation from the December 2026 audit, not yet confirmed. Follow it on new work.
- No mark: a decision made and kept during the build.

**Contents**

| | |
|---|---|
| 1. [What Manifold is](#1-what-manifold-is) | 11. [Capstones](#11-capstones) |
| 2. [The rules that decide everything](#2-the-rules-that-decide-everything) | 12. [Honest numbers](#12-honest-numbers) |
| 3. [How a track is built](#3-how-a-track-is-built) | 13. [Design](#13-design) |
| 4. [How a page is built](#4-how-a-page-is-built) | 14. [Motion](#14-motion) |
| 5. [Text](#5-text) | 15. [Technical decisions](#15-technical-decisions) |
| 6. [Maths and proofs](#6-maths-and-proofs) | 16. [Traps already paid for](#16-traps-already-paid-for) |
| 7. [Code](#7-code) | 17. [How we work](#17-how-we-work) |
| 8. [Labs](#8-labs) | 18. [Definition of done](#18-definition-of-done) |
| 9. [Figures](#9-figures) | 19. [Decisions that were replaced](#19-decisions-that-were-replaced) |
| 10. [Making the reader think](#10-making-the-reader-think) | 20. [Where the site breaks its own rules](#20-where-the-site-breaks-its-own-rules) |

---

## 1. What Manifold is

An interactive textbook for machine learning. It helps anyone understand how each algorithm works inside, what drives it, and when to use it, by letting them drag, tune and watch.

**The goal in one sentence:** a reader feels an idea move under their hands before they see its formula, on a page beautiful enough to screenshot. If a proposal does neither, cut it.

**What makes it different**
- **Intuition first.** The reader plays with an idea before meeting its equation.
- **Mastery depth.** ★ One topic can run 30 to 47 pages. Depth over breadth.
- **The whole job.** Not only algorithms, but also data work, evaluation, inference and complete projects.
- **Real numbers.** Every number on the site was measured (part 12).

**What it should feel like.** ★ Stripe Press, Observable, Linear, Notion, Figma's docs. Colourful, poppy and vibrant in both themes. Never a generic AI-startup site.

**Depth and beauty count equally.** ★ A gorgeous shallow page and an ugly deep page are both rejected.

**Who it's for.** A complete beginner and a graduate student use the same site and go to different depths:

| Tier | Name | Answers |
|---|---|---|
| 0 | Math foundations | What maths do I need? |
| 1 | Intuition | What is this, and why does it work? |
| 2 | Practitioner | How do I use it well? |
| 3 | Theory | Why is it guaranteed to work? |

Theory is optional and never a gate.

**Its second job.** ★ It also prepares its owner for an entrance exam on 14 February 2027. [docs/exam-plan.md](docs/exam-plan.md) says what to build and in what order. Its syllabus decides what gets taught. Past papers only test whether a page goes deep enough. Pages still never name the exam (part 5).

---

## 2. The rules that decide everything

If you remember nothing else:

1. **One idea per page.** ★ Two ideas make two pages.
2. **Never publish a number you didn't measure.**
3. **Check that an effect is real before writing about it.** If it isn't, change the experiment or the claim. Never stretch the claim.
4. **Keep the full depth and say it in plain language.** ★ Never drop a derivation to make a page easier. Reword it and add intuition around it.
5. **Explain every choice.** ★ What else was considered, what was measured, why this won, and what would change the decision.
6. **The lab is the argument.** Text before it asks the question. Text after it names what the reader saw.
7. **Never spoil an answer the reader could guess first.**
8. **Text, a visual and something to do, together.** Never prose alone.
9. **No page limits.** ★ The subject decides the count. Ask "which topics are missing?", not "is it long enough?"
10. **Fix the shared part, not the page.** One edit reaches hundreds of pages.
11. **Fix wrong things before missing things.** A wrong number outranks a missing page.
12. **The syllabus decides, past papers check.** ★ On exam pages, list the skills a syllabus phrase asks for, teach every one, and only then try past questions against the page. Never pick or drop a topic because of what has or hasn't been asked.
13. **Original work only.** Topics can follow Mohri's *Foundations of Machine Learning* at tier 3, but its text, proofs and figures are never copied.

---

## 3. How a track is built

**The arc.** Hook, intuition, mechanics, maths, code, tuning, when and why. In a full track that becomes:

> the problem → measuring wrongness → the algorithm → the direct solution → scaling up → assumptions → diagnostics → evaluation → fixing → theory → in the wild

**Rules**
- **One story.** Each page picks up from the last and ends pointing at the next.
- **One running dataset.** Linear regression uses the same 12 houses throughout, so the numbers become familiar. Pick one and stay with it.
- **One recurring idea.** Every supervised model is a form, a loss and an optimiser. Show it on the track's opening page with `ModelAnatomy`.
- **One closing case.** End with a worked case on real data. ◇ Neural, RL, SVM and inference tracks still lack one.
- **One home per topic.** ◇ When two tracks need the same idea, one teaches it and the other links to it. If the second page is worth keeping, it gets a subject of its own that nobody teaches yet. `docs/audit-topics.md` lists the homes.
- **The usual names.** ◇ A page with a plain title shows what books call it, under the introduction (`src/lib/usualNames.ts`). The search finds pages by these names.
- **Which track after which** is in `src/lib/readingOrder.ts`. A new track goes in there, with what it really needs.
- **Links both ways.** Use `Backlinks` for "builds on" and "where this goes next".
- **A name for every page, even unbuilt ones.** An unbuilt page appears grey with no link. That honesty is deliberate.

**Which track to copy**
- **Linear regression:** the house style for voice, pace, runnable code and small labs. ★
- **Evaluation:** ◇ the best plain, direct voice.
- **Statistical inference:** the depth model for maths-heavy pages.

---

## 4. How a page is built

Every page, in this order. Skip a step only when the topic has nothing for it.

1. **Band:** family, level, title, short introduction. ★ No reading time, and no other label about how long or how hard a page is.
2. **Hook:** a situation, not a definition. ◇ Under 35 words.
3. **Predict:** one question the page is about to answer.
4. **Lab or figure**, before the first equation.
5. **Explanation:** short paragraphs under headings that argue.
6. **Maths**, unpacked in words straight away.
7. **Code** that runs, from scratch and with the library.
8. **Go deeper:** the full derivation, folded away.
9. **Judgement:** when to use it, when it breaks, the interview answer.
10. **Check:** a quiz, a decision or problems (part 10).
11. **Links:** builds on, where this goes next, then previous and next.

**Shared parts.** Always use these. Never hand-build a copy.

| Need | Part | Main inputs |
|---|---|---|
| Page opening | `LessonHeader` | `chips`, `title`, `intro` |
| Coloured note | `Callout` | `color`, `title` |
| Folded derivation | `Proof` | `title`, `color` |
| Previous and next | `PrevNext` | `prev`, `next`: the neighbour's address and its name in the sidebar. The arrows and "Next:" are added for you. `lead: "Next track:"` on a track's last page |
| Maths | `M`, `MathBlock` | KaTeX |
| Code | `CodeBlock` | `fromScratch`, `withLibrary`, `setup`, `labels` |
| Printed results | `CodeOutput` | `source`, `label` |
| Lab wrapper | `LabFrame` | `tryThis`, `insight`, `accent` |
| Guess before a result | `PredictPrompt` | `prompt`, `options`, `nudge` |
| Guess a number | `GuessSlider` | a range and the real answer |
| Choose an action | `DecisionPoint` | `question`, `options` marked best, close or miss |
| Chapter check | `Quiz` | `questions` with `answer` and `explain`. `quick` makes it a single question after an idea |
| Worked example | `Worked` | given, read, plan, `steps` or `parts`, answer, check, trap |
| The quick way to solve it | `FastRoute` | `moves` (what you see, what to do), `heart` (know by heart), `careful` (what goes wrong), `sheet` |
| Problem set | `Practice` | `problems` in three bands |
| Solution of a problem | `Solve` | `idea`, `steps`, `choices` with `right`, `check` |
| Jargon in a sentence | `Term` | `def` |
| Links to other pages | `Backlinks` | `items` |
| A tree, a graph or a row of cells | `TreeDraw`, `GraphDraw`, `CellRow` | a short string, and which parts to colour. `noteSize` 15 if the notes beside the nodes matter |
| A sliding puzzle | `Puzzle` | nine digits, 0 is the empty place (`src/content/search/heuristics.tsx`) |
| Rows of a table, table outlines, an entity diagram | `RowTable`, `Tables`, `Outline`, `ErDraw` | short strings (`src/components/dbDraw.tsx`) |
| Relational algebra or tuple calculus | `Alg` | one string, with `[ … ]` as a subscript |
| Functional dependencies | `Fds` | `AB -> C, C -> D`, or words: `course room -> teacher` |
| A B+ tree | `BTreeDraw` | `13(5 9\|13 17)`, and which keys to colour |
| Arrows and points on a plane | `Plane`, `Arrow`, `Tags`, `Handle` | `planeOf([-6, 6], [-4, 4])` from `src/components/plane.tsx` |
| A game tree | `GameDraw` | `A(B(3 5) *C(0.5:8 0.5:2))`, and who moves on each level. A star marks a chance node, `3/5/1` an end with a number for each player |
| A dendrogram | `Dendro` | `[[A B 1] C 2.5]`, and the ticks of the height |
| A formula of logic, a truth table | `Fo`, `TruthTable` | `all x (Dog(x) -> Barks(x))`. The grammar is at the top of `src/lib/logic.ts` |
| A Bayesian network | `NetDraw`, `NetTables`, `FactorTable`, `Ind` | `R: .3; W: .2; J\|RW: .9 .6 .5 .05`, and where each letter stands: `R . W / . J .`. `Ind` writes `A B \| C` as a sentence |
| Form, loss, optimiser | `ModelAnatomy` | `form`, `loss`, `optimiser` |
| A full paper against the clock | `TimedPaper`, `PaperRules` | 65 `PaperQuestion`s: problems without a band, with a `part`. The place in the list decides the marks |
| A subject on one page | `OnePage` | blocks of lines: `see`, `know`, `trap`, `from`. Can be covered line by line, and prints on one A4 sheet |

**Page shell**

```tsx
<article>
  <LessonHeader chips={["Clustering", "Core idea"]} title={…} intro={…} />
  <div className="lesson">…</div>
  <PrevNext prev={…} next={…} />
</article>
```

The `lesson` wrapper is required. Without it every heading and list loses its styling.

**Chips.** Two, always. The first is the family or track. The second is one of six words: **Beginner, Core idea, Practitioner, Theory, Case study** or **Practice**. Never "Tier 2 · practitioner". A capstone says "Capstone", then its act.

**One name per page.** The page's title is its name in the sidebar, or starts with it. The links of its neighbours use the same name. Only a track's first page may have a title of its own, because it introduces the whole track. `node scripts/tracks.mjs` checks all of this.

---

## 5. Text

### Voice
- **Talk to the reader.** Say "you". Use contractions. Sound like a smart friend at a whiteboard: warm, plain, confident, sometimes wry.
- **Read the introduction aloud.** If you couldn't say it to a friend, rewrite it.
- **Never breathless** ("amazing!", "magic!") **and never stiff** ("we shall now consider").
- **Open with a situation.** "A friend asks what their house might sell for" beats "Linear regression is a supervised method".
- ◇ **Keep dashes rare.** Use a comma, a full stop or brackets.

### Structure
- **Name the page's one insight in a sentence before writing it.** Everything builds to it or applies it.
- **Headings carry the argument.** "Reason 1: it makes the sign disappear", not "Advantages".
- **Short paragraphs, about 300 to 700 words of explanation.** ◇ Fold away what goes longer.
- **Finish every sentence.** ★ A rule comes as a whole sentence, with its reason and a small example in numbers. Never "The union almost never is" or a bare "not". The vectors page shows how.
- **Explain jargon on the spot.** If the page leans on a term, give it a `Term`. If the page owns it, teach it properly. Never "explained later".
- **End with judgement, not a summary.** What to reach for, when it breaks, what to say in an interview.

### Notes in boxes
Every callout gets its own specific title that says what job it does: "The dummy variable trap", "In an interview", "The one thing to take away". Never "Note" or "Important". About one or two a page.

### Numbers in sentences
- Every number does something. "0.653 to 0.858" tells a story, "high accuracy" doesn't.
- ◇ More than two numbers in a sentence belong in a table or chart.
- When two honest numbers disagree, explain why. That's often the best paragraph on the page.

### Never write
- ★ **Script file names.** Readers can't open them. Say "measured", not "from `foo.py`". `CodeOutput` still takes a `source` for our own checks, but never shows it. The one exception is a page that asks the reader to run a file.
- ★ **Exam names** such as JEE or GATE. Describe the skill the problem tests.
- **Counts typed by hand.** Page and track totals come from `src/lib/catalog.ts`.
- **"Page 9".** The site shows no page numbers. Name the page and link to it.
- **"Never" or "always"** unless the measurements really support it.
- **A generalisation from one run.** Say how many runs agreed.
- **A colour name** that doesn't match the chart, in either theme. `--mark-data` is orange, `--mark-space` violet.
- **A question whose answer isn't among the choices.** When a measurement is repeated, check the prediction above the lab too, not only the text below it.
- **American spelling.** The site is British: regularisation, neighbour, centre, optimise. Code, addresses and proper names stay as they are (`Normalizer`, NASA's Center for Near-Earth Object Studies).

---

## 6. Maths and proofs

- **Intuition, then formula, then meaning.** After a formula, say in words what each piece does.
- **Highlight the key result** so a link from another page lands somewhere useful.
- **`Proof` holds the full argument**, from first principles. ★ Not a small aside.
- **Keep formulas readable on a phone.** Break long ones over lines. Put `\qquad` between separate equations in one `MathBlock`: they sit side by side when there's room and go onto lines of their own when there isn't. A single formula that's too wide breaks after an `=` by itself.

### The standard for maths pages ★
Applies to math foundations, learning theory, model selection and statistical inference. Reference page: `math-foundations/derivatives`. Full plan: [docs/math-pedagogy-plan.md](docs/math-pedagogy-plan.md).

1. **One concept per page, taught to the end.** Length doesn't matter.
2. **Three or four worked examples**, like a teacher at a board. Each step says what was done *and why that step*.
   - Shape: Given, Read it, Plan, Steps, Answer, Check, Trap.
   - ★ **Show where every equation comes from.** Write the question down as an equation first, then read the single equations off it. Never start with finished ones.
   - ★ **One move per step.** `do` says in words what happens now and stands above, `math` shows it, `why` below says what to notice. Never two results in one line with the reason after them.
   - **Number the equations** you refer to later: (1), (2), (3).
   - ★ **A question that asks for two things gets two `parts`**, each with its own steps and its own result.
   - For code, show the variables after every line. For tables, show the table after every step.
   - Carry enough digits: a reader with a calculator must get the printed result from the printed numbers.
   - Plan and Check are where the teaching happens.
   - At least one plain use, one where the obvious route is wrong, and one from real machine learning.
3. **Ten or more problems**, each with a complete solution. Three bands:

| Band | Means | How many |
|---|---|---|
| Apply | One idea, used directly | 4 to 5 |
| Combine | Two ideas, or one in disguise | 4 to 5 |
| Outsmart | Brute force works but is a trap. One observation collapses it | 3 to 4 |

- **A solution teaches.** It's for someone who got stuck, so it explains the idea from the start and then solves the whole thing by hand. `Solve` has four parts:
  - *The idea*: the rule this problem needs, in full sentences, with the reason it holds. No "as before", no name without its meaning.
  - *Step by step*: one move per step, and every number visible. The line above a formula is a sentence that says what's done and why. "The half-width." is a label, "The half-width is half the distance between the two ends." is a step. Tables for anything that goes round by round: a loop, a search, a queue, a stack of cards.
  - *One choice at a time*: why each choice is right or wrong, the wrong ones too, in full sentences. "Both even." is a note to oneself. Always for questions where several can be right.
  - *Check it another way*: a second route to the same answer, or what goes wrong if you make the usual slip.
- Before you write a line about a program or a story, read the question again. Guessing from the formula alone went wrong about once in twenty times.
- If you can't solve a problem by hand from its own numbers, the problem is wrong. One question on networks fell that way: its perceptron couldn't have stopped where the text said.
- Hints come in two steps: first the region, then the technique.
- Name the technique only after the solution is shown.
- A problem never asks for a number that the page has already worked out.
- Teach the habit behind "Outsmart" problems. Don't only set them.
- Every answer is recomputed independently by `scripts/math_check.py`. New pages put their checks in `scripts/math_cases.py`, or in a file of their own in `scripts/alg_cases/`. `python scripts/math_check.py heaps` checks one page. Searches on a drawn graph are recomputed by `scripts/search_graph.py`. The labs use `src/lib/pathfind.ts`, a separate program, so the two test each other.
- **Problems are answered, not only read.** `Practice` marks against the same `verify` field the checker reads: numbers get a box each, `options` with letters get choices, `many` means several can be right. Missed and skipped problems collect at `/practice`.
- **Code questions show code that runs.** Put it in the problem's `code` field. The checker runs that exact text.
- **A question about a picture shows the picture.** `src/components/drawings.tsx` draws trees, graphs and rows of cells from a short string. The checker reads the same string, so what's drawn is what was checked.
- **SQL runs for real.** `DATABASE_SETUP` gives a cell an empty SQLite database and `sql("…")`, which prints the rows or the refusal. Answers about SQL are run the same way in the checker, on the rows and the query read from the page. The six pages on algebra, calculus and SQL share three small tables: `Kitchen` on the page, `KITCHEN_SETUP` for the Run button.
- **Algebra is a string that gets evaluated.** What stands in `<Alg>` is what `scripts/relational.py` runs. Symbols that fonts draw badly, such as the outer joins, are drawn by the component.
- **Dependencies are a string too.** What stands in `<Fds>` is what `scripts/depend.py` works on. It finds keys, normal forms and lossless splits from the definitions, never by the shortcuts a page teaches. `scripts/bplus_tree.py` does the same for drawn B+ trees.
- **Game trees and formulas as well.** `scripts/gametree.py` plays the tree in a `GameDraw`. `scripts/logic.py` reads the formulas in `<Fo>` and tries them in every small world, so a translation counts as right only if it's true in the same worlds as the sentence. The labs use `src/lib/games.ts` and `src/lib/logic.ts`, written separately.
- **Bayesian networks too.** What stands in `net="…"` is what `scripts/bayesnet.py` works on. It adds up all worlds in exact fractions, and a promise of independence is checked by the arrows and on random tables. The labs use `src/lib/bayes.ts`, written separately.
- **A mixed set has no labels.** `<Practice mixed>` hides the bands, and nothing on the page says which idea a problem wants. Each problem names the page that taught it in `from` (or two pages, if two subjects meet in it), shown with the solution. The clue table comes after the problems.
- **A timed paper is made of new questions.** Compare each with every problem on the site and with the past papers before it goes in: a reader who has met it before measures nothing. Both papers live in `src/content/revision/`, with links to the pages from `pages.ts`.
- **A one-page summary only holds what a page teaches.** Its rules are tried out in `scripts/sheet_facts.py`. After changing one, print it: it has to stay on one sheet.
- **The study route is generated.** `python scripts/exam_audit.py --write` writes `src/data/route.json` from the calendar in `scripts/exam_syllabus.py`.
- **The *Revision* track teaches nothing new**, so its pages have no lab, no code and no proof.
- **Don't build on a past exam question.** Compare a finished page with the past papers. If a drill has the same shape as one of them, change the drill.
- **The steps are worked out too.** `scripts/steps_check.py` finds every equality between numbers in the formulas, vectors and matrices included, and calculates both sides. Something that's wrong on purpose goes into its `FALSE_ON_PURPOSE`.
- Output shown under a cell is written by `scripts/cells_regen.py`, never typed. The steps in `TraceLab` are recorded from real runs by `scripts/trace_cases.py`.

---

## 7. Code

- **Every page that computes something has code the reader can run.** ★
- **Two tabs:** *From scratch* in plain NumPy, and *With a library*. They print the same numbers.
- **"From scratch" must really be from scratch.** ★ Never a library call in disguise. If both tabs use a library, relabel them, such as "Explicit loop" and "GridSearchCV".
- **Show the output already.** ◇ A reader who doesn't press Run should still see the result.
- **Attach the output to its code**, printed exactly as it ran.
- **Small cells.** ★ When building something big, one piece per cell, each explained line by line before the next.
- **The reader can edit and reset** every block.
- ★ **Write it for somebody who has just learned Python.** The owner couldn't read our older cells ("so hard to read and understand").
  - Functions with names that say what they do. No lambdas in tables, no comprehension inside another one, no clever unpacking.
  - One step per line, and a blank line between steps, with a comment that says what the step is for.
  - No line over 88 characters. A long `print` becomes two.
  - One sentence before the cell: what question does it answer? One after its output: what do you see there?

**How Run works.** Python runs in the reader's browser with Pyodide. A page gets a Run button by passing a `setup` from `src/lib/runtimeSetup.ts`, which loads the track's data.
- Only add `setup` if every cell on the page runs cleanly under it.
- Keep cells to a few seconds. For longer work, show the measured result.
- LightGBM, XGBoost, Gym and GPUs don't work there. RL worlds are written by hand in NumPy.
- PyTorch doesn't either. The deep learning tracks have their own small engine, `ENGINE_SETUP`: tensors that remember, the backward pass, Adam. `ENGINE_SENTENCES_SETUP`, `CONV_ENGINE_SETUP` and the other setups build on it, so a recurrent network, a transformer and a convolutional network all train in the reader's browser.
- PyTorch cells have no Run button. They show what they printed here, and `cells_regen.py` runs them again.
- A run with hundreds of training steps can end a point higher or lower on another machine. Then the page says so.
- The browser has older library versions than your computer (scikit-learn 1.3). **Press Run and compare** before publishing.

---

## 8. Labs

A lab exists to make one idea felt. It is not decoration.

### Teaching
- **One thing to move, one visible effect, one readout.** Add a second control only when the two *together* are the point.
- **Let the reader break it.** Push the learning rate too far, choose the wrong k. Understanding sits at the edge of failure.
- **Update while they drag**, not when they let go.
- **Offer "snap to the best answer"** where one exists, so they can compare their try.
- **Sliders by default.** Use dragging when position *is* the idea.
- **Many small labs, not one big one.** About one a page.
- **Open in a working state.** The default view must already show something true.

### Wrapping
Every lab goes in `LabFrame`:
- **Try this:** the exact experiment to run, ending in a question where it can. It never gives the answer away.
- **Insight:** what they should have noticed, with the numbers they saw. It stays hidden until they touch the lab.
- **Use the lab before writing either.** Do the experiment, read the numbers off, then write. Add each number to `scripts/lab_lines_check.cjs`, which works it out again from the lab's own code.
- **The lab itself explains nothing.** An explanation built into it spoils the experiment, and a lab used on two pages then can't make two points.
- **When a page borrows a lab, read the frame against that lab.** Two pages once described a lab they didn't have.

### Truth
- **Labs never lie.** Real calculations, real or honestly made data, with noise and overlap left in.
- **No curve is ever drawn from a formula made up to look right.** Seven labs did that once, and what they taught was mostly wrong: adjusted R² doesn't fall when you add junk, and a noise fan hardly bothers a confidence interval.
- **Take an ordinary sample, not a pretty one.** Try a few hundred seeds and use one near the median. Say so in a comment.
- **Some effects only show over many samples.** One sample can't show that weighting gives a steadier line. Thirty can.
- **Work out the effect first**, across the whole range of every control and not only the default.
- **The default must come from the lab's own data**, never copied from a script that uses other data.
- **A solver in the browser needs a check** that it finished, not only that it stopped.
- **Labs that replay a trained agent** use exact recorded data or a port tested against the Python.
- **Labs that run a trained network live** load its weights from `src/data/*Nets.json`. `recur.ts`, `translate.ts`, `attend.ts` and `convo.ts` do the arithmetic, and each was compared with the Python version.
- **Test the famous sentence before you repeat it.** In the deep learning tracks, about a dozen didn't survive as they stand: "attention alone can only average", "eight blocks without skips learn nothing", "rotary positions carry to longer texts", "soft odds are the secret of distillation". Each page says what we saw instead.

### Building
- Hand-built with SVG and React. No chart library.
- `src/components/labKit.tsx` has the parts: a plot whose lettering keeps its size on a phone, axes, a key, sliders, tiles and buttons. `src/lib/fit.ts` does least squares, ridge and seeded noise, and `src/lib/svr.ts` solves support vector regression and proves it finished.
- Colours only from the palette (part 13), never fixed codes.
- Round every coordinate, or the server and browser disagree.
- Measure the spread of the data *before* choosing a scale.
- Text no smaller than 9 pixels. ◇ Aim for 11 or more.
- Drag handles get an invisible circle of radius 22 for fingers. `Handle` in `plane.tsx` has that, and arrow keys as well.
- Points that can come close need `Tags`, not separate `Tag`s. It keeps their names out of each other's way.
- Name every control for screen readers. ◇ Support arrow keys on draggable points.
- Check nothing overlaps or is cut off at *every* setting, not only the first.
- Search for an existing lab name before creating one. `LearningRateLab` was once overwritten and had to be recovered from git.
- Charts glide to new values on their own. Add `data-still` to turn that off.

---

## 9. Figures

- **Every figure makes a point.** If a sentence does the job, use a sentence. If it could be played with, make it a lab.
- **Every page has something to look at.** A simple drawing counts.
- **Draw it from real data or real calculation.** Even the small family drawings on the landing page are computed.
- **Drawn on the server** as SVG, so it shows without JavaScript.
- **Label the axes, round the numbers, and size the drawing from its content.**
- **Order colours so neighbours differ**, and never rely on colour alone.
- **A figure of published output is a rendering of that output**, never a redrawing from memory.

---

## 10. Making the reader think

Reading isn't enough. Each tool has one job:

| Tool | When | How often |
|---|---|---|
| `PredictPrompt` | Before a result appears | Before **every** measured result |
| `GuessSlider` | Before a surprising number | Big reveals |
| `DecisionPoint` | "What would you do next?" | At least once a track, often in capstones |
| `Quiz` | After the teaching | Once a chapter, on its last page |
| `Worked` and `Practice` | Maths pages | Every concept |

- **A measured number with no prediction before it is a defect.**
- **Place the prompt above any text that gives the answer away.**
- **A prediction prompt gives no verdict.** The lab or result does that.
- **Quizzes test misunderstandings, not vocabulary.** Two or three questions, with an explanation either way.
- **A decision gives honest feedback on every option:** one is the senior move, some are defensible, some are tempting and wrong.
- **Never quiz every page.** It becomes noise.

---

## 11. Capstones

A capstone is a complete project. The reader should finish able to open a dataset they've never seen, in a field they don't know, and know how to start.

**Two kinds**
1. **Runnable project** (housing, asteroid, warehouse, routing). Everything can be reproduced and a notebook ships with it.
2. **Field report** (Lies of P). A real project built off the site. **The method pages can be written early. The results pages wait for real results.** Until then they stay grey. No placeholder numbers, ever.

### Teach how to think
Every page follows four beats:
1. **The general question**, before this dataset is mentioned: "Could the same thing appear in both training and test?"
2. **How you'd find out**, and why that works.
3. **Do it here.** The reader predicts, then sees the real result.
4. **Your turn.** How would you catch this on your own data?

Around that:
- **Lead with an honest one-line thesis**, usually an uncomfortable one: "a rule that only asks *is it big?* scores 0.87 and is nearly useless".
- **Explain decisions, not instructions.** The reader should be able to defend every choice in an interview.
- **One Playbook rule a page**, collected at the end into a checklist to keep.
- **A capstone caps tracks** that already exist, and teaches something the other capstones don't.
- **It should feel like a real job**, not a textbook exercise. ★

### The order of work
1. Frame the job and learn the field.
2. First look at the data.
3. Check it for leaks, duplicates and dead columns.
4. **Fix the measure and the split before modelling.**
5. Set baselines, both trivial and hand-written. Find the ceiling if you can.
6. Climb through models one page at a time. Add complexity only when a diagnosis asks for it.
7. Read the errors, choose the operating point, and design the system around the model.
8. State limits, then hand over.
9. **Transfer tests:** one near dataset, then one far one with a different trap. The reader goes first.

Report the spread, not the best run. If the textbook story doesn't show up in your data, tell the true one.

### Its own identity
**An accent colour isn't an identity.** ★ The first warehouse design was only a recolour and was rejected as "bland and boring". Each capstone gets a world of its own:

| Capstone | World | What it's made of |
|---|---|---|
| Housing | Terracotta | California map ◇ needs a stronger identity |
| Asteroid | Night sky | Star field, orbits |
| Warehouse | Shop floor | Concrete, hazard tape, work orders |
| Routing | Newsreader printout | Green-striped paper, message headers, red pen |
| It worked on my desk | Sorting office | Airmail envelope that opens each page, stamp, postmark, yellow redirection label, rubber stamp with the rule, pigeonholes |
| Lies of P | Gaslight | Soot, brass, puppet strings |

- The world's surfaces look the same in light and dark. Concrete is concrete.
- Use them for special moments. Ordinary reading stays on the normal page.
- **Vary the page opener by act.** One identical box on every page becomes wallpaper by page four.
- **One signature figure** that shows the whole problem in a picture.
- Original art only. No game assets or logos.

### What ships
- A notebook that has been run from start to finish, plus the data, in `public/capstone/`.
- Links through `asset()` from `src/lib/asset.ts`, or downloads break on the live site.
- Private details masked in any real text shown.
- An entry in `CAPSTONES` only once it's substantially complete.
- A headline result split into metric, from, to and note, so the card can lay it out.

### Building your own worlds ★
For tracks where the reader builds an environment: plan, set the parameters, code, test, train.
- **Be original.** Lunar lander was rejected as unoriginal.
- **Write the first world step by step with the reader.**
- **Test with simple agents first:** random, constant and an expert. If the expert can't win, the world is broken.
- **Compare algorithms by running them** on equal budgets and several seeds. Ship the winner and show the race.
- **Watch what an agent does, not only its score.** A 99% winner that never uses your mechanic has found a hole.

---

## 12. Honest numbers

The site's credibility is one broken number away from gone.

1. **Every published number comes from a script in `scripts/`**, with the seed and split recorded.
2. **Compute first, write second.** Never the reverse.
3. **Repeat before you generalise.** Run several seeds and settings and give the count: "31 of 31 fits". If some disagree, look at *which way*. That's often the real finding.
4. **A null result is a result.** Publish it as one.
5. **Never crown a winner when the runs overlap.**
6. **If the page's code is simpler than what was really run, say so.**
7. **Freeze everything a frozen result depends on**, including the thing you compared it against.
8. **After changing two things at once, check where they meet.** That's where bugs hide.
9. **Pasted output needs a guard** that re-runs it. A new track starts with none, so build one.
   - The deep learning tracks never type a number at all. A script writes `src/data/<track>Facts.json`, and page and lab read it from there. Only the insight beside a lab is typed, and `lab_lines_check.cjs` compares that with the same file.
10. **Prove a guard works by breaking it on purpose.**
11. **An impossible number is a bug.** So is one that doesn't change when it should.
12. **"That's all the data has" is a claim, so test it.** The asteroid capstone called 0.48 the ceiling of its data for four months. It was the ceiling of one row. One line of `groupby` gave 0.71. Ask what a row is before you write that nothing more is possible.
13. **Two models a hair apart need twenty splits, not one.** The same capstone had crowned the forest on a split that was one of the four, out of twenty, that boosting lost.

**Checks**

| Command | What it does |
|---|---|
| `npx tsc --noEmit` | Types |
| `node scripts/check-pages.js` | Page rules: outputs sourced, sources exist, answers verified, wrapper present, no script names showing, every formula renders |
| `node scripts/tracks.mjs` | Does each page agree with its track: links, title, labels, tab title, the shape its dots take, the reading order and the usual names? Does every colour name exist, and does a lab wear its track's colour? |
| `node scripts/palette.mjs --check` | Colour contrast, and that the palette file is current |
| `python scripts/math_check.py` | Recomputes every maths answer |
| `node scripts/solutions_check.cjs` | Is every practice solution a lesson: an idea, steps or a word on every choice, a check, and the right letters. Add a folder such as `math/` to check only that one |
| `python scripts/steps_check.py` | Works out every equality between numbers in the formulas of pages and problems, 6 seconds. Add part of an address to check only that page |
| `python scripts/cells_regen.py --check` | Runs the code cells of the exam tracks and all deep learning tracks and compares them with the printed output |
| `python scripts/<name>_cases.py --check <part>` | Measures one part of a deep learning track again: `text`, `optim`, `seq`, `attn`, `conv`, `practice`, `llm`, `gen` (autoencoders), `gan`, `diff` (diffusion), `see` (detection, CLIP), `graph`, `desk` (the capstone). Each script lists its parts at the top. Some take minutes, so name the part |
| `python scripts/sheet_facts.py` | Tries out the rules on the one-page summaries |
| `python scripts/svm_regen.py --check` | SVM outputs (also `boss_regen`, `routing_regen`, `inference_regen`, `neo_regen`) |
| `python scripts/neo_labs.py --check` | Every number behind the asteroid capstone's labs, about 3 minutes |
| `python scripts/verify_capstone.py` | Housing capstone, about 8 minutes |
| `node scripts/lab_lines_check.cjs` | Every number quoted beside a lab, in most tracks and in all deep learning tracks, a few seconds |
| `node scripts/design_audit.mjs` | Counts what every page has and lacks |

---

## 13. Design

The look is **thirteen bright inks**, on white with bottle-green ink by day ★ (approved 2026-12-22) and on **plain black** by night ★ (2026-12-25).

### Type

| Face | Used for |
|---|---|
| Instrument Serif | Titles and large numbers |
| Bricolage Grotesque | Headings, labels, buttons |
| Geist | Reading text |
| Geist Mono | Code and exact values |

★ The serif is the identity. Never replace it. If a page looks bland, fix the hierarchy before adding colour.

### Colour
In the light theme deep green replaces grey: it's the ink. The dark theme has no tint at all: ★ the page is black, cards are a neutral near-black, and the bands and cards keep their full bright colour. Each family owns one hue.

| Family | Hue |
|---|---|
| Regression | Blue |
| Classification | Pink |
| Clustering | Aqua |
| Trees | Green |
| Neural networks | Orange |
| Dimension reduction | Violet |
| Reinforcement learning | Sun yellow |
| Math foundations, start here, revision | Lime |
| Evaluation, databases | Sky |
| Learning theory, model selection, search and reasoning | Orchid |
| Statistical inference | Mint |
| Programming and algorithms | Iris |
| Data workflow | Amber |

**Each hue has four versions**, because one can't do every job:

| Name | Job |
|---|---|
| `--c-*` | Text. Readable everywhere, at least 4.5:1 |
| `--mark-*` | Dots, lines and bars, about 3:1 or better. Charts get it automatically |
| `--pop-*` | Large fills, always with `--on-*` text |
| `--field-*` | The soft tint behind text |

**Rules**
- **Colours are computed.** Edit `scripts/palette.mjs` and run it. Never edit `src/app/palette.css`.
- **Never type a colour code** in a page or lab.
- **In shared parts, use the track's own colour** (`--fam`, `--fam-pop`, `--fam-field`). Inside a drawing `--fam` becomes the brighter step by itself.
- **Text on a `--c-*` fill is `var(--surface)`**, never white, which vanishes in dark mode. On a yellow button it's `var(--cta-text)`.
- **Good, careful and wrong** (`--good`, `--warn`, `--bad`) are only for right and wrong.
- **Lime isn't a spare highlight.** For orange or gold in someone else's chart, use the neural or RL colour.
- **If you change a hue, search the text for its name.**
- **A drawing on a tinted card** gets stronger lines and a halo in the card's colour (`--ground`). Use the shared drawings, and it happens by itself.
- **Call a colour what the reader sees.** Two pages said "red points" while the lab drew orange squares.

**Never:** ★ gradients, purple as the brand, neon on blue-black, cream surfaces, Tailwind's default colours, washed-out badges.

### Layout
- **Lesson:** sidebar 218 pixels, text column 720, page up to 1,180.
- **Reading text:** 17 pixels with generous line spacing.
- **Corners:** cards and labs 16 to 18, tiles 22, buttons 9 to 12, chips fully round.
- **Colour where it matters.** A full-width band opens the page, then colour returns only where the reader acts. The reading column stays calm.
- **The band is tall on a track's first page and short on the rest.**
- **The band is 84 dots that settle into a shape.** ★ Only dots: a version with lines, bars and boxes was built and rejected. A track's first page shows the track (`lib/trackDots.ts`). Every other page shows *its own* subject (`lib/dots.ts`): the neighbours of a point, a tail, a queue. Two pages in a row never show the same one. Most dots are in the band's ink, and the few that carry the point are in one bright colour.
- **One accent per page**, plus the colours a chart needs.
- **Flat surfaces.** A shadow only lifts something or shows a key's edge.
- **Sentence case.** No spaced-out capitals in new work.

### Landing page and map
- **Prove it, don't describe it.** A working lab sits at the top.
- **The library is a wall of tiles**, one per family, listing every track including unbuilt ones. ★ Every tile is in full colour, not only the first ones. ★ The small line drawings on them stay as they are (`FamilyGlyph.tsx`).
- **Capstone figures share one shape** (640 by 300) and descriptions stay near 150 characters, so the cards line up.
- **No dead links, no filler sections, no hand-typed totals.**
- **A diagram that only repeats its caption gets cut.** That's why the old map diagram was removed.

### Both themes, every screen, everyone
- Check light and dark, on desktop and at 375 pixels wide.
- Nothing scrolls sideways. Long tables and formulas scroll inside their own box.
- Keyboard focus is always visible.
- Anything that carries meaning is said in words too, never by colour alone.

**The taste test:** would this appear in a Stripe Press book or an Observable notebook? Could someone tell it from a template at a glance?

---

## 14. Motion

★ Fluid and smooth, in both themes. Things move to where they're going.

- **Four speeds** (`--t-1` to `--t-4`): 120, 240, 420 and 720 milliseconds.
- **Two curves:** `--glide` for nearly everything, `--spring` for things that land with weight.
- **What moves:** charts to new values, the sidebar highlight, buttons that press like keys, the theme opening as a circle, the band's points settling.

**Never**
- Loop or play by itself. Anything longer than a moment starts with a button.
- Hide content until it animates. Things may arrive from slightly lower, but they're always visible.
- Ignore a reader who asked for less motion. All of it switches off.

Hover, press and entrance effects need a class in `globals.css`. An inline style can't have them.

---

## 15. Technical decisions

### The stack

| Choice | Why |
|---|---|
| Next.js 15, React 19, TypeScript | Static pages, shared layouts |
| Static export to GitHub Pages | No server and free hosting |
| Tailwind 4 plus CSS variables | One place for the whole look |
| Hand-written `.tsx` pages, not MDX | Full control over labs and layout |
| KaTeX, drawn on the server | Maths with no extra download |
| Pyodide 0.25 | Real Python in the browser |
| Hand-built SVG labs | Full control, no chart library |
| three.js | Only for the boss-fight arena |
| Browser storage | Reading progress with no accounts |

Adding a dependency needs a strong reason. There are only eight.

### Where things live

| Path | Holds |
|---|---|
| `src/app/learn/<track>/<page>/page.tsx` | One lesson |
| `src/lib/*Track.ts` | Each track's outline. Drives the sidebar, progress and search |
| `src/lib/families.ts` | Which colour family a track belongs to |
| `src/lib/siteMap.ts`, `catalog.ts`, `searchIndex.ts` | Map, totals, search |
| `src/lib/runtimeSetup.ts` | Python loaded before a page's code |
| `src/lib/glide.ts` | Makes charts move smoothly |
| `src/lib/recur.ts`, `translate.ts`, `attend.ts`, `convo.ts`, `optim.ts`, `gen.ts`, `diffuse.ts`, `desk.ts` | Small trained networks and optimisers that run live in labs. Each does the same arithmetic as its script |
| `src/lib/boxes.ts`, `trays.ts`, `friends.ts`, `dice.ts` | Boxes and overlaps, stored trays, small graphs, a bell curve from uniform numbers |
| `src/components/DrawPad.tsx`, `trayDraw.tsx` | A field to write in, and a picture with boxes on it |
| `src/lib/say.ts` | Numbers in sentences: `big(12345)`, `share(0.97, 1)` |
| `src/components/textDraw.tsx`, `pixDraw.tsx` | Drawings for text (a strip of tokens, tables of counts, `Facts`) and for pictures (photos, grids of numbers) |
| `src/lib/dots.ts`, `trackDots.ts`, `bandPlan.ts` | What the dots in each band turn into |
| `src/components/` | Shared parts |
| `src/components/labs/`, `figures/`, `capstone/` | Labs, drawings, capstone skins |
| `src/components/sail/`, `fire/`, `boss/` | The three built worlds |
| `src/content/`, `src/data/` | Problem sets, and data written by scripts |
| `src/app/globals.css`, `palette.css` | Styles, and generated colours |
| `scripts/`, `results/` | Measurements, checks, and their output |

### Adding a page
1. Write `page.tsx` with the shared parts.
2. Add its `href` to the track's outline. That makes it live in the sidebar and search.
3. Point the previous page's next link at it.

### Adding a track
1. An outline in `src/lib/<name>Track.ts`, with unbuilt pages listed but not linked.
2. A `layout.tsx` using `LessonShell` and `TrackSidebar`.
3. Its colour in `families.ts`, its own shape in `trackDots.ts`, and a shape for each page in `bandPlan.ts`. Miss these and it has no colour, or an empty band.
4. Entries in `siteMap.ts`, `catalog.ts`, `searchIndex.ts` and the list in `scripts/design_audit.mjs`. Miss `catalog.ts` and its pages aren't counted, which happened to SVM.
5. A `setup` for its code, a script for its numbers, and a guard for its outputs.

A capstone also needs its skin in `globals.css` and its own folder of parts. A new family also needs a hue in `palette.mjs` and a drawing in `FamilyGlyph.tsx`.

### Running it
- `npm run dev`, then open **`http://localhost:3000/Manifold`**. Without `/Manifold` you get a 404.
- **Never run `npm run build` while the dev server is running.** They share a folder and break each other.
- **Only one dev server at a time.**
- **Pushing to `master` publishes the live site.** Treat it that way.
- Files in `public/` need `asset()`. Links between pages don't.

---

## 16. Traps already paid for

**Pages**
- A line ending in `</em>` followed by a word loses its space. Add `{" "}` and check the rendered page.
- **A page whose data file doesn't exist yet breaks for whoever opens it.** Run the script that writes the file before you link the page on the map.
- In a chart, draw `Axes` first. It has a background and hides whatever was drawn before it.
- `\u2014` typed in page text shows as those six characters. Type the real one.
- A colour variable that doesn't exist fails silently and can make text invisible. There's no `--bg`; it's `--paper`.
- Inline styles beat screen-size rules. Layouts that change on phones belong in `globals.css`.
- A list of bare fragments as hints causes warnings. Give each a key.
- Clear a canvas in its own units, `clearRect(0, 0, W, H)`, not `canvas.width`. Otherwise it leaves smears for anyone who has zoomed out.

**Labs**
- `Math.log`, `cos`, `sqrt` and `exp` differ slightly between server and browser. Round what you draw.
- See-through cells that overlap draw a bright grid. Make cells fit exactly.
- Scaling each frame to its own range makes bars meaningless. Use a fixed scale.
- When several answers tie, take the middle one, or a descent stops short.
- Animation timing must follow the clock, not the frame count.

**Python**
- `n_jobs=-1` on a forest changes the last digit between runs. Use 1 for published output.
- Linear SVMs need `random_state=0` for the same reason.
- A key in `math_check.py` that's already taken silently replaces the other page's check. It happened twice. Search for the name first.
- A page can't import a value from a `"use client"` file, only the component. It gets a stand-in instead of the number. Read the data file in the page.
- Logistic regression can stop early without a warning. Check the loss.
- Never print a set, because its order changes.
- When two worlds share code, a find-and-replace edits both. Check the frozen one afterwards.

**Tools**
- Save files through a temporary copy. A failed write once emptied a large script.
- `sed -i` changes line endings on Windows. Use Python or an editor.
- Wrong fonts or a crash while building usually mean a corrupt cache. Delete `.next` and rebuild.
- Long jobs: estimate first. ★ Past 15 to 20 minutes, write a complete Colab script. Never run two heavy jobs side by side.
- ★ Never use this PC's graphics card. Under load it crashes the whole computer (29 December 2026). Small tests run on the processor, one at a time, with three threads. In PyTorch, set the device to `cpu` yourself, because many scripts pick the card on their own.
- A wait must also end when the job it watches dies.
- To measure with a real language model: Qwen 3.5 with 0.8 billion weights, through a private Ollama server that's told to see no graphics card. The command stands at the top of `scripts/llm_cases.py`. Check in its log that it says `library=cpu`.

---

## 17. How we work

- **Show, don't tell.** ★ Build the real thing or a clickable preview, then refine from the reaction.
- **Lead with a strong recommendation**, not a list of options.
- **Ask before** restyling the site, downloading data, committing or publishing.
- **Commit only when asked.**
- **Draft, then refine one page at a time.** ★ "Continue" means the next page.
- **Say what wasn't done or checked.**

**Review in three separate passes**
1. **Truth.** Re-run every number.
2. **Teaching.** Read it as someone who knows nothing. Does each idea land? Any three pages in a row with nothing to do?
3. **Design.** Look at it in both themes and on a phone.

**What to improve first**
1. Wrong things, before missing things.
2. Shared parts, before single pages.
3. Interactive beats a figure, and a figure beats prose.
4. Finish tracks before starting new ones.
5. What readers see, before what they don't.

**After a site-wide change**, build the site and open every page at both widths and in both themes. Check for errors, sideways scrolling and unreadable text. The dev server isn't reliable for this.

---

## 18. Definition of done

**Teaching**
- [ ] One idea, and I can say it in a sentence
- [ ] Opens with a situation
- [ ] Something to look at before the first equation
- [ ] A prediction before each measured result
- [ ] The lab can be broken, and its insight is hidden until it's touched
- [ ] Ends with when to use it and when it fails
- [ ] A chapter's last page has a quiz

**Truth**
- [ ] Every number measured, with a script behind it
- [ ] Claims checked over several runs
- [ ] Every step in a worked example can be followed with a calculator, and `steps_check.py` is clean
- [ ] Every practice solution explains its idea, shows every step and says why the wrong choices are wrong, and `solutions_check.cjs` is clean
- [ ] Code run in the browser and compared with the printed output
- [ ] Choices explained, with the alternatives

**Craft**
- [ ] Shared parts only, palette colours only
- [ ] Light and dark, desktop and phone
- [ ] No console errors, nothing cut off at any lab setting
- [ ] No script names, exam names or typed totals in the text
- [ ] Sidebar, previous, next and related links work
- [ ] `tsc` and `check-pages.js` pass, plus the track's own guard

---

## 19. Decisions that were replaced

Don't bring these back.

| Old | Now | Why |
|---|---|---|
| Violet brand, purple gradient buttons | Bottle green, yellow button | ★ "Too AI-generated" |
| Muted archive colours | Bright inks | ★ Too somber |
| Risograph palette on warm grey | Ten computed inks on green | ★ Wanted more vibrant. Colour covered only 0.3% of a lesson's first screen |
| One colour value for text and fills | Four versions of each hue | It couldn't be both readable and bright |
| Grey for theory and evaluation | Orchid and sky | They looked unfinished |
| Amber for maths | Lime | Nearly identical to RL's gold |
| "Motion is punctuation" | Fluid motion that never loops | ★ Asked for smooth animation |
| Content fades in on scroll | Always visible, only moves | Fast scrollers saw blank screens |
| Map drawn as a web of nodes | Plain sentences linking families | The drawing said nothing |
| Hand-picked tracks on the landing page | Every track, counted automatically | The list went out of date |
| Script names printed under results | Kept in the code, never shown | ★ Readers can't open them |
| A quiz on every page | Once a chapter, plus predictions | It became noise |
| "Tier 1 · intuition" chips | Friendly words | ★ House style |
| Dense textbook pages | Same depth, plain voice, runnable code | ★ House style |
| A set number of pages per track | No limits | ★ It hid missing topics |
| One reused box design across capstones | A world for each | ★ "Bland and boring" |
| A dark theme on deep green | Plain black | ★ "Not black, some green grey thing" |
| Dark tints for the bands and cards at night, pale tints for half the map | Full colour everywhere, in both themes | ★ "The others turn bland" |
| Reading times on every page | None | ★ "Remove all that" |
| The same dots on every page of a track | Dots that show each page's own subject | ★ "Too much repeating" |
| Lines, bars and boxes in the bands, moving pictures on the map | Dots, and the line drawings | ★ Rejected the same day |
| Hand-written next and previous labels | Names from the outline | Seven k-means pages led back to the start |
| Lunar lander | Sailing, wildfire, boss fight | ★ Unoriginal |

---

## 20. Where the site breaks its own rules

These are true today. New work must not add to them. Counts are from December 2026, and [docs/design-audit-pages.md](docs/design-audit-pages.md) lists every page.

| Rule | Gap |
|---|---|
| Code runs | 118 pages have code that can't be run. SVM has none |
| Readers are asked something | 227 pages ask nothing |
| Something to look at | 283 pages have nothing |
| Never three pages in a row with nothing to do | 5 stretches outside Revision. The longest is 4 pages of PCA |
| Lab text is readable | 47 labels are smaller than 9 pixels |
| Play before the equation | Many pages lead with maths |
| Links between tracks | 566 of 968 pages link to no other track |
| Short introductions | 645 of 968 pages open with more than 35 words |
| Few dashes | The early tracks have 30 to 90 for every 1,000 words, the newest almost none |
| Maths page standard | 22 of 60 math foundations pages are still the old kind |
| Warm voice | SVM, routing, inference and environment pages are stiffer |

The last full check was on 25 December 2026: [docs/audit-2026-12-25.md](docs/audit-2026-12-25.md).

**Still to decide**
1. **`Term` pop-ups.** Only 12 pages use them. Use them everywhere, or drop them.
2. **The boss trainer.** `the-training-loop` tells readers to run it, but the page gives them no way to get the file.

---

## The other documents

| File | Use it for |
|---|---|
| [docs/deep-learning-plan.md](docs/deep-learning-plan.md) | The complete deep learning families and the optimisers: twelve tracks, page by page, with what was tested first and the build order |
| [docs/capstone-ideas.md](docs/capstone-ideas.md) | Nine capstones that could come next, with their data and their traps |
| [docs/exam-plan.md](docs/exam-plan.md) | The exam: the syllabus, what to build, the study calendar |
| [docs/exam-audit.md](docs/exam-audit.md) | Every syllabus phrase and skill, and every past question, against the site. Generated from `scripts/exam_syllabus.py` and `scripts/exam_audit.py` |
| [docs/PROJECT.md](docs/PROJECT.md) | History, the build log, and the reasoning behind older decisions |
| [docs/design-audit.md](docs/design-audit.md) | How the pages changed over time, and what each track needs |
| [docs/depth-audit.md](docs/depth-audit.md) | What each chapter is missing |
| [docs/curriculum-map.md](docs/curriculum-map.md) | The full list of topics |
| [docs/math-pedagogy-plan.md](docs/math-pedagogy-plan.md) | The maths rebuild |
| `docs/*-plan.md` | One plan per capstone or track |
