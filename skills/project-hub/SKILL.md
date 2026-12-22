---
name: project-hub
description: Make a hub for a project, ONE claude.ai artifact that holds everything for the project in a single page, by default a to-do list and a Subagents board, plus a status card with a progress bar that appears when something reports progress. Use when the user says "make a hub", "set up a hub for this project", or starts a new project and asks for its dashboard, to-do list or subagents board.
---

# Project hub

**One artifact, everything inside it.** The user tried a hub of links and then a hub of live embeds, and rejected both (2026-12-20). They want the actual content in the main page: no separate artifacts, no "Open" buttons, no previews. Each part is a section of the same page and keeps its data in the hub's own database.

Default layout (ruled notebook look: blue ink, red margin, Playpen Sans Hebrew + Rubik, light and dark):
- **Header:** the title "<Project> hub" with a **Refresh** button on the right (reloads the whole page; it drops under the title on a phone).
- **Top:** status card. It has a light (green and pulsing while running, amber when updates stop, red when failed) and a progress bar. It stays hidden until `status/main` exists.
- **Left:** to-do list. Stages, ticks, add/edit/delete, reorder, suggested tasks with Add/Dismiss, an undo toast and a progress bar.
- **Right:** Subagents board. It starts with Claude alone and grows as jobs need more people, one card per person with a plain shape icon, a light, "Working on" (current task) or "Last task" (what they did last), then earlier tasks; a switch for working now / finished / everyone.

The template files are in `templates/`, all used as they are:

| file | what it is |
|---|---|
| `index.html` | The frame: layout, status card, and `window.HUB={project, db}`. The only file with placeholders. |
| `todo.js` + `todo.css` | The to-do part. |
| `agents.js` + `agents.css` | The Subagents part. |
| `tree.js` + `tree.css` | Optional file-tree part (IntelliJ style) for a project whose files live on another machine. Not in the default layout. |

In `index.html`, replace `__PROJECT__` with the project's name as the user says it, e.g. "Handwriting helper".

## Design (the user's chosen look, keep it)

This is the design of the first hub, which the user approved (Handwriting helper hub, 2026-12-20). An exact copy of that hub, all 7 files, is in `reference/handwriting-hub/`. Look at it when in doubt, and copy from it when a project needs its three-box layout: to-do left, file tree right, Subagents full width at the bottom. The templates already use this design. Don't restyle unless the user asks.

**Page: a sheet of ruled notebook paper**
- The background is white with pale blue ruled lines every 32px (`repeating-linear-gradient`). A red margin line (2px, 65% opacity) runs down the left.
- Content is up to 1400px wide. The h1 "<Project> hub" is 32–48px, in Playpen Sans Hebrew, in ink blue.
- Section headings are 24px Playpen in ink blue ("To-do", "Subagents", "PC files"), set above their box, not inside it.
- Body text is Rubik 16px. The tree part uses Inter and JetBrains Mono. All of them load from one Google Fonts link in `index.html`.

**Colours.** Every colour is written as `light-dark()`, and the page also follows `:root[data-theme=light|dark]`.

| variable | light | dark | used for |
|---|---|---|---|
| `--bg` | #ffffff | #11141f | page and tiles |
| `--ink` | #171c33 | #eceffa | text |
| `--soft` | #565d78 | #a7aec8 | secondary text |
| `--rule` | #cfdcf7 | #28304a | ruled lines, empty bar |
| `--pen` | #1b3fc4 | #93abff | ink blue: headings, borders, buttons |
| `--red` | #d6293e | #ff7b8a | margin line, focus ring, failed |
| `--card` | #f5f8ff | #171b2a | card fill |
| `--go` | #1fbf5b | #4ee08a | working / running green |

**Boxes**
- The left and right parts sit in `.panel` boxes: 2px ink-blue border, 12px corners, fixed height `min(78vh,760px)` (70vh on phones). Each part scrolls inside its own box.
- The two boxes sit side by side, and stack into one column under 760px.
- A full-width part at the bottom has no fixed height.

**Refresh button (header, default)**
- A blue outlined pill (44px tall) with a circular-arrow icon, at the right of the h1. Hover fills it blue.
- A click turns it into "Refreshing…" with the arrow spinning (no spin under reduced motion) and reloads the page.

**Status card (top)**
- A card-coloured box with a 2px blue border. Its row holds a 14px light, the title (e.g. "Training"), a label and the phase.
- The light is green and pulsing while updates arrive (under 10 minutes old), amber when they stop ("No update for N min — may have stopped"), red when the last run failed, and grey when idle.
- Under the row: a 14px rounded progress bar that turns green while live, then "step / total (pct%)".
- Then a details line: run · loss · time left · started · updated N min ago.
- Then an optional "Checkpoint: …" line and an optional note.

**To-do part**
- At the top: a summary ("X of Y tasks done. Now: <stage>") and a blue outlined progress bar.
- Numbered stages with Playpen headings, a yellow "Now" tag on the current stage, and done/total counts.
- Square blue checkboxes; done tasks are struck through.
- Suggested tasks sit in dashed boxes with "Add to list" and "Dismiss".
- ↑ ↓ and Edit buttons, a dialog for editing, and an undo toast at the bottom of the box.

**Subagents part**
- At the top: a summary ("x working now · y free · z tasks done") and a pill switch: Working now / Finished / Everyone, each with its count.
- The cards sit in a wrapping grid. A working card has a solid blue border; a free card has a dashed border.
- Each card holds a 44px shape tile, the name in Playpen, a status light and "Working"/"Free".
- Then "Working on" with a green left bar, or "Last task", then "Earlier (N)".
- **Shape tile:** each person has a plain shape in their own distinct colour. Free: the shape is in the colour, on a theme-coloured tile with a coloured border. Working: the tile fills with the colour, and the shape turns the theme colour.

- **Claude's card** comes first (order 0): Claude's starburst (`spark`, twelve thick rounded rays) in clay orange #d97757, with a small gold crown (#f2b705, outlined in the page colour) tilted on the tile's top edge. Same free/working tile rule as everyone. `spark` is never given to anyone else.
- **Working people sort first**, then by `order`, then by name. The switch remembers its choice (localStorage `hh-agents-filter`).
- **A task record** is `agents/<id> {name, task, description, type, status, startedAt, endedAt, result}`. `task` is a short phrase for the job, shown as "Working on" and later "Last task"; `result` is one line. A failed last task shows a red light and "Free · last task failed".
- The board also exports its rows (Agent, Task, Details, Status, Started, Ended, Result).

**Tree part (optional):** an IntelliJ-style Project panel with its own grey palette, file-type icons, coloured folder kinds, a filter box and expand/collapse.

**Must hold everywhere:** 44px touch targets, a visible red focus ring, no pulsing animation under `prefers-reduced-motion`, and nothing that widens a 360px screen.

## Steps

Call the artifacts `guide` (intent "other", then topic "pages") first if you haven't this session. Then:

1. **Copy.** Copy `templates/` into a new folder in the scratchpad and fill in `__PROJECT__`.
2. **Create.** Create the hub with `publish_files`: all five files (`index.html`, `todo.js`, `todo.css`, `agents.js`, `agents.css`), title "<Project> hub", icon "grid". Pass `contract` "0.2.111" or whatever is current.
3. **Declare the database** with `declare_capabilities`:
   `{"db":{"rules":[{"path":"status","read":"view","write":"admin"},{"path":"stages","read":"view","write":"interact"},{"path":"tasks","read":"view","write":"interact"},{"path":"team","read":"view","write":"admin"},{"path":"agents","read":"view","write":"admin"}]}}`
   Add `{"path":"tree","read":"view","write":"admin"}` if you use the tree part.
4. **Seed the data** with `db_write`:
   - **Team: only Claude at the start** (user's wish, 2026-12-21). Write `templates/team.json` as it is: one doc, `team/claude`. Every team doc is `team/<lowercase name> {name, icon, color, order}`.
   - **Who joins next.** Add people from this list, top down, only when a job needs another subagent. Once added, they stay on the team for good:

     | name | icon | color | order |
     |---|---|---|---|
     | Maya | circle | #e5484d (red) | 1 |
     | Noa | square | #0f766e (teal) | 2 |
     | Lior | triangle | #c99400 (gold) | 3 |
     | Tamar | diamond | #2f9e5b (green) | 4 |
     | Daniel | hexagon | #0ea5e9 (bright blue) | 5 |
     | Yael | star | #2f4fc4 (dark blue) | 6 |
     | Omer | pentagon | #8e4ec6 (purple) | 7 |
     | Shira | heart | #e93d82 (pink) | 8 |

   - **First task record:** log setting up the hub as Claude's task, `agents/claude-<date> {name:"Claude", task:"Set up the hub", type:"main session", status:"running", startedAt}`, and mark it done at step 7.
   - **To-do:** if the project's goals are known, write first stages and tasks. Otherwise leave it empty and ask the user for the first tasks.
     - `stages/<id> {title, note, order}`
     - `tasks/<id> {title, note, stage, order, done:false, suggested:false}`
     - Claude's own ideas go in with `suggested:true`.
5. **Check it locally.** The browser pane usually isn't signed in to claude.ai, and on macOS a local server can't read Documents.
   - Build one test file with every css/js inlined and a fake `window.claude.use('db')` (collection/doc, onSnapshot, update/set/delete over an in-memory object).
   - Put it in the working folder, open it as `file://`, click a few things and read the console.
   - Delete it afterwards.
   - Tell the user the live page can only be checked on claude.ai.
6. **Remember.** Save a project memory with the hub link and slug, and the rules below.
7. **Report.** Give the user the link. It is private to them until they share it.

## Adding a part later

Something new for the project (a file tree, a results table, a notes board) becomes **a new section of the same hub**, never a new artifact:

1. Write a `<part>.js` + `<part>.css` pair, following the rules below. Subagents can write parts in parallel, one part each, under these same rules.
2. In `index.html`, link the css in the head and the script at the end of the body, and put a section with an h2 and a root div where the user wants it.
3. Declare the new collection, then republish with `publish_files`: send all of the artifact's files, or patch with just the changed ones.

**Rules for a part:**
- **Script:** a classic script with the whole file wrapped in `{ }`. Get the database with `const db = await window.HUB.db;`. If it is null, show "Can't be reached here. Open this page on claude.ai while signed in."
- **Markup:** build everything inside `#<part>-root`. Set data with textContent, or escape it.
- **Ids:** every id gets a prefix, e.g. `td-`, `ag-`, `tr-`.
- **CSS:** every selector starts with `#<part>-root`, and nothing is styled globally. Use the frame's variables: `--bg --ink --soft --rule --pen --on --red --card --go`.
- **Size in a box:** in a left or right box (`.panel`, fixed height), the part fills the box and scrolls inside it (`flex:1; min-height:0; overflow:auto`). A full-width part at the bottom follows its content's height.
- **What a part doesn't draw:** no h1, no back links and no page padding; the frame has those.

**After republishing `index.html`,** read the first and last lines of the live page (`read_artifact` with a small `limit`, then an `offset` near the end). Once (2026-12-21) the server wrapped the page in a second shell: an extra `<!doctype html>…<style>…</style></head><body>` at the top and an extra `</body></html>` at the bottom. If you see that, remove both with `edit_version`.

## Keeping it up to date

- **Subagents:** every subagent you start for the project gets a team member who is free (no running task), preferring the one who has been free longest.
  - **The team grows only when needed.** A new hub starts with Claude alone. When a subagent is needed and nobody on the team is free, add the next person from the list in step 4 (after Shira: a new real first name with a spare shape and a colour unlike the others). Never remove anyone: once added, they stay.
  - Names come back: when Noa finishes, she's free for the next task. Always reuse a free member before adding one.
  - **No jobs.** Every team member can do any task. Icons are plain shapes (circle, square, triangle, diamond, hexagon, star, pentagon, heart; spare: plus, moon, drop, ring), each on its own clearly different colour (a new member gets a colour that doesn't look like any other). Free: coloured shape on a plain tile; working: tile filled with the colour, shape in the theme colour, never job pictures, and a task record names the task, not a role.
  - **Claude is on the board too.** `team/claude {name:"Claude", icon:"spark", color:"#d97757", order:0}`: Claude's own starburst in Claude's clay orange, kept for Claude only, with a small gold crown on top of the tile (Claude leads the team). The main session logs its own bigger tasks as `agents/claude-<date>` (type "main session") the same way, so its tile fills while it works.
  - **Bigger job, more agents.** Split hard or long work across several subagents working in parallel (free team members first). Add a new team member past the 8 only if the job really needs more at once.
  - When you start one, write `agents/<id> {name, task, description, type, status:"running", startedAt}`. `task` is a short phrase for this job ("Move the to-do list into the hub"), shown as "Working on", then as "Last task" once done.
  - When it finishes, set `status` to "done" or "failed", plus `endedAt` and a one-line `result`.
  - No kill switch: the user had it removed.
- **To-do:** read `stages` and `tasks` before relying on the order. Write with `ifVersion`. Use a decimal `order` to slot one item between two others. Tick tasks when they are done and proven.
- **Status card:** something writes `status/main {title, running, phase, step, total, eta_s, startedAt, updatedAt, note, stats:{label:value}}` and refreshes `updatedAt` every few minutes while it runs. That could be a long job such as training, a build or a scrape.
  - A web page can't read local files. So a script on the machine writes a JSON file, and a Claude session there copies it into the database with `db_write`.
  - Explain this to the user instead of pretending it updates by itself.

## Words to use with the user

When you tell the user about the hub, say you "created" or "updated" it, never that you "published" it. It stays private until they share it, and this server can't share it.
