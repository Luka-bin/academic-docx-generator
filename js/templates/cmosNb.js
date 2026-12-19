/**
 * =============================================================================
 * TEMPLATE MODULE: js/templates/cmosNb.js
 * =============================================================================
 * STYLE: The Chicago Manual of Style, 18th Edition (Notes and Bibliography)
 *
 * KEY EDITION RULES IMPLEMENTED:
 *   - Unnumbered cover page separated by a Next-Page Section Break.
 *   - Main text (or optional Abstract) begins on Page 1.
 *   - Live 10pt Word footnotes (0.5" first-line indent) using CMOS 18th updates:
 *     city of publication omitted for modern books; shortened notes preferred
 *     over Ibid. for repeat references.
 *   - Centered bold "Bibliography" on a fresh final page with 0.5" hanging indents.
 * =============================================================================
 */

export function buildCmosNbContent(data, h) {
  const { title, student, course, instructor, date, includeAbstract, keywords, guided, font } = data;

  // Cover page + optional Abstract page
  let frontMatterXml =
    h.emptyLine.repeat(6) +
    h.centerP(h.r(title, { bold: true })) +
    h.emptyLine.repeat(5) +
    h.centerP(h.r(student)) +
    h.centerP(h.r(course)) +
    h.centerP(h.r(instructor)) +
    h.centerP(h.r(date), h.coverSectionBreak);

  if (includeAbstract) {
    frontMatterXml += h.abstractBlock(keywords, guided);
  }

  let bodyXml = "";
  let footnotesListXml = "";

  if (guided) {
    bodyXml =
      h.bodyP(
        h.r(
          "[Introduction Placeholder: Open with context and your research question, then close this paragraph with your thesis statement.] This template follows the 18th edition of The Chicago Manual of Style (Notes and Bibliography). Do not place an \"Introduction\" heading here; your cover page title serves that role. Every paragraph uses a 0.5-inch first-line indent and double spacing."
        ) + h.fnRef(1)
      ) +
      h.bodyP(
        h.r(
          "[Source Integration Placeholder: Paraphrase or analyze evidence, placing superscript footnote numbers immediately after closing punctuation.] Under CMOS 18th edition, city of publication is omitted for books published after 1900, and shortened notes (author surname, shortened title, page number) are preferred over Ibid. for repeat references."
        ) + h.fnRef(2)
      ) +
      h.headingL1("[Section 1 Heading: Centered, Bold, Title Case]") +
      h.headingL2("[Level 2 Subheading: Centered, Bold, Italic]") +
      h.bodyP(
        h.r(
          "[Body Paragraph Placeholder: Present your first major supporting claim with scholarly evidence.] Begin paragraphs immediately beneath headings with a standard 0.5-inch first-line indent and no extra blank lines. Cite peer-reviewed journal articles with full details and a stable DOI or URL on first mention."
        ) + h.fnRef(3)
      ) +
      h.headingL3("[Optional Level 3 Subheading: Flush Left, Bold]") +
      h.bodyP(
        h.r(
          "[Block Quotation Instruction: Use direct quotes sparingly. When a prose quotation runs 100 or more words (or five or more lines), introduce it with a sentence ending in a colon:]"
        )
      ) +
      h.blockQuoteP(
        h.r(
          "[Block Quote Placeholder: Indent every line 0.5 inches from the left margin, keep double spacing, and omit quotation marks. Place the footnote superscript immediately after the closing period.]"
        ) + h.fnRef(4)
      ) +
      h.headingL1("Conclusion") +
      h.bodyP(
        h.r(
          "[Conclusion Placeholder: Restate your thesis in fresh wording, synthesize your core evidence, and end with a concise takeaway. The Bibliography begins automatically on the next page.]"
        )
      );

    footnotesListXml =
      h.footnoteItem(
        1,
        h.r("Jane Smith and John Doe, ", { sz: font.fnSz }) +
          h.r("Foundations of Academic Research: Methods and Evidence", { sz: font.fnSz, italic: true }) +
          h.r(" (Academic Press, 2024), 14.", { sz: font.fnSz })
      ) +
      h.footnoteItem(
        2,
        h.r("Smith and Doe, ", { sz: font.fnSz }) +
          h.r("Foundations of Academic Research", { sz: font.fnSz, italic: true }) +
          h.r(", 22.", { sz: font.fnSz })
      ) +
      h.footnoteItem(
        3,
        h.r('Alex Taylor, "Evaluating Primary and Secondary Evidence," ', { sz: font.fnSz }) +
          h.r("Journal of Interdisciplinary Studies", { sz: font.fnSz, italic: true }) +
          h.r(" 42, no. 2 (2025): 118, https://doi.org/10.0000/example.", { sz: font.fnSz })
      ) +
      h.footnoteItem(
        4,
        h.r("Taylor, ", { sz: font.fnSz }) +
          h.r('"Evaluating Primary and Secondary Evidence,"', { sz: font.fnSz }) +
          h.r(" 121.", { sz: font.fnSz })
      );
  } else {
    bodyXml =
      h.bodyP(
        h.r("[Write your introduction and thesis statement here. Replace footnote 1 with your first cited source.]") +
          h.fnRef(1)
      ) +
      h.headingL1("[Section 1 Heading]") +
      h.headingL2("[Subheading 1A]") +
      h.bodyP(h.r("[Draft your analysis and supporting evidence here.]")) +
      h.headingL1("[Section 2 Heading]") +
      h.bodyP(h.r("[Draft your analysis and supporting evidence here.]")) +
      h.headingL1("Conclusion") +
      h.bodyP(h.r("[Restate your thesis in fresh wording and summarize your key findings.]"));

    footnotesListXml = h.footnoteItem(
      1,
      h.r("Author First Last, ", { sz: font.fnSz }) +
        h.r("Title of Scholarly Source", { sz: font.fnSz, italic: true }) +
        h.r(" (Publisher Name, 2025), 10, https://doi.org/10.0000/example.", { sz: font.fnSz })
    );
  }

  const refSectionXml =
    h.pageBreakP +
    h.centerP(h.r("Bibliography", { bold: true })) +
    h.refEntryP(
      h.r("Smith, Jane, and John Doe. ") +
        h.r("Foundations of Academic Research: Methods and Evidence", { italic: true }) +
        h.r(". Academic Press, 2024. https://www.example.com/book.")
    ) +
    h.refEntryP(
      h.r('Taylor, Alex. "Evaluating Primary and Secondary Evidence." ') +
        h.r("Journal of Interdisciplinary Studies", { italic: true }) +
        h.r(" 42, no. 2 (2025): 112–136. https://doi.org/10.0000/example.")
    );

  return { frontMatterXml, bodyXml, refSectionXml, footnotesListXml };
}
