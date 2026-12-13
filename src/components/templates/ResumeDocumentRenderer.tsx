import React from "react";
import type {
  PageSize,
  ResumeContentV1,
  ResumeDesignConfigV1,
  ResumeSection,
} from "@/lib/schemas/resume";

export interface ResumeDocumentRendererProps {
  content: ResumeContentV1;
  design: ResumeDesignConfigV1;
  templateId: string;
  pageSize: PageSize;
}

const FONT_FAMILY_MAP: Record<ResumeDesignConfigV1["fontFamily"], string> = {
  inter: "'Inter', ui-sans-serif, system-ui, sans-serif",
  "plus-jakarta": "'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif",
  "dm-sans": "'DM Sans', ui-sans-serif, system-ui, sans-serif",
  georgia: "Georgia, 'Times New Roman', serif",
  "ibm-plex-serif": "'IBM Plex Serif', Georgia, serif",
};

const FONT_SIZE_MAP: Record<ResumeDesignConfigV1["fontSizeScale"], string> = {
  compact: "9.5pt",
  standard: "10.5pt",
  comfortable: "11.5pt",
};

const LINE_HEIGHT_MAP: Record<ResumeDesignConfigV1["lineSpacing"], number> = {
  tight: 1.28,
  normal: 1.42,
  relaxed: 1.56,
};

const SECTION_GAP_MAP: Record<ResumeDesignConfigV1["sectionSpacing"], string> = {
  compact: "11px",
  normal: "16px",
  spacious: "22px",
};

function formatRange(start?: string, end?: string, isCurrent?: boolean): string {
  if (!start && !end && !isCurrent) return "";
  const endLabel = isCurrent ? "Present" : end || "";
  if (start && endLabel) return `${start} — ${endLabel}`;
  return start || endLabel;
}

function renderSectionBody(section: ResumeSection, accentColor: string) {
  switch (section.type) {
    case "summary":
      return (
        <p style={{ margin: 0, color: "#27272A" }}>{section.content.text}</p>
      );

    case "experience":
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {section.items.map((item) => (
            <div key={item.id} className="resume-entry">
              <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", alignItems: "baseline" }}>
                <div>
                  <strong style={{ fontWeight: 600, color: "#18181B" }}>{item.role}</strong>
                  {item.company ? <span style={{ color: "#3F3F46" }}> · {item.company}</span> : null}
                  {item.location ? <span style={{ color: "#636370" }}> ({item.location})</span> : null}
                </div>
                <span style={{ fontSize: "0.9em", color: "#636370", whiteSpace: "nowrap" }}>
                  {formatRange(item.startDate, item.endDate, item.isCurrent)}
                </span>
              </div>
              {item.bullets.length > 0 && (
                <ul style={{ margin: "4px 0 0 18px", padding: 0, listStyleType: "disc" }}>
                  {item.bullets.map((b) => (
                    <li key={b.id} style={{ marginBottom: "2px", color: "#27272A" }}>
                      {b.text}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      );

    case "education":
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {section.items.map((item) => (
            <div key={item.id} className="resume-entry">
              <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", alignItems: "baseline" }}>
                <div>
                  <strong style={{ fontWeight: 600 }}>{item.degree}</strong>
                  {item.fieldOfStudy ? <span>, {item.fieldOfStudy}</span> : null}
                  {item.institution ? <div style={{ color: "#3F3F46" }}>{item.institution}</div> : null}
                </div>
                <span style={{ fontSize: "0.9em", color: "#636370", whiteSpace: "nowrap" }}>
                  {formatRange(item.startDate, item.endDate, item.isCurrent)}
                </span>
              </div>
            </div>
          ))}
        </div>
      );

    case "skills":
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
          {section.groups.map((group) => (
            <div key={group.id} className="resume-entry">
              {group.category ? (
                <strong style={{ fontWeight: 600, color: accentColor }}>{group.category}: </strong>
              ) : null}
              <span style={{ color: "#27272A" }}>{group.items.join(" · ")}</span>
            </div>
          ))}
        </div>
      );

    case "projects":
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {section.items.map((proj) => (
            <div key={proj.id} className="resume-entry">
              <div style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}>
                <strong style={{ fontWeight: 600 }}>{proj.name}</strong>
                {proj.url ? <span style={{ fontSize: "0.88em", color: "#636370" }}>{proj.url}</span> : null}
              </div>
              {proj.summary ? <p style={{ margin: "2px 0", color: "#27272A" }}>{proj.summary}</p> : null}
              {proj.bullets.length > 0 && (
                <ul style={{ margin: "3px 0 0 18px", padding: 0, listStyleType: "disc" }}>
                  {proj.bullets.map((b) => (
                    <li key={b.id}>{b.text}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      );

    case "certifications":
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          {section.items.map((cert) => (
            <div key={cert.id} className="resume-entry" style={{ display: "flex", justifyContent: "space-between" }}>
              <span>
                <strong>{cert.name}</strong> — {cert.issuer}
              </span>
              {cert.issueDate ? <span style={{ color: "#636370" }}>{cert.issueDate}</span> : null}
            </div>
          ))}
        </div>
      );

    case "languages":
      return (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
          {section.items.map((lang) => (
            <span key={lang.id}>
              <strong>{lang.language}</strong>
              {lang.proficiency ? ` (${lang.proficiency})` : ""}
            </span>
          ))}
        </div>
      );

    case "awards":
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          {section.items.map((award) => (
            <div key={award.id} className="resume-entry">
              <strong>{award.title}</strong>
              {award.issuer ? ` · ${award.issuer}` : ""}
              {award.date ? ` (${award.date})` : ""}
              {award.description ? <p style={{ margin: "2px 0 0" }}>{award.description}</p> : null}
            </div>
          ))}
        </div>
      );

    case "volunteer":
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {section.items.map((vol) => (
            <div key={vol.id} className="resume-entry">
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>
                  <strong>{vol.role}</strong> · {vol.organization}
                </span>
                <span style={{ color: "#636370" }}>
                  {formatRange(vol.startDate, vol.endDate, vol.isCurrent)}
                </span>
              </div>
            </div>
          ))}
        </div>
      );

    case "publications":
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          {section.items.map((pub) => (
            <div key={pub.id} className="resume-entry">
              <strong>{pub.title}</strong>
              {pub.publisherOrVenue ? ` — ${pub.publisherOrVenue}` : ""}
              {pub.date ? ` (${pub.date})` : ""}
            </div>
          ))}
        </div>
      );

    case "custom":
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {section.items.map((item) => (
            <div key={item.id} className="resume-entry">
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <strong>{item.title}</strong>
                {item.dateRange ? <span style={{ color: "#636370" }}>{item.dateRange}</span> : null}
              </div>
              {item.description ? <p style={{ margin: "2px 0 0" }}>{item.description}</p> : null}
            </div>
          ))}
        </div>
      );
  }
}

/**
 * Pure synchronous shared renderer used by BOTH the browser live preview
 * and server-side ReactDOMServer.renderToStaticMarkup PDF pipeline.
 */
export function ResumeDocumentRenderer({
  content,
  design,
  templateId,
  pageSize,
}: ResumeDocumentRendererProps) {
  const isCenteredHeader =
    design.headerAlignment === "center" ||
    templateId === "professional-classic" ||
    templateId === "executive-serif";

  const isMinimal = templateId === "minimal-mono";
  const fontFamily =
    templateId === "executive-serif"
      ? FONT_FAMILY_MAP["ibm-plex-serif"]
      : FONT_FAMILY_MAP[design.fontFamily];

  const pageWidth = pageSize === "A4" ? "210mm" : "8.5in";
  const pageMinHeight = pageSize === "A4" ? "297mm" : "11in";

  const contactItems = [
    content.contact.email,
    content.contact.phone,
    content.contact.location,
    content.contact.website,
    content.contact.linkedin,
    content.contact.github,
    ...content.contact.customLinks.map((l) => l.url || l.label),
  ].filter(Boolean);

  return (
    <article
      data-template-id={templateId}
      data-page-size={pageSize}
      style={{
        width: pageWidth,
        minHeight: pageMinHeight,
        backgroundColor: "#FFFFFF",
        color: "#18181B",
        fontFamily,
        fontSize: FONT_SIZE_MAP[design.fontSizeScale],
        lineHeight: LINE_HEIGHT_MAP[design.lineSpacing],
        padding: "16mm 18mm",
        boxSizing: "border-box",
      }}
    >
      {/* Header */}
      <header
        style={{
          textAlign: isCenteredHeader ? "center" : "left",
          borderBottom: isMinimal ? "1px solid #E8E8EF" : `2px solid ${design.accentColor}`,
          paddingBottom: "12px",
          marginBottom: SECTION_GAP_MAP[design.sectionSpacing],
        }}
      >
        <h1
          style={{
            margin: 0,
            fontSize: "1.9em",
            fontWeight: 700,
            letterSpacing: "-0.02em",
            color: "#18181B",
          }}
        >
          {content.contact.fullName || "Your Name"}
        </h1>
        {content.contact.headline ? (
          <div
            style={{
              marginTop: "3px",
              fontSize: "1.08em",
              fontWeight: 500,
              color: isMinimal ? "#3F3F46" : design.accentColor,
            }}
          >
            {content.contact.headline}
          </div>
        ) : null}
        {contactItems.length > 0 && (
          <div
            style={{
              marginTop: "7px",
              fontSize: "0.88em",
              color: "#636370",
              display: "flex",
              flexWrap: "wrap",
              justifyContent: isCenteredHeader ? "center" : "flex-start",
              gap: "4px 12px",
            }}
          >
            {contactItems.map((item, idx) => (
              <span key={`${item}-${idx}`}>{item}</span>
            ))}
          </div>
        )}
      </header>

      {/* Sections */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: SECTION_GAP_MAP[design.sectionSpacing],
        }}
      >
        {content.sections
          .filter((section) => section.visible)
          .map((section) => (
            <section key={section.id}>
              <h2
                className="resume-section-heading"
                style={{
                  margin: "0 0 6px 0",
                  fontSize: "0.95em",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  color: isMinimal ? "#18181B" : design.accentColor,
                  borderBottom: isMinimal ? "none" : "1px solid #E8E8EF",
                  paddingBottom: isMinimal ? 0 : "3px",
                }}
              >
                {section.title}
              </h2>
              {renderSectionBody(section, design.accentColor)}
            </section>
          ))}
      </div>
    </article>
  );
}
