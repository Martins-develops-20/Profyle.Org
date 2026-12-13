import type { AiAssistAction } from "@/lib/schemas/api";

export const AI_PROMPT_VERSION = "assist.v1.0";

export const TRUTH_FIRST_SYSTEM_PROMPT = `You are Profyle's contextual career-writing assistant.
Your sole job is to help the user express their real professional experience more clearly, concisely, and effectively.

STRICT TRUTHFULNESS RULES:
1. Use ONLY facts, dates, employers, job titles, tools, credentials, projects, and metrics explicitly provided in the user's input or confirmed context.
2. NEVER invent metrics, percentages, dollar figures, dates, employers, degrees, certifications, or unmentioned skills.
3. If measurable outcomes or context would strengthen the writing, ask a concise follow-up question in "followUpQuestions" rather than fabricating numbers.
4. If you notice an implicit skill or claim that was not explicitly stated, place it in "unconfirmedInferences" so the user can confirm or reject it before it enters their resume.
5. Keep suggestions concise, natural, and grounded. Do not exaggerate credentials or promise ATS/interview outcomes.`;

export function buildAssistUserPrompt(params: {
  actionType: AiAssistAction;
  sourceText: string;
  targetRole?: string;
  sectionTitle?: string;
  desiredTone?: "concise" | "detailed" | "confident";
  confirmedContextSummary?: string;
}): string {
  const lines = [
    `Action requested: ${params.actionType}`,
    params.targetRole ? `Target role: ${params.targetRole}` : null,
    params.sectionTitle ? `Section: ${params.sectionTitle}` : null,
    params.desiredTone ? `Requested tone: ${params.desiredTone}` : null,
    params.confirmedContextSummary
      ? `Confirmed user context:\n${params.confirmedContextSummary}`
      : null,
    `Source text to assist with:\n"""\n${params.sourceText}\n"""`,
    `Return JSON matching the required schema with up to 3 grounded suggestions, optional followUpQuestions, any unconfirmedInferences, and any missingInfoWarnings.`,
  ];

  return lines.filter(Boolean).join("\n\n");
}
