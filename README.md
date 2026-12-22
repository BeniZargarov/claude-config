# claude-config

Backup of my Claude Code agents and skills, synced with `/update-skills`.

## Agents

| Agent | Description |
|---|---|
| [code-reviewer](agents/code-reviewer.md) | Reviews code for bugs, security issues and readability, then fixes the important problems. |
| [gif-maker](agents/gif-maker.md) | Creates small, high-quality GIFs (and MP4/WebM loops) for landing pages and READMEs from screen recordings, videos, or web pages. |
| [programmer](agents/programmer.md) | Implements features, fixes bugs, and writes code in any project. |

## Skills

| Skill | Description |
|---|---|
| [code-teacher](skills/code-teacher/SKILL.md) | Teach the user what the programmer and code-reviewer agents (or any recent code change) did and why. |
| [course-lecturer](skills/course-lecturer/SKILL.md) | Teach course theory like a good lecturer, based on the user's course materials (slides, PDFs, notes, syllabus). |
| [exam-ta](skills/exam-ta/SKILL.md) | Act as a teaching assistant for exam prep, with practice questions, past-exam solving, grading, and mock exams. |
| [idea-partner](skills/idea-partner/SKILL.md) | Brainstorm ideas with the user, then give a genuinely honest verdict on whether an idea is good. |
| [linkedin-post](skills/linkedin-post/SKILL.md) | Write a strong, authentic LinkedIn post about a project, milestone, course, certificate or job news. |
| [project-hub](skills/project-hub/SKILL.md) | Make one claude.ai hub artifact for a project, with a to-do list, a Subagents board and a live status card. |
| [project-showcase](skills/project-showcase/SKILL.md) | Turn any project into resume bullets, a portfolio card, and an interview pitch. |
| [readme-writer](skills/readme-writer/SKILL.md) | Write or improve a README for any repo so recruiters and developers understand it fast. |
| [study-guide](skills/study-guide/SKILL.md) | Turn any course PDFs (slides, notes, books, scans, handwritten, exams) into a complete, very visual study-guide PDF in Beni's OS-guide style. |
| [update-skills](skills/update-skills/SKILL.md) | Sync and back up the user's whole Claude config (skills and agents) into the claude-config repo, then commit and push. Run only when the user types /update-skills. |
