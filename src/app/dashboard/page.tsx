import Link from "next/link";
import { FilePlus2, LayoutTemplate, Sparkles } from "lucide-react";
import { ProfyleLogo } from "@/components/brand/ProfyleLogo";

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-[#F7F7FA] text-[#18181B]">
      <header className="border-b border-[#E8E8EF] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" aria-label="Profyle home">
            <ProfyleLogo />
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/editor/demo"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#5935D5] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4928B8]"
            >
              <FilePlus2 className="h-4 w-4" />
              Create Resume
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
            <p className="mt-1 text-sm text-[#636370]">
              Start a new resume with AI guidance or pick a curated template.
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <Link
            href="/editor/demo"
            className="flex items-start gap-4 rounded-xl border border-[#E8E8EF] bg-white p-6 transition hover:border-[#7655F6]"
          >
            <div className="rounded-lg bg-[#F0ECFF] p-3 text-[#5935D5]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold">Build with AI</h2>
              <p className="mt-1 text-sm text-[#636370]">
                Answer guided questions, verify your facts, and generate a structured first draft.
              </p>
            </div>
          </Link>

          <Link
            href="/editor/demo"
            className="flex items-start gap-4 rounded-xl border border-[#E8E8EF] bg-white p-6 transition hover:border-[#7655F6]"
          >
            <div className="rounded-lg bg-[#F0ECFF] p-3 text-[#5935D5]">
              <LayoutTemplate className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold">Start with a Template</h2>
              <p className="mt-1 text-sm text-[#636370]">
                Choose a clean, ATS-conscious template and enter or refine your sections directly.
              </p>
            </div>
          </Link>
        </div>

        <section className="mt-10">
          <h2 className="text-base font-semibold">Recent resumes</h2>
          <div className="mt-4 rounded-xl border border-dashed border-[#E8E8EF] bg-white p-8 text-center">
            <p className="text-sm text-[#636370]">
              Connect Supabase in <code className="rounded bg-[#F7F7FA] px-1.5 py-0.5 text-xs">.env.local</code> to load and save your personal resumes, or open the interactive demo editor.
            </p>
            <Link
              href="/editor/demo"
              className="mt-4 inline-flex items-center rounded-lg border border-[#E8E8EF] px-4 py-2 text-sm font-medium hover:bg-[#F7F7FA]"
            >
              Open Demo Resume
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
