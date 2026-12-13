import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AiAssistRequestSchema, apiError } from "@/lib/schemas/api";
import { DEFAULT_GEMINI_MODEL, runContextualAiAssist } from "@/lib/ai/service";
import { AI_PROMPT_VERSION } from "@/lib/ai/prompts";

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return apiError(401, "UNAUTHORIZED", "Authentication required.");
  }

  const body = await request.json().catch(() => null);
  const parsed = AiAssistRequestSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(400, "VALIDATION_ERROR", "Invalid AI assist request.", {
      details: parsed.error.flatten(),
    });
  }

  const input = parsed.data;
  const startedAt = Date.now();

  try {
    const { response, usage } = await runContextualAiAssist(input);

    await supabase.from("ai_usage_logs").insert({
      user_id: user.id,
      resume_id: input.resumeId,
      action_type: input.actionType,
      prompt_version: response.promptVersion,
      model: response.model,
      input_tokens: usage.inputTokens,
      output_tokens: usage.outputTokens,
      status: "success",
      latency_ms: Date.now() - startedAt,
    });

    return NextResponse.json(response);
  } catch (err) {
    await supabase.from("ai_usage_logs").insert({
      user_id: user.id,
      resume_id: input.resumeId,
      action_type: input.actionType,
      prompt_version: AI_PROMPT_VERSION,
      model: process.env.GEMINI_MODEL_ASSIST || DEFAULT_GEMINI_MODEL,
      status: "provider_error",
      latency_ms: Date.now() - startedAt,
    });

    return apiError(
      503,
      "AI_UNAVAILABLE",
      err instanceof Error ? err.message : "AI assistant is temporarily unavailable.",
      { retryable: true }
    );
  }
}
