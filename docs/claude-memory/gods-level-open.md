---
name: gods-level-open
description: The gods' chapter has two user-designed games (Pantheon Siege, Falling Gods); test-score rules settled Nov 11
metadata:
  type: project
---

As of 2026-11-09 the Religion chapter's battle offers two games the user designed: the Pantheon Siege (three lanes, hand of cards) and the Falling Gods (one Roman god falls onto one row of eight Greek statues from all 15 pairs; levels Gently/Faster/Fastest). The user likes the Falling Gods ("pretty good") and will keep testing.

Resolved 2026-11-11: the test score now matters everywhere (user's design): no battle below 50%; equites earned (0/2/3/4/5/6 at 50–100% on 5 lanes, +1 per extra lane) and movable; gods' gate 1–6 by score. An Easy/Hard switch for the gods' games is still only an offered idea.

**Why:** the user designs the balance; tune only on their request.
**How to apply:** settings live in PAN_LEVELS/PAN/FALL_LEVELS/panGate in hold-the-line/game.js; re-run pantheon.test.mjs (siege and 'fall'). See [[game-direction]].

Update 2026-12-14: at the user's request the gods game was removed from the Gods and Myths chapter (the `battle` entry deleted from chapters.json; level code still in game.js). The chapter now ends with a 'Who's who among the gods' summary card and unlocks the next chapter through its test (>=50%).
