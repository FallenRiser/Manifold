import type { TrackChapter } from "@/lib/linearRegressionTrack";

// Text as numbers — the first track of the Language & sequences family. Plan: docs/deep-learning-plan.md.
//
// Two running examples. Twelve one-line café reviews (CAFE in src/lib/textSetup.ts), small enough to count by hand,
// and the 18,846 forum posts of the message-routing capstone. Every number about the posts comes from
// scripts/text_cases.py, which writes src/data/textFacts.json; the pages read it from there.
const R = "/learn/text-as-numbers";

export const TEXT_TRACK: TrackChapter[] = [
  {
    title: "Cutting text up",
    pages: [
      { title: "A computer can’t read", href: R },
      { title: "Tokens: what’s one word?", href: `${R}/tokens` },
      { title: "When are two words the same?", href: `${R}/same-word` },
      { title: "How far apart are two spellings?", href: `${R}/spellings` },
      { title: "Pieces of words", href: `${R}/pieces-of-words` },
      { title: "Merging pieces by hand", href: `${R}/pieces-by-hand` },
    ],
  },
  {
    title: "Counting",
    pages: [
      { title: "Bag of words", href: `${R}/bag-of-words` },
      { title: "A wide, empty table", href: `${R}/a-wide-empty-table` },
      { title: "Pairs and triples of words", href: `${R}/pairs-and-triples` },
      { title: "Rare words say more", href: `${R}/rare-words` },
      { title: "The angle between two texts", href: `${R}/the-angle` },
      { title: "Counting by hand", href: `${R}/counting-by-hand` },
    ],
  },
  {
    title: "What counting can’t see",
    pages: [
      { title: "Word order is gone", href: `${R}/word-order` },
      { title: "Two words, one meaning", href: `${R}/one-meaning` },
    ],
  },
  {
    title: "Words as points",
    pages: [
      { title: "You know a word by its neighbours", href: `${R}/neighbours` },
      { title: "How surprising is this pair?", href: `${R}/surprising-pairs` },
      { title: "Squeezing the table", href: `${R}/squeezing` },
      { title: "What are these texts about?", href: `${R}/topics` },
      { title: "Predicting the neighbours", href: `${R}/predicting-neighbours` },
      { title: "Learning from wrong pairs", href: `${R}/wrong-pairs` },
      { title: "A vector for a word nobody has seen", href: `${R}/unseen-words` },
      { title: "Sums with words, honestly", href: `${R}/sums-with-words` },
      { title: "Word vectors by hand", href: `${R}/vectors-by-hand` },
    ],
  },
  {
    title: "Using them",
    pages: [
      { title: "The embedding layer", href: `${R}/the-embedding-layer` },
      { title: "From words to sentences", href: `${R}/words-to-sentences` },
      { title: "Borrowing vectors", href: `${R}/borrowing-vectors` },
      { title: "What vectors pick up from us", href: `${R}/what-vectors-pick-up` },
      { title: "Choosing a representation", href: `${R}/choosing` },
    ],
  },
];

export const TEXT_TOTAL = TEXT_TRACK.reduce((n, c) => n + c.pages.length, 0);
export const TEXT_DONE = TEXT_TRACK.reduce((n, c) => n + c.pages.filter((p) => p.href).length, 0);
