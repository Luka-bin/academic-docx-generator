# Academic Paper `.docx` Template Generator

A zero-dependency, browser-based Microsoft Word (`.docx`) generator designed for phones, tablets, and desktop browsers. It creates valid OOXML Word files formatted to the latest editions of four major academic styles:

- **CMOS 18th Edition** — Notes and Bibliography (real 10pt Word footnotes + Bibliography)
- **CMOS 18th Edition** — Author-Date (in-text citations + References)
- **APA 7th Edition** — Student Paper (Page 1 title page, optional Running Head, APA heading hierarchy + References)
- **MLA 9th Edition** — No cover page, `LastName #` running header, 4-line Page 1 header block + Works Cited

## Features

- **Optional Abstract & Keywords Page:** Automatically adapts placement, heading weight, and pagination to the active style.
- **Instructional Placeholders:** Switch between a full guided formatting template or a clean writing skeleton with bracketed prompts.
- **Mobile, Tablet & PC Ready:** 44px touch targets, 16px input font sizing (prevents iOS auto-zoom), and a sticky side-by-side preview on desktop screens.
- **Offline & Private:** Runs 100% client-side in your browser using native ES Modules and a pure-JavaScript ZIP builder. No user data leaves the device.

## Architecture Overview

| File | Responsibility |
| --- | --- |
| `index.html` | Semantic form interface, responsive layout shell, and live preview container |
| `css/styles.css` | Mobile-first responsive CSS Grid, touch-friendly controls, and simulated paper preview |
| `js/config.js` | Style metadata (`STYLE_CONFIG`), font parser, last-name extractor, and filename sanitizer |
| `js/ooxml.js` | Shared Word XML primitives (runs, paragraphs, footnotes, Abstract builder, headers, `styles.xml`) |
| `js/zip.js` | Pure-JS CRC-32 checksum calculator and binary ZIP (`.docx`) archive packager |
| `js/templates/*.js` | Isolated citation-style modules (`cmosNb.js`, `cmosAd.js`, `apa7.js`, `mla9.js`) |
| `js/app.js` | Application entry point: state binding, live Page 1 / Abstract preview, and download trigger |

## Running Locally

Because browsers block ES Module imports over `file://`, serve the folder over local HTTP:

    python3 -m http.server 8000

Then open `http://localhost:8000` in your browser. On GitHub Pages (`https://`), it works automatically with no build step.
