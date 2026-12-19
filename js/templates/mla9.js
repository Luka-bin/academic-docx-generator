/**
 * =============================================================================
 * TEMPLATE MODULE: js/templates/mla9.js
 * =============================================================================
 * STYLE: MLA Handbook, 9th Edition
 *
 * KEY EDITION RULES IMPLEMENTED:
 *   - No separate cover page: top-left 4-line identification block (Student,
 *     Instructor, Course, Day Month Year) followed by centered unbolded Title.
 *   - Running header on every page displays "LastName #" flush right.
 *   - In-text citations use (Author page) with no comma and no "p." prefix.
 *   - Centered unbolded "Works Cited" page with 0.5" hanging indents.
 * =============================================================================
 */

export function buildMla9Content(data, h) {
  const { title, student, instructor, course, date, includeAbstract, keywords, guided } = data;

  // Page 1: Standard MLA 4-line block + centered unbolded title
  let frontMatterXml =
    h.leftP(h.r(student)) +
    h.leftP(h.r(instructor)) +
    h.leftP(h.r(course)) +
    h.leftP(h.r(date)) +
    h.centerP(h.r(title));

  // Optional instructor-requested Abstract directly below title, followed by page break
  if (includeAbstract) {
    frontMatterXml += h.abstractBlock(keywords, guided);
  }

  let bodyXml = "";
  if (guided) {
    bodyXml =
      h.bodyP(
        h.r(
          "[Introduction Placeholder: Introduce your subject and close with your thesis statement.] This template follows the 9th edition of the MLA Handbook. Standard MLA papers omit a separate cover page, placing your four-line identification block flush left at the top of Page 1 above an unbolded title. Parenthetical citations list the author's last name and page number with no comma (Smith and Doe 14)."
        )
      ) +
      h.bodyP(
        h.r(
          "[Citation Formatting Instruction: Every page shows your surname and page number in the upper-right header. For works with three or more authors, use et al. after the first author's last name (Taylor et al. 118). If you name the author in your sentence, place only the page number inside the parentheses.]"
        )
      ) +
      h.headingL1("[Optional Level 1 Heading: Flush Left, Bold]") +
      h.headingL2("[Optional Level 2 Subheading: Flush Left, Italic]") +
      h.bodyP(
        h.r(
          "[Body Paragraph Placeholder: Develop your primary analytical argument here.] MLA allows optional section headings in longer essays when applied consistently. When a prose quotation exceeds four typed lines, format it as a block quotation:"
        )
      ) +
      h.blockQuoteP(
        h.r(
          "[Block Quote Placeholder: Indent every line 0.5 inches from the left margin, keep double spacing, and omit quotation marks. Place the parenthetical citation after the closing period with no additional period following the parenthesis.] (Taylor et al. 121)"
        )
      ) +
      h.headingL1("Conclusion") +
      h.bodyP(
        h.r(
          "[Conclusion Placeholder: Bring your argument together, revisit your thesis in fresh language, and close with a final analytical insight. The Works Cited page begins on the next page under a centered, unbolded heading.]"
        )
      );
  } else {
    bodyXml =
      h.bodyP(h.r("[Write your introduction and thesis statement here (Author 10).]")) +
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
    h.centerP(h.r("Works Cited")) +
    h.refEntryP(
      h.r("Smith, Jane, and John Doe. ") +
        h.r("Foundations of Academic Research: Methods and Evidence", { italic: true }) +
        h.r(". Academic Press, 2024.")
    ) +
    h.refEntryP(
      h.r('Taylor, Alex, et al. "Evaluating Primary and Secondary Evidence." ') +
        h.r("Journal of Interdisciplinary Studies", { italic: true }) +
        h.r(", vol. 42, no. 2, 2025, pp. 112–36. https://doi.org/10.0000/example.")
    );

  return { frontMatterXml, bodyXml, refSectionXml, footnotesListXml: "" };
}
