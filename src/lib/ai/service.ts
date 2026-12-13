import crypto from "node:crypto";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import {
  AiAssistRequestSchema,
  AiAssistResponseSchema,
  type AiAssistResponse,
} from "@/lib/schemas/api";
import {
  AI_PROMPT_VERSION,
  TRUTH_FIRST_SYSTEM_PROMPT,
  buildAssistUserPrompt,
} from "./prompts";

const ModelOutputSchema = z.object({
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

const MODEL_OUTPUT_JSON_SCHEMA = {
  type: "object",
  properties: {
    suggestions: {
      type: "array",
      maxItems: 5,
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          label: { type: "string" },
          proposedText: { type: "string" },
          rationale: { type: "string" },
        },
        required: ["id", "label", "proposedText", "rationale"],
      },
    },
    followUpQuestions: {
      type: "array",
      maxItems: 4,
      items: { type: "string" },
    },
    unconfirmedInferences: {
      type: "array",
      maxItems: 8,
      items: {
        type: "object",
        properties: {
          skillOrClaim: { type: "string" },
          reason: { type: "string" },
        },
        required: ["skillOrClaim", "reason"],
      },
    },
    missingInfoWarnings: {
      type: "array",
      maxItems: 5,
      items: { type: "string" },
    },
  },
  required: [
    "suggestions",
    "followUpQuestions",
    "unconfirmedInferences",
    "missingInfoWarnings",
  ],
} as const;

export const DEFAULT_GEMINI_MODEL = "gemini-4-hydrogen";

export async function runContextualAiAssist(
  input: z.infer<typeof AiAssistRequestSchema>
): Promise<{
  response: AiAssistResponse;
  usage: { inputTokens: number; outputTokens: number };
}> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }

  const model = process.env.GEMINI_MODEL_ASSIST || DEFAULT_GEMINI_MODEL;
  const ai = new GoogleGenAI({ apiKey });

  const result = await ai.models.generateContent({
    model,
    contents: buildAssistUserPrompt({
      actionType: input.actionType,
      sourceText: input.sourceText,
      targetRole: input.targetRole,
      sectionTitle: input.sectionTitle,
      desiredTone: input.desiredTone,
      confirmedContextSummary: input.confirmedContextSummary,
    }),
    config: {
      systemInstruction: TRUTH_FIRST_SYSTEM_PROMPT,
      temperature: 0.3,
      responseMimeType: "application/json",
      responseJsonSchema: MODEL_OUTPUT_JSON_SCHEMA,
      httpOptions: { timeout: 20_000 },
    },
  });

  if (!result.text) {
    throw new Error("Gemini returned an empty structured response.");
  }

  const parsedJson = JSON.parse(result.text);
  const parsed = ModelOutputSchema.parse(parsedJson);

  const response = AiAssistResponseSchema.parse({
    requestId: crypto.randomUUID(),
    actionType: input.actionType,
    model,
    promptVersion: AI_PROMPT_VERSION,
    ...parsed,
  });

  return {
    response,
    usage: {
      inputTokens: result.usageMetadata?.promptTokenCount ?? 0,
      outputTokens: result.usageMetadata?.candidatesTokenCount ?? 0,
    },
  };
}
