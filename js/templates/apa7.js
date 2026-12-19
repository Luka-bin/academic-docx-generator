/**
 * =============================================================================
 * TEMPLATE MODULE: js/templates/apa7.js
 * =============================================================================
 * STYLE: APA Publication Manual, 7th Edition (Student Paper)
 *
 * KEY EDITION RULES IMPLEMENTED:
 *   - Title page is numbered Page 1 (top-right page number; optional ALL-CAPS
 *     running head on left if entered).
 *   - If Abstract is enabled, it appears on Page 2 (centered bold "Abstract",
 *     flush-left paragraph, indented italicized "Keywords:") and the main paper
 *     begins on Page 3 with the repeated bold paper title.
 *   - APA heading hierarchy: L1 Centered Bold, L2 Flush Left Bold, L3 Flush
 *     Left Bold Italic.
 *   - Double-spaced "References" page with sentence-case titles and italicized
 *     journal volume numbers.
 * =============================================================================
 */

export function buildApa7Content(data, h) {
  const { title, student, institution, course, instructor, date, includeAbstract, keywords, guided } = data;

  // Page 1: APA 7th Student Title Page
  let frontMatterXml =
    h.emptyLine.repeat(3) +
    h.centerP(h.r(title, { bold: true })) +
    h.emptyLine +
    h.centerP(h.r(student)) +
    h.centerP(h.r(institution)) +
    h.centerP(h.r(course)) +
    h.centerP(h.r(instructor)) +
    h.centerP(h.r(date)) +
    h.pageBreakP;

  // Optional Page 2: Abstract + Keywords (includes trailing page break)
  if (includeAbstract) {
    frontMatterXml += h.abstractBlock(keywords, guided);
  }

  // First page of main text always opens with the full bold paper title
  frontMatterXml += h.centerP(h.r(title, { bold: true }));

  let bodyXml = "";
  if (guided) {
    bodyXml =
      h.bodyP(
        h.r(
          "[Introduction Placeholder: Establish background context and close with your thesis statement.] This template follows APA 7th Edition (Student Paper). Do not add an \"Introduction\" heading; the repeated bold paper title above introduces the essay. Parenthetical citations include a comma between author and year (Smith & Doe, 2024, p. 14)."
        )
      ) +
      h.bodyP(
        h.r(
          "[Citation Formatting Instruction: Use an ampersand (&) inside parenthetical citations, and write out \"and\" in narrative citations such as Smith and Doe (2024). For three or more authors, APA 7th uses et al. starting on the very first citation (Taylor et al., 2025).]"
        )
      ) +
      h.headingL1("[Level 1 Heading: Centered, Bold, Title Case]") +
      h.headingL2("[Level 2 Heading: Flush Left, Bold, Title Case]") +
      h.bodyP(
        h.r(
          "[Body Paragraph Placeholder: Present your first major supporting theme and empirical evidence here.] Maintain double spacing throughout the entire manuscript, including headings, block quotations, and the References page."
        )
      ) +
      h.headingL3("[Level 3 Heading: Flush Left, Bold Italic, Title Case]") +
      h.bodyP(
        h.r(
          "[Block Quotation Instruction: Direct quotations of 40 or more words are formatted as double-spaced block quotations indented 0.5 inches from the left margin without quotation marks:]"
        )
      ) +
      h.blockQuoteP(
        h.r(
          "[Block Quote Placeholder: Indent every line 0.5 inches from the left margin and omit quotation marks. Place the parenthetical citation after the closing period with no extra period after the parenthesis.] (Taylor et al., 2025, p. 121)"
        )
      ) +
      h.headingL1("Conclusion") +
      h.bodyP(
        h.r(
          "[Conclusion Placeholder: Synthesize your evidence, reinforce your thesis, and note implications for future research or practice. The References list starts on the next page.]"
        )
      );
  } else {
    bodyXml =
      h.bodyP(h.r("[Write your introduction and thesis statement here (Author, 2025, p. 10).]")) +
      h.headingL1("[Section 1 Heading]") +
      h.headingL2("[Subheading 1A]") +
      h.bodyP(h.r("[Draft your analysis and supporting evidence here.]")) +
      h.headingL1("[Section 2 Heading]") +
      h.bodyP(h.r("[Draft your analysis and supporting evidence here.]")) +
      h.headingL1("Conclusion") +
      h.bodyP(h.r("[Restate your thesis in fresh wording and summarize your key findings.]"));
  }

  const refSectionXml =
    h.pageBreakP +
    h.centerP(h.r("References", { bold: true })) +
    h.refEntryP(
      h.r("Smith, J., & Doe, J. (2024). ") +
        h.r("Foundations of academic research: Methods and evidence", { italic: true }) +
        h.r(". Academic Press. https://doi.org/10.0000/book-example")
    ) +
    h.refEntryP(
      h.r("Taylor, A., Lee, M., & Chen, S. (2025). Evaluating primary and secondary evidence. ") +
        h.r("Journal of Interdisciplinary Studies", { italic: true }) +
        h.r(", ") +
        h.r("42", { italic: true }) +
        h.r("(2), 112–136. https://doi.org/10.0000/example")
    );

  return { frontMatterXml, bodyXml, refSectionXml, footnotesListXml: "" };
}
