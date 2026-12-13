import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PatchResumeInputSchema, apiError } from "@/lib/schemas/api";

export async function GET(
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

  const { data, error } = await supabase
    .from("resumes")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .is("deleted_at", null)
    .single();

  if (error || !data) {
    return apiError(404, "NOT_FOUND", "Resume not found.");
  }

  return NextResponse.json({ resume: data });
}

export async function PATCH(
  request: Request,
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

  const body = await request.json().catch(() => null);
  const parsed = PatchResumeInputSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(400, "VALIDATION_ERROR", "Invalid resume update.", {
      details: parsed.error.flatten(),
    });
  }

  const input = parsed.data;
  const updateFields: Record<string, unknown> = {
    revision: input.expectedRevision + 1,
    last_autosaved_at: new Date().toISOString(),
  };

  if (input.title !== undefined) updateFields.title = input.title;
  if (input.targetRole !== undefined) updateFields.target_role = input.targetRole;
  if (input.templateId !== undefined) updateFields.template_id = input.templateId;
  if (input.pageSize !== undefined) updateFields.page_size = input.pageSize;
  if (input.status !== undefined) updateFields.status = input.status;
  if (input.contentJson !== undefined) updateFields.content_json = input.contentJson;
  if (input.designConfig !== undefined) updateFields.design_config = input.designConfig;

  const { data, error } = await supabase
    .from("resumes")
    .update(updateFields)
    .eq("id", id)
    .eq("user_id", user.id)
    .eq("revision", input.expectedRevision)
    .is("deleted_at", null)
    .select()
    .maybeSingle();

  if (error) {
    return apiError(500, "INTERNAL_ERROR", "Failed to save resume.");
  }

  if (!data) {
    return apiError(
      409,
      "CONFLICT",
      "A newer version of this resume exists on the server. Please reload before saving.",
      { retryable: false }
    );
  }

  return NextResponse.json({ resume: data });
}

export async function DELETE(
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

  const { error } = await supabase
    .from("resumes")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id)
    .is("deleted_at", null);

  if (error) {
    return apiError(500, "INTERNAL_ERROR", "Failed to delete resume.");
  }

  return NextResponse.json({ deleted: true });
}
