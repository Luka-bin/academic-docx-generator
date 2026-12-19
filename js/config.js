/**
 * =============================================================================
 * MODULE: js/config.js (Style Metadata & Formatting Utilities)
 * =============================================================================
 * ROLE:
 *   Central registry of rules, UI labels, defaults, and filename helpers for
 *   every supported citation style.
 *
 * ARCHITECTURE NOTE:
 *   To add a new academic format (e.g., IEEE or Turabian):
 *     1. Add its metadata object to STYLE_CONFIG below.
 *     2. Create a matching template file under js/templates/.
 *     3. Register the builder inside TEMPLATE_BUILDERS in js/app.js.
 *
 * EXPORTS:
 *   - STYLE_CONFIG
 *   - parseFontChoice(fontValue)
 *   - getLastName(fullName)
 *   - buildFilename(courseValue, styleKey)
 * =============================================================================
 */

export const STYLE_CONFIG = {
  "cmos-nb": {
    label: "CMOS 18th — Notes & Bibliography",
    slug: "CMOS18_NB",
    defaultRefSpacing: "single",
    dateHint: "Format: Month Day, Year (e.g., October 15, 2026)",
    datePlaceholder: "October 15, 2026",
    previewLabel: "Cover Page Preview (Unnumbered)",
    abstractHint: "Adds a centered bold Abstract on Page 1 before the essay body (Page 2).",
    abstractPageNum: "1",
    specPaging: "Unnumbered cover • Body starts at Page 1 (top right)",
    specHeadings: "L1 Bold Center • L2 Bold Italic Center • L3 Flush Left Bold",
    specCitations: "Real Word footnotes (10pt) + 0.5\" hanging Bibliography",
  },
  "cmos-ad": {
    label: "CMOS 18th — Author-Date",
    slug: "CMOS18_AD",
    defaultRefSpacing: "single",
    dateHint: "Format: Month Day, Year (e.g., October 15, 2026)",
    datePlaceholder: "October 15, 2026",
    previewLabel: "Cover Page Preview (Unnumbered)",
    abstractHint: "Adds a centered bold Abstract on Page 1 before the essay body (Page 2).",
    abstractPageNum: "1",
    specPaging: "Unnumbered cover • Body starts at Page 1 (top right)",
    specHeadings: "L1 Bold Center • L2 Bold Italic Center • L3 Flush Left Bold",
    specCitations: "In-text (Author Year, p.) + 0.5\" hanging References",
  },
  apa7: {
    label: "APA 7th Edition — Student Paper",
    slug: "APA7",
    defaultRefSpacing: "double",
    dateHint: "Format: Month Day, Year (e.g., October 15, 2026)",
    datePlaceholder: "October 15, 2026",
    previewLabel: "Title Page Preview (Page 1)",
    abstractHint: "Adds APA 7th Abstract + Keywords on Page 2; body begins on Page 3.",
    abstractPageNum: "2",
    specPaging: "Title page is Page 1 • Body opens with repeated bold title",
    specHeadings: "L1 Bold Center • L2 Flush Left Bold • L3 Flush Left Bold Italic",
    specCitations: "In-text (Author, Year, p. X) + double-spaced References",
  },
  mla9: {
    label: "MLA 9th Edition",
    slug: "MLA9",
    defaultRefSpacing: "double",
    dateHint: "Format: Day Month Year (e.g., 15 October 2026)",
    datePlaceholder: "15 October 2026",
    previewLabel: "First Page Preview (No Cover Page)",
    abstractHint: "MLA rarely requires an abstract; adds an optional unbolded Abstract below the title.",
    abstractPageNum: "1",
    specPaging: "No cover page • Header: LastName 1 (top right, all pages)",
    specHeadings: "Unbolded title • L1 Flush Left Bold • L2 Flush Left Italic",
    specCitations: "In-text (Author page) + unbolded Works Cited page",
  },
};

/**
 * Parses dropdown values formatted as "Font Family|HalfPoints" (e.g., "Times New Roman|24").
 * OOXML measures font sizes in half-points (24 = 12pt, 22 = 11pt, 20 = 10pt).
 */
export function parseFontChoice(fontValue) {
  const [family = "Times New Roman", szStr = "24"] = String(fontValue).split("|");
  const sz = parseInt(szStr, 10) || 24;
  return {
    family,
    sz,
    pt: sz / 2,
    fnSz: 20, // Standard 10pt for Word footnotes
  };
}

/**
 * Extracts the surname for MLA running headers ("LastName 1").
 */
export function getLastName(fullName) {
  const cleaned = String(fullName || "").trim();
  if (!cleaned) return "LastName";
  const parts = cleaned.split(/\s+/);
  return parts[parts.length - 1];
}

/**
 * Builds a clean, filesystem-safe .docx filename from Course + Style.
 */
export function buildFilename(courseValue, styleKey) {
  const cfg = STYLE_CONFIG[styleKey] || STYLE_CONFIG["cmos-nb"];
  const rawCourse = String(courseValue || "").trim().split(/[:\-]/)[0].trim();
  const safeCourse = rawCourse
    ? rawCourse.replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_+|_+$/g, "")
    : "Academic";
  return `${safeCourse}_Paper_${cfg.slug}.docx`;
}
