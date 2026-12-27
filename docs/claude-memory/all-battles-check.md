---
name: all-battles-check
description: "After changing shared Hold the Line engine code, start every battle at several scores and open every briefing/Guide to catch crashes and \"undefined\" text"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 92094886-8bdf-45cb-89e4-f7d37dd3ff36
  modified: 2026-12-05T00:41:51.105Z
---

On 2026-12-04 the user found "undefined" in the Guide for six new cards (no UNIT_GUIDE entry), and while checking I found Beneventum had crashed at the start at every score since 2026-11-25, because a change made for the Teutoburg Forest (mapping extra enemies through FOES[t].pushers) broke on the composite type 'elephant+calf'. Neither was caught because tests only covered the battle being worked on.

**Why:** the game engine (prototypes/hold-the-line/game.js) is shared by ~30 battles; a tweak for one battle can silently break another the user reaches later, and the user only finds it by playing.

**How to apply:** after any change to shared code (buildQueue, spawn, placement, drawing, Guide), run a quick Playwright loop that calls H.startLevel(i, score) for every non-land, non-pantheon level at 50–100% and H.showBriefing(i), checking for page errors and the text "undefined", before publishing. Related: [[fewer-cards]], [[reinforcement-battles]].

Dec 25: the scripted checks now live in the repo: node tools/print/qa/all-chapters.mjs (every chapter, both languages, summary cards) and tools/print/qa/summary-shots.mjs <chapterId> <w> <h> <lang> <outPrefix> (screens + grid). The session scratchpad gets wiped after a few days, so keep test scripts in the repo.
