import type { VagueFlag } from "./types";

type VagueTermSpec = { term: string; reason: string };

/**
 * Terms that hide an undecided point. Each one has a fixed reason, so the
 * flag always explains why the words are not enough to build from.
 */
export const VAGUE_TERMS: VagueTermSpec[] = [
  { term: "modern", reason: "No reference, brand or design rule is given, so the look is still open." },
  { term: "clean", reason: "The look is a matter of taste and no reference is given." },
  { term: "minimal", reason: "No amount of content, pages or elements is given." },
  { term: "minimalist", reason: "No amount of content, pages or elements is given." },
  { term: "simple", reason: "No page count, feature list or limit is given." },
  { term: "professional", reason: "No brand, reference site or standard is given." },
  { term: "sleek", reason: "No reference or design rule is given." },
  { term: "beautiful", reason: "The look is a matter of taste and no reference is given." },
  { term: "attractive", reason: "The look is a matter of taste and no reference is given." },
  { term: "nice", reason: "This does not say what the result must contain." },
  { term: "good", reason: "This does not say what the result must contain." },
  { term: "great", reason: "This does not say what the result must contain." },
  { term: "better", reason: "No target or measure for the improvement is given." },
  { term: "creative", reason: "No direction, reference or limit is given." },
  { term: "fun", reason: "The look is a matter of taste and no reference is given." },
  { term: "engaging", reason: "No measure or example of engagement is given." },
  { term: "user-friendly", reason: "No usability standard or test is given." },
  { term: "user friendly", reason: "No usability standard or test is given." },
  { term: "intuitive", reason: "No usability standard or test is given." },
  { term: "quickly", reason: "No date or duration is given, so it cannot be planned." },
  { term: "quick", reason: "No date or duration is given, so it cannot be planned." },
  { term: "fast", reason: "No speed, load time or duration is given." },
  { term: "asap", reason: "No date is given, so it cannot be planned." },
  { term: "as soon as possible", reason: "No date is given, so it cannot be planned." },
  { term: "soon", reason: "No date is given, so it cannot be planned." },
  { term: "urgent", reason: "No date is given, so it cannot be planned." },
  { term: "later", reason: "No date is given, so it cannot be planned." },
  { term: "etc", reason: "The list is left open, so its full set is unknown." },
  { term: "and so on", reason: "The list is left open, so its full set is unknown." },
  { term: "some", reason: "The amount is not stated." },
  { term: "a few", reason: "The amount is not stated." },
  { term: "several", reason: "The amount is not stated." },
  { term: "a lot", reason: "The amount is not stated." },
  { term: "more", reason: "The extra amount is not stated." },
  { term: "around", reason: "The figure is not exact." },
  { term: "approximately", reason: "The figure is not exact." },
  { term: "roughly", reason: "The figure is not exact." },
  { term: "affordable", reason: "No amount is given." },
  { term: "cheap", reason: "No amount is given." },
  { term: "reasonable", reason: "No amount or limit is given." },
  { term: "flexible", reason: "No limit is given, so the range is unknown." },
  { term: "scalable", reason: "No load, traffic or growth figure is given." },
  { term: "robust", reason: "No error, load or reliability target is given." },
  { term: "high quality", reason: "No standard or check for quality is given." },
  { term: "world-class", reason: "No reference or standard is given." },
  { term: "state of the art", reason: "No reference or standard is given." },
  { term: "best", reason: "No reference or standard is given." },
  { term: "dynamic", reason: "No behaviour or data source is given." },
  { term: "interactive", reason: "No interaction or feature is named." },
  { term: "as needed", reason: "No trigger or limit is given." },
  { term: "when needed", reason: "No trigger or limit is given." },
  { term: "tbd", reason: "The request states that this is still open." },
  { term: "to be decided", reason: "The request states that this is still open." },
  { term: "to be confirmed", reason: "The request states that this is still open." },
  { term: "not sure", reason: "The request states that this is still open." },
  { term: "whatever", reason: "No choice is made, so the range is unknown." },
  { term: "properly", reason: "No test or standard is given." },
];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function findVagueTerms(text: string): VagueFlag[] {
  const found: VagueFlag[] = [];
  for (const spec of VAGUE_TERMS) {
    const re = new RegExp(`(?<![\\w-])${escapeRegex(spec.term)}(?![\\w-])`, "gi");
    let match: RegExpExecArray | null;
    while ((match = re.exec(text)) !== null) {
      found.push({
        term: match[0].toLowerCase(),
        reason: spec.reason,
        start: match.index,
        end: match.index + match[0].length,
      });
    }
  }
  found.sort((a, b) => a.start - b.start);
  // Drop duplicates that start at the same place (e.g. "user friendly").
  return found.filter((flag, i) => i === 0 || flag.start !== found[i - 1].start);
}
