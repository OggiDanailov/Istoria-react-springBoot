---
name: chapter-review
description: "Chapter-by-chapter review of the chronicles and tests began Dec 5 2026; how the user wants the text written (modern parallels, explain terms, worldwide audience)"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 92094886-8bdf-45cb-89e4-f7d37dd3ff36
  modified: 2026-12-06T02:59:41.293Z
---

On 2026-12-05, after the battles, the user started reviewing the app chapter by chapter (chronicle text and tests), beginning with chapter 1 (Kingdom). Their guidance so far:
- The book is for readers anywhere, not specifically Bulgarians: no Bulgaria-specific asides in the text (the Bulgarian file is a translation of the same text).
- Explain terms and peoples an average American or European wouldn't know (who the Etruscans, Sabines were; what a curia was, how it voted, why it mattered, its legal role).
- Add modern parallels where a Roman institution has a clear echo today (e.g. the curiae voting by units like the US Electoral College) — they make the story feel current and show why Rome matters. Use sparingly, one where it really fits.
- Introduce every historian or scholar at first mention: who they are and why their view counts (e.g. "Tim Cornell, a British historian and author of The Beginnings of Rome, one of the standard modern books on early Rome").
- Big picture over lists of rulers: tell how things changed and why, in a clear chronological story; keep the rulers in order (e.g. a table) but never expect readers to memorise them. Expand 'what historians really know' (late sources, archaeology, what probably happened). Chapter 1 (Dec 6) is the model: 5 king-by-king sections became 'From Village to City' + table.
- Tests and games must not ask which ruler did what or in which order (the user finds these very hard); replace them with big-picture questions (what changed, why, what historians think).
- Always tie the story to what professional historians believe (name them, give their estimates and how sure they are), so readers get the most accurate picture; verify numbers/quotes against sources (web) before stating them, and say so when uncertain.
- Don't leave out whole groups of people (e.g. slaves, women, foreigners) so the text doesn't imply society had only the groups it names.
- Geography matters: most readers (esp. Americans) don't know where peoples/places were. The user loved the ch.4 'Rome and Its Neighbours' map (maps.json `regions`: shaded areas clipped to the coast, appearing one by one on scroll). Offer such maps where a chapter introduces several peoples or a new region.
- Battles, the user's pattern (Dec 12, ch.4 is the model): short account (where, who, outcome) -> legend in ONE sentence flagged 'According to Livy' -> what historians and archaeologists think -> consequences get the most space. No blow-by-blow heroics (the dot replays show the action). Quiz items on heroic details get replaced with consequence/evidence questions.
- Dec 13: added a hand-written chapter 5 'Society, Law and Daily Life' (Rome/Culture/3.Society_Law_and_Daily_Life, id society-and-daily-life, no battle: passing the test at 50% opens the next chapter). 30 chapters now; the production import must include it.
- Dec 13: culture chapters (no battle, test only, written by hand, both languages) now one per era: Gods and Myths (Kingdom), Society and Daily Life (ch.5, its law/government sections moved out), Rome's Neighbours I (before the First Punic War), Law and Government (start of Late Republic), Rome's Neighbours II (start of Early Empire), Art and Architecture (moved to Middle Empire after Five Good Emperors), Rome's Legacy (last). 34 chapters. Generator: scratchpad culture_build.py pattern (spec -> games/quiz/keyfacts/maps + register in chapters.json & glossary shorts). User will revise them gradually.
- Dec 26: in culture chapters (no battles to anchor the story) extra plain-language explanations are crucial — for institutions give the core idea in one bold sentence plus a concrete everyday example (e.g. 'same voters, sorted by wealth vs by district' + landowner/shoemaker), not just a dense table.
- Dec 26 (ch. Marius): the user wants general conclusions and the big picture (significance, consequences) rather than detailed descriptions of battles and episodes; introduce every new person (who they were, what they wanted) before the events. Model: Marius chapter's 'From the Gracchi to Marius' opening bridge and closing 'What This Chapter Changed' bullet list — add both to narrative chapters that lack them.
- Dec 26 (Cicero ch.): the user found political chapters hard to follow until the text gave a FRAME first (optimates vs populares, the optimates' fear of another Sulla), then each actor's demand, then WHY the other side blocked it (principle + personal grudges), then the consequence. They said 'much better, I follow way easier'. Use this order for faction-heavy passages; also open each narrative chapter with a bridge from the previous one.
- Chapter 1 got a new opening section "Why Rome Still Matters" ending with a bridge into the chapter.

**Why:** the user wants the chronicles to be understandable and engaging for a general international audience.

**How to apply:** for each chapter's notes, edit content/generated/.../chapter.md and chapter.bg.md together, rebuild the app (prototypes/age-of-kings build.mjs), publish, run make-pdfs.sh, commit and push; offer matching test questions when new material is added. Related: [[print-pdfs]], [[chronicle-replays]].
