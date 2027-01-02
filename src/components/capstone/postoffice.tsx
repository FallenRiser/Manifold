// The skin of "It worked on my desk": a sorting office. Each capstone has a world, not a recolour. This one is made of letters: an
// airmail envelope with its red and blue border, a stamp, a wavy postmark, and a label for sending things on. The envelope looks the
// same in both themes, because paper is paper.
//
// Every page opens with a letter addressed to the question of the page (the stamp names the act), sends the idea on to the reader's own
// work with a redirection label, and ends with a rubber stamp: one rule for the playbook.
import { ruleOf } from "@/lib/deskRules";

export const DESK_ACTS = ["The job", "The first day", "Other people’s hands", "When to ask a person", "After the first week", "Somewhere else"] as const;
const INK_ = "var(--po-ink)";

/** the airmail envelope */
export function Envelope({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return <div className="po-envelope" style={style}><div className="po-inner">{children}</div></div>;
}

/** a stamp with a perforated edge: which act we're in */
export function Stamp({ act }: { act: number }) {
  const pics = [
    <path key="a" d="M14 40V22l14-9 14 9v18z M24 40V30h8v10" />, <path key="b" d="M12 38c6-16 26-16 32 0 M28 12v7 M14 18l4 5 M42 18l-4 5" />, <path key="c" d="M16 40l4-14L36 10l6 6-16 16z M32 14l6 6" />,
    <path key="d" d="M20 22a8 8 0 1 1 12 7c-3 2-4 3-4 6 M28 40v1" />, <path key="e" d="M14 14h28v28H14z M14 22h28 M22 10v8 M34 10v8" />, <path key="f" d="M10 28h30 M30 18l11 10-11 10" />,
  ];
  return <svg viewBox="0 0 76 88" aria-hidden className="po-stamp"><rect x="3" y="3" width="70" height="82" fill="var(--po-stamp)" stroke="var(--po-paper)" strokeWidth="6" strokeDasharray="0.1 8" strokeLinecap="round" /><rect x="10" y="10" width="56" height="68" fill="none" stroke="#fff" strokeOpacity="0.55" /><g transform="translate(10 12)" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">{pics[act - 1]}</g><text x="38" y="72" fontSize="12" fontWeight="700" textAnchor="middle" fill="#fff">ACT {act}</text></svg>;
}

/** the postmark that runs over the stamp */
export function Postmark({ line }: { line: string }) {
  return <svg viewBox="0 0 190 84" aria-hidden className="po-mark"><g fill="none" stroke="var(--po-mark)" strokeWidth="2.2" opacity="0.72"><circle cx="42" cy="42" r="36" /><circle cx="42" cy="42" r="25" strokeWidth="1.3" />{[18, 32, 46, 60].map((y) => <path key={y} d={`M80 ${y}q13 -9 26 0t26 0t26 0t26 0`} />)}</g><text x="42" y="40" fontSize="10.5" fontWeight="700" textAnchor="middle" fill="var(--po-mark)">{line.split(" ")[0]}</text><text x="42" y="53" fontSize="10.5" fontWeight="700" textAnchor="middle" fill="var(--po-mark)">{line.split(" ").slice(1).join(" ")}</text></svg>;
}

/** opens each page: a letter, addressed to its question */
export function Letter({ act, page, children }: { act: 1 | 2 | 3 | 4 | 5 | 6; page: number; children: React.ReactNode }) {
  return (
    <Envelope style={{ margin: "0 0 26px" }}>
      <div className="po-front">
        <div className="po-from">From: the sorting office<br />{DESK_ACTS[act - 1]}</div>
        <div className="po-corner"><Postmark line={`PAGE ${page} of 24`} /><Stamp act={act} /></div>
        <div className="po-to"><span className="po-key">To whom it may concern:</span><span className="font-display po-question">{children}</span></div>
      </div>
    </Envelope>
  );
}

/** sends the idea on: from this post office to the reader's own work */
export function Redirect({ children }: { children: React.ReactNode }) {
  return <div className="po-redirect"><div className="po-redirect-head">Please forward to: your own project</div><div className="po-redirect-body">{children}</div></div>;
}

/** one rule for the playbook, stamped at the end of the page */
export function RuleStamp({ page }: { page: string }) {
  const { n, text } = ruleOf(page);
  return <div className="po-rule"><div className="po-rule-n" aria-hidden><span>RULE</span><b>{n}</b></div><div><span className="sr-only">Rule {n}: </span>{text}</div></div>;
}

/** pigeonholes for the ten digits, filled as given; `hot` marks the hole that everybody lands in */
export function Pigeonholes({ n, hot, title }: { n: number[]; hot?: number; title: string }) {
  const top = Math.max(1, ...n);
  return (
    <figure className="po-holes" role="img" aria-label={`${title}: ${n.map((v, i) => `${i}: ${v}`).join(", ")}`}>
      <div className="po-holes-grid">{n.map((v, i) => <div key={i} className="po-hole"><div className="po-letters">{Array.from({ length: Math.round((v / top) * 9) }, (_, k) => <span key={k} style={{ background: i === hot ? "var(--po-red)" : undefined, transform: `translateX(${((k * 37 + i * 13) % 7) - 3}px)` }} />)}</div><b>{i}</b><small>{v}</small></div>)}</div>
      <figcaption>{title}</figcaption>
    </figure>
  );
}
export const paperInk = INK_;
