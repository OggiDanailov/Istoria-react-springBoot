---
name: reinforcement-battles
description: "The user's idea (Dec 3 2026) of a battle with no grain where soldiers arrive as reinforcements scaled to enemy pressure; first used at the Milvian Bridge"
metadata:
  node_type: memory
  type: project
  originSessionId: 92094886-8bdf-45cb-89e4-f7d37dd3ff36
  modified: 2026-12-03T23:42:11.711Z
---

On 2026-12-03 the user designed a new kind of battle for the Milvian Bridge: no grain at all; instead a reserve of soldiers that grows before each wave, "the harder the pressure the more soldiers", with the mix changing as the battle builds (archers only at first, then archers plus foot and horsemen, then cohorts and Legions at the peak). The player must use each kind wisely or be overwhelmed.

Built as level option `reinforce: { lead, share, stages: [[fractionOfBattle, {unit: weight}]] }` in hold-the-line/game.js (planReinforcements / reinforce; cards show ×N and place free; `noSky`, grain counter hidden). Same battle also got a narrow 4-lane strip with the Tiber on both sides (`riverSides`), shoving into the river (Constantine's horseman `shove`, Praetorians shove back), Maxentius's men armed like ours with green shields, Chi-Rho on our shields (`chiRho`).

Tuning lessons (Dec 3): budgets tied to wave strength made bigger late waves self-defeating (player got 30+ men) — added `taper` per stage and a reserve `cap`; budgets must be computed without the score's extra enemies (divide by pressureFor) and scaled by score, or 60/70/80% play the same; massed `volleys` (marked rows, then damage) sweep crowded fields. User judges difficulty per score: wants 60% hard, 80% passable.

**Why:** the user wanted the battle to feel like an army arriving as the fighting builds, and choices about which soldier to use to matter more than economy.

**How to apply:** the user said "lets start here and see if any changes are needed later" — expect tuning of budgets (`share`) and stage mixes after they play. The mode can be reused for other battles if they ask. Related: [[fewer-cards]], [[siege-design]].
