---
name: update-skills
description: Sync and back up the user's whole Claude config (skills and agents) into the claude-config repo, then commit and push. Run only when the user types /update-skills.
disable-model-invocation: true
---

# /update-skills

Only run this when the user explicitly asks for it. It works only in the Code tab on the user's Mac. In the chat app, say that and stop.

Hand the whole job to the **config-manager** agent with the instructions below. Don't ask the user anything unless something is actually blocked.

## Steps for config-manager
1. **Go to the repo** at `~/Documents/coding/claude-config`. If it isn't a git repo yet, run `git init`.
2. **Import skills that exist outside the repo.**
   - Search `~/.claude` for `SKILL.md` files, including any synced copies of the user's account skills (for example a `synced/` folder).
   - For each skill that's missing from `skills/` or newer than the repo copy, copy it to `skills/<name>/SKILL.md`. Use the `name:` in the frontmatter as the folder name.
   - Treat `synced/` folders as a read-only cache. Copy from them, never edit them, and add `skills/synced/` to `.gitignore`.
3. **Check every file.**
   - Each skill needs `name` and `description` in its frontmatter.
   - Each agent needs `name`, `description` and `tools`.
   - Fix obvious format problems, and list anything that needs the user's decision.
4. **Update `README.md`.** Keep a table of all agents and skills, each with a one-line description.
5. **Commit** all changes with a summary message, e.g. `Sync: add linkedin-post, update code-reviewer`. If nothing changed, say "Everything already up to date" and stop.
6. **Push** if a remote exists. If there's no remote, say the repo isn't on GitHub yet.

## Report to the user (short)
- Added / updated / unchanged: names only
- Skills Claude knows about that couldn't be found on disk. Ask the user to paste their content.
- Commit hash, and whether it was pushed
