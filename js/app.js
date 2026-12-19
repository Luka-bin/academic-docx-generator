/**
 * =============================================================================
 * MODULE: js/app.js (Application Controller & Entry Point)
 * =============================================================================
 * ROLE:
 *   Connects the HTML form controls to the live preview renderer and the OOXML
 *   generation pipeline.
 *
 * DATA FLOW:
 *   User Input -> collectFormData()
 *     ├──> renderPreview()         (updates simulated Page 1 / Abstract sheet)
 *     └──> handleDownload()
 *            ├──> TEMPLATE_BUILDERS[style](data, helpers)
 *            ├──> assembleDocxPackage(...)
 *            └──> createZipBlob(files) -> browser .docx download
 *
 * DEPENDENCIES:
 *   - ./config.js
 *   - ./ooxml.js
 *   - ./zip.js
 *   - ./templates/{cmosNb,cmosAd,apa7,mla9}.js
 * =============================================================================
 */

import { STYLE_CONFIG, parseFontChoice, getLastName, buildFilename } from "./config.js";
import { createOoxmlHelpers, assembleDocxPackage } from "./ooxml.js";
import { createZipBlob } from "./zip.js";
import { buildCmosNbContent } from "./templates/cmosNb.js";
import { buildCmosAdContent } from "./templates/cmosAd.js";
import { buildApa7Content } from "./templates/apa7.js";
import { buildMla9Content } from "./templates/mla9.js";

// Registry mapping dropdown values to their dedicated style builder module
const TEMPLATE_BUILDERS = {
  "cmos-nb": buildCmosNbContent,
  "cmos-ad": buildCmosAdContent,
  apa7: buildApa7Content,
  mla9: buildMla9Content,
};

// DOM references
const inputs = {
  style: document.getElementById("citationStyle"),
  title: document.getElementById("paperTitle"),
  student: document.getElementById("studentName"),
  course: document.getElementById("courseName"),
  instructor: document.getElementById("instructorName"),
  date: document.getElementById("dueDate"),
  institution: document.getElementById("institutionName"),
  runningHead: document.getElementById("runningHead"),
  includeAbstract: document.getElementById("includeAbstract"),
  keywords: document.getElementById("keywordsInput"),
  fontChoice: document.getElementById("fontChoice"),
  refSpacing: document.getElementById("refSpacing"),
  templateMode: document.getElementById("templateMode"),
};

const ui = {
  form: document.getElementById("generatorForm"),
  dateHint: document.getElementById("dateHint"),
  abstractHint: document.getElementById("abstractHint"),
  institutionWrap: document.getElementById("institutionWrap"),
  runningHeadWrap: document.getElementById("runningHeadWrap"),
  keywordsWrap: document.getElementById("keywordsWrap"),
  downloadBtn: document.getElementById("downloadBtn"),
  downloadBtnText: document.getElementById("downloadBtnText"),
  resetBtn: document.getElementById("resetBtn"),
  statusBox: document.getElementById("statusBox"),
  specFont: document.getElementById("specFont"),
  specPaging: document.getElementById("specPaging"),
  specHeadings: document.getElementById("specHeadings"),
  specCitations: document.getElementById("specCitations"),
  previewTitleLabel: document.getElementById("previewTitleLabel"),
  previewBadge: document.getElementById("previewBadge"),
  previewTabs: document.getElementById("previewTabs"),
  tabPage1: document.getElementById("tabPage1"),
  tabAbstract: document.getElementById("tabAbstract"),
  paperSheet: document.getElementById("paperSheet"),
};

// Track which simulated page is visible in the preview card ("page1" | "abstract")
let activePreviewTab = "page1";

function escHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Reads and normalizes all form values with safe instructional defaults.
 */
function collectFormData() {
  const styleKey = inputs.style.value;
  const cfg = STYLE_CONFIG[styleKey];
  const font = parseFontChoice(inputs.fontChoice.value);

  return {
    styleKey,
    cfg,
    font,
    title: inputs.title.value.trim() || "[Title of Your Paper: An Analytical Subtitle]",
    student: inputs.student.value.trim() || "[Student Name]",
    course: inputs.course.value.trim() || "[Course Number and Title]",
    instructor: inputs.instructor.value.trim() || "[Instructor Name]",
    date: inputs.date.value.trim() || cfg.datePlaceholder,
    institution: inputs.institution.value.trim() || "[Department, Institution Name]",
    runningHead: inputs.runningHead.value.trim().toUpperCase().slice(0, 50),
    lastName: getLastName(inputs.student.value.trim() || "LastName"),
    includeAbstract: inputs.includeAbstract.checked,
    keywords: inputs.keywords.value.trim(),
    singleRef: inputs.refSpacing.value === "single",
    guided: inputs.templateMode.value === "guided",
  };
}

/**
 * Synchronizes conditional form fields (APA fields, Abstract keywords, default spacing).
 */
function syncConditionalFields(resetSpacing = false) {
  const styleKey = inputs.style.value;
  const cfg = STYLE_CONFIG[styleKey];

  if (resetSpacing) {
    inputs.refSpacing.value = cfg.defaultRefSpacing;
  }

  const isApa = styleKey === "apa7";
  ui.institutionWrap.classList.toggle("hidden", !isApa);
  ui.runningHeadWrap.classList.toggle("hidden", !isApa);

  const showAbstract = inputs.includeAbstract.checked;
  ui.keywordsWrap.classList.toggle("hidden", !showAbstract);
  ui.previewTabs.classList.toggle("hidden", !showAbstract);

  if (!showAbstract && activePreviewTab === "abstract") {
    setPreviewTab("page1");
  }

  ui.dateHint.textContent = cfg.dateHint;
  inputs.date.placeholder = cfg.datePlaceholder;
  ui.abstractHint.textContent = cfg.abstractHint;

  renderPreview();
}

function setPreviewTab(tabName) {
  activePreviewTab = tabName;
  const isPage1 = tabName === "page1";
  ui.tabPage1.classList.toggle("active", isPage1);
  ui.tabPage1.setAttribute("aria-selected", String(isPage1));
  ui.tabAbstract.classList.toggle("active", !isPage1);
  ui.tabAbstract.setAttribute("aria-selected", String(!isPage1));
  renderPreview();
}

/**
 * Updates the download button filename, spec bar, and simulated Word sheet preview.
 */
function renderPreview() {
  const data = collectFormData();
  const { styleKey, cfg, font } = data;

  ui.downloadBtnText.textContent = `Download ${buildFilename(inputs.course.value, styleKey)}`;
  ui.specFont.textContent = `1" all sides • ${font.pt}pt ${font.family}`;
  ui.specPaging.textContent = cfg.specPaging;
  ui.specHeadings.textContent = cfg.specHeadings;
  ui.specCitations.textContent = cfg.specCitations;
  ui.previewBadge.textContent = cfg.label;

  ui.paperSheet.style.fontFamily =
    font.family === "Times New Roman" || font.family === "Georgia"
      ? `"${font.family}", Times, Georgia, serif`
      : `"${font.family}", -apple-system, sans-serif`;

  // Render Abstract Preview Tab when active
  if (activePreviewTab === "abstract" && data.includeAbstract) {
    ui.previewTitleLabel.textContent = `Abstract Page Preview (Page ${cfg.abstractPageNum})`;
    const rhLeft = styleKey === "apa7" ? escHtml(data.runningHead) : "";
    const rhRight =
      styleKey === "mla9"
        ? `${escHtml(data.lastName)} ${cfg.abstractPageNum}`
        : cfg.abstractPageNum;
    const headingClass = styleKey === "mla9" ? "paper-center-heading" : "paper-center-heading bold";
    const kwDisplay = data.keywords || "[keyword 1, keyword 2, keyword 3, keyword 4]";

    ui.paperSheet.innerHTML = `
      <div class="paper-running-header">
        <span class="rh-left">${rhLeft}</span>
        <span class="rh-right">${rhRight}</span>
      </div>
      <div class="paper-abstract-body">
        <div class="${headingClass}">Abstract</div>
        <p class="paper-sample-flush">
          [150-250 word single-paragraph summary of your thesis, method, key evidence, and conclusions. Flush left with no first-line indent.]
        </p>
        <p class="paper-keywords"><em>Keywords:</em> ${escHtml(kwDisplay)}</p>
      </div>
    `;
    return;
  }

  // Render Page 1 Preview
  ui.previewTitleLabel.textContent = cfg.previewLabel;

  if (styleKey === "cmos-nb" || styleKey === "cmos-ad") {
    ui.paperSheet.innerHTML = `
      <div class="paper-running-header"></div>
      <div class="paper-cover-body">
        <div class="paper-title">${escHtml(data.title)}</div>
        <div class="paper-meta">
          <p>${escHtml(data.student)}</p>
          <p>${escHtml(data.course)}</p>
          <p>${escHtml(data.instructor)}</p>
          <p>${escHtml(data.date)}</p>
        </div>
      </div>
    `;
  } else if (styleKey === "apa7") {
    ui.paperSheet.innerHTML = `
      <div class="paper-running-header">
        <span class="rh-left">${escHtml(data.runningHead)}</span>
        <span class="rh-right">1</span>
      </div>
      <div class="paper-apa-body">
        <div class="paper-title">${escHtml(data.title)}</div>
        <div class="paper-meta">
          <p>${escHtml(data.student)}</p>
          <p>${escHtml(data.institution)}</p>
          <p>${escHtml(data.course)}</p>
          <p>${escHtml(data.instructor)}</p>
          <p>${escHtml(data.date)}</p>
        </div>
      </div>
    `;
  } else {
    ui.paperSheet.innerHTML = `
      <div class="paper-running-header">
        <span class="rh-right">${escHtml(data.lastName)} 1</span>
      </div>
      <div class="paper-mla-body">
        <div class="paper-mla-meta">
          <p>${escHtml(data.student)}</p>
          <p>${escHtml(data.instructor)}</p>
          <p>${escHtml(data.course)}</p>
          <p>${escHtml(data.date)}</p>
        </div>
        <div class="paper-mla-title">${escHtml(data.title)}</div>
        <p class="paper-sample-indented">
          ${
            data.includeAbstract
              ? "[Optional Abstract appears below the title on Page 1; switch to the Abstract tab to inspect it.]"
              : "[Your introduction opens directly below the centered, unbolded title with a 0.5-inch first-line indent...]"
          }
        </p>
      </div>
    `;
  }
}

/**
 * Generates the OOXML file array, packs it into a .docx Blob, and triggers download.
 */
function handleDownload() {
  try {
    const data = collectFormData();
    const filename = buildFilename(inputs.course.value, data.styleKey);
    const helpers = createOoxmlHelpers(data.font, data.styleKey, data.singleRef);
    const builder = TEMPLATE_BUILDERS[data.styleKey];

    const sections = builder(data, helpers);
    const files = assembleDocxPackage({
      font: data.font,
      styleKey: data.styleKey,
      runningHead: data.runningHead,
      lastName: data.lastName,
      ...sections,
    });

    const blob = createZipBlob(files);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 4000);

    ui.statusBox.classList.remove("error");
    ui.statusBox.style.display = "block";
    ui.statusBox.textContent = `Downloaded ${filename} — open it in Microsoft Word, Apple Pages, or Google Docs.`;
  } catch (err) {
    ui.statusBox.classList.add("error");
    ui.statusBox.style.display = "block";
    ui.statusBox.textContent = `Error generating .docx: ${err.message}`;
  }
}

function handleReset() {
  ui.form.reset();
  ui.statusBox.style.display = "none";
  setPreviewTab("page1");
  syncConditionalFields(true);
}

// Event bindings
inputs.style.addEventListener("change", () => syncConditionalFields(true));
inputs.includeAbstract.addEventListener("change", () => syncConditionalFields(false));

Object.entries(inputs).forEach(([key, el]) => {
  if (key !== "style" && key !== "includeAbstract") {
    el.addEventListener("input", renderPreview);
    el.addEventListener("change", renderPreview);
  }
});

ui.tabPage1.addEventListener("click", () => setPreviewTab("page1"));
ui.tabAbstract.addEventListener("click", () => setPreviewTab("abstract"));
ui.downloadBtn.addEventListener("click", handleDownload);
ui.resetBtn.addEventListener("click", handleReset);

// Initial boot
syncConditionalFields(true);
