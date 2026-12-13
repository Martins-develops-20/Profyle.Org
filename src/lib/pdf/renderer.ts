import { chromium } from "playwright-core";
import type { PageSize, ResumeContentV1, ResumeDesignConfigV1 } from "@/lib/schemas/resume";
import { validatePdfBuffer, type PdfValidationResult } from "./validator";

export interface RenderPdfInput {
  htmlMarkup: string;
  pageSize: PageSize;
  designConfig: ResumeDesignConfigV1;
  content: ResumeContentV1;
}

export interface RenderPdfOutput {
  buffer: Buffer;
  validation: PdfValidationResult & {
    fontsLoaded: boolean;
    overflowDetected: boolean;
    hasTextLayer: boolean;
  };
}

export function wrapPrintableHtmlDocument(bodyMarkup: string, pageSize: PageSize): string {
  const pageRule = pageSize === "A4" ? "A4 portrait" : "letter portrait";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    @page {
      size: ${pageRule};
      margin: 14mm 16mm;
    }
    *, *::before, *::after {
      box-sizing: border-box;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #18181b;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .resume-entry {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .resume-section-heading {
      break-after: avoid;
      page-break-after: avoid;
    }
  </style>
</head>
<body>${bodyMarkup}</body>
</html>`;
}

export async function renderResumePdfFromHtml(input: RenderPdfInput): Promise<RenderPdfOutput> {
  const executablePath = process.env.CHROMIUM_EXECUTABLE_PATH || undefined;

  const browser = await chromium.launch({
    headless: true,
    executablePath,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();
    const fullHtml = wrapPrintableHtmlDocument(input.htmlMarkup, input.pageSize);

    await page.setContent(fullHtml, { waitUntil: "networkidle" });
    await page.emulateMedia({ media: "print" });

    const domChecks = await page.evaluate(async () => {
      await document.fonts.ready;
      const fontsLoaded = document.fonts.status === "loaded";
      const overflowDetected =
        document.documentElement.scrollWidth > document.documentElement.clientWidth + 2;
      const hasTextLayer = (document.body.innerText || "").trim().length > 0;
      return { fontsLoaded, overflowDetected, hasTextLayer };
    });

    if (!domChecks.hasTextLayer) {
      throw new Error("PDF pre-flight validation failed: document contains no extractable text.");
    }

    const pdfUint8 = await page.pdf({
      format: input.pageSize === "A4" ? "A4" : "Letter",
      printBackground: true,
      preferCSSPageSize: true,
    });

    const buffer = Buffer.from(pdfUint8);
    const pdfValidation = await validatePdfBuffer(buffer);

    if (!pdfValidation.valid) {
      throw new Error(pdfValidation.reason || "Generated PDF failed validation.");
    }

    return {
      buffer,
      validation: {
        ...pdfValidation,
        ...domChecks,
      },
    };
  } finally {
    await browser.close();
  }
}
