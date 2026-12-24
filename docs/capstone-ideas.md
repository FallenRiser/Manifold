# Capstone ideas

Written 2026-12-25. Nothing here is built, and **nothing here has been measured**. Every "the trap" below is a guess about what the data will show. If the numbers say something else, the capstone tells that story instead (`manifold.md`, part 11).

---

## 1. What your five have in common

I read all five plans and every page's summary. Each one teaches a different way that real work fools you quietly, while the score looks fine.

| Capstone | What quietly goes wrong | Caps |
|---|---|---|
| California housing | The recorded answer isn't the true answer: prices stop at a cap | Regression |
| Asteroid hazard | One lazy rule scores 0.87. The same object appears in many rows | Classification, trees |
| Warehouse robot | The algorithm was never the problem, the state was | Tabular reinforcement learning |
| Message routing | The model learned *who* writes, not *what* they write | Text, SVM, naive Bayes |
| Lies of P | The moment a model acts, it changes what it sees. And 20 ms late is wrong | Imitation, neural networks |

So the test for a new one is:

1. It caps tracks that don't have a capstone yet.
2. Its trap isn't one of the five above, or in a textbook chapter.
3. The data lets us **catch** the trap, because somewhere in it the truth is known.
4. It has a world of its own to live in.

**What has no capstone today:** neural networks (134 pages), clustering (47), k-nearest neighbours (37), databases (21), PCA (23), statistical inference (20), search and reasoning (17), function approximation, and forecasting anywhere.

---

## 2. The ideas, best first

### 1. The winning headline
**Caps:** statistical inference, evaluation, some text.
**The job.** A news site tests several headlines for each story and keeps the winner. You're handed two years of its tests and asked two questions: how much did testing really win, and can you predict the winner without a test?
**The trap.** You check the significance of thousands of winners, and then find that the site's own machinery was broken: for about half a year the versions weren't handed out at random. The people who published the data said so themselves, years later. After that comes the winner's curse: a winner picked because it scored high scores lower the next time.
**Why it's not in books.** Books start from "assume the assignment was random". At work you have to check.
**Data.** The Upworthy Research Archive: 32,487 headline experiments, 2013 to 2015. The [2024 correction](https://pmc.ncbi.nlm.nih.gov/articles/PMC11239857/) says tests between 25 June 2013 and 10 January 2014 were probably not randomised, 7,004 of them or 22%, likely because a web cache served one version at a time. That's the known truth we can test a detector against.
**World.** A newsstand: front pages, headline type, corrections printed in small print.
**Transfer.** Near: a game's A/B test on player retention. Far: a shop that changed its prices by region.
**Risk.** Low. Small tables, runs in the reader's browser. Others have analysed this archive, so ours has to be our own work.

### 2. It worked on my desk
**Caps:** perceptron to MLP, backpropagation, initialisation, regularisation.
**The job.** A post office wants handwritten postcodes read. Your network scores very well on the test set. Then **the reader draws a 7 on the page** and it says 1.
**The trap.** I expect the network to be fine and the steps before it to be the problem: how a drawing is centred, scaled and thickened isn't how the training digits were. Then the second lesson, a network is just as sure when it's wrong, so it needs a way to say "I don't know, ask a person".
**Why it's not in books.** Books stop at the test score. This is the most common way a working model fails on its first day.
**Data.** MNIST for training, plus digits from other sources and the ones the reader draws. The network from the track, in NumPy, can run live in the page.
**World.** A sorting office: envelopes, pigeonholes, postmarks.
**Transfer.** Near: letters. Far: sounds, with the microphone or the room changed.
**Risk.** Low. The most playable of all, because the reader breaks it with their own hand.

### 3. Four breakdowns
**Caps:** k-nearest neighbours, PCA, isolation forests, evaluation.
**The job.** An air compressor on a metro train. Seven months of sensor readings, 1.5 million rows, and exactly **four** reported failures. Build the alarm.
**The trap.** With four events nothing you know about test scores works. One lucky guess is 25%. What the workshop asks is: how many false alarms a week, and how many hours of warning? And a detector that fires every day "catches" every failure.
**Why it's not in books.** Books use thousands of labelled anomalies. Workshops have a handful and a logbook.
**Data.** [MetroPT-3](https://archive.ics.uci.edu/dataset/791/metropt+3+dataset), CC BY 4.0, 15 sensors, with a table of the four failures. The page contradicts itself on how often the sensors were read (1 Hz or 0.1 Hz), which is a good first task for the reader.
**World.** A control room: a line map, split-flap boards, warning lamps.
**Transfer.** Near: another machine. Far: a shop's website that goes quiet.
**Risk.** Medium. The conclusions have to stay modest. That is the lesson.

### 4. The same toaster twice
**Caps:** databases, k-nearest neighbours, clustering, search.
**The job.** Two shops merge. Which rows of their two product lists are the same thing? One says something like "DVD player, black, SR200", the other "Sony DVPSR200P/B". (My own example, not from the data.)
**The trap.** Comparing everything with everything is a million pairs, so you have to throw most away before looking, and what you throw away you never see again. Then the matches contradict each other: A is B, B is C, but A isn't C.
**Why it's not in books.** Nearly every company does this. Hardly any course mentions it.
**Data.** The [Leipzig benchmarks](https://dbs.uni-leipzig.de/index.php/research/projects/benchmark-datasets-for-entity-resolution?page=0): Abt and Buy, 1,081 and 1,092 products with 1,097 known matches, plus two larger pairs. Published under a Creative Commons licence, exact variant to check.
**World.** A library's card catalogue: drawers, typed cards, "see also".
**Transfer.** Near: scientific papers in two indexes. Far: people in two patient lists, with made-up names.
**Risk.** Low. It would be the first capstone where SQL does real work.

### 5. Customers who won't stay in their boxes
**Caps:** k-means, hierarchical clustering, PCA.
**The job.** Marketing wants "customer types" for a gift wholesaler.
**The trap.** k-means always gives you groups, even from noise. So: are there groups at all? Would you get the same ones from last quarter's data? Do the customers stay in them? And who was dropped before you started, because a large share of the sales carry no customer number?
**Why it's not in books.** Books end when the clusters look nice. The job ends when someone acts on them.
**Data.** [Online Retail II](https://archive.ics.uci.edu/dataset/502/online+retail+ii), CC BY 4.0, about a million sales lines over two years, with returns and missing customers left in.
**World.** Till rolls and receipts.
**Transfer.** Near: the next year. Far: neighbourhoods of a city.
**Risk.** Low. The k-means track already has a segmentation page, so this must go where that one stops.

### 6. The nose that got old
**Caps:** PCA, SVM, regularisation, drift.
**The job.** An electronic nose of 16 sensors tells six gases apart. It works. Three years later it doesn't, and nothing in the code has changed.
**The trap.** The sensors age. The first thing PCA finds may well be *time*, not gas. Do you retrain, correct the sensors, or keep a small bottle of known gas on the shelf and check against it every month? What does each cost?
**Why it's not in books.** Books say "watch for drift". Here you watch it for 36 months and try every repair.
**Data.** [Gas Sensor Array Drift](https://archive.ics.uci.edu/dataset/224/gas+sensor+array+drift+dataset): 13,910 measurements in ten batches over 36 months. **The licence needs care:** the page shows CC BY 4.0 and also says "exclusively for research purposes", with commercial use excluded.
**World.** A perfumer's bench: brown bottles, blotters, handwritten labels.
**Transfer.** Near: a different gas. Far: a phone's step counter, worn by someone else.
**Risk.** Medium, because of the licence.

### 7. Would it have done better?
**Caps:** learning, function approximation, statistical inference.
**The job.** A fashion site wants to know if a new way of choosing what to show would earn more clicks. You can't try it. All you have is the log of what the old way showed.
**The trap.** You only see what was clicked among things that were shown. Judging the new way by the log rewards it for agreeing with the old one. Reweighting fixes that and brings its own trouble: a few rows end up deciding everything.
**Why it's not in books.** Importance sampling gets one page in books, ours included. This is what it's for.
**Data.** The [Open Bandit Dataset](https://arxiv.org/abs/2008.07146), CC BY 4.0: millions of real impressions where **two** policies ran side by side. So we can estimate one from the other's log, then open the envelope and see if we were right.
**World.** A shop window at night.
**Transfer.** Near: another department of the shop. Far: a clinic choosing between two treatments, simulated.
**Risk.** Medium. The hardest maths of the nine.

### 8. Tomorrow's electricity
**Caps:** polynomial, kernel and support vector regression, quantile forests, boosting.
**The job.** At noon, say how much power a country needs in each hour of tomorrow. Too little and the lights go out. Too much and it's burned for nothing.
**The trap.** Every tutorial feeds the model the weather. But at noon today nobody *has* tomorrow's weather, only a forecast of it. Train on the weather that really happened and the score is a fantasy. The answer also isn't a number: the two mistakes cost different amounts, so you want a range.
**Why it's not in books.** It's the leak that only shows up when you ask "what was on the screen at noon?"
**Data.** National load and the grid operator's own day-ahead forecast (the European grid's transparency platform), plus [archived weather forecasts](https://open-meteo.com/en/docs/previous-runs-api). Terms and coverage of both still to check. The grid's own forecast is the honest opponent.
**World.** A power station's control room: dials, a paper chart recorder.
**Transfer.** Near: another country. Far: bread for a bakery.
**Risk.** Medium. More data work than the others, but the site has no forecasting at all.

### 9. The timetable nobody will change
**Caps:** search and reasoning, databases.
**The job.** Build a university's weekly timetable. Then, on Tuesday, a teacher falls ill.
**The trap.** The best new timetable moves two hundred lectures and everyone hates it. What people want is the *smallest* change that works, and a reason they can read.
**Why it's not in books.** Books solve the puzzle once. Offices repair it every week.
**Data.** The [2007 timetabling competition](https://www.eeecs.qub.ac.uk/itc2007/curriculmcourse/course_curriculm_index.htm), 21 real cases from the University of Udine. The repair half would be ours to design.
**World.** A staff-room wall: coloured cards, pins and string.
**Transfer.** Near: exam rooms. Far: a hospital's night shifts.
**Risk.** Medium. No learning from data in it, which makes it the odd one out.

**Already planned, still good:** the hill-climbing driver ([neuroevolution-plan.md](neuroevolution-plan.md)), which caps its own future track.

---

## 3. What I'd build, and in what order

1. **The winning headline.** Statistical inference has 20 pages and nowhere to use them, the broken half-year is a gift, and it's cheap to run.
2. **It worked on my desk.** Neural networks are the biggest family without a finished capstone, and it's the one people will show to a friend.
3. **Four breakdowns** or **The same toaster twice**, whichever you'd enjoy more. The toaster also puts your database pages to work.

If you'd rather go where nobody else teaches: 7, 6 and 9.

## 4. Before building any of them

- [ ] Download the data (with your OK) and read its licence, not only its web page.
- [ ] Measure the trap first. If it isn't there, stop or tell the true story.
- [ ] Check it runs in the reader's browser, or decide it's a field report.
- [ ] Design its world before its first page. An accent colour isn't a world.
- [ ] Compare with the five that exist: it has to teach something they don't.

## 5. Ideas I left out

| Idea | Why not |
|---|---|
| Credit card fraud | In every course already |
| Film recommendations | The same |
| Loans that were refused, so nobody knows if they'd have been repaid | A great trap, but no public data where the truth can be checked. Number 7 teaches the same idea with data that can |
| Jet engine wear (NASA) | Good, but well worn, and simulated. Number 3 is a real machine |
| House prices in another city | Housing already did it |
