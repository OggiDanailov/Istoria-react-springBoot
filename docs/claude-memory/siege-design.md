---
name: siege-design
description: "Jerusalem (Dec 1 2026) became the user's favourite battle; the siege recipe they liked, to reuse for later sieges"
metadata:
  node_type: memory
  type: project
  originSessionId: 92094886-8bdf-45cb-89e4-f7d37dd3ff36
  modified: 2026-12-02T00:19:04.365Z
---

On 2026-12-01 the user called the reworked Siege of Jerusalem "one of the best we have produced so far". Their own summary of the intended strategy: grain is easy to buy but constantly destroyed; you need lots of it to buy masses of legionaries that block the defenders sallying out of the city; your catapults help your soldiers inside the city burn the target.

The recipe that got there: Carthage-style city wall with gates on timers, a garrison and enemy catapults inside; a single hard target (the Temple, 4 vanguards, with a visible strength bar and a plain message at the start); 13 rows so there is room to meet sallies; every card recharging in 1.5 s (`rechargeAll`) but grain still collected by tapping (the user rejected auto-collected grain); the ENEMY's siege engines growing stronger over time (`engine.grow`) — making the Roman onagers grow too (tried the same day) made it far too easy and the user had it rolled back; about 7–8 cards with plenty of close-combat ones.

**Why:** they found sieges where you can't afford enough soldiers "unpassable", and auto-grain made it dull; fast recharge plus a destructible economy kept it frantic but fair.

**How to apply:** for later sieges (e.g. Dacia, Adrianople-era towns) start from this recipe rather than inventing a new one. Related: [[fewer-cards]], [[moving-battles]].
