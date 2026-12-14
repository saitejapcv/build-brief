"use client";

import type { Question } from "@/lib/types";
import { buildQuestionsEmail, buildQuestionsMarkdown } from "@/lib/brief";
import { CopyButton } from "./CopyButton";

export function QuestionList({ questions }: { questions: Question[] }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="mono text-[0.62rem] uppercase tracking-[0.08em] text-ink-mute">
          Ordered by what blocks the work first
        </p>
        <div className="flex flex-wrap gap-2">
          <CopyButton
            text={buildQuestionsEmail(questions)}
            label="Copy email to client"
            primary
          />
          <CopyButton text={buildQuestionsMarkdown(questions)} label="Copy list" />
        </div>
      </div>

      {questions.length === 0 ? (
        <p className="border border-blueprint bg-tint px-4 py-3 font-body text-[0.9rem] text-ink">
          All 13 decisions are answered in the request. Send the brief and the quote list to
          confirm it.
        </p>
      ) : (
        <ol className="border border-blueprint bg-paper">
          {questions.map((question, index) => (
            <li
              key={question.decisionId}
              className={`px-4 py-3 ${index > 0 ? "border-t border-rule-soft" : ""}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <span className="mono text-[0.66rem] font-bold text-blueprint">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="mono text-[0.6rem] uppercase tracking-[0.12em] text-ink-soft">
                      {question.label}
                    </span>
                    <span
                      className={`mono text-[0.58rem] uppercase tracking-[0.12em] ${
                        question.status === "unclear" ? "text-warn-ink" : "text-fail-ink"
                      }`}
                    >
                      {question.status}
                    </span>
                  </div>
                  <p className="font-body text-[0.92rem] leading-[1.55] text-ink">
                    {question.text}
                  </p>
                </div>
                <CopyButton text={question.text} />
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
