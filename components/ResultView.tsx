"use client";

import { useState } from "react";
import type { Analysis } from "@/lib/types";
import { BriefEditor } from "./BriefEditor";
import { DecisionList } from "./DecisionList";
import { QuestionList } from "./QuestionList";
import { SourcePanel } from "./SourcePanel";

type Tab = "review" | "brief" | "questions";

type Props = {
  analysis: Analysis;
  edited: Record<string, string>;
  checked: Record<string, boolean>;
  onChange: (key: string, value: string) => void;
  onCheck: (item: string, value: boolean) => void;
  onReset: () => void;
  onNewRequest: () => void;
};

const TABS: { id: Tab; label: string }[] = [
  { id: "review", label: "Review" },
  { id: "brief", label: "Brief & checklist" },
  { id: "questions", label: "Questions" },
];

export function ResultView({
  analysis,
  edited,
  checked,
  onChange,
  onCheck,
  onReset,
  onNewRequest,
}: Props) {
  const [tab, setTab] = useState<Tab>("review");
  const [activeId, setActiveId] = useState<string | null>(null);

  const badge = (id: Tab): number | null =>
    id === "questions" ? analysis.questions.length : id === "review" ? 13 : null;

  const total = analysis.decisions.length;
  const confirmed = analysis.counts.confirmed;
  const ready = confirmed === total;

  return (
    <div className="flex flex-col gap-5">
      <section className="border border-rule-soft bg-paper px-4 py-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="mono text-[0.62rem] uppercase tracking-[0.12em] text-ink-soft">
            Readiness ·{" "}
            <span className="text-blueprint">
              {confirmed} of {total} decisions confirmed
            </span>
          </p>
          <p className="mono text-[0.58rem] uppercase tracking-[0.08em] text-ink-mute">
            {ready
              ? "Ready to send · all answers are in the request"
              : `${analysis.questions.length} question(s) still open`}
          </p>
        </div>
        <div className="mt-2 flex gap-1" role="img" aria-label={`${confirmed} of ${total} confirmed`}>
          {analysis.decisions.map((decision) => (
            <span
              key={decision.id}
              title={`${decision.label}: ${decision.status}`}
              className={`h-2 flex-1 ${
                decision.status === "confirmed"
                  ? "bg-blueprint"
                  : decision.status === "unclear"
                    ? "bg-warn-ink"
                    : "border border-rule-soft bg-surface"
              }`}
            />
          ))}
        </div>
      </section>
      <div className="flex flex-wrap items-stretch justify-between gap-3 border-y border-rule-soft py-2.5">
        <p className="mono self-center text-[0.64rem] uppercase leading-[1.6] tracking-[0.1em] text-ink-soft">
          <span className="text-blueprint">
            {String(analysis.counts.confirmed).padStart(2, "0")} confirmed
          </span>{" "}
          · {String(analysis.counts.unclear).padStart(2, "0")} unclear ·{" "}
          {String(analysis.counts.missing).padStart(2, "0")} missing ·{" "}
          {String(analysis.questions.length).padStart(2, "0")} questions
        </p>
        <button
          type="button"
          onClick={onNewRequest}
          className="mono border border-rule-soft bg-paper px-3 py-1.5 text-[0.62rem] font-medium uppercase tracking-[0.1em] text-ink-soft transition-colors duration-[180ms] hover:border-blueprint hover:bg-tint hover:text-blueprint active:scale-[0.97]"
        >
          New request
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,430px)_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-[80px] lg:self-start">
          <SourcePanel analysis={analysis} activeId={activeId} onSelect={setActiveId} />
        </div>

        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap border border-rule-soft bg-paper">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`mono flex items-baseline gap-1.5 px-3 py-2 text-[0.66rem] font-medium uppercase tracking-[0.1em] transition-colors duration-[180ms] ${
                  item.id !== TABS[0].id ? "border-l border-rule-soft" : ""
                } ${
                  tab === item.id
                    ? "bg-blueprint text-white"
                    : "text-ink-soft hover:bg-tint hover:text-blueprint"
                }`}
              >
                {item.label}
                {badge(item.id) !== null ? (
                  <span
                    className={`text-[0.58rem] ${
                      tab === item.id ? "text-white/70" : "text-ink-mute"
                    }`}
                  >
                    {badge(item.id)}
                  </span>
                ) : null}
              </button>
            ))}
          </div>

          {tab === "review" ? (
            <DecisionList
              decisions={analysis.decisions}
              activeId={activeId}
              onSelect={setActiveId}
            />
          ) : null}
          {tab === "brief" ? (
            <BriefEditor
              analysis={analysis}
              edited={edited}
              onChange={onChange}
              checked={checked}
              onCheck={onCheck}
              onReset={onReset}
            />
          ) : null}
          {tab === "questions" ? <QuestionList questions={analysis.questions} /> : null}
        </div>
      </div>
    </div>
  );
}
