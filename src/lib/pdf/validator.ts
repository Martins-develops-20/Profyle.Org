import { PDFDocument } from "pdf-lib";

export interface PdfValidationResult {
  valid: boolean;
  pageCount: number;
  fileSizeBytes: number;
  reason?: string;
}

export function sanitizePdfFilename(rawName?: string, fallbackName = "Profyle_Resume"): string {
  const base = (rawName || fallbackName)
    .replace(/\.pdf$/i, "")
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 80);

  return `${base || "Profyle_Resume"}.pdf`;
}

export async function validatePdfBuffer(buffer: Buffer): Promise<PdfValidationResult> {
  if (buffer.byteLength < 1024) {
    return {
      valid: false,
      pageCount: 0,
      fileSizeBytes: buffer.byteLength,
      reason: "Generated PDF is unexpectedly small.",
    };
  }

  const header = buffer.subarray(0, 5).toString("ascii");
  if (header !== "%PDF-") {
    return {
      valid: false,
      pageCount: 0,
      fileSizeBytes: buffer.byteLength,
      reason: "Invalid PDF binary header.",
    };
  }

  try {
    const doc = await PDFDocument.load(buffer, { ignoreEncryption: true });
    const pageCount = doc.getPageCount();
    if (pageCount < 1) {
      return {
        valid: false,
        pageCount: 0,
        fileSizeBytes: buffer.byteLength,
        reason: "PDF contains zero pages.",
      };
    }

    return {
      valid: true,
      pageCount,
      fileSizeBytes: buffer.byteLength,
    };
  } catch (err) {
    return {
      valid: false,
      pageCount: 0,
      fileSizeBytes: buffer.byteLength,
      reason: err instanceof Error ? err.message : "Failed to parse generated PDF.",
    };
  }
}
