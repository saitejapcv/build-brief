"use client";

import { SAMPLES } from "@/lib/samples";

type Props = {
  text: string;
  onTextChange: (value: string) => void;
  onSubmit: () => void;
  loading: boolean;
  error: string | null;
};

export function RequestForm({ text, onTextChange, onSubmit, loading, error }: Props) {
  const tooShort = text.trim().length < 20;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section className="border border-rule-soft bg-paper">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule-soft px-4 py-3">
          <h2 className="text-[1.5rem] leading-none">01 · Paste the request</h2>
          <span className="mono text-[0.62rem] uppercase tracking-[0.1em] text-ink-mute">
            {text.trim().length.toLocaleString()} / 20,000
          </span>
        </div>

        <div className="px-4 pt-4">
          <textarea
            value={text}
            onChange={(event) => onTextChange(event.target.value.slice(0, 20000))}
            onKeyDown={(event) => {
              if ((event.metaKey || event.ctrlKey) && event.key === "Enter") onSubmit();
            }}
            rows={12}
            placeholder={
              "Example: We need a modern website for our startup, built quickly. Something clean and professional that looks good on mobile. We'll share the content later. What will it cost?"
            }
            className="min-h-[220px] w-full resize-y border border-rule-soft bg-surface px-3.5 py-3 font-body text-[0.95rem] leading-[1.6] text-ink outline-none transition-colors duration-[180ms] placeholder:text-ink-mute focus:border-blueprint focus:bg-paper"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-4 pb-4 pt-3">
          <p className="mono text-[0.6rem] uppercase leading-[1.6] tracking-[0.08em] text-ink-mute">
            ⌘/Ctrl + Enter to review · do not paste secrets
          </p>
          <button
            type="button"
            onClick={onSubmit}
            disabled={loading || tooShort}
            className="mono inline-flex items-center gap-2 border border-blueprint bg-blueprint px-4 py-2.5 text-[0.68rem] font-medium uppercase tracking-[0.12em] text-white transition-colors duration-[180ms] hover:border-blueprint-hover hover:bg-blueprint-hover active:scale-[0.97] disabled:cursor-not-allowed disabled:border-rule-soft disabled:bg-surface disabled:text-ink-mute"
          >
            {loading ? "Reviewing…" : "Review request →"}
          </button>
        </div>

        {error ? (
          <p className="mx-4 mb-4 border border-fail-ink/50 bg-fail-fill px-3 py-2 font-body text-[0.85rem] text-fail-ink">
            {error}
          </p>
        ) : null}
      </section>

      <aside className="flex flex-col gap-4">
        <section className="border border-rule-soft bg-paper">
          <header className="border-b border-rule-soft px-4 py-3">
            <h2 className="text-[1.35rem] leading-none">Sample requests</h2>
            <p className="mono mt-1 text-[0.6rem] uppercase tracking-[0.08em] text-ink-mute">
              One vague · one half-detailed · one detailed
            </p>
          </header>
          <div className="flex flex-col divide-y divide-rule-soft">
            {SAMPLES.map((sample) => (
              <button
                key={sample.name}
                type="button"
                onClick={() => onTextChange(sample.text)}
                className="px-4 py-2.5 text-left transition-colors duration-[180ms] hover:bg-tint"
              >
                <span className="mono block text-[0.66rem] font-medium uppercase tracking-[0.1em] text-blueprint">
                  {sample.name}
                </span>
                <span className="mt-0.5 block font-body text-[0.78rem] leading-[1.5] text-ink-soft">
                  {sample.note}
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="border border-blueprint bg-paper p-4">
          <h2 className="mono mb-2.5 flex items-center gap-1.5 text-[0.64rem] font-bold uppercase tracking-[0.14em] text-blueprint">
            <span aria-hidden className="h-1.5 w-1.5 bg-blueprint" />
            What you get
          </h2>
          <ul className="space-y-2.5">
            {[
              ["13 fixed decisions", "marked Confirmed, Unclear or Missing. Each quote is checked against your text."],
              ["A draft brief", "you can edit, with “To be confirmed” wherever the request is silent."],
              ["A deliverables checklist", "built only from confirmed points."],
              ["Prioritised questions", "ready to copy into chat or email."],
            ].map(([head, body]) => (
              <li key={head} className="flex gap-2">
                <span aria-hidden className="mt-[0.5rem] h-1.5 w-1.5 shrink-0 bg-blueprint" />
                <span className="font-body text-[0.82rem] leading-[1.5] text-ink-soft">
                  <span className="font-semibold text-ink">{head}</span> {body}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </aside>
    </div>
  );
}
