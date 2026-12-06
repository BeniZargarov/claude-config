---
name: study-guide
description: Turn lecture slides/PDFs into a complete, very visual study-guide PDF in Beni's OS-guide style. Use for /study-guide or any request for a study guide from course files.
---

# /study-guide

Build a study-guide PDF from the lecture files the user sends, in the exact style of the Operating Systems guides ("OS_Study_Guide_Processes_and_Scheduling", "OS_Study_Guide_Memory_Virtualization"). The user learns from this PDF **instead of attending class**, so nothing from the slides may be missing, and it must be very visual, with the slide images themselves embedded.

## Step 0: Gate checks (do these before anything else)

1. **Files.** The content comes only from files attached to the request (one or more: PDF, PPTX, DOCX, images, notes). If no files were sent, reply with exactly this and stop. Do not build anything and do not write from general knowledge:

   > **Error: no files sent.** Attach the lecture slides / material (one or more files) and run /study-guide again.

2. **Language.** If the user didn't say which language, ask with AskUserQuestion before building: **English** or **Hebrew (עברית)**. Never guess. If they named one, use it without asking.

3. Course name, textbook, and lecturer: take these from the files (title slides, footers). Ask only if they can't be found. If nobody answers, use a neutral wording.

## Step 1: Extract everything

Work on copies in the working directory. Each source file becomes one **lecture**, which becomes one **Part**. If a single file clearly holds several lectures, split it.

- **PDF slides:** `pdftotext -layout` for the text, and `pdftoppm -png -r 110` to get one image per slide.
- **PPTX:** convert to PDF with `soffice --headless --convert-to pdf`, then treat it as a PDF. Also pull the speaker notes with python-pptx.
- **DOCX / notes:** extract the text. Embedded images go in where relevant.
- Make a **slide inventory** (`lecture, slide#, title, key content`) and keep it. It's the checklist for full coverage.

## Step 2: Plan the guide

- Order the lectures. For each one, pick a title and 3–5 key topics (these go on the cover rows).
- Group the slides into numbered sections (N.1, N.2 …) that follow the order of the slides.
- Every slide must be covered: explained in prose, and with its image embedded when it carries a diagram, table, code, graph, or dense layout. Pure title or agenda slides can be skipped as images, but their content must still appear.
- Explain, don't just transcribe. Say *why* things work, add intuition, worked examples, and the pitfalls students hit. Keep the lecturer's terminology.

## Step 3: Document structure (fixed)

1. **Cover:** full page, navy gradient, no page number.
   - Orange letter-spaced kicker: `<COURSE NAME IN CAPS> · STUDY GUIDE` (Hebrew: `<שם הקורס> · מדריך לימוד`)
   - Big bold title (the topic of this guide)
   - Subtitle: "Everything from N lectures, explained slide by slide" (Hebrew: "כל החומר מ-N הרצאות, מוסבר שקף אחר שקף")
   - One row per lecture: big orange lecture number, the lecture title, and its key topics in a smaller muted line
   - Footer: "Based on <textbook> · lecture slides by <lecturer>"
2. **Page 2: "How the lectures fit together"** (Hebrew: "איך ההרצאות מתחברות")
   - Numbered flow boxes joined by arrows (→, or ← in RTL), one box per lecture with a one-line role
   - A ★ key-idea box: the one big idea that ties the lectures together
   - A ✓ checklist: "What you should be able to do after reading this"
3. **One Part per lecture, each starting on a new page**
   - A navy rounded header box with an orange `PART N` kicker (Hebrew: `חלק N`), then the lecture title and a one-line description
   - Numbered h2 sections (`N.1`, `N.2` …) with an orange underline
   - Slide images inside `figure.slide` with a shadow and an italic caption `Slide N — …` (Hebrew: `שקף N — …`), often in a two-column layout (`.two-col`) beside the explanation
   - Callouts used generously: 💡 tip, ⚠ warning, ★ key point, and the grey definition box
   - Coloured cards side by side (navy / teal / orange / purple) to compare concepts
   - Dark-navy code blocks, tables with navy header rows
   - The Part ends with a **summary table** (concept | what it is | why it matters)
4. **PRACTICE · Test yourself** (Hebrew: `תרגול · בדוק את עצמך`): a final section of Q&A cards, each with a teal `Q1` tag, the question, and a bold "Answer:" (Hebrew: "תשובה:") with a full explanation. Aim for about 4–8 questions per lecture, mixing conceptual questions, calculations/traces, and "what goes wrong if…" questions.

## Step 4: Build (HTML → PDF with headless Chrome)

- A4, Inter font. **Fonts:** the workspace can't reach Google Fonts, so install them locally with `npm i @fontsource/inter @fontsource/heebo` and point `@font-face` at the woff2 files. Heebo is for Hebrew, because Inter has no Hebrew glyphs.
- Embed slide images by absolute `file://` path, or as base64.
- Render with Playwright (Chromium): `page.pdf(path=..., format='A4', print_background=True, prefer_css_page_size=True)`. The page number is centered at the bottom through the CSS `@page` margin box below (Chrome 131+). If the Chromium you have is older, use `display_header_footer=True` with a centered `<span class="pageNumber">` footer template instead, and accept the number on the cover.
- File name: `<Course>_Study_Guide_<Topic>.pdf` (letters, digits, `_`, `-` only), for example `OS_Study_Guide_Concurrency.pdf`.

### Hebrew (RTL) rules
- `<html lang="he" dir="rtl">`, with font stack `'Heebo','Inter',sans-serif`.
- The CSS uses logical properties (`border-inline-start`, `padding-inline`), so callout borders flip to the right on their own.
- Code blocks, formulas, and command lines stay `dir="ltr"`. Keep technical terms in English the first time they appear, in parentheses: "החלפת הקשר (context switch)".
- Slide images stay as they are. Captions are in Hebrew.

### CSS template (use as-is, then extend)

```css
@page { size: A4; margin: 16mm 15mm 18mm;
  @bottom-center { content: counter(page); font: 9pt 'Inter','Heebo',sans-serif; color:#8a94a6; } }
@page :first { margin: 0; @bottom-center { content: none; } }
:root{--navy:#1b2a4e;--navy2:#2c4580;--orange:#f08a24;--teal:#159a8c;--purple:#6d4bc3;--ink:#1f2937;--muted:#6b7280;}
*{box-sizing:border-box} body{font-family:'Inter','Heebo',sans-serif;font-size:10.5pt;line-height:1.55;color:var(--ink);margin:0}
.cover{height:297mm;width:210mm;padding:28mm 22mm;color:#fff;background:linear-gradient(160deg,#0f1a36 0%,var(--navy) 45%,var(--navy2) 100%);display:flex;flex-direction:column;page-break-after:always}
.kicker{color:var(--orange);letter-spacing:.28em;font-weight:700;font-size:10pt;text-transform:uppercase}
.cover h1{font-size:38pt;line-height:1.1;margin:10mm 0 4mm;font-weight:800}
.cover .sub{font-size:13pt;opacity:.85;margin-bottom:14mm}
.lec-row{display:flex;gap:6mm;align-items:baseline;padding:4mm 0;border-top:1px solid rgba(255,255,255,.15)}
.lec-row .num{color:var(--orange);font-size:30pt;font-weight:800;min-width:16mm}
.lec-row .t{font-size:13pt;font-weight:700}.lec-row .k{font-size:9.5pt;opacity:.75}
.cover .foot{margin-top:auto;font-size:9pt;opacity:.7}
.page{page-break-before:always}
.flow{display:flex;align-items:stretch;gap:3mm;flex-wrap:wrap}
.flow .box{flex:1;min-width:38mm;background:#eef2fa;border:1.5px solid var(--navy);border-radius:8px;padding:3mm}
.flow .box b{color:var(--orange)} .flow .arrow{align-self:center;color:var(--orange);font-size:16pt;font-weight:800}
.checklist li{list-style:none;margin:1.5mm 0}.checklist li::before{content:'✓ ';color:var(--teal);font-weight:800}
.part-head{background:var(--navy);color:#fff;border-radius:12px;padding:7mm 8mm;margin-bottom:6mm}
.part-head .kicker{font-size:9pt}.part-head h1{margin:2mm 0 1mm;font-size:22pt}
h2{font-size:15pt;color:var(--navy);border-bottom:3px solid var(--orange);padding-bottom:1.5mm;margin:8mm 0 3mm;break-after:avoid}
h3{font-size:12pt;color:var(--navy2);margin:5mm 0 2mm;break-after:avoid}
.callout{border-radius:8px;padding:3mm 4mm;margin:3mm 0;border-inline-start:4px solid;break-inside:avoid}
.tip{background:#e7f6f3;border-color:var(--teal)}.warn{background:#fff1e3;border-color:var(--orange)}
.key{background:#fff8d6;border-color:#e0b400}.def{background:#f1f3f6;border-color:#9aa3b2}
.callout .lbl{font-weight:800;margin-inline-end:2mm}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(40mm,1fr));gap:3mm;margin:3mm 0}
.card{border-radius:8px;padding:3mm;color:#fff;break-inside:avoid}.card h4{margin:0 0 1.5mm}
.c-navy{background:var(--navy)}.c-teal{background:var(--teal)}.c-orange{background:var(--orange)}.c-purple{background:var(--purple)}
.two-col{display:grid;grid-template-columns:1fr 1fr;gap:5mm;align-items:start;break-inside:avoid}
figure.slide{margin:3mm 0;break-inside:avoid}
figure.slide img{width:100%;border-radius:6px;box-shadow:0 3px 12px rgba(15,26,54,.25);border:1px solid #d9dee8}
figure.slide figcaption{font-style:italic;font-size:9pt;color:var(--muted);margin-top:1.5mm;text-align:center}
pre{background:#14203d;color:#e6ecff;border-radius:8px;padding:3mm 4mm;font:9pt/1.45 'JetBrains Mono',Consolas,monospace;direction:ltr;text-align:left;white-space:pre-wrap;break-inside:avoid}
table{width:100%;border-collapse:collapse;margin:3mm 0;font-size:9.5pt;break-inside:avoid}
th{background:var(--navy);color:#fff;text-align:start;padding:2mm}td{padding:2mm;border-bottom:1px solid #e3e7ee}tr:nth-child(even) td{background:#f7f9fc}
.qa{border:1px solid #dfe5ee;border-radius:8px;padding:3mm 4mm;margin:3mm 0;break-inside:avoid}
.qtag{display:inline-block;background:var(--teal);color:#fff;font-weight:800;border-radius:4px;padding:.3mm 2mm;margin-inline-end:2mm}
.qa .ans b:first-child{color:var(--navy)}
```

Callout markup: `<div class="callout tip"><span class="lbl">💡 Tip</span>…</div>`. Use the `warn` class with ⚠ Watch out, `key` with ★ Key point, and `def` with Definition (Hebrew labels: טיפ, שימו לב, נקודת מפתח, הגדרה).

## Step 5: Verify before delivering

- **Coverage:** go through the slide inventory and confirm every slide's content is in the guide. Fix any gaps.
- **Visual check:** rasterize the cover, page 2, the start of one Part, a page with a two-column slide, and the practice section (`pdftoppm -r 60 -f N -l N`), then look at them. Check that fonts loaded (no boxes/tofu, Hebrew shapes correctly), images aren't cut across pages, the cover is full-bleed with no page number, and page numbers are centered.
- In Hebrew guides, confirm the text runs right-to-left and the code blocks stay left-to-right.

## Step 6: Deliver

Send the PDF with SendUserFile. In one or two lines, give the page count and the lectures covered, and point out any slide that couldn't be read (for example, a scanned slide with no text that you described from its image).
