import type { TrackChapter } from "@/lib/linearRegressionTrack";

// Attention & transformers — the third track of the Language & sequences family. Plan: docs/deep-learning-plan.md.
//
// Running examples: the sentences about dogs and cats, and the numbers in English and French, both from the recurrent
// track. Every measured number comes from scripts/attn_cases.py, which writes src/data/attnFacts.json; the small trained
// transformers that the labs run live are in src/data/attnNets.json.
const R = "/learn/attention-and-transformers";

export const ATTENTION_TRACK: TrackChapter[] = [
  {
    title: "Looking back",
    pages: [
      { title: "Opening the squeeze", href: R },
      { title: "Looking something up, softly", href: `${R}/soft-look-up` },
      { title: "Scores from dot products", href: `${R}/scores` },
      { title: "Why divide by √d", href: `${R}/divide-by-the-root` },
      { title: "Attention by hand", href: `${R}/attention-by-hand` },
    ],
  },
  {
    title: "Self-attention",
    pages: [
      { title: "Every word looks at every word", href: `${R}/every-word` },
      { title: "Queries, keys and values", href: `${R}/queries-keys-values` },
      { title: "No peeking ahead", href: `${R}/no-peeking` },
      { title: "Several heads", href: `${R}/several-heads` },
      { title: "Several heads by hand", href: `${R}/heads-by-hand` },
      { title: "What a heat map can’t tell you", href: `${R}/heat-maps` },
    ],
  },
  {
    title: "Order",
    pages: [
      { title: "Attention can’t see order", href: `${R}/no-order` },
      { title: "Waves as positions", href: `${R}/waves` },
      { title: "Learned, relative and rotary positions", href: `${R}/other-positions` },
    ],
  },
  {
    title: "The block",
    pages: [
      { title: "The other half: feed-forward", href: `${R}/the-other-half` },
      { title: "Skip connections and layer norm", href: `${R}/skips-and-norms` },
      { title: "Norm before or after", href: `${R}/before-or-after` },
      { title: "Counting the weights", href: `${R}/counting-weights` },
    ],
  },
  {
    title: "The whole machine",
    pages: [
      { title: "The encoder", href: `${R}/the-encoder` },
      { title: "The decoder", href: `${R}/the-decoder` },
      { title: "Looking across", href: `${R}/looking-across` },
      { title: "Building one, cell by cell", href: `${R}/building-one` },
      { title: "Training one", href: `${R}/training-one` },
      { title: "A head that copies", href: `${R}/a-head-that-copies` },
    ],
  },
  {
    title: "What it costs",
    pages: [
      { title: "The bill grows with the square", href: `${R}/the-square` },
      { title: "Cheaper attention", href: `${R}/cheaper` },
      { title: "Not computing it twice", href: `${R}/not-twice` },
      { title: "Fewer keys, same questions", href: `${R}/fewer-keys` },
      { title: "Many experts, few at work", href: `${R}/many-experts` },
      { title: "Recurrence returns", href: `${R}/recurrence-returns` },
    ],
  },
  {
    title: "Judgement",
    pages: [
      { title: "Transformer or recurrent, measured", href: `${R}/which-one` },
      { title: "The transformer playbook", href: `${R}/playbook` },
      { title: "Mixed set", href: `${R}/mixed-set` },
    ],
  },
];

export const ATTENTION_TOTAL = ATTENTION_TRACK.reduce((n, c) => n + c.pages.length, 0);
export const ATTENTION_DONE = ATTENTION_TRACK.reduce((n, c) => n + c.pages.filter((p) => p.href).length, 0);
