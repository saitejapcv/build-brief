"use client";

import type { Analysis, BriefField, Deliverable } from "@/lib/types";
import { buildBriefMarkdown, buildChecklistMarkdown } from "@/lib/brief";
import { CopyButton } from "./CopyButton";
import { DownloadButton } from "./DownloadButton";

type Props = {
  analysis: Analysis;
  edited: Record<string, string>;
  onChange: (key: string, value: string) => void;
  onReset: () => void;
  checked: Record<string, boolean>;
  onCheck: (item: string, value: boolean) => void;
};

export function BriefEditor({ analysis, edited, onChange, onReset, checked, onCheck }: Props) {
  const fields: BriefField[] = analysis.brief.map((field) => ({
    ...field,
    value: edited[field.key] ?? field.value,
  }));

  const markdown = buildBriefMarkdown(fields, analysis.questions, analysis);
  const checklist = buildChecklistMarkdown(analysis.deliverables);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="mono text-[0.62rem] uppercase tracking-[0.08em] text-ink-mute">
          Every field is editable
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onReset}
            className="mono border border-rule-soft px-2.5 py-1.5 text-[0.62rem] font-medium uppercase tracking-[0.1em] text-ink-soft transition-colors duration-[180ms] hover:border-blueprint hover:bg-tint hover:text-blueprint active:scale-[0.97]"
          >
            Reset edits
          </button>
          <DownloadButton text={markdown} filename="draft-brief.md" label="Download brief" />
          <CopyButton text={markdown} label="Copy full brief" />
        </div>
      </div>

      <section className="border border-rule-soft bg-paper">
        <header className="flex flex-wrap items-baseline justify-between gap-2 border-b border-rule-soft px-4 py-3">
          <h2 className="text-[1.5rem] leading-none">Draft brief</h2>
          <p className="mono text-[0.62rem] uppercase tracking-[0.08em] text-ink-mute">
            Built from the client's words · not from guesses
          </p>
        </header>

        <div className="divide-y divide-rule-soft">
          {fields.map((field) => (
            <div key={field.key} className="px-4 py-3">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor={`field-${field.key}`}
                  className="label text-[0.62rem] text-ink-soft"
                >
                  {field.label}
                </label>
                <span
                  className={`mono text-[0.58rem] uppercase tracking-[0.12em] ${
                    field.status === "confirmed" ? "text-blueprint" : "text-warn-ink"
                  }`}
                >
                  {field.status === "confirmed" ? "From quote" : "Open"}
                </span>
              </div>
              <textarea
                id={`field-${field.key}`}
                value={field.value}
                onChange={(event) => onChange(field.key, event.target.value)}
                rows={Math.min(5, Math.max(1, Math.ceil(field.value.length / 55)))}
                className={`w-full resize-y border px-3 py-2 font-body text-[0.92rem] leading-[1.6] outline-none transition-colors duration-[180ms] ${
                  field.status === "confirmed"
                    ? "border-rule-soft bg-paper text-ink focus:border-blueprint"
                    : "border-warn-ink/40 bg-warn-fill text-ink"
                }`}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="border border-rule-soft bg-paper">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-rule-soft px-4 py-3">
          <div>
            <h2 className="text-[1.5rem] leading-none">Deliverables checklist</h2>
            <p className="mono mt-1 text-[0.62rem] uppercase tracking-[0.08em] text-ink-mute">
              {analysis.deliverables.filter((item) => item.status === "to-confirm").length} item(s)
              still to confirm
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <DownloadButton
              text={checklist}
              filename="deliverables-checklist.md"
              label="Download list"
            />
            <CopyButton text={checklist} label="Copy checklist" />
          </div>
        </header>
        <ul className="divide-y divide-rule-soft">
          {analysis.deliverables.map((item: Deliverable) => (
            <li key={item.text} className="flex items-start gap-3 px-4 py-2.5">
              <input
                type="checkbox"
                checked={checked[item.text] ?? false}
                onChange={(event) => onCheck(item.text, event.target.checked)}
                className="mt-1 h-3.5 w-3.5 accent-[#3553ff]"
                aria-label={item.text}
              />
              <div className="min-w-0 flex-1">
                <p
                  className={`font-body text-[0.88rem] leading-[1.5] ${
                    checked[item.text] ? "text-ink-mute line-through" : "text-ink"
                  }`}
                >
                  {item.text}
                </p>
                {item.status === "to-confirm" ? (
                  <span className="mono text-[0.58rem] uppercase tracking-[0.12em] text-warn-ink">
                    To be confirmed
                  </span>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
