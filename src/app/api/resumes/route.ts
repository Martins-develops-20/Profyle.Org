import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CreateResumeInputSchema, apiError } from "@/lib/schemas/api";
import {
  DEFAULT_DESIGN_CONFIG,
  createStarterResumeContent,
} from "@/lib/schemas/resume";

export async function GET() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return apiError(401, "UNAUTHORIZED", "Authentication required.");
  }

  const { data, error } = await supabase
    .from("resumes")
    .select("id, title, target_role, template_id, page_size, status, revision, updated_at, created_at")
    .eq("user_id", user.id)
    .is("deleted_at", null)
    .order("updated_at", { ascending: false });

  if (error) {
    return apiError(500, "INTERNAL_ERROR", "Failed to load resumes.");
  }

  return NextResponse.json({ resumes: data });
}

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return apiError(401, "UNAUTHORIZED", "Authentication required.");
  }

  const body = await request.json().catch(() => null);
  const parsed = CreateResumeInputSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(400, "VALIDATION_ERROR", "Invalid resume payload.", {
      details: parsed.error.flatten(),
    });
  }

  const input = parsed.data;
  const { data, error } = await supabase
    .from("resumes")
    .insert({
      user_id: user.id,
      title: input.title,
      target_role: input.targetRole ?? null,
      template_id: input.templateId,
      page_size: input.pageSize,
      creation_method: input.creationMethod,
      content_json: input.contentJson ?? createStarterResumeContent(),
      design_config: input.designConfig ?? DEFAULT_DESIGN_CONFIG,
    })
    .select()
    .single();

  if (error) {
    return apiError(500, "INTERNAL_ERROR", "Failed to create resume.");
  }

  return NextResponse.json({ resume: data }, { status: 201 });
}
