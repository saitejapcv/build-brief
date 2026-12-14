import { describe, expect, it } from "vitest";
import { analyze, splitSentences } from "../lib/analyze";
import { SAMPLES } from "../lib/samples";

const VAGUE = SAMPLES.find((s) => s.name === "Vague request")!.text;
const DETAILED = SAMPLES.find((s) => s.name === "Detailed request")!.text;

describe("splitSentences", () => {
  it("keeps offsets that point at the exact text", () => {
    const text = "Build a site. It must be fast!";
    for (const sentence of splitSentences(text)) {
      expect(text.slice(sentence.start, sentence.end)).toBe(sentence.text);
    }
  });
});

describe("analyze", () => {
  it("covers the fixed checklist of 13 decisions", () => {
    const analysis = analyze(VAGUE);
    expect(analysis.decisions).toHaveLength(13);
    expect(analysis.brief).toHaveLength(13);
    expect(analysis.counts.confirmed + analysis.counts.unclear + analysis.counts.missing).toBe(13);
  });

  it("grounds every quote in the original text", () => {
    for (const sample of SAMPLES) {
      const analysis = analyze(sample.text);
      for (const decision of analysis.decisions) {
        if (decision.quote === null) continue;
        expect(analysis.original).toContain(decision.quote);
        expect(analysis.original.slice(decision.quoteStart!, decision.quoteEnd!)).toBe(
          decision.quote,
        );
      }
    }
  });

  it("never fills an unconfirmed brief field", () => {
    const analysis = analyze(VAGUE);
    for (const field of analysis.brief) {
      if (field.status !== "confirmed") expect(field.value).toBe("To be confirmed");
    }
  });

  it("marks the vague request as open on scope, deadline and budget", () => {
    const analysis = analyze(VAGUE);
    const get = (id: string) => analysis.decisions.find((d) => d.id === id)!;
    expect(get("scope").status).toBe("unclear");
    expect(get("deadline").status).toBe("unclear");
    expect(get("budget").status).toBe("unclear");
    expect(get("done").status).toBe("missing");
    expect(analysis.vagueFlags.map((f) => f.term)).toContain("modern");
    expect(analysis.vagueFlags.map((f) => f.term)).toContain("quickly");
  });

  it("confirms the stated points of the detailed request", () => {
    const analysis = analyze(DETAILED);
    const get = (id: string) => analysis.decisions.find((d) => d.id === id)!;
    expect(get("scope").status).toBe("confirmed");
    expect(get("scope").value).toContain("5-page");
    expect(get("deadline").status).toBe("confirmed");
    expect(get("budget").status).toBe("confirmed");
    expect(get("features").status).toBe("confirmed");
    expect(get("content").status).toBe("confirmed");
    expect(get("deliverables").status).toBe("confirmed");
    expect(get("done").status).not.toBe("confirmed");
  });

  it("returns questions in priority order and only for open points", () => {
    const analysis = analyze(VAGUE);
    expect(analysis.questions.length).toBeGreaterThan(0);
    const priorities = analysis.questions.map((q) => q.priority);
    expect([...priorities].sort((a, b) => a - b)).toEqual(priorities);
    for (const question of analysis.questions) {
      const decision = analysis.decisions.find((d) => d.id === question.decisionId)!;
      expect(decision.status).not.toBe("confirmed");
    }
  });

  it("reads a budget written as a bare number", () => {
    const analysis = analyze("We need a 3-page site. Budget 50k. I will pay 40,000.");
    expect(analysis.decisions.find((d) => d.id === "budget")!.status).toBe("confirmed");
  });

  it("treats a named site as a design reference", () => {
    const analysis = analyze("I want a site like Airbnb but simpler. It needs two pages.");
    const design = analysis.decisions.find((d) => d.id === "design")!;
    expect(design.status).toBe("confirmed");
    expect(design.quote).toContain("like Airbnb");
  });

  it("cuts a long run-on line into a usable quote", () => {
    const text =
      "we need a website with a booking form and a gallery we will provide the photos budget 30000 need it in 3 weeks";
    const analysis = analyze(text);
    for (const decision of analysis.decisions) {
      if (decision.quote === null) continue;
      expect(decision.quote.length).toBeLessThan(text.length);
      expect(text.slice(decision.quoteStart!, decision.quoteEnd!)).toBe(decision.quote);
    }
  });

  it("builds a checklist with open items marked", () => {
    const analysis = analyze(VAGUE);
    expect(analysis.deliverables.some((item) => item.status === "to-confirm")).toBe(true);
  });
});
