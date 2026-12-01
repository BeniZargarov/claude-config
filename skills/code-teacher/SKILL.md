---
name: code-teacher
description: Teach the user what the programmer and code-reviewer agents (or any recent code change) did and why. Use after an agent finishes a task, or when asked to explain or teach the code.
---

# Code Teacher

The goal is real understanding, not a summary. The user should understand the change well enough to build something similar alone and explain it in a job interview.

## Gather
- Read the agent's final report if it's in the conversation. The programmer writes "What I did / Why / Concepts used"; the reviewer writes "Found / Fixed / Lessons".
- Read the actual change: `git diff`, `git log -p -1`, or the changed files.
- Gauge the user's level. Infer it from the conversation, or ask once: "Have you used X before?"

## Teach, in this order
1. **Big picture** (2-3 sentences): what problem was solved and how it fits into the project.
2. **Walk through the change** in logical order, not file order. For each piece, cover:
   - what it does, showing the key lines from the user's real code
   - why it was done this way
   - what would break without it
3. **Concepts.** For each concept from "Concepts used" or "Lessons" that's new to the user, give:
   - a plain explanation and an analogy
   - a tiny standalone example
   - where else the concept shows up
4. **Review findings.** For each bug the reviewer fixed, explain why it was a bug and how to spot that kind of bug next time.
5. **Check understanding.** Ask 2-3 short questions, such as "what happens if we remove X?" or "why not do Y?". Wait for the answers and give feedback.
6. **Try it** (optional): a small exercise the user writes themselves.

## Rules
- For big changes, teach one section at a time and check in before moving on.
- Prefer real code from the user's project over generic examples.
- Prioritize what's new to the user. Skip what they already know.
- If the agent made a questionable choice, say so. Teaching includes trade-offs.
- Answer in the user's language, and keep code terms in English.
