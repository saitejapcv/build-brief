"use client";

import { useMemo, useState } from "react";
import type { Analysis, DecisionResult } from "@/lib/types";
import { StatusPill } from "./StatusPill";

type Segment = { text: string; ids: string[] };

function buildSegments(text: string, decisions: DecisionResult[]): Segment[] {
  const ranges = decisions
    .filter(
      (d): d is DecisionResult & { quoteStart: number; quoteEnd: number } =>
        d.quoteStart !== null && d.quoteEnd !== null && d.quoteEnd > d.quoteStart,
    )
    .map((d) => ({ start: d.quoteStart, end: d.quoteEnd, id: d.id }))
    .sort((a, b) => a.start - b.start || b.end - a.end);

  const merged: { start: number; end: number; ids: string[] }[] = [];
  for (const range of ranges) {
    const last = merged[merged.length - 1];
    if (last && range.start < last.end) {
      if (range.end <= last.end) last.ids.push(range.id);
      continue;
    }
    merged.push({ start: range.start, end: range.end, ids: [range.id] });
  }

  const segments: Segment[] = [];
  let cursor = 0;
  for (const range of merged) {
    if (range.start > cursor) segments.push({ text: text.slice(cursor, range.start), ids: [] });
    segments.push({ text: text.slice(range.start, range.end), ids: range.ids });
    cursor = range.end;
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor), ids: [] });
  return segments;
}

type Props = {
  analysis: Analysis;
  activeId: string | null;
  onSelect: (id: string) => void;
};

export function SourcePanel({ analysis, activeId, onSelect }: Props) {
  const [showFlags, setShowFlags] = useState(true);
  const segments = useMemo(
    () => buildSegments(analysis.original, analysis.decisions),
    [analysis],
  );

  const statusById = useMemo(
    () => new Map(analysis.decisions.map((d) => [d.id, d])),
    [analysis],
  );

  const flags = showFlags ? analysis.vagueFlags : [];

  return (
    <div className="flex flex-col gap-4">
      <section className="border border-rule-soft bg-paper">
        <header className="flex items-center justify-between gap-2 border-b border-rule-soft px-4 py-3">
          <h2 className="text-[1.35rem] leading-none">Original request</h2>
          <span className="mono text-[0.62rem] uppercase tracking-[0.1em] text-ink-mute">
            {analysis.stats.words} words · {analysis.stats.sentences} sentences
          </span>
        </header>

        <div className="space-y-3 px-4 py-4 font-body text-[0.95rem] leading-[1.7] text-ink whitespace-pre-wrap [overflow-wrap:anywhere]">
          {segments.map((segment, index) => {
            if (segment.ids.length === 0) {
              return <span key={index}>{segment.text}</span>;
            }
            const isActive = activeId !== null && segment.ids.includes(activeId);
            const status = statusById.get(segment.ids[0])?.status ?? "unclear";
            return (
              <button
                key={index}
                type="button"
                onClick={() => onSelect(segment.ids[0])}
                title={segment.ids
                  .map((id) => statusById.get(id)?.label ?? id)
                  .join(" · ")}
                className={`px-0.5 text-left transition-colors duration-[180ms] ${
                  isActive
                    ? "bg-tint-strong text-ink ring-1 ring-blueprint"
                    : status === "confirmed"
                      ? "bg-tint hover:bg-tint-strong"
                      : "bg-warn-fill hover:brightness-95"
                }`}
              >
                {segment.text}
              </button>
            );
          })}
        </div>

        <footer className="flex flex-wrap items-center gap-3 border-t border-rule-soft px-4 py-2 font-mono text-[0.62rem] uppercase tracking-[0.08em] text-ink-mute">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 bg-tint-strong" /> Confirmed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 bg-warn-fill ring-1 ring-warn-ink/40" /> Unclear
          </span>
          <span>Click a highlight to see the point.</span>
        </footer>
      </section>

      <section className="border border-rule-soft bg-paper">
        <header className="flex items-center justify-between gap-2 border-b border-rule-soft px-4 py-3">
          <h2 className="text-[1.35rem] leading-none">
            Vague words{" "}
            <span className="font-mono text-[0.7rem] align-middle text-ink-mute">
              ({analysis.vagueFlags.length})
            </span>
          </h2>
          <button
            type="button"
            onClick={() => setShowFlags((value) => !value)}
            className="mono text-[0.62rem] uppercase tracking-[0.1em] text-blueprint hover:underline"
          >
            {showFlags ? "Hide" : "Show"}
          </button>
        </header>
        {flags.length === 0 ? (
          <p className="px-4 py-3 font-body text-[0.82rem] text-ink-soft">
            No vague words from the list were found. Check the text yourself too.
          </p>
        ) : (
          <ul className="divide-y divide-rule-soft">
            {flags.map((flag) => (
              <li key={`${flag.start}-${flag.term}`} className="flex gap-2 px-4 py-2">
                <code className="mono mt-0.5 shrink-0 border border-warn-ink/40 bg-warn-fill px-1.5 py-0.5 text-[0.66rem] text-warn-ink">
                  {flag.term}
                </code>
                <span className="font-body text-[0.8rem] leading-[1.5] text-ink-soft">
                  {flag.reason}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="flex flex-wrap items-center gap-2">
        <StatusPill status="confirmed" />
        <span className="mono text-[0.72rem] text-ink-soft">{analysis.counts.confirmed}</span>
        <StatusPill status="unclear" />
        <span className="mono text-[0.72rem] text-ink-soft">{analysis.counts.unclear}</span>
        <StatusPill status="missing" />
        <span className="mono text-[0.72rem] text-ink-soft">{analysis.counts.missing}</span>
      </div>
    </div>
  );
}
