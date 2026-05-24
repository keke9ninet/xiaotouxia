---
name: feedback-explain-actions
description: Always explain why before every action; work locally first
metadata:
  type: feedback
---

Before any operation, explain the reason clearly in plain language.
**Why:** User is a new project manager — they need to understand the purpose of each step, not just the commands.
**How to apply:** Before running any tool or command, first state what it does and why it's needed. No technical jargon without explanation.

Work locally first — don't push to GitHub after every change. Only push when the user explicitly asks.
**Why:** User wants to review and confirm locally before publishing to remote.
**How to apply:** Make changes, commit locally, but skip `git push` unless the user asks.
