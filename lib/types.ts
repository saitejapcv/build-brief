import { z } from "zod";

export const StatusSchema = z.enum(["confirmed", "unclear", "missing"]);
export type Status = z.infer<typeof StatusSchema>;

export const VagueFlagSchema = z.object({
  term: z.string(),
  reason: z.string(),
  start: z.number().int(),
  end: z.number().int(),
});
export type VagueFlag = z.infer<typeof VagueFlagSchema>;

export const DecisionResultSchema = z.object({
  id: z.string(),
  label: z.string(),
  priority: z.number().int(),
  status: StatusSchema,
  value: z.string(),
  quote: z.string().nullable(),
  quoteStart: z.number().int().nullable(),
  quoteEnd: z.number().int().nullable(),
  note: z.string().nullable(),
  why: z.string(),
  question: z.string().nullable(),
});
export type DecisionResult = z.infer<typeof DecisionResultSchema>;

export const BriefFieldSchema = z.object({
  key: z.string(),
  label: z.string(),
  value: z.string(),
  status: StatusSchema,
});
export type BriefField = z.infer<typeof BriefFieldSchema>;

export const DeliverableSchema = z.object({
  text: z.string(),
  status: z.enum(["confirmed", "to-confirm"]),
  source: z.string().nullable(),
});
export type Deliverable = z.infer<typeof DeliverableSchema>;

export const QuestionSchema = z.object({
  decisionId: z.string(),
  label: z.string(),
  text: z.string(),
  status: StatusSchema,
  priority: z.number().int(),
});
export type Question = z.infer<typeof QuestionSchema>;

export const AnalysisSchema = z.object({
  original: z.string(),
  stats: z.object({
    words: z.number().int(),
    sentences: z.number().int(),
  }),
  counts: z.object({
    confirmed: z.number().int(),
    unclear: z.number().int(),
    missing: z.number().int(),
  }),
  decisions: z.array(DecisionResultSchema),
  brief: z.array(BriefFieldSchema),
  deliverables: z.array(DeliverableSchema),
  questions: z.array(QuestionSchema),
  vagueFlags: z.array(VagueFlagSchema),
});
export type Analysis = z.infer<typeof AnalysisSchema>;
