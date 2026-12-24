import { Fragment } from "react";

/** The choices of a problem, in order: A, B, C, D. Keys them so the page can hand them over. */
export const opts = (...choices: React.ReactNode[]) => choices.map((c, i) => <Fragment key={i}>{c}</Fragment>);
