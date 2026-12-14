"use client";

import { useEffect, useState } from "react";
import { AnalysisSchema, type Analysis } from "@/lib/types";
import { RequestForm } from "@/components/RequestForm";
import { ResultView } from "@/components/ResultView";

const STORAGE_KEY = "briefready:session:v1";

type Saved = {
  text: string;
  analysis: Analysis;
  edited: Record<string, string>;
  checked?: Record<string, boolean>;
};

export default function Page() {
  const [text, setText] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [edited, setEdited] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Restore the last session on this browser only.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as Saved;
      if (typeof saved.text === "string") setText(saved.text);
      const parsed = AnalysisSchema.safeParse(saved.analysis);
      if (parsed.success) {
        setAnalysis(parsed.data);
        setEdited(saved.edited ?? {});
        setChecked(saved.checked ?? {});
      }
    } catch {
      /* a broken saved session must not stop the app */
    }
  }, []);

  useEffect(() => {
    if (!analysis) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ text, analysis, edited, checked } satisfies Saved),
      );
    } catch {
      /* storage may be full or blocked; the app still works */
    }
  }, [text, analysis, edited, checked]);

  async function handleAnalyze() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(payload.error ?? "The review could not be built. Try again.");
      }
      const parsed = AnalysisSchema.parse(payload);
      setAnalysis(parsed);
      setEdited(Object.fromEntries(parsed.brief.map((field) => [field.key, field.value])));
      setChecked({});
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    if (!analysis) return;
    setEdited(Object.fromEntries(analysis.brief.map((field) => [field.key, field.value])));
  }

  return (
    <div className="min-h-full">
      <div className="border-b border-blueprint/40 bg-blueprint text-white">
        <div className="mx-auto flex max-w-[1200px] items-center justify-center gap-2.5 px-4 py-1.5 sm:gap-3 sm:px-8">
          <span className="mono shrink-0 border border-white/70 px-1 py-0.5 text-[0.55rem] font-medium uppercase tracking-[0.14em]">
            Round 2
          </span>
          <p className="mono text-center text-[0.58rem] uppercase leading-[1.5] tracking-[0.1em] text-white/90">
            13 fixed decisions · every quote checked in code · no account needed
          </p>
        </div>
      </div>

      <header className="sticky top-0 z-20 border-b border-rule-soft bg-paper/95 backdrop-blur-[10px]">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-8">
          <div className="flex items-center gap-2.5">
            <span aria-hidden className="h-2.5 w-2.5 shrink-0 bg-blueprint" />
            <span className="font-display text-[1.6rem] uppercase leading-none tracking-[0.04em] text-ink">
              BriefReady
            </span>
            <span className="hidden font-mono text-[0.6rem] uppercase tracking-[0.1em] text-ink-mute sm:inline">
              / brief review
            </span>
          </div>
          <p className="mono hidden text-[0.58rem] uppercase leading-[1.6] tracking-[0.1em] text-ink-soft sm:block">
            No account · text not stored · rules in code
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-4 py-6 sm:px-8 lg:py-8">
        {analysis ? (
          <ResultView
            analysis={analysis}
            edited={edited}
            checked={checked}
            onChange={(key, value) => setEdited((current) => ({ ...current, [key]: value }))}
            onCheck={(item, value) =>
              setChecked((current) => ({ ...current, [item]: value }))
            }
            onReset={handleReset}
            onNewRequest={() => {
              setAnalysis(null);
              setError(null);
              window.scrollTo({ top: 0 });
            }}
          />
        ) : (
          <div className="flex flex-col gap-6">
            <div>
              <p className="mono text-[0.64rem] uppercase tracking-[0.16em] text-blueprint">
                Brief review · step 01
              </p>
              <h1 className="mt-2 max-w-3xl text-[clamp(1.9rem,5vw,3.2rem)]">
                Separate what the client said from what is still open
              </h1>
              <p className="mt-3 max-w-2xl font-body text-[1rem] leading-[1.62] text-ink-soft">
                Paste one project request. BriefReady marks 13 key decisions as Confirmed,
                Unclear or Missing, quotes the original words, and turns every gap into a
                question you can send today.
              </p>
            </div>
            <div className="border-t border-blueprint/40 pt-5">
              <RequestForm
                text={text}
                onTextChange={setText}
                onSubmit={handleAnalyze}
                loading={loading}
                error={error}
              />
            </div>
          </div>
        )}
      </main>

      <footer className="mt-4 border-t border-rule-soft">
        <div className="mx-auto max-w-[1200px] px-4 py-5 sm:px-8">
          <p className="mono max-w-3xl text-[0.62rem] uppercase leading-[1.8] tracking-[0.08em] text-ink-mute">
            Draft output. A person must review it before it goes to a client. This build uses
            fixed rules and a fixed 13-decision checklist, so the same text always gives the
            same result. It checks pasted text only. It cannot judge price or feasibility.
          </p>
        </div>
      </footer>
    </div>
  );
}
