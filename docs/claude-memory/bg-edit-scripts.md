---
name: bg-edit-scripts
description: Bulgarian text edits must run from a .py file (heredoc stdin fails on Cyrillic) and the commit must be chained with && after the script
metadata:
  type: feedback
---

Python fed through a shell heredoc (`python3 - <<'EOF'`) fails on Cyrillic in this environment ("Non-UTF-8 code starting with '\xd0'"). Twice (Dec 23, Dec 25) the build/commit still ran afterwards and pushed a commit whose message claimed content it did not contain (abe8b5c, e45408f).

**Why:** the user relies on commit messages and on edits really landing in both languages.

**How to apply:** write edit scripts with Bulgarian strings to a file in the scratchpad (with `# -*- coding: utf-8 -*-`) and run it; chain `python3 file.py && build && commit` so a failure stops the commit; check with grep that the new text is in both chapter.md and chapter.bg.md before committing.
