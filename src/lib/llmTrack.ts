import type { TrackChapter } from "@/lib/linearRegressionTrack";

// Large language models — the fourth track of the Language & sequences family. Plan: docs/deep-learning-plan.md.
//
// Mechanisms, not products: no league tables, no prices. Every measured number comes from scripts/llm_cases.py (a real open
// model with 0.8 billion weights, on the processor) and scripts/llm_nets.py (small models of our own). Both write
// src/data/llmFacts.json.
const R = "/learn/large-language-models";

export const LLM_TRACK: TrackChapter[] = [
  {
    title: "Learning to guess",
    pages: [
      { title: "One job: the next word", href: R },
      { title: "Where the text comes from", href: `${R}/where-the-text-comes-from` },
      { title: "Fill the gap, or carry on?", href: `${R}/fill-or-carry-on` },
      { title: "Training a small one", href: `${R}/training-a-small-one` },
      { title: "Bigger, longer, more", href: `${R}/bigger-longer-more` },
    ],
  },
  {
    title: "Getting text out",
    pages: [
      { title: "Temperature", href: `${R}/temperature` },
      { title: "Top-k and top-p", href: `${R}/top-k-and-top-p` },
      { title: "Why the likeliest text is dull", href: `${R}/why-likely-is-dull` },
      { title: "Forcing a form", href: `${R}/forcing-a-form` },
      { title: "Sampling by hand", href: `${R}/sampling-by-hand` },
    ],
  },
  {
    title: "Steering it",
    pages: [
      { title: "Following instructions", href: `${R}/following-instructions` },
      { title: "Fine-tuning", href: `${R}/fine-tuning` },
      { title: "Changing few weights (LoRA)", href: `${R}/few-weights` },
      { title: "Learning from preferences", href: `${R}/preferences` },
      { title: "Preferences without a referee (DPO)", href: `${R}/without-a-referee` },
      { title: "Examples in the prompt", href: `${R}/examples-in-the-prompt` },
      { title: "Thinking before answering", href: `${R}/thinking-first` },
    ],
  },
  {
    title: "Connecting it",
    pages: [
      { title: "Looking things up first (RAG)", href: `${R}/looking-things-up` },
      { title: "Cutting documents, finding the right piece", href: `${R}/cutting-documents` },
      { title: "Tools and agents", href: `${R}/tools-and-agents` },
      { title: "Long inputs", href: `${R}/long-inputs` },
    ],
  },
  {
    title: "Making it cheap",
    pages: [
      { title: "Fewer bits", href: `${R}/fewer-bits` },
      { title: "A small student", href: `${R}/a-small-student` },
      { title: "Many readers at once", href: `${R}/many-readers` },
    ],
  },
  {
    title: "Judging it",
    pages: [
      { title: "Tests it has already seen", href: `${R}/already-seen` },
      { title: "Confident and wrong", href: `${R}/confident-and-wrong` },
      { title: "Models judging models", href: `${R}/models-judging-models` },
      { title: "Bias, privacy and hidden orders", href: `${R}/hidden-orders` },
      { title: "Prompt, look up or fine-tune?", href: `${R}/which-way` },
      { title: "Mixed set", href: `${R}/mixed-set` },
    ],
  },
];

export const LLM_TOTAL = LLM_TRACK.reduce((n, c) => n + c.pages.length, 0);
export const LLM_DONE = LLM_TRACK.reduce((n, c) => n + c.pages.filter((p) => p.href).length, 0);
