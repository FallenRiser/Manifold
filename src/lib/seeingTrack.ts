import type { TrackChapter } from "@/lib/linearRegressionTrack";

// Seeing more than a label — the second track of the Images family. Plan: docs/deep-learning-plan.md.
//
// Running example: a tray of 32 by 32 pixels with one to four digits on it. So every box, outline and caption is known exactly.
// Every measured number comes from scripts/see_cases.py (src/data/seeFacts.json); the trays of the labs are in src/data/seeNets.json.
const R = "/learn/seeing-more";

export const SEEING_TRACK: TrackChapter[] = [
  {
    title: "Where is it?",
    pages: [
      { title: "A box around it", href: R },
      { title: "How well do two boxes agree?", href: `${R}/iou` },
      { title: "One box per thing", href: `${R}/one-box-each` },
      { title: "Scoring a detector", href: `${R}/scoring` },
      { title: "Look twice (R-CNN)", href: `${R}/look-twice` },
      { title: "Look once (YOLO)", href: `${R}/look-once` },
      { title: "Who gets which box?", href: `${R}/who-gets-which` },
      { title: "Follow it through the film", href: `${R}/follow-through-the-film` },
      { title: "Boxes by hand", href: `${R}/boxes-by-hand` },
    ],
  },
  {
    title: "Which pixels?",
    pages: [
      { title: "A label for every pixel", href: `${R}/every-pixel` },
      { title: "Making pictures bigger again", href: `${R}/bigger-again` },
      { title: "U-Net", href: `${R}/u-net` },
      { title: "When almost everything is background", href: `${R}/mostly-background` },
      { title: "Which one is which?", href: `${R}/which-one-is-which` },
    ],
  },
  {
    title: "Pictures as sentences",
    pages: [
      { title: "Patches as words", href: `${R}/patches-as-words` },
      { title: "Transformer or convolution?", href: `${R}/transformer-or-convolution` },
    ],
  },
  {
    title: "Without labels",
    pages: [
      { title: "The same picture twice", href: `${R}/the-same-picture-twice` },
      { title: "The contrastive loss by hand", href: `${R}/contrast-by-hand` },
      { title: "Why it doesn't collapse", href: `${R}/why-no-collapse` },
      { title: "Hide most of it", href: `${R}/hide-most-of-it` },
      { title: "Pictures and words together (CLIP)", href: `${R}/pictures-and-words` },
      { title: "Naming things it never trained on", href: `${R}/never-trained-on` },
      { title: "Models that see and talk", href: `${R}/see-and-talk` },
    ],
  },
  {
    title: "Judgement",
    pages: [{ title: "The vision playbook", href: `${R}/playbook` }],
  },
];

export const SEEING_TOTAL = SEEING_TRACK.reduce((n, c) => n + c.pages.length, 0);
export const SEEING_DONE = SEEING_TRACK.reduce((n, c) => n + c.pages.filter((p) => p.href).length, 0);
