import type { TrackChapter } from "@/lib/linearRegressionTrack";

// Databases & warehousing, from zero: draw what exists, turn it into tables, ask it questions, split it
// safely, store it, and add it up. Every answer is recomputed by scripts/math_check.py, and the ones
// about SQL are run in a real database. Build order and reasons: docs/exam-plan.md.
// Pages with an href are built.
const at = (slug: string) => `/learn/databases/${slug}`;

export const DB_TRACK: TrackChapter[] = [
  {
    title: "Designing the tables",
    pages: [
      { title: "Entities and relationships", href: "/learn/databases" },
      { title: "From diagram to tables", href: at("from-diagram-to-tables") },
      { title: "Keys, foreign keys and NULL", href: at("keys-and-null") },
    ],
  },
  {
    title: "Asking questions",
    pages: [
      { title: "Relational algebra: select, project, join", href: at("relational-algebra") },
      { title: "Relational algebra: sets and division", href: at("sets-and-division") },
      { title: "Tuple calculus", href: at("tuple-calculus") },
      { title: "SQL: one table", href: at("sql-one-table") },
      { title: "SQL: joins and groups", href: at("joins-and-groups") },
      { title: "SQL: nested and correlated queries", href: at("nested-queries") },
    ],
  },
  {
    title: "Normal forms",
    pages: [
      { title: "Functional dependencies", href: at("functional-dependencies") },
      { title: "Finding every key", href: at("finding-keys") },
      { title: "Normal forms", href: at("normal-forms") },
      { title: "Splitting tables safely", href: at("splitting-tables") },
    ],
  },
  {
    title: "Storage and indexes",
    pages: [
      { title: "How files are stored", href: at("file-organisation") },
      { title: "Indexes", href: at("indexes") },
      { title: "B+ trees", href: at("b-plus-trees") },
    ],
  },
  {
    title: "Preparing and summing up",
    pages: [
      { title: "Data types and normalising values", href: at("types-and-scaling") },
      { title: "Discretising, sampling and compressing", href: at("bins-samples-and-codes") },
      { title: "Warehouse schemas and measures", href: at("warehouse-schemas") },
      { title: "Cubes and concept hierarchies", href: at("cubes") },
    ],
  },
  {
    title: "Everything together",
    pages: [{ title: "Mixed set: databases", href: at("mixed-databases") }],
  },
];

export const DB_TOTAL = DB_TRACK.reduce((n, c) => n + c.pages.length, 0);
export const DB_DONE = DB_TRACK.reduce((n, c) => n + c.pages.filter((p) => p.href).length, 0);
