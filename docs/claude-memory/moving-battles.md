---
name: moving-battles
description: "The user's vision for Empire-era battles — a moving view (squares and scenery scroll down so the army advances); first built for Actium on Nov 22 2026"
metadata:
  node_type: memory
  type: project
  originSessionId: 92094886-8bdf-45cb-89e4-f7d37dd3ff36
  modified: 2026-11-25T03:08:33.101Z
---

On 2026-11-22 the user said the moving view built for Actium is "what I envisioned" and wants this kind of movement across the whole Empire period, to make battles and animation more sophisticated. Actium uses level options `scroll` (speed in cells/s, 0.3), `shore` (a scrolling coast in the last lane, which is `closed`), plus `admiral` (as of Nov 22 evening, the user's own design: Octavian's flagship is a normal unit on the field, sailing in to the middle, far stronger, lose if it sinks; hit from the front, by arrows from above, by enemy ships passing in the adjacent lanes, and by fort stones that hit the unit nearest the shore on the fort's row; ships that get past simply sail away; Antony's and Cleopatra's flagships flee at half strength, each escape costs a star). Later that night, at the user's request, simplified to four ship roles: supply boat (grain + shoots forts only), archer ship (forward and backward), tower ship (left/right), boarding ship (corvus bridge, holds and fights); enemy ships that get past turn and attack from behind, turning again at the top, so they stay until sunk; gusts removed. The user found the earlier version "aimless": every enemy must stay a threat. Ships still sit on squares; "step 2" (ships actually sailing forward on their own and meeting the enemy) was proposed but not yet approved.

On 2026-11-24 the user called the result "too complicated and unclear" and returned Actium to the original concept: hold the line (enemy reaching the bottom = a ram on Octavian's flagship at the bottom, which takes N hits by test score; win by surviving the waves). Kept: moving sea, both coasts with forts, four stages + warning shadows, four ship roles with ×2/½ counters, fire ships, enemy side fire along rows. Removed (tags in git: actium-swarm-v1, actium-lanes-v2, actium-aim-v3): free aiming, flagship in the middle, fleeing target flagships, reefs. Lesson: adding mechanics one by one drifted away from the core; keep Empire battles close to the hold-the-line concept. Same evening the user asked for reefs back (surf now drawn as foam flecks, not a pale oval) and forts worth fighting (a silenced fort burns and drops 75 grain), and the warning shadows removed ("in the other levels we didn't have this").

**Why:** the user found static views and wave-only animation unconvincing; the scrolling squares plus changing shore created the feeling of moving forward.

**How to apply:** when building Empire battles, offer the moving view with battle-specific scenery (roads, forests, rivers) instead of static fields; build changes step by step and confirm the exact intended effect before large redesigns (the user rejected two Actium attempts that didn't match what they meant). No new game generator is needed. Related: [[game-direction]], [[chronicle-replays]].
