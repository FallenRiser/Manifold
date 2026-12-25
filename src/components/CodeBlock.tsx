"use client";

import { useState } from "react";
import { colourCode } from "@/lib/colourCode";

declare global {
  interface Window {
    loadPyodide: any;
  }
}

interface CodeBlockProps {
  fromScratch: string;
  /** Optional. When omitted or identical to `fromScratch`, the block renders as a
   *  single pane with no tab switcher. Provide a different value to show both tabs. */
  withLibrary?: string;
  /** Optional hidden preamble (declares X, y, …). When provided, a Run button appears
   *  and executes `setup + code` in-browser via Pyodide. Omit it to hide Run entirely. */
  setup?: string;
  /** Optional tab labels, defaulting to ["From scratch", "With a library"]. Override on
   *  pages whose two panes contrast something else — e.g. an explicit loop vs a built-in
   *  helper — so the tabs never claim "From scratch" for code that isn't. */
  labels?: readonly [string, string];
  language?: string;
}

// Tab labels default to from-scratch / library; override via the `labels` prop.
const DEFAULT_TABS = ["From scratch", "With a library"] as const;

let pyodidePromise: Promise<any> | null = null;

export function CodeBlock({
  fromScratch,
  withLibrary,
  setup,
  labels,
  language = "Python",
}: CodeBlockProps) {
  const TABS = labels ?? DEFAULT_TABS;
  const hasTwo = withLibrary != null && withLibrary.trim() !== fromScratch.trim();
  const canRun = setup != null && language.toLowerCase() === "python";

  const [tab, setTab] = useState<0 | 1>(0);
  const [copied, setCopied] = useState(false);
  const [output, setOutput] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "running" | "error" | "done">("idle");
  // every sample is a playground (PROJECT.md §10.3): learner edits are kept
  // per tab, Run executes the edited code, Reset restores the original
  const [editing, setEditing] = useState(false);
  const [drafts, setDrafts] = useState<[string | null, string | null]>([null, null]);

  const original = hasTwo && tab === 1 ? (withLibrary as string) : fromScratch;
  const code = drafts[tab] ?? original;
  const dirty = drafts[tab] != null && drafts[tab] !== original;
  const highlighted = colourCode(code);
  const lineCount = Math.max(1, code.split("\n").length);
  const running = status === "loading" || status === "running";

  function setDraft(value: string) {
    setDrafts((prev) => {
      const next = [...prev] as [string | null, string | null];
      next[tab] = value === original ? null : value;
      return next;
    });
  }

  async function handleRun() {
    if (running) return;
    setOutput("");
    try {
      let chunks = "";
      const onOut = (msg: string) => { chunks += msg + "\n"; setOutput(chunks); };
      setStatus("loading");
      if (!pyodidePromise) {
        pyodidePromise = (async () => {
          if (!window.loadPyodide) {
            await new Promise<void>((resolve, reject) => {
              const s = document.createElement("script");
              s.src = "https://cdn.jsdelivr.net/pyodide/v0.25.0/full/pyodide.js";
              s.onload = () => resolve();
              s.onerror = () => reject(new Error("Failed to load Pyodide"));
              document.body.appendChild(s);
            });
          }
          return window.loadPyodide();
        })();
      }
      const py = await pyodidePromise;
      py.setStdout({ batched: onOut });
      py.setStderr({ batched: onOut });
      const full = `${setup}\n${code}`;
      await py.loadPackagesFromImports(full);
      setStatus("running");
      await py.runPythonAsync(full);
      setStatus("done");
    } catch (err: any) {
      setOutput((prev) => prev + String(err?.message ?? err) + "\n");
      setStatus("error");
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* silent fallback */
    }
  }

  return (
    <div className="code">
      <div className="code-head">
        {hasTwo ? (
          <div className="code-tabs" role="tablist" style={{ ["--tab" as string]: tab }}>
            {TABS.map((label, i) => (
              <button key={label} id={`code-tab-${i}`} role="tab" aria-selected={tab === i} onClick={() => setTab(i as 0 | 1)}>
                {label}
              </button>
            ))}
          </div>
        ) : (
          <span className="code-name">Example</span>
        )}

        <div className="code-actions">
          {dirty && !editing && (
            <button className="code-quiet" onClick={() => setDraft(original)} title="Restore the original code">
              Reset code
            </button>
          )}
          <button className="code-quiet" onClick={() => setEditing((e) => !e)} aria-pressed={editing}>
            {editing ? "Done" : "Edit"}
          </button>
          <button id="code-copy-btn" className="code-quiet" onClick={handleCopy}>
            {copied ? "✓ Copied" : "Copy"}
          </button>
          {canRun ? (
            <button className="btn btn-main code-run" onClick={handleRun} disabled={running}>
              {status === "loading" ? "Loading Python…" : status === "running" ? "Running…" : "Run"}
            </button>
          ) : (
            <span className="code-lang">{language}</span>
          )}
        </div>
      </div>

      <div className="code-body">
        <div aria-hidden className="code-lines">
          {Array.from({ length: lineCount }, (_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>
        <div style={{ position: "relative", flex: 1, minWidth: 0, display: "flex" }}>
          {editing ? (
            <textarea
              className="code-text"
              value={code}
              onChange={(e) => setDraft(e.target.value)}
              autoFocus
              spellCheck={false}
              aria-label="Edit code"
              style={{ minHeight: `${lineCount * 1.72 + 2.5}em` }}
            />
          ) : (
            <pre className="code-text" key={tab}>
              <code className="sh-block" dangerouslySetInnerHTML={{ __html: highlighted }} />
            </pre>
          )}
        </div>
      </div>

      {(output || status === "error") && (
        <div className="code-out">
          <div className="code-out-head">
            <span>
              <i style={{ background: status === "error" ? "var(--bad)" : "var(--good)" }} />
              output
            </span>
            <button className="code-quiet" onClick={() => { setOutput(""); setStatus("idle"); }}>
              Clear
            </button>
          </div>
          <pre style={{ color: status === "error" ? "var(--bad)" : "var(--ink)" }}>
            {output || (status === "error" ? "Error running code." : "")}
          </pre>
        </div>
      )}
    </div>
  );
}
