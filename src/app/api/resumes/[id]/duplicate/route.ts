import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { apiError } from "@/lib/schemas/api";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return apiError(401, "UNAUTHORIZED", "Authentication required.");
  }

  const { data: source, error: fetchError } = await supabase
    .from("resumes")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .is("deleted_at", null)
    .single();

  if (fetchError || !source) {
    return apiError(404, "NOT_FOUND", "Source resume not found.");
  }

  const { data: copy, error: insertError } = await supabase
    .from("resumes")
    .insert({
      user_id: user.id,
      title: `Copy of ${source.title}`,
      target_role: source.target_role,
      template_id: source.template_id,
      page_size: source.page_size,
      creation_method: source.creation_method,
      content_json: source.content_json,
      design_config: source.design_config,
      status: "draft",
      revision: 1,
    })
    .select()
    .single();

  if (insertError) {
    return apiError(500, "INTERNAL_ERROR", "Failed to duplicate resume.");
  }

  return NextResponse.json({ resume: copy }, { status: 201 });
}
