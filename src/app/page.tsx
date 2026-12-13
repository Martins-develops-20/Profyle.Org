import Link from "next/link";
import { ArrowRight, CheckCircle2, FileText, ShieldCheck, Sparkles } from "lucide-react";
import { ProfyleLogo } from "@/components/brand/ProfyleLogo";

export default function MarketingHomePage() {
  return (
    <div className="min-h-screen bg-white text-[#18181B]">
      {/* Header */}
      <header className="border-b border-[#E8E8EF] bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" aria-label="Profyle home">
            <ProfyleLogo />
          </Link>
          <nav className="hidden items-center gap-7 text-sm font-medium text-[#636370] md:flex">
            <a href="#features" className="hover:text-[#18181B]">
              Features
            </a>
            <a href="#templates" className="hover:text-[#18181B]">
              Templates
            </a>
            <Link href="/dashboard" className="hover:text-[#18181B]">
              Dashboard
            </Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-[#18181B] hover:bg-[#F7F7FA]"
            >
              Log in
            </Link>
            <Link
              href="/editor/demo"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#5935D5] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#4928B8]"
            >
              Try Editor
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main>
        <section className="mx-auto max-w-5xl px-6 pb-20 pt-16 text-center md:pt-24">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F0ECFF] px-3.5 py-1 text-xs font-semibold text-[#5935D5]">
            <Sparkles className="h-3.5 w-3.5" />
            Truth before polish · AI-assisted resume workspace
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold tracking-tight text-[#18181B] sm:text-5xl">
            Your experience. Your story. Your next opportunity.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#636370] sm:text-lg">
            Profyle helps you turn real experience into a clear, compelling, well-structured resume—combining contextual AI suggestions you control, live document preview, and validated PDF export.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/editor/demo"
              className="inline-flex items-center gap-2 rounded-lg bg-[#5935D5] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#4928B8]"
            >
              Open Live Editor Demo
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 rounded-lg border border-[#E8E8EF] bg-white px-6 py-3 text-sm font-semibold text-[#18181B] transition hover:bg-[#F7F7FA]"
            >
              Create Free Account
            </Link>
          </div>
        </section>

        {/* Core Pillars */}
        <section id="features" className="border-t border-[#E8E8EF] bg-[#F7F7FA] py-16">
          <div className="mx-auto grid max-w-6xl gap-6 px-6 md:grid-cols-3">
            <div className="rounded-xl border border-[#E8E8EF] bg-white p-6">
              <div className="inline-flex rounded-lg bg-[#F0ECFF] p-2.5 text-[#5935D5]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-semibold">Grounded AI, human approval</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#636370]">
                AI suggests clearer phrasing and asks targeted follow-up questions without ever inventing dates, credentials, or fabricated metrics.
              </p>
            </div>
            <div className="rounded-xl border border-[#E8E8EF] bg-white p-6">
              <div className="inline-flex rounded-lg bg-[#F0ECFF] p-2.5 text-[#5935D5]">
                <FileText className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-semibold">Shared live preview & PDF</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#636370]">
                Switch templates without losing content. Preview A4 and US Letter layouts rendered with the exact HTML/CSS engine used for PDF export.
              </p>
            </div>
            <div className="rounded-xl border border-[#E8E8EF] bg-white p-6">
              <div className="inline-flex rounded-lg bg-[#F0ECFF] p-2.5 text-[#5935D5]">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-semibold">Built for reliability</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#636370]">
                Structured sections, undo/redo history, debounced autosave, and keyboard-accessible controls across desktop and mobile.
              </p>
            </div>
          </div>
        </section>

        {/* Templates Preview Strip */}
        <section id="templates" className="mx-auto max-w-6xl px-6 py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Curated templates</h2>
              <p className="mt-1 text-sm text-[#636370]">
                Readable, ATS-conscious document structures tested across A4 and US Letter.
              </p>
            </div>
            <Link
              href="/editor/demo"
              className="text-sm font-semibold text-[#5935D5] hover:underline"
            >
              Preview in editor →
            </Link>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { name: "Modern Clarity", category: "Modern", note: "Single-column clean hierarchy" },
              { name: "Professional Classic", category: "Professional", note: "Centered header, conventional sections" },
              { name: "Minimal", category: "Minimal", note: "High whitespace, restrained dividers" },
            ].map((tpl) => (
              <div
                key={tpl.name}
                className="rounded-xl border border-[#E8E8EF] bg-white p-5 transition hover:border-[#7655F6]"
              >
                <span className="rounded-md bg-[#F7F7FA] px-2.5 py-1 text-xs font-medium text-[#636370]">
                  {tpl.category}
                </span>
                <h3 className="mt-3 text-base font-semibold">{tpl.name}</h3>
                <p className="mt-1 text-sm text-[#636370]">{tpl.note}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
