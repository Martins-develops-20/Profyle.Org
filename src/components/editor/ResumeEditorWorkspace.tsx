"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Download,
  Eye,
  EyeOff,
  Palette,
  Redo2,
  Sparkles,
  Undo2,
} from "lucide-react";
import { ProfyleLogo } from "@/components/brand/ProfyleLogo";
import { ResumeDocumentRenderer } from "@/components/templates/ResumeDocumentRenderer";
import {
  DEFAULT_DESIGN_CONFIG,
  createStarterResumeContent,
  type PageSize,
  type ResumeDesignConfigV1,
} from "@/lib/schemas/resume";
import { useResumeEditorStore } from "@/stores/useResumeEditorStore";

const LAUNCH_TEMPLATES = [
  { id: "modern-clarity", name: "Modern Clarity" },
  { id: "professional-classic", name: "Professional Classic" },
  { id: "minimal-mono", name: "Minimal" },
  { id: "entry-focus", name: "Entry Focus" },
  { id: "creative-split", name: "Creative Split" },
  { id: "executive-serif", name: "Executive Serif" },
];

const ACCENT_SWATCHES = ["#5935D5", "#18181B", "#16845B", "#1D4ED8", "#9F1239"];

export function ResumeEditorWorkspace({ resumeId }: { resumeId: string }) {
  const {
    document,
    past,
    future,
    saveStatus,
    serverRevision,
    hydrate,
    updateDocument,
    undo,
    redo,
    setSaveState,
  } = useResumeEditorStore();

  const [mobileTab, setMobileTab] = useState<"content" | "preview" | "design">("content");
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    hydrate({
      resumeId,
      revision: 1,
      document: {
        title: "Software Engineer Resume",
        targetRole: "Product-Focused Software Engineer",
        templateId: "modern-clarity",
        pageSize: "A4",
        contentJson: createStarterResumeContent(),
        designConfig: DEFAULT_DESIGN_CONFIG,
      },
    });
  }, [hydrate, resumeId]);

  // Debounced autosave hook (persists to localStorage in demo mode, or /api/resumes/[id] when authenticated)
  useEffect(() => {
    if (!document || saveStatus !== "idle") return;
    const timer = setTimeout(async () => {
      setSaveState("saving");
      try {
        localStorage.setItem(`profyle:draft:${resumeId}`, JSON.stringify(document));
        if (resumeId !== "demo") {
          const res = await fetch(`/api/resumes/${resumeId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              expectedRevision: serverRevision,
              ...document,
            }),
          });
          if (res.status === 409) {
            setSaveState("conflict", { errorMessage: "Newer version exists on server." });
            return;
          }
          if (res.ok) {
            const payload = await res.json();
            setSaveState("saved", { revision: payload.resume.revision });
            return;
          }
        }
        setSaveState("saved");
      } catch {
        setSaveState("error", { errorMessage: "Autosave failed. Draft kept locally." });
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [document, resumeId, saveStatus, serverRevision, setSaveState]);

  if (!document) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F7FA] text-sm text-[#636370]">
        Loading editor...
      </div>
    );
  }

  function moveSection(index: number, direction: -1 | 1) {
    updateDocument((draft) => {
      const target = index + direction;
      if (target < 0 || target >= draft.contentJson.sections.length) return;
      const [moved] = draft.contentJson.sections.splice(index, 1);
      draft.contentJson.sections.splice(target, 0, moved);
    });
  }

  async function handleExportPdf() {
    if (resumeId === "demo") {
      window.print();
      return;
    }
    setExporting(true);
    try {
      const res = await fetch(`/api/resumes/${resumeId}/export/pdf`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pageSize: document?.pageSize }),
      });
      if (!res.ok) throw new Error("Export failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = window.document.createElement("a");
      a.href = url;
      a.download = `${document?.title || "Profyle_Resume"}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="flex h-screen flex-col bg-[#F7F7FA] text-[#18181B]">
      {/* Top Toolbar */}
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E8E8EF] bg-white px-4 py-2.5">
        <div className="flex items-center gap-3">
          <Link href="/dashboard" aria-label="Back to dashboard">
            <ProfyleLogo variant="icon" />
          </Link>
          <input
            aria-label="Resume title"
            value={document.title}
            onChange={(e) =>
              updateDocument((draft) => {
                draft.title = e.target.value;
              })
            }
            className="w-44 rounded-md border border-transparent px-2 py-1 text-sm font-semibold hover:border-[#E8E8EF] focus:border-[#7655F6] focus:outline-none sm:w-64"
          />
          <span
            className="hidden items-center gap-1 text-xs text-[#636370] sm:inline-flex"
            role="status"
          >
            {saveStatus === "saving" && "Saving..."}
            {saveStatus === "saved" && (
              <>
                <Check className="h-3.5 w-3.5 text-[#16845B]" />
                Saved
              </>
            )}
            {saveStatus === "idle" && "Unsaved changes"}
            {saveStatus === "error" && "Save failed"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={undo}
            disabled={past.length === 0}
            aria-label="Undo"
            className="rounded-lg border border-[#E8E8EF] p-2 text-[#18181B] hover:bg-[#F7F7FA] disabled:opacity-40"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={future.length === 0}
            aria-label="Redo"
            className="rounded-lg border border-[#E8E8EF] p-2 text-[#18181B] hover:bg-[#F7F7FA] disabled:opacity-40"
          >
            <Redo2 className="h-4 w-4" />
          </button>
          <select
            aria-label="Page size"
            value={document.pageSize}
            onChange={(e) =>
              updateDocument((draft) => {
                draft.pageSize = e.target.value as PageSize;
              })
            }
            className="hidden rounded-lg border border-[#E8E8EF] bg-white px-2.5 py-1.5 text-xs font-medium sm:block"
          >
            <option value="A4">A4</option>
            <option value="LETTER">US Letter</option>
          </select>
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#5935D5] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#4928B8] disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" />
            {exporting ? "Exporting..." : "Download PDF"}
          </button>
        </div>
      </header>

      {/* Mobile Tab Switcher */}
      <div className="grid grid-cols-3 border-b border-[#E8E8EF] bg-white lg:hidden">
        {(["content", "preview", "design"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setMobileTab(tab)}
            className={`py-2.5 text-xs font-semibold capitalize ${
              mobileTab === tab
                ? "border-b-2 border-[#5935D5] text-[#5935D5]"
                : "text-[#636370]"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* 3-Panel Desktop / Tabbed Mobile Body */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* LEFT PANEL: Structured Content */}
        <aside
          className={`w-full overflow-y-auto border-r border-[#E8E8EF] bg-white p-5 lg:block lg:w-[390px] xl:w-[420px] ${
            mobileTab === "content" ? "block" : "hidden"
          }`}
        >
          <div className="space-y-6">
            <div>
              <h2 className="text-sm font-semibold">Contact Details</h2>
              <div className="mt-3 grid gap-3">
                <input
                  aria-label="Full name"
                  placeholder="Full name"
                  value={document.contentJson.contact.fullName}
                  onChange={(e) =>
                    updateDocument((draft) => {
                      draft.contentJson.contact.fullName = e.target.value;
                    })
                  }
                  className="rounded-lg border border-[#E8E8EF] px-3 py-2 text-sm focus:border-[#7655F6] focus:outline-none"
                />
                <input
                  aria-label="Headline"
                  placeholder="Headline / Target role"
                  value={document.contentJson.contact.headline}
                  onChange={(e) =>
                    updateDocument((draft) => {
                      draft.contentJson.contact.headline = e.target.value;
                    })
                  }
                  className="rounded-lg border border-[#E8E8EF] px-3 py-2 text-sm focus:border-[#7655F6] focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    aria-label="Email"
                    placeholder="Email"
                    value={document.contentJson.contact.email}
                    onChange={(e) =>
                      updateDocument((draft) => {
                        draft.contentJson.contact.email = e.target.value;
                      })
                    }
                    className="rounded-lg border border-[#E8E8EF] px-3 py-2 text-sm focus:border-[#7655F6] focus:outline-none"
                  />
                  <input
                    aria-label="Location"
                    placeholder="Location"
                    value={document.contentJson.contact.location || ""}
                    onChange={(e) =>
                      updateDocument((draft) => {
                        draft.contentJson.contact.location = e.target.value;
                      })
                    }
                    className="rounded-lg border border-[#E8E8EF] px-3 py-2 text-sm focus:border-[#7655F6] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3 border-t border-[#E8E8EF] pt-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold">Resume Sections</h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F0ECFF] px-2.5 py-0.5 text-[11px] font-medium text-[#5935D5]">
                  <Sparkles className="h-3 w-3" />
                  AI Assist Ready
                </span>
              </div>

              {document.contentJson.sections.map((section, idx) => (
                <div
                  key={section.id}
                  className="rounded-xl border border-[#E8E8EF] bg-[#F7F7FA]/60 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold">{section.title}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveSection(idx, -1)}
                        disabled={idx === 0}
                        aria-label={`Move ${section.title} up`}
                        className="rounded p-1 text-[#636370] hover:bg-white disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSection(idx, 1)}
                        disabled={idx === document.contentJson.sections.length - 1}
                        aria-label={`Move ${section.title} down`}
                        className="rounded p-1 text-[#636370] hover:bg-white disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateDocument((draft) => {
                            draft.contentJson.sections[idx].visible =
                              !draft.contentJson.sections[idx].visible;
                          })
                        }
                        aria-label={`Toggle ${section.title} visibility`}
                        className="rounded p-1 text-[#636370] hover:bg-white"
                      >
                        {section.visible ? (
                          <Eye className="h-3.5 w-3.5" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {section.type === "summary" && (
                    <textarea
                      rows={4}
                      aria-label="Professional summary"
                      value={section.content.text}
                      onChange={(e) =>
                        updateDocument((draft) => {
                          const target = draft.contentJson.sections[idx];
                          if (target.type === "summary") {
                            target.content.text = e.target.value;
                          }
                        })
                      }
                      className="mt-2.5 w-full rounded-lg border border-[#E8E8EF] bg-white p-2.5 text-sm leading-relaxed focus:border-[#7655F6] focus:outline-none"
                    />
                  )}

                  {section.type === "experience" && (
                    <div className="mt-2.5 space-y-2.5">
                      {section.items.map((item, itemIdx) => (
                        <div key={item.id} className="rounded-lg border border-[#E8E8EF] bg-white p-2.5 space-y-2">
                          <input
                            aria-label="Role title"
                            value={item.role}
                            onChange={(e) =>
                              updateDocument((draft) => {
                                const target = draft.contentJson.sections[idx];
                                if (target.type === "experience") {
                                  target.items[itemIdx].role = e.target.value;
                                }
                              })
                            }
                            className="w-full rounded border border-[#E8E8EF] px-2 py-1 text-xs font-semibold"
                          />
                          <input
                            aria-label="Company name"
                            value={item.company}
                            onChange={(e) =>
                              updateDocument((draft) => {
                                const target = draft.contentJson.sections[idx];
                                if (target.type === "experience") {
                                  target.items[itemIdx].company = e.target.value;
                                }
                              })
                            }
                            className="w-full rounded border border-[#E8E8EF] px-2 py-1 text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* CENTER PANEL: Live Document Preview */}
        <main
          className={`flex-1 overflow-auto bg-[#F7F7FA] p-6 lg:flex lg:justify-center ${
            mobileTab === "preview" ? "flex justify-center" : "hidden"
          }`}
        >
          <div className="h-fit origin-top shadow-lg ring-1 ring-[#E8E8EF]">
            <ResumeDocumentRenderer
              content={document.contentJson}
              design={document.designConfig}
              templateId={document.templateId}
              pageSize={document.pageSize}
            />
          </div>
        </main>

        {/* RIGHT PANEL: Templates & Design Controls */}
        <aside
          className={`w-full overflow-y-auto border-l border-[#E8E8EF] bg-white p-5 lg:block lg:w-[290px] ${
            mobileTab === "design" ? "block" : "hidden"
          }`}
        >
          <div className="space-y-6">
            <div>
              <h2 className="flex items-center gap-1.5 text-sm font-semibold">
                <Palette className="h-4 w-4 text-[#5935D5]" />
                Template
              </h2>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {LAUNCH_TEMPLATES.map((tpl) => {
                  const selected = document.templateId === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() =>
                        updateDocument((draft) => {
                          draft.templateId = tpl.id;
                        })
                      }
                      className={`rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition ${
                        selected
                          ? "border-[#5935D5] bg-[#F0ECFF] text-[#5935D5]"
                          : "border-[#E8E8EF] hover:bg-[#F7F7FA]"
                      }`}
                    >
                      {tpl.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h2 className="text-sm font-semibold">Accent Color</h2>
              <div className="mt-2.5 flex items-center gap-2">
                {ACCENT_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Select accent ${hex}`}
                    onClick={() =>
                      updateDocument((draft) => {
                        draft.designConfig.accentColor = hex;
                      })
                    }
                    className={`h-7 w-7 rounded-full border-2 ${
                      document.designConfig.accentColor === hex
                        ? "border-[#18181B] scale-110"
                        : "border-transparent"
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="fontFamily" className="block text-sm font-semibold">
                Typography
              </label>
              <select
                id="fontFamily"
                value={document.designConfig.fontFamily}
                onChange={(e) =>
                  updateDocument((draft) => {
                    draft.designConfig.fontFamily = e.target
                      .value as ResumeDesignConfigV1["fontFamily"];
                  })
                }
                className="mt-2 w-full rounded-lg border border-[#E8E8EF] bg-white px-3 py-2 text-sm"
              >
                <option value="plus-jakarta">Plus Jakarta Sans</option>
                <option value="inter">Inter</option>
                <option value="dm-sans">DM Sans</option>
                <option value="georgia">Georgia (Serif)</option>
                <option value="ibm-plex-serif">IBM Plex Serif</option>
              </select>
            </div>

            <div>
              <label htmlFor="spacing" className="block text-sm font-semibold">
                Spacing Density
              </label>
              <select
                id="spacing"
                value={document.designConfig.sectionSpacing}
                onChange={(e) =>
                  updateDocument((draft) => {
                    draft.designConfig.sectionSpacing = e.target
                      .value as ResumeDesignConfigV1["sectionSpacing"];
                  })
                }
                className="mt-2 w-full rounded-lg border border-[#E8E8EF] bg-white px-3 py-2 text-sm"
              >
                <option value="compact">Compact</option>
                <option value="normal">Standard</option>
                <option value="spacious">Spacious</option>
              </select>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
