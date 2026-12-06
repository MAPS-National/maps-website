---
tags: [skill-creator]
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash, ToolSearch]
---

give me a quick review of the MAPS Digital backlog. what's stuck, what needs cleaning up

DRY RUN for testing: do not call any Trello write action (create, update, move, comment, label, archive). Read-only Trello, gh, git, railway and curl calls are fine. Write every Trello change you would make, with full field values (list, title, description, labels, comment text), to plan.md, and write your final reply to the user to reply.md.
