/**
 * =============================================================================
 * MODULE: js/ooxml.js (WordprocessingML / OOXML Document Engine)
 * =============================================================================
 * ROLE:
 *   Provides low-level Word XML builders (runs, paragraphs, indents, headings,
 *   footnotes, optional Abstract block) and assembles the 9 mandatory OOXML
 *   files required inside every valid .docx package.
 *
 * OOXML UNITS REFERENCE (for maintainers):
 *   - Margins / Indents / Page Size use TWIPS (1 inch = 1440 twips, 0.5" = 720)
 *   - Standard US Letter page: 8.5" x 11" = 12240 x 15840 twips
 *   - Line spacing (lineRule="auto"): 240 = single-spaced, 480 = double-spaced
 *   - Font size (w:sz): half-points (24 = 12pt, 22 = 11pt, 20 = 10pt)
 *
 * EXPORTS:
 *   - escXml(str)
 *   - createOoxmlHelpers(font, styleKey, singleRef)
 *   - assembleDocxPackage(params)
 * =============================================================================
 */

export function escXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Factory returning style-aware OOXML paragraph and inline-run builders.
 * Passed as `h` into every style module under js/templates/.
 */
export function createOoxmlHelpers(font, styleKey, singleRef) {
  const safeFamily = escXml(font.family);

  /** Text run (<w:r>) with explicit font, size, bold, and italic flags */
  function r(text, opts = {}) {
    const sz = opts.sz || font.sz;
    let rPr = `<w:rFonts w:ascii="${safeFamily}" w:hAnsi="${safeFamily}" w:cs="${safeFamily}"/>`;
    if (opts.bold) rPr += `<w:b/><w:bCs/>`;
    if (opts.italic) rPr += `<w:i/><w:iCs/>`;
    rPr += `<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/>`;
    return `<w:r><w:rPr>${rPr}</w:rPr><w:t xml:space="preserve">${escXml(text)}</w:t></w:r>`;
  }

  /** Live Word superscript footnote reference (<w:footnoteReference>) */
  function fnRef(id) {
    return (
      `<w:r>` +
      `<w:rPr>` +
      `<w:rStyle w:val="FootnoteReference"/>` +
      `<w:rFonts w:ascii="${safeFamily}" w:hAnsi="${safeFamily}" w:cs="${safeFamily}"/>` +
      `<w:vertAlign w:val="superscript"/>` +
      `</w:rPr>` +
      `<w:footnoteReference w:id="${id}"/>` +
      `</w:r>`
    );
  }

  const emptyLine = `<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="480" w:lineRule="auto"/></w:pPr></w:p>`;
  const pageBreakP = `<w:p><w:r><w:br w:type="page"/></w:r></w:p>`;

  /** Standard double-spaced body paragraph with 0.5-inch first-line indent */
  function bodyP(runsXml) {
    return (
      `<w:p>` +
      `<w:pPr>` +
      `<w:spacing w:before="0" w:after="0" w:line="480" w:lineRule="auto"/>` +
      `<w:ind w:firstLine="720"/>` +
      `<w:jc w:val="left"/>` +
      `</w:pPr>` +
      runsXml +
      `</w:p>`
    );
  }

  /** Double-spaced flush-left paragraph (no first-line indent: Abstracts, MLA header, L2/L3 headings) */
  function leftP(runsXml) {
    return (
      `<w:p>` +
      `<w:pPr>` +
      `<w:spacing w:before="0" w:after="0" w:line="480" w:lineRule="auto"/>` +
      `<w:jc w:val="left"/>` +
      `</w:pPr>` +
      runsXml +
      `</w:p>`
    );
  }

  /** Double-spaced centered paragraph (Cover pages, titles, L1 headings) */
  function centerP(runsXml, extraPPr = "") {
    return (
      `<w:p>` +
      `<w:pPr>` +
      `<w:spacing w:before="0" w:after="0" w:line="480" w:lineRule="auto"/>` +
      `<w:jc w:val="center"/>` +
      extraPPr +
      `</w:pPr>` +
      runsXml +
      `</w:p>`
    );
  }

  /** Block quotation: double-spaced, 0.5-inch left indent on all lines */
  function blockQuoteP(runsXml) {
    return (
      `<w:p>` +
      `<w:pPr>` +
      `<w:spacing w:before="0" w:after="0" w:line="480" w:lineRule="auto"/>` +
      `<w:ind w:left="720" w:firstLine="0"/>` +
      `<w:jc w:val="left"/>` +
      `</w:pPr>` +
      runsXml +
      `</w:p>`
    );
  }

  /** Bibliography / References / Works Cited entry with 0.5-inch hanging indent */
  function refEntryP(runsXml) {
    const spacing = singleRef
      ? `<w:spacing w:before="0" w:after="240" w:line="240" w:lineRule="auto"/>`
      : `<w:spacing w:before="0" w:after="0" w:line="480" w:lineRule="auto"/>`;
    return (
      `<w:p>` +
      `<w:pPr>` +
      spacing +
      `<w:ind w:left="720" w:hanging="720"/>` +
      `<w:jc w:val="left"/>` +
      `</w:pPr>` +
      runsXml +
      `</w:p>`
    );
  }

  /** Individual footnote entry inside word/footnotes.xml */
  function footnoteItem(id, runsXml) {
    return (
      `<w:footnote w:id="${id}">` +
      `<w:p>` +
      `<w:pPr>` +
      `<w:pStyle w:val="FootnoteText"/>` +
      `<w:spacing w:before="0" w:after="80" w:line="240" w:lineRule="auto"/>` +
      `<w:ind w:firstLine="720"/>` +
      `</w:pPr>` +
      `<w:r>` +
      `<w:rPr>` +
      `<w:rFonts w:ascii="${safeFamily}" w:hAnsi="${safeFamily}" w:cs="${safeFamily}"/>` +
      `<w:sz w:val="${font.fnSz}"/><w:szCs w:val="${font.fnSz}"/>` +
      `</w:rPr>` +
      `<w:footnoteRef/>` +
      `</w:r>` +
      r(". ", { sz: font.fnSz }) +
      runsXml +
      `</w:p>` +
      `</w:footnote>`
    );
  }

  /** Style-adaptive heading hierarchy */
  function headingL1(text) {
    if (styleKey === "mla9") return leftP(r(text, { bold: true }));
    return centerP(r(text, { bold: true }));
  }

  function headingL2(text) {
    if (styleKey === "apa7") return leftP(r(text, { bold: true }));
    if (styleKey === "mla9") return leftP(r(text, { italic: true }));
    return centerP(r(text, { bold: true, italic: true }));
  }

  function headingL3(text) {
    if (styleKey === "apa7") return leftP(r(text, { bold: true, italic: true }));
    return leftP(r(text, { bold: true }));
  }

  /**
   * Optional Abstract page builder tailored to the active style.
   * Ends with a page break so the main paper body starts cleanly on the next page.
   */
  function abstractBlock(keywordsText, guided) {
    const isMla = styleKey === "mla9";
    const headingXml = isMla
      ? centerP(r("Abstract"))
      : centerP(r("Abstract", { bold: true }));

    const bodyPrompt = guided
      ? isMla
        ? "[Instruction: MLA 9th papers do not require an abstract unless specifically requested by your instructor. Write a concise 150-250 word single-paragraph summary of your research question, thesis, primary evidence, and conclusions. Do not indent the first line of the abstract paragraph.]"
        : "[Instruction: Replace this placeholder with a concise, single-paragraph summary of 150-250 words covering your core research question, thesis, method or sources, key findings, and conclusion. Keep this paragraph flush left with no first-line indent and double spacing throughout.]"
      : "[Insert your 150-250 word Abstract here (flush left, single paragraph, no first-line indent).]";

    const kwValue = keywordsText
      ? keywordsText
      : "[keyword 1, keyword 2, keyword 3, keyword 4]";

    const keywordsXml = bodyP(
      r("Keywords: ", { italic: true }) + r(kwValue)
    );

    return headingXml + leftP(r(bodyPrompt)) + keywordsXml + pageBreakP;
  }

  /** Section break placing CMOS cover pages in their own unnumbered section (header2.xml = rId5) */
  const coverSectionBreak =
    `<w:sectPr>` +
    `<w:type w:val="nextPage"/>` +
    `<w:headerReference w:type="default" r:id="rId5"/>` +
    `<w:pgSz w:w="12240" w:h="15840"/>` +
    `<w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/>` +
    `</w:sectPr>`;

  return {
    r,
    fnRef,
    emptyLine,
    pageBreakP,
    bodyP,
    leftP,
    centerP,
    blockQuoteP,
    refEntryP,
    footnoteItem,
    headingL1,
    headingL2,
    headingL3,
    abstractBlock,
    coverSectionBreak,
  };
}

/**
 * Assembles the complete set of 9 OOXML files needed for a valid .docx archive.
 */
export function assembleDocxPackage({
  font,
  styleKey,
  runningHead,
  lastName,
  frontMatterXml,
  bodyXml,
  refSectionXml,
  footnotesListXml,
}) {
  const safeFamily = escXml(font.family);
  const headerRunPr =
    `<w:rPr>` +
    `<w:rFonts w:ascii="${safeFamily}" w:hAnsi="${safeFamily}" w:cs="${safeFamily}"/>` +
    `<w:sz w:val="${font.sz}"/><w:szCs w:val="${font.sz}"/>` +
    `</w:rPr>`;

  const pageFieldRuns =
    `<w:r>${headerRunPr}<w:fldChar w:fldCharType="begin"/></w:r>` +
    `<w:r>${headerRunPr}<w:instrText xml:space="preserve"> PAGE </w:instrText></w:r>` +
    `<w:r>${headerRunPr}<w:fldChar w:fldCharType="separate"/></w:r>` +
    `<w:r>${headerRunPr}<w:t>1</w:t></w:r>` +
    `<w:r>${headerRunPr}<w:fldChar w:fldCharType="end"/></w:r>`;

  // Build active running header (word/header1.xml -> rId4)
  let header1InnerXml = "";
  if (styleKey === "apa7" && runningHead) {
    // Flush-left ALL-CAPS running head + right-aligned tab stop at 6.5" (9360 twips)
    header1InnerXml =
      `<w:p>` +
      `<w:pPr>` +
      `<w:pStyle w:val="Header"/>` +
      `<w:tabs><w:tab w:val="right" w:pos="9360"/></w:tabs>` +
      `</w:pPr>` +
      `<w:r>${headerRunPr}<w:t xml:space="preserve">${escXml(runningHead)}</w:t></w:r>` +
      `<w:r><w:tab/></w:r>` +
      pageFieldRuns +
      `</w:p>`;
  } else if (styleKey === "mla9") {
    header1InnerXml =
      `<w:p>` +
      `<w:pPr><w:pStyle w:val="Header"/><w:jc w:val="right"/></w:pPr>` +
      `<w:r>${headerRunPr}<w:t xml:space="preserve">${escXml(lastName)} </w:t></w:r>` +
      pageFieldRuns +
      `</w:p>`;
  } else {
    header1InnerXml =
      `<w:p>` +
      `<w:pPr><w:pStyle w:val="Header"/><w:jc w:val="right"/></w:pPr>` +
      pageFieldRuns +
      `</w:p>`;
  }

  const header1Xml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
    `<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">` +
    header1InnerXml +
    `</w:hdr>`;

  // Blank header (word/header2.xml -> rId5) used exclusively on CMOS cover pages
  const header2Xml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
    `<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">` +
    `<w:p><w:pPr><w:pStyle w:val="Header"/></w:pPr></w:p>` +
    `</w:hdr>`;

  const bodySectPr =
    `<w:sectPr>` +
    `<w:headerReference w:type="default" r:id="rId4"/>` +
    `<w:pgSz w:w="12240" w:h="15840"/>` +
    `<w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/>` +
    `<w:pgNumType w:start="1"/>` +
    `</w:sectPr>`;

  const documentXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
    `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ` +
    `xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
    `<w:body>` +
    frontMatterXml +
    bodyXml +
    refSectionXml +
    bodySectPr +
    `</w:body></w:document>`;

  const contentTypesXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
    `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
    `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
    `<Default Extension="xml" ContentType="application/xml"/>` +
    `<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>` +
    `<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>` +
    `<Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>` +
    `<Override PartName="/word/footnotes.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footnotes+xml"/>` +
    `<Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>` +
    `<Override PartName="/word/header2.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>` +
    `</Types>`;

  const rootRelsXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>` +
    `</Relationships>`;

  const docRelsXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>` +
    `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>` +
    `<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footnotes" Target="footnotes.xml"/>` +
    `<Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>` +
    `<Relationship Id="rId5" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header2.xml"/>` +
    `</Relationships>`;

  const stylesXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
    `<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">` +
    `<w:docDefaults>` +
    `<w:rPrDefault><w:rPr>` +
    `<w:rFonts w:ascii="${safeFamily}" w:hAnsi="${safeFamily}" w:cs="${safeFamily}"/>` +
    `<w:sz w:val="${font.sz}"/><w:szCs w:val="${font.sz}"/>` +
    `</w:rPr></w:rPrDefault>` +
    `<w:pPrDefault><w:pPr>` +
    `<w:spacing w:before="0" w:after="0" w:line="480" w:lineRule="auto"/>` +
    `</w:pPr></w:pPrDefault>` +
    `</w:docDefaults>` +
    `<w:style w:type="paragraph" w:default="1" w:styleId="Normal">` +
    `<w:name w:val="Normal"/>` +
    `</w:style>` +
    `<w:style w:type="paragraph" w:styleId="FootnoteText">` +
    `<w:name w:val="footnote text"/>` +
    `<w:basedOn w:val="Normal"/>` +
    `<w:pPr><w:spacing w:before="0" w:after="80" w:line="240" w:lineRule="auto"/></w:pPr>` +
    `<w:rPr><w:sz w:val="${font.fnSz}"/><w:szCs w:val="${font.fnSz}"/></w:rPr>` +
    `</w:style>` +
    `<w:style w:type="character" w:styleId="FootnoteReference">` +
    `<w:name w:val="footnote reference"/>` +
    `<w:rPr><w:vertAlign w:val="superscript"/></w:rPr>` +
    `</w:style>` +
    `<w:style w:type="paragraph" w:styleId="Header">` +
    `<w:name w:val="header"/>` +
    `<w:basedOn w:val="Normal"/>` +
    `<w:pPr><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/></w:pPr>` +
    `</w:style>` +
    `</w:styles>`;

  const settingsXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
    `<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">` +
    `<w:updateFields w:val="true"/>` +
    `<w:footnotePr>` +
    `<w:footnote w:id="-1"/>` +
    `<w:footnote w:id="0"/>` +
    `</w:footnotePr>` +
    `</w:settings>`;

  const footnotesXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
    `<w:footnotes xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">` +
    `<w:footnote w:type="separator" w:id="-1">` +
    `<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/></w:pPr>` +
    `<w:r><w:separator/></w:r></w:p>` +
    `</w:footnote>` +
    `<w:footnote w:type="continuationSeparator" w:id="0">` +
    `<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/></w:pPr>` +
    `<w:r><w:continuationSeparator/></w:r></w:p>` +
    `</w:footnote>` +
    (footnotesListXml || "") +
    `</w:footnotes>`;

  return [
    { name: "[Content_Types].xml", content: contentTypesXml },
    { name: "_rels/.rels", content: rootRelsXml },
    { name: "word/_rels/document.xml.rels", content: docRelsXml },
    { name: "word/document.xml", content: documentXml },
    { name: "word/styles.xml", content: stylesXml },
    { name: "word/settings.xml", content: settingsXml },
    { name: "word/footnotes.xml", content: footnotesXml },
    { name: "word/header1.xml", content: header1Xml },
    { name: "word/header2.xml", content: header2Xml },
  ];
}
