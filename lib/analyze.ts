import { DECISIONS } from "./decisions";
import { findVagueTerms } from "./vague";
import { buildBrief, buildDeliverables } from "./brief";
import {
  AnalysisSchema,
  type Analysis,
  type DecisionResult,
  type Question,
  type Status,
  type VagueFlag,
} from "./types";

type Sentence = { text: string; start: number; end: number };

/** Split the text into sentences and keep the exact offset of each one. */
export function splitSentences(text: string): Sentence[] {
  const out: Sentence[] = [];

  const push = (line: string, from: number, to: number, lineStart: number) => {
    const raw = line.slice(from, to);
    const trimmed = raw.trim();
    if (trimmed.length < 2) return;
    const lead = from + (raw.length - raw.trimStart().length);
    out.push({
      text: trimmed,
      start: lineStart + lead,
      end: lineStart + lead + trimmed.length,
    });
  };

  let lineStart = 0;
  for (const line of text.split("\n")) {
    // A sentence ends at . ! ? only when a space or the line end follows, so an
    // address such as orders@bakery.example stays inside one sentence.
    const boundary = /[.!?]+(?=\s|$)/g;
    let from = 0;
    let match: RegExpExecArray | null;
    while ((match = boundary.exec(line)) !== null) {
      const to = match.index + match[0].length;
      push(line, from, to, lineStart);
      from = to;
    }
    push(line, from, line.length, lineStart);
    lineStart += line.length + 1;
  }

  return out.flatMap(splitLongSentence);
}

/** A long run-on line gives a useless quote. Cut it at commas, then at "and". */
const MAX_QUOTE_CHARS = 110;

function resegment(sentence: Sentence, boundary: RegExp): Sentence[] {
  const chunks = sentence.text.split(boundary).filter((chunk) => chunk.trim().length >= 2);
  const parts: Sentence[] = [];
  let cursor = 0;
  for (const chunk of chunks) {
    const index = sentence.text.indexOf(chunk, cursor);
    if (index < 0) continue;
    let lead = index + (chunk.length - chunk.trimStart().length);
    let trimmed = chunk.trim();
    // A clause cut at "and" starts with a joining word; drop it from the quote.
    const joiner = trimmed.match(/^(?:and|but|also|plus)\s+/i);
    if (joiner && trimmed.length - joiner[0].length >= 15) {
      lead += joiner[0].length;
      trimmed = trimmed.slice(joiner[0].length);
    }
    parts.push({
      text: trimmed,
      start: sentence.start + lead,
      end: sentence.start + lead + trimmed.length,
    });
    cursor = index + chunk.length;
  }
  return parts;
}

function splitLongSentence(sentence: Sentence): Sentence[] {
  if (sentence.text.length < MAX_QUOTE_CHARS) return [sentence];
  const clauses = resegment(sentence, /(?<=,|;)\s+/);
  const result: Sentence[] = [];
  for (const clause of clauses.length > 1 ? clauses : [sentence]) {
    if (clause.text.length >= MAX_QUOTE_CHARS) {
      const parts = resegment(clause, /\s+(?=and\b)/i);
      result.push(...(parts.length > 1 ? parts : [clause]));
    } else {
      result.push(clause);
    }
  }
  return result;
}

function countMatches(patterns: RegExp[], text: string): number {
  return patterns.reduce((total, re) => total + (re.test(text) ? 1 : 0), 0);
}

function cleanValue(sentence: string): string {
  return sentence.trim().replace(/[.!?]+$/, "").trim();
}

function truncate(value: string, limit = 140): string {
  if (value.length <= limit) return value;
  return `${value.slice(0, limit - 1).trimEnd()}…`;
}

/** Main pipeline: clean, split, pre-check, match decisions, verify quotes, build brief. */
export function analyze(rawInput: string): Analysis {
  const original = rawInput.replace(/\r\n?/g, "\n").trim();
  const sentences = splitSentences(original);
  const vagueFlags = findVagueTerms(original);

  const decisions: DecisionResult[] = DECISIONS.map((spec) => {
    const flagsIn = (sentence: Sentence): VagueFlag[] =>
      vagueFlags.filter((flag) => flag.start >= sentence.start && flag.end <= sentence.end);

    const hits = sentences.filter((sentence) =>
      spec.patterns.some((pattern) => pattern.test(sentence.text)),
    );

    let status: Status = "missing";
    let chosen: Sentence | null = null;
    let note: string | null = null;

    if (hits.length > 0) {
      const scored = hits
        .map((sentence) => ({
          sentence,
          concrete: countMatches(spec.concrete, sentence.text),
          vague: flagsIn(sentence).length,
        }))
        .sort(
          (a, b) =>
            b.concrete - a.concrete ||
            a.vague - b.vague ||
            a.sentence.start - b.sentence.start,
        );

      const withConcrete = scored.find((item) => item.concrete > 0);
      const cleanConcrete = scored.find((item) => item.concrete > 0 && item.vague === 0);
      const withVague = scored.find((item) => item.vague > 0);

      if (cleanConcrete) {
        status = "confirmed";
        chosen = cleanConcrete.sentence;
      } else if (withConcrete && withVague) {
        // A figure or date is present, but a vague word leaves it open.
        status = "unclear";
        chosen = withVague.sentence;
        const terms = flagsIn(chosen);
        note = `Gives a detail, but ${terms
          .map((term) => `“${term.term}”`)
          .join(", ")} leaves it open. ${terms[0]?.reason ?? ""}`.trim();
      } else if (!spec.requireConcrete && !withVague) {
        status = "confirmed";
        chosen = scored[0].sentence;
      } else {
        status = "unclear";
        chosen = (withVague ?? scored[0]).sentence;
        const terms = flagsIn(chosen);
        note =
          terms.length > 0
            ? `Uses ${terms
                .map((term) => `“${term.term}”`)
                .join(", ")}. ${terms[0].reason}`
            : "The request mentions this, but gives no detail that work can start from.";
      }
    } else {
      note = "The request does not mention this at all.";
    }

    // Verify the quote against the original text before it is used anywhere.
    let quote: string | null = null;
    let quoteStart: number | null = null;
    let quoteEnd: number | null = null;
    if (chosen) {
      const index = original.indexOf(chosen.text);
      if (index >= 0) {
        quote = chosen.text;
        quoteStart = index;
        quoteEnd = index + chosen.text.length;
      } else {
        status = "missing";
        note = "The quoted text could not be found in the request, so this point is left open.";
      }
    }

    const question =
      status === "confirmed"
        ? null
        : status === "unclear" && quote
          ? `You wrote: “${truncate(quote, 90)}”. ${spec.missingQuestion}`
          : spec.missingQuestion;

    return {
      id: spec.id,
      label: spec.label,
      priority: spec.priority,
      status,
      value: status === "confirmed" && quote ? cleanValue(quote) : "To be confirmed",
      quote,
      quoteStart,
      quoteEnd,
      note,
      why: spec.why,
      question,
    };
  });

  const counts = {
    confirmed: decisions.filter((d) => d.status === "confirmed").length,
    unclear: decisions.filter((d) => d.status === "unclear").length,
    missing: decisions.filter((d) => d.status === "missing").length,
  };

  const questions: Question[] = decisions
    .filter((decision) => decision.status !== "confirmed" && decision.question)
    .sort((a, b) => a.priority - b.priority)
    .map((decision) => ({
      decisionId: decision.id,
      label: decision.label,
      text: decision.question as string,
      status: decision.status,
      priority: decision.priority,
    }));

  return AnalysisSchema.parse({
    original,
    stats: {
      words: original.split(/\s+/).filter(Boolean).length,
      sentences: sentences.length,
    },
    counts,
    decisions,
    brief: buildBrief(decisions),
    deliverables: buildDeliverables(decisions),
    questions,
    vagueFlags,
  });
}
