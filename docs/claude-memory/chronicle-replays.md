---
name: chronicle-replays
description: Rule (Nov 14 2026) — every chapter that has a battle game must also have an animated dot replay in its chronicle
metadata:
  node_type: memory
  type: project
  originSessionId: 92094886-8bdf-45cb-89e4-f7d37dd3ff36
  modified: 2026-11-14T15:59:10.381Z
---

Every chapter whose battle card launches a Hold the Line battle must also have an animated replay ("X, step by step") in the chronicle section of that battle. The user asked for this on 2026-11-14 after noticing that Agrigentum had a game but no animation.

**Why:** the player should see the real battle before playing it.

**How to apply:** when adding or reworking a chapter's battle, add a REPLAYS entry and a CHRONICLE_EXTRAS key in `prototypes/age-of-kings/template.html`. If the chronicle doesn't describe a battle (as in chapter 3, the Volsci), animate the event of the battle card's section instead (the First Secession). Replays are done through chapter 19 (Actium), plus the Teutoburg Forest in chapter 20 (augustus:teutoburg-forest) and Germanicus in chapter 21 (tiberius-and-caligula:germanicus, animating the section since the chapter does not describe the battle). Boudica (claudius-and-nero:boudica-revolt, ch 22) and Jerusalem (four-emperors-and-flavians:siege-of-jerusalem, ch 23) are done too. The Dacian Wars (five-good-emperors:dacian-wars, ch 24) is done too. Chapters 25–28 still need them, done era by era as the user reads. Related: [[gods-level-open]].
