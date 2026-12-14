import type { BriefField, DecisionResult, Deliverable, Question, Status } from "./types";

const BRIEF_ORDER = [
  "scope",
  "features",
  "content",
  "deadline",
  "done",
  "budget",
  "audience",
  "design",
  "platform",
  "hosting",
  "revisions",
  "deliverables",
  "support",
];

const BRIEF_LABELS: Record<string, string> = {
  scope: "Scope (what is built)",
  features: "Core features",
  content: "Content and assets",
  deadline: "Deadline",
  done: "Definition of done",
  budget: "Budget and payment",
  audience: "Audience",
  design: "Design direction",
  platform: "Platform and technology",
  hosting: "Hosting and domain",
  revisions: "Feedback and revisions",
  deliverables: "Deliverables and handover",
  support: "Support after launch",
};

/** The brief is built from the template, never from free text. */
export function buildBrief(decisions: DecisionResult[]): BriefField[] {
  return BRIEF_ORDER.map((key) => {
    const decision = decisions.find((item) => item.id === key);
    return {
      key,
      label: BRIEF_LABELS[key] ?? key,
      value: decision?.status === "confirmed" ? decision.value : "To be confirmed",
      status: decision?.status ?? ("missing" as Status),
    };
  });
}

/** The checklist only shows items the request supports, plus the open ones. */
export function buildDeliverables(decisions: DecisionResult[]): Deliverable[] {
  const byId = new Map(decisions.map((decision) => [decision.id, decision]));
  const items: Deliverable[] = [];

  const scope = byId.get("scope");
  if (scope?.status === "confirmed") {
    items.push({ text: `Pages and screens: ${scope.value}`, status: "confirmed", source: scope.id });
  }

  const features = byId.get("features");
  if (features?.status === "confirmed") {
    items.push({ text: `Working features: ${features.value}`, status: "confirmed", source: features.id });
  } else {
    items.push({
      text: "Feature list agreed in writing (no feature confirmed in the request)",
      status: "to-confirm",
      source: null,
    });
  }

  const design = byId.get("design");
  if (design?.status === "confirmed") {
    items.push({ text: `Design to match: ${design.value}`, status: "confirmed", source: design.id });
  }

  const content = byId.get("content");
  if (content?.status === "confirmed") {
    items.push({ text: `Content supplied by the client: ${content.value}`, status: "confirmed", source: content.id });
  } else {
    items.push({
      text: "Content pack received (text, images, logo)",
      status: "to-confirm",
      source: null,
    });
  }

  const handover = byId.get("deliverables");
  if (handover?.status === "confirmed") {
    items.push({ text: `Handover: ${handover.value}`, status: "confirmed", source: handover.id });
  } else {
    items.push({
      text: "Handover agreed: source files, accounts and access",
      status: "to-confirm",
      source: null,
    });
  }

  const done = byId.get("done");
  items.push({
    text: "Client sign-off against the definition of done",
    status: done?.status === "confirmed" ? "confirmed" : "to-confirm",
    source: done?.status === "confirmed" ? done.id : null,
  });

  return items;
}

export function buildBriefMarkdown(
  fields: BriefField[],
  questions: Question[],
  analysis: { original: string; decisions: DecisionResult[] },
): string {
  const lines: string[] = [];
  lines.push("# Project brief (draft)");
  lines.push("");
  lines.push(
    "> Built from the client's own words. Items marked \"To be confirmed\" are still open. Check every one before you quote or start.",
  );
  lines.push("");

  for (const field of fields) {
    lines.push(`## ${field.label}`);
    lines.push(field.value.trim() === "" ? "To be confirmed" : field.value.trim());
    lines.push("");
  }

  lines.push("## Quotes from the original request");
  const quoted = analysis.decisions.filter((decision) => decision.quote);
  if (quoted.length === 0) {
    lines.push("- No usable quote found.");
  } else {
    for (const decision of quoted) {
      lines.push(`- **${decision.label}** — "${decision.quote}"`);
    }
  }
  lines.push("");

  lines.push("## Questions for the client");
  if (questions.length === 0) {
    lines.push("All 13 decisions are answered in the request.");
  } else {
    questions.forEach((question, index) => {
      lines.push(`${index + 1}. ${question.text}`);
    });
  }
  lines.push("");
  lines.push("## Original request");
  lines.push("> " + analysis.original.split("\n").join("\n> "));
  lines.push("");

  return lines.join("\n");
}

export function buildQuestionsMarkdown(questions: Question[]): string {
  if (questions.length === 0) return "All 13 decisions are answered in the request.";
  return questions
    .map((question, index) => `${index + 1}. ${question.text}`)
    .join("\n");
}

export function buildQuestionsEmail(questions: Question[]): string {
  const lines: string[] = [];
  lines.push("Hi,");
  lines.push("");
  lines.push(
    "Thank you for the request. I have read it and started a draft brief. Before I can send a price and a plan, I need clear answers on these points:",
  );
  lines.push("");
  if (questions.length === 0) {
    lines.push(
      "Nothing is missing: every point of the brief is answered in your request. I will send the draft brief so you can confirm it.",
    );
  } else {
    questions.forEach((question, index) => {
      lines.push(`${index + 1}. ${question.text}`);
    });
  }
  lines.push("");
  lines.push("When I have these answers, I will send the full brief and the price.");
  lines.push("");
  lines.push("Thanks,");
  return lines.join("\n");
}

export function buildChecklistMarkdown(items: Deliverable[]): string {
  return items
    .map((item) => `- [ ] ${item.text}${item.status === "to-confirm" ? " (to be confirmed)" : ""}`)
    .join("\n");
}
