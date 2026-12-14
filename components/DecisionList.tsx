"use client";

import { useState } from "react";
import type { DecisionResult } from "@/lib/types";
import { CopyButton } from "./CopyButton";
import { StatusPill } from "./StatusPill";

type Props = {
  decisions: DecisionResult[];
  activeId: string | null;
  onSelect: (id: string) => void;
};

export function DecisionList({ decisions, activeId, onSelect }: Props) {
  const [filter, setFilter] = useState<"all" | "open">("all");
  const shown = filter === "all" ? decisions : decisions.filter((d) => d.status !== "confirmed");
  const openCount = decisions.filter((d) => d.status !== "confirmed").length;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex border border-rule-soft bg-paper">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`mono px-3 py-1.5 text-[0.64rem] font-medium uppercase tracking-[0.12em] transition-colors duration-[180ms] ${
              filter === "all"
                ? "bg-blueprint text-white"
                : "text-ink-soft hover:bg-tint hover:text-blueprint"
            }`}
          >
            All 13
          </button>
          <button
            type="button"
            onClick={() => setFilter("open")}
            className={`mono border-l border-rule-soft px-3 py-1.5 text-[0.64rem] font-medium uppercase tracking-[0.12em] transition-colors duration-[180ms] ${
              filter === "open"
                ? "bg-blueprint text-white"
                : "text-ink-soft hover:bg-tint hover:text-blueprint"
            }`}
          >
            Open ({openCount})
          </button>
        </div>
        <p className="mono text-[0.62rem] uppercase tracking-[0.08em] text-ink-mute">
          Fixed checklist of 13 decisions
        </p>
      </div>

      <ol className="flex flex-col gap-2">
        {shown.map((decision) => {
          const isActive = decision.id === activeId;
          const index = decisions.findIndex((d) => d.id === decision.id) + 1;
          return (
            <li key={decision.id}>
              <div
                onClick={() => onSelect(decision.id)}
                className={`cursor-pointer border bg-paper p-3.5 transition-colors duration-[180ms] ${
                  isActive
                    ? "border-blueprint shadow-[4px_4px_0_var(--color-tint-strong)]"
                    : "border-rule-soft hover:border-blueprint/60 hover:bg-tint/40"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="card-title mono text-[0.72rem] font-medium uppercase leading-[1.5] tracking-[0.08em]">
                    <span className="mr-2 text-blueprint">
                      {String(index).padStart(2, "0")}
                    </span>
                    {decision.label}
                  </h3>
                  <StatusPill status={decision.status} />
                </div>

                {decision.quote ? (
                  <blockquote className="mt-2.5 border-l-2 border-blueprint pl-3 font-body text-[0.92rem] italic leading-[1.55] text-ink">
                    “{decision.quote}”
                  </blockquote>
                ) : null}

                {decision.note ? (
                  <p className="mono mt-2 text-[0.64rem] leading-[1.6] text-ink-mute">
                    {decision.note}
                  </p>
                ) : null}

                {decision.status !== "confirmed" ? (
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-rule-soft pt-2.5">
                    <p className="font-body text-[0.78rem] leading-[1.5] text-ink-soft">
                      {decision.why}
                    </p>
                    <CopyButton text={decision.question ?? ""} label="Copy question" />
                  </div>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
