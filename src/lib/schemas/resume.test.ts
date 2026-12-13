import { describe, expect, it } from "vitest";
import {
  DEFAULT_DESIGN_CONFIG,
  ResumeContentV1Schema,
  ResumeDesignConfigV1Schema,
  createStarterResumeContent,
} from "./resume";
import { sanitizePdfFilename, validatePdfBuffer } from "../pdf/validator";

describe("Canonical Resume Schema", () => {
  it("validates starter resume content and default design config", () => {
    const starter = createStarterResumeContent();
    expect(() => ResumeContentV1Schema.parse(starter)).not.toThrow();
    expect(() => ResumeDesignConfigV1Schema.parse(DEFAULT_DESIGN_CONFIG)).not.toThrow();
  });

  it("rejects invalid accent color hex", () => {
    expect(() =>
      ResumeDesignConfigV1Schema.parse({
        ...DEFAULT_DESIGN_CONFIG,
        accentColor: "purple",
      })
    ).toThrow();
  });
});

describe("PDF Validator & Filename Sanitizer", () => {
  it("sanitizes unsafe characters in PDF filenames", () => {
    expect(sanitizePdfFilename("Jane Doe / Staff Engineer?.pdf")).toBe(
      "Jane_Doe_Staff_Engineer.pdf"
    );
    expect(sanitizePdfFilename("   ")).toBe("Profyle_Resume.pdf");
  });

  it("rejects buffers without a valid PDF header", async () => {
    const fakeBuffer = Buffer.from("not-a-pdf".repeat(200));
    const result = await validatePdfBuffer(fakeBuffer);
    expect(result.valid).toBe(false);
    expect(result.reason).toContain("header");
  });
});
