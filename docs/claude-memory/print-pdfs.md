---
name: print-pdfs
description: "The user's Desktop PDFs (book EN+BG, chapters and battles, cut-outs, BG Kingdom) are rebuilt with ./tools/print/make-pdfs.sh; regenerate after content or battle changes"
metadata:
  node_type: memory
  type: project
  originSessionId: 92094886-8bdf-45cb-89e4-f7d37dd3ff36
  modified: 2026-11-22T20:19:09.164Z
---

The user keeps five PDFs on the Desktop and expects them to reflect content changes: "Ave Caesar - the history of Rome.pdf", "Ave Caesar - историята на Рим (БГ).pdf", "Ave Caesar - chapters and battles.pdf", "Hold the Line - soldiers to cut out.pdf", "Ave Caesar - Римското царство (БГ).pdf". Since Nov 22 2026 they are rebuilt from the current app and game with `PATH=/opt/homebrew/opt/node@22/bin:$PATH ./tools/print/make-pdfs.sh` (writes to ~/Desktop; pass a folder to test elsewhere). The first versions were made by scratchpad scripts that got wiped, which is why the tool now lives in the repo.

**Why:** the user assumed the PDFs were updated along with chapter corrections; they had silently gone stale for two weeks.

**How to apply:** after chapter text, quiz or battle changes the user is reviewing, rerun make-pdfs.sh and say so; mention it when they send notes that came from reading a PDF. Related: [[chronicle-replays]], [[play-test-site]].
