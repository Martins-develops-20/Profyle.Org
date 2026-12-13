import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const FALLBACK_TEMPLATES = [
  {
    id: "modern-clarity",
    name: "Modern Clarity",
    category: "modern",
    description: "Clean single-column hierarchy with crisp section dividers and subtle accent styling.",
    plan_tier: "free",
    readability_notes: "Single-column linear DOM reading order; verified clean text extraction across A4 and US Letter.",
  },
  {
    id: "professional-classic",
    name: "Professional Classic",
    category: "professional",
    description: "Traditional structured layout tailored for corporate, finance, and operations roles.",
    plan_tier: "free",
    readability_notes: "Conventional section headings and standard spacing for reliable ATS parsing.",
  },
  {
    id: "minimal-mono",
    name: "Minimal",
    category: "minimal",
    description: "Restrained typography with generous whitespace for engineering and product candidates.",
    plan_tier: "free",
    readability_notes: "High-contrast single column with minimal visual ornament.",
  },
  {
    id: "entry-focus",
    name: "Entry Focus",
    category: "entry_level",
    description: "Balanced layout emphasizing education, projects, internships, and transferable skills.",
    plan_tier: "free",
    readability_notes: "Single-column structure optimized for students and early-career applicants.",
  },
  {
    id: "creative-split",
    name: "Creative Split",
    category: "creative",
    description: "Editorial header with balanced hierarchy while preserving linear DOM reading order.",
    plan_tier: "pro",
    readability_notes: "Linear source order; best suited for design and digital portfolios.",
  },
  {
    id: "executive-serif",
    name: "Executive Serif",
    category: "executive",
    description: "Authoritative serif typography suited for senior leadership and advisory resumes.",
    plan_tier: "pro",
    readability_notes: "Single-column executive hierarchy with clean multi-page break controls.",
  },
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    const items = category
      ? FALLBACK_TEMPLATES.filter((t) => t.category === category)
      : FALLBACK_TEMPLATES;
    return NextResponse.json({ templates: items });
  }

  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("templates")
    .select("id, name, category, description, thumbnail_url, layout_config, readability_notes, supported_page_sizes, plan_tier")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (category) {
    query = query.eq("category", category);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ templates: FALLBACK_TEMPLATES });
  }

  return NextResponse.json({ templates: data });
}
