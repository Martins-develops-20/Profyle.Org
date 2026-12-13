import { NextResponse } from "next/server";
import { z } from "zod";
import {
  PageSizeSchema,
  ResumeContentV1Schema,
  ResumeDesignConfigV1Schema,
} from "./resume";

export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "QUOTA_EXCEEDED"
  | "AI_UNAVAILABLE"
  | "EXPORT_VALIDATION_FAILED"
  | "INTERNAL_ERROR";

export function apiError(
  status: number,
  code: ApiErrorCode,
  message: string,
  options?: { retryable?: boolean; details?: unknown }
) {
  return NextResponse.json(
    {
      error: {
        code,
        message,
        retryable: options?.retryable ?? false,
        details: options?.details,
      },
    },
    { status }
  );
}

export const CreateResumeInputSchema = z.object({
  title: z.string().min(1).max(140).default("Untitled Resume"),
  targetRole: z.string().max(140).optional(),
  templateId: z.string().min(1).default("modern-clarity"),
  pageSize: PageSizeSchema.default("A4"),
  creationMethod: z.enum(["ai_guided", "template", "upload"]).default("template"),
  contentJson: ResumeContentV1Schema.optional(),
  designConfig: ResumeDesignConfigV1Schema.optional(),
});

export const PatchResumeInputSchema = z.object({
  expectedRevision: z.number().int().positive(),
  title: z.string().min(1).max(140).optional(),
  targetRole: z.string().max(140).nullable().optional(),
  templateId: z.string().min(1).optional(),
  pageSize: PageSizeSchema.optional(),
  status: z.enum(["draft", "ready", "archived"]).optional(),
  contentJson: ResumeContentV1Schema.optional(),
  designConfig: ResumeDesignConfigV1Schema.optional(),
});

export const AiAssistActionSchema = z.enum([
  "draft_summary",
  "rewrite_clarity",
  "fix_grammar",
  "notes_to_bullets",
  "stronger_verbs",
  "tone_variant",
  "suggest_skills",
  "assist_follow_up",
]);

export type AiAssistAction = z.infer<typeof AiAssistActionSchema>;

export const AiAssistRequestSchema = z.object({
  resumeId: z.string().uuid(),
  actionType: AiAssistActionSchema,
  targetRole: z.string().max(140).optional(),
  sectionTitle: z.string().max(80).optional(),
  sourceText: z.string().min(1).max(6000),
  desiredTone: z.enum(["concise", "detailed", "confident"]).optional(),
  confirmedContextSummary: z.string().max(4000).optional(),
});

export const AiAssistResponseSchema = z.object({
  requestId: z.string(),
  actionType: AiAssistActionSchema,
  model: z.string(),
  promptVersion: z.string(),
  suggestions: z
    .array(
      z.object({
        id: z.string(),
        label: z.string(),
        proposedText: z.string(),
        rationale: z.string(),
      })
    )
    .max(5),
  followUpQuestions: z.array(z.string()).max(4),
  unconfirmedInferences: z
    .array(
      z.object({
        skillOrClaim: z.string(),
        reason: z.string(),
      })
    )
    .max(8),
  missingInfoWarnings: z.array(z.string()).max(5),
});

export type AiAssistResponse = z.infer<typeof AiAssistResponseSchema>;

export const ExportPdfRequestSchema = z.object({
  filename: z.string().max(120).optional(),
  pageSize: PageSizeSchema.optional(),
});
