# Design audit: how the pages changed, and what to do about it

Written 2026-12-22. Covers all 846 lesson pages in 37 track folders and 310 lab, figure and shared components.

- **Every page, one row each:** [design-audit-pages.md](design-audit-pages.md)
- **The redesign you can click through:** [redesign/preview.html](redesign/preview.html) (part 6 explains it)
- **Re-run the counts:** `node scripts/design_audit.mjs`

The older [depth-audit.md](depth-audit.md) asks whether each topic is taught deeply enough. This note asks a different question: is the same *craft* on every page?

---

## 1. The short version

**The site is five sites.** Each stretch of building got better at something and quietly stopped doing something else. No page has all of it.

| | Early (LR, k-Means) | Latest (routing, inference) |
|---|---|---|
| Talks to you | "you" 16 times per 1,000 words | 4 |
| Lets you play | Play first, short text | Every page has a lab, after a lot of reading |
| Lets you run code | 7 or 8 pages in 10 | Inference all, SVM none, routing 1 page |
| Makes you answer | 1 page in 4 | Nearly every page |
| Shows measured results | None | Every page |
| Proves things | Never | Every inference page |
| Length | 427 words, 6 minutes | 2,591 words, 40 to 50 minutes |

**The five biggest losses**
1. Code you can run. 430 pages have code, and on **133** of them it can't be run.
2. The from-scratch / library pair of tabs, the best teaching device on the early pages. It vanished after kNN and came back only in naive Bayes (runnable, though without the tabs) and inference.
3. The warm voice.
4. Interview callouts: 9 left on the whole site.
5. Links between tracks. Only 257 of 846 pages link to another track.

**The five best late additions the early pages lack**
1. A prediction before the result.
2. Real measured output on the page.
3. Collapsible full derivations.
4. Decisions the reader makes (routing) and graded problem sets (inference).
5. A figure or lab on every page.

**On colour:** the palette is less dull than it feels. The site barely uses it. On a lesson's first screen, **0.3% of pixels have any real colour**. With a lab in view it is 1 to 3%. A brighter palette alone would change little. Colour has to own some space.

---

## 2. The five eras

Medians per page, and the share of pages that have each thing.

| | 1. Regression, k-Means, kNN | 2. Trees, asteroid, maths, PCA | 3. Theory, workflow, neural nets, naive Bayes | 4. Reinforcement learning | 5. Env building, SVM, routing, inference |
|---|--:|--:|--:|--:|--:|
| Pages | 252 | 144 | 217 | 119 | 114 |
| Words | 388 | 378 | 672 | 650 | 1,486 |
| Nothing to look at | 29% | **56%** | 39% | 27% | 13% |
| Has a lab | 42% | 26% | 23% | 18% | **84%** |
| Has code | 63% | 28% | 28% | **88%** | 56% |
| Code runs in the browser | 44% | **1%** | 11% | **82%** | 55% |
| Scratch / library tabs | **46%** | 1% | 0% | 0% | 17% |
| Measured output shown | 11% | 26% | 15% | 88% | **97%** |
| Predict first | 22% | 19% | 30% | 78% | **85%** |
| Quiz | 48% | 24% | **71%** | 19% | 19% |
| Full derivation | 0% | 1% | **46%** | 33% | 42% |
| "you" per 1,000 words | 11.1 | 10.2 | **11.8** | 10.6 | 5.4 |
| Numbers per 1,000 words | 9.7 | 10.2 | 18.5 | 11.8 | **43.7** |
| Dashes per 1,000 words | 23 | **26** | 17 | 21 | 8 |
| Words in the intro | 34 | 43 | 45 | 56 | 63 |

What each era feels like to read:

1. **Hands-on story.** "You do this in your head all the time." A question, a lab, a short reason, code you can run.
2. **Short essay.** Same voice, but the labs thin out and the Run button disappears.
3. **Long essay.** Strong arguments and proofs, a quiz on every neural page, very little to touch.
4. **Run this code.** Predict, run, read the output. Few labs, so the code carries everything.
5. **Investigation report.** Measured evidence on every page. Rigorous, dense and much less friendly.

---

## 3. What fades, and what arrives

### What fades

| What | Where it was strong | Where it goes missing | Verdict |
|---|---|---|---|
| **Run button** | LR 74%, k-Means 69%, regularized 88% | Zero in evaluation, KRR, SVR, trees, forests, boosting, asteroid, PCA, learning theory, data workflow, perceptron, backprop, activations and SVM | **Bring back.** Biggest single loss |
| **Scratch / library tabs** | Regularized 92%, k-Means 87%, kNN 64%, LR 53% | Near zero from logistic on. Back at 100% in inference | **Bring back** wherever a library version exists |
| **Any code at all** | Most early tracks | None on SVM's 20 pages, evaluation or learning theory | **Fix SVM first** |
| **Speaking to the reader** | Start here 36, evaluation 26, data workflow 24 | Routing 3.7, inference 4.5, initialisation 4.7, env building 6 | **Bring back** |
| **Contractions** | 8 to 18 per 1,000 words | Drops to 0 at data workflow and stays there, apart from a little in RL | **Bring back.** The change is abrupt, which suggests a habit and not a decision |
| **Interview callouts** | LR, logistic, naive Bayes | 9 pages in total | **Bring back**, one per chapter |
| **Model anatomy card** (form, loss, optimiser) | Most supervised track openers | Naive Bayes, all neural and all RL tracks | **Bring back** in an RL version too |
| **Term popovers** | Logistic, 8 pages | 12 pages on the whole site | **Decide:** use everywhere or remove |
| **"Builds on" links** | LR 38% of pages | None in about 25 tracks, then 100% in inference | **Bring back** |
| **Case-study chapters** | LR, k-Means, logistic, kNN, KRR, SVR, trees, PCA | Neural nets, RL, SVM, inference | **Bring back**, one per track |
| **Labs you drag** | LR's line, PCA's axes, the maths vectors | 21 of 252 interactive components. Later labs are sliders and buttons | **Bring back** where a direct drag is natural |
| **Headings that argue** | "Reason 1: it makes the sign disappear" | Later headings name topics | **Bring back** |
| **"Next up" on the next link** | 75 to 100% in most tracks | Most RL tracks, SVM, inference | Standardise |
| **Tier badges in the sidebar** | Most tracks | Routing, inference and six other outlines have no tiers | Standardise |

### What arrives late

| What | First strong in | What the earlier pages have | Verdict |
|---|---|---|---|
| **Predict before the reveal** | Logistic, then RL and after | k-Means 7%, regularized 0%, KRR 0%, SVR 6%, kNN 6% | **Copy back**, cheap |
| **Measured output** | RL, env, SVM, routing | LR, k-Means, regularized, evaluation: none | **Copy back** |
| **Full derivations** | Learning theory, architecture | None in the regression, tree, k-Means, PCA, kNN or logistic tracks | **Copy back**, about 4 a track |
| **Framed labs** (try this, then the insight) | Logistic on | 309 pages have a lab and 73 don't use the frame, nearly all in the oldest tracks | **Copy back**, mechanical |
| **Worked examples and graded problems** | Inference | `math-foundations/derivatives` only. The other 33 maths pages are still the old kind | Already planned, keep going |
| **Reader decisions** | Routing (30 of them) | Env building 12, data workflow 9, almost none elsewhere | **Copy back** into the older capstones |
| **A visual on every page** | SVM, routing, inference | 286 pages have none | Known debt |
| **"Where this goes next"** | Inference | Nowhere else | **Copy back** |
| **Honest negative results** | Neural regularisation, SVM, env building | Rare | Keep doing |
| **Labs that work with a keyboard or screen reader** | Routing 8 labels per lab, inference 13 | LR 0.3 per lab, about nil in most tracks. Only 6 of 252 handle keys | **Copy back** |
| **A distinct skin per capstone** | Asteroid on | The housing capstone looks like any other track | Nice to have |

---

## 4. Each part of a page, compared

### Text
- **Length grew six-fold**, from 427 words in LR to 2,591 in inference. The site's promise is "one topic, four optional depths". A 45-minute page breaks it unless the deeper parts fold away.
- **Intros grew from about 28 words to 56 or more**, with some over 100. The PCA, MDP and decision-tree openers are full paragraphs.
- **Numbers rose from about 10 to 74 per 1,000 words.** Env building and SVM often put four or five in one sentence. Those belong in a table or a chart.
- **Dashes nearly vanished** in routing and inference (0.5 per 1,000 words, against 16 to 31 before). Those two read cleaner for it. Keep that.
- **The best page voice** is evaluation: short, direct, 25 uses of "you", a prediction and a quiz on almost every page. Use it as the voice model.
- **The best page structure** is inference. Use it as the depth model, with evaluation's voice.

### Labs

| | Early | Later |
|---|---|---|
| Role | *Is* the argument | Evidence for the argument |
| Control | Drag, slider | Slider, buttons, presets |
| Typical size | 129 lines (LR) | 206 (SVM), 310 (inference) |
| Data | Made for the lesson | Real or measured |
| Frame | Often none | Always |

Across all 252 interactive components:
- **Values jump.** Only 30 use a CSS transition and 7 use frame animation. Drag a slider and the chart teleports. This is most of why the site feels static.
- Only 46 have a reset. Only 13 have play.
- **No shared shell.** Corner radius is 16 on most, but 14, 10 and others appear too. Buttons use at least four radii. There are nearly 30 font sizes, from 6 to 26, and 22 uses are 8 pixels or smaller, which nobody can read.
- Six labs paint a panel with `--bg-offset`, a colour that **was never defined**, so the panel is invisible: DepthVsWidth, GenerativeDiscriminative, InitScale, NaiveBayesConfidence, Regulariser and Smoothing. `DuelArenaLabV2` has the same problem with `--fg`.

### Code
Four styles, one after another: runnable two-tab → static snippets → runnable numpy with output → output with no code at all.
- SVM shows results on every page and the code on none.
- 128 pages run but show no expected output, so a reader who doesn't press Run learns nothing from the block.
- Static code clusters in the asteroid capstone (15 pages), perceptron (12), backprop (11), housing (11) and forests (10).

### Exercises
Each era replaced the last kind instead of adding to it: end-of-chapter quiz → quiz on every page → predict first → make a decision → worked examples and problem sets.

**245 pages ask the reader nothing.** The worst: k-Means 36 of 45, LR 32 of 47, maths 25 of 34, asteroid 22 of 24, regularized 22 of 25, PCA 14 of 22. The best: evaluation, SVM, inference, initialisation and neural regularisation, with none missed.

### Visuals
286 pages have nothing to look at. New since the September audit: **all 15 pages of world 3 in env building** (moveset through three-worlds) have no figure on the track's most visual subject. Trees, forests, boosting and naive Bayes remain the thinnest.

### Navigation and links
- 589 pages say "Next up", 217 show just a title and arrow, 24 show a bare title.
- There are **116 different labels** for the second chip at the top of a page ("Core idea", "Practitioner", "Tier 1→2", "Act 2", "Theory"...), and 61 pages have none. Readers can't learn a system with 116 words in it.
- **Nothing links to statistical inference**, even LR's own pages on confidence intervals and p-values. SVM is linked only from routing. Start here is linked from no lesson.
- Several topics are taught again without a pointer to the other version: curse of dimensionality, calibration, cross-validation, early stopping, gradient boosting, universal approximation, the kernel trick, RMSE vs MAE.

### Building blocks
- 468 pages define their own copy of the same `link` style, 161 their own list style, about 90 their own table cells.
- The pages and components hold 7,347 inline styles. **An inline style can't have a hover, focus or press state**, which is the main technical obstacle to smooth motion.

### Rules the site breaks
| Rule | What happens |
|---|---|
| Never show script names to readers (2026-09-06) | `CodeOutput` printed "reproduced by scripts/..." on 103 pages. **Fixed 2026-12-23** |
| Let them play before the maths | In over half the tracks, the most common first block after the opening text is an equation |
| Every page: intuition first, theory optional | Inference and architecture put theory in the main path |
| Colour contrast | Small grey text is 2.4:1 in light mode, where 4.5 is the usual minimum. Pink, green, orange, gold and amber labels also fall short |

---

## 5. Where to go from here

### One page standard: the best of all five eras

1. **Hook**, under 35 words, spoken to the reader. *(era 1)*
2. **Predict.** One question. *(era 4)*
3. **Lab or figure**, in the shared frame, before the first equation. *(era 1, with era 5's accessibility)*
4. **Explain it**, 300 to 700 words, headings that argue. *(era 1 and the evaluation track)*
5. **Code that runs, with its output already showing.** Scratch and library tabs when both exist. *(eras 1 and 4)*
6. **Go deeper**, folded: the proof, extra evidence, long tables. *(era 3)*
7. **Check yourself:** a quiz, a decision, or worked problems, whichever fits the topic. *(eras 3 and 5)*
8. **Builds on / Where this goes next**, then "Next up". *(era 5)*

Keep dashes rare, keep contractions, and put more than two numbers per sentence in a table.

### Track by track

| Track | Keep | Add |
|---|---|---|
| Linear regression | Voice, labs, runnable tabs | Questions on 32 pages, framed labs, measured output, a few derivations |
| k-Means | Tabs, figures | Predictions, questions on 36 pages, framed labs, 1 or 2 drag labs |
| Regularized | Tabs, Run | Predictions, questions on 22 pages, framed labs, 9 visuals |
| Housing capstone | Measured output | Runnable code, reader decisions, a skin of its own |
| Start here | The voice, best on the site | 4 visuals, links back to it from other tracks |
| Logistic | Predict, quiz, term popovers | Run on the rest of its code, scratch tabs |
| Polynomial | Predict and quiz | 6 visuals, runnable code |
| Evaluation | Everything. The voice model | Code: it has none |
| kNN | Tabs, quiz | Predictions, 16 visuals, framed labs |
| Kernel ridge, SVR | Quiz | Predictions, Run, 21 visuals, a link to SVM |
| Decision trees | Its split-the-space lab | Run, predictions, 11 visuals |
| Random forests | Labs | Run, 15 visuals |
| Boosting | Measured output | Run, 15 visuals, warmer voice |
| Asteroid capstone | Sky skin, playbook | Runnable code, decisions, questions on 22 pages, 15 visuals |
| Math foundations | Drag labs | Worked examples and problems on the other 33 pages, 20 visuals |
| PCA | Drag labs | Run, questions on 14 pages |
| Learning theory | Proofs, voice | One small runnable experiment a chapter |
| Model selection | Voice | Code and output: it has almost none |
| Data workflow | Voice, decisions | Run, measured output, 18 visuals |
| Perceptron, backprop, activations | Quiz, output | Run, model anatomy, 35 visuals, 1 or 2 drag labs |
| Architecture, initialisation, neural regularisation | Proofs, figures, honest nulls | Labs (4 to 10% have one), fold the theory, warmer voice |
| Naive Bayes | Runnable code, interview callouts | Output next to the code, 16 visuals |
| MDP, planning, learning | Run and output, predict | 30 visuals, quizzes, "Next up", links out |
| Warehouse capstone | Figures, shop-floor skin | One flagship lab: it has none |
| Lies of P capstone | The risk-first plan | Not built yet |
| Function approximation | Run and output, predict | Labs (only 1 page has one), a closing check |
| Env building | Labs, decision records | 15 visuals in world 3, shorter pages, warmer voice |
| SVM | A lab, prediction and quiz on every page | **Code on all 20 pages** |
| Routing capstone | Decisions, skin, evidence | Runnable code, tier labels, warmer voice |
| Statistical inference | Everything structural. The depth model | Shorter or folded sections, warmer voice, links in from LR and evaluation |

### Order of work

1. **Shared parts first** (one edit, hundreds of pages): lab shell, lesson header, links, lists, tables, next links, chip labels cut to four. Fix the undefined colours and the grey text here too.
2. **Redesign on top of those parts** (part 6). Doing it before step 1 would mean editing pages twice.
3. **Run button** on the 133 static pages, and code for SVM.
4. **Predictions and questions** on the 245 silent pages, starting with LR and k-Means, since those are the pages readers meet first.
5. **Cross-links**, starting with every page that should point at inference and SVM.
6. **Visuals** for world 3, trees and naive Bayes.
7. **Voice pass** on SVM, env building, routing and inference.

---

## 6. The redesign

> **Built 2026-12-22.** The rules now live in [PROJECT.md](PROJECT.md) §10.1 and §12.2, and the colours in `scripts/palette.mjs`. This part is kept as the reasoning behind them. Some final values differ slightly from the table below.

The preview that was approved is [redesign/preview.html](redesign/preview.html): one real lesson page with a **Today / Proposed** switch, a **Light / Dark** switch and all ten track colours.

### Why today's look feels muted
1. Colour covers 0.3% of the first screen.
2. One colour does two jobs. It has to be readable as small text *and* bright as a fill, so it ends up as neither.
3. Greys and browns fill the rest. The dark theme's ground is brown-olive.
4. Evaluation, data workflow, model selection and learning theory have no colour at all: their colour is grey.
5. **Two real faults.** The blue and pink in every two-class lab are too close for red-weak colour blindness (separation 5.7, target 8). Foundations amber and RL gold are nearly the same colour for everyone (4.5, minimum 15).

### The idea
**Bottle-green ink with fruit colours.** A very deep green replaces grey and brown: it is the text in light mode and the ground in dark mode. Ten saturated colours sit on it.

- **Each track owns a band.** Every lesson opens on a full-width field of its colour with a much larger title.
- **The band draws the topic.** Scattered points settle onto a line for regression, an S-curve for logistic, three clusters for k-Means, a tree for trees. That is what the name Manifold means, and it runs once.
- **Then colour appears where you act:** predictions, the lab prompt, the current page, the next button. Reading text stays calm.
- **Three versions of each colour:** vivid for fills, readable for text, soft for backgrounds.

| Track family | Vivid | Change from today |
|---|---|---|
| Regression | `#1464fe` | brighter blue |
| Classification | `#ff4298` | brighter pink |
| Clustering | `#07d0d6` | teal to aqua |
| Trees | `#05cd5a` | brighter green |
| Neural nets | `#fe702b` | brighter orange |
| Dimension reduction | `#8e48f3` | brighter violet |
| Reinforcement learning | `#fecf00` | gold to sun yellow |
| Foundations | `#b8e101` | amber to lime, so it no longer clashes with RL |
| Evaluation and workflow | `#24c0fe` | **grey to sky** |
| Learning theory, model selection | `#c719c8` | **grey to orchid** |

The ten track colours were computed so their text versions reach at least 4.5:1 on every surface. The new blue and pink separate at 16.5 for colour-blind readers.

### Motion

| Moment | Today | Proposed |
|---|---|---|
| Change theme | Instant swap | Opens as a circle from the button |
| Change page | Hard cut | Title lifts out, the new one rises in |
| Sidebar | Highlight jumps | Highlight glides with a small spring |
| Lab values | Teleport | Lines and numbers move there with weight |
| Buttons | No response | Press down like a key |
| Run code | Output appears | Panel opens, lines arrive in order |
| Quiz | Colour change | Tick pops, a wrong answer shakes its head |
| Scrolling | Content hidden until it fades in | Content always visible. Fast scrollers see blank screens today |

One set of speeds for everything: 120, 240, 420 and 720 ms. Nothing loops. All of it switches off for readers who ask their system for less motion.

### House rules this changes
In `PROJECT.md` §10.1 and §12.2:

- **Changes:** the "risograph" ink values, warm-neutral greys, colour only as an accent, and motion as rare punctuation.
- **Stays:** no gradients, no purple as the brand, no neon on blue-black, no cream, no Tailwind default colours, the four typefaces, nothing loops, reduced motion respected.

### What it would take
I tested the new colours on real pages (decision trees, t-intervals) in the browser. The labs kept working and stayed readable. Colours alone barely changed the feel, though. The band, buttons and motion do that.

1. **Colours and shared parts.** Add the new colours, the band in the lesson header, buttons, sidebar and theme change. This reaches nearly every page at once, because they share those parts.
2. **One lab shell** with a shared "move smoothly to this value" helper. Move labs over track by track, oldest first.
3. **Landing page and map.**
4. **Clean-up.** At least 38 files name a colour in their text ("the amber intervals miss"), so any that change need a reword. Capstone skins need a check against the new greens.

### Worth deciding first
- **How loud the band is.** It covers about 40% of the first screen. A shorter version could sit on inner pages, with the full one on each track's opener. That is my recommendation, since a reader who opens ten pages in a row will want to reach the text quickly.
- **Green as the ground.** It is the most distinctive choice here and the one most down to taste.

---

## 7. How this was measured, and its limits

- The scanner reads each page's source and counts its parts. The medians and shares above come from that. The page register is generated from the same run.
- I also read the structure of every page, the full rendered text of 15 pages spread over the eras, and looked at pages in light and dark. **I did not read the prose of all 846 pages word for word.**
- "Lacks" means a thing is absent. It doesn't always mean it should be added.
- Colour coverage was measured on screenshots, counting pixels with visible colour. The 0.3% comes from the preview's copy of today's header, the 1 to 3% from three real pages.
- The statistical inference track was still being edited while this was written, so its counts may move.
