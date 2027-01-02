# Deep learning: the complete plan

Written 2026-12-29. You asked for RNNs, LSTMs, bag of words and transformers, then for **complete deep learning families**, then for **optimisers and how to design your own**. This is the whole list: what's missing, which pages to build, in what order, and what each family has to prove.

**Status:** building since 29 December 2026, batch after batch. Part 6 shows what's finished.

**Contents:** [1. Where the site stands](#1-where-the-site-stands) · [2. The shape](#2-the-shape) · [3. What I tested first](#3-what-i-tested-first) · [4. The tracks, page by page](#4-the-tracks-page-by-page) · [5. How the pages will work](#5-how-the-pages-will-work) · [6. Build order](#6-build-order) · [7. What I need from you](#7-what-i-need-from-you) · [8. Left out, and why](#8-left-out-and-why)

---

## 1. Where the site stands

The neural networks family is finished as far as it goes: six tracks on one kind of network, the plain one where every unit connects to every unit of the next layer. Everything built on top of that is missing.

| Topic | Today |
|---|---|
| Bag of words, TF-IDF | One naive Bayes page and three pages of the message-routing capstone. Used there, never taught from zero |
| Word vectors | Used in the capstone and one k-means case. Never explained |
| RNN, LSTM, GRU | Mentioned in passing, never taught |
| Attention, transformers | Nothing |
| Language models | Nothing |
| Convolution | Mentioned in passing, never taught |
| Autoencoders, GANs, diffusion | Nothing |
| Networks on graphs | Nothing |
| PyTorch | Three pages show some. None of it can be run |

**Already taught, so the new tracks link to it instead of repeating it:** backpropagation, vanishing and exploding gradients, clipping, learning-rate schedules, momentum, layer and batch normalisation, skip connections, dropout, softmax and cross-entropy, entropy and KL divergence, SVD and PCA.

### And your exam

None of this is on the syllabus. Its neural network part stops at the multi-layer perceptron and feed-forward networks, and the site already covers both. So:

- Nothing from this plan goes into the study route.
- **Don't read these pages before 14 February.** Building them costs my time. Reading and reviewing them would cost yours, and you have 47 days.

---

## 2. The shape

Twelve tracks and about 290 pages, 27 of them by hand with full problem sets. Three new families on the map, two more tracks in the family you have, and the empty *Optimisation* tile on the map finally gets its track.

| Family | Track | The one idea it's built around | Pages |
|---|---|---|---|
| **Language & sequences** (new) | 1. Text as numbers | Every way of turning text into numbers throws something away. Know what | 25 |
| | 2. Recurrent networks | Read one word at a time and keep notes | 29 |
| | 3. Attention & transformers | Stop summarising. Look back | 31 |
| | 4. Large language models | Learn to guess the next word, then learn to steer it | 30 |
| **Images** (new) | 5. Convolutional networks | Look through a small window and use the same eyes everywhere | 27 |
| | 6. Seeing more than a label | Where is it, which pixels, and what if nobody labelled anything? | 21 |
| **Generative models** (new) | 7. Autoencoders & VAEs | Squeeze it, rebuild it, then make a new one | 16 |
| | 8. GANs | A forger and a detective make each other better | 14 |
| | 9. Diffusion & flows | Ruin it slowly, then learn to undo one step | 21 |
| **Neural networks** (has 6) | 10. Networks on graphs | You're described by your neighbours | 17 |
| | 11. Deep learning in practice | From an idea to a trained model, in PyTorch | 18 |
| **Optimisation** (on the map, empty) | 12. Optimisers | Every optimiser is a repair for something that goes wrong in plain descent. Know the fault, and you know the optimiser | 42 |

```
Neural networks (built)
 ├─ 1 Text as numbers ─ 2 Recurrent ─ 3 Transformers ─ 4 Language models
 │                                        ├─ 10 Graphs
 ├─ 5 Convolutional ──────────────────────┴─ 6 Seeing more
 └─ 7 Autoencoders ─ 8 GANs ─ 9 Diffusion (needs 3 and 5)
11 In practice: read it any time after 5
12 Optimisers: needs only the built tracks, and helps with all the others
```

**Colour.** The thirteen family inks already fill the ring, so a fourteenth would look like one of its neighbours. I'd let the new families borrow an ink from a subject far away on the map, the way Databases borrows from Evaluation: Language in blue, Images in aqua, Generative models in violet. Each track still gets its own dot shapes. You'll see it on the first finished page and can change it there.

---

## 3. What I tested first

The rulebook says to check that an effect is real before writing about it. So I trained small versions of nearly every headline demo on your PC. **Five popular claims didn't survive in their usual form.** These are quick tests, most with only one to three starts. Before any number goes on a page it gets measured again, over more starts.

### What held up

| Demo | Result |
|---|---|
| **The one-vector squeeze.** Repeat a list of symbols after packing it into one vector | Length 4: all right. Length 16: 58% and 54%. With attention: 97% |
| **Attention finds the subject.** "The dog near the cats behind the kings *runs*" | 100% right up to 8 phrases in between, in all 6 runs |
| **Dividing by √d.** The biggest of 16 attention weights | Without it: 0.42 at d = 4, then 0.96 at d = 1024. With it: about 0.24 throughout |
| **Attention can't see order.** Shuffle the words | Same answers, shuffled. The difference is 0.00000008 |
| **Word vectors from counting.** 18,846 forum posts, 5 seconds | monday → friday, sunday, tuesday. car → cars, tires, engine |
| **A digit anywhere on a bigger canvas**, trained on digits anywhere | Plain network: 54% in both starts. Convolutional network with fewer weights: 96% and 94% |
| **Autoencoder against PCA**, same number of codes | With 8 numbers: PCA's error 0.0245, the autoencoder's 0.013 |
| **Mode collapse.** Eight clusters to imitate | My quick GAN reached 1 or 2 of 8. A small diffusion model reached all 8, in all three starts |
| **Friends tell you who you are.** A karate club that split in two, 2 members labelled | Without the friendships: 54%. With them: 97% |

### What didn't

| The usual line | What I saw | What the page will say |
|---|---|---|
| "An RNN forgets after a few words" | Trained with the loss on the verb, a plain RNN was right across 12 phrases, 36 words. Trained on every next word for the same short time as attention, RNN, GRU and LSTM all sat at a coin flip after **one** phrase | *Keeping* a fact is easy. *Finding out which fact to keep* is hard, because the gradient that would teach it fades on the way back |
| "LSTMs fix that" | Recalling a symbol after 30 steps of noise: GRU 100% in both starts, LSTM 15% in the one I had time for, where a guess gets 12%. At 60 steps the GRU failed too | Gates help, but nothing is fixed. Sweep the length, the starts and the training time before naming a winner |
| "The LSTM's gates keep the gradient alive" | At the start of training it fades like a GRU's: 40 steps back, 3 billionths of it is left. Starting the forget gate at 1 leaves 2 ten-thousandths, about **70,000 times** more | One starting number matters more than the diagram. It gets its own page |
| "A convolutional network doesn't care where things are" | Trained on centred digits and tested anywhere: 32% and 35% | It moves *with* the picture. Ignoring the move has to be trained in |
| "king − man + woman = queen" | husband, carpenter, wife, daughter. Later I saw why: *queen* is so rare in these posts that it isn't in the vocabulary at all. But go → went, come → **came** did work | Show both, on our own vectors, and ask first whether the answer could be there |

One more, for the honest page every language track needs. On real posts, **plain counting beat both small networks**. Looking at the last 5 characters costs 2.35 bits per character, an LSTM after 35 seconds of training 2.42, a transformer 3.10. Transformers win with a lot of data and time, not by magic.

### Can it run in the reader's browser? Yes

PyTorch isn't available in the browser's Python. So I wrote a 45-line training engine in NumPy and ran it in the site's own setup:

| Trained in the browser | Time | Result |
|---|---|---|
| Recurrent network, 600 steps | 2.4 s | 100% on the short task |
| Attention, 600 steps | 2.6 s | 100% |
| Convolutional network, 250 steps | 6.4 s | 86% on digits it hadn't seen, placed anywhere |

So these tracks keep real Run buttons, on every machine and without a graphics card.

---

## 4. The tracks, page by page

✎ = a "by hand" page: worked examples and at least 14 problems, with the full teaching solutions you asked for.
☁ = the model on this page is trained in Google Colab. The page shows its result.

The lists are what each subject needs, not a quota. Pages can still split or join while I build.

### Track 1. Text as numbers

**Running example:** a dozen short café reviews you can count by hand, then the forum posts from the routing capstone.

| Chapter | Pages |
|---|---|
| Cutting text up | A computer can't read · Tokens · When are two words the same? · Pieces of words (byte-pair encoding) · ✎ Merging pieces by hand |
| Counting | Bag of words · A wide, empty table · Pairs and triples of words · Rare words say more (TF-IDF) · The angle between two texts · ✎ Counting by hand |
| What counting can't see | Word order is gone · Two words, one meaning |
| Words as points | You know a word by its neighbours · How surprising is this pair? (PMI) · Squeezing the table · Predicting the neighbours (word2vec) · Learning from wrong pairs (negative sampling) · Sums with words, honestly · ✎ Word vectors by hand |
| Using them | The embedding layer · From words to sentences · Borrowing vectors · What vectors pick up from us · Choosing a representation |

**Labs:** a tokeniser that merges as you type · drag two texts and watch their angle · a map of words where you pick the neighbours.
**Boundary:** the capstone keeps the job. This track owns the ideas, and the capstone links here.

### Track 2. Recurrent networks

**Running example:** sentences that keep a verb away from its subject. "The dog near the cats behind the kings runs." You choose the distance, and there's always one right answer, so every model on tracks 2 and 3 faces the same question: **how far back can it look?**

| Chapter | Pages |
|---|---|
| Guess what comes next | One thing after another · Guessing by counting · How surprised was the model? (perplexity) · Where counting runs out |
| A network with a memory | The recurrent cell · The same weights at every step · ✎ A recurrent network by hand · One answer, or one per word |
| Training it | Backpropagation through time · Cutting long sequences · Why the lesson fades · Keeping is easy, finding is hard |
| Gates | A memory you add to · The three gates of the LSTM · ✎ An LSTM by hand · The forget gate's starting value · The GRU · RNN, GRU or LSTM, measured |
| Building bigger | Reading both ways · Stacking layers, and dropout · Labelling every word · Numbers over time |
| From sequence to sequence | Encoder and decoder · Learning with the answer in hand (teacher forcing) · Greedy and beam search · Scoring a translation · Everything through one vector · When to still use one |
| Practice | ✎ Mixed set |

**Labs:** unroll the network step by step with its real numbers · open and close the gates yourself · a distance slider with all models answering at once.
**Closes with:** forecasting against the simplest rival, "same as yesterday".

### Track 3. Attention & transformers

**Running example:** the same sentences.

| Chapter | Pages |
|---|---|
| Looking back | Opening the squeeze · Looking something up, softly · Scores from dot products · Why divide by √d · ✎ Attention by hand |
| Self-attention | Every word looks at every word · Queries, keys and values · No peeking ahead · Several heads · ✎ Several heads by hand · What a heat map can't tell you |
| Order | Attention can't see order · Waves as positions · Learned, relative and rotary positions |
| The block | The other half: feed-forward · Skip connections and layer norm, in place · Norm before or after · ✎ Counting the weights |
| The whole machine | The encoder · The decoder · Looking across (cross-attention) · Building one, cell by cell · Training one |
| What it costs | The bill grows with the square · Cheaper attention · Not computing it twice (the KV cache) · Many experts, few at work · Recurrence returns (state-space models) |
| Judgement | Transformer or recurrent, measured · The transformer playbook · ✎ Mixed set |

**Labs:** drag a query and watch the weights · turn single heads off and see what breaks · a trained model whose heat map finds the subject.

### Track 4. Large language models

This subject ages fast. The pages teach mechanisms and measure them on small open models. No league tables of products, and no prices.

| Chapter | Pages |
|---|---|
| Learning to guess | One task: the next token · Where the text comes from · Fill the gap, or continue? (BERT and GPT) · ☁ Train a small one · Bigger, longer, more (scaling laws) |
| Getting text out | Temperature · Top-k and top-p · Why the likeliest text is dull · Forcing a format · ✎ Sampling by hand |
| Steering it | Fine-tuning · ☁ Changing few weights (LoRA) · Following instructions · Learning from preferences (RLHF) · Preferences without a referee model (DPO) · Showing examples in the prompt · Thinking before answering |
| Connecting it | Looking things up first (RAG) · Cutting documents, finding the right piece · Tools and agents · Long inputs |
| Making it cheap | Fewer bits (quantisation) · A small student (distillation) · Many readers at once |
| Judging it | Tests the model has already seen · Confident and wrong · Models marking models · Bias, privacy and hidden instructions · Prompt, look up or fine-tune? · ✎ Mixed set |

**Labs:** sliders for temperature and top-p on real next-word odds · round the weights to 8, 4 and 2 bits and watch the errors grow · retrieval where you choose how to cut the text.

### Track 5. Convolutional networks

**Running example:** the digits you know from k-NN and PCA, placed anywhere on a larger canvas, and two photographs.

| Chapter | Pages |
|---|---|
| Why pictures are different | A picture is a grid of numbers · What a plain network gets wrong · A small window that slides · ✎ Finding edges by hand |
| The layer | Edges of the picture, and bigger steps · Many filters at once · ✎ Sizes and weights by hand · Pooling · How much can one unit see? · One big matrix with shared weights · The backward pass |
| Testing the promises | Does it ignore where things are? · Bending the training pictures · What the filters learned · Where is it looking? |
| Famous designs | From LeNet to VGG · Windows of one pixel · Residual networks, in place · Light networks for phones · What modern ones kept |
| In practice | A training recipe · ☁ Borrowing a trained network · Very few pictures · Sliding over text and sound · Tiny changes, wrong answers · The playbook · ✎ Mixed set |

**Labs:** paint your own filter · push the digit around while both networks answer · draw a digit and see every layer light up.
**Closes with a capstone that's already on your list:** *It worked on my desk*, where the reader draws a 7 and the network says 1.

### Track 6. Seeing more than a label

| Chapter | Pages |
|---|---|
| Where is it? | A box around it · How well do two boxes agree? (IoU) · One box per thing (non-max suppression) · Scoring a detector · Look twice (R-CNN) · Look once (YOLO) · ✎ Boxes by hand |
| Which pixels? | A label for every pixel · Making pictures bigger again · U-Net · When almost everything is background |
| Pictures as sentences | Patches as words · Transformer or convolution? |
| Without labels | The same picture twice (contrastive learning) · ✎ The contrastive loss by hand · Why it doesn't collapse · Hide most of it (masked autoencoders) · Pictures and words together (CLIP) · Naming things it never trained on · Models that see and talk |
| Judgement | The vision playbook |

**Labs:** drag two boxes and watch their score · a threshold that swallows or doubles detections · drop pictures and captions onto one map.

### Track 7. Autoencoders & VAEs

| Chapter | Pages |
|---|---|
| Squeeze and rebuild | The idea · Without a bend, it's PCA · Beyond PCA, measured · Repairing noise · Few units at a time · Spotting the odd one out |
| Making new ones | Holes in the map · A story with a hidden cause · The bound you can climb (ELBO) · ✎ ELBO and KL by hand · Moving the randomness aside · A VAE, cell by cell · Why it's blurry · One dial, two failures · Codes from a fixed list (VQ) |
| Judgement | When to use which |

**Labs:** walk through the code map and see the digit change · pour noise in and take it out.

### Track 8. GANs

| Chapter | Pages |
|---|---|
| The game | A forger and a detective · The game as one formula · The best possible detective · What the forger is really minimising · ✎ The game by hand |
| Why it's hard | When the detective is too good · Stuck on one trick (mode collapse) · Moving earth instead (Wasserstein) · Keeping the detective gentle |
| Using them | ☁ GANs for pictures · Asking for something · From horse to zebra · Scoring made-up pictures · When they still win |

**Labs:** the ring of eight clusters, where you set the balance between forger and detective.

### Track 9. Diffusion & flows

| Chapter | Pages |
|---|---|
| Ruin and repair | Adding noise, step by step · Jumping to any step · How fast to ruin it · Learning to undo one step · The loss: guess the noise · ✎ One step by hand · Why that loss is right |
| Drawing samples | From noise to a picture · Fewer steps · Arrows towards the data (the score) |
| Pictures | A network that knows the time · ☁ Training on small pictures · Pushing towards a label (guidance) · Working in a small space (latent diffusion) · From words to pictures |
| Other roads | Straight paths (flow matching) · Stretching a bell curve (normalising flows) · Four generators, one test |
| Judgement | Fakes, ownership and marks · The generative playbook · ✎ Mixed set for tracks 7 to 9 |

**Labs:** scrub time backwards and forwards on a cloud of points · a guidance dial that shows variety disappear.

### Track 10. Networks on graphs

**Running example:** a karate club of 34 people that split in two. It's real, tiny, and small enough to do by hand.

| Chapter | Pages |
|---|---|
| Data with connections | When rows aren't separate · Why the order of the nodes breaks things · Asking your neighbours (message passing) · ✎ One round by hand |
| The layers | Averaging fairly (GCN) · Sampling neighbours · Weighing neighbours (attention) · Three questions: a node, a link, a whole graph |
| Limits | Everyone ends up the same · News from far away · Graphs it can't tell apart · Leaks through the links |
| In the wild | Molecules · Recommendations · Against simple rivals · When a graph is the wrong idea · ✎ Mixed set |

**Labs:** colour two people and watch the labels spread · add rounds until everyone looks alike.

### Track 11. Deep learning in practice

| Chapter | Pages |
|---|---|
| The tools | The small engine behind our Run buttons · Tensors · Gradients for free · Layers and models · Feeding the data |
| A run that works | The training loop, line by line · Learn one batch first · Choosing the optimiser (SGD to AdamW) · The same result twice · Saving and carrying on · What to do when it won't learn |
| Bigger | ☁ A graphics card in the cloud · Half the digits, twice the speed · When it doesn't fit |
| Out of the door | Using somebody else's model · Trimming a network · Outside Python · The checklist |

### Track 12. Optimisers

You asked for vanishing and exploding gradients, Adam and the "Ada" family, when to use which, and how to design an optimiser of your own. This track covers all of it, from one step downhill to a tested optimiser that you built.

**Running example:** one ball on five landscapes: a round bowl, a long narrow valley, a flat plateau, a saddle, and a bowl you can only see through noise. Every optimiser walks all five, so you see *what each one repairs* and what it breaks.

**One picture for the whole track.** Every optimiser is four choices, and each page changes only one of them:

> which gradient → what it remembers → how it scales each weight → how big the step is

| Chapter | Pages |
|---|---|
| The slope and the step | What an optimiser does · One step: which way and how far · Too short, too long, and the edge between · Long narrow valleys · ✎ Descent by hand |
| When the gradient is the trouble | Gradients that fade · Gradients that blow up · Clipping: by value or by length · Flat places and saddles · Is it the gradient or the optimiser? |
| Noise and memory | One example at a time (SGD) · A ball with weight (momentum) · Looking before you step (Nesterov) · ✎ Momentum by hand |
| A step for every weight | Often and rarely used weights (AdaGrad) · Forgetting the old (RMSProp and Adadelta) · Adam: memory and scale together · Why Adam corrects its first steps · ✎ AdaGrad, RMSProp and Adam by hand · Weight decay, done right (AdamW) · Where Adam goes wrong, and AMSGrad · AdaGrad, Adam, AdaBoost: same three letters |
| Other ideas | Only the direction counts (sign methods and Lion) · Very large batches (LARS and LAMB) · Whole matrices at once (Shampoo and Muon) · Using the curvature (Newton and L-BFGS) · One weight at a time (coordinate descent) |
| The step over time | Warm up, then cool down · The average of where you've been · Batch size and step size move together |
| Choosing | A fair race · Which one, when · Tuning with ten tries |
| Designing your own | Start from the fault, not from a formula · Four parts you can swap · Case 1: words that hardly ever appear · Case 2: labels that are sometimes wildly wrong · Case 3: weights that must stay positive and add up to one · Building it, in NumPy and in PyTorch · Proving that it works · When not to · ✎ Mixed set |

**Labs:** all optimisers racing over a landscape you pick · a mixer with the four parts, where you put together your own optimiser and send it down the hill · a dial for the slope of each layer that shows gradients fade or blow up · rare and frequent words, with the step size of every weight.

**AdaBoost isn't an optimiser**, although the name suggests it. AdaGrad and Adam adapt the *step of each weight* of one model. AdaBoost adapts the *importance of each training example* and builds many small models. It already has its pages in the boosting track. One page here puts them side by side, because everybody mixes them up once.

**Boundary:** the backpropagation track keeps *why* gradients fade and blow up. This track shows how to notice it, how to tell it from a bad optimiser, and what to change. The maths of convexity stays in math foundations.

---

## 5. How the pages will work

Everything in [manifold.md](../manifold.md) applies. These points are new:

1. **One small engine for all twelve tracks.** The 45 lines I tested, cleaned up for a beginner to read and explained on a page of their own. Every "From scratch" tab uses it.
2. **The second tab says "In PyTorch".** It can't run in the browser, so it shows its real output, and Run stays on the first tab. That needs a small change to the shared code block.
3. **Trained models inside labs are real.** Small ones ship as weights with an exact copy of the arithmetic, tested against Python, as in the boss fight. No heat map is ever drawn by hand.
4. **By-hand pages use small numbers:** 2 or 3 units, weights like 0.5 and −1, and a table after every step.
5. **One question runs through a family**, so results can be compared: *how far back can it look?* for sequences, *what happens when the digit moves?* for images, *does it find all eight clusters?* for generators, *which landscape does it get stuck on?* for optimisers.
6. **Every "X beats Y" needs a fair rival:** the simple method, the same number of weights, and at least five starts.
7. **Your graphics card stays out of it.** It crashed your PC on 29 December. Everything I run here uses the processor, one job at a time, with three threads. Whatever needs more becomes one complete Colab notebook that you start and leave alone.

**Shared parts to build once:** a strip of tokens · a grid for weights and heat maps · a cell with its live numbers · a pixel grid you can paint on · a moving cloud of points. Plus checkers that recompute every forward pass, box score and loss in the problems.

---

## 6. Build order

| Batch | What | Why then |
|---|---|---|
| **1 ✓** | The new family on the map, the shared drawings, and **track 1** (25 pages, 21 labs) | You asked for bag of words by name, and all language pages stand on it |
| **2 ✓** | **Track 12**, optimisers (42 pages, 15 new labs) | Everything after this is trained with one. Fading gradients are also the whole story of the next batch |
| **3 (written)** | The small training engine, and **track 2**, recurrent networks | Ends with the squeeze, which is the question track 3 answers |
| **4 (written)** | **Track 3**, attention and transformers | The centre of everything that follows |
| **5 (written)** | **Track 5**, convolutional networks | Separate from language, and a rest from it |
| **6 (written)** | **Track 11**, in practice | From here on some models need Colab, so the tools come first |
| **7 (written)** | **Track 4**, large language models | Needs 3 and 11 |
| **8 (written)** | **Tracks 7 and 8**, autoencoders, VAEs and GANs | Needs 5 |
| **9 (written)** | **Track 9**, diffusion and flows | Needs 3, 5 and 7 |
| **10 (written)** | **Track 6**, seeing more | Needs 3 and 5 |
| **11 (written)** | **Track 10**, graphs, and the capstone *It worked on my desk* | Closes the set |

**Where batches 3 to 11 stand (29 December, 22:00).** All pages of the plan are written: recurrent 30, transformers 31, convolution 27, in practice 19, language models 30, autoencoders 16, GANs 14, diffusion 22, seeing more 21, graphs 17, and the capstone *It worked on my desk* 24. The capstone, the practice track and the transformers are finished except for a few numbers. About 60 pages of the others still wait for measurements, which run one after another on the processor, and show a word in capitals in that place. Don't publish until none are left:

`grep -rlE "\b[A-Z0-9]{3,}(INSIGHT|TEXT|HINT)\b" src/app/learn --include=page.tsx`

**No download was needed.** The files listed in part 7 stayed where they are. The graphs come from the forum posts that were already on the disk (9,725 posts linked by 14,335 replies), the trays and drawings from scikit-learn's digits, the molecules are typed in and were compared with Wiener's paper of 1947.

**Where things are, for whoever builds the next batch**

| Piece | File |
|---|---|
| Outlines | `src/lib/textTrack.ts`, `src/lib/optimTrack.ts` |
| Numbers on the pages, never typed | `src/data/textFacts.json` from `scripts/text_cases.py`, `src/data/optimFacts.json` from `scripts/optim_cases.py`. Both take the parts to run as arguments, and `--check` compares |
| Drawings for text | `src/components/textDraw.tsx`: a strip of tokens, a table of counts, bars, a table of facts |
| Real word vectors for labs | `src/lib/wordVectors.ts`, 1,756 words from the forum messages, no names of people |
| Four landscapes and all optimisers | `src/lib/optim.ts`, checked against the Python version |
| Every number quoted beside a lab | `scripts/lab_lines_check.cjs` |

**What the measurements changed.** Tuned with the same care, all seven optimisers read digits equally well on an easy network, and only the hard one separates them. On the small landscapes Adam is never the fastest, but it works for a hundredfold range of step sizes. "Double the batch, double the step" breaks at 16 times. LARS, LAMB and Muon brought nothing on small networks. And 5% wild labels ruin Adam, while a rule of our own ends about 17 times closer to the truth.

After batch 4 everything you named is there: bag of words, optimisers, RNN, LSTM and transformers. Each batch is finished on its own, with every page checked in both themes and on a phone.

---

## 7. What I need from you

**Nothing to start.** On 29 December you said to go on without asking, so I decide and write down why. Batches 1 to 3 need no downloads: their text and pictures are already on your computer.

**Later batches need these files.** I take them only from the official source, and check size and licence first:

| For | What | About |
|---|---|---|
| Tracks 5, 7, 8, 9 | MNIST and Fashion-MNIST, small pictures of digits and clothes | 60 MB |
| Tracks 3 and 4 | One or two books that are out of copyright | 2 MB |
| Track 4 | A small open language model, a few hundred million weights at most | 0.3 to 1 GB, or only inside Colab |
| Track 6 | A small set of photographs with boxes and outlines | To choose |
| Track 10 | A citation network | 1 MB |

The sizes are from memory. Anything that isn't on this list, or has a doubtful licence, I leave out or bring to you.

**Committing and publishing stay yours.** Pushing puts the site online, so I leave the changes in your folder and you commit when you like them.

**Colab:** six pages are marked ☁. For each you press "Run all" once in a free Colab session, and give me the file it writes.

---

## 8. Left out, and why

| Topic | Why |
|---|---|
| Policy gradients, actor-critic, PPO | Deep learning too, but already on the map as the next RL track |
| Speech recognition | One page in track 5 slides over sound. A full track needs large audio data |
| Boltzmann machines, Hopfield networks, capsules | Historic, or never caught on. They get a mention where they explain something |
| Neural ODEs, architecture search, meta-learning | Research topics. Easy to add once the twelve stand |
| Rankings of current commercial models | Out of date before the page is finished |

---

## 9. Second pass: what was still missing

Written 29 December 2026, after all pages of part 4 existed. I searched the full text of the twelve tracks for about 300 terms that textbooks on each subject use, and read the places where something seemed to be missing.

**First finding: the standard names.** The pages explain things in plain words, and words like *minimax*, *InfoNCE* or *GloVe* appeared nowhere. Now each page shows its usual names under the introduction, the search finds pages by them, and *What books call it* (Revision) lists all 433.

**Second finding: 24 topics.** Every textbook has them, and we didn't. All of them can be shown on an ordinary processor, and **all 24 pages were built on 29 December 2026**, each with a lab and numbers measured here. A 25th, *many steps ahead* (recursive and direct forecasts), turned out to be taught already on *Numbers over time*, so it was dropped.

| Track | New page | In books | What it shows |
|---|---|---|---|
| Text | How far apart are two spellings? | edit distance | A table filled in by hand, and a spelling corrector |
| | What are these texts about? | topic models, NMF, LDA | Topics found in the forum posts, without labels |
| | A vector for a word nobody has seen | fastText, GloVe | Word vectors put together from pieces |
| Recurrent | Sentences of different lengths | padding, masking | What the empty places do if you forget them |
| | The best path through the labels | hidden Markov model, Viterbi, CRF | Why the best label at each step isn't the best path |
| | Labels without a timetable | CTC | Learning from "seven" without knowing when it was said |
| Attention | Fewer keys, same questions | multi-query, grouped-query attention | What sharing saves in memory, and what it costs |
| | A head that copies | induction heads | One layer can't do it, two can |
| Convolution | Two pictures in one | mixup, cutout | Does it help with few pictures? |
| | Moving pictures | video, 3D convolution | A single picture can't tell left from right |
| Seeing | Which one is which? | instance segmentation | Cells that touch: counted right in 2, 70 and 99% of pictures |
| | Who gets which box? | bipartite matching, DETR | Taking the best first isn't the best |
| | Follow it through the film | tracking | Giving things a name that lasts |
| Autoencoders | Which digit, please? | conditional VAE | A new digit of the kind you ask for |
| GANs | From blurred to sharp | pix2pix, super-resolution | Why the average of all right answers is wrong |
| Diffusion | Fill the hole | inpainting, editing | Keep the known part, invent the rest |
| | One step instead of fifty | distillation, consistency models | How much quality one step costs |
| | One pixel after another | autoregressive models, PixelCNN | A generator that knows exact chances |
| Graphs | Who matters? | PageRank | A walk that never ends |
| | Walks become sentences | DeepWalk, node2vec | Word vectors, for people |
| | Friends of different kinds | heterogeneous and knowledge graphs, TransE | An arrow for each kind of link |
| Practice | What is it waiting for? | profiling | Where the time really goes |
| | Which run was that? | experiment tracking | Finding last week's best run again |
| | Several cards at once | data parallel training | Why averaging the slopes is exactly right |
| Optimisers | Flat valleys | sharpness-aware minimisation | Is a wide valley really better? |

That makes 25 pages with the list of names.

**What came out differently from what I expected**, and is said so on the pages:

- Filling a hole: on small centred digits, copying from the most similar picture beats the network (91% against 76% still the same digit).
- Sharpening with a detective gives full contrast and a larger miss. From 4 × 4 to 8 × 8 pixels it doesn't pay at all, only from 2 × 2.
- Moving and covering pictures does harm to centred digits. Only blending helps.
- Walks through the forum's links say next to nothing (14% right), since the graph falls into 2,462 islands.
- Sharpness-aware steps gain nothing with clean labels and 4 points with 30% wrong ones.
- The copying trick appears suddenly, after 1,800, 3,000 or 5,400 steps, depending on the start.
