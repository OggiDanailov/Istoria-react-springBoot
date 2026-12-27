---
name: game-direction
description: "Ave Caesar game concept the user approved (Oct 2026) — PvZ-style Roman lane defence \"Hold the Line\", canvas + plain JS"
metadata:
  node_type: memory
  type: project
  originSessionId: 92094886-8bdf-45cb-89e4-f7d37dd3ff36
  modified: 2026-10-28T20:19:39.412Z
---

As of 2026-10-25 the user loves "Hold the Line" (prototypes/hold-the-line/index.html, artifact https://claude.ai/artifact/1A2gszFJCkrtA9ivrXXmFx): a Plants-vs-Zombies-style lane defence at Lake Regillus with Roman units (cart, slinger, hastatus, triarius, caltrops, equites as last line) drawn in code.

**Why:** earlier battle ideas (tap meter, Legion Run as the battle, free squad battlefield) were judged not exciting; the user wants strategic drag-and-drop where units shoot constantly.

Quiz→battle rules the user set (Oct 2026): all of a chapter's quizzes must be done before its battle (one battle per chapter); the weighted quiz score (weight ≈ 1 − guess chance, harder questions more) sets the army (starting grain + free veterans); targets: 70% only strong players win, 80% average wins, 90–100% nearly everyone. On defeat the player goes back to the chapter and retakes the WHOLE test (fresh questions, shuffled) — not just the missed ones; the new score replaces the old.

Content conventions the user approved (Oct 2026, Kingdom chapter): Latin terms in parentheses after the English, shown in red italics with a note explaining it (skip Latin identical to English); a Latin match round + Latin quiz questions; one or two small chronicle maps per chapter (maps.json: region map with coast/Tiber/towns/peoples, or a city-scale map; Wikipedia coordinates; uncertain sites noted in the caption) — user: "incorporate this approach in all chapters"; a per-chapter "Key facts" sheet (people / dates / Latin words, ~10/~9/~20, each linked to its section). The Kingdom text is the user's own reviewed version and is locked in chapters.json. Future chapters should follow the same pattern. Historians/sources (Livy, Diodorus, Cornell…) ARE fine in games when the chapter explains them — user: "learning real history as a discipline means learning a lot about the sources and the original writers" (Oct 28, 2026); don't flag them as a problem.

Helpers the user approved (Oct 28, 2026): the score also earns a medicus at 80%+ (heals wounded soldiers) and an augur at 90%+ (once-per-battle omen boost); built in Hold the Line, documented in GAME_DESIGN.md.

Middle Republic generated and reviewed (Oct 28, 2026): 6 chapters, First Punic War to the Gracchi, ~$10 of API; battles for them not built yet (cards say "coming soon"; the Gracchi has none). The generator now writes Latin into the text itself.

Middle Republic battles built (Oct 29, 2026): 6x8 field, each battle adds an enemy, a unit and a historical twist; the user found Pydna hard (4 tries at 100%). Future battle ideas from the user (not started): sea battles (e.g. Pompey vs the pirates, Actium; Mylae/Aegates for the First Punic War) and battles where you are attacked from both top and bottom (later left/right too); Alesia (52 BC) fits the two-front idea.

Late Republic done (Oct 29, 2026): 7 chapters (~$11.32; user had added $50 credit, ~$38 left for the Empire) and 7 battles incl. Alesia (two fronts) and Actium (sea). Next: the Empire, then a phone version (PWA first, then Capacitor for the stores).

Empire content done (Nov 1, 2026): the user chose 9 chapters (rejected my first 7 as unbalanced: "the Empire is a large topic"), $15.67, ~$22 credit left. The user said to focus on content/questions and talk about the games later, so the 9 Empire battles are chosen (battle.level in chapters.json) but not built. Generator rule "name at most 5 people" hid Cleopatra/Arminius/Seneca/Otho; at review, name the people a reader expects (now `maxNames` per chapter, 8 for the Empire).

Nov 3, 2026: field grows per era (user's idea; user asked for 10 lanes in the Empire, I advised max 8 for phone tap size and the user agreed, "ok if figures become smaller"): Kingdom 5x7, Early Rep 6x8, Middle 7x9, Late 8x10; balanced with bots. Agreed next, in order: (2) "Clash of the Gods" battle for the religion chapter: Greek gods march down lanes, only the Roman twin can stop each (user's idea); (3) Empire battles with a cohort card covering several squares (user's idea). Religion chapter got a Roman-Greek gods table section at the user's request.

Nov 4, 2026: all three done: lanes per era, the Clash of the Gods (religion chapter), and the 9 Empire battles on 8x11 with the cohort card. Every battle chapter (28) now has a playable battle; the Gracchi and Art chapters have none.

**How to apply:** develop it standalone (no quiz) until it is good, then connect it to the quiz/chapters. Plain canvas + JS (no Unity, no C++, no 3D). Next ideas: one level per chapter in historical order, each adding a new enemy and unit. Work stays on branch feature/ai-content-pilot, never merged to master. See [[user-profile]].
