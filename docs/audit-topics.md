# Every topic on the site: repeats and order

Written 29 December 2026. You asked two things: is anything on the site taught twice, and does any page stand in the wrong place? I compared the text of all 1,288 pages with each other, read the closest pairs in full, and checked every sentence that says "earlier" or "later".

**Short answer:** the order inside the tracks is sound, with one page out of place. But 15 pages taught a lesson that another page already teaches, often with the same lab and the same numbers. And nothing on the site said in which order to read whole tracks.

---

## 1. Order

| What was wrong | What changed |
|---|---|
| Nothing said which track comes after which. *Pick your path* knew three of 52 | It now lists every track in seven routes, with what each one really needs. `src/lib/readingOrder.ts` holds it, `node scripts/tracks.mjs` checks it (rule T6) |
| All 12 deep learning tracks were dead ends: no way back from the first page, none onward from the last | Joined into one line: networks → optimisers → text → recurrent → transformers → convolution → practice → language models → autoencoders → GANs → diffusion → seeing more → graphs → the capstone. That's the order in which they refer to each other |
| k-means, PCA and SVR ended at the map | They lead on to the next track |
| *Standardise first* came after ten pages that compare coefficients | Moved to where the first coefficients are compared |
| The linear regression track uses p-values and standard errors 15 pages before it explains them | Three plain sentences at the start of that chapter |
| *Revision* stood between two subjects on the map | Last, where it belongs |
| *The neural networks family: what you now have* said the story ends there | It leads to the optimisers and the deep learning tracks |

## 2. Taught twice: one home, and something new in the other place

**The rule** (manifold.md, "One home per topic"): one page teaches it. The other gets a subject of its own that nobody teaches yet, or a short reminder and a link.

| Lesson | Its home | The other page was | Now it teaches |
|---|---|---|---|
| Calibration | Evaluation | Logistic regression, same title, lab and numbers | **Why its percentages add up**, and what breaks them |
| ROC and AUC | Evaluation | Logistic regression, same lab | **The same model in another town**: what to do when the base rate changes |
| Thresholds from costs | Evaluation | Logistic regression, same lab and formula | **Fifty calls a day**: a budget instead of a price |
| RMSE and MAE | Linear regression | Evaluation, same lab | **The guess each error wants**: mean, median and the 90% line |
| R² | Linear regression | Evaluation, same lab | **Same mistakes, another R²** |
| Cross-validation | Model selection | Evaluation, same lab | **How lucky was that split?**, with a lab that draws the luck |
| Universal approximation | Perceptron → MLP | Architecture design, same proof, same four points | **Counting the pieces**: what width adds and depth multiplies |
| The output layer | Perceptron → MLP | Activation functions, same table | **Outputs that keep a promise**: positive, in order, or with an honest "I'm not sure" |
| Why a bend is needed | Perceptron → MLP | Activation functions, same lab | **How much bend is enough?** |
| Ways to measure distance | k-Nearest Neighbours | k-Means, same list | **Every distance has its own centre** |
| The curse of dimensionality | k-Nearest Neighbours | k-Means, same argument | **When useless columns drown the groups**, measured |
| Kernels | Kernel ridge | SVR, same three | **Past the edge of the data** |
| Kernel ridge against SVR | Kernel ridge | SVR, same table and numbers | **SVR by hand** |
| Scaling a kernel method | Kernel ridge | SVR, same two methods | **What a big table costs**, on the clock |
| The worked example | Kernel ridge | SVR, same data | **How big a miss is free?**, on real data |

## 3. Found along the way

- **A false claim, fixed on three pages.** Architecture design said that a single layer needs 2ⁿ units to tell odd from even among n switches. n units are enough. What depth really gains is shown with the folding zigzag now: 14 units in seven layers draw what takes 127 in one.
- **106 pages that treat the same subject from two sides** now point to each other ("On the same subject").
- **Seventeen convolution labs wore the blue of another track**, and three labs used colour names that don't exist, so some marks were black. `node scripts/tracks.mjs` checks both now (rule T8).
- **Six pages named a colour the reader doesn't see** ("the purple line" was orange). Corrected.
- **Predictions that didn't fit the result** were rewritten together with their answers: the map of codes (82% clear, not two thirds), the forgers on the ring (6.9 of 8 clusters, not half).
- **The page about sparse units promised strokes, and the lab showed blotches.** Strokes appear once a unit may only add ink. That's measured and shown now.

What the new tracks still lacked is part 9 of `docs/deep-learning-plan.md`: 24 topics, all built.
