import React from "react";
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ExportPdfRequestSchema, apiError } from "@/lib/schemas/api";
import {
  ResumeContentV1Schema,
  ResumeDesignConfigV1Schema,
  PageSizeSchema,
} from "@/lib/schemas/resume";
import { ResumeDocumentRenderer } from "@/components/templates/ResumeDocumentRenderer";
import { renderResumePdfFromHtml } from "@/lib/pdf/renderer";
import { sanitizePdfFilename } from "@/lib/pdf/validator";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(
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

  const rawBody = await request.json().catch(() => ({}));
  const bodyParsed = ExportPdfRequestSchema.safeParse(rawBody);
  if (!bodyParsed.success) {
    return apiError(400, "VALIDATION_ERROR", "Invalid export options.");
  }

  const { data: resume, error: fetchError } = await supabase
    .from("resumes")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .is("deleted_at", null)
    .single();

  if (fetchError || !resume) {
    return apiError(404, "NOT_FOUND", "Resume not found.");
  }

  const content = ResumeContentV1Schema.parse(resume.content_json);
  const design = ResumeDesignConfigV1Schema.parse(resume.design_config);
  const pageSize = bodyParsed.data.pageSize ?? PageSizeSchema.parse(resume.page_size);
  const filename = sanitizePdfFilename(
    bodyParsed.data.filename,
    `${content.contact.fullName || "Profyle"}_${resume.target_role || "Resume"}`
  );

  try {
    const { renderToStaticMarkup } = await import("react-dom/server");
    const htmlMarkup = renderToStaticMarkup(
      React.createElement(ResumeDocumentRenderer, {
        content,
        design,
        templateId: resume.template_id,
        pageSize,
      })
    );

    const { buffer, validation } = await renderResumePdfFromHtml({
      htmlMarkup,
      pageSize,
      designConfig: design,
      content,
    });

    await supabase.from("resume_exports").insert({
      user_id: user.id,
      resume_id: resume.id,
      format: "pdf",
      page_size: pageSize,
      filename,
      page_count: validation.pageCount,
      file_size_bytes: validation.fileSizeBytes,
      validation_checks: {
        fontsLoaded: validation.fontsLoaded,
        hasTextLayer: validation.hasTextLayer,
        overflowDetected: validation.overflowDetected,
      },
      status: "completed",
    });

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return apiError(
      500,
      "EXPORT_VALIDATION_FAILED",
      err instanceof Error ? err.message : "Failed to generate validated PDF.",
      { retryable: true }
    );
  }
}
