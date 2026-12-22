---
name: linkedin-post
description: Write a strong, authentic LinkedIn post about a project, milestone, course, certificate or job news. Use when the user wants to post or announce something on LinkedIn.
---

# LinkedIn Post

## Gather
- What happened: a project shipped, a milestone, a course finished, a certificate, job news.
- Who it's for (usually recruiters and developers) and the goal (get noticed, share a lesson, ask for feedback).
- Links and media. If project-showcase output exists in the conversation, use it as the source.
- Ask only for what's missing, in one short message.

## Structure
1. **Hook (1-2 lines).** Only the first couple of lines show before "see more", so open with a concrete result, a surprising problem, or a lesson. Don't open with an announcement.
2. **Story.** What you built or did, and why.
3. **The hard part.** One real challenge and how you solved it. This is what makes a post credible.
4. **Result and lesson.** What came out of it and what you learned.
5. **Call to action.** A question to readers, a link, or "open to opportunities in X".
6. **3-5 relevant hashtags** at the end.

## Style
- 100-250 words. Short paragraphs of 1-2 sentences, with blank lines between them.
- Write in the user's own voice: plain and specific.
- Avoid clichés: "thrilled to announce", "humbled", "excited to share", "journey", "game-changer".
- Use 0-3 emojis, and only where they help.
- Never invent metrics, results or people. Tag people or companies only if the user names them.
- Default to English. Write in Hebrew if the user asks.

## Output
- Give 2 versions: one **story-driven** and one **short and direct**.
- Suggest a visual for the post, such as a demo GIF (the gif-maker agent can make one) or a screenshot.

## Process the user likes (from the HandWritingHelper post, 2026-12-19)
Work in three steps, and finish each before starting the next:
1. **Story first.** Pitch 2-3 possible story arcs, recommend one, and let the user reorder or rewrite the beats. Then write the agreed outline down neatly, beat by beat. The user often sets the hook ("I pulled it off") and the order themselves. Drop any beat they cut, such as a number they don't want in the hook.
2. **Pictures second.** See below.
3. **Text last,** in the language they ask for, built from the agreed outline. Give both versions.

**Follow-up posts:** ask for the previous post and its picture before planning. Match its tone and its visual style, and answer it, for example last time the result was wrong in red and now it's right in green with a ✓.

### Pictures
- **Match the previous post's picture:** same canvas size (for example 1168x1086), background and layout, so the carousel looks like one set. Keep every picture about the same shape. Tall images get cut off in the feed.
- **Use real material.** Ask the user to record what's needed, for example "write the word in the app, lasso it, press the button, screenshot the window, and copy the console line". Show exactly the result they got and never fake a result. Crop the window out of their screenshot by finding its title-bar edges, and cut off empty canvas.
- **Explain the key idea with the user's own data,** for example the user's real word redrawn the old way and the new way, side by side, with a ✗ and a ✓ badge and one measured number. Keep badges off the content.
- **Sample pictures** (for example training data) may have to come from another machine. Message that machine's session if it's listed in ListAgents. Otherwise, write a prompt for the user to paste there. Say exactly what to pick, how to lay it out, and to change nothing else.
- **How to make them:** write an HTML page at the exact canvas size and render it with headless Chrome (`--headless=new --screenshot --window-size=W,H --force-device-scale-factor=1`). Then look at the result and fix what overlaps. Save the finished pictures in a `linkedin_post/` folder in the project, don't commit them, and send each one to the user as it's done.

### Honesty checks
- Use only measured numbers, and say what each one was measured on. Don't compare numbers from different test sets as if they were one jump.
- Caption pictures exactly. If a sheet mixes real and generated samples, call it "training pictures", not "generated words".
- If the user's wording overclaims ("every input"), suggest the accurate version.

### Hebrew
- Hebrew first-person present tense is gendered ("אני כותב / כותבת"). Prefer past or future tense, which reads the same for anyone writing it, and point out any gendered line left in so the user can pick the form.
- Keep technical names (dataset names, model names, words the model read) in English inside the Hebrew text.
