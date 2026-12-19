/**
 * =============================================================================
 * TEMPLATE MODULE: js/templates/cmosAd.js
 * =============================================================================
 * STYLE: The Chicago Manual of Style, 18th Edition (Author-Date)
 *
 * KEY EDITION RULES IMPLEMENTED:
 *   - Unnumbered cover page separated by a Next-Page Section Break.
 *   - In-text citations use (Author Year, page) with NO comma before the year.
 *   - Reference list titled "References" (centered, bold) with publication year
 *     immediately following the author name and city of publication omitted.
 * =============================================================================
 */

export function buildCmosAdContent(data, h) {
  const { title, student, course, instructor, date, includeAbstract, keywords, guided } = data;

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
  if (guided) {
    bodyXml =
      h.bodyP(
        h.r(
          "[Introduction Placeholder: Introduce your topic and conclude this paragraph with your thesis statement.] This template follows CMOS 18th Edition (Author-Date). Parenthetical citations list author surname and year with no comma between them, followed by a comma and page number when citing a specific passage (Smith and Doe 2024, 14)."
        )
      ) +
      h.bodyP(
        h.r(
          "[Multi-Author Citation Instruction: For sources with three or more authors, list the first surname followed by et al. in every in-text citation (Taylor et al. 2025, 118). Place the sentence period after the closing parenthesis.]"
        )
      ) +
      h.headingL1("[Section 1 Heading: Centered, Bold, Title Case]") +
      h.headingL2("[Level 2 Subheading: Centered, Bold, Italic]") +
      h.bodyP(
        h.r(
          "[Body Paragraph Placeholder: Develop your primary analytical argument here.] Under CMOS 18th edition, reference list entries place the publication year immediately after the author's name without parentheses and omit the city of publication for modern books (Smith and Doe 2024, 22)."
        )
      ) +
      h.headingL3("[Optional Level 3 Subheading: Flush Left, Bold]") +
      h.bodyP(
        h.r(
          "[Block Quotation Instruction: Format direct quotations of 100 or more words as an indented block quotation introduced by a colon:]"
        )
      ) +
      h.blockQuoteP(
        h.r(
          "[Block Quote Placeholder: Indent all lines 0.5 inches from the left margin and omit quotation marks. Place the parenthetical citation after the closing period with no additional period after the parenthesis.] (Taylor et al. 2025, 121)"
        )
      ) +
      h.headingL1("Conclusion") +
      h.bodyP(
        h.r(
          "[Conclusion Placeholder: Synthesize your evidence, restate your thesis in fresh wording, and close with your central takeaway. The References list begins on the next page.]"
        )
      );
  } else {
    bodyXml =
      h.bodyP(h.r("[Write your introduction and thesis statement here (Author 2025, 10).]")) +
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
      h.r("Smith, Jane, and John Doe. 2024. ") +
        h.r("Foundations of Academic Research: Methods and Evidence", { italic: true }) +
        h.r(". Academic Press. https://www.example.com/book.")
    ) +
    h.refEntryP(
      h.r('Taylor, Alex, Morgan Lee, and Samira Chen. 2025. "Evaluating Primary and Secondary Evidence." ') +
        h.r("Journal of Interdisciplinary Studies", { italic: true }) +
        h.r(" 42 (2): 112–136. https://doi.org/10.0000/example.")
    );

  return { frontMatterXml, bodyXml, refSectionXml, footnotesListXml: "" };
}
