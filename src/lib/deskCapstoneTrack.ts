import type { TrackChapter } from "@/lib/linearRegressionTrack";

// "It worked on my desk" — the neural network family's capstone. A network that reads digits well on the test set and fails on the
// first day at the post office. Plan: docs/capstone-ideas.md, idea 2. Numbers: scripts/desk_cases.py (src/data/deskFacts.json).
const R = "/learn/worked-on-my-desk-capstone";

export const DESK_TRACK: TrackChapter[] = [
  {
    title: "The job",
    pages: [
      { title: "The first day", href: R },
      { title: "How a letter finds its town", href: `${R}/the-sorting-office` },
      { title: "The label on the box", href: `${R}/the-label-on-the-box` },
      { title: "Keep each writer together", href: `${R}/whole-writers` },
      { title: "The network on the desk", href: `${R}/the-network` },
    ],
  },
  {
    title: "The first day",
    pages: [
      { title: "Three hundred drawings", href: `${R}/three-hundred-drawings` },
      { title: "Where would you look?", href: `${R}/where-would-you-look` },
      { title: "See what it sees", href: `${R}/what-it-sees` },
      { title: "Crop, scale, centre", href: `${R}/crop-scale-centre` },
      { title: "The thickness of a pen", href: `${R}/the-pen` },
      { title: "Nine slips and what they cost", href: `${R}/nine-slips` },
      { title: "One function for both", href: `${R}/one-function` },
    ],
  },
  {
    title: "Other people's hands",
    pages: [
      { title: "Who writes a 4 like that?", href: `${R}/whose-hand` },
      { title: "Bend, or collect?", href: `${R}/bend-or-collect` },
      { title: "Don't forget the old ones", href: `${R}/the-old-ones-too` },
      { title: "Your own hand", href: `${R}/your-own-hand` },
    ],
  },
  {
    title: "When to ask a person",
    pages: [
      { title: "Sure, and wrong", href: `${R}/sure-and-wrong` },
      { title: "That isn't a digit", href: `${R}/not-a-digit` },
      { title: "Six digits, one threshold", href: `${R}/six-digits` },
    ],
  },
  {
    title: "After the first week",
    pages: [
      { title: "New forms", href: `${R}/new-forms` },
      { title: "The handover", href: `${R}/the-handover` },
    ],
  },
  {
    title: "Somewhere else",
    pages: [
      { title: "Near: photos of digits", href: `${R}/photos` },
      { title: "Far: no pictures at all", href: `${R}/no-pictures` },
      { title: "What to take with you", href: `${R}/takeaways` },
    ],
  },
];

export const DESK_TOTAL = DESK_TRACK.reduce((n, c) => n + c.pages.length, 0);
export const DESK_DONE = DESK_TRACK.reduce((n, c) => n + c.pages.filter((p) => p.href).length, 0);
