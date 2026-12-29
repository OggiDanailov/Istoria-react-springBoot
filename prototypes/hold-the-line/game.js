// Hold the Line: a Roman lane-defence game. HoldTheLine.mount(element, options) runs one copy of it.
// Its styles come from HTL_CSS (game.css, added by the build).
window.HoldTheLine = (() => {
const TAU = Math.PI * 2
let COLS = 5, ROWS = 7   // the field in cells; from the Middle Republic on, battles are fought on a bigger field
const APPROACH = 0.95, CAMP = 0.85   // the enemy's approach on top, the camp below
const SKIN = '#e0b088', SKIN_SHADE = '#c48e66', INK = '#2a211c', SKIN_TONE = SKIN, SKIN_TONE_SHADE = SKIN_SHADE

// ---------- the armies ----------
const UNITS = {
  cart:     { name: 'Supply cart', short: 'Cart', cost: 50, recharge: 7.5, hp: 300, grain: true, about: 'Brings a sack of grain every 20 seconds.' },
  slinger:  { name: 'Slinger', short: 'Slinger', cost: 100, recharge: 7.5, hp: 300, reload: 1.5, dmg: 20, range: 99, about: 'Shoots at anyone coming down his lane.' },
  hastatus: { name: 'Hastatus', short: 'Hastatus', cost: 125, recharge: 7.5, hp: 300, reload: 2, dmg: 45, range: 2.7, melee: 35, about: 'Throws heavy javelins at close range, then fights with his sword.' },
  triarius: { name: 'Triarius', short: 'Triarius', cost: 50, recharge: 25, hp: 1500, about: 'A veteran who kneels behind his shield and holds the lane.' },
  sudes:    { name: 'Stakes', short: 'Stakes', cost: 50, recharge: 10, hp: 450, stakes: true, about: 'Sharpened stakes, which every legionary carried for the camp’s palisade. They don’t fight, but a burning wagon breaks on them and burns out. Men on foot chop through them.' },
  caltrops: { name: 'Caltrops', short: 'Caltrops', cost: 25, recharge: 25, hp: 300, armTime: 10, dmg: 450, trap: true, about: 'Iron spikes hidden in the grass. They arm after 10 seconds.' },
  princeps: { name: 'Princeps', short: 'Princeps', cost: 100, recharge: 10, hp: 700, melee: 55, about: 'A soldier in his prime: tough, and he cuts down whoever reaches him.' },
  vanguard: { name: 'Vanguard', short: 'Vanguard', cost: 175, recharge: 25, hp: 600, reload: 2.5, dmg: 40, range: 2.5, melee: 40, march: 4, about: 'A legionary who advances on his own, one square every 4 seconds: he throws his pilum at enemies ahead, fights whoever blocks him, goes through a gate into the city and on to the statues of Carthage’s gods on the Byrsa.' },
  petrobolos: { name: 'Stone-thrower', short: 'Stones', cost: 175, recharge: 15, hp: 300, reload: 4.5, dmg: 90, range: 99, kind: 'boulder', splash: 0.6, lob: true, about: 'A Roman ballista hurling stones. They fly over walls, and also hurt enemies in the lanes beside the one they hit.' },
  aries:    { name: 'Battering ram', short: 'Ram', cost: 150, recharge: 15, hp: 1000, arrowMul: 0.3, ram: 45, about: 'A heavy ram under a roof of hides. Put it right under the city wall: it pounds the wall in its lane.' },
  shed:     { name: 'Siege shed', short: 'Shed', cost: 75, recharge: 20, hp: 1200, arrowMul: 0.15, about: 'A wooden shed covered in hides, like the ones Livy says the Romans built at Veii. Arrows barely hurt it, so put it in front.' },
  rorarii:  { name: 'Rorarii', short: 'Rorarii', cost: 225, recharge: 7.5, hp: 300, reload: 1.6, dmg: 20, range: 99, spread: true, about: 'Light troops Livy names in the early legion. They throw javelins into three lanes at once.' },
  carroballista: { name: 'Carroballista', short: 'Carroballista', cost: 350, recharge: 20, hp: 450, reload: 3.5, dmg: 140, range: 99, pierce: 3, fire: 3, heavy: 2, about: 'A bolt-thrower on a cart, as carved on Trajan’s Column. Its bolts are set alight: each flies through up to three enemies and sets them on fire, and it does double damage to war machines, boulders and burning trunks. Expensive, but the strongest shooter in the army.' },
  scorpio:  { name: 'Scorpion', short: 'Scorpion', cost: 200, recharge: 15, hp: 300, reload: 4, dmg: 110, range: 99, pierce: 3, about: 'A bolt-shooting machine, used in Roman sieges. Each bolt flies through up to three enemies in its lane.' },
  velites:  { name: 'Velites', short: 'Velites', cost: 50, recharge: 5, hp: 180, reload: 2.4, dmg: 26, range: 3.6, skirmish: true, about: 'Young light troops with javelins. When the enemy reaches them, they fall back one square, once.' },
  cornicen: { name: 'Trumpeter', short: 'Trumpeter', cost: 75, recharge: 20, hp: 250, horn: { range: 2.6, every: 10 }, about: 'At Zama the Romans blared trumpets and panicked Hannibal’s elephants. He blares at any elephant coming at his lane or the lanes beside it.' },
  maniple:  { name: 'Maniple', short: 'Maniple', cost: 125, recharge: 10, hp: 650, melee: 35, flank: 70, about: 'A small, flexible unit. It fights in its own lane and strikes enemies in the lanes beside it from the side, where shields don’t protect them. Drilled against the phalanx, a maniple takes less damage from its pikes.' },
  torch:    { name: 'Torch-bearer', short: 'Torch', cost: 50, recharge: 12, hp: 100, burn: 3, about: 'Sets a house on fire. Place him on a house: no more defenders can burst out of it, and the square is free again.' },
  legionary:  { name: 'Legionary', short: 'Legionary', cost: 125, recharge: 8, hp: 450, reload: 3, dmg: 50, range: 2.7, melee: 40, breaks: true, about: 'Marius’s legionary. His pilum bends when it strikes, so an enemy shield it hits is useless.' },
  sagittarius:{ name: 'Auxiliary archer', short: 'Archer', cost: 125, recharge: 7.5, hp: 300, reload: 1.3, dmg: 26, range: 99, kind: 'arrow', counters: ['horse'], about: 'Archers from the eastern provinces fought beside the legions as auxiliaries. Faster and stronger than a slinger.' },
  volley:     { name: 'Pilum volley', short: 'Volley', cost: 75, recharge: 14, hp: 200, blast: { delay: 1, dmg: 170 }, about: 'At Boudica’s last battle the legions threw their pila in two volleys before charging. One use: a second after it is placed, every enemy in the nine squares around it is hit hard.' },
  onager:     { name: 'Onager', short: 'Onager', cost: 175, recharge: 15, hp: 300, reload: 4, dmg: 90, range: 99, kind: 'boulder', splash: 0.6, lob: true, about: 'A stone-throwing catapult named after the wild ass, for its kick. Its stone also hurts enemies in the lanes beside the one it hits.' },
  lorica:     { name: 'Armoured legionary', short: 'Armoured', cost: 150, recharge: 9, hp: 650, reload: 3, dmg: 50, range: 2.7, melee: 40, breaks: true, armour: true, about: 'Against the Dacian falx, Trajan’s legionaries wore a guard on the sword arm and crossbars on the helmet. The falx does him no extra harm.' },
  clubman:    { name: 'Club-man', short: 'Club-man', cost: 100, recharge: 10, hp: 550, melee: 30, antiCav: 3, about: 'At Emesa, Aurelian’s club-men from Palestine beat Zenobia’s armoured horsemen with clubs and maces. Triple damage to anyone on horseback.' },
  labarum:    { name: 'The labarum', short: 'Labarum', cost: 125, recharge: 20, hp: 500, laneAura: 1.25, about: 'Constantine’s standard, marked with the Chi-Rho, the first letters of Christ’s name in Greek. Every soldier in its lane fights 25% harder.' },
  plumbata:   { name: 'Dart-thrower', short: 'Darts', cost: 150, recharge: 8, hp: 300, reload: 2, dmg: 30, range: 3.5, spread: true, about: 'Late Roman soldiers carried plumbatae, lead-weighted darts thrown over the shields. They strike his own lane and the lanes beside it, at short range.' },
  foederati:  { name: 'Visigothic allies', short: 'Allies', cost: 100, recharge: 9, hp: 800, melee: 32, visigoth: true, counters: ['foot'], about: 'At the Catalaunian Plains half of Aetius’s army were Visigoths and other allies (foederati). Cheap and tough.' },
  legion:     { name: 'Legion', short: 'Legion', cost: 300, recharge: 30, hp: 650, group: 'maniple', about: 'A small legion: one card places three maniples side by side. Only maniples can stand up to the phalanx head-on.' },
  legio:      { name: 'Legion', short: 'Legion', cost: 500, recharge: 35, hp: 700, group: 'pair', deep: true, about: 'A legion drawn up for battle: one card places six squares, three side by side and two deep, with two legionaries on each, twelve men in all. Strong enough to stop a burning barricade.' },
  pair:       { name: 'Legionaries', short: 'Legionaries', cost: 0, recharge: 0, hp: 700, reload: 3, dmg: 60, range: 2.7, melee: 60, breaks: true, about: 'Two legionaries of a legion, side by side.' },
  clubband:   { name: 'Club-men', short: 'Club-men', cost: 275, recharge: 18, hp: 550, group: 'clubman', about: 'Three of Aurelian’s club-men side by side, placed with one card and moving together: the answer to a wall of iron horsemen. Each does triple damage to anyone on horseback.' },
  conhorse:   { name: 'Constantine’s horseman', short: 'Horseman', cost: 150, recharge: 12, hp: 500, melee: 35, shove: 2.5, about: 'Constantine’s cavalry broke Maxentius’s army. This horseman holds his lane and shoves whoever reaches him one lane toward the Tiber: an enemy shoved into the river drowns at once, however strong.' },
  alan:       { name: 'Alan horse archers', short: 'Alans', cost: 200, recharge: 12, hp: 350, reload: 1.8, dmg: 20, range: 99, spread: true, kind: 'arrow', counters: ['horse'], about: 'The Alans, horse archers from the steppe like the Huns, fought for Aetius at the Catalaunian Plains. They shoot into three lanes at once, their own and both neighbours: double damage to riders, half to foot soldiers.' },
  gothhorse:  { name: 'Visigothic horseman', short: 'Goth horse', cost: 150, recharge: 10, hp: 600, melee: 45, reload: 2.4, dmg: 60, range: 2.5, visigoth: true, counters: ['horse'], about: 'Theodoric’s Visigothic cavalry, who took the ridge at the Catalaunian Plains. Rides out at riders up to two and a half squares ahead and strikes them with his lance: double damage to anyone on horseback, half to foot soldiers.' },
  gothband:   { name: 'Visigothic warband', short: 'Warband', cost: 250, recharge: 18, hp: 800, group: 'foederati', visigoth: true, counters: ['foot'], about: 'Three Visigothic warriors side by side, placed with one card and moving together. Tough and cheap for their strength.' },
  cohort:     { name: 'Cohort', short: 'Cohort', cost: 325, recharge: 18, hp: 450, group: 'legionary', about: 'From Augustus on, the cohort of about 480 men was the legion’s fighting block. One card places three legionaries side by side.' },
  centurion:  { name: 'Centurion', short: 'Centurion', cost: 100, recharge: 15, hp: 600, melee: 30, aura: 1.3, about: 'An officer with a vine-wood stick. The soldiers in the eight squares around him fight 30% harder.' },
  testudo:    { name: 'Testudo', short: 'Testudo', cost: 75, recharge: 15, hp: 1200, melee: 15, arrowMul: 0.1, neutral: true, about: '“The tortoise”: soldiers lock their shields in front and over their heads. Arrows and stones barely hurt it.' },
  fourthline: { name: 'Fourth line', short: '4th line', cost: 100, recharge: 10, hp: 500, melee: 40, antiCav: 3, about: 'Caesar’s hidden fourth line at Pharsalus: picked men who thrust their pila up at the horsemen. Three times as deadly against cavalry.' },
  lilia:    { name: 'Lilia', short: 'Lilia', cost: 50, recharge: 12, hp: 400, pit: { dmg: 110, slow: 0.5 }, about: 'Caesar’s “lilies” at Alesia: hidden pits with a sharpened stake in each. Enemies walk over them, get hurt and slow down. They don’t block the lane, and they last.' },
  supplyboat:  { name: 'Supply boat', short: 'Supply', cost: 50, recharge: 7.5, hp: 300, grain: true, side: 2, fortReach: 99, sideDmg: 15, sideReload: 2, aimRange: 3, ship: 'supply', about: 'A round-bellied merchant boat. Brings a sack of grain every 20 seconds, and its few archers shoot lightly at ships passing beside it and at a fort on the shore when one passes level with it.' },
  archership:  { name: 'Archer ship', short: 'Archers', cost: 100, recharge: 7.5, hp: 300, reload: 1.5, dmg: 20, range: 99, both: true, aimRange: 4.5, counters: ['light', 'fire'], kind: 'arrow', ship: 'archers', about: 'A light liburnian with archers on deck. Shoots forward and backward along its lane: at ships coming at you and at ships that got behind.' },
  quinquereme: { name: 'Quinquereme', short: 'Quinquereme', cost: 50, recharge: 25, hp: 1500, ship: 'heavy', about: 'A big warship with a strong hull. It doesn’t attack, but holds the enemy back.' },
  rammer:      { name: 'Ramming ship', short: 'Rammer', cost: 100, recharge: 10, hp: 700, melee: 55, flank: 45, ship: 'ram', about: 'Fast and nimble, with a bronze ram at the bow. It smashes any ship that comes alongside.' },
  ballista:    { name: 'Ballista ship', short: 'Ballista', cost: 175, recharge: 15, hp: 300, reload: 3.5, dmg: 110, range: 99, pierce: true, ship: 'ballista', about: 'A ship carrying a bolt-thrower. Each bolt flies through every ship in its lane.' },
  fireship:    { name: 'Fire pots', short: 'Fire pots', cost: 25, recharge: 25, hp: 300, armTime: 10, dmg: 450, trap: true, ship: 'fire', about: 'A small boat full of burning pitch. Once it’s lit (10 seconds), the first enemy to touch it goes up in flames.' },
  turris:      { name: 'Tower ship', short: 'Tower', cost: 125, recharge: 12, hp: 450, reload: 1.4, dmg: 32, side: 3, aimRange: 3.5, counters: ['fast'], ship: 'tower', about: 'Agrippa’s tower ship (navis turrita): archers in a wooden tower shoot to the left and right along its row, at enemy ships beside it and at forts on the shore. It doesn’t shoot forward.' },
  corvus:      { name: 'Boarding ship', short: 'Boarding', cost: 100, recharge: 10, hp: 700, melee: 65, board: true, counters: ['heavy'], ship: 'corvus', about: 'A heavy ship with a boarding bridge (corvus). When an enemy ship reaches it, from the front or from behind, the bridge drops onto its deck and marines run across to fight. The ship it holds can’t move on.' },
  octavian:    { name: 'Octavian’s flagship', short: 'Octavian', cost: 0, recharge: 0, hp: 2400, melee: 45, side: 2, sideDmg: 18, sideReload: 1.8, aimRange: 4, neutral: true, ship: 'admiral', about: 'Octavian and Agrippa’s flagship, in the middle of the fleet: if it sinks, the battle is lost. It can only fall back down its own lane. Its marines fight any ship that reaches it, and its archers shoot at ships beside it, up to two lanes away.' },
  harpax:      { name: 'Harpax ship', short: 'Harpax', cost: 150, recharge: 12, hp: 350, reload: 4, dmg: 35, range: 99, kind: 'hook', grapple: 4, ship: 'harpax', about: 'Agrippa’s invention: a grappling hook fired from a catapult. It catches an enemy ship and holds it still for 4 seconds.' },
  ceres:    { name: 'Ceres', short: 'Ceres', cost: 50, recharge: 7.5, hp: 300, grain: true, deity: 'ceres', about: 'Goddess of grain and the harvest. Brings a sack of grain every 20 seconds.' },
  jupiter: { name: 'Jupiter', short: 'Jupiter', cost: 50, recharge: 5, hp: 300, reload: 1.4, dmg: 45, range: 99, kind: 'ray', deity: 'jupiter', about: 'The Roman god of the sky and thunder, king of the gods. Only Jupiter can stop Zeus.' },
  juno: { name: 'Juno', short: 'Juno', cost: 50, recharge: 5, hp: 300, reload: 1.4, dmg: 45, range: 99, kind: 'ray', deity: 'juno', about: 'The Roman god of marriage, queen of the gods. Only Juno can stop Hera.' },
  neptune: { name: 'Neptune', short: 'Neptune', cost: 50, recharge: 5, hp: 300, reload: 1.4, dmg: 45, range: 99, kind: 'ray', deity: 'neptune', about: 'The Roman god of the sea. Only Neptune can stop Poseidon.' },
  minerva: { name: 'Minerva', short: 'Minerva', cost: 50, recharge: 5, hp: 300, reload: 1.4, dmg: 45, range: 99, kind: 'ray', deity: 'minerva', about: 'The Roman god of wisdom and crafts. Only Minerva can stop Athena.' },
  mars: { name: 'Mars', short: 'Mars', cost: 50, recharge: 5, hp: 300, reload: 1.4, dmg: 45, range: 99, kind: 'ray', deity: 'mars', about: 'The Roman god of war. Only Mars can stop Ares.' },
  venus: { name: 'Venus', short: 'Venus', cost: 50, recharge: 5, hp: 300, reload: 1.4, dmg: 45, range: 99, kind: 'ray', deity: 'venus', about: 'The Roman god of love and beauty. Only Venus can stop Aphrodite.' },
  diana: { name: 'Diana', short: 'Diana', cost: 50, recharge: 5, hp: 300, reload: 1.4, dmg: 45, range: 99, kind: 'ray', deity: 'diana', about: 'The Roman god of hunting and the moon. Only Diana can stop Artemis.' },
  mercury: { name: 'Mercury', short: 'Mercury', cost: 50, recharge: 5, hp: 300, reload: 1.4, dmg: 45, range: 99, kind: 'ray', deity: 'mercury', about: 'The Roman god of messages and trade. Only Mercury can stop Hermes.' },
  pigs:     { name: 'War pigs', short: 'Pigs', cost: 75, recharge: 20, hp: 100, trigger: 1.8, about: 'Ancient writers say squealing pigs panicked Pyrrhus’s elephants. The pigs charge the first enemy that comes near; an elephant they reach runs back through its own army.' },
}
const FOES = {
  warrior:    { name: 'Warrior', cls: 'foot', hp: 200, speed: 0.22, dps: 40 },
  chief:      { name: 'War chief', cls: 'foot', hp: 240, speed: 0.3, dps: 40, shoves: true },
  shield:     { name: 'Shield-bearer', cls: 'foot', hp: 200, shield: 400, speed: 0.22, dps: 40, intro: 'Shield-bearers! Their bronze shields soak up stones until they break.' },
  cavalry:    { name: 'Horseman', hp: 330, speed: 0.6, after: 0.28, dps: 40, jumps: true, mounted: true, intro: 'Horsemen! They leap over the first soldier in their way.' },
  raider:     { name: 'Volscian raider', hp: 150, speed: 0.42, dps: 35, intro: 'Volscian raiders! They run fast and come in bursts.' },
  archer:     { name: 'Etruscan archer', hp: 180, speed: 0.22, dps: 30, bow: { range: 3.2, reload: 2.2, dmg: 25 }, intro: 'Etruscan archers! They stop out of reach and shoot your front soldier.' },
  samnite:    { name: 'Samnite warrior', hp: 260, speed: 0.22, dps: 40, intro: 'Samnites: tough warriors from the mountains.' },
  linen:      { name: 'Linen Legion', hp: 480, speed: 0.2, dps: 45, intro: 'The Linen Legion! Samnite warriors in white, sworn to fight to the death.' },
  phalangite: { name: 'Phalangite', hp: 220, shield: 300, speed: 0.18, dps: 45, intro: 'Pyrrhus’s phalanx: long pikes behind big bronze shields.' },
  balearic:   { name: 'Balearic slinger', hp: 150, speed: 0.24, dps: 25, bow: { range: 4.2, reload: 2.6, dmg: 20, sling: true }, intro: 'Balearic slingers! Carthage’s hired slingers hit your soldiers from far away.' },
  numidian:   { name: 'Numidian horseman', hp: 180, speed: 0.5, dps: 30, switches: 2, mounted: true, intro: 'Numidian horsemen! When something blocks them, they ride around it into the next lane.' },
  gaul:       { name: 'Gallic warrior', hp: 220, speed: 0.28, dps: 45, shoves: true, intro: 'Gauls! Fast and fierce, but without armour.' },
  brennus:    { name: 'Brennus', hp: 1300, speed: 0.26, dps: 75, shoves: true, intro: 'Brennus, the Gallic chief, leads the last charge himself!' },
  african:    { name: 'African infantry', hp: 280, shield: 250, speed: 0.2, dps: 45, flanks: true, intro: 'Hannibal’s African infantry close in on the outer lanes, as they did at Cannae.' },
  charger:    { name: 'Charging elephant', hp: 1500, speed: 0.42, after: 0.15, dps: 250, elephant: true, charges: true, intro: 'Hannibal’s elephants charge! An elephant that reaches the camp down an empty lane runs out of the battle. Trumpets panic them.' },
  veteran:    { name: 'Veteran of Italy', hp: 420, shield: 250, speed: 0.19, dps: 50, intro: 'Hannibal’s veterans from Italy: his best soldiers, saved for last.' },
  thracian:   { name: 'Thracian', hp: 180, speed: 0.38, dps: 40, intro: 'Thracian light troops: fast and fierce.' },
  pikeman:    { name: 'Macedonian phalangite', hp: 260, shield: 380, speed: 0.16, dps: 45, reach: 0.9, frontShield: true, phalanx: true, intro: 'The phalanx! Its long pikes strike a square ahead, and its shields stop missiles from the front. Hit it from the side, or let it cross rough ground.' },
  bowman:     { name: 'Carthaginian archer', hp: 180, speed: 0.22, dps: 30, bow: { range: 3.2, reload: 2.2, dmg: 25 }, intro: 'Carthaginian archers! They stop out of reach and shoot your front soldier. A siege shed protects your line.' },
  jengine:    { name: 'Captured Roman catapult', hp: 700, speed: 0, dps: 0, engine: { every: [10, 14], dmg: 25, reach: 3, grow: 90 }, intro: 'The defenders turn catapults they captured from the Romans against you. As the siege goes on they throw harder and faster.' },
  engine:     { name: 'Carthaginian catapult', hp: 700, speed: 0, dps: 0, engine: { every: [10, 14], dmg: 25, reach: 3 }, intro: 'Catapults inside the city throw stones over the wall at your soldiers. Break in to reach them, or answer with your own stone-thrower.' },
  gothwagon:  { name: 'Burning wagon', hp: 260, speed: 0.45, dps: 0, wagon: 650, intro: 'The Goths set one of their wagons on fire and send it rolling down at you, with warriors behind it! Missiles can’t stop it and it crushes every soldier in its path: move your men out of its lane.' },
  wagon:      { name: 'Burning wagon', hp: 260, speed: 0.45, dps: 0, wagon: 650, intro: 'The Teutones set a wagon on fire and roll it at your line, with warriors charging behind it! Missiles can’t stop it, and it crushes every soldier in its path: only stakes break it.' },
  militia:    { name: 'Carthaginian citizen', hp: 170, speed: 0.24, dps: 35, intro: 'Carthage’s citizens defend their streets and homes.' },
  volunteer:  { name: 'Freed slave', hp: 120, speed: 0.4, dps: 30, intro: 'Carthage freed its slaves to fight. They are fast but lightly armed.' },
  galley:     { name: 'Antony’s warship', hp: 300, shield: 100, speed: 0.2, dps: 45, cls: 'light', sideBow: { reach: 2, reload: 2.6, dmg: 18 }, ship: 'galley', intro: 'Antony’s warships! Their thick timbers soak up the first hits.' },
  deceres:    { name: 'Great ship', hp: 750, shield: 250, speed: 0.12, dps: 70, cls: 'heavy', bow: { range: 3, reload: 2.5, dmg: 25 }, ship: 'great', intro: 'Antony’s great ships, with towers full of archers. Slow, but very hard to sink. Hold them with a harpax.' },
  cleoflag:   { name: 'Cleopatra’s flagship', hp: 1800, shield: 400, speed: 0.12, dps: 70, cls: 'fast', sideBow: { reach: 2, reload: 2.6, dmg: 22 }, bow: { range: 3, reload: 2.4, dmg: 25 }, ship: 'great', intro: 'Cleopatra’s own flagship, under a purple sail: a huge ship, very hard to sink. Tower ships do double damage to it.' },
  firehulk:   { name: 'Fire ship', hp: 220, speed: 0.24, dps: 0, cls: 'fire', explode: 500, ship: 'fire', intro: 'A fire ship! A hulk full of burning pitch: whatever it touches, it sets ablaze. Sink it from a distance with archer ships.' },
  egyptian:   { name: 'Cleopatra’s ship', hp: 220, speed: 0.38, dps: 35, cls: 'fast', sideBow: { reach: 2, reload: 2.6, dmg: 18 }, egyptian: true, ship: 'egyptian', intro: 'Cleopatra’s Egyptian squadron, under purple sails.' },
  flagship:   { name: 'Antony’s flagship', hp: 2400, shield: 500, speed: 0.09, dps: 90, cls: 'heavy', bow: { range: 3, reload: 2.2, dmg: 30 }, flagship: true, ship: 'great', intro: 'Antony’s own flagship: a giant, the hardest ship in the battle to sink. Boarding ships do double damage to it.' },
  zeus: { name: 'Zeus', hp: 270, speed: 0.2, dps: 40, deity: 'zeus', twin: 'jupiter', intro: 'Zeus, the Greek god of the sky and thunder, king of the gods. Only his Roman twin can stop him: Jupiter.' },
  hera: { name: 'Hera', hp: 270, speed: 0.2, dps: 40, deity: 'hera', twin: 'juno', intro: 'Hera, the Greek god of marriage, queen of the gods. Only her Roman twin can stop her: Juno.' },
  poseidon: { name: 'Poseidon', hp: 270, speed: 0.2, dps: 40, deity: 'poseidon', twin: 'neptune', intro: 'Poseidon, the Greek god of the sea. Only his Roman twin can stop him: Neptune.' },
  athena: { name: 'Athena', hp: 270, speed: 0.2, dps: 40, deity: 'athena', twin: 'minerva', intro: 'Athena, the Greek god of wisdom and crafts. Only her Roman twin can stop her: Minerva.' },
  ares: { name: 'Ares', hp: 270, speed: 0.2, dps: 40, deity: 'ares', twin: 'mars', intro: 'Ares, the Greek god of war. Only his Roman twin can stop him: Mars.' },
  aphrodite: { name: 'Aphrodite', hp: 270, speed: 0.2, dps: 40, deity: 'aphrodite', twin: 'venus', intro: 'Aphrodite, the Greek god of love and beauty. Only her Roman twin can stop her: Venus.' },
  artemis: { name: 'Artemis', hp: 270, speed: 0.2, dps: 40, deity: 'artemis', twin: 'diana', intro: 'Artemis, the Greek god of hunting and the moon. Only her Roman twin can stop her: Diana.' },
  hermes: { name: 'Hermes', hp: 270, speed: 0.2, dps: 40, deity: 'hermes', twin: 'mercury', intro: 'Hermes, the Greek god of messages and trade. Only his Roman twin can stop him: Mercury.' },
  cheruscan:  { name: 'Cheruscan warrior', hp: 280, shield: 100, speed: 0.25, dps: 50, intro: 'The Cherusci, Arminius’s own tribe, with big wooden shields.' },
  arminius:   { name: 'Arminius', hp: 1600, speed: 0.22, dps: 110, intro: 'Arminius himself, the victor of the Teutoburg Forest, leads the attack!' },
  briton:     { name: 'British warrior', hp: 200, speed: 0.32, dps: 45, intro: 'The Britons of Boudica, painted blue with woad, by the tens of thousands.' },
  chariot:    { name: 'War chariot', hp: 380, speed: 0.7, after: 0.3, dps: 50, jumps: true, mounted: true, chariot: true, intro: 'British war chariots! They race over the first soldier in their way, once, then slow down.' },
  zealot:     { name: 'Zealot', hp: 240, speed: 0.34, dps: 55, intro: 'The Zealots of Jerusalem: fast and fierce, ready to die for their city.' },
  dacian:     { name: 'Dacian warrior', hp: 280, speed: 0.27, dps: 45, cleave: 2, intro: 'Dacians with the falx, a two-handed curved blade: it does double damage to soldiers without extra armour.' },
  draco:      { name: 'Draco bearer', hp: 340, speed: 0.3, dps: 45, intro: 'The draco, the Dacian dragon standard, howls in the wind.' },
  ironhorse:  { name: 'Iron horseman', hp: 700, shield: 250, speed: 0.34, dps: 80, mounted: true, ironclad: 0.3, intro: 'A wall of iron horsemen, riding knee to knee! Arrows, bolts and swords barely dent their armour: only club-men, who do triple damage to horsemen, can break them.' },
  zenobia:    { name: 'Queen Zenobia', hp: 1500, shield: 200, speed: 0.28, dps: 60, mounted: true, camel: true, queen: true, intro: 'Zenobia herself rides into battle on her camel! Bring her down to half strength and she will try to flee: catch her before she escapes.' },
  clibanarius:{ name: 'Armoured horseman', hp: 650, shield: 220, speed: 0.36, dps: 75, mounted: true, intro: 'Zenobia’s clibanarii: horse and rider in heavy armour. In the heat they tire.' },
  praetorian: { name: 'Praetorian', hp: 360, shield: 260, speed: 0.22, dps: 55, shove: 4, intro: 'Maxentius’s Praetorian Guard, the best soldiers in Rome. They shove your soldiers sideways: next to the river, that means into it.' },
  goth:       { name: 'Gothic warrior', hp: 280, shield: 120, speed: 0.26, dps: 50, intro: 'The Goths, driven from their lands by the Huns, fight for a new home.' },
  gothrider:  { name: 'Gothic horseman', hp: 340, speed: 0.6, after: 0.3, dps: 45, jumps: true, mounted: true, intro: 'The Gothic cavalry is back from foraging!' },
  hun:        { name: 'Hunnic horse archer', cls: 'horse', hp: 260, speed: 0.45, dps: 25, mounted: true, kites: true, bow: { range: 4.5, reload: 1.4, dmg: 22 }, intro: 'The Huns: horse archers who shoot as they ride, then ride away.' },
  ostrogoth:  { name: 'Ostrogoth', cls: 'foot', hp: 300, shield: 150, speed: 0.25, dps: 50, intro: 'Ostrogoths, one of the many peoples Attila brought with him.' },
  attila:     { name: 'Attila', cls: 'horse', hp: 2200, speed: 0.24, dps: 110, mounted: true, intro: 'Attila, king of the Huns, “the scourge of God”, rides into battle!' },
  german:     { name: 'Germanic warrior', hp: 260, speed: 0.26, dps: 45, intro: 'Germanic warriors of the Cherusci and their allies, with spears and wooden shields.' },
  firewall:   { name: 'Burning wall', hp: 700, shield: 900, speed: 0.13, dps: 80, pushers: 3, firewall: true, intro: 'A burning wall! Three warriors push a wall of flaming logs at your line. It takes a lot to break, and when it falls its three pushers charge.' },
  fireline:   { name: 'Burning barricade', hp: 450, shield: 550, speed: 0.12, dps: 70, firewall: true, intro: 'A line of burning barricades across the whole field! Only a strong line holds it: two rows of legionaries, or a legion.' },
  stonethrower: { name: 'Stone-thrower', hp: 170, speed: 0.24, dps: 25, follows: 'fireline', bow: { range: 4, reload: 2.6, dmg: 30, sling: true, lob: true }, intro: 'Stone-throwers! They lob stones over your front line at the soldier furthest back in the lane: your scorpions are not safe.' },
  warmachine: { name: 'Decebalus’s war machine', hp: 650, speed: 0, dps: 0, fan: { reload: 5, dmg: 55, spread: 2, pierce: 2 }, intro: 'Decebalus’s war machine! Rome itself once gave him engines and engineers. It shoots five bolts at once, into its lane and the two on each side: destroy it as fast as you can!' },
  firelog:    { name: 'Burning tree trunk', hp: 700, speed: 0.75, dps: 0, boulder: 350, burns: 4, log: true, intro: 'A burning tree trunk rolls down the mountainside! It is faster than a boulder, and sets fire to whoever it hits.' },
  boulder:    { name: 'Rolling boulder', hp: 1600, speed: 0.5, dps: 0, boulder: 600, intro: 'A giant boulder rolls down at you! It crushes almost anyone in its path: shoot it to pieces before it reaches your line.' },
  ambusher:   { name: 'Warrior from the woods', hp: 200, speed: 0.3, dps: 40, intro: 'Warriors burst out of the forest beside the column!' },
  teuton:     { name: 'Teuton warrior', hp: 300, speed: 0.24, dps: 50, intro: 'The Teutones! Huge warriors from the north, charging uphill at your lines.' },
  ambron:     { name: 'Ambrone', hp: 200, speed: 0.34, dps: 45, intro: 'The Ambrones, allies of the Teutones: fast and wild.' },
  lucanian:   { name: 'Lucanian', hp: 240, shield: 200, speed: 0.22, dps: 40, intro: 'Lucanians from the south, fighting beside the Samnites.' },
  murmillo:   { name: 'Murmillo', hp: 300, shield: 400, speed: 0.2, dps: 50, intro: 'Gladiators! The murmillo fights behind a big shield.' },
  retiarius:  { name: 'Retiarius', hp: 200, speed: 0.3, dps: 35, nets: true, intro: 'The retiarius throws his net: the first soldier he reaches can’t fight for a few seconds.' },
  slave:      { name: 'Rebel slave', hp: 130, speed: 0.36, dps: 30, intro: 'Spartacus’s army: tens of thousands of runaway slaves.' },
  spartacus:  { name: 'Spartacus', hp: 3000, speed: 0.2, dps: 160, intro: 'Spartacus himself charges at your lines!' },
  horsearcher:{ name: 'Parthian horse archer', hp: 170, speed: 0.45, dps: 25, mounted: true, kites: true, bow: { range: 3.4, reload: 2.1, dmg: 16 }, intro: 'Parthian horse archers! They keep their distance and shoot, and ride back if you come too close.' },
  cataphract: { name: 'Cataphract', hp: 450, shield: 200, speed: 0.3, dps: 70, mounted: true, intro: 'Cataphracts: horse and rider covered in armour.' },
  pomscorpio: { name: 'Pompeian scorpion', hp: 450, speed: 0, dps: 0, bolt: { reload: 4, dmg: 110, pierce: 3 }, intro: 'Pompey has scorpions too! Each sets up in the lane where you have the most men and shoots bolts through up to three of them. Knock it out with your own scorpions or slingers.' },
  albinian:   { name: 'Albinus’s legionary', hp: 300, shield: 150, speed: 0.2, dps: 45, bow: { range: 2.7, reload: 3, dmg: 45, walk: true }, intro: 'Albinus’s legions from Britain and Gaul: Romans against Romans, armed just like yours but with yellow shields. They throw their pila as they come.' },
  albarcher:  { name: 'Albinus’s archer', hp: 180, speed: 0.22, dps: 20, bow: { range: 3.5, reload: 1.8, dmg: 24 }, intro: 'Albinus’s archers: they stop out of reach of your swords and shoot.' },
  alblegate:  { name: 'Albinus’s legate', hp: 560, shield: 160, speed: 0.2, dps: 60, intro: 'One of Albinus’s legates leads this wave under his standard: a tough Roman officer.' },
  legate:     { name: 'Pompeian legate', hp: 520, shield: 150, speed: 0.2, dps: 60, intro: 'A legate of Pompey leads this wave: a tough Roman officer under his standard.' },
  maxentian:  { name: 'Maxentius’s legionary', hp: 300, shield: 150, speed: 0.2, dps: 45, bow: { range: 2.7, reload: 3, dmg: 45, walk: true }, intro: 'Maxentius’s legions: Romans against Romans again, with the same arms as yours. They throw their pila as they come. Theirs carry green shields; yours bear Constantine’s sign.' },
  maxlegion:  { name: 'Legionary of the marching legion', hp: 420, shield: 200, speed: 0.2, dps: 60, shove: 3, shoveBack: true, marching: true, bow: { range: 2.7, reload: 3, dmg: 45, walk: true }, intro: 'Maxentius’s marching legion: four men abreast, two ranks deep, filling the road. It halts as one and pushes: your soldiers on the edges go into the Tiber, the others are shoved aside or back.' },
  maxarcher:  { name: 'Maxentius’s archer', hp: 200, speed: 0.22, dps: 20, bow: { range: 4.5, reload: 1.5, dmg: 28 }, intro: 'Maxentius’s archers: they stop four squares from your first soldier and shoot fast.' },
  pompeian:   { name: 'Pompeian legionary', hp: 280, shield: 150, speed: 0.2, dps: 45, intro: 'Pompey’s legions: Romans fighting Romans.' },
  slingarcher:{ name: 'Pompey’s archer', hp: 160, speed: 0.22, dps: 25, bow: { range: 3.2, reload: 2.2, dmg: 22 }, intro: 'Pompey’s archers and slingers from the East. They stop out of reach and shoot.' },
  calf:       { name: 'Elephant calf', hp: 300, speed: 0.15, dps: 60, intro: 'An elephant calf walks ahead of its mother. Wound it and the mother panics, as happened at Beneventum.' },
  elephant:   { name: 'War elephant', hp: 2000, speed: 0.15, dps: 250, elephant: true, intro: 'War elephants! They crush whatever stands in their way. Send the pigs!' },
}
const UNIT_GUIDE = {"corvus": "Holds and fights whatever ship reaches it, from the front or from behind: its bridge drops onto the enemy's deck and marines cross over. <b>Strong against great ships (with a tower)</b>: double damage; half against the rest. A fire ship that touches it burns it badly.", "turris": "Shoots left and right along its row, up to three lanes each way. <b>Strong against Cleopatra's fast ships (purple sail)</b> as they dash past: double damage; half against the rest.", "sagittarius": "Shoots an arrow down his whole lane every 1.3 seconds, harder than a stone. <i>Tip: behind a sturdy soldier.</i>", "volley": "One use. A second after you place it, every enemy in the nine squares around it takes a heavy hit. <i>Tip: where a crowd is about to reach your line.</i>", "onager": "Throws a heavy stone every 4 seconds down its lane; enemies in the lanes beside the one it hits are hurt too. <i>Tip: in the middle of the field.</i>", "lorica": "A tough legionary with a pilum and a sword, in extra armour: the Dacian falx does him no extra harm. <i>Tip: in front, where the falxmen come.</i>", "clubman": "Triple damage to anyone on horseback. <i>Tip: in the lanes the armoured horsemen come down.</i>", "labarum": "Doesn’t fight. Every soldier in its lane fights 25% harder. <i>Tip: in your busiest lane.</i>", "plumbata": "Throws darts at short range into his own lane and both lanes beside it. <i>Tip: just behind your front line.</i>", "foederati": "Very tough and cheap, with a sword. <i>Tip: a wall in front of your archers.</i>", "cohort": "One card, three legionaries side by side in the row you choose (the middle one carries the standard). Each throws his pilum and then fights. <i>Tip: across the lanes the enemy crowds into.</i>", "ceres": "Makes a sack of grain (25 rations) every 20 seconds. She doesn’t fight. <i>Tip: two or three early, at the back.</i>", "jupiter": "Throws divine light down the whole lane. It hurts only Zeus: anyone else it barely touches. <i>Tip: put Jupiter in the lane Zeus is coming down.</i>", "juno": "Throws divine light down the whole lane. It hurts only Hera: anyone else it barely touches. <i>Tip: put Juno in the lane Hera is coming down.</i>", "neptune": "Throws divine light down the whole lane. It hurts only Poseidon: anyone else it barely touches. <i>Tip: put Neptune in the lane Poseidon is coming down.</i>", "minerva": "Throws divine light down the whole lane. It hurts only Athena: anyone else it barely touches. <i>Tip: put Minerva in the lane Athena is coming down.</i>", "mars": "Throws divine light down the whole lane. It hurts only Ares: anyone else it barely touches. <i>Tip: put Mars in the lane Ares is coming down.</i>", "venus": "Throws divine light down the whole lane. It hurts only Aphrodite: anyone else it barely touches. <i>Tip: put Venus in the lane Aphrodite is coming down.</i>", "diana": "Throws divine light down the whole lane. It hurts only Artemis: anyone else it barely touches. <i>Tip: put Diana in the lane Artemis is coming down.</i>", "mercury": "Throws divine light down the whole lane. It hurts only Hermes: anyone else it barely touches. <i>Tip: put Mercury in the lane Hermes is coming down.</i>", "cart": "Makes a sack of grain (25 rations) every 20 seconds. It doesn’t fight. <i>Tip: build several early, at the back.</i>", "slinger": "Shoots a stone down his whole lane every 1.5 seconds. Fragile once an enemy reaches him. <i>Tip: put something sturdy in front of him.</i>", "hastatus": "Throws heavy javelins at enemies within about 2½ squares, more than twice a stone’s damage, then fights with his sword when they reach him. <i>Tip: javelins break shields fast.</i>", "triarius": "Five times a slinger’s health and no attack. He holds enemies in place while your other soldiers hit them. <i>Tip: in front of your shooters.</i>", "caltrops": "Hidden iron spikes. After 10 seconds they are armed, and the first enemy to step on them sets them off: everyone on that spot takes a huge hit. Before that, enemies trample them. <i>Tip: a horseman wastes his leap on unarmed caltrops.</i>", "princeps": "A tough swordsman who cuts down whoever reaches his square. <i>Tip: a strong front line against fast raiders.</i>", "shed": "A wooden shed covered in hides. Arrows do almost nothing to it. <i>Tip: put it in front, so archers shoot the shed instead of your slingers.</i>", "rorarii": "Throw javelins into their own lane and both lanes beside it. <i>Tip: in the middle lanes they cover three lanes at once.</i>", "scorpio": "Shoots a heavy bolt every 4 seconds that flies through up to three enemies in its lane, hitting each one. <i>Tip: great against crowded lanes and elephants.</i>", "velites": "Cheap javelin throwers with a short range. When an enemy reaches them they fall back one square (once), so they keep throwing. <i>Tip: a cheap first line.</i>", "cornicen": "Doesn’t fight. When an elephant comes within 2½ squares in his lane or the lanes beside it, he blares his horn and every such elephant panics and runs back. Then he needs 10 seconds to catch his breath. <i>Tip: a little in front of your shooters.</i>", "maniple": "A tough unit that fights in its lane and also hits enemies in the two lanes beside it from the side. Shields don’t stop blows from the side. Phalanx pikes do it less damage. <i>Tip: between two lanes the phalanx is coming down.</i>", "torch": "Can only be placed on a house. After 3 seconds the house burns down: no more ambushes from it, and you can build on the square. <i>Tip: burn the houses near your lines first.</i>", "legionary": "Throws a heavy pilum at enemies within about 2½ squares, then fights with his sword. A pilum that hits a shield ruins it at once. <i>Tip: put him where the shields come.</i>", "centurion": "Fights a little himself, but above all makes every soldier in the eight squares around him 30% stronger. <i>Tip: in the middle of a group of shooters.</i>", "testudo": "Very tough, fights a little, and takes only a tenth of the damage from arrows and stones. <i>Tip: in front of your line against archers.</i>", "fourthline": "A tough swordsman who deals triple damage to anyone on horseback. <i>Tip: in the lanes the cavalry is coming down.</i>", "lilia": "Hidden pits with sharp stakes. They don’t stop anyone: every enemy who crosses one takes a hit and slows to half speed while crossing. Enemies don’t attack them, so they last the whole battle. <i>Tip: put them where your shooters can hit the slowed enemy.</i>", "supplyboat": "Makes a sack of grain (25 rations) every 20 seconds. Its archers shoot lightly at ships up to two lanes to the left or right, and at a fort on the shore from anywhere on the fort's row. <i>Tip: several early.</i>", "archership": "Shoots an arrow every 1.5 seconds along its whole lane, forward or backward. <b>Strong against light warships (pale band) and fire ships</b>: double damage; half against the rest. <i>Tip: sink fire ships before they reach you.</i>", "quinquereme": "Five times an archer ship’s strength and no attack. Holds enemy ships while the others shoot.", "rammer": "Rams any ship that reaches its square, hard.", "ballista": "A heavy bolt every 3½ seconds that flies through every ship in its lane.", "fireship": "Lit after 10 seconds; then the first enemy ship to touch it burns, and everything on that spot takes a huge hit. One use.", "harpax": "Fires a grappling hook that catches the first ship in its lane and holds it still for 4 seconds, so your other ships can hit it. <i>Tip: behind your archers, on the busiest lanes.</i>", "pigs": "Charge up the lane when an enemy comes near. An elephant they reach panics and runs back, trampling its own army; other enemies just take a hit. One use. <i>Tip: keep them in front of your line.</i>", "legion": "One card, three maniples side by side in the row you choose. Each takes less damage from the phalanx’s pikes and strikes the lanes beside it from the side. <i>Tip: just beyond the rough ground, where the phalanx breaks ranks.</i>", "aries": "Pounds the city wall in its lane, but only from the square right under it. Arrows and stones barely hurt it. <i>Tip: breach where your line is strongest; the defenders pour out there.</i>", "petrobolos": "Lobs a heavy stone every 4½ seconds over the city wall, into the crowd and the catapults behind it; the lanes beside the hit take a share. <i>Tip: aim it at the lanes of the enemy catapults.</i>", "vanguard": "Advances one square every 4 seconds, passing through your own soldiers. At the wall he walks along it to the nearest gate; in the city he makes for the nearest statue on the Byrsa and sets it on fire. Burn all three to take Carthage. <i>Tip: clear the way in front of him and send several together.</i>", "sudes": "A row of stakes across one square. A burning wagon that hits them breaks and burns out, and they lose only a little. Enemies on foot hack through them like any obstacle. <i>Tip: in front of your line, in the lanes the wagons come down.</i>"}
const FOE_GUIDE = {"albinian": "A legionary of Clodius Albinus, from the armies of Britain and Gaul: the same arms as yours, with a yellow shield. He throws his pilum as he advances, then fights with his sword.", "albarcher": "An archer of Albinus: he stops out of reach of your swords and shoots.", "alblegate": "A legate of Albinus under his standard: a tough officer who leads the big attacks.", "maxlegion": "A legionary of Maxentius\u2019s marching legion: eight men, four abreast and two deep, filling the road. They halt as one when they meet your line, throw pila and push: soldiers on the edge lanes go into the Tiber, the others are shoved aside or back.", "maxentian": "One of Maxentius\u2019s legionaries: armed like yours, with a green shield. He throws his pilum as he advances (45), then fights.", "ironhorse": "Armoured horsemen who ride three abreast and halt as one. Arrows, bolts and swords do less than a third of their damage to them; club-men do triple. Catch them in the soft sand, where their horses crawl.", "zenobia": "The queen of Palmyra on her camel (1,500 strength). At half strength she turns and flees back up the field: bring her down before she escapes, or the battle costs you a star.", "warmachine": "A war machine Decebalus got from the Romans themselves. It sets up at the top of the lane where you have most men and looses five bolts at once, into its lane and the two on each side (55 each, through two men). Destroy it fast with scorpions, onagers and archers.", "firelog": "A burning tree trunk rolled down the slope: faster than a boulder but weaker (700). It crushes whoever it reaches (350) and sets him on fire for a few seconds.", "boulder": "A great rock rolling down the road. It crushes almost anyone it reaches (600 damage) and rolls on; only a full-strength Legion square survives it. It has 1,600 strength: everything that shoots should aim at it early.", "fireline": "A barricade of burning brushwood, one in every lane at once: slow, but hard to break (450 strength behind 550 of wood), and it burns whoever it reaches. Meet it with a strong line: a legion, or two rows of legionaries.", "stonethrower": "A Germanic warrior with a sling. He stops about four squares from your first soldier and lobs stones over your front line at the soldier furthest back in the lane, often a scorpion or an archer. Kill him early: archers and scorpions reach him.", "firewall": "Three warriors push a wall of burning logs: slow, but very hard to break (700 strength behind 900 of wood), and it burns whoever it reaches. When it falls, its three pushers charge on. Hit it early, with everything that reaches it.", "firehulk": "A burning hulk drifting at your fleet. Whatever it touches goes up in flames (500 damage, worse for a boarding ship that grapples it). Archer ships do double damage to it: sink it from a distance.", "legate": "One of Pompey's legates, leading a wave under his standard: a Roman officer, tougher than a legionary, with a shield to break first.", "pomscorpio": "Pompey's own scorpion. It sets up at the top of the lane where you have the most men and shoots a bolt through up to three of them every 4 seconds. It doesn't move: knock it out with scorpions or slingers. <i>Tip: don't pile everything into one lane.</i>", "brennus": "The Gallic chief: very tough, and at the Allia his first blow shoves a man toward the river like his warriors'.", "cheruscan": "Tough, with a big shield. Pila break it.", "arminius": "The leader: very tough and deadly up close. Slow him and hit him from everywhere.", "briton": "Fast and fierce, without armour. Shoot early.", "chariot": "Very fast. Races over the first soldier in its way, once, then slows down. Give it something cheap to pass.", "zealot": "Fast and hits hard. Keep shooters in every lane.", "dacian": "His falx does double damage to soldiers without extra armour. Armoured legionaries hold him.", "draco": "Carries the dragon standard. Tougher than a warrior.", "clibanarius": "Heavy armoured cavalry, very tough. Club-men beat it; in the heat it slows down.", "praetorian": "A Roman guardsman with a big shield. Pila break it.", "goth": "Tough, with a shield.", "gothrider": "Fast; leaps over the first soldier in his way, once.", "hun": "A Hunnic horse archer (260): he stops about four and a half squares from your first soldier, shoots fast (22 every 1.4 s), and rides away when you come close. The Huns come in hordes; the testudo shrugs off their arrows.", "ostrogoth": "Tough, with a shield and an axe.", "attila": "The king of the Huns: very tough and deadly. Hit him from everywhere.", "german": "Tough and quick, with a spear and a wooden shield. Two shooters per lane.", "ambusher": "Bursts out of the woods at the sides, in the middle of the field. Keep something in the outer lanes.", "zeus": "The Greek god of the sky and thunder, king of the gods. Only Jupiter can hurt him; everyone else’s blows bounce off.", "hera": "The Greek god of marriage, queen of the gods. Only Juno can hurt her; everyone else’s blows bounce off.", "poseidon": "The Greek god of the sea. Only Neptune can hurt him; everyone else’s blows bounce off.", "athena": "The Greek god of wisdom and crafts. Only Minerva can hurt her; everyone else’s blows bounce off.", "ares": "The Greek god of war. Only Mars can hurt him; everyone else’s blows bounce off.", "aphrodite": "The Greek god of love and beauty. Only Venus can hurt her; everyone else’s blows bounce off.", "artemis": "The Greek god of hunting and the moon. Only Diana can hurt her; everyone else’s blows bounce off.", "hermes": "The Greek god of messages and trade. Only Mercury can hurt him; everyone else’s blows bounce off.", "calf": "Walks ahead of its mother. Wound it badly and the mother panics: both run back, trampling Pyrrhus’s own soldiers. Aim your slingers at the calf.", "warrior": "The basic enemy. One or two slingers in a lane handle him.", "chief": "Carries the standard and walks a little faster.", "shield": "His bronze shield soaks up hits until it breaks (the bronze bar). Javelins break it quickly.", "cavalry": "Fast. He leaps over the first soldier in his way, once, then slows down. Give him something cheap to leap, or armed caltrops.", "raider": "Fast but weak, and comes in bursts. Keep a shooter in every lane.", "archer": "Stops about three squares from your first soldier and shoots it. Put a siege shed in front; your slingers still reach him.", "samnite": "Tougher than a Latin warrior. Two shooters per lane.", "linen": "Very tough elite. Hold him with a triarius and hit him from several soldiers at once.", "phalangite": "A big shield and a long pike. Break the shield with javelins.", "elephant": "Crushes soldiers in seconds and takes a lot of hits. War pigs make him flee; caltrops help.", "balearic": "Stops about four squares from your first soldier and slings stones at it. Your slingers still reach him.", "numidian": "Fast and light. When a soldier blocks him he rides into a free lane beside it, up to twice. Block the lanes beside, or shoot him early.", "gaul": "Fast and hits hard, but has no armour. Shoot him before he reaches your line.", "african": "Comes down the outer lanes, with a shield. Javelins break it.", "charger": "Charges fast, then slows down. If it reaches the camp in a lane with no Roman soldiers, it runs out of the battle (as at Zama). Trumpeters panic it.", "veteran": "Hannibal’s best: very tough, with a shield. Hold him and hit him from several soldiers.", "thracian": "Fast light troops. Keep a shooter in every lane.", "pikeman": "His pike strikes a square ahead of him, so swordsmen can’t reach him. His shield stops missiles from the front, but not from the side lanes (rorarii, maniples). Rough ground breaks his shield.", "bowman": "Stops about three squares from your first soldier and shoots it. Put a siege shed in front.", "galley": "A light warship (pale band on the sail): thick timbers soak up the first hits. Archer ships do double damage to it. Its archers shoot left and right at the Roman ship nearest them on their row.", "deceres": "A great ship with an archer tower: slow and armoured, it shoots ahead down its lane as it comes. Arrows barely hurt it; boarding ships do double damage.", "egyptian": "Cleopatra's fast ship (purple sail): quick and light, it dashes down its lane. Tower ships do double damage to it as it passes. Its archers shoot left and right at the Roman ship nearest them on their row.", "flagship": "Antony’s own ship: the biggest of all, with archers. Watch what happens when Cleopatra sails away.", "teuton": "A huge, tough warrior. Hold him and hit him from several soldiers.", "ambron": "Fast and hits hard. Shoot him early.", "lucanian": "A spearman with a shield. Javelins and pila break it.", "murmillo": "A gladiator with a big shield (the bronze bar). Pila ruin it at once.", "retiarius": "Throws a net over the first soldier he reaches: that soldier can’t fight for 3 seconds.", "slave": "Weak, fast and many. Keep shooters in every lane.", "spartacus": "The rebel leader: very tough and deadly up close. Slow him and hit him from everywhere.", "horsearcher": "Shoots from about three squares away, and rides back up the lane when a soldier is close. A testudo shrugs off his arrows.", "cataphract": "Armoured horse and rider: slow for cavalry, very tough. The fourth line and pila deal with him.", "pompeian": "A Roman legionary on the other side, with a shield. Pila break it.", "slingarcher": "Stops out of reach and shoots your front soldier. A testudo shrugs it off.", "militia": "Defends his city. Comes down the street or bursts out of a house.", "volunteer": "Fast and weak, often in groups."}
// A campaign of five battles, in historical order. Each adds an enemy and a Roman unit.
const w = (t, foes, big, from) => ({ t, foes, big, from })
const rep = (n, t) => Array(n).fill(t)
const BASE = ['cart', 'slinger', 'hastatus', 'triarius', 'caltrops']
const LEVELS = [
  { id: 'regillus', name: 'Lake Regillus', year: '496 BC', enemy: 'the Latin League', theme: 'lake', start: 150, units: BASE,
    blurb: 'The Latin League marches on Rome to bring back Tarquin, the king the Romans drove out.',
    after: 'Legend says Castor and Pollux, the divine twins, fought for Rome that day. Rome built them a temple in the Forum, and its columns still stand.',
    waves: [w(30, ['warrior']), w(52, ['warrior']), w(70, ['warrior']), w(85, ['warrior', 'warrior']), w(100, ['shield']), w(114, ['warrior', 'warrior']), w(128, ['shield', 'warrior']),
      w(144, ['chief', 'warrior', 'warrior', 'shield', 'warrior', 'warrior'], 'A great wave approaches!'), w(168, ['warrior', 'shield']), w(180, ['cavalry']), w(192, ['warrior', 'cavalry', 'shield']),
      w(210, ['chief', 'warrior', 'warrior', 'shield', 'warrior', 'cavalry', 'shield', 'warrior', 'warrior', 'cavalry'], 'The final wave!')] },
  { id: 'volsci', name: 'The Volscian Raids', year: '5th century BC', enemy: 'the Volsci', theme: 'hills', start: 200, cols: 6, rows: 8, more: 1.2, units: [...BASE, 'princeps'], newUnit: 'princeps',
    blurb: 'From the hills south of Rome, the Volsci raid Roman farms year after year.',
    twist: 'A bigger field: six lanes and eight rows, so there is more ground to hold.',
    after: 'The wars with the Volsci and their allies the Aequi went on for generations. In one of them, the story goes, Cincinnatus left his plough to lead Rome, won, and went back to his farm.',
    waves: [w(28, ['raider']), w(46, ['warrior']), w(60, ['raider', 'raider']), w(76, ['warrior', 'warrior']), w(90, ['shield']), w(104, rep(3, 'raider')), w(120, ['warrior', 'shield']),
      w(136, ['chief', ...rep(4, 'raider'), 'warrior', 'warrior', 'shield'], 'A great wave approaches!'), w(165, ['raider', 'raider', 'warrior']), w(180, ['shield', 'warrior', 'raider']),
      w(198, ['chief', ...rep(5, 'raider'), ...rep(3, 'warrior'), 'shield', 'shield', 'cavalry'], 'The final wave!')] },
  { id: 'allia', name: 'The Allia', year: '390 BC', enemy: 'Brennus and the Senone Gauls', theme: 'allia', start: 175, cols: 6, rows: 10, more: 1.2, backRiver: true,
    twist: 'The Tiber is at your back: no camp, no equites. A Gaul’s first blow knocks the soldier he hits one square back toward the river, and from the last row into it: he drowns, and panic slows the men around him. A soldier with a comrade right behind him can’t be knocked back, nor can triarii. A Gaul who reaches the river sweeps everything in his lane into the water and costs you a life. Brennus strikes the hill on the right first.', units: [...BASE, 'princeps'],
    blurb: 'The Senone Gauls under Brennus march on Rome. The Romans meet them where the Allia brook joins the Tiber, with no camp, the gods unconsulted and the line stretched dangerously thin.',
    after: 'You did better than the Romans: at the real Allia their line broke, many drowned in the Tiber, and the Gauls went on to sack Rome. 18 July became the ill-omened “day of the Allia”.',
    waves: [w(26, ['gaul', 'gaul'], 'Brennus’s men strike the hill on the right!', [4, 5]), w(44, ['gaul']), w(58, ['gaul', 'gaul']), w(74, ['chief', 'gaul']), w(90, ['gaul', 'gaul', 'gaul']),
      w(106, ['gaul', 'gaul']), w(122, ['gaul', 'gaul', 'chief']),
      w(138, ['chief', ...rep(6, 'gaul')], 'The Gallic host charges!'), w(168, ['gaul', 'gaul', 'gaul']), w(184, ['gaul', 'chief', 'gaul']),
      w(204, ['brennus', ...rep(7, 'gaul'), 'chief'], 'Brennus himself leads the last charge!')] },
  { id: 'aquilonia', name: 'Aquilonia', year: '293 BC', enemy: 'the Samnites', theme: 'mountains', start: 225, cols: 6, rows: 8, more: 1.2, units: [...BASE, 'princeps', 'shed', 'rorarii'], newUnit: 'rorarii',
    blurb: 'The Samnites gather all their strength, including the Linen Legion, warriors sworn to fight to the death.',
    after: 'Aquilonia broke the Samnites’ power. Within a few years Rome controlled central Italy.',
    waves: [w(28, ['samnite']), w(46, ['samnite']), w(62, ['samnite']), w(80, ['linen']), w(92, ['samnite', 'samnite']), w(106, ['cavalry', 'samnite']), w(120, ['linen', 'samnite']),
      w(136, ['chief', ...rep(4, 'samnite'), 'linen', 'cavalry'], 'A great wave approaches!'), w(166, ['samnite', 'linen']), w(180, ['cavalry', 'cavalry', 'samnite']),
      w(196, ['chief', ...rep(4, 'samnite'), ...rep(2, 'linen'), 'cavalry', 'cavalry'], 'The final wave!')] },
  { id: 'beneventum', name: 'Beneventum', year: '275 BC', enemy: 'King Pyrrhus', theme: 'river', start: 325, cols: 6, rows: 8, more: 1.2, tired: 80,
    twist: 'Pyrrhus got lost on a night march: his first troops arrive exhausted and slow. Some elephants bring a calf; wound the calf and its mother panics.', units: [...BASE, 'princeps', 'shed', 'rorarii', 'pigs'], newUnit: 'pigs',
    blurb: 'King Pyrrhus of Epirus brings a professional army and war elephants, beasts the Romans first met only five years before.',
    after: 'Pyrrhus sailed home. His earlier victories had cost him so many men that a “Pyrrhic victory” still means a win not worth its price.',
    waves: [w(28, ['warrior']), w(46, ['phalangite']), w(62, ['warrior', 'warrior']), w(78, ['cavalry']), w(92, ['phalangite', 'warrior']), w(108, ['elephant+calf']), w(126, ['phalangite', 'phalangite']),
      w(140, ['chief', ...rep(3, 'phalangite'), 'warrior', 'warrior', 'cavalry'], 'A great wave approaches!'), w(170, ['elephant+calf', 'warrior']), w(188, ['phalangite', 'cavalry']),
      w(205, ['chief', 'elephant+calf', ...rep(3, 'phalangite'), ...rep(2, 'warrior'), 'elephant', 'cavalry', 'cavalry'], 'The final wave!')] },
  { id: 'agrigentum', name: 'Agrigentum', year: '261 BC', enemy: 'Carthage’s relief army', theme: 'siege', start: 275, cols: 7, rows: 9, more: 1.17, ditch: 1, walls: { hp: 3000, from: 25, every: [8, 12], dmg: 45, reward: 150 },
    twist: 'A bigger field: seven lanes and nine rows. The Romans dug a ditch around their siege lines: enemies crossing it slow right down, and you can’t build in it. Catapults on the walls of Akragas throw stones at your soldiers, but bolts that fly past the enemy strike the walls. Break them and the city falls silent.', units: ['cart', 'slinger', 'hastatus', 'triarius', 'caltrops', 'princeps', 'rorarii', 'scorpio'], newUnit: 'scorpio',
    blurb: 'Rome besieges Akragas, which the Romans call Agrigentum. Carthage sends a relief army of hired soldiers, slingers and 60 war elephants.',
    after: 'The relief army was heavily defeated and the garrison slipped away. The Romans sold 25,000 of the city’s people into slavery, but Sicily was far from won.',
    waves: [w(28, ['warrior']), w(44, ['balearic']), w(58, ['warrior', 'warrior']), w(72, ['shield', 'warrior']), w(88, ['balearic', 'warrior', 'warrior']), w(104, ['elephant']), w(118, ['shield', 'shield', 'warrior']),
      w(134, ['chief', ...rep(3, 'warrior'), 'shield', 'shield', 'balearic', 'elephant'], 'A great wave approaches!'), w(166, ['balearic', 'balearic', 'shield', 'warrior']), w(182, ['elephant', 'warrior', 'warrior']),
      w(200, ['chief', 'elephant', 'elephant', ...rep(3, 'shield'), ...rep(4, 'warrior'), ...rep(2, 'balearic')], 'The final wave!')] },
  { id: 'cannae', name: 'Cannae', year: '216 BC', enemy: 'Hannibal', theme: 'plain', start: 300, cols: 7, rows: 9, more: 1.2,
    twist: 'Hannibal’s trap: his African infantry close in on the outer lanes, and late in the battle his cavalry routs the Roman horse on the left wing, so the left lane loses its equites.',
    events: [{ t: 160, text: 'Hannibal’s horsemen are closing in on the Roman left wing!' }, { t: 175, wings: [0], text: 'Hannibal’s cavalry has routed the Roman horse on the left wing! No equites on the left lane now.' }],
    units: ['cart', 'slinger', 'velites', 'hastatus', 'triarius', 'caltrops', 'princeps', 'rorarii', 'scorpio'], newUnit: 'velites',
    blurb: 'Rome’s biggest army ever faces Hannibal on the open plain of Cannae. Hannibal has laid a trap. Can you hold where Rome broke?',
    after: 'At Cannae Rome lost perhaps 50,000 men in an afternoon. Yet the Senate refused to talk peace, and Rome fought on for fourteen more years.',
    waves: [w(24, ['gaul']), w(36, ['numidian', 'gaul']), w(50, ['gaul', 'warrior', 'gaul']), w(64, ['numidian', 'gaul', 'numidian']), w(80, ['shield', 'gaul', 'gaul', 'warrior']), w(96, ['numidian', 'numidian', 'gaul']), w(110, ['gaul', 'gaul', 'shield', 'gaul']),
      w(126, ['chief', ...rep(5, 'gaul'), 'numidian', 'numidian', 'shield', 'shield'], 'A great wave approaches!'), w(156, ['african', 'african', 'african', 'african'], 'The Africans close in from the sides!'), w(172, ['numidian', 'numidian', 'gaul', 'gaul', 'african', 'african']),
      w(192, ['chief', ...rep(5, 'gaul'), ...rep(5, 'african'), ...rep(4, 'numidian'), 'shield'], 'The final wave!')] },
  { id: 'zama', name: 'Zama', year: '202 BC', enemy: 'Hannibal', theme: 'zama', start: 325, cols: 7, rows: 9, more: 1.17, openLanes: true, storms: [{ at: 96, last: 45 }, { at: 200, last: 32 }],
    twist: 'Scipio’s lanes: an elephant that reaches the camp down a lane with no Roman soldiers in it runs out of the battle without harm. At the end, Masinissa’s cavalry comes back and your equites can charge again. Twice a sandstorm sweeps over the field and hides the enemy’s advance.',
    events: [{ t: 194, masinissa: true, text: 'Masinissa’s cavalry is back! Your equites can charge again.' }],
    units: ['cart', 'slinger', 'velites', 'hastatus', 'triarius', 'caltrops', 'princeps', 'scorpio', 'cornicen'], newUnit: 'cornicen',
    blurb: 'Near Zama, in Africa, Hannibal faces Scipio with 80 war elephants in front and his veterans from Italy held back for the end.',
    after: 'Zama ended the Second Punic War. Carthage gave up its elephants and its fleet, and Scipio took the name Africanus.',
    waves: [w(26, ['warrior']), w(40, ['charger']), w(56, ['warrior', 'warrior']), w(72, ['shield', 'warrior']), w(88, ['charger', 'warrior']), w(104, ['gaul', 'gaul', 'shield']), w(120, ['veteran']),
      w(136, ['chief', 'charger', 'charger', ...rep(3, 'warrior'), 'shield'], 'Hannibal’s first line advances!'), w(164, ['shield', 'shield', 'gaul', 'gaul', 'warrior'], 'The second line!'),
      w(188, ['chief', ...rep(4, 'veteran'), 'shield', 'shield', 'gaul'], 'Hannibal’s veterans: the final wave!')] },
  { id: 'pydna', name: 'Pydna', year: '168 BC', enemy: 'King Perseus of Macedon', theme: 'olympus', start: 300, cols: 7, rows: 9, more: 1.17,
    rough: [[1, 4], [5, 4], [0, 5], [3, 5], [6, 5], [2, 6], [4, 6]],
    twist: 'The phalanx comes in blocks that move as one: three lanes wide, or five if your test score was below 80%. When one of its men meets a soldier, the whole block halts, and its long pikes strike a square ahead for double damage; maniples take less. On the rough ground (the stony squares) its men break ranks and lose their shields, as gaps opened at Pydna. New: the Legion, three maniples on one card.',
    units: ['cart', 'slinger', 'velites', 'hastatus', 'triarius', 'caltrops', 'legion', 'scorpio'], newUnit: 'legion',
    blurb: 'At Pydna, by the sea below Mount Olympus, King Perseus’s phalanx bristles with long pikes that pierce Roman shields.',
    after: 'Within about an hour the phalanx broke. Perseus was led in chains in Aemilius Paullus’s triumph, and the kingdom of Macedon was no more.',
    waves: [w(26, ['pikeman']), w(42, ['thracian']), w(56, ['pikeman', 'thracian']), w(72, ['phalanx3']), w(90, ['cavalry', 'thracian']), w(106, ['phalanx3', 'thracian']), w(122, ['thracian', 'thracian', 'thracian']),
      w(138, ['chief', 'phalanx3', 'phalanx3', 'thracian', 'thracian'], 'A great wave approaches!'), w(170, ['cavalry', 'pikeman', 'pikeman', 'thracian']),
      w(190, ['chief', 'phalanx3', 'phalanx3', 'phalanx3', ...rep(3, 'thracian'), 'cavalry'], 'The final wave!')] },
  { id: 'carthage', name: 'The Siege of Carthage', year: '146 BC', enemy: 'the Carthaginians', theme: 'carthage', start: 500, cols: 9, rows: 11, more: 1.15, lengthen: 0.6, swarm: 'volunteer',
    cityWall: { row: 5, gates: [1, 3, 5, 7], gateCycle: 20, storm: 3, refill: 22, pool: ['militia', 'volunteer', 'volunteer', 'volunteer', 'volunteer', 'shield', 'bowman'],
      statues: [[1, 'Baal Hammon'], [4, 'Tanit'], [7, 'Eshmun']],
      garrison: [['shield', 1, 4.1], ['shield', 3, 4.1], ['shield', 5, 4.1], ['shield', 7, 4.1], ['militia', 2, 3.2], ['militia', 6, 3.2], ['militia', 8, 2.8], ['militia', 0, 2.8], ['shield', 1, 2.0], ['shield', 4, 2.0], ['shield', 7, 2.0], ['militia', 3, 0.6], ['militia', 5, 0.6]],
      engines: [[0, 1.9], [4, 2.0], [8, 1.9]] },
    twist: 'Take the city! Carthage’s wall splits the field in two. Its four gates open and shut, each on its own timer of about 20 seconds; when a great wave comes, they all open. Through an open gate the defenders come out and fan out toward your lines, and your vanguard goes in; a shut gate is wall, and only the catapults’ stones fly over it. Catapults inside the city lob stones at your soldiers on both sides of the wall; your stone-thrower lobs back over it. On the Byrsa, at the top, stand the statues of three gods of Carthage: Baal Hammon, Tanit and Eshmun. Each vanguard who reaches one sets it on fire; when all three burn, Carthage falls.',
    units: ['cart', 'slinger', 'hastatus', 'triarius', 'princeps', 'scorpio', 'maniple', 'petrobolos', 'vanguard'], newUnit: 'vanguard',
    blurb: '149–146 BC: for three years Rome besieges Carthage behind its great walls. Now Scipio Aemilianus must break through them, and then fight street by street toward the citadel, the Byrsa.',
    after: 'Carthage was destroyed and about 50,000 survivors were sold into slavery. The same year Rome destroyed Corinth. Rome now ruled the Mediterranean.',
    waves: [w(26, ['militia']), w(40, ['volunteer', 'volunteer']), w(56, ['militia', 'bowman']), w(70, ['militia', 'militia'], null, 'houses'), w(86, ['shield', 'volunteer', 'volunteer']), w(102, ['bowman', 'bowman', 'militia']),
      w(116, ['militia', 'militia', 'volunteer'], null, 'houses'), w(132, ['chief', ...rep(3, 'militia'), ...rep(3, 'volunteer'), 'shield', 'bowman'], 'A great wave approaches!'), w(162, ['militia', 'volunteer', 'volunteer'], null, 'houses'),
      w(178, ['shield', 'shield', 'bowman', 'militia']), w(196, ['chief', ...rep(4, 'militia'), ...rep(4, 'volunteer'), ...rep(2, 'shield'), 'bowman'], 'The last stand at the Byrsa!')] },
  { id: 'aquae-sextiae', name: 'Aquae Sextiae', year: '102 BC', enemy: 'the Teutones and Ambrones', theme: 'hill', start: 300, cols: 8, rows: 10, more: 1.33, uphill: 4, wagonCarts: true, wagonBand: ['teuton', 'teuton', 'ambron', 'ambron'],
    twist: 'The Teutones charge uphill at Marius’s position, so they slow down on the last four rows. Now and then one of their wagons along the top catches fire and rolls down its lane (a game twist; their wagon trains were real). No missile can stop it: it crushes every soldier in its path, and the horseman at the bottom too, and a band of warriors charges down the lane behind it. Only stakes stop it. The wagon itself cannot win the battle, but the warriors behind it can. Late in the battle Marius’s 3,000 hidden men strike them from behind. New: Marius’s reforms make every soldier a legionary armed alike, so the hastatus and princeps retire.',
    events: [{ t: 178, ambush: 250, text: 'Marius’s 3,000 hidden men strike the Teutones from behind!' }],
    units: ['cart', 'slinger', 'velites', 'legionary', 'triarius', 'sudes', 'caltrops', 'scorpio'], newUnit: 'legionary',
    blurb: 'In 102 BC the Teutones and Ambrones march on Italy. Near Aquae Sextiae, in southern Gaul, Marius waits for them on high ground.',
    after: 'Ancient writers claimed 100,000 or more Teutones were killed or captured. The next year Marius destroyed the Cimbri at Vercellae.',
    waves: [w(26, ['ambron']), w(40, ['teuton']), w(54, ['ambron', 'ambron']), w(70, ['teuton', 'warrior', 'wagon']), w(86, ['shield', 'teuton']), w(100, ['ambron', 'ambron', 'ambron', 'wagon']), w(116, ['teuton', 'teuton', 'shield']),
      w(132, ['chief', ...rep(3, 'teuton'), 'ambron', 'ambron', 'shield', 'wagon'], 'A great wave approaches!'), w(160, ['teuton', 'teuton', 'ambron', 'cavalry', 'wagon']), w(178, ['shield', 'teuton', 'teuton']),
      w(194, ['chief', ...rep(4, 'teuton'), ...rep(3, 'ambron'), 'shield', 'cavalry', 'wagon', 'wagon'], 'The final wave!')] },
  { id: 'colline-gate', name: 'The Colline Gate', year: '82 BC', enemy: 'the Samnites and Lucanians', theme: 'rome', start: 500, cols: 8, rows: 11, more: 1.1, midGate: 5, recharge: { triarius: 1 },
    twist: 'Sulla holds the Colline Gate, in the middle of the field, with his horsemen; the enemy attacks from both sides (a game twist: the real battle was fought before the walls). Soldiers above the gate face up, soldiers below it face down. If an enemy reaches the gate, that lane’s eques charges toward him; flick an eques up or down to send him early. Late on, Sulla’s own wing on the left breaks, but Crassus routs the enemy on the right. Triarii are ready at once: as many as your grain allows.',
    events: [{ t: 150, text: 'Sulla’s left wing is wavering!' }, { t: 165, wings: [0], text: 'Sulla’s wing breaks! No equites on the left lane.' }, { t: 170, rout: [4, 5, 6, 7], text: 'Crassus has won on the right! The enemy there flees.' }],
    units: ['cart', 'legionary', 'triarius', 'caltrops', 'maniple', 'legion', 'scorpio', 'centurion'], newUnit: 'centurion',
    blurb: '1 November 82 BC: a great Samnite and Lucanian army stands at Rome’s Colline Gate. Sulla races back to save the city.',
    after: 'Sulla won. The next day thousands of prisoners were killed, and he made himself dictator.',
    waves: [w(26, ['samnite']), w(40, ['lucanian'], 'The Lucanians attack from the south, below the gate!', 'below'), w(54, ['samnite', 'samnite']), w(70, ['lucanian', 'lucanian'], null, 'below'), w(86, ['linen', 'samnite']), w(100, ['lucanian', 'lucanian', 'samnite'], null, 'below'), w(114, ['samnite', 'samnite', 'lucanian']),
      w(130, ['chief', ...rep(3, 'samnite'), 'lucanian', 'linen'], 'A great wave approaches!'), w(140, ['lucanian', 'lucanian', 'samnite'], null, 'below'), w(156, ['samnite', 'lucanian', 'samnite']), w(170, ['lucanian', 'samnite'], null, 'below'), w(176, ['linen', 'samnite', 'samnite']),
      w(194, ['chief', ...rep(3, 'samnite'), 'linen', 'samnite'], 'The final wave, from both sides!'), w(196, [...rep(3, 'lucanian'), 'samnite'], null, 'below')] },
  { id: 'silarius', name: 'The Silarius River', year: '71 BC', enemy: 'Spartacus', theme: 'silarius', start: 375, cols: 8, rows: 10, more: 1.6, ditch: 2, river: true,
    twist: 'The slave army must wade the river, which slows it (you can’t build in it). Gladiators lead the charge: watch for the retiarius’s net. In the final wave Spartacus himself attacks.',
    units: ['cart', 'slinger', 'velites', 'legionary', 'triarius', 'caltrops', 'maniple', 'scorpio', 'centurion'],
    blurb: 'Trapped by Crassus, Spartacus turns and throws his whole army at the legions by the Silarius River.',
    after: 'Most of the rebels died on the field. Spartacus fell fighting, though his body was never found, and 6,000 captives were crucified along the Appian Way.',
    waves: [w(26, ['slave']), w(38, ['slave', 'slave']), w(52, ['murmillo', 'retiarius']), w(66, ['slave', 'slave', 'retiarius']), w(82, ['murmillo', 'murmillo', 'slave', 'slave']), w(98, ['retiarius', 'retiarius', 'slave']), w(114, ['murmillo', 'murmillo', 'retiarius', 'slave', 'slave']),
      w(130, ['chief', ...rep(4, 'slave'), 'murmillo', 'murmillo', 'retiarius', 'cavalry'], 'A great wave approaches!'), w(158, [...rep(3, 'slave'), 'retiarius', 'retiarius', 'murmillo']), w(176, ['murmillo', 'murmillo', 'retiarius', 'slave']),
      w(194, ['spartacus', ...rep(4, 'slave'), 'murmillo', 'murmillo', 'retiarius', 'retiarius'], 'Spartacus leads the final charge!')] },
  { id: 'carrhae', name: 'Carrhae', year: '53 BC', enemy: 'the Parthians', theme: 'desert', start: 500, cols: 8, rows: 10, more: 1.33, noSky: true,
    twist: 'In the desert no grain falls from the sky: build supply carts. Parthian horse archers keep their distance and shoot, riding back if you come close, and their camels bring them endless arrows. Form a testudo.',
    units: ['cart', 'slinger', 'velites', 'legionary', 'triarius', 'caltrops', 'centurion', 'scorpio', 'testudo'], newUnit: 'testudo',
    blurb: 'Crassus leads seven legions into the dry plains of Mesopotamia. Near Carrhae, Parthian horsemen ride out of the dust to the sound of drums.',
    after: 'Crassus was killed, about 20,000 Romans died and the legions’ eagles were lost. Rome would not get them back for more than thirty years.',
    waves: [w(26, ['horsearcher']), w(42, ['horsearcher', 'horsearcher']), w(58, ['cataphract']), w(72, ['horsearcher', 'horsearcher', 'horsearcher']), w(88, ['cataphract', 'horsearcher']), w(104, ['horsearcher', 'horsearcher', 'cataphract']), w(120, ['cataphract', 'cataphract']),
      w(136, [...rep(5, 'horsearcher'), 'cataphract', 'cataphract'], 'The drums thunder: a great attack!'), w(166, ['horsearcher', 'horsearcher', 'cataphract', 'horsearcher']),
      w(190, [...rep(5, 'horsearcher'), ...rep(2, 'cataphract')], 'The final attack!')] },
  { id: 'alesia', name: 'Alesia', year: '52 BC', enemy: 'Vercingetorix and the Gallic relief army', theme: 'alesia', start: 475, cols: 8, rows: 10, more: 1.2, twoFronts: true,
    twist: 'Two fronts: Vercingetorix attacks from the town above, and later a Gallic relief army attacks from behind you, from below. Your soldiers fight toward whichever side the enemy comes from. Each side has its own row of equites, at the top and at the bottom, and your test score sets how many.',
    units: ['cart', 'slinger', 'velites', 'legionary', 'triarius', 'scorpio', 'maniple', 'lilia'], newUnit: 'lilia',
    blurb: 'Caesar has trapped Vercingetorix in the hilltop town of Alesia behind a ring of walls. Now a huge Gallic army is coming to rescue him, so Caesar has built a second ring, facing out.',
    after: 'The relief army broke and Vercingetorix surrendered, laying his arms at Caesar’s feet. The conquest of Gaul was all but complete.',
    waves: [w(26, ['gaul']), w(42, ['warrior', 'gaul']), w(58, ['shield', 'gaul']), w(70, ['gaul', 'gaul', 'shield'], 'The Gallic relief army attacks from behind!', 'below'), w(78, ['gaul', 'gaul', 'warrior']),
      w(96, ['shield', 'warrior'], null, 'below'), w(108, ['shield', 'gaul', 'shield']), w(120, ['cavalry', 'gaul', 'shield'], null, 'below'), w(134, ['chief', ...rep(3, 'gaul'), 'shield', 'warrior'], 'Vercingetorix attacks from the town!'), w(152, ['gaul', 'gaul', 'shield', 'cavalry', 'warrior'], null, 'below'),
      w(168, ['shield', 'shield', 'gaul', 'gaul', 'warrior']), w(186, ['chief', ...rep(4, 'gaul'), 'shield', 'cavalry'], 'The relief army’s final assault!', 'below'), w(190, ['chief', ...rep(3, 'gaul'), 'shield', 'shield'])] },
  { id: 'pharsalus', name: 'Pharsalus', year: '48 BC', enemy: 'Pompey', theme: 'pharsalus', start: 450, cols: 8, rows: 10, more: 1.0, delay: 20,
    twist: 'Romans against Romans, with the same weapons on both sides: Pompey’s legions march in blocks of three like yours, and his scorpions set up where your men are thickest. His 7,000 horsemen charge your left wing; Caesar’s answer was a hidden fourth line of picked men who thrust their pila at the riders.',
    units: ['cart', 'slinger', 'velites', 'legionary', 'triarius', 'legion', 'scorpio', 'fourthline'], newUnit: 'fourthline',
    blurb: 'On the plain of Pharsalus, in Thessaly, Caesar’s veterans face Pompey’s far larger army. Pompey is sure his cavalry will win the day.',
    after: 'Pompey’s cavalry broke and fled, his legions followed, and Pompey escaped to Egypt, where he was murdered. Caesar was master of Rome.',
    waves: [w(26, ['pompeian']), w(42, ['pompeian', 'slingarcher']), w(58, ['legion3']), w(74, ['cavalry', 'pompeian', 'pomscorpio']), w(90, ['slingarcher', 'legion3', 'pompeian']), w(106, ['legion3', 'cavalry']),
      w(122, rep(4, 'cavalry'), 'Pompey’s 7,000 horsemen charge your left wing!', [0, 1, 2]),
      w(140, ['legate', 'legion3', 'pompeian', 'slingarcher', 'slingarcher', 'pomscorpio'], 'A great wave approaches!'), w(166, ['legion3', 'legion3', 'cavalry', 'slingarcher', 'pomscorpio']),
      w(190, ['legate', 'legion3', 'legion3', 'pompeian', 'cavalry', 'cavalry', 'slingarcher', 'pomscorpio'], 'The final wave!')] },
  { id: 'actium', name: 'Actium', year: '31 BC', enemy: 'Antony and Cleopatra', theme: 'sea', sea: true, start: 350, rows: 10, more: 1.15, lengthen: 0, flagHits: true, counters: true, scroll: 0.3, shore: 'both', closed: [0, 8], cols: 9, reefs: { first: 26, every: 24, len: 1.2 }, forts: { first: 40, every: 45, hp: 450, reload: 4.5, dmg: 90, reach: 2, reward: 75 },
    stages: [[0, 'the approach', 'приближаването'], [86, 'the wings on both sides', 'крилата от двете страни'], [136, 'Cleopatra breaks through', 'Клеопатра пробива'], [176, 'Antony’s flagship', 'флагманът на Антоний']],
    twist: 'Hold the line at sea. Octavian’s flagship waits at the bottom: every enemy ship that gets past your fleet rams it, and when it sinks, you lose (a better test score lets it take more hits). Each of your ships answers one kind of enemy, with double damage, and does only half to the rest: archer ships against light warships (pale band) and fire ships, boarding ships against great ships (with a tower), tower ships against Cleopatra’s fast ships (purple sail). Supply boats bring grain and shoot at the forts on both shores. The battle comes in four stages, and a shadow at the top of a lane warns of each ship. Cleopatra’s and Antony’s flagships are huge and very hard to sink.',
    units: ['supplyboat', 'archership', 'corvus', 'turris'], newUnit: 'corvus',
    blurb: 'Off the headland of Actium, in western Greece, Octavian’s fleet under Agrippa blocks the fleet of Antony and Cleopatra. Whoever wins rules the Roman world.',
    after: 'Antony and Cleopatra escaped to Egypt, where both killed themselves the next year. Octavian, soon called Augustus, was master of the Roman world.',
    waves: [w(18, ['galley'], 'Stage 1 of 4: Antony’s fleet rows out of the bay.', [4]), w(32, ['galley', 'galley'], null, [3, 5]), w(46, ['firehulk'], null, [4]), w(58, ['deceres'], null, [4]), w(70, ['galley', 'firehulk'], null, [2, 6]),
      w(88, ['galley', 'deceres', 'galley', 'galley'], 'Stage 2 of 4: Antony’s wings try to slip round both your sides!', [1, 7, 2, 6]), w(106, ['firehulk', 'deceres'], null, [7, 1]),
      w(138, ['cleoflag', ...rep(5, 'egyptian')], 'Stage 3 of 4: Cleopatra’s squadron dashes down the middle!', [4, 3, 5, 2, 6, 3]),
      w(178, ['flagship', 'deceres', 'firehulk'], 'Stage 4 of 4: Antony’s flagship comes out with his last ships!', [4, 3, 5])] },
  { id: 'teutoburg', name: 'The Teutoburg Forest', year: 'AD 9', enemy: 'Arminius and the Germanic tribes', theme: 'forest', start: 450, cols: 8, rows: 11, more: 1.05,
    rampart: { posts: 4, at: [55, 95, 135, 170], hp: 500, reload: 6, dmg: 70, reach: 2, reward: 50 },
    thicketRows: [1, 7],
    twist: 'The Empire’s biggest field yet: eight lanes and eleven rows, in dark forest and rain. Thickets grow all over the field: you can’t place soldiers in them, warriors burst out of them, and a shot that flies through one loses half its strength. Along the top runs the hidden earthen wall of Kalkriese: as the battle goes on, warriors man it one post after another and hurl stones at your soldiers until you silence them. Watch for the burning walls, pushed by three warriors each. New: the cohort, three legionaries placed with one card.',
    units: ['cart', 'slinger', 'velites', 'legionary', 'cohort', 'triarius', 'caltrops', 'centurion', 'scorpio'], newUnit: 'cohort',
    blurb: 'September AD 9. Varus leads three legions home through the Teutoburg Forest, guided by Arminius, a chieftain he trusts. Arminius has laid a trap.',
    after: 'In the real battle the three legions were wiped out and Varus killed himself. “Varus, give me back my legions!” Augustus is said to have cried. Rome never again tried to conquer the lands beyond the Rhine.',
    waves: [w(26, ['german']), w(42, ['german', 'warrior']), w(56, ['ambusher', 'ambusher'], 'Warriors burst out of the woods!', 'woods'), w(72, ['german', 'german', 'shield']), w(88, ['firewall', 'warrior', 'german']),
      w(104, ['ambusher', 'ambusher', 'ambusher'], 'Another ambush from the trees!', 'woods'), w(118, ['german', 'german', 'shield', 'warrior']),
      w(134, ['chief', 'firewall', ...rep(4, 'german'), 'shield', 'shield', 'warrior'], 'Arminius’s warriors charge!'), w(156, rep(4, 'ambusher'), 'They pour out of the forest!', 'woods'), w(170, ['firewall', 'german', 'german', 'shield', 'warrior', 'german']),
      w(188, ['chief', 'firewall', 'firewall', ...rep(5, 'german'), ...rep(2, 'shield'), 'warrior', 'warrior'], 'The final attack!'), w(194, rep(4, 'ambusher'), null, 'woods')] },
  { id: 'idistaviso', name: 'Germanicus in Germany', year: 'AD 16', enemy: 'Arminius and the Cherusci', theme: 'forest', start: 450, cols: 8, rows: 11, more: 1.15, rear: true,
    twist: 'Germanicus has come to avenge Varus. All through the battle Germanic stone-throwers lob stones over your front line at the soldiers furthest back. Twice the Germans send a line of burning barricades across the whole field: only a strong line holds it. New: the legion, twelve legionaries on six squares, placed with one card. Twice the Cherusci charge out of the wooded hills into your rear: your soldiers turn to shoot at them, and those who get through come round at you again from the front. In the last wave Arminius himself attacks.',
    units: ['cart', 'sagittarius', 'legionary', 'cohort', 'legio', 'triarius', 'scorpio'], newUnit: 'legio',
    blurb: 'AD 16. Germanicus, Tiberius’s heir, leads eight legions across the Rhine against Arminius, on a plain by the river Weser.',
    after: 'Germanicus won, and recovered two of the three eagles lost with Varus. But Tiberius called him home, and Rome never conquered Germany.',
    waves: [w(26, ['german']), w(42, ['cheruscan', 'german', 'stonethrower']), w(58, ['german', 'german', 'warrior']), w(74, ['cheruscan', 'cheruscan', 'stonethrower']), w(90, ['ambusher', 'ambusher'], 'Warriors from the woods!', 'woods'), w(100, rep(8, 'fireline'), 'A line of burning barricades rolls down the whole field!', 'line'), w(106, rep(8, 'stonethrower'), null, 'line'),
      w(112, ['cheruscan', 'german', 'german', 'shield', 'stonethrower']), w(126, ['german', 'german', 'cheruscan', 'warrior', 'stonethrower', 'stonethrower']), w(140, ['chief', ...rep(3, 'cheruscan'), ...rep(3, 'german'), 'stonethrower', 'stonethrower'], 'The Cherusci charge!'),
      w(132, ['cheruscan', 'cheruscan', 'cheruscan'], 'The Cherusci charge down from the wooded hills into your rear!', 'below'), w(160, ['cheruscan', 'cheruscan', 'german', 'german', 'stonethrower']), w(184, ['cheruscan', 'cheruscan', 'cheruscan', 'german'], 'The Cherusci strike your rear again!', 'below'), w(170, rep(8, 'fireline'), 'Another line of fire!', 'line'), w(176, rep(8, 'stonethrower'), null, 'line'), w(178, rep(3, 'ambusher'), null, 'woods'), w(192, ['arminius', ...rep(3, 'cheruscan'), ...rep(3, 'german'), 'stonethrower', 'stonethrower'], 'Arminius leads the final attack!')] },
  { id: 'boudica', name: 'Boudica’s Revolt', year: 'AD 60/61', enemy: 'Boudica and the Britons', theme: 'pass', start: 575, cols: 8, rows: 11, closed: [0, 7], more: 1.15, lengthen: 0,
    scroll: 0.3, shore: 'both', scrollStop: 190, haltText: 'Suetonius halts in a narrow gorge, with woods behind him. Here he will make his stand!',
    twist: 'First the march: Suetonius’s army moves along the road through hostile country, between forest and rocky gorges, and Britons burst out of the woods on both sides. Then the army halts in a narrow gorge, and Boudica’s whole host charges down the middle. Giant boulders come rolling down the road from the rocks and crush almost anyone in their path: shoot them to pieces early. Watch for the war chariots.',
    units: ['cart', 'sagittarius', 'legionary', 'cohort', 'legio', 'volley', 'scorpio'], newUnit: 'volley',
    blurb: 'Boudica, queen of the Iceni, has burned three Roman towns. The governor Suetonius marches fewer than 10,000 men through hostile country to find a place to face her huge army.',
    after: 'The Romans threw their pila, charged in wedges and crushed the Britons. Boudica died soon after. Later centuries made her a national heroine.',
    waves: [w(38, ['boulder'], 'A giant boulder comes rolling down from the rocks!'), w(80, ['boulder']), w(110, ['boulder']), w(140, ['boulder']), w(160, ['boulder']), w(176, ['boulder']), w(212, ['boulder']),
      w(29, ['briton']), w(43, ['briton', 'briton']), w(55, ['briton', 'briton'], 'Britons burst out of the woods beside the road!', 'woods'), w(70, ['chariot', 'briton']), w(86, ['briton', 'briton', 'briton']),
      w(101, ['briton', 'briton', 'briton'], null, 'woods'), w(115, ['chariot', 'briton', 'briton', 'warrior']), w(132, ['briton', 'briton', 'briton', 'briton'], 'Another ambush from the woods!', 'woods'),
      w(146, ['chariot', 'chariot', 'briton', 'briton']), w(166, ['briton', 'briton', 'briton'], null, 'woods'), w(178, ['chariot', 'briton', 'briton', 'briton']),
      w(202, ['chief', ...rep(6, 'briton'), 'chariot', 'chariot'], 'The British host charges into the gorge!'), w(221, ['chariot', 'chariot', ...rep(4, 'briton')]),
      w(238, ['chief', ...rep(14, 'briton'), 'warrior', 'warrior', ...rep(4, 'chariot')], 'Boudica’s final charge!'), w(246, ['chief', ...rep(8, 'briton'), 'chariot', 'chariot'])] },
  { id: 'jerusalem', name: 'The Siege of Jerusalem', year: 'AD 70', enemy: 'the defenders of Jerusalem', theme: 'jerusalem', start: 600, cols: 8, rows: 13, rechargeAll: 1.5, more: 1.35, lengthen: 0.6,
    cityWall: { row: 5, gates: [1, 3, 4, 6], gateCycle: 18, storm: 4, refill: 18, temple: true, pool: ['zealot', 'zealot', 'zealot', 'zealot', 'shield', 'archer'],
      statues: [[4, 'The Temple', 4]],
      garrison: [['shield', 1, 4.1], ['shield', 3, 4.1], ['shield', 4, 4.1], ['shield', 6, 4.1], ['zealot', 2, 3.2], ['zealot', 5, 3.2], ['zealot', 7, 2.8], ['zealot', 0, 2.8], ['shield', 1, 2.0], ['shield', 4, 2.0], ['shield', 6, 2.0], ['zealot', 3, 1.4], ['zealot', 5, 1.4], ['shield', 3, 0.6], ['shield', 5, 0.6]],
      engines: [[0, 1.9], [3, 2.0], [7, 1.9]], engineType: 'jengine' },
    twist: 'Take the city! The whole army is here: every card, supply carts too, is ready again almost at once. Jerusalem’s wall splits the field in two. Its four gates open and shut on their own timers, and the Zealots pour out of every open one; catapults the defenders captured from the Romans lob stones at your soldiers, harder and faster as the siege goes on. Your vanguard goes in through an open gate and fights its way up to the Temple at the top. The Temple is much harder to take than a statue: four vanguards must reach it and set it alight. Then Jerusalem falls.',
    units: ['cart', 'sagittarius', 'legionary', 'cohort', 'legio', 'triarius', 'onager', 'vanguard'], newUnit: 'onager',
    blurb: 'AD 70. Titus besieges Jerusalem with four legions. Inside, the rebel factions have stopped fighting each other to fight Rome.',
    after: 'The Romans broke the walls one by one. The Temple burned and the city was destroyed. Titus’s triumph showed the Temple’s lampstand, carved on his arch in Rome.',
    waves: [w(26, ['zealot']), w(40, ['zealot', 'zealot']), w(56, ['zealot', 'archer']), w(70, ['zealot', 'zealot', 'shield']), w(86, ['shield', 'zealot', 'zealot', 'archer']), w(102, ['archer', 'archer', 'zealot', 'zealot']),
      w(116, ['zealot', 'zealot', 'zealot', 'shield']), w(132, ['chief', ...rep(4, 'zealot'), 'shield', 'shield', 'archer', 'archer'], 'The defenders sally out in force!'), w(162, ['zealot', 'zealot', 'zealot', 'archer']),
      w(178, ['shield', 'shield', 'archer', 'zealot', 'zealot']), w(196, ['chief', ...rep(6, 'zealot'), ...rep(2, 'shield'), 'archer', 'archer'], 'The last defence of the Temple!')] },
  { id: 'dacia', name: 'The Dacian Wars', year: 'AD 101–106', enemy: 'Decebalus and the Dacians', theme: 'dacia', start: 450, cols: 8, rows: 11, ditch: 2, river: true, more: 1.2, lengthen: 0, thicketRows: [3, 7], straightRocks: true, recharge: { cart: 5.5 },
    twist: 'The mountains and forests of Dacia. The Dacians must cross the Danube (it slows them; you can’t build in it). Thickets grow on the slopes: you can’t place soldiers in them, Dacians burst out of them, and your shots lose half their strength going through. Boulders and burning tree trunks roll down at you, and Decebalus brings war machines that shoot five bolts at once: destroy them fast. The falx, a two-handed curved blade, does double damage to soldiers without extra armour.',
    units: ['cart', 'sagittarius', 'legionary', 'lorica', 'cohort', 'scorpio', 'onager', 'carroballista'], newUnit: ['lorica', 'carroballista'],
    blurb: 'Trajan crosses the Danube to break Dacia, a rich kingdom in modern Romania, and its king Decebalus.',
    after: 'Decebalus killed himself rather than be captured, and Dacia became a province. Trajan’s Column in Rome still tells the story, in carvings spiralling round it.',
    waves: [w(26, ['dacian']), w(40, ['dacian', 'warrior']), w(52, ['boulder'], 'A boulder comes rolling down the mountainside!'), w(60, ['dacian', 'dacian']), w(72, ['firelog']), w(80, ['draco', 'dacian', 'dacian']),
      w(92, ['warmachine'], 'Decebalus brings up a war machine!'), w(98, ['dacian', 'dacian'], 'Dacians burst out of the woods!', 'woods'), w(110, ['cataphract', 'dacian', 'dacian']), w(118, ['boulder']), w(128, ['dacian', 'dacian', 'dacian', 'shield']),
      w(138, ['firelog']), w(146, ['draco', 'dacian', 'cataphract', 'dacian']), w(156, ['warmachine']), w(162, ['dacian', 'dacian', 'dacian'], null, 'woods'),
      w(172, ['chief', 'draco', ...rep(5, 'dacian'), 'cataphract'], 'The dragon standards howl: a great attack!'), w(186, ['boulder']), w(196, ['firelog']), w(204, ['dacian', 'dacian', 'draco', 'dacian']),
      w(214, ['warmachine']), w(222, ['cataphract', 'dacian', 'dacian', 'dacian'], null, 'woods'), w(232, ['firelog']), w(240, ['chief', 'draco', 'draco', ...rep(6, 'dacian'), 'cataphract'], 'Decebalus’s final attack!'), w(246, ['boulder'])] },
  { id: 'lugdunum', name: 'Lugdunum', year: 'AD 197', enemy: 'Clodius Albinus', theme: 'lugdunum', start: 450, cols: 8, rows: 10, more: 1.15,
    twist: 'Romans against Romans: Albinus’s legions from Britain and Gaul have the same arms as yours, with yellow shields. They throw their pila as they come and march in blocks of three, and their archers shoot from out of reach. Cassius Dio says it was the greatest battle Romans ever fought against each other: hold your line to the end.',
    units: ['cart', 'sagittarius', 'legionary', 'cohort', 'legio', 'triarius'],
    blurb: 'February 197. Near Lugdunum, modern Lyon, the emperor Septimius Severus meets Clodius Albinus, the governor of Britain, in the battle that will decide who rules the Roman world.',
    after: 'After a long and bloody struggle Severus’s cavalry decided the day. Albinus killed himself, Lugdunum was sacked, and Severus was sole master of the empire.',
    waves: [w(26, ['albinian']), w(42, ['albinian', 'albarcher']), w(58, ['alb3']), w(74, ['cavalry', 'albinian', 'albarcher']), w(90, ['albarcher', 'alb3', 'albinian']), w(106, ['alb3', 'cavalry']),
      w(122, ['alblegate', 'alb3', 'albinian', 'albarcher', 'albarcher'], 'Albinus’s legions advance in force!'), w(146, ['alb3', 'cavalry', 'cavalry', 'albarcher']), w(166, ['alb3', 'alb3', 'albinian', 'albarcher', 'albarcher']),
      w(190, ['alblegate', 'alb3', 'alb3', 'albinian', 'cavalry', 'cavalry', 'albarcher', 'albarcher'], 'Albinus’s last attack!')] },
  { id: 'zenobia', name: 'Zenobia of Palmyra', year: 'AD 272', enemy: 'Zenobia’s army', theme: 'desert', start: 500, cols: 8, rows: 11, heat: 26, sand: 6, more: 1.1,
    twist: 'Zenobia’s armoured horsemen are fearsome, but heavy: after a while in the Syrian heat they tire, and in patches of soft sand their horses bog down (and you can’t place soldiers there). Watch for the walls of iron horsemen riding knee to knee: arrows and swords barely dent them, so meet them with club-men. In the last charge Zenobia herself rides in on her camel; at half strength she flees, so catch her, or lose a star.',
    units: ['cart', 'sagittarius', 'legionary', 'clubman', 'clubband', 'triarius', 'scorpio'], newUnit: 'clubman',
    blurb: 'Zenobia, queen of Palmyra, rules half the Roman East. Near Emesa, in Syria, the emperor Aurelian meets her army.',
    after: 'Aurelian won at Immae and Emesa. Zenobia fled on a camel, was captured and was probably paraded in his triumph. By 274 the empire was whole again.',
    waves: [w(26, ['horsearcher']), w(42, ['clibanarius']), w(58, ['horsearcher', 'archer']), w(74, ['clibanarius', 'horsearcher']), w(90, ['archer', 'archer', 'shield']), w(106, ['iron3'], 'A wall of iron horsemen!'),
      w(122, ['horsearcher', 'horsearcher', 'archer', 'shield']), w(138, ['chief', 'iron3', 'clibanarius', 'horsearcher', 'horsearcher', 'archer'], 'Zenobia’s armoured horse charges!'), w(166, ['clibanarius', 'horsearcher', 'archer', 'iron3']),
      w(182, ['shield', 'shield', 'clibanarius', 'horsearcher']), w(198, ['zenobia', 'iron3', 'iron3', ...rep(2, 'clibanarius'), ...rep(3, 'horsearcher'), 'archer'], 'Zenobia herself leads the final charge!')] },
  { id: 'milvian-bridge', name: 'The Milvian Bridge', year: 'AD 312', enemy: 'Maxentius', theme: 'milvian', start: 425, cols: 8, rows: 11, more: 1.45, foeHp: 1.35, closed: [0, 1, 6, 7], riverSides: true, chiRho: true, noSky: true, narrowLegion: true, cobbles: true,
    volleys: { from: 77, every: 32, warn: 2.5, rows: 4, dmg: 220 },
    reinforce: { lead: 9, share: 0.128, taper: [1, 0.7, 0.45], cap: 10, stages: [[0, { sagittarius: 1 }], [0.3, { sagittarius: 2, legionary: 1, conhorse: 1 }], [0.62, { sagittarius: 1, conhorse: 1, legionary: 1, cohort: 1, legio: 1, labarum: 0.5 }]] },
    twist: 'No grain here: Constantine’s army arrives in reinforcements before every wave, more when the attack is stronger, archers first, then foot and horsemen, and at the height of the battle cohorts and Legions; use each kind well. Maxentius has drawn up his army with the Tiber behind it, on narrow ground with the river on both sides. Romans fight Romans with the same arms: Maxentius’s men have green shields, yours bear the Chi-Rho. Anyone shoved off the edge drowns: Constantine’s horsemen push enemies into the river, and the Praetorians push your soldiers. Maxentius’s men come over his bridge of boats. In the second half his archers loose massed volleys: when rows are marked in red, move your soldiers out before the arrows fall. Your reserve holds at most ten men.',
    units: ['sagittarius', 'legionary', 'conhorse', 'cohort', 'legio', 'labarum'], newUnit: ['labarum', 'conhorse'],
    blurb: 'October 312. Constantine marches on Rome against Maxentius. Before the battle, it was said, he saw a sign in the sky.',
    after: 'Maxentius drowned in the Tiber. Constantine entered Rome and soon gave the Christians freedom of worship. He was the first Christian emperor.',
    waves: [w(8, ['maxentian', 'maxarcher']), w(24, ['praetorian', 'maxentian', 'maxarcher']), w(40, ['maxentian', 'maxentian', 'maxarcher']), w(56, ['cavalry', 'praetorian', 'maxarcher']), w(72, ['maxentian', 'maxentian', 'praetorian', 'maxarcher', 'maxarcher']), w(88, ['cataphract', 'maxentian', 'maxarcher', 'maxarcher']),
      w(104, ['praetorian', 'praetorian', 'maxentian', 'maxentian', 'maxarcher', 'maxarcher']), w(120, ['chief', ...rep(3, 'praetorian'), ...rep(3, 'maxentian'), 'cavalry', ...rep(3, 'maxarcher')], 'The Praetorians attack!'), w(142, ['maxentian', 'maxentian', 'cataphract', ...rep(3, 'maxarcher')]),
      w(158, ['praetorian', 'praetorian', ...rep(3, 'maxentian'), ...rep(4, 'maxarcher')]), w(170, ['march'], 'Maxentius’s marching legion comes down the road!'), w(178, ['chief', ...rep(5, 'praetorian'), ...rep(5, 'maxentian'), 'cavalry', ...rep(7, 'maxarcher')], 'Maxentius’s last stand!'), w(188, ['march', ...rep(3, 'maxentian'), ...rep(5, 'maxarcher')])] },
  { id: 'adrianople', name: 'Adrianople', year: 'AD 378', enemy: 'the Goths', theme: 'adrianople', start: 475, cols: 8, rows: 11, houseWagons: true, wagonBand: ['goth', 'goth'],
    houses: [[1, 1], [3, 1], [4, 1], [6, 1], [2, 2], [5, 2]],
    twist: 'The Goths fight from a ring of wagons on a hill, and burst out of it. Now and then one of their wagons catches fire and rolls down its lane, crushing every soldier in its path (missiles can’t stop it): move your men and your supply carts out of the way. Then their cavalry comes back from foraging and charges.',
    units: ['cart', 'sagittarius', 'legionary', 'cohort', 'plumbata', 'triarius', 'scorpio'], newUnit: 'plumbata',
    blurb: '9 August 378. The eastern emperor Valens marches his tired, thirsty army against the Goths camped in a ring of wagons near Adrianople.',
    after: 'The Gothic cavalry surrounded Valens’s army; two thirds of it died, and so did Valens. Many historians see it as the beginning of the end for the West.',
    waves: [w(26, ['goth']), w(42, ['goth', 'goth'], null, 'houses'), w(58, ['goth', 'warrior', 'goth', 'gothwagon']), w(74, ['goth', 'goth', 'shield'], null, 'houses'), w(90, ['goth', 'goth', 'warrior', 'gothwagon']),
      w(106, ['gothrider', 'gothrider'], 'The Gothic cavalry is back from foraging! It charges!'), w(122, ['goth', 'goth', 'goth', 'shield'], null, 'houses'), w(138, ['chief', ...rep(4, 'goth'), 'shield', 'warrior', 'gothwagon'], 'The Goths charge from their wagons!'),
      w(156, rep(3, 'gothrider'), null), w(166, ['gothwagon']), w(172, ['goth', 'goth', 'goth', 'warrior'], null, 'houses'), w(190, ['chief', ...rep(5, 'goth'), 'shield', 'shield', 'gothwagon', 'gothwagon'], 'The final attack!'), w(194, rep(3, 'gothrider'), 'The Gothic cavalry charges again!')] },
  { id: 'catalaunian', name: 'The Catalaunian Plains', year: 'AD 451', enemy: 'Attila and the Huns', theme: 'catalaunian', start: 475, cols: 8, rows: 11, uphill: 4, counters: true, shotMul: 1.1, rechargeMul: 0.5,
    volleys: { from: 70, every: 30, warn: 2.5, rows: 3, dmg: 160, first: 'Hunnic arrows darken the sky! They will fall on the marked rows: move your soldiers out!', again: 'Another storm of Hunnic arrows! Get out of the marked rows!' },
    events: [{ t: 130, fury: 30, text: 'King Theodoric has fallen! The Visigoths fight on in fury!' }],
    twist: 'Five soldiers, each with one job: two Roman, two Visigoth, and the Alans. Archers do double damage to the Hunnic horsemen; the testudo holds a lane under their arrows (they do a tenth of their damage to it); Visigothic warbands do double damage to the Ostrogoth foot soldiers; Visigothic horsemen ride out at Huns who keep their distance and do double damage to riders; Alan horse archers shoot into three lanes at once, double against riders. Each does only half to the rest: the mark on a card shows what it is strong against. The armies fight over a ridge, where the enemy slows on the last four rows; Hunnic arrow storms fall on marked rows. Halfway through, King Theodoric falls and his Visigoths fight on in fury. In the last wave Attila himself attacks.',
    units: ['cart', 'sagittarius', 'testudo', 'alan', 'gothband', 'gothhorse'], newUnit: ['gothband', 'gothhorse', 'alan'],
    blurb: '451. Attila and his Huns have crossed the Rhine. Aetius, the last great Roman general, has gathered Romans, Visigoths, Franks and Alans to stop him.',
    after: 'Attila withdrew to his ring of wagons, and Aetius let him go home. An English historian called it the last victory won in the name of the Western Roman Empire.',
    waves: [w(26, ['hun', 'hun']), w(42, ['ostrogoth', 'hun', 'hun']), w(58, ['hun', 'hun', 'hun', 'ostrogoth']), w(74, ['ostrogoth', 'ostrogoth', 'warrior', 'hun', 'hun']), w(90, rep(5, 'hun')), w(106, ['ostrogoth', 'ostrogoth', 'hun', 'hun', 'hun', 'shield']),
      w(122, ['hun', 'ostrogoth', 'ostrogoth', 'hun', 'hun', 'hun']), w(138, ['chief', ...rep(3, 'ostrogoth'), ...rep(5, 'hun'), 'shield'], 'Attila’s army attacks the ridge!'), w(166, ['hun', 'hun', 'hun', 'hun', 'ostrogoth', 'ostrogoth']),
      w(182, ['ostrogoth', ...rep(4, 'hun'), 'warrior']), w(198, ['attila', ...rep(3, 'ostrogoth'), ...rep(7, 'hun')], 'Attila himself rides into battle!')] },
  { id: 'gods', name: 'The Pantheon Siege', pantheon: true, year: 'a game of myth', enemy: 'the gods of Olympus', theme: 'gods', start: 200, more: 1.1, bonus: true, vetsAs: 'ceres', gap: 4.5, twinHints: 86,
    units: ['ceres', 'jupiter', 'juno', 'neptune', 'minerva', 'mars', 'venus', 'diana', 'mercury'],
    twist: 'Not a real battle but a contest of knowledge. The Greek gods come down from Olympus one at a time, and each can be stopped only by its Roman twin: Jupiter for Zeus, Minerva for Athena. The light of any other god passes straight through. Greek gods have blue name tags, yours red. In the first waves each card also shows its Greek twin; after that you play from memory. If a god reaches the bottom, Juno’s sacred geese drive it back, but only once in each lane.',
    blurb: 'The Romans matched their gods with the gods of the Greeks and took over their myths. Now the Greek gods come down from Olympus. Do you know who is who?',
    after: 'Each pair shared its symbols: the thunderbolt of Jupiter and Zeus, the trident of Neptune and Poseidon, the bow and moon of Diana and Artemis. Apollo is the one great god with the same name in Greek and Latin.',
    waves: [w(24, ['zeus']), w(40, ['poseidon']), w(54, ['zeus', 'athena']), w(70, ['ares']), w(86, ['hera', 'poseidon']), w(100, ['aphrodite', 'athena']), w(116, ['artemis', 'ares', 'zeus']),
      w(132, ['hermes', 'hera', 'poseidon', 'athena', 'artemis'], 'Olympus attacks in force!'), w(162, ['aphrodite', 'hermes', 'ares']), w(178, ['zeus', 'hera', 'artemis', 'poseidon']),
      w(196, ['zeus', 'hera', 'poseidon', 'athena', 'ares', 'aphrodite', 'artemis', 'hermes', 'zeus', 'ares'], 'The final wave: all of Olympus!')] },
  { id: 'land', name: 'The Land Commission', land: true, bonus: true, year: '133 BC', enemy: 'the rich landowners', theme: 'gods', units: [], waves: [],
    blurb: 'Tiberius Gracchus’s land law: reclaim public land from the rich, equip it and settle landless families, season by season, before the Senate’s anger boils over.', after: '' },
]
// From Zama on (the user, Nov 15) every battle runs about a quarter longer: before its first great wave come more waves of
// ordinary troops (copies of the ones just before it), and the great waves, the events and the storms after it move later
function lengthen(L, share = 0.25) {
  share ??= 0.25
  const last = Math.max(...L.waves.map(x => x.t)), P = (L.waves.find(x => x.big) ?? L.waves.at(-1)).t, d = Math.round(last * share)
  const extra = L.waves.filter(x => x.t >= P - d && x.t < P).map(x => ({ ...x, t: x.t + d, big: null }))
  for (const x of L.waves) if (x.t >= P) x.t += d
  for (const e of L.events ?? []) if (e.t >= P) e.t += d
  for (const st of L.storms ?? []) if (st.at >= P) st.at += d
  L.waves = [...L.waves, ...extra].sort((a, b) => a.t - b.t)
}
for (const L of LEVELS.slice(LEVELS.findIndex(L => L.id === 'zama'))) if (!L.pantheon && !L.land) lengthen(L, L.lengthen)   // a siege can run longer still
let LEVEL = LEVELS[0]
// What the chapter's test score buys for its battle (the user's table, Nov 11). Below 50% there is no battle (the app
// sends the player back to the chronicle). 50%: no equites and almost no grain, a battle that can't really be won;
// 60%: 2 equites and 55% of the grain, super hard; 70%: 3 equites and 80%; 80%: 4 equites and the battle's normal
// grain, a fair fight; 90%: 5 and 100%: 6 equites, with more grain. Veterans (free soldiers placed before the battle)
// from 80%: 1, 2, 3; a medicus from 80%, an augur from 90%. The equites stand under the middle lanes and can be moved.
const MEDICUS = { heals: 1, wait: 10 }, AUGUR = { seconds: 15, reload: 0.6, damage: 1.5 }
const SCORE = { minGrain: 25, at80: 0, grain: [[50, 0.15], [60, 0.55], [70, 0.8], [80, 1], [90, 1.25], [100, 1.5]], sky: [12, 14] }
const VET_ORDER = ['slinger', 'triarius', 'slinger', 'hastatus', 'slinger', 'triarius', 'slinger']
const grainShare = score => { const g = SCORE.grain; if (score <= g[0][0]) return g[0][1]; for (let i = 1; i < g.length; i++) if (score <= g[i][0]) { const [a, fa] = g[i - 1], [b, fb] = g[i]; return fa + (fb - fa) * (score - a) / (b - a) } return g[g.length - 1][1] }
// the user's table is for the Kingdom's five lanes; a wider field gets one more eques per extra lane, so the score always
// leaves the same number of lanes unguarded (3 at 60%, 2 at 70%, 1 at 80%, none from 90%)
// below 80% a poorly prepared army also faces a bolder enemy: more men in every wave (the user, Nov 12)
const pressureFor = score => score >= 80 ? 1 : score >= 70 ? 1.08 : score >= 60 ? 1.15 : 1.2
const equitesFor = (score, L = LEVEL) => score >= 60 ? Math.min(L.cols ?? 5, Math.floor(score / 10) - 4 + (L.cols ?? 5) - 5) : 0
function armyFor(score, L = LEVEL) {
  if (L.land) return { grain: 0, vets: {}, equites: 0, medicus: false, augur: false, land: { money: landMoney(score), anger: landStart(score) } }   // the Land Commission: the treasury, and the Senate's starting mood
  if (L.backRiver) { const a = armyFor(score, { ...L, backRiver: false, cols: 5 }); return { ...a, equites: 0, lives: a.equites } }   // the Allia: lives instead of equites
  if (L.admiral) { const a = armyFor(score, { ...L, admiral: false }); return { ...a, equites: 0, admiral: 700 + a.equites * 150 } }
  if (L.flagHits) { const a = armyFor(score, { ...L, flagHits: false }); return { ...a, equites: 0, flagHits: Math.max(1, a.equites - 3) } }   // Actium: no reserve squadron; Octavian's flagship at the bottom takes this many rams   // Actium: no reserve squadron; a better score makes Octavian's flagship stronger
  if (L.pantheon) return { grain: 0, vets: {}, medicus: false, augur: false, gate: panGate(score) }   // Pantheon Siege: the strength of Rome's gate
  const grain = Math.max(SCORE.minGrain, Math.round((L.start + SCORE.at80) * grainShare(score) / 25) * 25)
  const vets = {}
  VET_ORDER.slice(0, score >= 80 ? Math.floor((score - 70) / 10) : 0).forEach(t => { t = L.vetsAs ?? t; vets[t] = (vets[t] ?? 0) + 1 })
  return { grain, vets, equites: equitesFor(score, L), medicus: score >= 80, augur: score >= 90 }
}
let quizScore = 80   // for testing; in the app it comes from the chapter's quizzes

// ---------- sound (made in code, no files) ----------
const sfx = {
  ac: null, on: true, last: {},
  init() { if (this.ac) return; try { this.ac = new (window.AudioContext || window.webkitAudioContext)() } catch { this.ac = null } },
  ok(name, gap = 0.05) { if (!this.on || !this.ac) return false; const now = this.ac.currentTime; if (now - (this.last[name] ?? -1) < gap) return false; this.last[name] = now; return true },
  tone(f, dur, { type = 'sine', vol = 0.12, to = null, at = 0 } = {}) {
    const a = this.ac, t = a.currentTime + at, o = a.createOscillator(), g = a.createGain()
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur)
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur)
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02)
  },
  noise(dur, { vol = 0.15, freq = 1200, at = 0 } = {}) {
    const a = this.ac, t = a.currentTime + at, n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0)
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n)
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain()
    s.buffer = buf; f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol
    s.connect(f).connect(g).connect(a.destination); s.start(t)
  },
  sling() { if (this.ok('sling', 0.08)) this.noise(0.09, { vol: 0.06, freq: 3000 }) },
  throw() { if (this.ok('throw', 0.08)) this.noise(0.18, { vol: 0.08, freq: 1400 }) },
  hit() { if (this.ok('hit', 0.06)) { this.noise(0.07, { vol: 0.12, freq: 700 }); this.tone(140, 0.08, { type: 'triangle', vol: 0.06 }) } },
  clang() { if (this.ok('clang', 0.06)) { this.tone(900, 0.12, { type: 'square', vol: 0.025 }); this.tone(1310, 0.1, { type: 'triangle', vol: 0.03 }) } },
  chop() { if (this.ok('chop', 0.35)) this.noise(0.06, { vol: 0.07, freq: 900 }) },
  place() { if (this.ok('place')) { this.tone(190, 0.1, { type: 'triangle', vol: 0.12 }); this.noise(0.05, { vol: 0.06, freq: 600 }) } },
  collect() { if (this.ok('collect')) { this.tone(660, 0.09, { vol: 0.08 }); this.tone(990, 0.12, { vol: 0.07, at: 0.07 }) } },
  die() { if (this.ok('die', 0.08)) this.tone(220, 0.25, { type: 'triangle', vol: 0.07, to: 90 }) },
  crack() { if (this.ok('crack')) { this.noise(0.2, { vol: 0.14, freq: 2500 }); this.tone(500, 0.2, { type: 'square', vol: 0.03, to: 200 }) } },
  boom() { if (this.ok('boom')) { this.noise(0.45, { vol: 0.25, freq: 400 }); this.tone(90, 0.4, { type: 'sine', vol: 0.15, to: 40 }) } },
  horn() { if (this.ok('horn', 1)) { this.tone(196, 1.1, { type: 'sawtooth', vol: 0.05 }); this.tone(294, 0.9, { type: 'sawtooth', vol: 0.035, at: 0.25 }) } },
  charge() { if (this.ok('charge', 0.5)) { [262, 330, 392, 523].forEach((f, i) => this.tone(f, 0.22, { type: 'square', vol: 0.04, at: i * 0.09 })); this.noise(0.8, { vol: 0.1, freq: 300 }) } },
  win() { if (this.ok('win', 1)) [392, 494, 587, 784].forEach((f, i) => this.tone(f, 0.35, { type: 'triangle', vol: 0.09, at: i * 0.14 })) },
  lose() { if (this.ok('lose', 1)) [392, 349, 311, 262].forEach((f, i) => this.tone(f, 0.4, { type: 'sawtooth', vol: 0.04, at: i * 0.2 })) },
  squeal() { if (this.ok('squeal', 0.3)) { this.tone(900, 0.15, { type: 'square', vol: 0.04, to: 1500 }); this.tone(1100, 0.2, { type: 'square', vol: 0.035, to: 1700, at: 0.17 }) } },
  honk() { if (this.ok('honk', 0.5)) { this.tone(520, 0.12, { type: 'square', vol: 0.05, to: 430 }); this.tone(500, 0.14, { type: 'square', vol: 0.05, to: 400, at: 0.16 }) } },
  trumpet() { if (this.ok('trumpet', 1)) { this.tone(320, 0.7, { type: 'sawtooth', vol: 0.06, to: 560 }); this.tone(330, 0.6, { type: 'sawtooth', vol: 0.04, to: 600, at: 0.1 }) } },
  bow() { if (this.ok('bow', 0.1)) this.noise(0.06, { vol: 0.05, freq: 4000 }) },
  thunk() { if (this.ok('thunk', 0.08)) this.noise(0.06, { vol: 0.08, freq: 500 }) },
  deny() { if (this.ok('deny', 0.15)) this.tone(150, 0.12, { type: 'square', vol: 0.04 }) },
}

// ---------- drawing the little soldiers (feet at 0,0; 72 units = one square) ----------
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r) }
function shadow(c, rx, ry) { c.fillStyle = 'rgba(25, 35, 10, .28)'; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.fill() }
function line(c, x1, y1, x2, y2, color, width) { c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke() }
// the Legion's men: a big red shield with Jupiter's gold thunderbolt, a bronze breastplate, a tall red crest; the middle man carries the vexillum
function drawLegionMan(c, u, T) {
  if (u.cohort === 'standard') {
    line(c, -27, 0, -27, -90, '#5a3a22', 2.4); line(c, -36, -84, -18, -84, '#5a3a22', 2)
    c.fillStyle = '#b8322a'; c.fillRect(-35, -84, 16, 15); c.fillStyle = '#e0a63a'; for (let x = -35; x < -19; x += 3) c.fillRect(x, -69, 1.6, 4)   // the red banner with a gold fringe
    c.fillStyle = '#e0a63a'; c.beginPath(); c.arc(-27, -92, 3, 0, TAU); c.fill()
  }
  shadow(c, 15, 4.5); romanLegs(c)
  c.fillStyle = '#7a1f1a'; c.strokeStyle = '#e0a63a'; c.lineWidth = 2.2; rr(c, -26, -47, 15, 41, 4); c.fill(); c.stroke()   // the tall scutum
  c.strokeStyle = '#f0c24a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-17, -38); c.lineTo(-21, -27); c.lineTo(-16, -27); c.lineTo(-20, -15); c.stroke()   // the thunderbolt
  c.fillStyle = '#b98a3e'; rr(c, -10.5, -35, 21, 23, 6); c.fill()   // bronze breastplate
  c.strokeStyle = '#8a6528'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-6, -29); c.quadraticCurveTo(0, -25, 6, -29); c.moveTo(0, -33); c.lineTo(0, -16); c.stroke()
  c.fillStyle = '#5a3a22'; c.fillRect(-10.5, -19, 21, 2.5)
  swordArm(c, T, !u.fighting)
  romanHelmet(c, -42)
  c.fillStyle = '#b8322a'; c.beginPath(); c.ellipse(0, -53, 10, 6, 0, Math.PI, 0); c.fill(); c.fillRect(-1.5, -53, 3, 4)   // a tall red crest
}
function feathers(c, y, col) { [[-4, -7], [0, 0], [4, 7]].forEach(([dx, lean]) => { line(c, dx * 0.6, y, dx + lean * 0.35, y - 16, '#1b1715', 3.6); line(c, dx * 0.6, y, dx + lean * 0.35, y - 16, col, 2.4) }) }
let FACING_US = false   // set while drawing a soldier turned to face down the field (below the middle gate): his helmet shows his face
// a row of Italian trees across a strip of the field (y0 to y1): umbrella pines and round oaks, alternating
function treeRow(c, y0, y1, rnd) {
  const h = y1 - y0
  for (let i = 0, x = cell * 0.3; x < W + cell * 0.3; i++, x += cell * (0.55 + rnd() * 0.2)) {
    const base = y0 + h * (0.82 + rnd() * 0.12), pine = i % 2 === 0, th = h * (pine ? 0.62 : 0.42)
    c.fillStyle = '#5a3e26'; c.fillRect(x - 2, base - th, 4, th)   // the trunk
    if (pine) {   // a flat, wide umbrella crown
      c.fillStyle = '#3d5a2a'; c.beginPath(); c.ellipse(x, base - th, cell * 0.3, h * 0.17, 0, 0, TAU); c.fill()
      c.fillStyle = '#4c6c34'; c.beginPath(); c.ellipse(x - cell * 0.05, base - th - h * 0.06, cell * 0.2, h * 0.1, 0, 0, TAU); c.fill()
    } else {   // a round oak
      c.fillStyle = '#466a30'; for (const [dx, dy, r] of [[-0.1, 0.02, 0.15], [0.1, 0.02, 0.15], [0, -0.1, 0.17]]) { c.beginPath(); c.arc(x + dx * cell, base - th + dy * cell - h * 0.1, r * cell, 0, TAU); c.fill() }
      c.fillStyle = 'rgba(255, 255, 255, .12)'; c.beginPath(); c.arc(x - 0.05 * cell, base - th - h * 0.2, 0.07 * cell, 0, TAU); c.fill()
    }
  }
}
function romanHelmet(c, y) {
  if (FACING_US) {   // seen from the front: the face, cheek guards, and the helmet's dome above
    c.fillStyle = SKIN; c.beginPath(); c.arc(0, y + 1.5, 7, 0, TAU); c.fill()
    c.fillStyle = INK; c.fillRect(-3, y + 0.5, 1.8, 1.8); c.fillRect(1.4, y + 0.5, 1.8, 1.8)
    c.fillStyle = '#c9a24a'; c.beginPath(); c.arc(0, y - 1, 8.5, Math.PI, 0); c.fill(); c.fillRect(-8.5, y - 1, 3, 9); c.fillRect(5.5, y - 1, 3, 9)
    c.fillStyle = '#8a6a2a'; c.beginPath(); c.arc(0, y - 9, 2, 0, TAU); c.fill()
    return
  }
  c.fillStyle = SKIN_SHADE; c.fillRect(-3, y + 4, 6, 5)
  c.fillStyle = '#c9a24a'; c.beginPath(); c.arc(0, y, 8.5, 0, TAU); c.fill()
  c.strokeStyle = '#8a6a2a'; c.lineWidth = 1.4; c.beginPath(); c.arc(0, y, 8.5, 0.15, Math.PI - 0.15); c.stroke()
  c.fillStyle = '#8a6a2a'; c.beginPath(); c.arc(0, y - 8, 2, 0, TAU); c.fill()
}
// the gladius: swings while fighting, held ready otherwise
function swordArm(c, T, idle = false) {
  const a = idle ? -0.4 : -0.9 + Math.max(0, Math.sin(T * 9)) * 1.8
  const hx = 10 + Math.sin(a) * 5, hy = -32 - Math.cos(a) * 7
  line(c, 9, -30, hx, hy, SKIN, 4.2)
  line(c, hx, hy, hx + Math.sin(a) * 13, hy - Math.cos(a) * 13, '#cfd4d8', 2.6)
  line(c, hx - Math.cos(a) * 3.5, hy - Math.sin(a) * 3.5, hx + Math.cos(a) * 3.5, hy + Math.sin(a) * 3.5, '#8a6a2a', 1.8)
}
function romanLegs(c, kneel = false) {
  if (kneel) { c.fillStyle = SKIN; rr(c, -8, -11, 7, 9, 2); c.fill(); c.fillStyle = '#5a3a22'; c.fillRect(-9.5, -4, 10, 3.5); c.fillStyle = SKIN; c.fillRect(2, -13, 5, 11); c.fillStyle = '#5a3a22'; c.fillRect(1.5, -3, 6, 3); return }
  c.fillStyle = SKIN; c.fillRect(-6, -14, 4.5, 12); c.fillRect(1.5, -14, 4.5, 12)
  c.fillStyle = '#5a3a22'; c.fillRect(-6.5, -3, 5.5, 3); c.fillRect(1, -3, 5.5, 3)
}
const DEITY_LOOK = {"ceres": {"robe": "#e9d9a6", "hair": "#b07a3a", "crown": "wreath", "item": "wheat", "female": true}, "jupiter": {"robe": "#f1ead8", "hair": "#e8e4da", "beard": true, "crown": "wreath", "item": "bolt"}, "zeus": {"robe": "#f1ead8", "hair": "#e8e4da", "beard": true, "crown": "wreath", "item": "bolt"}, "juno": {"robe": "#efe3f0", "hair": "#4a2f1e", "crown": "diadem", "item": "sceptre", "female": true}, "hera": {"robe": "#efe3f0", "hair": "#4a2f1e", "crown": "diadem", "item": "sceptre", "female": true}, "neptune": {"robe": "#cfe3e6", "hair": "#7b8a8f", "beard": true, "crown": "diadem", "item": "trident"}, "poseidon": {"robe": "#cfe3e6", "hair": "#7b8a8f", "beard": true, "crown": "diadem", "item": "trident"}, "minerva": {"robe": "#e4e4d8", "hair": "#4a2f1e", "crown": "helmet", "crest": "#2f5f9a", "item": "spear", "shield": "#c9a24a", "female": true}, "athena": {"robe": "#e4e4d8", "hair": "#4a2f1e", "crown": "helmet", "crest": "#2f5f9a", "item": "spear", "shield": "#c9a24a", "female": true}, "mars": {"robe": "#e9d2c6", "hair": "#3a2414", "beard": true, "crown": "helmet", "crest": "#c0392b", "item": "sword", "shield": "#8e2b22"}, "ares": {"robe": "#e9d2c6", "hair": "#3a2414", "beard": true, "crown": "helmet", "crest": "#c0392b", "item": "sword", "shield": "#8e2b22"}, "venus": {"robe": "#f7dbe0", "hair": "#d9a441", "crown": "flower", "item": "dove", "female": true}, "aphrodite": {"robe": "#f7dbe0", "hair": "#d9a441", "crown": "flower", "item": "dove", "female": true}, "diana": {"robe": "#e3ead7", "hair": "#6b4a2b", "crown": "moon", "item": "bow", "female": true}, "artemis": {"robe": "#e3ead7", "hair": "#6b4a2b", "crown": "moon", "item": "bow", "female": true}, "mercury": {"robe": "#f0e6cf", "hair": "#8a5a2b", "crown": "wings", "item": "caduceus"}, "hermes": {"robe": "#f0e6cf", "hair": "#8a5a2b", "crown": "wings", "item": "caduceus"}}
// Pantheon Siege brings the rest of the chapter's table
Object.assign(DEITY_LOOK, {
  apollo: { robe: '#f4ecd0', hair: '#e0b040', crown: 'wreath', item: 'lyre' },
  vulcan: { robe: '#b08a6a', hair: '#3a2414', beard: true, item: 'hammer' },
  vesta: { robe: '#f3efe4', hair: '#6b4a2b', crown: 'veil', item: 'flame', female: true },
  bacchus: { robe: '#d7c2e0', hair: '#5a3a22', crown: 'wreath', item: 'grapes' },
  pluto: { robe: '#5e5868', hair: '#1f1a1a', beard: true, crown: 'diadem', item: 'bident' },
  saturn: { robe: '#cfc8b4', hair: '#bdb8ad', beard: true, item: 'sickle' },
})
// a god or goddess: feet at 0,0 like the soldiers. Greek gods (enemies) wear a blue border and carry a name tag
function drawDeity(c, type, T, greek, o = {}) {
  let L = o.look ?? DEITY_LOOK[type]; const walk = o.walk ?? 0, act = o.anim > 0, A = c.globalAlpha
  // Pantheon Siege: the Greek gods come as marble statues; the ordinary ones carry nothing, a boss shows its symbol
  if (o.marble) L = { ...L, robe: '#efede7', hair: '#d4d0c6', crest: '#d4d0c6', shield: L.shield && '#dcd8ce', ...(o.plain ? { item: null, crown: null, shield: null } : {}) }
  const SKIN = o.marble ? '#e8e4dc' : SKIN_TONE, SKIN_SHADE = o.marble ? '#cfcabf' : SKIN_TONE_SHADE
  if (greek) { c.fillStyle = 'rgba(255, 255, 255, .9)'; for (const [x, y, r] of [[-9, -1, 6], [0, 0.5, 7.5], [9, -1, 6]]) { c.beginPath(); c.ellipse(x, y, r, r * 0.5, 0, 0, TAU); c.fill() } }   // down from Olympus on a cloud
  else shadow(c, 13, 4)
  if (o.halo !== false) { c.globalAlpha = 0.5 * A; c.drawImage(glow(greek ? '170, 205, 240' : '250, 215, 120'), -22, -70, 44, 44); c.globalAlpha = A }   // a halo (gods only)
  if (L.shield) { c.fillStyle = L.shield; c.strokeStyle = '#5a3a22'; c.lineWidth = 1.4; c.beginPath(); c.arc(-13, -24, 8.5, 0, TAU); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(-13, -24, 3, 0, TAU); c.fill() }
  // the long robe, and its border
  c.fillStyle = L.robe; c.beginPath(); c.moveTo(-9, -36); c.lineTo(9, -36); c.lineTo(12 + walk, -2); c.lineTo(-12 + walk, -2); c.closePath(); c.fill()
  c.strokeStyle = 'rgba(80, 60, 40, .25)'; c.lineWidth = 1; c.stroke()
  const edge = greek ? '#2f5f9a' : '#8e2b22'
  c.fillStyle = edge; c.fillRect(-12 + walk, -5, 24, 3)
  if (!greek) line(c, -8, -35, 9, -12, edge, 3)   // a toga-like sash
  else for (let x = -10; x <= 8; x += 6) { c.fillStyle = edge; c.fillRect(x + walk, -10, 3, 3) }   // a Greek pattern on the hem
  c.fillStyle = SKIN; c.fillRect(-7 + walk, -2.5, 5, 2.5); c.fillRect(2 + walk, -2.5, 5, 2.5)
  // arms; the right hand holds the symbol
  line(c, -8, -32, -12, -20, SKIN, 4)
  const lift = act ? -6 : 0
  line(c, 8, -32, 13, -24 + lift, SKIN, 4)
  const hx = 13, hy = -24 + lift
  if (L.item === 'bolt') { c.strokeStyle = '#f2c230'; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); c.moveTo(hx + 2, hy - 18); c.lineTo(hx - 3, hy - 8); c.lineTo(hx + 4, hy - 7); c.lineTo(hx - 1, hy + 4); c.stroke() }
  if (L.item === 'trident') { line(c, hx, hy + 18, hx, hy - 30, '#7a6a4a', 2); for (const dx of [-4, 0, 4]) line(c, hx + dx, hy - 28, hx + dx, hy - 38, '#bfc7cc', 1.8); line(c, hx - 4, hy - 28, hx + 4, hy - 28, '#bfc7cc', 1.8) }
  if (L.item === 'sceptre') { line(c, hx, hy + 18, hx, hy - 28, '#c9a24a', 2); c.fillStyle = '#3f7fa0'; c.beginPath(); c.arc(hx, hy - 31, 4, 0, TAU); c.fill(); c.fillStyle = '#e0c25a'; c.beginPath(); c.arc(hx, hy - 31, 1.6, 0, TAU); c.fill() }   // topped with a peacock's eye
  if (L.item === 'spear') { line(c, hx, hy + 18, hx, hy - 34, '#6b4a2b', 2); c.fillStyle = '#cfd4d8'; c.beginPath(); c.moveTo(hx, hy - 42); c.lineTo(hx - 2.5, hy - 33); c.lineTo(hx + 2.5, hy - 33); c.fill() }
  if (L.item === 'sword') line(c, hx, hy, hx + 5, hy - 15, '#cfd4d8', 2.6)
  if (L.item === 'dove') { c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(hx + 2, hy - 4, 5, 3, -0.3, 0, TAU); c.fill(); c.beginPath(); c.ellipse(hx - 1, hy - 7, 4, 2, -1.1, 0, TAU); c.fill(); c.fillStyle = '#e0a63a'; c.fillRect(hx + 6, hy - 6, 2, 1.5) }
  if (L.item === 'bow') { c.strokeStyle = '#6b4a2b'; c.lineWidth = 2; c.beginPath(); c.arc(hx + 4, hy - 4, 12, -1.9, 1.9); c.stroke(); line(c, hx + 4 + 12 * Math.cos(-1.9), hy - 4 + 12 * Math.sin(-1.9), hx + 4 + 12 * Math.cos(1.9), hy - 4 + 12 * Math.sin(1.9), '#d9ccb0', 1) }
  if (L.item === 'caduceus') { line(c, hx, hy + 16, hx, hy - 26, '#c9a24a', 2); c.strokeStyle = '#3f6b3a'; c.lineWidth = 1.4; c.beginPath(); for (let t = 0; t <= 1; t += 0.05) { const y = hy + 10 - t * 32; c.lineTo(hx + Math.sin(t * 12) * 3.5, y) } c.stroke(); line(c, hx - 6, hy - 27, hx + 6, hy - 27, '#e8e4da', 2) }
  if (L.item === 'lyre') { c.strokeStyle = '#c9a24a'; c.lineWidth = 2; c.beginPath(); c.moveTo(hx - 6, hy - 18); c.quadraticCurveTo(hx - 8, hy, hx, hy + 2); c.quadraticCurveTo(hx + 8, hy, hx + 6, hy - 18); c.stroke(); line(c, hx - 6, hy - 16, hx + 6, hy - 16, '#8a6a2a', 1.6); for (const dx of [-3, 0, 3]) line(c, hx + dx, hy - 15, hx + dx, hy - 1, '#f4ecd8', 0.8) }
  if (L.item === 'hammer') { line(c, hx, hy + 8, hx, hy - 20, '#6b4a2b', 2.4); c.fillStyle = '#6f767c'; c.fillRect(hx - 7, hy - 27, 14, 7) }
  if (L.item === 'flame') { c.fillStyle = '#a8742e'; c.beginPath(); c.ellipse(hx, hy - 2, 6, 3, 0, 0, TAU); c.fill(); const fl = Math.sin(T * 9) * 1.2; c.fillStyle = '#f08a24'; c.beginPath(); c.moveTo(hx - 5, hy - 3); c.quadraticCurveTo(hx - 4 + fl, hy - 14, hx, hy - 20); c.quadraticCurveTo(hx + 4 + fl, hy - 12, hx + 5, hy - 3); c.fill(); c.fillStyle = '#f7d046'; c.beginPath(); c.moveTo(hx - 2.5, hy - 3); c.quadraticCurveTo(hx, hy - 11, hx, hy - 13); c.quadraticCurveTo(hx + 1, hy - 9, hx + 2.5, hy - 3); c.fill() }
  if (L.item === 'grapes') { c.fillStyle = '#c9a24a'; c.beginPath(); c.moveTo(hx - 6, hy - 10); c.lineTo(hx + 6, hy - 10); c.lineTo(hx + 2, hy - 3); c.lineTo(hx - 2, hy - 3); c.fill(); c.fillRect(hx - 1, hy - 3, 2, 5); c.fillRect(hx - 4, hy + 2, 8, 1.6); c.fillStyle = '#6b2f6b'; for (const [dx, dy] of [[-3, -13], [0, -13], [3, -13], [-1.5, -16], [1.5, -16], [0, -19]]) { c.beginPath(); c.arc(hx + dx, hy + dy, 1.9, 0, TAU); c.fill() } }
  if (L.item === 'bident') { line(c, hx, hy + 18, hx, hy - 30, '#3a3a3a', 2); line(c, hx - 4, hy - 28, hx + 4, hy - 28, '#6a6a6a', 1.8); for (const dx of [-4, 4]) line(c, hx + dx, hy - 28, hx + dx, hy - 38, '#6a6a6a', 1.8) }
  if (L.item === 'sickle') { line(c, hx, hy + 6, hx, hy - 8, '#6b4a2b', 2.4); c.strokeStyle = '#bfc7cc'; c.lineWidth = 2.4; c.beginPath(); c.arc(hx + 6, hy - 8, 7, Math.PI, Math.PI * 1.9); c.stroke() }
  if (L.item === 'scroll') { c.fillStyle = '#f2e6c4'; c.fillRect(hx - 2, hy - 16, 6, 14); c.fillStyle = '#c9a24a'; c.fillRect(hx - 3, hy - 17, 8, 2.5); c.fillRect(hx - 3, hy - 3.5, 8, 2.5) }
  if (L.item === 'wheat') { for (const dx of [-3, 0, 3]) { line(c, hx + dx * 0.4, hy + 6, hx + dx, hy - 18, '#b8902e', 1.4); c.fillStyle = '#e0b84a'; c.beginPath(); c.ellipse(hx + dx, hy - 20, 2, 4.5, 0, 0, TAU); c.fill() } }
  // head, hair, beard
  c.fillStyle = SKIN_SHADE; c.fillRect(-3, -40, 6, 5)
  c.fillStyle = L.hair; c.beginPath(); c.arc(0, -46, 8.5, Math.PI * 0.9, Math.PI * 2.1); c.fill()
  if (L.female) { c.beginPath(); c.ellipse(-6.5, -40, 3.5, 7, 0.2, 0, TAU); c.fill(); c.beginPath(); c.ellipse(6.5, -40, 3.5, 7, -0.2, 0, TAU); c.fill() }
  c.fillStyle = SKIN; c.beginPath(); c.arc(0, -45, 7, 0, TAU); c.fill()
  if (L.beard) { c.fillStyle = L.hair; c.beginPath(); c.moveTo(-6.5, -45); c.quadraticCurveTo(0, -30, 6.5, -45); c.quadraticCurveTo(0, -39, -6.5, -45); c.fill() }
  c.fillStyle = INK; c.fillRect(-3.2, -47, 1.8, 1.8); c.fillRect(1.4, -47, 1.8, 1.8)
  // what they wear on their heads
  if (L.crown === 'wreath') { c.strokeStyle = '#5f8a3a'; c.lineWidth = 2.4; c.beginPath(); c.arc(0, -47, 8, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); c.fillStyle = '#7aa64a'; for (const a of [1.15, 1.35, 1.65, 1.85]) { c.beginPath(); c.ellipse(Math.cos(a * Math.PI) * 8, -47 + Math.sin(a * Math.PI) * 8, 2.2, 1.2, a * Math.PI, 0, TAU); c.fill() } }
  if (L.crown === 'diadem') { c.fillStyle = '#e0b84a'; c.beginPath(); c.moveTo(-7, -51); c.lineTo(-4, -58); c.lineTo(0, -52); c.lineTo(4, -58); c.lineTo(7, -51); c.closePath(); c.fill() }
  if (L.crown === 'helmet') { c.fillStyle = '#c9a24a'; c.beginPath(); c.arc(0, -48, 8, Math.PI, TAU); c.fill(); c.fillRect(-8, -49, 3, 7); c.fillStyle = L.crest; c.beginPath(); c.moveTo(-9, -54); c.quadraticCurveTo(0, -66, 9, -54); c.lineTo(6, -53); c.quadraticCurveTo(0, -61, -6, -53); c.fill() }
  if (L.crown === 'flower') { c.fillStyle = '#e0607a'; for (let a = 0; a < 5; a++) { c.beginPath(); c.arc(6 + Math.cos(a * 1.26) * 2.2, -51 + Math.sin(a * 1.26) * 2.2, 1.8, 0, TAU); c.fill() } c.fillStyle = '#f2c230'; c.beginPath(); c.arc(6, -51, 1.3, 0, TAU); c.fill() }
  if (L.crown === 'veil') { c.fillStyle = o.marble ? '#e6e3dc' : '#f7f3ea'; c.beginPath(); c.moveTo(-9.5, -36); c.quadraticCurveTo(-12, -57, 0, -57); c.quadraticCurveTo(12, -57, 9.5, -36); c.lineTo(6.5, -40); c.quadraticCurveTo(7, -52, 0, -52.5); c.quadraticCurveTo(-7, -52, -6.5, -40); c.closePath(); c.fill() }
  if (L.crown === 'moon') { c.fillStyle = '#f4f1e4'; c.beginPath(); c.arc(0, -57, 5.5, 0, TAU); c.fill(); c.fillStyle = L.hair; c.beginPath(); c.arc(1.8, -58.5, 4.6, 0, TAU); c.fill() }
  if (L.crown === 'wings') { c.fillStyle = '#9a8a5a'; c.beginPath(); c.ellipse(0, -51, 9.5, 3, 0, 0, TAU); c.fill(); c.fillStyle = '#ffffff'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 7, -53); c.lineTo(s * 15, -61); c.lineTo(s * 12, -55); c.lineTo(s * 15, -57); c.lineTo(s * 9, -51); c.fill() } }
  if (o.tag !== false) {   // the name tag: blue for the Greek gods coming down, red for your own
    const n = o.name ?? (greek ? FOES[type].name : UNITS[type].short), name = (o.name ?? (LANG === 'bg' ? bgName(n) : n)).toUpperCase()
    c.font = '800 9px Nunito, system-ui, sans-serif'; c.textAlign = 'center'
    const w = c.measureText(name).width + 8
    c.fillStyle = greek ? 'rgba(31, 52, 84, .92)' : 'rgba(142, 43, 34, .92)'; rr(c, -w / 2, 3, w, 12, 4); c.fill()   // under the feet, clear of the health bar
    c.fillStyle = '#ffffff'; c.fillText(name, 0, 12)
  }
}
const DRAW_UNIT = {
  ...Object.fromEntries(['ceres', 'jupiter', 'juno', 'neptune', 'minerva', 'mars', 'venus', 'diana', 'mercury'].map(t => [t, (c, u, T) => drawDeity(c, t, T, false, { anim: u.anim, tag: !u.icon })])),
  ...Object.fromEntries(['supplyboat', 'archership', 'quinquereme', 'rammer', 'ballista', 'fireship', 'harpax', 'turris', 'octavian'].map(t => [t, (c, u, T) => drawShip(c, UNITS[t].ship, T, false, u)])),
  corvus: (c, u, T) => { drawShip(c, 'corvus', T, false, u); if (u.fighting) drawBoarding(c, u, T) },
  slinger(c, u, T) {
    shadow(c, 13, 4); romanLegs(c)
    c.fillStyle = '#8e2b22'; c.strokeStyle = '#5a1a14'; c.lineWidth = 1.5; c.beginPath(); c.arc(-12, -24, 7.5, 0, TAU); c.fill(); c.stroke()
    c.fillStyle = '#d9ccb0'; rr(c, -9.5, -33, 19, 21, 5); c.fill()
    c.fillStyle = '#8a6a44'; c.fillRect(-9.5, -19, 19, 2.5)
    const throwing = u.anim > 0, a = throwing ? -Math.PI / 2 + (1 - u.anim / 0.35) * 4 : u.aiming ? T * 10 : Math.PI / 2
    line(c, 8, -30, 11, -43, SKIN, 4.2)
    const sx = 11 + Math.cos(a) * 10, sy = -48 + Math.sin(a) * 4
    line(c, 11, -43, sx, sy, '#6b4a2b', 1.2)
    if (!throwing || u.anim > 0.25) { c.fillStyle = '#8a8a80'; c.beginPath(); c.arc(sx, sy, 2.3, 0, TAU); c.fill() }
    // a wolf skin over the head, as Polybius describes the light troops
    c.fillStyle = SKIN_SHADE; c.fillRect(-3, -37, 6, 4)
    c.fillStyle = '#7a5636'
    c.beginPath(); c.moveTo(-8, -40); c.quadraticCurveTo(0, -18, 8, -40); c.fill()
    c.beginPath(); c.arc(0, -42, 8.5, 0, TAU); c.fill()
    c.beginPath(); c.moveTo(-7.5, -46); c.lineTo(-5, -55); c.lineTo(-1.5, -49); c.fill()
    c.beginPath(); c.moveTo(7.5, -46); c.lineTo(5, -55); c.lineTo(1.5, -49); c.fill()
    c.fillStyle = '#9a744c'; c.beginPath(); c.arc(0, -43, 4, 0, TAU); c.fill()
  },
  hastatus(c, u, T) {
    shadow(c, 14, 4.5); romanLegs(c)
    line(c, -6, -10, 6, -66, '#6b4a2b', 1.8); line(c, 5.3, -61, 6.6, -71, '#cfd4d8', 1.5)   // the second pilum, slung on his back
    c.fillStyle = '#8e2b22'; c.strokeStyle = '#e0a63a'; c.lineWidth = 2; rr(c, -23, -42, 12, 34, 4); c.fill(); c.stroke()
    c.fillStyle = '#e0a63a'; c.fillRect(-18, -42, 2, 34)
    c.fillStyle = '#a8392f'; rr(c, -10.5, -34, 21, 22, 5); c.fill()
    line(c, -8, -33, 8, -22, '#5a3a22', 1.6); line(c, 8, -33, -8, -22, '#5a3a22', 1.6)
    c.fillStyle = '#5a3a22'; c.fillRect(-10.5, -19, 21, 2.5)
    if (u.fighting) swordArm(c, T)     // pilum thrown, gladius drawn
    else {
      const thrown = u.anim > 0
      line(c, 9, -30, thrown ? 14 : 12, thrown ? -47 : -36, SKIN, 4.2)
      if (!thrown) { line(c, 12, -18, 14.5, -62, '#6b4a2b', 2.2); line(c, 14.2, -56, 14.8, -71, '#cfd4d8', 1.6) }
    }
    romanHelmet(c, -42); feathers(c, -49, '#e0a63a')
  },
  triarius(c, u) {
    shadow(c, 16, 5)
    // kneeling behind a big shield, spear planted (Livy 8.8)
    line(c, 6, -2, 26, -80, '#6b4a2b', 2.6); line(c, 24.6, -74.5, 27.2, -88, '#cfd4d8', 2.2)   // the long hasta, slanting at the enemy
    c.fillStyle = '#8e2b22'; c.strokeStyle = '#e9e1cf'; c.lineWidth = 2.6; rr(c, -19, -42, 38, 40, 7); c.fill(); c.stroke()
    c.fillStyle = '#c9a24a'; c.beginPath(); c.arc(-15, -22, 3, 0, TAU); c.arc(15, -22, 3, 0, TAU); c.fill()
    if (u.hp < u.max * 0.5) { line(c, -12, -30, -6, -22, '#3b120e', 1.4); line(c, 13, -12, 8, -6, '#3b120e', 1.4) }
    if (u.hp < u.max * 0.25) { line(c, -15, -10, -9, -16, '#3b120e', 1.4); line(c, 10, -36, 14, -28, '#3b120e', 1.4) }
    romanLegs(c, true)
    c.fillStyle = '#8d939a'; rr(c, -11, -31, 22, 21, 5); c.fill()   // a full mail shirt: the triarii were the older, wealthier men
    c.fillStyle = '#6d737a'; for (let y = -29; y < -12; y += 3) for (let x = -9 + (y % 2 ? 1.5 : 0); x < 10; x += 3) c.fillRect(x, y, 1.2, 1.2)
    line(c, 9, -27, 16, -34, SKIN, 4.2)
    romanHelmet(c, -38)
    c.fillStyle = '#f2ede0'; c.strokeStyle = '#1b1715'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(0, -50, 3.6, 9, 0, 0, TAU); c.fill(); c.stroke()   // white horsehair crest
  },
  princeps(c, u, T, col = '#4f8fb8') {
    shadow(c, 14, 4.5); romanLegs(c)
    c.fillStyle = '#8e2b22'; c.strokeStyle = col; c.lineWidth = 2; rr(c, -24, -44, 13, 37, 4); c.fill(); c.stroke()
    c.fillStyle = '#a8392f'; rr(c, -10.5, -34, 21, 22, 5); c.fill()
    c.fillStyle = '#8d939a'; rr(c, -10, -34, 20, 12, 4); c.fill()
    c.fillStyle = '#6d737a'; for (let y = -32; y < -23; y += 3) for (let x = -8 + (y % 2 ? 1.5 : 0); x < 9; x += 3) c.fillRect(x, y, 1.2, 1.2)
    c.fillStyle = '#5a3a22'; c.fillRect(-10.5, -19, 21, 2.5)
    swordArm(c, T, !u.fighting)
    romanHelmet(c, -42); feathers(c, -49, col)
  },
  petrobolos(c, u, T) { DRAW_UNIT.onager(c, u, T) },
  vanguard(c, u, T) {   // the eagle-bearer: a bear-skin over his helmet and the legion's golden eagle
    line(c, -15, -4, -15, -80, '#5a3a22', 2.4)
    c.strokeStyle = '#c9a24a'; c.lineWidth = 2; c.beginPath(); c.arc(-15, -86, 7, 0, TAU); c.stroke()   // the wreath
    c.fillStyle = '#f0c24a'; c.beginPath(); c.ellipse(-15, -88, 3, 4.5, 0, 0, TAU); c.fill()   // the eagle's body
    c.beginPath(); c.moveTo(-16, -89); c.lineTo(-27, -97); c.lineTo(-22, -86); c.fill(); c.beginPath(); c.moveTo(-14, -89); c.lineTo(-3, -97); c.lineTo(-8, -86); c.fill()   // its wings
    DRAW_UNIT.legionary(c, u, T)
    c.fillStyle = '#6b4a2b'; c.beginPath(); c.ellipse(0, -47, 10, 7, 0, Math.PI, 0); c.fill(); c.fillRect(-10, -47, 20, 3)   // the bear-skin
    c.beginPath(); c.moveTo(-10, -45); c.quadraticCurveTo(-15, -30, -12, -18); c.lineTo(-8, -20); c.lineTo(-8, -44); c.fill(); c.beginPath(); c.moveTo(10, -45); c.quadraticCurveTo(15, -30, 12, -18); c.lineTo(8, -20); c.lineTo(8, -44); c.fill()
    for (const sx of [-6, 6]) { c.beginPath(); c.arc(sx, -53, 2.6, 0, TAU); c.fill() }   // its ears
  },
  aries(c, u, T) {   // a roofed shed on wheels; a beam with a bronze ram's head swings out in front
    const swing = u.ramming ? Math.max(0, Math.sin(T * 6)) * 8 : 0
    line(c, 0, -26, 0, -70 - swing, '#5a3a22', 6)
    c.fillStyle = '#b98a3e'; c.beginPath(); c.arc(0, -72 - swing, 6, 0, TAU); c.fill()
    c.strokeStyle = '#8a6528'; c.lineWidth = 2.4; for (const sx of [-1, 1]) { c.beginPath(); c.arc(sx * 5, -73 - swing, 4, sx < 0 ? 0 : Math.PI, sx < 0 ? Math.PI * 1.6 : Math.PI * 2.6); c.stroke() }
    DRAW_UNIT.shed(c, u, T)
  },
  shed(c, u) {
    shadow(c, 27, 6)
    c.fillStyle = '#3f2a16'; for (const x of [-19, 19]) { c.beginPath(); c.arc(x, -4, 4.5, 0, TAU); c.fill() }
    c.fillStyle = '#6b4a2b'; c.fillRect(-25, -26, 4, 22); c.fillRect(21, -26, 4, 22)
    c.fillStyle = '#8a6236'; c.beginPath(); c.moveTo(-29, -22); c.lineTo(0, -48); c.lineTo(29, -22); c.lineTo(29, -14); c.lineTo(-29, -14); c.closePath(); c.fill()
    c.strokeStyle = '#5a3a22'; c.lineWidth = 1
    for (const y of [-40, -32, -24]) { const hw = 29 * (y + 48) / 26; c.beginPath(); c.moveTo(-hw, y); c.lineTo(hw, y); c.stroke() }
    c.fillStyle = '#7a5636'; for (const [x, y, ww, hh] of [[-21, -26, 15, 9], [-5, -38, 11, 9], [9, -27, 13, 8]]) { rr(c, x, y, ww, hh, 3); c.fill() }   // wet hides against fire
    // arrows stuck in the hides as it takes hits
    const stuck = Math.floor((1 - u.hp / u.max) * 8)
    for (let i = 0; i < stuck; i++) { const x = -20 + ((i * 37) % 40), y = -36 + ((i * 13) % 16); line(c, x, y, x - 3, y - 7, '#3f2a16', 1.2) }
  },
  rorarii(c, u) {
    shadow(c, 13, 4); romanLegs(c)
    c.fillStyle = '#7a5636'; c.strokeStyle = '#4a3420'; c.lineWidth = 1.4; c.beginPath(); c.arc(-12, -25, 7.5, 0, TAU); c.fill(); c.stroke()
    line(c, -5, -12, 1, -60, '#6b4a2b', 1.6); line(c, -1, -12, 5, -58, '#6b4a2b', 1.6)   // spare javelins on his back
    c.fillStyle = '#c9b48a'; rr(c, -9.5, -33, 19, 21, 5); c.fill()
    c.fillStyle = '#6b4a2b'; c.fillRect(-9.5, -19, 19, 2.5)
    const thrown = u.anim > 0
    line(c, 9, -30, thrown ? 14 : 12, thrown ? -47 : -36, SKIN, 4)
    if (!thrown) { line(c, 12, -22, 13.5, -58, '#6b4a2b', 1.8); line(c, 13.3, -54, 13.7, -64, '#cfd4d8', 1.4) }
    c.fillStyle = SKIN_SHADE; c.fillRect(-3, -37, 6, 4)
    c.fillStyle = '#5a3a22'; c.beginPath(); c.arc(0, -42, 8, 0, TAU); c.fill()
    c.fillStyle = '#7a5636'; c.beginPath(); c.arc(0, -44, 8.4, Math.PI, 0); c.fill()   // leather cap
  },
  pigs(c, u, T) { drawPig(c, T, false) },
  sagittarius(c, u, T) {   // an eastern archer: conical helmet, long robe, bow
    shadow(c, 13, 4); romanLegs(c)
    c.fillStyle = '#7a3a2e'; rr(c, -9.5, -34, 19, 26, 5); c.fill()
    c.strokeStyle = '#5a3a22'; c.lineWidth = 2; c.beginPath(); c.arc(-9, -30, 13, -1.3, 1.3); c.stroke()
    line(c, -9 + 13 * Math.cos(-1.3), -30 + 13 * Math.sin(-1.3), -9 + 13 * Math.cos(1.3), -30 + 13 * Math.sin(1.3), '#d9ccb0', 1)
    line(c, 8, -30, u.anim > 0 ? 2 : 6, -32, SKIN, 4)
    c.fillStyle = SKIN; c.beginPath(); c.arc(0, -42, 7, 0, TAU); c.fill(); c.fillStyle = INK; c.fillRect(-3, -43, 1.8, 1.8); c.fillRect(1.4, -43, 1.8, 1.8)
    c.fillStyle = '#9aa3aa'; c.beginPath(); c.moveTo(-8, -45); c.lineTo(0, -58); c.lineTo(8, -45); c.fill()
  },
  volley(c, u, T) {   // a bundle of pila, about to fly
    shadow(c, 12, 4)
    for (const [dx, a] of [[-6, -0.25], [0, 0], [6, 0.25]]) { line(c, dx, -2, dx + Math.sin(a) * 40, -2 - Math.cos(a) * 40, '#6b4a2b', 2.2); line(c, dx + Math.sin(a) * 36, -2 - Math.cos(a) * 36, dx + Math.sin(a) * 48, -2 - Math.cos(a) * 48, '#cfd4d8', 1.8) }
    c.fillStyle = '#8e2b22'; rr(c, -9, -14, 18, 6, 2); c.fill()
  },
  onager(c, u, T) {   // the catapult: a frame and a throwing arm with a sling
    shadow(c, 18, 5)
    c.fillStyle = '#6b4a2b'; c.fillRect(-18, -10, 36, 5); c.fillRect(-16, -14, 4, 8); c.fillRect(12, -14, 4, 8)
    c.fillStyle = '#5a3a22'; c.fillRect(-3, -26, 6, 16)
    const a = u.anim > 0 ? -0.2 : -1.2
    line(c, 0, -14, Math.cos(a) * 26, -14 + Math.sin(a) * 26, '#7a5636', 3.4)
    c.fillStyle = '#8a8a80'; c.beginPath(); c.arc(Math.cos(a) * 28, -14 + Math.sin(a) * 28, 4, 0, TAU); c.fill()
  },
  lorica(c, u, T) {   // a legionary in segmented armour, with an arm guard (manica)
    DRAW_UNIT.legionary(c, u, T)
    c.fillStyle = '#b8bec4'; for (let y = -33; y < -14; y += 4) rr(c, -10.5, y, 21, 3, 1), c.fill()
    c.fillStyle = '#9aa3aa'; for (let i = 0; i < 4; i++) c.fillRect(8 + i * 0.6, -31 + i * 3, 4, 2.4)
    line(c, -8, -46, 8, -46, '#8a6a2a', 1.6); line(c, 0, -51, 0, -41, '#8a6a2a', 1.6)   // crossbars on the helmet
  },
  clubman(c, u, T) {   // an auxiliary from Palestine with a heavy club
    shadow(c, 13, 4); romanLegs(c)
    c.fillStyle = '#c9a24a'; rr(c, -9.5, -34, 19, 22, 5); c.fill()
    const a = u.fighting ? -0.9 + Math.max(0, Math.sin(T * 8)) * 1.8 : -0.3
    line(c, 9, -30, 13, -36, SKIN, 4.2); line(c, 13, -36, 13 + Math.sin(a) * 16, -36 - Math.cos(a) * 16, '#5a3a22', 4.6)
    c.fillStyle = SKIN; c.beginPath(); c.arc(0, -42, 7, 0, TAU); c.fill(); c.fillStyle = INK; c.fillRect(-3, -43, 1.8, 1.8); c.fillRect(1.4, -43, 1.8, 1.8)
    c.fillStyle = '#e9e1cf'; c.beginPath(); c.arc(0, -45, 7.6, Math.PI, 0); c.fill()
  },
  labarum(c, u, T) {   // Constantine's standard: a cross-bar banner topped by the Chi-Rho
    shadow(c, 12, 4); romanLegs(c)
    c.fillStyle = '#a8392f'; rr(c, -9.5, -34, 19, 22, 5); c.fill()
    line(c, 12, -4, 12, -86, '#6b4a2b', 2.2); line(c, 4, -70, 20, -70, '#6b4a2b', 2)
    c.fillStyle = '#6a2f6e'; c.fillRect(5, -69, 14, 14); c.strokeStyle = '#e0b84a'; c.lineWidth = 1; c.strokeRect(5, -69, 14, 14)
    c.strokeStyle = '#e0b84a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(8, -84); c.lineTo(16, -76); c.moveTo(16, -84); c.lineTo(8, -76); c.moveTo(12, -86); c.lineTo(12, -74); c.stroke()
    c.beginPath(); c.arc(13.5, -83.5, 2, -Math.PI / 2, Math.PI * 0.6); c.stroke()
    line(c, 8, -30, 12, -38, SKIN, 4)
    romanHelmet(c, -42)
  },
  plumbata(c, u, T) {   // a late Roman soldier with darts tucked behind his round shield
    shadow(c, 13, 4); romanLegs(c)
    c.fillStyle = '#d9ccb0'; rr(c, -9.5, -34, 19, 22, 5); c.fill()
    c.fillStyle = '#3f6b8f'; c.strokeStyle = '#e0b84a'; c.lineWidth = 1.6; c.beginPath(); c.arc(-12, -24, 9, 0, TAU); c.fill(); c.stroke()
    for (const dx of [-15, -12, -9]) { line(c, dx, -30, dx, -44, '#6b4a2b', 1.4); c.fillStyle = '#5f5f58'; c.beginPath(); c.arc(dx, -38, 1.6, 0, TAU); c.fill() }
    line(c, 8, -30, u.anim > 0 ? 14 : 11, u.anim > 0 ? -46 : -38, SKIN, 4)
    romanHelmet(c, -42)
  },
  foederati(c, u, T) {   // a Visigothic ally: trousers, round shield, long hair
    shadow(c, 14, 4.5)
    line(c, -4, -14, -4, -1, '#6a5a3a', 4.6); line(c, 4, -14, 4, -1, '#6a5a3a', 4.6)
    c.fillStyle = '#7a8a5a'; rr(c, -10, -34, 20, 22, 5); c.fill()
    c.fillStyle = '#8a6a3a'; c.strokeStyle = '#4a3420'; c.lineWidth = 1.6; c.beginPath(); c.arc(-13, -24, 9.5, 0, TAU); c.fill(); c.stroke()
    if (u.fighting) swordArm(c, T); else line(c, 9, -30, 12, -36, SKIN, 4.2)
    c.fillStyle = SKIN; c.beginPath(); c.arc(0, -42, 7, 0, TAU); c.fill(); c.fillStyle = INK; c.fillRect(-3, -43, 1.8, 1.8); c.fillRect(1.4, -43, 1.8, 1.8)
    c.fillStyle = '#b08a3e'; c.beginPath(); c.arc(0, -45, 7.8, Math.PI, 0); c.fill(); c.fillRect(-7.8, -45, 3, 9); c.fillRect(4.8, -45, 3, 9)
  },
  legion(c, u, T) {   // the card: two of the Legion's men, one with the banner
    c.save(); c.translate(-9, 0); c.scale(0.72, 0.72); drawLegionMan(c, { ...u, cohort: 'standard' }, T); c.restore()
    c.save(); c.translate(11, 0); c.scale(0.72, 0.72); drawLegionMan(c, u, T); c.restore()
  },
  pair(c, u, T) {   // two legionaries of a legion on one square, the one behind a little to the right
    c.save(); c.translate(10, -3); c.scale(0.68, 0.68); DRAW_UNIT.legionary(c, { ...u, cohort: true }, T); c.restore()
    c.save(); c.translate(-8, 3); c.scale(0.68, 0.68); DRAW_UNIT.legionary(c, u, T); c.restore()
  },
  legio(c, u, T) {   // the card: three legionaries of the legion, the middle one with the standard
    for (const [x, y, st] of [[13, -4, false], [-13, -4, false], [0, 3, true]]) { c.save(); c.translate(x, y); c.scale(0.62, 0.62); DRAW_UNIT.legionary(c, { ...u, cohort: st ? 'standard' : true }, T); c.restore() }
  },
  conhorse(c, u, T) {   // Constantine's horseman: an eques of the field army, with the Chi-Rho on his shield
    drawEques(c, { state: u.anim > 0 ? 'charge' : 'ready', y: 0 }, T)
    c.fillStyle = '#8e2b22'; c.beginPath(); c.arc(-14, -30, 7, 0, TAU); c.fill(); c.strokeStyle = '#f0c24a'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-17, -33); c.lineTo(-11, -27); c.moveTo(-11, -33); c.lineTo(-17, -27); c.moveTo(-14, -35); c.lineTo(-14, -25); c.stroke(); c.beginPath(); c.arc(-12.8, -33.3, 1.5, -Math.PI / 2, Math.PI / 2); c.stroke()   // a round shield with the Chi-Rho
  },
  alan(c, u, T) {   // an Alan horse archer: dark bay horse, red-brown coat, tall fur-trimmed steppe cap, bow drawn with an arrow nocked, a quiver
    const g = Math.sin((T ?? 0) * 6) * 0.6
    shadow(c, 13, 4)
    line(c, -5, -14, -5 + g, -1, '#2a1a10', 3.6); line(c, 5, -14, 5 - g, -1, '#2a1a10', 3.6)   // legs
    c.fillStyle = '#4a2c18'; c.beginPath(); c.ellipse(0, -20, 10, 13, 0, 0, TAU); c.fill()   // the dark bay horse
    line(c, 0, -8, 0, 2, '#1e120a', 3)   // its black tail
    c.fillStyle = '#9a4a2a'; c.beginPath(); c.moveTo(-8, -42); c.lineTo(8, -42); c.lineTo(11, -24); c.lineTo(-11, -24); c.fill()   // the long red-brown coat
    c.fillStyle = '#6a3a1e'; c.fillRect(-8, -30, 16, 3)   // belt
    c.fillStyle = '#5a3a22'; c.fillRect(7, -50, 5, 18); c.fillStyle = '#d8cfc0'; for (const x of [8, 9.5, 11]) c.fillRect(x, -54, 1, 5)   // the quiver, arrows showing
    c.fillStyle = SKIN; c.beginPath(); c.arc(0, -47, 6, 0, TAU); c.fill()
    c.fillStyle = '#c9a26a'; c.fillRect(-7, -52, 14, 3.5)   // the fur trim
    c.fillStyle = '#7a3a2a'; c.beginPath(); c.moveTo(-6, -52); c.quadraticCurveTo(-2, -66, 3, -70); c.quadraticCurveTo(3, -60, 6, -52); c.fill()   // the tall pointed cap
    c.strokeStyle = '#4a2a14'; c.lineWidth = 2.4; c.beginPath(); c.arc(0, -36, 15, Math.PI * 1.15, Math.PI * 1.85); c.stroke()   // the bow, held up across him
    line(c, 15 * Math.cos(Math.PI * 1.15), -36 + 15 * Math.sin(Math.PI * 1.15), 0, -31, '#e8e0d0', 0.9); line(c, 15 * Math.cos(Math.PI * 1.85), -36 + 15 * Math.sin(Math.PI * 1.85), 0, -31, '#e8e0d0', 0.9)   // its string, drawn back
    line(c, 0, -31, 0, -58, '#6b4a2b', 1.4); c.fillStyle = '#cfd4d8'; c.beginPath(); c.moveTo(0, -61); c.lineTo(-2, -56); c.lineTo(2, -56); c.fill()   // the arrow, nocked
  },
  gothhorse(c, u, T) {   // a Visigothic horseman: light grey horse, mail shirt, long fair hair under a conical helmet, a big blue shield and a lance with a red pennant
    const g = u.anim > 0 ? Math.sin((T ?? 0) * 16) : 0
    shadow(c, 13, 4)
    line(c, -5, -14, -5 + g * 2, -1, '#7a7a74', 3.6); line(c, 5, -14, 5 - g * 2, -1, '#7a7a74', 3.6)
    c.fillStyle = '#c8c8c0'; c.beginPath(); c.ellipse(0, -20, 10, 13, 0, 0, TAU); c.fill()   // the light grey horse
    c.fillStyle = 'rgba(110, 110, 104, .4)'; for (const [x, y] of [[-4, -24], [3, -18], [-2, -13], [5, -26]]) { c.beginPath(); c.arc(x, y, 2, 0, TAU); c.fill() }   // dapples
    line(c, 0, -8, g * 2, 2, '#e8e8e0', 3)
    c.fillStyle = '#8d939a'; c.beginPath(); c.moveTo(-8, -41); c.lineTo(8, -41); c.lineTo(10, -24); c.lineTo(-10, -24); c.fill()   // mail shirt
    c.fillStyle = '#6d737a'; for (let y = -39; y < -26; y += 3) for (let x = -7 + (y % 2 ? 1.5 : 0); x < 8; x += 3) c.fillRect(x, y, 1.1, 1.1)
    c.fillStyle = '#d9b25a'; c.fillRect(-7, -48, 14, 12)   // long fair hair down his back
    c.fillStyle = SKIN; c.beginPath(); c.arc(0, -48, 6, 0, TAU); c.fill()
    c.fillStyle = '#9aa3aa'; c.beginPath(); c.moveTo(-6.5, -50); c.lineTo(0, -60); c.lineTo(6.5, -50); c.closePath(); c.fill(); line(c, 0, -50, 0, -45, '#9aa3aa', 1.6)   // conical helmet with a nose guard
    line(c, 10, -30, 16, -82, '#6b4a2b', 2.2); line(c, 15.6, -78, 16.3, -88, '#cfd4d8', 1.8)   // the lance
    c.fillStyle = '#b8322a'; c.beginPath(); c.moveTo(15.6, -76); c.lineTo(26, -73 + Math.sin((T ?? 0) * 6) * 1.5); c.lineTo(15.3, -70); c.fill()   // its pennant
    c.fillStyle = '#2f5a8a'; c.beginPath(); c.arc(-11, -32, 10, 0, TAU); c.fill(); c.strokeStyle = '#e0b84a'; c.lineWidth = 1.6; c.stroke()   // the big round shield
    c.strokeStyle = 'rgba(224, 184, 74, .8)'; c.lineWidth = 1.2; for (let a = 0; a < 6; a++) { c.beginPath(); c.moveTo(-11, -32); c.lineTo(-11 + Math.cos(a * Math.PI / 3) * 9, -32 + Math.sin(a * Math.PI / 3) * 9); c.stroke() }   // painted spokes
    c.fillStyle = '#e0b84a'; c.beginPath(); c.arc(-11, -32, 2.4, 0, TAU); c.fill()
  },
  gothband(c, u, T) {   // the card: three Visigothic warriors
    for (const [x, y] of [[13, -4], [-13, -4], [0, 3]]) { c.save(); c.translate(x, y); c.scale(0.62, 0.62); DRAW_UNIT.foederati(c, u, T); c.restore() }
  },
  clubband(c, u, T) {   // the card: three club-men
    for (const [x, y] of [[13, -4], [-13, -4], [0, 3]]) { c.save(); c.translate(x, y); c.scale(0.62, 0.62); DRAW_UNIT.clubman(c, u, T); c.restore() }
  },
  cohort(c, u, T) {   // the card: a legionary with the cohort's standard
    c.save(); c.translate(-9, 0); c.scale(0.8, 0.8); DRAW_UNIT.legionary(c, u, T); c.restore()
    c.save(); c.translate(10, 0); c.scale(0.8, 0.8); DRAW_UNIT.legionary(c, { ...u, cohort: 'standard' }, T); c.restore()
  },
  legionary(c, u, T) {
    if (u.cohort === 'standard') {   // the cohort's standard: discs on a pole, with a crossbar
      line(c, -15, -4, -15, -78, '#6b4a2b', 2.2); line(c, -21, -72, -9, -72, '#6b4a2b', 2)
      c.fillStyle = '#c9a24a'; for (const y of [-64, -56, -48]) { c.beginPath(); c.arc(-15, y, 3.4, 0, TAU); c.fill() }
      c.fillStyle = '#8e2b22'; c.fillRect(-20, -70, 10, 4)
    }
    shadow(c, 14, 4.5); romanLegs(c)
    c.fillStyle = '#8e2b22'; c.strokeStyle = '#e0a63a'; c.lineWidth = 2; rr(c, -24, -44, 13, 36, 5); c.fill(); c.stroke()   // the curved scutum
    if (LEVEL?.chiRho) { line(c, -21, -31, -14, -20, '#f0c24a', 1.6); line(c, -14, -31, -21, -20, '#f0c24a', 1.6); line(c, -17.5, -36, -17.5, -18, '#f0c24a', 1.6); c.strokeStyle = '#f0c24a'; c.lineWidth = 1.6; c.beginPath(); c.arc(-15.6, -33, 2.2, -Math.PI / 2, Math.PI / 2); c.stroke() }   // Constantine's sign: the Chi-Rho
    else { c.fillStyle = '#c9a24a'; c.beginPath(); c.arc(-17.5, -26, 3, 0, TAU); c.fill() }
    c.fillStyle = '#8d939a'; rr(c, -10.5, -34, 21, 22, 5); c.fill()   // mail shirt
    c.fillStyle = '#6d737a'; for (let y = -32; y < -14; y += 3) for (let x = -8 + (y % 2 ? 1.5 : 0); x < 9; x += 3) c.fillRect(x, y, 1.2, 1.2)
    c.fillStyle = '#5a3a22'; c.fillRect(-10.5, -19, 21, 2.5)
    if (u.fighting) swordArm(c, T)
    else { const thrown = u.anim > 0; line(c, 9, -30, thrown ? 14 : 12, thrown ? -47 : -36, SKIN, 4.2); if (!thrown) { line(c, 12, -18, 14.5, -62, '#6b4a2b', 2.2); line(c, 14.2, -56, 14.8, -71, '#cfd4d8', 1.6) } }
    romanHelmet(c, -42)
  },
  centurion(c, u, T) {
    DRAW_UNIT.princeps(c, u, T)
    c.fillStyle = '#d4392d'; c.strokeStyle = '#1b1715'; c.lineWidth = 1; c.beginPath(); c.ellipse(0, -51, 11, 3.6, 0, 0, TAU); c.fill(); c.stroke()   // the crest worn crosswise
    line(c, -14, -6, -10, -40, '#8a6a3a', 2.4)   // the vine-wood stick
  },
  testudo(c) {
    shadow(c, 20, 6)
    for (const [x, y] of [[-11, -36], [11, -36], [-11, -16], [11, -16]]) { c.fillStyle = '#8e2b22'; c.strokeStyle = '#e0a63a'; c.lineWidth = 1.6; rr(c, x - 10, y - 10, 20, 20, 3); c.fill(); c.stroke(); c.fillStyle = '#c9a24a'; c.beginPath(); c.arc(x, y, 2.4, 0, TAU); c.fill() }
    c.fillStyle = '#8e2b22'; c.strokeStyle = '#e0a63a'; rr(c, -21, -56, 42, 12, 3); c.fill(); c.stroke()   // shields held over their heads
  },
  fourthline(c, u, T) {
    DRAW_UNIT.legionary(c, u, T)
    if (!u.fighting) { line(c, 14, -40, 20, -86, '#6b4a2b', 2.4); line(c, 19.5, -80, 20.8, -94, '#cfd4d8', 2) }   // the pilum raised to thrust at riders
    c.fillStyle = '#e0a63a'; c.beginPath(); c.ellipse(0, -51, 3, 6, 0, 0, TAU); c.fill()
  },
  lilia(c) {   // three pits, each with a sharpened stake, half hidden under brushwood
    for (const [x, y] of [[-14, -4], [3, -10], [14, -2]]) {
      c.fillStyle = '#4a3420'; c.beginPath(); c.ellipse(x, y, 8, 3.6, 0, 0, TAU); c.fill()
      line(c, x, y + 1, x + 1, y - 9, '#c9a86a', 2.2)
      c.strokeStyle = 'rgba(122, 140, 70, .9)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - 8, y); c.lineTo(x - 3, y - 2); c.moveTo(x + 8, y); c.lineTo(x + 3, y - 2); c.stroke()
    }
  },
  carroballista(c, u, T) {   // the bolt-thrower on its two-wheeled cart, with a brazier for lighting the bolts
    c.fillStyle = '#6b4a2b'; c.fillRect(-24, -8, 48, 8)   // the cart bed
    for (const x of [-18, 18]) { c.fillStyle = '#3f2a16'; c.beginPath(); c.arc(x, 0, 8, 0, TAU); c.fill(); c.fillStyle = '#8a6a44'; c.beginPath(); c.arc(x, 0, 3, 0, TAU); c.fill() }   // wheels
    c.save(); c.translate(0, -8); c.scale(1.1, 1.1); DRAW_UNIT.scorpio(c, u, T); c.restore()
    c.fillStyle = '#4a4a44'; c.fillRect(14, -20, 8, 8); const fl = Math.sin((T ?? 0) * 10) * 2; c.fillStyle = 'rgba(240, 120, 40, .9)'; c.beginPath(); c.moveTo(14, -20); c.quadraticCurveTo(18, -32 - fl, 22, -20); c.fill()   // the brazier
  },
  scorpio(c, u) {
    shadow(c, 20, 5)
    for (const x of [-14, 0, 14]) line(c, x, -2, 0, -22, '#5a3a22', 2.6)   // the tripod
    c.fillStyle = '#8a6236'; rr(c, -6, -34, 12, 13, 2); c.fill()
    c.strokeStyle = '#5a3a22'; c.lineWidth = 3.2; c.beginPath(); c.moveTo(-23, -24); c.quadraticCurveTo(-12, -36, 0, -31); c.quadraticCurveTo(12, -36, 23, -24); c.stroke()   // the bow arms
    const pulled = u.anim > 0 ? -27 : -18
    line(c, -23, -24, 0, pulled, '#e9e1cf', 1); line(c, 23, -24, 0, pulled, '#e9e1cf', 1)
    line(c, 0, -48, 0, -18, '#4a3420', 2.4)   // the slide
    if (!(u.anim > 0)) { line(c, 0, -50, 0, -26, '#6b4a2b', 1.8); line(c, 0, -52, 0, -46, '#cfd4d8', 2.2) }   // a bolt, loaded
    c.fillStyle = '#c9a24a'; c.beginPath(); c.arc(0, -31, 2.2, 0, TAU); c.fill()
  },
  velites(c, u) {
    shadow(c, 12, 4); romanLegs(c)
    c.fillStyle = '#b08a3e'; c.strokeStyle = '#6b5326'; c.lineWidth = 1.4; c.beginPath(); c.arc(-11, -24, 8.5, 0, TAU); c.fill(); c.stroke()   // the parma, a small round shield
    c.fillStyle = '#d9ccb0'; rr(c, -9, -33, 18, 21, 5); c.fill()
    c.fillStyle = '#6b4a2b'; c.fillRect(-9, -19, 18, 2.5)
    const thrown = u.anim > 0
    line(c, 8, -30, thrown ? 13 : 11, thrown ? -46 : -36, SKIN, 4)
    if (!thrown) { line(c, 11, -22, 12.5, -56, '#6b4a2b', 1.6); line(c, 12.3, -52, 12.7, -61, '#cfd4d8', 1.3) }
    c.fillStyle = SKIN_SHADE; c.fillRect(-3, -37, 6, 4)
    romanHelmet(c, -42)
    c.fillStyle = '#7a5636'; c.beginPath(); c.moveTo(-8, -44); c.quadraticCurveTo(0, -56, 8, -44); c.lineTo(10, -32); c.lineTo(-10, -32); c.closePath(); c.fill()   // a wolf skin over the helmet, as Polybius describes
    c.fillStyle = '#5e4128'; c.beginPath(); c.moveTo(-6, -50); c.lineTo(-4, -57); c.lineTo(-1, -51); c.fill(); c.beginPath(); c.moveTo(6, -50); c.lineTo(4, -57); c.lineTo(1, -51); c.fill()
  },
  cornicen(c, u) {
    shadow(c, 13, 4); romanLegs(c)
    c.fillStyle = '#a8392f'; rr(c, -10, -34, 20, 22, 5); c.fill(); c.fillStyle = '#5a3a22'; c.fillRect(-10, -19, 20, 2.5)
    c.strokeStyle = '#d4a63a'; c.lineWidth = 3.4; c.beginPath(); c.arc(2, -36, 15, -0.3, Math.PI * 1.55); c.stroke()   // the cornu, a great bronze horn curled round the body
    c.fillStyle = '#d4a63a'; c.beginPath(); c.ellipse(16, -42, 4, 6.5, 0.3, 0, TAU); c.fill()   // its bell
    line(c, -6, -50, 4, -38, '#6b4a2b', 2)
    romanHelmet(c, -42)
    if (u.anim > 0) { c.strokeStyle = `rgba(251, 243, 228, ${Math.min(1, u.anim)})`; c.lineWidth = 2; for (const r of [8, 14, 20]) { c.beginPath(); c.arc(16, -42, r, -0.9, 0.9); c.stroke() } }
  },
  maniple(c, u, T) {
    if (u.band || u.legionLook) return drawLegionMan(c, u, T)   // a maniple of a Legion card has its own look
    line(c, -26, 0, -26, -78, '#5a3a22', 2.2)   // the maniple's standard, the signum, topped by a laurel wreath
    c.fillStyle = '#c9a24a'; for (const y of [-68, -60]) { c.beginPath(); c.arc(-26, y, 3.6, 0, TAU); c.fill() }
    c.strokeStyle = '#3f8a3a'; c.lineWidth = 3; c.beginPath(); c.arc(-26, -85, 6.5, 0, TAU); c.stroke()
    c.fillStyle = '#5fae4f'; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.beginPath(); c.ellipse(-26 + Math.cos(a) * 6.5, -85 + Math.sin(a) * 6.5, 2.6, 1.4, a + 1.2, 0, TAU); c.fill() }
    DRAW_UNIT.princeps(c, u, T, '#4fae5a')   // green plume and shield trim: not to be mistaken for the princeps
  },
  torch(c, u, T) {
    shadow(c, 12, 4); romanLegs(c)
    c.fillStyle = '#a8392f'; rr(c, -9.5, -33, 19, 21, 5); c.fill(); c.fillStyle = '#5a3a22'; c.fillRect(-9.5, -19, 19, 2.5)
    line(c, 8, -30, 12, -46, SKIN, 4); line(c, 12, -40, 14, -62, '#5a3a22', 2.6)
    const fl = Math.sin(T * 20) * 2
    c.fillStyle = '#e0a63a'; c.beginPath(); c.ellipse(14, -68 + fl * 0.3, 5, 9, 0, 0, TAU); c.fill()
    c.fillStyle = '#d4392d'; c.beginPath(); c.ellipse(14, -66, 3, 5.5, 0, 0, TAU); c.fill()
    romanHelmet(c, -42)
  },
  cart(c, u) {
    shadow(c, 25, 5)
    if (u.anim > 0) { const g = c.createRadialGradient(0, -24, 2, 0, -24, 34); g.addColorStop(0, `rgba(240, 200, 90, ${u.anim})`); g.addColorStop(1, 'rgba(240, 200, 90, 0)'); c.fillStyle = g; c.beginPath(); c.arc(0, -24, 34, 0, TAU); c.fill() }
    line(c, -5, -28, -4, -46, '#6b4a2b', 2.4); line(c, 5, -28, 4, -46, '#6b4a2b', 2.4); line(c, -6, -44, 6, -44, '#6b4a2b', 2)
    c.fillStyle = '#3f2a16'; c.beginPath(); c.ellipse(-22, -10, 4.5, 10, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(22, -10, 4.5, 10, 0, 0, TAU); c.fill()
    c.fillStyle = '#8a6236'; rr(c, -20, -27, 40, 19, 3); c.fill()
    c.strokeStyle = '#6b4a2b'; c.lineWidth = 1; for (const y of [-21, -15]) { c.beginPath(); c.moveTo(-19, y); c.lineTo(19, y); c.stroke() }
    for (const [x, y] of [[-11, -29], [11, -29], [0, -33]]) {
      c.fillStyle = '#e9dcc0'; c.beginPath(); c.ellipse(x, y, 7.5, 6.5, 0, 0, TAU); c.fill()
      c.strokeStyle = '#b8a47e'; c.lineWidth = 1; c.stroke(); line(c, x - 2, y - 6, x + 2, y - 6, '#8a6a44', 1.6)
    }
  },
  sudes(c, u) {   // a row of sharpened stakes, leaning toward the enemy
    shadow(c, 24, 4)
    for (let i = 0; i < 5; i++) { const x = -20 + i * 10; c.fillStyle = '#7a5636'; c.beginPath(); c.moveTo(x - 3, -2); c.lineTo(x + 4, -2); c.lineTo(x + 2, -34); c.fill(); c.fillStyle = '#d9c89a'; c.beginPath(); c.moveTo(x - 0.5, -30); c.lineTo(x + 3, -30); c.lineTo(x + 2, -36); c.fill() }
    line(c, -24, -14, 24, -14, '#5a3a22', 2.4)   // the binding rail
  },
  caltrops(c, u, T) {
    if (!u.armed) {
      c.fillStyle = '#8a6a44'; c.beginPath(); c.ellipse(0, -5, 15, 5.5, 0, 0, TAU); c.fill()
      c.fillStyle = '#6b4a2b'; c.beginPath(); c.ellipse(0, -6, 9, 3, 0, 0, TAU); c.fill()
      c.strokeStyle = 'rgba(251, 243, 228, .85)'; c.lineWidth = 2.2; c.beginPath(); c.ellipse(0, -5, 19, 8, 0, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - u.arm / UNITS.caltrops.armTime)); c.stroke()
      return
    }
    for (const [x, y] of [[-10, -3], [2, -6], [11, -2], [-3, 1], [7, 3]]) {
      c.strokeStyle = '#3b3f46'; c.lineWidth = 1.8
      c.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 4.5, y + Math.sin(a) * 2.6 - (i === 1 ? 3 : 0)) } c.stroke()
    }
    if (Math.sin(T * 3) > 0.85) { c.fillStyle = 'rgba(255, 255, 255, .9)'; c.beginPath(); c.arc(2, -8, 1.6, 0, TAU); c.fill() }
  },
}
function drawPig(c, T, running) {
  const b = running ? -Math.abs(Math.sin(T * 18)) * 3 : 0
  shadow(c, 13, 4)
  c.fillStyle = '#d48f85'
  for (const x of [-7, 7]) c.fillRect(x - 2, -8 + (running ? Math.sin(T * 18 + x) * 2 : 0), 4, 8)
  c.fillStyle = '#e8a59a'; c.strokeStyle = '#c9837a'; c.lineWidth = 1.2
  c.beginPath(); c.ellipse(0, -15 + b, 12, 9, 0, 0, TAU); c.fill(); c.stroke()
  // seen from behind: ears and a curly tail
  c.fillStyle = '#d48f85'
  c.beginPath(); c.moveTo(-7, -21 + b); c.lineTo(-9, -29 + b); c.lineTo(-3, -23 + b); c.fill()
  c.beginPath(); c.moveTo(7, -21 + b); c.lineTo(9, -29 + b); c.lineTo(3, -23 + b); c.fill()
  c.strokeStyle = '#b8726a'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, -9 + b, 2.5, 0, Math.PI * 1.6); c.stroke()
  if (running) { c.strokeStyle = 'rgba(251, 243, 228, .9)'; c.lineWidth = 1.5; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 14, -27 + b); c.lineTo(s * 19, -31 + b); c.moveTo(s * 15, -21 + b); c.lineTo(s * 21, -22 + b); c.stroke() } }
}
const FOE_LOOK = {
  warrior:    { tunic: '#6b7a4a', head: 'hair', weapon: 'axe', shield: 'oval' },
  chief:      { tunic: '#7a4a5e', head: 'chief', weapon: 'axe', shield: 'oval', banner: true },
  shield:     { tunic: '#4d5a6a', head: 'helmet', weapon: 'spear', shield: 'round' },
  raider:     { tunic: '#a07a3a', head: 'hair', weapon: 'javelin', fast: true },
  archer:     { tunic: '#7a3a2e', head: 'etruscan', weapon: 'bow' },
  samnite:    { tunic: '#d8cfb8', head: 'samnite', weapon: 'spear', shield: 'long', discs: true },
  linen:      { tunic: '#f4efe2', head: 'samnite', weapon: 'sword', shield: 'long', discs: true, white: true },
  phalangite: { tunic: '#8a3a3a', head: 'macedon', weapon: 'sarissa', shield: 'round' },
  pikeman:    { tunic: '#a33a2a', head: 'macedon', weapon: 'pike', shield: 'round' },
  gaul:       { tunic: '#d7a27a', head: 'gaul', weapon: 'sword', shield: 'oval', fast: true },
  brennus:    { tunic: '#8a3b2a', head: 'chief', weapon: 'sword', shield: 'oval', banner: true },
  african:    { tunic: '#8d939a', head: 'helmet', weapon: 'spear', shield: 'round' },
  veteran:    { tunic: '#6a2f6e', head: 'chief', weapon: 'spear', shield: 'round' },
  balearic:   { tunic: '#e9e1cf', head: 'hair', weapon: 'sling' },
  thracian:   { tunic: '#5f7f8f', head: 'thracian', weapon: 'javelin', fast: true },
  bowman:     { tunic: '#6a2f6e', head: 'hair', weapon: 'bow' },
  slingarcher:{ tunic: '#c9a24a', head: 'hair', weapon: 'bow' },
  cheruscan:  { tunic: '#4a5a32', head: 'hair', weapon: 'spear', shield: 'long' },
  arminius:   { tunic: '#6a2f2e', head: 'chief', weapon: 'sword', shield: 'oval', banner: true, big: 1.35 },
  briton:     { tunic: '#3f5f9a', head: 'gaul', weapon: 'sword', shield: 'oval', fast: true },
  zealot:     { tunic: '#e9e1cf', head: 'hair', weapon: 'sica', fast: true },
  dacian:     { tunic: '#7a6a8a', head: 'hair', weapon: 'sica' },
  draco:      { tunic: '#5a4a6a', head: 'chief', weapon: 'sica', banner: true },
  praetorian: { tunic: '#5a2a5a', head: 'roman', weapon: 'sword', shield: 'scutum' },
  goth:       { tunic: '#8a6a4a', head: 'hair', weapon: 'spear', shield: 'round' },
  ostrogoth:  { tunic: '#6a5a3a', head: 'helmet', weapon: 'axe', shield: 'round' },
  german:     { tunic: '#5a6a3a', head: 'hair', weapon: 'spear', shield: 'oval' },
  ambusher:   { tunic: '#4a5a32', head: 'hair', weapon: 'axe', fast: true },
  stonethrower: { tunic: '#5a6a3a', head: 'hair', weapon: 'sling' },
  teuton:     { tunic: '#7a6a4a', head: 'gaul', weapon: 'axe', shield: 'oval' },
  ambron:     { tunic: '#9a7a4a', head: 'gaul', weapon: 'spear', fast: true },
  lucanian:   { tunic: '#c9b48a', head: 'helmet', weapon: 'spear', shield: 'round' },
  murmillo:   { tunic: '#d9c89a', head: 'murmillo', weapon: 'sword', shield: 'long' },
  retiarius:  { tunic: '#d9c89a', head: 'hair', weapon: 'trident' },
  slave:      { tunic: '#9a8a70', head: 'hair', weapon: 'javelin', fast: true },
  spartacus:  { tunic: '#6a2f6e', head: 'thraex', weapon: 'sica', shield: 'small', big: 1.45 },
  maxarcher:  { tunic: '#2f5a3a', head: 'hair', weapon: 'bow' },
  maxlegion:  { tunic: '#2f5a3a', head: 'roman', weapon: 'sword', shield: 'scutum', shieldCol: '#24472e' },
  maxentian:  { tunic: '#2f5a3a', head: 'roman', weapon: 'sword', shield: 'scutum', shieldCol: '#2f5a3a' },
  pompeian:   { tunic: '#2e4c86', head: 'roman', weapon: 'sword', shield: 'scutum', shieldCol: '#2e4c86' },   // Pompey's side in blue, ours in red
  albinian:   { tunic: '#8a6a2a', head: 'roman', weapon: 'sword', shield: 'scutum', shieldCol: '#c9a03a' },   // Albinus's side in yellow, ours in red
  albarcher:  { tunic: '#8a6a2a', head: 'hair', weapon: 'bow' },
  alblegate:  { tunic: '#6a4a1a', head: 'roman', weapon: 'sword', shield: 'scutum', shieldCol: '#c9a03a', banner: true, big: 1.15 },
  legate:     { tunic: '#1f3766', head: 'roman', weapon: 'sword', shield: 'scutum', shieldCol: '#2e4c86', banner: true, big: 1.15 },
  militia:    { tunic: '#b8864e', head: 'hair', weapon: 'axe' },
  volunteer:  { tunic: '#9a8a70', head: 'hair', weapon: 'javelin', fast: true },
}
function drawFireWall(c, f, T) {   // a wall of logs lashed together and set alight, pushed by three warriors behind it
  c.scale(1.25, 1.25); shadow(c, 32, 6)
  for (const [i, x] of [-18, 0, 18].entries()) {   // the pushers, heads down, leaning into it
    const b = f.eating ? 0 : Math.abs(Math.sin(f.phase * 7 + i)) * -1.6
    c.fillStyle = '#4a5a32'; c.fillRect(x - 6, -46 + b, 12, 14)
    c.fillStyle = SKIN; c.beginPath(); c.arc(x, -50 + b, 5, 0, TAU); c.fill()
    c.fillStyle = '#8a6a3a'; c.beginPath(); c.arc(x, -51.5 + b, 5.3, Math.PI, TAU); c.fill()
  }
  for (let i = 0; i < 6; i++) { const h = i % 2 ? 41 : 37; c.fillStyle = i % 2 ? '#6b4a2b' : '#7d5733'; c.fillRect(-30 + i * 10, -h, 10, h); c.strokeStyle = '#3f2a16'; c.lineWidth = 1; c.strokeRect(-30 + i * 10, -h, 10, h); c.fillStyle = '#2b1d12'; c.beginPath(); c.ellipse(-25 + i * 10, -h, 5, 2, 0, 0, TAU); c.fill() }   // the logs
  line(c, -31, -27, 31, -27, '#3a2a1a', 2); line(c, -31, -11, 31, -11, '#3a2a1a', 2)   // ropes
  c.fillStyle = 'rgba(30, 20, 14, .35)'; c.fillRect(-30, -18, 60, 18)   // charred at the foot
  for (let i = 0; i < 4; i++) {   // flames along the top and licking the face
    const x = -27 + i * 18, fl = Math.sin(T * 10 + i * 1.7) * 4, top = -40
    c.fillStyle = 'rgba(224, 110, 36, .92)'; c.beginPath(); c.moveTo(x - 7, top + 6); c.quadraticCurveTo(x - 2, top - 14 - fl, x, top - 22 - fl); c.quadraticCurveTo(x + 4, top - 10, x + 7, top + 6); c.fill()
    c.fillStyle = 'rgba(252, 214, 92, .95)'; c.beginPath(); c.moveTo(x - 3.5, top + 4); c.quadraticCurveTo(x, top - 8 - fl, x, top - 12 - fl); c.quadraticCurveTo(x + 2, top - 5, x + 3.5, top + 4); c.fill()
  }
  for (const x of [-15, 12]) { const fl = Math.sin(T * 12 + x) * 2; c.fillStyle = 'rgba(232, 128, 44, .85)'; c.beginPath(); c.moveTo(x - 4, -14); c.quadraticCurveTo(x, -26 - fl, x + 4, -14); c.fill() }
}
function drawTemple(c, x, yb, fires, gone, now, name, need = 4) {   // Herod's Temple on its platform: white stone, gold on the front; fires catch as vanguards reach it, then it burns
  const w = cell * 1.5, h = cell * 0.95
  c.fillStyle = '#b8a888'; c.fillRect(x - w / 2, yb - cell * 0.16, w, cell * 0.16)   // the great platform
  c.fillStyle = gone ? '#3a332c' : '#efe8d8'; c.fillRect(x - w * 0.36, yb - cell * 0.16 - h * 0.62, w * 0.72, h * 0.62)   // the sanctuary
  c.fillStyle = gone ? '#2e2822' : '#f5efe2'; c.fillRect(x - w * 0.2, yb - cell * 0.16 - h, w * 0.4, h)   // the tall porch at the front
  c.fillStyle = gone ? '#1b1715' : '#e0b84a'; c.fillRect(x - w * 0.2, yb - cell * 0.16 - h, w * 0.4, cell * 0.06); c.fillRect(x - w * 0.36, yb - cell * 0.16 - h * 0.62, w * 0.72, cell * 0.04)   // gold along the tops
  if (!gone) { c.fillStyle = '#e0b84a'; for (let i = 0; i < 7; i++) c.fillRect(x - w * 0.19 + i * w * 0.062, yb - cell * 0.16 - h - cell * 0.06, 1.5, cell * 0.06) }   // the gilded spikes on the roof
  c.fillStyle = gone ? '#120f0d' : '#5a4630'; c.fillRect(x - w * 0.07, yb - cell * 0.16 - h * 0.6, w * 0.14, h * 0.6)   // the great doorway
  if (!gone) { c.fillStyle = '#e0b84a'; c.fillRect(x - w * 0.09, yb - cell * 0.16 - h * 0.66, w * 0.18, cell * 0.03) }   // the golden vine over the door
  const n = gone ? 6 : fires
  for (let f = 0; f < n; f++) {   // the fires: one for each vanguard who got there, everywhere once it burns
    const fx = x + (f - (n - 1) / 2) * w * 0.15, base = yb - cell * 0.16 - (gone ? 0 : h * 0.3), fh = cell * (gone ? 0.9 : 0.45) * (0.85 + 0.2 * Math.sin(now * 9 + f * 2))
    c.fillStyle = 'rgba(214, 72, 22, .9)'; c.beginPath(); c.moveTo(fx - cell * 0.07, base); c.quadraticCurveTo(fx, base - fh * 1.3, fx + cell * 0.07, base); c.fill()
    c.fillStyle = 'rgba(255, 196, 60, .95)'; c.beginPath(); c.moveTo(fx - cell * 0.035, base); c.quadraticCurveTo(fx, base - fh * 0.8, fx + cell * 0.035, base); c.fill()
    const ph = (now * 0.4 + f / n) % 1; c.fillStyle = `rgba(70, 64, 58, ${0.4 * (1 - ph)})`; c.beginPath(); c.arc(fx + ph * 10, base - fh - ph * cell, 5 + ph * 9, 0, TAU); c.fill()
  }
  const segW = cell * 0.26, gap = cell * 0.05, bw = need * segW + (need - 1) * gap, by = yb - cell * 0.16 - h - cell * 0.24   // its strength: one block per vanguard it can still take
  c.fillStyle = 'rgba(27, 23, 21, .8)'; rr(c, x - bw / 2 - 3, by - 3, bw + 6, cell * 0.12 + 6, 4); c.fill()
  for (let i = 0; i < need; i++) { c.fillStyle = i < need - Math.min(need, fires) ? '#e0b84a' : '#d9481a'; rr(c, x - bw / 2 + i * (segW + gap), by, segW, cell * 0.12, 2); c.fill() }
  const nm = LANG === 'bg' ? (HTL_BG[name] ?? name) : name
  c.font = `900 ${Math.round(8 * k + 5)}px Nunito, system-ui, sans-serif`; c.textAlign = 'center'
  const tw = c.measureText(nm).width + 8; c.fillStyle = 'rgba(27, 23, 21, .85)'; rr(c, x - tw / 2, yb + 1, tw, 10 * k + 5, 4); c.fill()
  c.fillStyle = gone ? '#9a8a7a' : '#f0c24a'; c.fillText(nm, x, yb + 8 * k + 4)
}
function drawFireLog(c, f, T) {   // a burning tree trunk rolling down the slope, across the lane
  const a = f.y * 3.2, L = 30, R = 9
  c.fillStyle = 'rgba(0, 0, 0, .25)'; c.beginPath(); c.ellipse(2, 2, L * 1.05, 5, 0, 0, TAU); c.fill()
  c.fillStyle = '#5a3a22'; c.fillRect(-L, -2 * R, 2 * L, 2 * R)   // the trunk, seen from above as it rolls toward us
  c.strokeStyle = 'rgba(30, 20, 12, .6)'; c.lineWidth = 1.5; for (let i = 0; i < 4; i++) { const yy = -R + Math.sin(a + i * 1.6) * R * 0.8; c.beginPath(); c.moveTo(-L, yy - R); c.lineTo(L, yy - R); c.stroke() }   // bark lines turning as it rolls
  c.fillStyle = '#c9a26a'; for (const x of [-L, L]) { c.beginPath(); c.ellipse(x, -R, 3, R, 0, 0, TAU); c.fill() }   // the cut ends
  for (let i = 0; i < 5; i++) {   // flames along it
    const x = -L + 6 + i * (2 * L - 12) / 4, fl = Math.sin(T * 11 + i * 1.9) * 3
    c.fillStyle = 'rgba(224, 110, 36, .92)'; c.beginPath(); c.moveTo(x - 6, -2 * R); c.quadraticCurveTo(x, -2 * R - 18 - fl, x + 6, -2 * R); c.fill()
    c.fillStyle = 'rgba(252, 214, 92, .95)'; c.beginPath(); c.moveTo(x - 3, -2 * R); c.quadraticCurveTo(x, -2 * R - 10 - fl, x + 3, -2 * R); c.fill()
  }
}
function drawBoulder(c, f) {   // a great rock rolling down the road, turning as it comes, cracking as it is hit
  const R = 30, a = f.y * 2.6, hurt = 1 - f.hp / f.max
  c.fillStyle = 'rgba(0, 0, 0, .25)'; c.beginPath(); c.ellipse(4, 2, R * 1.05, R * 0.32, 0, 0, TAU); c.fill()
  c.save(); c.translate(0, -R * 0.95)
  c.fillStyle = '#857a68'; c.beginPath(); for (let i = 0; i < 12; i++) { const t = i / 12 * TAU, r = R * (0.92 + 0.08 * Math.sin(i * 2.3)); c[i ? 'lineTo' : 'moveTo'](Math.cos(t) * r, Math.sin(t) * r) } c.closePath(); c.fill()
  c.fillStyle = 'rgba(40, 34, 26, .3)'; c.beginPath(); c.arc(R * 0.18, R * 0.2, R * 0.82, 0, TAU); c.fill()   // its shaded side
  c.fillStyle = 'rgba(255, 245, 220, .18)'; c.beginPath(); c.arc(-R * 0.35, -R * 0.35, R * 0.35, 0, TAU); c.fill()
  c.rotate(a); c.strokeStyle = 'rgba(50, 42, 32, .55)'; c.lineWidth = 2
  for (let i = 0; i < 3; i++) { const t = i * 2.1; c.beginPath(); c.moveTo(Math.cos(t) * R * 0.2, Math.sin(t) * R * 0.2); c.lineTo(Math.cos(t + 0.4) * R * 0.75, Math.sin(t + 0.4) * R * 0.75); c.stroke() }   // markings that turn as it rolls
  if (hurt > 0.3) { c.strokeStyle = 'rgba(30, 24, 18, .8)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-R * 0.6, -R * 0.1); c.lineTo(-R * 0.1, R * 0.1); c.lineTo(R * 0.2, -R * 0.4); if (hurt > 0.6) { c.moveTo(0, R * 0.7); c.lineTo(R * 0.1, R * 0.1); c.lineTo(R * 0.6, R * 0.3) } c.stroke() }   // cracks as it is hit
  c.restore()
}
function drawWagon(c, T, fire) {   // a Teutonic wagon with a hide cover; fire 0..1 = how far the flames have taken it
  c.fillStyle = '#3f2a16'; for (const x of [-15, 15]) { c.beginPath(); c.arc(x, -6, 7, 0, TAU); c.fill() }
  c.fillStyle = '#6b4a2b'; c.fillRect(-22, -22, 44, 14); c.fillStyle = '#5a3a22'; c.fillRect(-22, -26, 44, 4)
  if (fire < 1) { c.fillStyle = '#d9c89a'; c.beginPath(); c.ellipse(0, -26, 20, 11, 0, Math.PI, 0); c.fill() }   // the cover, until it burns
  if (fire > 0) for (let i = 0; i < 4; i++) { const fx = -15 + i * 10, fh = (18 + 8 * Math.sin(T * 11 + i * 1.7)) * fire
    c.fillStyle = 'rgba(214, 72, 22, .92)'; c.beginPath(); c.moveTo(fx - 6, -24); c.quadraticCurveTo(fx, -24 - fh * 1.6, fx + 6, -24); c.fill()
    c.fillStyle = 'rgba(255, 196, 60, .95)'; c.beginPath(); c.moveTo(fx - 3, -24); c.quadraticCurveTo(fx, -24 - fh, fx + 3, -24); c.fill() }
}
function drawFoe(c, f, T) {
  if (FOES[f.type]?.target) { const pl = 1 + Math.sin(T * 4) * 0.08; c.save(); c.strokeStyle = 'rgba(224, 184, 74, .9)'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, -36, 30 * pl, 44 * pl, 0, 0, TAU); c.stroke(); c.restore() }   // Antony's and Cleopatra's flagships: the targets, ringed in gold
  if (FOES[f.type]?.fan) {   // Decebalus's war machine: a broad frame with five bolts fanned out, and a Dacian dragon standard
    c.save(); c.scale(1.35, 1.35); c.translate(0, -22); c.scale(1, -1); c.translate(0, 22); DRAW_UNIT.scorpio(c, { anim: f.anim }, T); c.restore()
    c.fillStyle = '#5a3a22'; c.fillRect(-26, -10, 52, 5)
    for (let i = -2; i <= 2; i++) { line(c, i * 8, -6, i * 13, 12, '#4a3420', 2.2); line(c, i * 13, 12, i * 14.5, 18, '#cfd4d8', 2) }   // the bolts, ready to fly
    line(c, -22, -6, -22, -48, '#5a3a22', 1.8); c.fillStyle = '#b8c0c8'; c.beginPath(); c.arc(-22, -50, 4.5, 0, TAU); c.fill(); c.fillStyle = '#7a3a6a'; c.beginPath(); c.moveTo(-18, -50); c.quadraticCurveTo(-6, -48 + Math.sin(T * 6) * 3, 4, -44 + Math.sin(T * 5) * 3); c.lineTo(-18, -45); c.fill()   // the draco: a metal wolf-dragon head and a cloth tail
    return
  }
  if (FOES[f.type]?.log) return drawFireLog(c, f, T)
  if (FOES[f.type]?.bolt) {   // Pompey's scorpion: the same machine as ours, turned to shoot down the field, with a blue pennant
    c.save(); c.translate(0, -22); c.scale(1, -1); c.translate(0, 22); DRAW_UNIT.scorpio(c, { anim: f.anim }, T); c.restore()
    line(c, 13, -4, 13, -36, '#5a3a22', 1.6); c.fillStyle = '#2e4c86'; c.beginPath(); c.moveTo(13, -36); c.lineTo(25, -32 + Math.sin(T * 4) * 1.5); c.lineTo(13, -28); c.fill(); return
  }
  if (FOES[f.type]?.wagon) { shadow(c, 22, 5); drawWagon(c, T, 1); return }
  if (FOES[f.type]?.boulder) return drawBoulder(c, f)
  if (FOES[f.type]?.firewall) return drawFireWall(c, f, T)   // a wagon in flames, rolling down
  if (FOES[f.type]?.engine) {   // Carthage's catapult, with a purple pennant
    c.save(); c.scale(1.15, 1.15); DRAW_UNIT.onager(c, { anim: f.anim }, T)
    line(c, 16, -6, 16, -40, '#5a3a22', 1.8); c.fillStyle = '#6a2f6e'; c.beginPath(); c.moveTo(16, -40); c.lineTo(30, -35 + Math.sin(T * 4) * 1.5); c.lineTo(16, -30); c.fill(); c.restore(); return
  }
  if (FOES[f.type]?.deity) return drawDeity(c, f.type, T, true, { walk: f.eating ? 0 : Math.sin(f.phase * 7) * 1.5, tag: f.tag })
  if (FOES[f.type]?.ship) return drawShip(c, FOES[f.type].ship, T, true, f)
  if (FOES[f.type]?.camel) return drawCamel(c, f, T)
  if (FOES[f.type]?.mounted) return drawRider(c, f, f.type)
  if (FOES[f.type]?.elephant) return drawElephant(c, f, T, false, f.type === 'charger')
  if (f.type === 'calf') { c.save(); c.scale(0.55, 0.55); drawElephant(c, f, T, true); c.restore(); return }
  const L = FOE_LOOK[f.type] ?? FOE_LOOK.warrior
  if (L.big) c.scale(L.big, L.big)   // a leader stands out
  const walk = f.eating || f.jump || f.shooting ? 0 : Math.sin(f.phase * (L.fast ? 12 : 7)), bob = Math.abs(walk) * -1.2
  const chop = f.eating ? Math.sin(f.phase * 10) : -0.4
  shadow(c, 13, 4)
  if (L.banner) {   // the war chief carries the standard
    line(c, 13, -6, 13, -80, '#5a3a22', 2.2)
    c.fillStyle = L.shieldCol ?? '#d4392d'; c.beginPath(); c.moveTo(13, -80); c.lineTo(33, -76 + Math.sin(T * 6) * 2); c.lineTo(13, -66); c.fill()   // Pompey's legate: his side's blue
    c.fillStyle = '#e0a63a'; c.beginPath(); c.arc(19, -73, 2.6, 0, TAU); c.fill()
  }
  if (L.weapon === 'trident') { line(c, -13, -18, -15, -72, '#6b4a2b', 2); for (const dx of [-4, 0, 4]) line(c, -15 + dx, -70, -15 + dx * 1.2, -80, '#cfd4d8', 1.6); c.strokeStyle = 'rgba(230, 220, 190, .9)'; c.lineWidth = 1; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(6 + i * 3, -38); c.lineTo(10 + i * 3, -14); c.stroke(); c.beginPath(); c.moveTo(2, -30 + i * 4); c.lineTo(17, -30 + i * 4); c.stroke() } }   // trident and net
  if (L.weapon === 'pike') { line(c, -12, -30, -5, 26, '#6b4a2b', 2.6); line(c, -5.4, 22, -4.2, 33, '#cfd4d8', 2.2) }   // the long pike, lowered at the enemy
  if (L.weapon === 'sarissa') { line(c, -12, -6, -14, -102, '#6b4a2b', 2.4); line(c, -13.8, -96, -14.2, -109, '#cfd4d8', 2) }   // the long pike, held upright
  line(c, -4, -14, -4 + walk * 3, -1, SKIN, 4.6); line(c, 4, -14, 4 - walk * 3, -1, SKIN, 4.6)
  c.fillStyle = '#3f2a16'; c.fillRect(-7 + walk * 3, -3, 6, 3); c.fillRect(1 - walk * 3, -3, 6, 3)
  c.fillStyle = L.tunic; rr(c, -10, -34 + bob, 20, 22, 5); c.fill()
  if (L.white) { c.strokeStyle = '#c9c0aa'; c.lineWidth = 1; c.stroke() }
  if (L.discs) { c.fillStyle = '#b08a3e'; for (const [x, y] of [[-4.5, -29], [4.5, -29], [0, -21.5]]) { c.beginPath(); c.arc(x, y + bob, 3.6, 0, TAU); c.fill() } }   // the Samnite three-disc breastplate
  c.fillStyle = '#3f2a16'; c.fillRect(-10, -20 + bob, 20, 2.5)
  // weapon arm (their right, our left)
  const ax = -13 + Math.sin(chop) * 2, ay = -40 + chop * 8
  if (L.weapon === 'sling') {   // a Balearic slinger whirls his sling overhead
    const a = f.anim > 0 ? 0 : f.shooting ? T * 10 : 1.4
    line(c, -8, -30 + bob, -11, -44 + bob, SKIN, 4)
    const sx = -11 + Math.cos(a) * 9, sy = -50 + Math.sin(a) * 3.5
    line(c, -11, -44 + bob, sx, sy + bob, '#6b4a2b', 1.2); c.fillStyle = '#8a8a80'; c.beginPath(); c.arc(sx, sy + bob, 2.2, 0, TAU); c.fill()
  } else if (L.weapon === 'bow') {
    line(c, -8, -30 + bob, -12, -32 + bob, SKIN, 4)
    c.strokeStyle = '#5a3a22'; c.lineWidth = 2; c.beginPath(); c.arc(-4, -32 + bob, 12, Math.PI * 0.65, Math.PI * 1.35); c.stroke()
    c.strokeStyle = '#e9e1cf'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-9.3, -42.8 + bob); c.lineTo(f.anim > 0 ? -12 : -4, -32 + bob); c.lineTo(-9.3, -21.2 + bob); c.stroke()
    if (!(f.anim > 0)) line(c, -4, -32 + bob, -18, -32 + bob, '#3f2a16', 1.2)
  } else {
    line(c, -8, -30 + bob, ax, ay + 8, SKIN, 4.2)
    if (L.weapon === 'axe') { line(c, ax, ay + 12, ax + 1, ay - 6, '#6b4a2b', 2.2); c.fillStyle = '#9aa3aa'; c.beginPath(); c.moveTo(ax + 1, ay - 6); c.lineTo(ax - 6, ay - 9); c.lineTo(ax - 5, ay - 1); c.closePath(); c.fill() }
    if (L.weapon === 'spear') { line(c, ax, ay + 18, ax - 2, ay - 22, '#6b4a2b', 2.2); line(c, ax - 1.8, ay - 18, ax - 2.2, ay - 28, '#cfd4d8', 1.8) }
    if (L.weapon === 'javelin') { line(c, ax, ay + 10, ax - 1, ay - 14, '#6b4a2b', 1.8); line(c, ax - 0.9, ay - 11, ax - 1.1, ay - 18, '#cfd4d8', 1.5) }
    if (L.weapon === 'sica') { c.strokeStyle = '#cfd4d8'; c.lineWidth = 2.6; c.beginPath(); c.arc(ax + 6, ay - 2, 8, Math.PI * 0.9, Math.PI * 1.55); c.stroke() }   // the Thracian curved sword
    if (L.weapon === 'sword') { line(c, ax, ay + 5, ax - 1, ay - 9, '#cfd4d8', 2.6); line(c, ax - 3, ay + 4, ax + 3, ay + 4, '#8a6a2a', 1.6) }
  }
  // head, facing us
  c.fillStyle = SKIN; c.beginPath(); c.arc(0, -42 + bob, 8, 0, TAU); c.fill()
  c.fillStyle = INK; c.fillRect(-4, -43 + bob, 2, 2); c.fillRect(2, -43 + bob, 2, 2)
  line(c, -5, -46 + bob, -1.5, -45 + bob, INK, 1.3); line(c, 5, -46 + bob, 1.5, -45 + bob, INK, 1.3)
  if (f.dir < 0) { c.fillStyle = L.head === 'gaul' ? '#d9b25a' : '#4a3020'; c.beginPath(); c.arc(0, -42 + bob, 8.2, 0, TAU); c.fill() }   // walking away from us: the back of the head
  const helmet = () => { c.fillStyle = '#b08a3e'; c.beginPath(); c.arc(0, -44 + bob, 8.8, Math.PI, 0); c.fill() }
  if (L.head === 'hair') { c.fillStyle = '#5a3a22'; c.beginPath(); c.arc(0, -46 + bob, 8.5, Math.PI * 1.05, Math.PI * 1.95); c.fill(); c.beginPath(); c.arc(0, -38 + bob, 6, 0.15, Math.PI - 0.15); c.fill() }
  if (L.head === 'helmet' || L.head === 'chief') { helmet(); c.fillRect(-8.8, -45 + bob, 3, 8); c.fillRect(5.8, -45 + bob, 3, 8) }
  if (L.head === 'chief') { c.fillStyle = '#d4392d'; rr(c, -2, -60 + bob, 4, 9, 2); c.fill(); c.beginPath(); c.ellipse(0, -60 + bob, 8, 3, 0, Math.PI, 0); c.fill() }
  if (L.head === 'etruscan') { helmet(); c.fillStyle = '#8a6a2a'; rr(c, -11, -45 + bob, 22, 2.6, 1); c.fill(); c.beginPath(); c.arc(0, -53 + bob, 1.8, 0, TAU); c.fill() }
  if (L.head === 'samnite') {
    helmet(); line(c, -6, -49 + bob, -10, -63 + bob, '#e9e1cf', 2.4); line(c, 6, -49 + bob, 10, -63 + bob, '#e9e1cf', 2.4)   // Samnite helmets carried tall feathers
    if (L.white) { c.fillStyle = '#d4392d'; c.beginPath(); c.ellipse(0, -55 + bob, 2.6, 6, 0, 0, TAU); c.fill() }
  }
  if (f.tired && !f.eating) { c.fillStyle = '#9fd0f0'; for (const [x, y] of [[-11, -50], [11, -47]]) { const dy = (f.phase * 20) % 8; c.beginPath(); c.ellipse(x, y + dy + bob, 1.4, 2.2, 0, 0, TAU); c.fill() } }   // sweat: exhausted after the night march
  if (L.head === 'gaul') {   // long fair hair and a moustache
    c.fillStyle = '#d9b25a'; c.beginPath(); c.arc(0, -46 + bob, 8.8, Math.PI, 0); c.fill(); c.fillRect(-9.2, -47 + bob, 3.4, 13); c.fillRect(5.8, -47 + bob, 3.4, 13)
    line(c, -4.5, -38 + bob, 4.5, -38 + bob, '#b8913a', 2.2)
  }
  if (L.head === 'murmillo' || L.head === 'thraex') {   // a gladiator's full helmet with a grille
    c.fillStyle = '#b08a3e'; c.beginPath(); c.arc(0, -43 + bob, 9.4, 0, TAU); c.fill()
    c.strokeStyle = '#6b5326'; c.lineWidth = 1; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 2.6, -46 + bob); c.lineTo(i * 2.6, -37 + bob); c.stroke() }
    if (L.head === 'murmillo') { c.fillStyle = '#8e2b22'; c.beginPath(); c.ellipse(0, -55 + bob, 3, 7, 0, 0, TAU); c.fill() }
    else { c.strokeStyle = '#b08a3e'; c.lineWidth = 3; c.beginPath(); c.moveTo(-4, -52 + bob); c.quadraticCurveTo(2, -64 + bob, 9, -58 + bob); c.stroke() }   // the griffin crest
  }
  if (L.head === 'roman') { romanHelmet(c, -44 + bob); c.fillStyle = '#4a5a8a'; c.beginPath(); c.ellipse(0, -53 + bob, 2.6, 6, 0, 0, TAU); c.fill() }   // a Roman of the other side: a blue crest
  if (L.head === 'thracian') {   // a tall, forward-curving cap
    c.fillStyle = '#b8392d'; c.beginPath(); c.moveTo(-8.8, -44 + bob); c.quadraticCurveTo(-3, -64 + bob, 9, -58 + bob); c.quadraticCurveTo(5, -52 + bob, 8.8, -44 + bob); c.closePath(); c.fill()
  }
  if (L.head === 'macedon') {
    c.fillStyle = '#b08a3e'; c.beginPath(); c.moveTo(-8.8, -44 + bob); c.quadraticCurveTo(-7, -60 + bob, 5, -58 + bob); c.quadraticCurveTo(3, -52 + bob, 8.8, -44 + bob); c.closePath(); c.fill()
    c.fillRect(-8.8, -45 + bob, 3, 8); c.fillRect(5.8, -45 + bob, 3, 8)
  }
  // shields
  if (L.shield === 'round' && f.shield > 0) {
    c.fillStyle = '#b08a3e'; c.strokeStyle = '#6b5326'; c.lineWidth = 2; c.beginPath(); c.arc(3, -25 + bob, 15, 0, TAU); c.fill(); c.stroke()
    c.strokeStyle = '#8a6a2a'; c.lineWidth = 1.2; c.beginPath(); c.arc(3, -25 + bob, 10, 0, TAU); c.stroke()
    c.fillStyle = '#6b5326'; c.beginPath(); c.arc(3, -25 + bob, 3, 0, TAU); c.fill()
    const r = f.shield / f.shieldMax
    if (r < 0.66) { line(c, -6, -33 + bob, 1, -26 + bob, '#3f2a16', 1.4); line(c, 1, -26 + bob, -2, -18 + bob, '#3f2a16', 1.2) }
    if (r < 0.33) { line(c, 12, -32 + bob, 6, -24 + bob, '#3f2a16', 1.4); line(c, 6, -24 + bob, 11, -15 + bob, '#3f2a16', 1.2) }
  }
  if (L.shield === 'small') { c.fillStyle = '#c9a24a'; c.strokeStyle = '#6b5326'; c.lineWidth = 1.2; rr(c, 4, -34 + bob, 11, 13, 2); c.fill(); c.stroke() }
  if (L.shield === 'scutum') { c.fillStyle = f.shield > 0 ? L.shieldCol ?? '#8e2b22' : '#6b4a2b'; c.strokeStyle = L.shieldCol ? '#c9a24a' : '#4a5a8a'; c.lineWidth = 1.6; rr(c, 4, -40 + bob, 13, 30, 4); c.fill(); c.stroke(); c.fillStyle = '#c9a24a'; c.beginPath(); c.arc(10.5, -25 + bob, 2.6, 0, TAU); c.fill() }
  if (L.shield === 'oval') { c.fillStyle = '#6b4a2b'; c.strokeStyle = '#3f2a16'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(10, -25 + bob, 6, 9, 0, 0, TAU); c.fill(); c.stroke() }
  if (L.shield === 'long') { c.fillStyle = L.white ? '#e9e1cf' : '#c9a86a'; c.strokeStyle = '#5a3a22'; c.lineWidth = 1.4; rr(c, 4, -40 + bob, 13, 30, [7, 7, 3, 3]); c.fill(); c.stroke(); line(c, 10.5, -37 + bob, 10.5, -13 + bob, '#8a6a44', 1.2) }
}
function drawChariot(c, f) {   // a British war chariot: two ponies, a light car, a warrior with spears
  const g = f.jump ? 0 : Math.sin(f.phase * 13)
  shadow(c, 18, 5)
  if (f.jump) c.translate(0, -Math.sin(f.jump.t * Math.PI) * 22)
  for (const dx of [-7, 7]) { c.fillStyle = '#6a4a2a'; c.beginPath(); c.ellipse(dx, 8 + g, 5, 9, 0, 0, TAU); c.fill(); c.fillStyle = '#4a3420'; c.beginPath(); c.ellipse(dx, 1 + g, 3.5, 4, 0, 0, TAU); c.fill() }   // the ponies, running ahead
  c.strokeStyle = '#3f2a16'; c.lineWidth = 2.4; for (const dx of [-15, 15]) { c.beginPath(); c.arc(dx, -12, 7.5, 0, TAU); c.stroke(); line(c, dx, -19.5, dx, -4.5, '#3f2a16', 1.2) }   // the wheels
  c.fillStyle = '#8a6a3a'; rr(c, -14, -24, 28, 10, 3); c.fill()
  c.fillStyle = '#3f5f9a'; rr(c, -7, -42, 14, 18, 4); c.fill()
  c.fillStyle = SKIN; c.beginPath(); c.arc(0, -48, 6.5, 0, TAU); c.fill(); c.fillStyle = '#c9783a'; c.beginPath(); c.arc(0, -50, 7, Math.PI, 0); c.fill()
  line(c, 8, -40, 10, -66, '#6b4a2b', 2); line(c, 9.8, -62, 10.2, -71, '#cfd4d8', 1.6)
}
function drawCamel(c, f, T) {   // Queen Zenobia on her camel, in purple, with a gold diadem; seen from the front as she comes, from behind as she flees
  c.scale(1.25, 1.25)
  const g = Math.sin(f.phase * 9), back = f.fleeing
  shadow(c, 18, 6)
  c.strokeStyle = '#a07a48'; c.lineWidth = 4; for (const [x, d] of [[-9, 1], [-3, -1], [3, 1], [9, -1]]) { c.beginPath(); c.moveTo(x, -26); c.lineTo(x + g * 2 * d, 0); c.stroke() }   // long legs
  c.fillStyle = '#c99a5e'; c.beginPath(); c.ellipse(0, -32, 15, 9, 0, 0, TAU); c.fill()   // body
  c.beginPath(); c.ellipse(0, -42, 8, 7, 0, Math.PI, 0); c.fill()   // the hump
  if (!back) { c.strokeStyle = '#c99a5e'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, -30); c.quadraticCurveTo(0, -12, 0, -16); c.stroke(); c.fillStyle = '#b8884e'; c.beginPath(); c.ellipse(0, -14, 5, 6, 0, 0, TAU); c.fill() }   // neck and head, coming at us
  c.fillStyle = '#7a2a7a'; c.fillRect(-9, -40, 18, 6)   // a purple saddle cloth
  c.fillStyle = '#6a2a6a'; rr(c, -7, -66, 14, 26, 4); c.fill()   // the queen's purple robe
  c.fillStyle = SKIN; c.beginPath(); c.arc(0, -72, 6.5, 0, TAU); c.fill()
  c.fillStyle = '#2a1a12'; c.beginPath(); c.arc(0, back ? -72 : -74, 6.8, Math.PI, TAU); c.fill(); if (back) c.fillRect(-6.5, -72, 13, 8)   // dark hair
  c.fillStyle = '#e0b84a'; c.fillRect(-6.5, -78, 13, 3); c.beginPath(); c.moveTo(-3, -78); c.lineTo(0, -84); c.lineTo(3, -78); c.fill()   // the diadem
  if (!back) { line(c, 8, -58, 16, -76, '#5a3a22', 2); c.fillStyle = '#cfd4d8'; c.beginPath(); c.moveTo(16, -76); c.lineTo(13, -84); c.lineTo(19, -82); c.fill() }   // her spear
}
function drawRider(c, f, kind = 'cavalry') {
  if (FOES[kind]?.chariot) return drawChariot(c, f)
  if (kind === 'attila') c.scale(1.3, 1.3)   // the king stands out
  const numidian = kind === 'numidian', parthian = kind === 'horsearcher' || kind === 'hun', armoured = kind === 'cataphract' || kind === 'clibanarius' || kind === 'ironhorse'
  const g = f.jump ? 0 : Math.sin(f.phase * (f.jumped ? 8 : 13)), sh = f.jump ? 0.6 : 1, tunic = numidian ? '#d9c89a' : parthian ? '#c9a24a' : armoured ? '#8d939a' : '#4d5a6a'
  shadow(c, 14 * sh, 5 * sh)
  if (f.jump) c.translate(0, -Math.sin(f.jump.t * Math.PI) * 26)
  line(c, -5, -18, -5 + g * 2, -2, '#4a3420', 3.6); line(c, 5, -18, 5 - g * 2, -2, '#4a3420', 3.6)
  c.fillStyle = '#7a5636'; c.beginPath(); c.ellipse(0, -24, 11, 10, 0, 0, TAU); c.fill()
  line(c, -10, -34, -12, -24, tunic, 3.6); line(c, 10, -34, 12, -24, tunic, 3.6)
  c.fillStyle = tunic; rr(c, -8, -52, 16, 19, 5); c.fill()
  if (parthian) { line(c, -9, -46, -14, -48, SKIN, 3.6); c.strokeStyle = '#5a3a22'; c.lineWidth = 2; c.beginPath(); c.arc(-11, -48, 11, Math.PI * 0.6, Math.PI * 1.4); c.stroke() }   // the composite bow
  else { line(c, -9, -46, -12, -40, SKIN, 3.6); line(c, -12, -30, -15, -82, '#6b4a2b', 2.2); line(c, -14.6, -76, -15.3, -88, '#cfd4d8', 1.8) }
  c.fillStyle = SKIN; c.beginPath(); c.arc(0, -59, 7, 0, TAU); c.fill()
  c.fillStyle = INK; c.fillRect(-3.5, -60, 2, 2); c.fillRect(1.5, -60, 2, 2)
  c.fillStyle = numidian ? '#2a1d14' : parthian ? '#e9e1cf' : armoured ? '#9aa3aa' : '#b08a3e'; c.beginPath(); c.arc(0, -61, 7.6, Math.PI, 0); c.fill()   // Numidians rode bareheaded; Parthians wore caps
  // the horse's head, closest to us
  c.fillStyle = '#4a3420'; c.beginPath(); c.moveTo(-4, -31); c.lineTo(-6, -38); c.lineTo(-1, -33); c.fill(); c.beginPath(); c.moveTo(4, -31); c.lineTo(6, -38); c.lineTo(1, -33); c.fill()
  c.fillStyle = armoured ? '#8d939a' : '#8a6440'; c.beginPath(); c.ellipse(0, -17, 6, 12, 0, 0, TAU); c.fill()
  if (armoured) { c.fillStyle = '#6d737a'; for (let y = -26; y < -8; y += 3) for (let x = -4; x <= 4; x += 3) c.fillRect(x, y, 1.4, 1.4) }   // scale armour on the horse
  c.fillStyle = '#5a3e26'; c.beginPath(); c.ellipse(0, -8, 4.5, 4, 0, 0, TAU); c.fill()
  c.fillStyle = INK; c.fillRect(-4.5, -23, 2, 2); c.fillRect(2.5, -23, 2, 2)
}
function drawElephant(c, f, T, calf = false, african = false) {
  const step = f.eating ? Math.sin(f.phase * 9) : Math.sin(f.phase * 3.5)
  c.save(); c.scale(1.2, 1.2)
  shadow(c, 27, 8)
  c.fillStyle = '#62666d'
  rr(c, -22, -26 - Math.max(0, step) * 3, 12, 26, 4); c.fill()
  rr(c, 10, -26 - Math.max(0, -step) * 3, 12, 26, 4); c.fill()
  c.fillStyle = '#7b7f86'; c.beginPath(); c.ellipse(0, -44, 28, 22, 0, 0, TAU); c.fill()
  if (!calf) {
  c.fillStyle = african ? '#9a2a22' : '#6a2f6e'; rr(c, -24, -64, 48, 12, 4); c.fill()   // a royal purple cloth (Carthage's: red)
  if (african) { c.fillStyle = SKIN; c.beginPath(); c.arc(0, -72, 5, 0, TAU); c.fill(); c.fillStyle = '#e9e1cf'; rr(c, -6, -68, 12, 6, 2); c.fill() }   // a driver on its neck, no tower
  c.fillStyle = '#c9a24a'; c.fillRect(-24, -54, 48, 2)
  if (!african) {   // the tower, with a soldier
  c.fillStyle = '#8a6236'; rr(c, -13, -86, 26, 22, 2); c.fill(); c.strokeStyle = '#5a3a22'; c.lineWidth = 1; c.strokeRect(-13, -86, 26, 22)
  c.fillStyle = '#5a3a22'; for (let x = -13; x < 13; x += 6) c.fillRect(x, -90, 4, 4)
  c.fillStyle = SKIN; c.beginPath(); c.arc(0, -92, 4.5, 0, TAU); c.fill()
  c.fillStyle = '#b08a3e'; c.beginPath(); c.arc(0, -94, 5, Math.PI, 0); c.fill()
  line(c, 7, -86, 10, -110, '#6b4a2b', 1.6)
  }
  }
  // ears, head, tusks, trunk
  c.fillStyle = '#6f737a'; c.beginPath(); c.ellipse(-21, -44, 11, 15, -0.3, 0, TAU); c.fill(); c.beginPath(); c.ellipse(21, -44, 11, 15, 0.3, 0, TAU); c.fill()
  c.fillStyle = '#868a91'; c.beginPath(); c.ellipse(0, -40, 13, 15, 0, 0, TAU); c.fill()
  if (!calf) { c.strokeStyle = '#f2ead8'; c.lineWidth = 3; c.lineCap = 'round'
  c.beginPath(); c.moveTo(-6, -32); c.quadraticCurveTo(-12, -24, -9, -18); c.moveTo(6, -32); c.quadraticCurveTo(12, -24, 9, -18); c.stroke() }
  const sw = Math.sin(T * 3 + f.phase) * 5 + (f.eating ? Math.sin(f.phase * 9) * 6 : 0)
  c.strokeStyle = '#868a91'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, -34); c.quadraticCurveTo(sw * 0.4, -18, sw, -7); c.stroke()
  c.fillStyle = INK; c.fillRect(-7, -45, 2.5, 2.5); c.fillRect(4.5, -45, 2.5, 2.5)
  if (f.fleeing) { c.strokeStyle = '#fbf3e4'; c.lineWidth = 2; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 30, -66); c.lineTo(s * 38, -74); c.moveTo(s * 32, -56); c.lineTo(s * 41, -58); c.stroke() } }
  c.restore()
}
// A ship seen from above and behind (ours) or ahead (theirs), feet at 0,0. o: what kind of ship and whose
function drawShip(c, kind, T, foe = false, f = null) {
  // A galley seen from above, bow toward the enemy (the user found the old ones looked like beetles, Nov 22): a long slim
  // hull with a bronze ram and a curled stern post, thin oars in banks, a foam wake, and the side's colour on the sail
  // and the rail: Octavian red, Antony blue-green, Cleopatra purple and gold.
  const big = kind === 'great' || kind === 'heavy' || kind === 'admiral', small = kind === 'fire' || kind === 'supply'
  const L = kind === 'admiral' ? 74 : big ? 66 : small ? 40 : 54, Wd = big ? 22 : small ? 17 : 17, top = -L - 2, mid = (top - 2) / 2
  const egypt = foe && (kind === 'egyptian' || f?.type === 'egyptian' || f?.type === 'cleoflag'), flag = f?.type === 'flagship' || f?.type === 'cleoflag' || kind === 'admiral'
  const side = kind === 'admiral' ? { rail: '#e0b84a', sail: '#e0b84a', mark: '#8e2b22', hull: '#c08a52', deck: '#d9b07a' }   // Octavian's flagship: a gold sail with a red wreath
    : !foe ? { rail: '#b8322a', sail: '#b8322a', mark: '#e0b84a', hull: '#c08a52', deck: '#d9b07a' }
    : egypt ? { rail: '#c9a24a', sail: '#6a2f6e', mark: '#e0b84a', hull: '#a0773e', deck: '#c79a5a' }
    : { rail: '#2f6f8a', sail: '#2f6f8a', mark: '#e9e1cf', hull: '#5a4434', deck: '#7a5f48' }
  c.save()
  if (COLS >= 10) c.scale(1.2, 1.2)   // on the wide sea the lanes are narrow: draw the ships a little bigger
  if (foe && (f?.dir ?? 1) > 0) { c.translate(0, mid); c.scale(1, -1); c.translate(0, -mid) }   // the enemy's bow points the way it sails: down the field, or up when it comes back from behind
  const sway = Math.sin(T * 6 + (f?.phase ?? 0))
  // the wake: two lines of foam spreading from the stern
  c.strokeStyle = 'rgba(255, 255, 255, .4)'; c.lineWidth = 1.4
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * Wd * 0.25, 0); c.quadraticCurveTo(s * Wd * 0.4, 4, s * Wd * (0.55 + 0.05 * sway), 7); c.stroke() }
  // oars: thin, many, sweeping together, with a splash at each blade
  if (!small) {
    const n = big ? 8 : 6, reach = 8 + sway * 3
    c.strokeStyle = '#e8dcc4'; c.lineWidth = 1
    for (let i = 0; i < n; i++) {
      const y = top + L * 0.32 + i * (L * 0.5) / (n - 1)
      for (const s of [-1, 1]) {
        c.beginPath(); c.moveTo(s * Wd * 0.45, y); c.lineTo(s * (Wd * 0.45 + 9), y + reach * 0.6); c.stroke()
        c.fillStyle = 'rgba(255, 255, 255, .5)'; c.beginPath(); c.arc(s * (Wd * 0.45 + 9), y + reach * 0.6 + 1, 1.3, 0, TAU); c.fill()
      }
    }
  }
  // the hull: pointed bow, rounded stern
  const hullPath = () => { c.beginPath(); c.moveTo(0, top); c.bezierCurveTo(Wd * 0.55, top + L * 0.18, Wd / 2, top + L * 0.4, Wd / 2, top + L * 0.7); c.quadraticCurveTo(Wd / 2, -2, 0, -2); c.quadraticCurveTo(-Wd / 2, -2, -Wd / 2, top + L * 0.7); c.bezierCurveTo(-Wd / 2, top + L * 0.4, -Wd * 0.55, top + L * 0.18, 0, top) }
  c.fillStyle = 'rgba(20, 50, 80, .28)'; c.save(); c.translate(2, 3); hullPath(); c.fill(); c.restore()   // shadow on the water
  c.fillStyle = side.hull; hullPath(); c.fill()
  c.strokeStyle = side.rail; c.lineWidth = 2.2; hullPath(); c.stroke()   // the painted rail: whose ship it is
  c.save(); hullPath(); c.clip(); c.fillStyle = side.deck; c.fillRect(-Wd * 0.32, top + L * 0.2, Wd * 0.64, L * 0.68)
  c.strokeStyle = 'rgba(80, 50, 30, .35)'; c.lineWidth = 0.7; for (let x = -Wd * 0.32 + 3; x < Wd * 0.32; x += 3.5) { c.beginPath(); c.moveTo(x, top + L * 0.2); c.lineTo(x, top + L * 0.88); c.stroke() } c.restore()
  // the bronze ram at the bow, and the curled stern post
  c.fillStyle = '#b08a3e'; c.beginPath(); c.moveTo(-3, top + 4); c.lineTo(0, top - 6); c.lineTo(3, top + 4); c.fill()
  c.strokeStyle = side.hull === '#5a4434' ? '#3f2e22' : '#8a6236'; c.lineWidth = 2.4; c.beginPath(); c.arc(0, -5, 3.5, Math.PI * 0.1, Math.PI * 1.6); c.stroke()
  // what the ship carries
  if (kind === 'supply') for (const [x, y] of [[-3, -16], [3, -20], [0, -27]]) { c.fillStyle = '#e9dcc0'; c.strokeStyle = '#a08a5a'; c.lineWidth = 0.8; c.beginPath(); c.ellipse(x, y, 4, 3.6, 0, 0, TAU); c.fill(); c.stroke() }
  if (kind === 'fire') { c.fillStyle = '#3f2a16'; for (const [x, y] of [[-3, -14], [3, -17], [0, -25]]) { c.beginPath(); c.arc(x, y, 3.4, 0, TAU); c.fill() } if (f?.armed !== false) { const fl = Math.sin(T * 18) * 2; c.fillStyle = '#e0a63a'; c.beginPath(); c.moveTo(-5, -20); c.quadraticCurveTo(0, -36 - fl, 5, -20); c.fill(); c.fillStyle = '#f3d36a'; c.beginPath(); c.moveTo(-2.5, -21); c.quadraticCurveTo(0, -30 - fl, 2.5, -21); c.fill() } }
  if (kind === 'ballista') { line(c, -8, top + L * 0.26, 8, top + L * 0.26, '#6b4a2b', 3); line(c, 0, top + L * 0.15, 0, top + L * 0.36, '#4a3420', 2.4) }
  if (kind === 'harpax') { line(c, 0, top + L * 0.14, 0, top + L * 0.34, '#4a3420', 2.4); c.strokeStyle = '#cfd4d8'; c.lineWidth = 2; c.beginPath(); c.arc(0, top + L * 0.12, 4, 0.2, Math.PI - 0.2); c.stroke() }
  if (kind === 'archers') {   // a big bow-machine on a raised platform, shooting forward and back
    const py = top + L * 0.36
    c.save(); c.translate(0, py); c.scale(1.3, 1.3); c.translate(0, -py)
    c.fillStyle = '#6b4a2b'; c.beginPath(); c.arc(0, py, 7, 0, TAU); c.fill(); c.strokeStyle = '#4a3420'; c.lineWidth = 1; c.stroke()
    c.strokeStyle = '#3f2a16'; c.lineWidth = 2.2; c.beginPath(); c.arc(0, py + 8, 11, -Math.PI * 0.78, -Math.PI * 0.22); c.stroke()   // the bow, forward
    line(c, 0, py + 6, 0, py - 15, '#4a3420', 1.6); c.fillStyle = '#cfd4d8'; c.beginPath(); c.moveTo(0, py - 19); c.lineTo(-3, py - 13); c.lineTo(3, py - 13); c.fill()   // its arrow, forward
    line(c, 0, py + 6, 0, py + 13, '#4a3420', 1.4); c.beginPath(); c.moveTo(0, py + 17); c.lineTo(-2.6, py + 12); c.lineTo(2.6, py + 12); c.fill()   // and one ready to the rear
    c.restore()
  }
  if (kind === 'archers') for (const x of [-4, 4]) { c.fillStyle = SKIN; c.beginPath(); c.arc(x, top + L * 0.28, 2.8, 0, TAU); c.fill(); c.fillStyle = '#c9a24a'; c.beginPath(); c.arc(x, top + L * 0.28 - 0.8, 3, Math.PI, 0); c.fill() }
  if (kind === 'corvus') { line(c, 0, top + L * 0.18, 0, top + L * 0.42, '#4a3420', 2.4); c.fillStyle = '#8a6236'; rr(c, -3.5, top + L * 0.02, 7, L * 0.2, 1.5); c.fill(); line(c, 0, top + L * 0.02, 0, top - 3, '#9aa3aa', 2) }   // the corvus: a bridge raised on its pole, a spike at its end
  if (kind === 'tower') for (const d of [-1, 1]) {   // a bolt-thrower on each side, pointing out over the water
    const y = top + L * 0.62, x = d * (Wd / 2 - 1)
    c.fillStyle = '#6b4a2b'; rr(c, x - 3, y - 3, 6, 6, 1.5); c.fill()
    line(c, x, y, x + d * 13, y, '#3f2a16', 2); c.strokeStyle = '#3f2a16'; c.lineWidth = 1.8; c.beginPath(); c.arc(x + d * 3, y, 6, d > 0 ? -Math.PI * 0.4 : Math.PI * 0.6, d > 0 ? Math.PI * 0.4 : Math.PI * 1.4); c.stroke()
    c.fillStyle = '#cfd4d8'; c.beginPath(); c.moveTo(x + d * 17, y); c.lineTo(x + d * 12, y - 2.6); c.lineTo(x + d * 12, y + 2.6); c.fill()
  }
  if (kind === 'tower') { c.fillStyle = '#7a5636'; rr(c, -7, top + L * 0.24, 14, 13, 2); c.fill(); c.fillStyle = '#5a3a22'; for (let x = -7; x < 7; x += 4.5) c.fillRect(x, top + L * 0.24 - 2.5, 2.5, 2.5); for (const x of [-4, 4]) { c.fillStyle = SKIN; c.beginPath(); c.arc(x, top + L * 0.3, 2.3, 0, TAU); c.fill() } }   // the tower ship: a wooden tower with archers
  if (kind === 'great') { c.fillStyle = '#6b4a2b'; rr(c, -7, top + L * 0.18, 14, 12, 2); c.fill(); c.fillStyle = '#3f2a16'; for (let x = -7; x < 7; x += 4.5) c.fillRect(x, top + L * 0.18 - 2.5, 2.5, 2.5) }   // an archer tower
  // the mast and the square sail, bellied by the wind, in the side's colour
  if (kind !== 'fire') {
    const my = top + L * 0.52, sw = Wd + (big ? 16 : 12)
    line(c, -sw / 2, my, sw / 2, my, '#5a3a22', 1.6)   // the yard
    c.fillStyle = side.sail; c.beginPath(); c.moveTo(-sw / 2, my); c.lineTo(sw / 2, my); c.quadraticCurveTo(sw / 2 + 1, my + 9, sw / 2 - 2, my + 12); c.quadraticCurveTo(0, my + 17, -sw / 2 + 2, my + 12); c.quadraticCurveTo(-sw / 2 - 1, my + 9, -sw / 2, my); c.fill()
    c.strokeStyle = 'rgba(0, 0, 0, .18)'; c.lineWidth = 0.8; c.stroke()
    shipMark(c, foe ? (egypt || flag ? 'sun' : kind === 'great' ? 'tower' : 'band') : kind === 'admiral' ? 'wreath' : kind, 0, my + 7.5, side.mark, sw)
    c.fillStyle = '#5a3a22'; c.beginPath(); c.arc(0, my, 1.8, 0, TAU); c.fill()   // the mast top
  }
  if (kind === 'corvus' && !f?.fighting) for (const [x, y] of [[-5, 0.8], [0, 0.82], [5, 0.8], [-2.5, 0.9], [2.5, 0.9]]) {   // marines on deck at the stern, ready to cross: helmets and shields
    c.fillStyle = '#b8322a'; c.strokeStyle = '#5a1a12'; c.lineWidth = 0.8; c.beginPath(); c.arc(x, top + L * y, 3.4, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#e0b84a'; c.beginPath(); c.arc(x, top + L * y, 1.6, 0, TAU); c.fill()
  }
  // a pennant at the stern in the side's colour
  line(c, 0, -8, 0, -19, '#5a3a22', 1.2); c.fillStyle = flag ? '#e0b84a' : side.sail; c.beginPath(); c.moveTo(0, -19); c.lineTo(7 + sway, -16); c.lineTo(0, -13); c.fill()
  c.restore()
  if (f?.pinned > 0 && LEVEL.units.includes('harpax')) { c.strokeStyle = '#cfd4d8'; c.lineWidth = 1.4; c.setLineDash([3, 2]); c.beginPath(); c.moveTo(0, -4); c.lineTo(0, 30); c.stroke(); c.setLineDash([]) }   // the hook's line (only where there are harpax ships)
}
// A moving battle (the user's idea for Actium and, later, the Empire's battles, Nov 22): the squares, the waves and the shore
// slide down the screen as if the fleet were sailing forward, while the ships keep their places. The distance travelled
// is game time × speed, so it stops when the game is paused.
function drawScroll() {
  const c = ctx, top = ry(0), bot = ry(ROWS), off = (G.march ?? G.t * LEVEL.scroll) * cell, sea = !!LEVEL.sea, land = LEVEL.shore ? lx(COLS - 1) - cell / 2 : W, from = LEVEL.shore === 'both' ? lx(0) + cell / 2 : 0
  c.fillStyle = sea ? '#4f87ab' : '#6f8440'; c.fillRect(0, 0, W, H)
  const lawn = sea ? LAWN.sea : LAWN[LEVEL.theme] ?? LAWN.pass
  // the squares of the field, sliding down (the checker repeats every two rows)
  c.save(); c.beginPath(); c.rect(from, top, land - from, bot - top); c.clip()
  const shift = off % (2 * cell)
  for (let r = -2; r <= ROWS; r++) for (let col = 0; col < COLS; col++) { c.fillStyle = lawn[((r % 2) + 2 + col) % 2]; c.fillRect(col * cell, top + r * cell + shift, cell, cell) }
  c.restore()
  // waves everywhere on the water (on land: tufts of grass going by)
  c.save(); c.beginPath(); c.rect(from, 0, land - from, H); c.clip(); c.strokeStyle = sea ? 'rgba(230, 240, 250, .3)' : 'rgba(60, 80, 30, .45)'; c.lineWidth = 1.2
  for (let i = 0; i < 170; i++) { const x = ((i * 0.7548) % 1) * land, y = (((i * 0.5698) % 1) * (H + 20) + off) % (H + 20) - 10; c.beginPath(); c.moveTo(x - 5, y); c.quadraticCurveTo(x, y - 3, x + 5, y); c.stroke() }
  c.restore()
  const side = sea ? drawShore : drawSide
  if (LEVEL.shore) side(land, off)
  if (LEVEL.shore === 'both') { c.save(); c.translate(W, 0); c.scale(-1, 1); side(W - from, off, 7); c.restore() }   // the other coast, mirrored, with its own villages and cliffs
  if (LEVEL.reefs) drawReefs()
  if (LEVEL.aim) drawAim()
  if (LEVEL.stages) {   // the stage and the flagship's hits, where the battle's name is
    const st = (LEVEL.stages ?? []).filter(x => G.t >= x[0]), n = st.length, bg = LANG === 'bg'
    const mark = t => ({ sunk: '✓', escaped: '↗' })[G.resolved?.[t]] ?? (G.foes.some(f => f.type === t && f.hp > 0) ? '⚔' : '–')
    if (LEVEL.flagHits) { const text = `${bg ? 'Етап' : 'Stage'} ${n}/${LEVEL.stages.length} ${'●'.repeat(Math.max(0, G.flagHits))}${'○'.repeat(Math.max(0, G.flagMax - G.flagHits))}`; const label = $('level'); if (label.textContent !== text) label.textContent = text }
    else {
    const text = `${bg ? 'Етап' : 'Stage'} ${n}/${LEVEL.stages.length}: ${st.at(-1)?.[bg ? 2 : 1] ?? ''} · ${bg ? 'Клеопатра' : 'Cleopatra'} ${mark('cleoflag')} · ${bg ? 'Антоний' : 'Antony'} ${mark('flagship')}`
    const label = $('level'); if (label.textContent !== text) label.textContent = text   // the goal, where the battle's name is
    }
  }
  for (const o of G.forts ?? []) {   // a fort of Antony's army on the shore: stone walls, a tower, his blue-green banner; rubble once silenced
    const x = (o.side ?? 1) > 0 ? lx(COLS - 1) + cell * 0.08 : lx(0) - cell * 0.08, y = ry(o.y), s = cell * 0.36
    c.save(); c.translate(x + (o.hurt > 0 ? (Math.random() - 0.5) * 3 : 0), y)
    if (o.hp > 0) {
      c.fillStyle = '#a39782'; c.fillRect(-s, -s * 0.7, s * 2, s * 1.4); c.fillStyle = '#8a7f6c'; for (let i = 0; i < 5; i++) c.fillRect(-s + i * s * 0.45, -s * 0.9, s * 0.25, s * 0.22)
      c.fillStyle = '#7a6f5e'; c.fillRect(-s * 0.35, -s * 1.3, s * 0.7, s * 0.7); c.fillStyle = '#3f2e22'; c.fillRect(-s * 0.12, -s * 0.2, s * 0.24, s * 0.5)
      line(c, s * 0.2, -s * 1.3, s * 0.2, -s * 2, '#5a3a22', 1.5); c.fillStyle = '#2f6f8a'; c.beginPath(); c.moveTo(s * 0.2, -s * 2); c.lineTo(s * 0.75, -s * 1.8); c.lineTo(s * 0.2, -s * 1.6); c.fill()
    } else { if (o.burning) for (let i = 0; i < 3; i++) { const fl = Math.sin(G.t * 9 + i * 2) * 3; c.fillStyle = 'rgba(224, 120, 40, .9)'; c.beginPath(); c.moveTo(-s * 0.6 + i * s * 0.6 - 6, 0); c.quadraticCurveTo(-s * 0.6 + i * s * 0.6, -s * 1.1 - fl, -s * 0.6 + i * s * 0.6 + 6, 0); c.fill(); c.fillStyle = 'rgba(250, 210, 90, .9)'; c.beginPath(); c.moveTo(-s * 0.6 + i * s * 0.6 - 3, 0); c.quadraticCurveTo(-s * 0.6 + i * s * 0.6, -s * 0.6 - fl, -s * 0.6 + i * s * 0.6 + 3, 0); c.fill() }
      c.fillStyle = 'rgba(80, 70, 60, .35)'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(Math.sin(G.t * 2 + i) * s * 0.3, -s * (0.6 + i * 0.5), s * (0.3 + i * 0.12), 0, TAU); c.fill() } c.fillStyle = '#8a7f6c'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-s * 0.8 + i * s * 0.32, s * 0.2 - (i % 2) * s * 0.15, s * 0.22, 0, TAU); c.fill() } }
    c.restore()
    if (o.hp > 0) hpBar(x, y + s * 0.9, o.hp / o.max)
  }
}
// The coast of western Greece on the right, sliding past: beaches, cliffs, olive groves, villages and a temple, each piece
// chosen from its place along the coast, so the same stretch looks the same while it passes.
// Reefs (Actium): a rocky point juts from one coast into the outer one or two sea lanes and comes down with the scenery.
// A warning flashes while it is still above the field; any ship it reaches, Roman or Antony's, is wrecked.
const reefLanes = r => { const edge = r.side > 0 ? COLS - 2 : 1; return Array.from({ length: r.depth }, (_, i) => edge - i * r.side) }
const reefCovers = (r, lane, y) => reefLanes(r).includes(lane) && y > r.y - 0.15 && y < r.y + r.len + 0.15
function drawRampart() {   // the hidden earthen wall of Kalkriese along the top: a turf bank with a wattle fence, and warriors behind it
  const y = ry(-0.08), h = cell * 0.5
  ctx.fillStyle = '#6a5a34'; ctx.fillRect(0, y - h * 0.25, W, h * 0.55)
  ctx.fillStyle = '#56702f'; ctx.fillRect(0, y - h * 0.38, W, h * 0.16)
  for (const p of G.posts) if (p.up && p.hp > 0) {   // the warriors, behind the fence
    const x = lx(p.lane) + (p.hurt > 0 ? (Math.random() - 0.5) * 3 : 0)
    for (const dx of [-0.17, 0.17]) {
      ctx.save(); const hx0 = x + dx * cell, hy0 = y - h * 1.12; ctx.translate(hx0, hy0); ctx.scale(1.5, 1.5); ctx.translate(-hx0, -hy0)
      const hx = hx0, hy = hy0, up = p.anim > 0 && dx > 0
      ctx.fillStyle = '#4a5a32'; ctx.fillRect(hx - 5 * k, hy, 10 * k, 9 * k)
      ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(hx, hy - 3 * k, 4.2 * k, 0, TAU); ctx.fill()
      ctx.fillStyle = '#8a6a3a'; ctx.beginPath(); ctx.arc(hx, hy - 4.4 * k, 4.4 * k, Math.PI, TAU); ctx.fill()
      line(ctx, hx + 4 * k, hy + 2 * k, hx + 7 * k, hy - (up ? 3 : 9) * k, SKIN, 2.6 * k)   // the throwing arm
      if (!up) { ctx.fillStyle = '#6f6f66'; ctx.beginPath(); ctx.arc(hx + 7 * k, hy - 11 * k, 2.8 * k, 0, TAU); ctx.fill() }   // a stone in hand
      ctx.restore()
    }
  }
  for (let x = cell * 0.04; x < W; x += cell * 0.11) {   // the wattle fence, broken where a post is silenced
    if (G.posts.some(p => p.hp <= 0 && Math.abs(x - lx(p.lane)) < cell * 0.4)) continue
    line(ctx, x, y - h * 0.35, x, y - h * 0.95, '#5a3e22', 2)
  }
  for (let i = 0; i < 2; i++) { const fy = y - h * (0.55 + i * 0.25); let x0 = 0; for (const p of [...G.posts.filter(p => p.hp <= 0)].sort((a, b) => a.lane - b.lane)) { line(ctx, x0, fy, lx(p.lane) - cell * 0.4, fy, '#6b4a2b', 2); x0 = lx(p.lane) + cell * 0.4 } line(ctx, x0, fy, W, fy, '#6b4a2b', 2) }
  for (const p of G.posts) {
    if (p.hp <= 0) { ctx.fillStyle = '#5a4a2a'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(lx(p.lane) + (i - 1.5) * cell * 0.16, y - h * 0.3, cell * 0.08, cell * 0.04, 0, 0, TAU); ctx.fill() } }
    else if (p.up && p.hp < p.max) hpBar(lx(p.lane), y - h * 1.55, p.hp / p.max)
  }
}
function hitPost(p, dmg) {   // a shot strikes a post of the earthen wall; silenced, its warriors leave their stones behind: grain for the legion
  p.hp -= dmg; p.hurt = 0.15
  for (let i = 0; i < 3; i++) G.fx.push({ kind: 'dust', x: lx(p.lane) + (Math.random() - 0.5) * cell * 0.4, y: ry(-0.45), vx: (Math.random() - 0.5) * 40, vy: -Math.random() * 30, t: 0.5 })
  if (p.hp > 0) return
  sfx.crack(); G.shake = Math.max(G.shake, 5)
  for (let i = 0; i < 10; i++) G.fx.push({ kind: 'dust', x: lx(p.lane), y: ry(-0.4), vx: (Math.random() - 0.5) * 80, vy: -Math.random() * 50, t: 0.7 })
  const R = LEVEL.rampart.reward ?? 0
  if (R) for (let i = 0; i < 2; i++) G.drops.push({ x: lx(p.lane) + (Math.random() - 0.5) * cell * 0.5, y: ry(-0.3), ty: ry(0.4 + Math.random() * 0.8), v: R / 2, life: 10, falling: true })
  announce(R ? `A post on the earthen wall is silenced! +${R} grain` : 'A post on the earthen wall is silenced!')
}
function fortSilenced(o) {   // flames over the rubble, and grain for the fleet: sacks to tap, as from the sky
  o.burning = true
  const R = LEVEL.forts?.reward ?? 0, x = (o.side ?? 1) > 0 ? lx(COLS - 2) : lx(1)
  if (R) for (let i = 0; i < 3; i++) G.drops.push({ x: x + (Math.random() - 0.5) * cell * 0.6, y: ry(o.y) - cell * 0.4, ty: ry(Math.max(0.6, Math.min(ROWS - 0.6, o.y + (Math.random() - 0.5) * 0.8))), v: 25, life: 10, falling: true, amount: Math.round(R / 3) })
  announce(R ? `A fort on the shore is silenced! +${R} grain` : 'A fort on the shore is silenced!')
}
function drawReefs() {
  const c = ctx
  for (const r of G.reefs ?? []) {
    const lanes = reefLanes(r), x0 = r.side > 0 ? lx(Math.min(...lanes)) - cell / 2 : 0, x1 = r.side > 0 ? W : lx(Math.max(...lanes)) + cell / 2
    if (r.y < 0) {   // still above the field: a warning at the top of its lanes
      const a = 0.45 + 0.35 * Math.sin(performance.now() / 120)
      for (const l of lanes) { const x = lx(l), y = ry(0) + cell * 0.12; c.fillStyle = `rgba(200, 40, 30, ${a})`; c.beginPath(); c.moveTo(x, y); c.lineTo(x - cell * 0.24, y + cell * 0.42); c.lineTo(x + cell * 0.24, y + cell * 0.42); c.fill(); c.fillStyle = `rgba(255, 255, 255, ${a + 0.2})`; c.fillRect(x - 1.5, y + cell * 0.14, 3, cell * 0.14); c.fillRect(x - 1.5, y + cell * 0.32, 3, 3) }
    }
    const top = ry(r.y), h = r.len * cell
    if (top > H || top + h < 0) continue
    c.strokeStyle = 'rgba(255, 255, 255, .7)'; c.lineWidth = 1.6; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + G.t * 0.8, fx = (x0 + x1) / 2 + Math.cos(a) * ((x1 - x0) / 2 + cell * 0.06), fy = top + h / 2 + Math.sin(a) * (h / 2 + cell * 0.06); c.beginPath(); c.arc(fx, fy, cell * 0.06, a, a + 1.6); c.stroke() }   // surf: flecks of foam breaking on the rocks
    for (let i = 0; i < 9; i++) {   // the rocks
      const rx = x0 + ((i * 0.618 + r.seed) % 1) * (x1 - x0), ry0 = top + ((i * 0.382 + r.seed * 2) % 1) * h, rr0 = cell * (0.16 + ((i * 0.27) % 1) * 0.14)
      c.fillStyle = '#6f6556'; c.beginPath(); c.moveTo(rx - rr0, ry0 + rr0 * 0.5); c.lineTo(rx - rr0 * 0.4, ry0 - rr0); c.lineTo(rx + rr0 * 0.5, ry0 - rr0 * 0.7); c.lineTo(rx + rr0, ry0 + rr0 * 0.5); c.closePath(); c.fill()
      c.fillStyle = '#8f8574'; c.beginPath(); c.moveTo(rx - rr0 * 0.4, ry0 - rr0); c.lineTo(rx + rr0 * 0.5, ry0 - rr0 * 0.7); c.lineTo(rx + rr0 * 0.1, ry0); c.closePath(); c.fill()
    }
  }
}
function drawSide(x0, off, seed = 0) {   // beside the road: forest, or the rock walls of a gorge, changing as the army marches on; where it halts, a narrow gorge
  const c = ctx, seg = cell * 2.2, first = Math.floor(-off / seg) - 1, h = (n, m) => { const v = Math.sin((n + seed * 31) * 127.1 + m * 311.7) * 43758.5453; return v - Math.floor(v) }
  const end = LEVEL.scrollStop != null ? LEVEL.scroll * (LEVEL.scrollStop + 1) * cell : null   // how far the army will have marched when it halts
  const kindOf = n => end != null && n * seg + end > -seg * 3 && n * seg + end < H + seg * 2 ? 'gorge' : h(Math.floor(n / 3), 5) < 0.5 ? 'gorge' : 'woods'   // stretches of three
  for (let n = first; n < first + Math.ceil(H / seg) + 3; n++) {
    const y = n * seg + off; if (y < -seg || y > H + seg) continue
    const kind = kindOf(n), y0 = y - seg / 2, edge = x0 + cell * 0.06 + h(n, 1) * cell * 0.08
    if (kind === 'woods') {
      c.fillStyle = '#3d5628'; c.fillRect(edge, y0, W - edge, seg + 1)
      for (let j = 0; j < 9; j++) { const tx = edge + cell * 0.1 + h(n, j + 3) * (W - edge), ty = y0 + h(n, j + 20) * seg, r = cell * (0.16 + h(n, j + 40) * 0.12); c.fillStyle = 'rgba(0, 0, 0, .2)'; c.beginPath(); c.arc(tx + r * 0.2, ty + r * 0.25, r, 0, TAU); c.fill(); c.fillStyle = ['#2f4a22', '#46632e', '#3a5a28'][j % 3]; c.beginPath(); c.arc(tx, ty, r, 0, TAU); c.fill(); c.fillStyle = 'rgba(140, 180, 90, .25)'; c.beginPath(); c.arc(tx - r * 0.3, ty - r * 0.3, r * 0.4, 0, TAU); c.fill() }
    } else {
      c.fillStyle = '#857b69'; c.fillRect(edge, y0, W - edge, seg + 1)
      c.fillStyle = '#5c5446'; c.beginPath(); c.moveTo(edge, y0); for (let j = 0; j <= 6; j++) c.lineTo(edge + cell * (0.08 + h(n, j + 60) * 0.12), y0 + seg * j / 6); c.lineTo(edge, y0 + seg); c.fill()   // the foot of the rock wall, in shadow
      for (let j = 0; j < 6; j++) { const rx = edge + cell * 0.3 + h(n, j + 70) * (W - edge - cell * 0.3), ry_ = y0 + h(n, j + 80) * seg; c.fillStyle = j % 2 ? '#a0957f' : '#958a74'; c.beginPath(); c.ellipse(rx, ry_, cell * (0.12 + h(n, j + 90) * 0.12), cell * (0.08 + h(n, j + 95) * 0.08), h(n, j) * 3, 0, TAU); c.fill() }
      c.strokeStyle = 'rgba(50, 44, 36, .5)'; c.lineWidth = 1.2; for (let j = 0; j < 3; j++) { const cx = edge + cell * (0.3 + h(n, j + 100) * 0.6), cy = y0 + h(n, j + 110) * seg; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + cell * 0.1, cy + cell * 0.15); c.lineTo(cx + cell * 0.05, cy + cell * 0.3); c.stroke() }
      if (h(n, 120) < 0.4) { c.fillStyle = '#4f6a32'; c.beginPath(); c.arc(edge + cell * 0.6, y0 + seg * 0.5, cell * 0.12, 0, TAU); c.fill() }   // a bush clinging to the rock
    }
  }
}
function drawShore(x0, off, seed = 0) {
  const c = ctx, seg = cell * 2.2, first = Math.floor(-off / seg) - 1, h = (n, m) => { const v = Math.sin((n + seed * 31) * 127.1 + m * 311.7) * 43758.5453; return v - Math.floor(v) }
  const edge = y => x0 + cell * 0.12 + Math.sin((y - off) / (cell * 1.3)) * cell * 0.1 + Math.sin((y - off) / (cell * 0.47)) * cell * 0.04   // the waterline
  c.fillStyle = '#d9c48e'; c.beginPath(); c.moveTo(W, 0); for (let y = 0; y <= H; y += 6) c.lineTo(edge(y) - cell * 0.06, y); c.lineTo(W, H); c.fill()   // the beach
  c.fillStyle = '#8f9a5a'; c.beginPath(); c.moveTo(W, 0); for (let y = 0; y <= H; y += 6) c.lineTo(edge(y) + cell * 0.14, y); c.lineTo(W, H); c.fill()   // the land
  c.strokeStyle = 'rgba(255, 255, 255, .65)'; c.lineWidth = 1.6; c.beginPath(); for (let y = 0; y <= H; y += 6) c[y ? 'lineTo' : 'moveTo'](edge(y) - cell * 0.08, y); c.stroke()   // surf
  for (let n = first; n < first + Math.ceil(H / seg) + 3; n++) {
    const y = n * seg + off, kind = h(n, 1), cx = edge(y) + cell * 0.4 + h(n, 2) * cell * 0.25
    if (y < -seg || y > H + seg) continue
    if (kind < 0.18) { c.fillStyle = '#8a7a62'; c.beginPath(); c.moveTo(edge(y), y - seg * 0.4); c.lineTo(W, y - seg * 0.5); c.lineTo(W, y + seg * 0.3); c.lineTo(edge(y) + cell * 0.1, y + seg * 0.2); c.fill(); c.fillStyle = 'rgba(0, 0, 0, .15)'; c.fillRect(edge(y), y - seg * 0.1, W, 3) }   // a cliff
    else if (kind < 0.5) for (let j = 0; j < 5; j++) { const tx = cx + (h(n, j + 3) - 0.3) * cell * 0.5, ty = y + (h(n, j + 9) - 0.5) * seg * 0.7; c.fillStyle = '#5f7a3a'; c.beginPath(); c.arc(tx, ty, cell * 0.09, 0, TAU); c.fill(); c.fillStyle = '#7a9a4a'; c.beginPath(); c.arc(tx - 1, ty - 1, cell * 0.05, 0, TAU); c.fill() }   // olive trees
    else if (kind < 0.8) for (let j = 0; j < 3; j++) { const hx = cx + (h(n, j + 4) - 0.3) * cell * 0.45, hy = y + (j - 1) * cell * 0.3; c.fillStyle = '#efe4cc'; c.fillRect(hx - cell * 0.09, hy - cell * 0.07, cell * 0.18, cell * 0.14); c.fillStyle = '#b5552f'; c.fillRect(hx - cell * 0.1, hy - cell * 0.09, cell * 0.2, cell * 0.05) }   // a village: white walls, red roofs
    else { c.fillStyle = '#efe4cc'; c.fillRect(cx - cell * 0.18, y - cell * 0.12, cell * 0.36, cell * 0.24); c.fillStyle = '#d9cfb8'; for (let j = 0; j < 4; j++) c.fillRect(cx - cell * 0.16 + j * cell * 0.1, y - cell * 0.12, cell * 0.04, cell * 0.24); c.fillStyle = '#c9a24a'; c.beginPath(); c.moveTo(cx - cell * 0.2, y - cell * 0.12); c.lineTo(cx, y - cell * 0.22); c.lineTo(cx + cell * 0.2, y - cell * 0.12); c.fill() }   // a temple
  }
}
// The boarding bridge down onto the enemy ship it is fighting (ahead or behind), with marines running across
function drawBoarding(c, u, T) {
  const f = G.foes.find(f => f.lane === u.lane && f.hp > 0 && Math.abs(f.y - (u.row + 0.5)) < 1.6); if (!f) return
  const up = f.y < u.row + 0.6, dy = (ry(f.y) - ry(u.row + 0.82)) / (k || 1)   // all the way to the enemy's deck
  const y0 = up ? -48 : 2, y1 = up ? Math.min(-60, dy + 4) : Math.max(28, dy - 30)
  c.fillStyle = '#8a6236'; rr(c, -4.5, Math.min(y0, y1), 9, Math.abs(y1 - y0), 2); c.fill()
  c.strokeStyle = 'rgba(60, 40, 20, .5)'; c.lineWidth = 0.8; for (let y = Math.min(y0, y1) + 4; y < Math.max(y0, y1); y += 5) { c.beginPath(); c.moveTo(-4.5, y); c.lineTo(4.5, y); c.stroke() }
  for (let i = 0; i < 5; i++) {   // marines running across, shields up
    const q = (T * 0.8 + i / 5) % 1, y = y0 + (y1 - y0) * q, x = Math.sin(q * 9 + i) * 1.5
    c.fillStyle = '#b8322a'; c.beginPath(); c.arc(x, y, 4.2, 0, TAU); c.fill(); c.fillStyle = '#e0b84a'; c.beginPath(); c.arc(x, y, 2, 0, TAU); c.fill()
  }
  for (let i = 0; i < 3; i++) { const a = T * 3 + i * 2.1; c.fillStyle = '#b8322a'; c.beginPath(); c.arc(Math.cos(a) * 6, y1 + (up ? -6 : 6) + Math.sin(a) * 4, 3.6, 0, TAU); c.fill() }   // and fighting on the enemy's deck
}
// The symbol on a ship's sail, so each kind can be told apart at a glance (and matches its card): drawn mast-up, in the
// sail's own coordinates (the enemy's ships are flipped as a whole, so their marks read upside down to us: a sun and a
// band read the same either way).
function shipMark(c, kind, x, y, col, sw) {
  c.save(); c.translate(x, y); if (kind !== 'band') c.scale(1.35, 1.35); c.fillStyle = col; c.strokeStyle = col; c.lineWidth = 1.5; c.lineCap = 'round'
  if (kind === 'archers') { c.beginPath(); c.arc(-1, 0, 5, -1.1, 1.1); c.stroke(); line(c, -1 + 5 * Math.cos(1.1), 5 * Math.sin(1.1), -1 + 5 * Math.cos(-1.1), 5 * Math.sin(-1.1), col, 0.9); line(c, -5, 0, 5, 0, col, 1.2); c.beginPath(); c.moveTo(5, 0); c.lineTo(2.5, -1.8); c.lineTo(2.5, 1.8); c.fill() }   // a bow and arrow
  else if (kind === 'ballista') { line(c, -5.5, -1.5, 5.5, -1.5, col, 1.8); line(c, 0, -4, 0, 5, col, 1.6); c.beginPath(); c.moveTo(0, -5.5); c.lineTo(-2, -2.5); c.lineTo(2, -2.5); c.fill() }   // a bolt-thrower
  else if (kind === 'ram') { c.beginPath(); c.moveTo(0, -5); c.lineTo(5, 3.5); c.lineTo(0, 1.5); c.lineTo(-5, 3.5); c.closePath(); c.fill() }   // an arrowhead: the ram
  else if (kind === 'heavy') { c.beginPath(); c.moveTo(-4.5, -4); c.lineTo(4.5, -4); c.lineTo(4.5, 0.5); c.quadraticCurveTo(4.5, 4.5, 0, 6); c.quadraticCurveTo(-4.5, 4.5, -4.5, 0.5); c.closePath(); c.stroke() }   // a shield: it holds
  else if (kind === 'harpax') { line(c, 0, -5, 0, 2, col, 1.6); c.beginPath(); c.arc(0, 2, 3.4, 0, Math.PI); c.stroke(); line(c, -3.4, 2, -4.4, 0.5, col, 1.4); line(c, 3.4, 2, 4.4, 0.5, col, 1.4) }   // a grappling hook
  else if (kind === 'corvus') { c.fillRect(-2, -5.5, 4, 10); line(c, 0, -5.5, 0, -8, col, 1.6); c.beginPath(); c.moveTo(-2.5, -8); c.lineTo(0, -11); c.lineTo(2.5, -8); c.fill() }   // the boarding bridge with its spike
  else if (kind === 'tower') { line(c, -6, 0, 6, 0, col, 1.4); for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 7, 0); c.lineTo(d * 4, -2.2); c.lineTo(d * 4, 2.2); c.fill() } }   // two arrows: it shoots to both sides
  else if (kind === 'supply') { c.beginPath(); c.ellipse(0, 1.5, 4, 3.8, 0, 0, TAU); c.fill(); line(c, -2, -2.5, 2, -2.5, col, 1.4) }   // a grain sack
  else if (kind === 'wreath') { c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, 4.5, 0.5, Math.PI * 2 - 0.5); c.stroke(); for (let j = 0; j < 6; j++) { const a = 0.9 + j * 0.85; c.beginPath(); c.ellipse(Math.cos(a) * 4.5, Math.sin(a) * 4.5, 1.8, 0.9, a, 0, TAU); c.fill() } }   // Octavian: a laurel wreath
  else if (kind === 'sun') { c.beginPath(); c.arc(0, 0, 3, 0, TAU); c.fill(); for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4; line(c, Math.cos(a) * 4, Math.sin(a) * 4, Math.cos(a) * 6, Math.sin(a) * 6, col, 1) } }   // Cleopatra's sun
  else if (kind === 'tower') { c.fillRect(-4, -3, 8, 7); for (const xx of [-4, -0.8, 2.4]) c.fillRect(xx, -5, 1.6, 2) }   // a great ship: its tower
  else c.fillRect(-sw / 2 + 1, -2, sw - 2, 2.4)   // Antony's warship: a pale band
  c.restore()
}
// Juno's sacred goose from the Capitol: it woke the defenders when the Gauls climbed the hill at night (390 BC)
function drawGoose(c, e, T) {
  const run = e.state === 'charge', flap = run ? Math.sin(T * 22) : 0, step = run ? Math.sin(T * 16) : 0
  shadow(c, 12, 4)
  line(c, -3, -9, -3 + step * 3, 0, '#e08a2a', 2.4); line(c, 3, -9, 3 - step * 3, 0, '#e08a2a', 2.4)
  c.fillStyle = '#f7f4ec'; c.strokeStyle = '#b9b2a2'; c.lineWidth = 1
  c.beginPath(); c.ellipse(0, -15, 12, 8, -0.15, 0, TAU); c.fill(); c.stroke()   // the body
  c.beginPath(); c.moveTo(-10, -13); c.lineTo(-17, -19); c.lineTo(-11, -18); c.closePath(); c.fill(); c.stroke()   // the tail
  c.fillStyle = '#e9e4d6'; c.beginPath(); c.ellipse(-1, -17 - flap * 4, 8, 4 + Math.abs(flap) * 3, -0.4 - flap * 0.5, 0, TAU); c.fill()   // the wing
  line(c, 8, -19, 11, -34, '#f7f4ec', 5.5)   // the long neck
  c.fillStyle = '#f7f4ec'; c.beginPath(); c.arc(11.5, -36, 5, 0, TAU); c.fill(); c.stroke()
  c.fillStyle = '#e08a2a'; c.beginPath(); c.moveTo(15.5, -37.5); c.lineTo(22, -35 + (run ? Math.abs(step) * 2 : 0)); c.lineTo(15.5, -33.5); c.closePath(); c.fill()   // the beak, honking as it runs
  c.fillStyle = INK; c.fillRect(11.5, -38, 1.8, 1.8)
}
function drawEques(c, e, T) {
  if (LEVEL.sea) { drawShip(c, 'ram', T); return }   // at sea: the reserve squadron
  if (LEVEL.theme === 'gods') { drawGoose(c, e, T); return }   // in the gods' contest: Juno's sacred geese

  const g = e.state === 'charge' ? Math.sin(T * 16) : 0
  shadow(c, 12, 4)
  line(c, -5, -14, -5 + g * 2, -1, '#3f2a16', 3.4); line(c, 5, -14, 5 - g * 2, -1, '#3f2a16', 3.4)
  c.fillStyle = '#e9e1cf'; c.beginPath(); c.ellipse(0, -20, 10, 13, 0, 0, TAU); c.fill()
  c.strokeStyle = '#b8b0a0'; c.lineWidth = 1; c.stroke()
  line(c, 0, -8, g * 2, 2, '#b8b0a0', 3)
  c.fillStyle = '#8e2b22'; c.beginPath(); c.moveTo(-8, -40); c.lineTo(8, -40); c.lineTo(10, -24); c.lineTo(-10, -24); c.fill()
  line(c, 9, -36, 13, -70, '#6b4a2b', 2); line(c, 12.8, -65, 13.4, -76, '#cfd4d8', 1.6)
  romanHelmet(c, -46); c.fillStyle = '#d4392d'; c.beginPath(); c.ellipse(0, -55, 3, 7, 0, 0, TAU); c.fill()
}

// ---------- the field ----------
let canvas, ctx
const bg = document.createElement('canvas'), bctx = bg.getContext('2d')
let W = 0, H = 0, cell = 72, k = 1, dpr = 1
const lx = lane => (lane + 0.5) * cell
const TOP_EQ = -0.1   // where the top equites wait on two fronts: just above the inner wall, fully on the field
const eqHome = () => LEVEL.midGate != null ? LEVEL.midGate + 0.62 : ROWS + 0.62   // where an eques waits
const ry = row => (APPROACH + row) * cell
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Wide screens (a computer, a tablet, a phone turned sideways): cards on the left, the field in the middle,
// grain, tools, messages and controls on the right. Tall screens: everything stacked, field at full width.
const WIDE = window.matchMedia('(min-aspect-ratio: 5/4) and (min-width: 600px)')
function layout() {
  if (panActive) return   // Pantheon Siege lays out its own screen
  const wrap = $('wrap'), game = sroot.querySelector('.game'), top = Math.max(0, host.getBoundingClientRect().top)
  const banner = $('banner'), side = sroot.querySelector('.side')   // on a phone the messages float over the top of the field; on a wide screen they sit in the side column
  if (WIDE.matches && banner.parentElement !== side) side.insertBefore(banner, side.querySelector('.controls'))
  if (!WIDE.matches && banner.parentElement !== wrap) wrap.appendChild(banner)
  let avail, maxH
  if (WIDE.matches) {
    const sides = $('tray').offsetWidth + sroot.querySelector('.side').offsetWidth + 2 * 14
    avail = Math.min(game.clientWidth - sides - 32, 1000)
    maxH = Math.max(300, window.innerHeight - top - 28)
  } else {
    avail = Math.min(game.clientWidth - 40, 480)   // a phone: the field nearly edge to edge, clear of the swipe-back edge
    const used = $('tray').offsetHeight + sroot.querySelector('.controls').offsetHeight + sroot.querySelector('.status').offsetHeight + 42 + top
    maxH = Math.max(240, window.innerHeight - used)
  }
  const size = mh => {
    cell = Math.floor(Math.min(avail / COLS, mh / (ROWS + APPROACH + CAMP)))
    W = cell * COLS; H = Math.round(cell * (ROWS + APPROACH + CAMP)); k = cell / 72
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px'
    wrap.style.width = (W + 6) + 'px'
    sroot.querySelector('.status').style.width = WIDE.matches ? '' : (avail + 6) + 'px'; $('banner').style.width = ''
    $('banner').style.top = WIDE.matches ? '' : LEVEL.cityWall?.statues ? Math.round(ry(LEVEL.cityWall.row) - cell * 0.2) + 'px' : LEVEL.wagonCarts ? Math.round(ry(1.6)) + 'px' : ''   // keep the top clear where it matters: the Byrsa in the siege, the wagons at Aquae Sextiae   // the full width, never narrower: a narrow bar wraps, grows taller and squeezes the field
  }
  size(maxH)
  // on a small phone the battle must fit the screen: the field and cards don't scroll the page (they're for dragging),
  // so whatever still sticks out below is taken off the field
  if (!WIDE.matches) {
    const over = Math.ceil(game.getBoundingClientRect().bottom + Math.max(0, window.scrollY) - window.innerHeight - (top > 0 ? 0 : 0))
    if (over > 0) size(Math.max(200, H - over))
  }
  dpr = Math.min(2, window.devicePixelRatio || 1)
  for (const cv of [canvas, bg]) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr) }
  paintField()
}
const LAWN = { allia: ['#a3ad60', '#99a358'], pass: ['#7d9448', '#748b42'], adrianople: ['#b4a86a', '#aa9e61'], catalaunian: ['#a4ab5e', '#9aa157'], milvian: ['#94a856', '#8b9e4e'], dacia: ['#8a9d4f', '#819449'], forest: ['#6f8a45', '#67813f'], gods: ['#e6e0d0', '#dcd5c3'], lake: ['#94a856', '#8b9e4e'], hills: ['#93a252', '#89984b'], walls: ['#98a95a', '#8fa052'], mountains: ['#8a9d4f', '#819449'], river: ['#97aa58', '#8ea050'],
  sea: ['#4f87ab', '#4a81a4'], hill: ['#8fa24f', '#86994a'], rome: ['#99a95a', '#90a052'], silarius: ['#97aa58', '#8ea050'], desert: ['#d4bf8a', '#cbb57f'], pharsalus: ['#a4ab5e', '#9aa157'], lugdunum: ['#9aa75c', '#91a054'], siege: ['#a3a75a', '#999d52'], alesia: ['#93a352', '#8a9a4b'], plain: ['#aea961', '#a39e59'], zama: ['#b6a766', '#ab9c5d'], olympus: ['#8fa354', '#86994d'], carthage: ['#c4b48e', '#b9a982'], jerusalem: ['#c4b48e', '#b9a982'] }
function paintField() {
  const c = bctx, theme = LEVEL.theme
  c.setTransform(dpr, 0, 0, dpr, 0, 0)
  if (LEVEL.scroll) { c.fillStyle = LEVEL.sea ? '#4f87ab' : '#6f8440'; c.fillRect(0, 0, W, H); return }   // a moving battle: the squares, waves and shore are drawn each frame (drawScroll)
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  // the approach, different for each battle
  const top = ry(0)
  c.fillStyle = '#74853f'; c.fillRect(0, 0, W, top)
  if (theme === 'forest' || theme === 'pass') {   // dark trees above
    c.fillStyle = '#3f5a2c'; c.fillRect(0, 0, W, top)
    for (let x = cell * 0.2; x < W; x += cell * 0.55) { const h = top * (0.7 + rnd() * 0.5); c.fillStyle = rnd() < 0.5 ? '#2f4a22' : '#35522a'; c.beginPath(); c.moveTo(x - cell * 0.3, top); c.lineTo(x, top - h); c.lineTo(x + cell * 0.3, top); c.fill() }
  }
  if (theme === 'gods') {   // Olympus: sky and clouds above the marble
    const sky = c.createLinearGradient(0, 0, 0, top); sky.addColorStop(0, '#8db8d8'); sky.addColorStop(1, '#c9dfec'); c.fillStyle = sky; c.fillRect(0, 0, W, top)
    c.fillStyle = 'rgba(255, 255, 255, .9)'
    for (let x = -cell * 0.3; x < W + cell; x += cell * 0.9) { c.beginPath(); c.ellipse(x, top * (0.55 + rnd() * 0.3), cell * (0.45 + rnd() * 0.25), top * 0.32, 0, 0, TAU); c.fill() }
  }
  if (theme === 'allia') {   // the Allia brook running to the Tiber, and the hill on the right
    c.fillStyle = '#86965a'; c.beginPath(); c.ellipse(W - cell * 0.9, top * 0.95, cell * 1.4, top * 0.75, 0, 0, TAU); c.fill()
    c.strokeStyle = '#6fa3c8'; c.lineWidth = 4; c.beginPath(); c.moveTo(W, top * 0.35); c.bezierCurveTo(W * 0.6, top * 0.7, W * 0.35, top * 0.2, 0, top * 0.55); c.stroke()
  }
  if (theme === 'lake') {   // Lake Regillus on the left
    c.fillStyle = '#c9b48a'; c.beginPath(); c.ellipse(-cell * 0.1, -cell * 0.1, cell * 1.75, cell * 0.92, 0, 0, TAU); c.fill()
    const lake = c.createRadialGradient(0, 0, 4, 0, 0, cell * 1.7); lake.addColorStop(0, '#3f7aa0'); lake.addColorStop(1, '#5d93b5')
    c.fillStyle = lake; c.beginPath(); c.ellipse(-cell * 0.1, -cell * 0.1, cell * 1.65, cell * 0.82, 0, 0, TAU); c.fill()
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.2
    for (const [x, y] of [[0.35, 0.18], [0.9, 0.35], [0.5, 0.5]]) { c.beginPath(); c.moveTo(x * cell - 7, y * cell); c.quadraticCurveTo(x * cell, y * cell - 3, x * cell + 7, y * cell); c.stroke() }
  }
  if (theme === 'hills') {   // the Volscian hills: rocks and pines
    for (const [x, y, r] of [[0.6, 0.35, 0.55], [2.4, 0.2, 0.7], [4.3, 0.4, 0.6]]) { c.fillStyle = '#8a8a6a'; c.beginPath(); c.ellipse(x * cell, y * cell, r * cell, r * cell * 0.55, 0, 0, TAU); c.fill(); c.fillStyle = '#a19f7e'; c.beginPath(); c.ellipse(x * cell - 6, y * cell - 5, r * cell * 0.6, r * cell * 0.3, 0, 0, TAU); c.fill() }
    for (const [x, y] of [[1.4, 0.55], [1.7, 0.4], [3.3, 0.6], [3.6, 0.45], [4.8, 0.7]]) { c.fillStyle = '#3f5a2a'; c.beginPath(); c.moveTo(x * cell, y * cell - 22 * k); c.lineTo(x * cell - 9 * k, y * cell + 4); c.lineTo(x * cell + 9 * k, y * cell + 4); c.fill() }
  }
  if (theme === 'walls') {   // the walls of Veii
    const h = top * 0.62
    c.fillStyle = '#b8864e'; c.fillRect(0, 0, W, h)
    c.strokeStyle = 'rgba(80, 50, 20, .35)'; c.lineWidth = 1
    for (let y = 6, n = 0; y < h; y += 9, n++) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let x = (n % 2) * 9; x < W; x += 18) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, Math.min(h, y + 9)); c.stroke() } }
    c.fillStyle = '#9a6e3e'; for (let x = 0; x < W; x += 16) c.fillRect(x, h, 9, 6)
    c.fillStyle = '#3f2a16'; for (const x of [1.5, 3.5]) { c.beginPath(); c.moveTo(x * cell - 12 * k, h); c.lineTo(x * cell - 12 * k, h - 14 * k); c.arc(x * cell, h - 14 * k, 12 * k, Math.PI, 0); c.lineTo(x * cell + 12 * k, h); c.fill() }
  }
  if (theme === 'mountains') {   // the Apennines
    for (const [x, ht, col] of [[0.4, 0.9, '#7d8796'], [1.6, 1.1, '#6f7a8a'], [2.9, 0.95, '#7d8796'], [4.2, 1.15, '#6f7a8a'], [5.2, 0.8, '#7d8796']]) {
      c.fillStyle = col; c.beginPath(); c.moveTo((x - 0.9) * cell, top); c.lineTo(x * cell, top - ht * top); c.lineTo((x + 0.9) * cell, top); c.fill()
      c.fillStyle = '#eef0f2'; c.beginPath(); c.moveTo(x * cell, top - ht * top); c.lineTo((x - 0.18 * ht) * cell, top - ht * top * 0.78); c.lineTo((x + 0.18 * ht) * cell, top - ht * top * 0.78); c.fill()
    }
  }
  if (theme === 'river') {   // Pyrrhus's camp beyond the field
    for (let x = cell * 0.4; x < W; x += cell * 1.1) { c.fillStyle = '#8a6a9a'; c.beginPath(); c.moveTo(x - cell * 0.3, top * 0.7); c.lineTo(x, top * 0.12); c.lineTo(x + cell * 0.3, top * 0.7); c.fill(); c.fillStyle = '#6a2f6e'; c.fillRect(x - 1, top * 0.04, 2, top * 0.1) }
  }
  if (theme === 'hill' && LEVEL.wagonCarts) { c.fillStyle = '#7f8f4a'; c.fillRect(0, 0, W, top) }   // the wagons themselves are drawn live: they catch fire and roll
  else if (theme === 'hill') {   // the Teutones' wagons below the hill
    c.fillStyle = '#7f8f4a'; c.fillRect(0, 0, W, top)
    for (let x = cell * 0.3; x < W; x += cell * 0.9) { c.fillStyle = '#6b4a2b'; c.fillRect(x, top * 0.45, cell * 0.6, top * 0.25); c.fillStyle = '#d9c89a'; c.beginPath(); c.ellipse(x + cell * 0.3, top * 0.45, cell * 0.3, top * 0.22, 0, Math.PI, 0); c.fill(); c.fillStyle = '#3f2a16'; c.beginPath(); c.arc(x + cell * 0.12, top * 0.72, 4, 0, TAU); c.arc(x + cell * 0.48, top * 0.72, 4, 0, TAU); c.fill() }
  }
  if (theme === 'rome') {   // the countryside outside Rome: umbrella pines and oaks
    c.fillStyle = '#8a9a52'; c.fillRect(0, 0, W, top)
    treeRow(c, 0, top, rnd)
  }
  if (theme === 'silarius') {   // the mountains of Lucania
    for (const [x, ht] of [[0.5, 0.9], [1.9, 1.1], [3.3, 0.85], [4.6, 1.05], [5.7, 0.8]]) { c.fillStyle = '#7d8796'; c.beginPath(); c.moveTo((x - 0.9) * cell, top); c.lineTo(x * cell, top - ht * top); c.lineTo((x + 0.9) * cell, top); c.fill() }
  }
  if (theme === 'desert') {   // dunes, and a camel train bringing arrows
    c.fillStyle = '#e0c992'; c.fillRect(0, 0, W, top)
    c.fillStyle = '#d4b878'; for (const x of [0.2, 0.55, 0.85]) { c.beginPath(); c.ellipse(W * x, top, W * 0.22, top * 0.55, 0, Math.PI, 0); c.fill() }
    for (const x of [0.15, 0.3, 0.45]) { const cx = W * x, cy = top * 0.42; c.fillStyle = '#9a6a3a'; c.beginPath(); c.ellipse(cx, cy, 9, 5, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(cx - 2, cy - 5, 4, 0, TAU); c.fill(); line(c, cx + 8, cy - 2, cx + 12, cy - 9, '#9a6a3a', 3); for (const dx of [-6, -2, 3, 7]) line(c, cx + dx, cy + 3, cx + dx, cy + 11, '#7a4a2a', 1.6) }
  }
  if (theme === 'pharsalus') {   // Pompey's camp on its hill
    c.fillStyle = '#8a9a52'; c.beginPath(); c.moveTo(0, top); c.quadraticCurveTo(W * 0.4, -top * 0.5, W, top * 0.6); c.lineTo(W, top); c.fill()
    for (let x = cell * 0.6; x < W; x += cell * 1.1) { c.fillStyle = '#efe4cc'; c.beginPath(); c.moveTo(x - cell * 0.24, top * 0.6); c.lineTo(x, top * 0.18); c.lineTo(x + cell * 0.24, top * 0.6); c.fill() }
  }
  if (theme === 'sea') {   // the headland of Actium, with Apollo's temple, beyond the open sea
    c.fillStyle = '#4f87ab'; c.fillRect(0, 0, W, top)
    c.fillStyle = '#9a9468'; c.beginPath(); c.moveTo(W * 0.55, 0); c.quadraticCurveTo(W * 0.7, top * 0.7, W, top * 0.5); c.lineTo(W, 0); c.fill()
    c.fillStyle = '#efe4cc'; c.fillRect(W * 0.8, top * 0.12, 18, top * 0.24); c.beginPath(); c.moveTo(W * 0.8 - 3, top * 0.13); c.lineTo(W * 0.8 + 9, top * 0.02); c.lineTo(W * 0.8 + 21, top * 0.13); c.fill()
  }
  if (theme === 'alesia') {   // the hilltop town of Alesia, with its stone-and-timber wall and round huts
    c.fillStyle = '#7f8f4a'; c.beginPath(); c.moveTo(0, top); c.quadraticCurveTo(W / 2, -top * 0.9, W, top); c.fill()
    c.fillStyle = '#9a8a6a'; c.fillRect(W * 0.12, top * 0.5, W * 0.76, top * 0.22)
    c.strokeStyle = '#6b5a3a'; c.lineWidth = 1; for (let x = W * 0.12; x < W * 0.88; x += 10) { c.beginPath(); c.moveTo(x, top * 0.5); c.lineTo(x, top * 0.72); c.stroke() }
    for (const x of [0.25, 0.42, 0.58, 0.75]) { c.fillStyle = '#c9b48a'; c.fillRect(W * x - 8, top * 0.28, 16, top * 0.22); c.fillStyle = '#8a6a3a'; c.beginPath(); c.moveTo(W * x - 11, top * 0.3); c.lineTo(W * x, top * 0.08); c.lineTo(W * x + 11, top * 0.3); c.fill() }
  }
  if (theme === 'siege') {   // Akragas on its hill, behind golden stone walls
    c.fillStyle = '#a89a6a'; c.beginPath(); c.moveTo(0, top); c.quadraticCurveTo(W / 2, -top * 0.7, W, top); c.fill()
    c.fillStyle = '#d4b46a'; c.fillRect(W * 0.1, top * 0.42, W * 0.8, top * 0.32)
    c.fillStyle = '#b8964e'; for (let x = W * 0.1; x < W * 0.9; x += 14) c.fillRect(x, top * 0.34, 8, 6)
    c.fillStyle = '#efe4cc'; for (const x of [0.3, 0.5, 0.7]) { c.fillRect(W * x - 9, top * 0.12, 18, top * 0.3); c.beginPath(); c.moveTo(W * x - 11, top * 0.13); c.lineTo(W * x, top * 0.02); c.lineTo(W * x + 11, top * 0.13); c.fill() }
  }
  if (theme === 'plain') {   // the open plain of Apulia, the River Aufidus beyond
    c.fillStyle = '#b9a76a'; c.fillRect(0, 0, W, top)
    c.strokeStyle = '#5d93b5'; c.lineWidth = cell * 0.16; c.beginPath(); c.moveTo(0, top * 0.3); c.bezierCurveTo(W * 0.3, top * 0.05, W * 0.6, top * 0.5, W, top * 0.2); c.stroke()
  }
  if (theme === 'zama') {   // a dry North African plain, with palms
    c.fillStyle = '#c9ad6a'; c.fillRect(0, 0, W, top)
    for (const x of [0.6, 2.2, 4.1, 5.4]) { const px = x * cell; line(c, px, top * 0.95, px + 4, top * 0.22, '#6b4a2b', 3); c.fillStyle = '#4f7a3a'; for (const a of [-2.6, -2, -1.3, -0.7, -0.1]) { c.beginPath(); c.ellipse(px + 4 + Math.cos(a) * 10, top * 0.22 + Math.sin(a) * 5, 11, 3, a, 0, TAU); c.fill() } }
  }
  if (theme === 'olympus') {   // Mount Olympus behind, the sea to the right
    c.fillStyle = '#7d8796'; c.beginPath(); c.moveTo(-cell * 0.5, top); c.lineTo(W * 0.35, -top * 0.2); c.lineTo(W * 0.82, top); c.fill()
    c.fillStyle = '#eef0f2'; c.beginPath(); c.moveTo(W * 0.35, -top * 0.2); c.lineTo(W * 0.28, top * 0.25); c.lineTo(W * 0.42, top * 0.25); c.fill()
    c.fillStyle = '#5d93b5'; c.fillRect(W * 0.82, 0, W * 0.18, top)
  }
  if (theme === 'milvian' && LEVEL.riverSides) {   // above the field: the Tiber, and Maxentius's bridge of boats over it
    c.fillStyle = '#4f87ab'; c.fillRect(0, 0, W, top)
    const bx0 = lx(2) - cell / 2, bx1 = lx(COLS - 3) + cell / 2
    for (let i = 0; i < 5; i++) { const x = bx0 + (bx1 - bx0) * (i + 0.5) / 5; c.fillStyle = '#5a3a22'; c.beginPath(); c.ellipse(x, top * 0.5, (bx1 - bx0) / 12, top * 0.42, 0, 0, TAU); c.fill() }   // the boats
    c.fillStyle = '#8a6236'; c.fillRect(bx0, top * 0.25, bx1 - bx0, top * 0.5); c.strokeStyle = 'rgba(60, 40, 20, .5)'; c.lineWidth = 1; for (let x = bx0; x < bx1; x += cell * 0.18) { c.beginPath(); c.moveTo(x, top * 0.25); c.lineTo(x, top * 0.75); c.stroke() }   // the planks laid across them
  }
  if (theme === 'lugdunum') {   // Lugdunum on its hill above the Saône, in winter
    c.fillStyle = '#7aa6c2'; c.beginPath(); c.moveTo(0, top * 0.55); c.quadraticCurveTo(W * 0.3, top * 0.8, W * 0.55, top * 0.62); c.lineTo(W * 0.55, top * 0.82); c.quadraticCurveTo(W * 0.3, top * 1.0, 0, top * 0.78); c.fill()   // the river
    c.fillStyle = '#8a9a5a'; c.beginPath(); c.moveTo(W * 0.48, top); c.quadraticCurveTo(W * 0.72, -top * 0.45, W, top * 0.15); c.lineTo(W, top); c.fill()   // the hill of Fourvière
    c.fillStyle = '#d8cdb4'; c.fillRect(W * 0.6, top * 0.5, W * 0.4, top * 0.06)   // the town wall
    for (const [x, y] of [[0.64, 0.34], [0.72, 0.22], [0.8, 0.16], [0.88, 0.2], [0.95, 0.26], [0.76, 0.36], [0.9, 0.38]]) { c.fillStyle = '#efe4cc'; c.fillRect(W * x - 6, top * y, 12, 9); c.fillStyle = '#b5563a'; c.beginPath(); c.moveTo(W * x - 8, top * y); c.lineTo(W * x, top * y - 6); c.lineTo(W * x + 8, top * y); c.fill() }   // houses with tiled roofs
    c.fillStyle = 'rgba(245, 247, 250, .55)'; for (const [x, y] of [[0.1, 0.2], [0.3, 0.3], [0.2, 0.42], [0.42, 0.25]]) { c.beginPath(); c.ellipse(W * x, top * y, 14, 4, 0, 0, TAU); c.fill() }   // patches of February snow
  }
  if (theme === 'dacia') {   // the Carpathians: forested slopes and snowy peaks above the field
    c.fillStyle = '#7d8a9a'; c.beginPath(); c.moveTo(0, top); for (let i = 0; i <= 8; i++) c.lineTo(W * i / 8, top * (i % 2 ? 0.05 : 0.45) + (i % 3) * top * 0.08); c.lineTo(W, top); c.fill()
    c.fillStyle = '#eef1f4'; for (let i = 1; i <= 7; i += 2) { const x = W * i / 8, y = top * 0.05 + (i % 3) * top * 0.08; c.beginPath(); c.moveTo(x, y); c.lineTo(x - W * 0.035, y + top * 0.16); c.lineTo(x + W * 0.035, y + top * 0.16); c.fill() }   // snow on the peaks
    c.fillStyle = '#3d5628'; for (let x = 0; x < W; x += cell * 0.22) { const h = top * (0.3 + 0.12 * Math.sin(x * 0.07)); c.beginPath(); c.moveTo(x - cell * 0.13, top); c.lineTo(x, top - h); c.lineTo(x + cell * 0.13, top); c.fill() }   // pine forest on the lower slopes
  }
  if (theme === 'jerusalem') {   // the city of pale stone on its hills (the Temple itself stands inside the walls, at the top of the field)
    c.fillStyle = '#cdbb94'; c.beginPath(); c.moveTo(0, top); c.quadraticCurveTo(W * 0.3, -top * 0.3, W * 0.55, top * 0.4); c.quadraticCurveTo(W * 0.8, -top * 0.2, W, top); c.fill()
    c.fillStyle = '#eee3c8'; for (let i = 0; i < 12; i++) c.fillRect(W * (0.03 + i * 0.08), top * (0.3 + ((i * 7) % 4) * 0.12), cell * 0.28, top * 0.4)
  }
  if (theme === 'carthage') {   // the city rising to the Byrsa, its citadel
    c.fillStyle = '#c9b48a'; c.beginPath(); c.moveTo(W * 0.15, top); c.quadraticCurveTo(W * 0.5, -top * 0.6, W * 0.85, top); c.fill()
    c.fillStyle = '#efe4cc'; for (let i = 0; i < 9; i++) c.fillRect(W * (0.06 + i * 0.105), top * (0.42 + (i % 3) * 0.12), cell * 0.32, top * 0.5)
    c.fillStyle = '#e8dcc0'; c.fillRect(W * 0.44, top * 0.08, W * 0.12, top * 0.3); c.fillStyle = '#b8964e'; c.beginPath(); c.moveTo(W * 0.42, top * 0.1); c.lineTo(W * 0.5, -top * 0.04); c.lineTo(W * 0.58, top * 0.1); c.fill()
  }
  // the lawn: a checkerboard of squares
  for (let r = 0; r < ROWS; r++) for (let col = 0; col < COLS; col++) {
    c.fillStyle = LAWN[theme][(r + col) % 2]
    c.fillRect(col * cell, ry(r), cell, cell)
    if (LEVEL.cobbles) {   // a paved Roman road: four worn grey stones to a square, with dark joints between them
      c.fillStyle = '#a39d91'; c.fillRect(col * cell, ry(r), cell, cell)
      const q = cell / 2, gap = Math.max(1.5, cell * 0.035)
      for (let i = 0; i < 4; i++) { const x = col * cell + (i % 2) * q + gap / 2, y = ry(r) + Math.floor(i / 2) * q + gap / 2, v = rnd()
        const d = (r + col) % 2 ? -14 : 0   // every other square a shade darker, so the squares can be told apart
        c.fillStyle = `rgb(${Math.round(206 + d + v * 22)}, ${Math.round(201 + d + v * 20)}, ${Math.round(190 + d + v * 18)})`; rr(c, x, y, q - gap, q - gap, q * 0.18); c.fill()
        c.fillStyle = 'rgba(255, 255, 255, .12)'; rr(c, x + q * 0.08, y + q * 0.08, (q - gap) * 0.55, (q - gap) * 0.3, q * 0.12); c.fill()   // the worn, lighter top of the stone
        c.fillStyle = 'rgba(40, 36, 30, .18)'; c.fillRect(x + q * 0.2, y + (q - gap) * 0.75, (q - gap) * 0.5, 1)   // a crack or two
      }
      c.strokeStyle = 'rgba(90, 84, 72, .55)'; c.lineWidth = Math.max(1.5, cell * 0.04); c.strokeRect(col * cell + 0.5, ry(r) + 0.5, cell - 1, cell - 1)   // a deeper joint around each square
    }
  }
  if (LEVEL.closed && LEVEL.riverSides) for (const l of LEVEL.closed) {   // the Tiber along both sides of the narrow ground
    c.fillStyle = '#4f87ab'; c.fillRect(l * cell, top, cell, ry(ROWS) - top)
  }
  if (LEVEL.closed && LEVEL.riverSides) for (const l of LEVEL.closed) for (const d of [-1, 1]) if (!LEVEL.closed.includes(l + d) && l + d >= 0 && l + d < COLS) { c.fillStyle = '#c9b98a'; c.fillRect(d > 0 ? (l + 1) * cell - 3 : l * cell, top, 3, ry(ROWS) - top) }   // the bank
  if (LEVEL.closed && !LEVEL.riverSides) for (const l of LEVEL.closed) {   // woods close these lanes
    c.fillStyle = '#3f5a2c'; c.fillRect(l * cell, top, cell, ry(ROWS) - top)
    for (let y = top; y < ry(ROWS); y += cell * 0.5) { c.fillStyle = rnd() < 0.5 ? '#2f4a22' : '#35522a'; c.beginPath(); c.arc(l * cell + cell * (0.3 + rnd() * 0.4), y + cell * 0.25, cell * 0.32, 0, TAU); c.fill() }
  }
  if (LEVEL.sea && !LEVEL.scroll) for (let i = 0; i < 160; i++) {   // little waves (at Actium they roll past instead: drawn each frame)
    const x = rnd() * W, y = top + rnd() * (ry(ROWS) - top)
    c.strokeStyle = 'rgba(230, 240, 250, .28)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - 5, y); c.quadraticCurveTo(x, y - 3, x + 5, y); c.stroke()
  }
  if (!LEVEL.sea) for (let i = 0; i < 520; i++) {
    const x = rnd() * W, y = rnd() * ry(ROWS)
    c.strokeStyle = rnd() < 0.5 ? 'rgba(60, 80, 30, .3)' : 'rgba(215, 225, 140, .22)'; c.lineWidth = 1
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + (rnd() - 0.5) * 3, y - 4); c.stroke()
  }
  for (let i = 0; i < 14; i++) { c.fillStyle = rnd() < 0.5 ? '#f2e6c8' : '#e9c44a'; c.beginPath(); c.arc(rnd() * W, top + rnd() * (ry(ROWS) - top), 1.6, 0, TAU); c.fill() }
  if (LEVEL.uphill) { const g = c.createLinearGradient(0, top, 0, ry(ROWS)); g.addColorStop(0, 'rgba(255, 255, 255, 0)'); g.addColorStop(1, 'rgba(60, 40, 20, .14)'); c.fillStyle = g; c.fillRect(0, top, W, ry(ROWS) - top) }   // the slope up to the Roman lines
  if (LEVEL.ditch != null && LEVEL.river) {   // a river across the field
    const y = ry(LEVEL.ditch)
    c.fillStyle = '#5d93b5'; c.fillRect(0, y + cell * 0.1, W, cell * 0.8)
    c.strokeStyle = 'rgba(230, 240, 250, .45)'; c.lineWidth = 1.4; for (let x = cell * 0.2; x < W; x += cell * 0.5) { c.beginPath(); c.moveTo(x, y + cell * 0.45); c.quadraticCurveTo(x + cell * 0.12, y + cell * 0.38, x + cell * 0.24, y + cell * 0.45); c.stroke() }
  } else if (LEVEL.ditch != null) {   // the siege ditch: a trench with stakes
    const y = ry(LEVEL.ditch)
    c.fillStyle = '#7a5a36'; c.fillRect(0, y + cell * 0.18, W, cell * 0.64)
    c.fillStyle = '#5e4428'; c.fillRect(0, y + cell * 0.34, W, cell * 0.32)
    c.fillStyle = '#4a3420'; for (let x = cell * 0.1; x < W; x += cell * 0.35) { c.beginPath(); c.moveTo(x, y + cell * 0.84); c.lineTo(x + cell * 0.06, y + cell * 0.62); c.lineTo(x + cell * 0.12, y + cell * 0.84); c.fill() }
  }
  for (const [l, r] of LEVEL.sandPatches ?? []) {   // soft sand: pale, rippled, a few tufts of dry grass
    const x0 = l * cell, y0 = ry(r)
    const cx = x0 + cell / 2, cy = y0 + cell * 0.6
    c.fillStyle = 'rgba(120, 90, 50, .18)'; c.beginPath(); c.ellipse(cx + cell * 0.05, cy + cell * 0.2, cell * 0.48, cell * 0.16, 0, 0, TAU); c.fill()   // its shadow
    c.fillStyle = '#ecd9a6'; c.beginPath(); c.moveTo(cx - cell * 0.48, cy + cell * 0.2); c.quadraticCurveTo(cx - cell * 0.15, cy - cell * 0.5, cx + cell * 0.12, cy - cell * 0.42); c.quadraticCurveTo(cx + cell * 0.4, cy - cell * 0.2, cx + cell * 0.48, cy + cell * 0.2); c.closePath(); c.fill()   // the dune, its sunlit side
    c.fillStyle = '#cfb27a'; c.beginPath(); c.moveTo(cx + cell * 0.12, cy - cell * 0.42); c.quadraticCurveTo(cx + cell * 0.4, cy - cell * 0.2, cx + cell * 0.48, cy + cell * 0.2); c.quadraticCurveTo(cx + cell * 0.2, cy, cx + cell * 0.12, cy - cell * 0.42); c.fill()   // the steep side in shade
    c.strokeStyle = 'rgba(255, 245, 215, .8)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(cx - cell * 0.3, cy + cell * 0.05); c.quadraticCurveTo(cx - cell * 0.05, cy - cell * 0.38, cx + cell * 0.12, cy - cell * 0.42); c.stroke()   // the crest
    c.strokeStyle = 'rgba(160, 130, 80, .45)'; c.lineWidth = 1; for (let i = 0; i < 3; i++) { const yy = cy + cell * (-0.05 + i * 0.09); c.beginPath(); c.moveTo(cx - cell * (0.36 - i * 0.04), yy + cell * 0.08); c.quadraticCurveTo(cx - cell * 0.12, yy - cell * 0.04, cx + cell * 0.05, yy + cell * 0.02); c.stroke() }   // ripples
  }
  for (const [l, r] of LEVEL.thickets ?? []) {   // a thicket: brambles and young trees, where warriors lie in wait
    const x0 = l * cell, y0 = ry(r)
    c.fillStyle = 'rgba(20, 40, 18, .35)'; c.beginPath(); c.ellipse(x0 + cell / 2, y0 + cell * 0.62, cell * 0.46, cell * 0.3, 0, 0, TAU); c.fill()
    for (let i = 0; i < 11; i++) { const bx = x0 + cell * (0.14 + rnd() * 0.72), by = y0 + cell * (0.25 + rnd() * 0.55), br = cell * (0.11 + rnd() * 0.08); c.fillStyle = ['#2f4a26', '#3a5a2c', '#476b34', '#2a4222'][i % 4]; c.beginPath(); c.arc(bx, by, br, 0, TAU); c.fill() }
    for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(150, 190, 110, .35)'; c.beginPath(); c.arc(x0 + cell * (0.2 + rnd() * 0.6), y0 + cell * (0.25 + rnd() * 0.4), cell * 0.04, 0, TAU); c.fill() }
  }
  for (const [l, r] of LEVEL.rough ?? []) {   // rough, stony ground
    c.fillStyle = 'rgba(120, 110, 90, .45)'; c.fillRect(l * cell + 3, ry(r) + 3, cell - 6, cell - 6)
    for (let i = 0; i < 8; i++) { c.fillStyle = rnd() < 0.5 ? '#8f8a7a' : '#a8a28e'; c.beginPath(); c.ellipse(l * cell + cell * (0.15 + rnd() * 0.7), ry(r) + cell * (0.2 + rnd() * 0.65), cell * (0.05 + rnd() * 0.07), cell * (0.04 + rnd() * 0.04), 0, 0, TAU); c.fill() }
  }
  // the camp: trodden earth, a palisade, tents (on two fronts: Caesar's outer wall, and the plain beyond)
  const camp = ry(ROWS)
  if (LEVEL.backRiver) {   // the Allia: the Tiber behind the Roman line, where the camp would be
    const g = c.createLinearGradient(0, camp, 0, H); g.addColorStop(0, '#6fa3c8'); g.addColorStop(1, '#3f7299')
    c.fillStyle = '#c9b48a'; c.fillRect(0, camp, W, cell * 0.08)   // the bank
    c.fillStyle = g; c.fillRect(0, camp + cell * 0.08, W, H - camp)
    c.strokeStyle = 'rgba(255, 255, 255, .35)'; c.lineWidth = 1.2
    for (let k = 0; k < COLS * 2; k++) { const x = (k + 0.3) * cell * 0.5, y = camp + cell * (0.3 + (k % 3) * 0.17); c.beginPath(); c.moveTo(x - 7, y); c.quadraticCurveTo(x, y - 3, x + 7, y); c.stroke() }
    return
  }
  if (LEVEL.sea) {   // at sea: Octavian's harbour, where the reserve squadron waits behind a boom of floating logs
    c.fillStyle = '#3f7299'; c.fillRect(0, camp, W, H - camp)
    for (let x = 0; x < W; x += cell * 0.3) { c.fillStyle = '#6b4a2b'; rr(c, x + 2, camp + 1, cell * 0.24, cell * 0.08, 3); c.fill() }
    c.fillStyle = '#c9b48a'; c.fillRect(0, H - cell * 0.12, W, cell * 0.12)
    return
  }
  if (LEVEL.midGate != null) {   // the Colline Gate: Rome's wall across the middle of the field; open ground at the bottom too
    c.fillStyle = '#8a9a52'; c.fillRect(0, camp, W, H - camp)
    treeRow(c, camp, H, rnd)   // the same trees as at the top
    const gy = ry(LEVEL.midGate)
    c.fillStyle = '#b8a47e'; c.fillRect(0, gy + cell * 0.08, W, cell * 0.84)
    c.strokeStyle = 'rgba(90, 70, 45, .5)'; c.lineWidth = 1; for (let r = 0; r < 3; r++) { const yy = gy + cell * (0.08 + r * 0.28); c.beginPath(); c.moveTo(0, yy); c.lineTo(W, yy); c.stroke() }
    return
  }
  if (LEVEL.twoFronts) {
    c.fillStyle = '#86964a'; c.fillRect(0, camp, W, H - camp)
    const stake = cell * 0.13
    for (const y of [camp, top]) for (let x = 0; x < W + stake; x += stake) {   // the outer wall, and the inner wall facing the town
      c.fillStyle = '#7a5636'; c.fillRect(x, y + 2, stake - 2, cell * 0.12)
      c.beginPath(); c.moveTo(x, y + 2); c.lineTo(x + (stake - 2) / 2, y - cell * 0.06); c.lineTo(x + stake - 2, y + 2); c.fill()
    }
    return
  }
  c.fillStyle = '#b59a6a'; c.fillRect(0, camp, W, H - camp)
  c.fillStyle = 'rgba(90, 60, 30, .18)'; for (let i = 0; i < 60; i++) c.fillRect(rnd() * W, camp + rnd() * (H - camp), 2, 1)
  for (let x = cell * 0.6; x < W; x += cell * 1.3) {
    c.fillStyle = '#efe4cc'; c.beginPath(); c.moveTo(x - cell * 0.32, H); c.lineTo(x, H - cell * 0.42); c.lineTo(x + cell * 0.32, H); c.fill()
    c.strokeStyle = '#b8a47e'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, H - cell * 0.42); c.lineTo(x, H); c.stroke()
  }
  const stake = cell * 0.13
  for (let x = 0; x < W + stake; x += stake) {
    c.fillStyle = '#7a5636'; c.fillRect(x, camp + 2, stake - 2, cell * 0.16)
    c.beginPath(); c.moveTo(x, camp + 2); c.lineTo(x + (stake - 2) / 2, camp - cell * 0.07); c.lineTo(x + stake - 2, camp + 2); c.fill()
  }
  c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, camp + cell * 0.16 + 2, W, 3)
}

// ---------- the game ----------
let G = null, levelIndex = 0
const EASE = 0.85   // every enemy's health is scaled by this: the easy knob for the whole campaign
const SAVE_KEY = 'hold-the-line-progress-v1'
let progress = { stars: {} }
try { const saved = JSON.parse(localStorage.getItem(SAVE_KEY)); if (saved?.stars) progress = saved } catch {}
const saveProgress = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)) } catch {} }
const unlocked = () => true   // a prototype for testing: every battle is open
const BLOCKS = { phalanx3: { type: 'pikeman' }, legion3: { type: 'pompeian', half: 1 }, alb3: { type: 'albinian', half: 1 }, iron3: { type: 'ironhorse', half: 1 }, march: { type: 'maxlegion', road: true, deep: 2 } }   // blocks that march as one: the phalanx (wider at a low score), Pompey's legion (always three)
function buildQueue(score = G?.score ?? quizScore) {
  const q = []
  let block = 0
  const LEADERS = ['chief', 'legate', 'alblegate', 'spartacus', 'arminius', 'attila', 'brennus', 'flagship', 'cleoflag', 'wagon', 'gothwagon', 'boulder', 'firelog', 'warmachine', 'zenobia']
  for (const w of LEVEL.waves) {
    const gap = LEVEL.gap ?? (w.big ? 0.7 : 1.6), troops = w.foes.filter(t => !LEADERS.includes(t))
    const extra = w.from === 'line' ? 0 : Math.round(troops.length * ((LEVEL.more ?? 1) * pressureFor(score) - 1))   // a wider field needs more men to fill it, and a weak test score brings more
    const foes = [...w.foes, ...Array.from({ length: extra }, (_, i) => troops[i % troops.length]).map(t => BLOCKS[t]?.type ?? t).map(t => FOES[t]?.pushers ? 'german' : t).filter(t => !FOES[t]?.bolt && !FOES[t]?.fan)]   // the extra men come singly, never as whole phalanx blocks (and never as another burning wall)
    if (LEVEL.swarm) foes.push(...Array(w.big ? 4 : 2).fill(LEVEL.swarm))   // a battle with a swarm of weak fighters (Carthage's freed slaves)
    const t0 = w.t + (LEVEL.delay ?? 0)   // a later start: more time to build before the first waves
    foes.forEach((type, i) => {
      if (BLOCKS[type]?.road) { block++; const lanes = [...Array(COLS).keys()].filter(l => !LEVEL.closed?.includes(l)); for (let d = 0; d < BLOCKS[type].deep; d++) for (const l of lanes) q.push({ t: t0 + i * gap, type: BLOCKS[type].type, wave: w, block, road: true, lane: l, y0: -0.75 - d * 0.9 }) }   // a legion across the whole road, rank behind rank
      else if (BLOCKS[type]) { block++; const half = BLOCKS[type].half ?? (score >= 80 || COLS < 5 ? 1 : 2); for (let off = -half; off <= half; off++) q.push({ t: t0 + i * gap, type: BLOCKS[type].type, wave: w, block, off, half }) }   // a block of the phalanx: three lanes wide, five below 80%
      else if (w.from === 'line') q.push({ t: t0, type, wave: w, lane: i % COLS })   // a line across the whole field, all at once
      else q.push({ t: t0 + i * gap, type, wave: w, ...((LEVEL.admiral || LEVEL.stages) && Array.isArray(w.from) ? { lane: w.from[i % w.from.length] } : {}) })   // Actium: the lane is known in advance (the warning shadow)
    })
  }
  return q.sort((a, b) => a.t - b.t)
}
// the lanes the equites start under: the middle ones first (a closed lane never gets one)
function equitesAt(n) {
  const order = [...Array(COLS).keys()].filter(l => !LEVEL.closed?.includes(l)).sort((a, b) => Math.abs(a - (COLS - 1) / 2) - Math.abs(b - (COLS - 1) / 2) || a - b)
  const have = new Set(order.slice(0, n))
  return Array.from({ length: COLS }, (_, l) => ({ state: have.has(l) ? 'ready' : 'none', y: eqHome() }))
}
function newGame(i = levelIndex, score = quizScore) {
  levelIndex = i; LEVEL = LEVELS[i]; COLS = LEVEL.cols ?? 5; ROWS = LEVEL.rows ?? 7
  if (LEVEL.sand) { LEVEL.sandPatches = []; while (LEVEL.sandPatches.length < LEVEL.sand) { const c = [Math.floor(Math.random() * COLS), 2 + Math.floor(Math.random() * (ROWS - 5))]; if (!LEVEL.sandPatches.some(([l, r]) => Math.abs(l - c[0]) + Math.abs(r - c[1]) < 2)) LEVEL.sandPatches.push(c) } }   // soft sand, somewhere else every battle
  if (LEVEL.thicketRows) { LEVEL.thickets = []; let last = -9; for (let r = LEVEL.thicketRows[0]; r <= LEVEL.thicketRows[1]; r++) { if (r === LEVEL.ditch) continue; let l; do l = Math.floor(Math.random() * COLS); while (Math.abs(l - last) < 2); LEVEL.thickets.push([l, r]); last = l } }   // the thickets grow somewhere else every battle
  const army = armyFor(score, LEVELS[i])
  LEVEL.waves.forEach(w => { w.announced = false }); for (const st of LEVEL.storms ?? []) { st.warned = false; st.over = false }
  G = {
    t: 0, phase: 'ready', speed: G?.speed ?? 1, paused: false, rations: army.grain, vets: army.vets, score, ids: 0,
    units: [], foes: [], shots: [], foeShots: [], runners: [], drops: [], fx: [], corpses: [],
    equites: equitesAt(army.equites), lives: army.lives ?? 0,
    equitesTop: LEVEL.twoFronts ? equitesAt(army.equites).map(e => ({ ...e, y: TOP_EQ })) : [],   // on two fronts: as many at the top as at the bottom, in the same lanes
    cool: Object.fromEntries(LEVEL.units.map(t => [t, LEVEL.recharge?.[t] != null || LEVEL.rechargeAll != null ? 0 : { triarius: 15, caltrops: 20, shed: 10, pigs: 10 }[t] ?? 0])),   // a battle's own recharges start ready
    queue: buildQueue(score), total: 0, spawned: 0, killed: 0, lost: 0, nextSky: 4, shake: 0,
    introduced: new Set(), selected: null, dismiss: false, hover: null, lastLane: -1, tips: {},
    hasMedicus: army.medicus, medicus: army.medicus ? MEDICUS.heals : 0, medicusWait: 0, heal: false,
    hasAugur: army.augur, augur: army.augur ? 1 : 0, blessUntil: -1,
    cw: LEVEL.cityWall ? { seg: Array.from({ length: COLS }, (_, l) => LEVEL.cityWall.gates ? (LEVEL.cityWall.gates.includes(l) ? (LEVEL.cityWall.gateCycle ? Infinity : LEVEL.cityWall.gateHp ?? 0) : Infinity) : LEVEL.cityWall.hp), next: LEVEL.cityWall.from, warned: false, hit: Array(COLS).fill(0), gateUntil: -1, openGate: null, gateTurn: 0, nextGate: LEVEL.cityWall.gateEvery ?? 1e9, entered: 0 } : null,
    lobs: [],
    walls: LEVEL.walls ? { hp: LEVEL.walls.hp, next: LEVEL.walls.from, hit: 0, warned: false, stuck: [] } : null,
    carts: Array(COLS).fill(!!LEVEL.wagonCarts), igniting: [],
    houses: (LEVEL.houses ?? []).map(([lane, row]) => ({ lane, row, burned: false })), blocks: {}, events: (LEVEL.events ?? []).map(e => ({ ...e })), charges: 0,
  }
  G.total = G.queue.length
  if (LEVEL.cityWall?.gateCycle) {   // each gate on its own timer, starting at random: about half are open at any time
    G.cw.cycle = {}
    LEVEL.cityWall.gates.forEach((l, i) => { const open = i % 2 === 0 ? Math.random() < 0.7 : Math.random() < 0.3; G.cw.cycle[l] = { open, doors: open ? 1 : 0, next: 4 + Math.random() * LEVEL.cityWall.gateCycle } })
  }
  G.admiral = null; G.march = 0; G.halted = false
  if (LEVEL.reinforce) { G.vets = Object.fromEntries(LEVEL.units.map(t => [t, 0])); G.rations = 0; G.reinf = planReinforcements(score) }   // no grain: the army arrives with the waves
  G.posts = null
  if (LEVEL.rampart) {   // the posts on the earthen wall: in different lanes every battle, manned one after another as the battle goes on
    const R_ = LEVEL.rampart, lanes = []
    for (let tries = 0; lanes.length < R_.posts && tries < 200; tries++) { const l = Math.floor(Math.random() * COLS); if (lanes.every(x => Math.abs(x - l) >= 2)) lanes.push(l) }
    G.posts = lanes.map((lane, i) => ({ lane, at: R_.at[i], up: false, hp: R_.hp, max: R_.hp, next: R_.at[i] + 2.5, anim: 0, hurt: 0 }))
  }
  G.flagHits = army.flagHits ?? 0; G.flagMax = G.flagHits; G.flagHurt = 0
  if (army.admiral) {   // Actium: Octavian's flagship, a ship on the field like the others but far stronger; it sails in from below to the middle
    const sea = [...Array(COLS).keys()].filter(l => !LEVEL.closed?.includes(l)), lane = sea[Math.floor((sea.length - 1) / 2)], row = Math.floor(ROWS / 2)
    G.units.push({ type: 'octavian', lane, row, hp: army.admiral, max: army.admiral, cd: 0, anim: 0, hurt: 0, armed: false, arm: 0, aiming: false, fighting: false, fromLane: lane, fromRow: ROWS + 1.5, travel: 5, travelT: 0 })
  }
  G.resolved = {}
  renderTray(); renderBar(true); updateCount(); $('level').textContent = LEVEL.name
  layout()
}

function spawn(type, lane = null, y = -0.75, dir = 1) {
  if (dir < 0 && y === -0.75) y = ROWS + 0.75   // from below: they come up out of the far side
  if (type === 'elephant+calf') {   // the calf walks a little ahead of its mother
    const mother = spawn('elephant'), calf = spawn('calf', mother.lane, -0.05)
    calf.mother = mother; calf.speed = mother.speed; G.spawned--
    return mother
  }
  const F = FOES[type]
  let from = null
  if (lane == null && LEVEL.gates) {   // out of a city gate, sometimes fanning out to the next lane
    from = LEVEL.gates[Math.floor(Math.random() * LEVEL.gates.length)]
    lane = Math.random() < 0.55 ? from : Math.max(0, Math.min(COLS - 1, from + (Math.random() < 0.5 ? -1 : 1)))
  }
  if (lane == null && F.flanks) lane = [0, 1, COLS - 2, COLS - 1][Math.floor(Math.random() * 4)]   // they close in from the sides
  if (lane == null) {
    let tries = 0   // with one god at a time, never one right behind another: their name tags would overlap
    const busy = l => LEVEL.gap && tries < 30 && G.foes.some(f => f.lane === l && f.hp > 0 && f.y < 1.8)
    do { lane = Math.floor(Math.random() * COLS); tries++ } while ((lane === G.lastLane && Math.random() < 0.7) || LEVEL.closed?.includes(lane) || busy(lane))
  }
  if (LEVEL.closed?.includes(lane)) lane = lane < COLS / 2 ? lane + 1 : lane - 1   // the woods close the outer lanes
  G.lastLane = lane
  const hp = Math.round(F.hp * EASE * (LEVEL.foeHp ?? 1)), tired = LEVEL.tired && G.t < LEVEL.tired
  const f = { id: ++G.ids, born: G.t, type, lane, fromLane: from, y, dir, hp, max: hp, shield: F.shield ?? 0, shieldMax: F.shield ?? 0, tired,
    speed: F.speed * (0.92 + Math.random() * 0.16) * (tired ? 0.55 : 1), jumped: false, jump: null, eating: null, flash: 0, cd: 1, anim: 0, shooting: false, fleeing: false, phase: Math.random() * TAU, dx: (Math.random() - 0.5) * 0.12 }
  G.foes.push(f)
  G.spawned++
  if (tired && !G.tips.tired) { G.tips.tired = true; announce('Pyrrhus’s men arrive exhausted after getting lost on a night march!', false, 3600) }
  return f
}
function spawnEntry(e) {
  if (e.road) { const f = spawn(e.type, e.lane, e.y0); f.block = e.block; f.speed = FOES[e.type].speed; f.dx = 0; return f }   // a rank of the marching legion
  if (e.wave.from === 'line') { const f = spawn(e.type, e.lane); f.speed = FOES[e.type].speed; f.dx = 0; return f }   // in step, so the line stays a line
  if (e.lane != null) return spawn(e.type, e.lane)   // sent down a given lane (the warriors behind a wagon)
  if (FOES[e.type].wagon && LEVEL.houseWagons) {   // one of the wagons of the laager, inside the field, catches fire; two seconds later it rolls down its lane
    const open = G.houses.filter(h => !h.burned && !G.igniting.some(g => g.house === h))
    if (!open.length) return null   // none left to burn
    const h = open[Math.floor(Math.random() * open.length)]
    G.igniting.push({ lane: h.lane, row: h.row, house: h, at: G.t, roll: G.t + 2.2, type: e.type }); sfx.crack()
    if (!G.tips.ignite) { G.tips.ignite = true; announce('A Gothic wagon catches fire! In a moment it will roll down its lane: get your men out of the way.', true, 3400) }
    return null
  }
  if (FOES[e.type].wagon && LEVEL.wagonCarts) {   // a wagon at the top catches fire; two seconds later it rolls down its lane
    const lanes = G.carts.map((v, l) => v ? l : null).filter(l => l != null && !G.igniting.some(g => g.lane === l))
    const lane = lanes.length ? lanes[Math.floor(Math.random() * lanes.length)] : Math.floor(Math.random() * COLS)
    G.igniting.push({ lane, at: G.t, roll: G.t + 2.2, type: e.type }); sfx.crack()
    if (!G.tips.ignite) { G.tips.ignite = true; announce('A wagon catches fire at the top! In a moment it will roll down its lane.', true, 3200) }
    return null
  }
  if (FOES[e.type].bolt || FOES[e.type].fan) {   // Pompey's scorpion (and Decebalus's war machine) sets up at the top of the lane where you have the most men (not where another one already stands)
    const taken = new Set(G.foes.filter(f => f.hp > 0 && (FOES[f.type].bolt || FOES[f.type].fan)).map(f => f.lane)), count = l => G.units.filter(u => u.lane === l && UNITS[u.type].hp).length
    const lanes = [...Array(COLS).keys()].filter(l => !taken.has(l)).sort((a, b) => count(b) - count(a) || Math.random() - 0.5)
    return lanes.length ? spawn(e.type, lanes[0], 0.15) : null
  }
  if (e.block) {   // a block (the phalanx, Pompey's legion) keeps its lanes side by side
    const h = e.half ?? 1, c = G.blocks[e.block] ??= h + Math.floor(Math.random() * (COLS - 2 * h))
    const f = spawn(e.type, c + e.off)
    f.block = e.block; f.speed = FOES[e.type].speed; f.dx = 0   // in step, in line
    return f
  }
  if (e.wave.from === 'below') return spawn(e.type, null, -0.75, -1)
  if (e.wave.from === 'woods' && LEVEL.thickets) {   // out of a thicket in the middle of the field, with a burst of leaves
    const [l, r] = LEVEL.thickets[Math.floor(Math.random() * LEVEL.thickets.length)], f = spawn(e.type, l, r + 0.5)
    for (let i = 0; i < 12; i++) G.fx.push({ kind: 'leaf', x: lx(l) + (Math.random() - 0.5) * cell * 0.6, y: ry(r + 0.5), vx: (Math.random() - 0.5) * 80, vy: -Math.random() * 60, t: 0.8 })
    return f
  }
  if (e.wave.from === 'woods') {   // out of the trees at the side of the column, in the middle of the field
    const f = spawn(e.type, Math.random() < 0.5 ? Math.floor(Math.random() * 2) : COLS - 1 - Math.floor(Math.random() * 2), 1.5 + Math.random() * (ROWS - 7))
    if (LEVEL.scroll) {   // on the march: he leaps out of the trees at the roadside, in a burst of leaves and snapped twigs
      const from = f.lane < COLS / 2 ? -0.2 : COLS - 0.8, x = lx(from)
      f.slide = { from, t: 0, leap: true, dur: 0.7 }
      for (let i = 0; i < 16; i++) G.fx.push({ kind: 'leaf', x: x + (Math.random() - 0.5) * cell * 0.5, y: ry(f.y) - cell * 0.3, vx: (from < 0 ? 1 : -1) * Math.random() * 90, vy: -Math.random() * 70, t: 0.9 })
      for (let i = 0; i < 6; i++) G.fx.push({ kind: 'shard', x, y: ry(f.y) - cell * 0.3, vx: (Math.random() - 0.5) * 90, vy: -Math.random() * 60, t: 0.6 })
      sfx.crack()
    } else for (let i = 0; i < 8; i++) G.fx.push({ kind: 'dust', x: lx(f.lane), y: ry(f.y), vx: (Math.random() - 0.5) * 50, vy: -Math.random() * 30, t: 0.6 })
    return f
  }
  if (Array.isArray(e.wave.from)) return spawn(e.type, e.wave.from[Math.floor(Math.random() * e.wave.from.length)])   // a charge on one wing   // a second front: they attack from the other side
  if (e.wave.from === 'houses') {   // defenders burst out of a house still standing
    const open = G.houses.filter(h => !h.burned)
    if (open.length) { const h = open[Math.floor(Math.random() * open.length)]; return spawn(e.type, h.lane, h.row + 0.55) }
  }
  return spawn(e.type)
}
// where a foe is drawn: out of a gate he walks across to his lane; a horseman riding round slides across
const foeX = f => f.slide ? lx(f.slide.from) + (lx(f.lane) - lx(f.slide.from)) * Math.min(1, f.slide.t) + f.dx * cell : f.fromLane != null && f.y < 0.3 ? lx(f.fromLane) + (lx(f.lane) - lx(f.fromLane)) * Math.max(0, Math.min(1, (f.y + 0.75) / 1.05)) + f.dx * cell : lx(f.lane) + f.dx * cell
function unitAt(lane, row) { return G.units.find(u => u.lane === lane && u.row === row) }
const houseAt = (lane, row) => G.houses.find(h => h.lane === lane && h.row === row && !h.burned)
const isRough = (lane, row) => !!LEVEL.rough?.some(([l, r]) => l === lane && r === row)
// not in the siege ditch, not on a house (a torch-bearer goes only on a house)
// Carthage's city wall: one section per lane on row cityWall.row; a section with hp left stops the defenders and our missiles
const gateOpen = l => !!G.cw && (G.cw.cycle ? !!G.cw.cycle[l]?.open && G.cw.cycle[l].doors > 0.8 : G.cw.openGate === l && G.t < G.cw.gateUntil)   // a gate on its timer is passable once its doors are open
const isGate = l => !!LEVEL.cityWall?.gates?.includes(l)
const wallUp = l => !!G.cw && G.cw.seg[l] > 0 && !gateOpen(l)
const openGates = () => (LEVEL.cityWall?.gates ?? []).filter(l => !wallUp(l))
function hitWall(l, dmg) {
  if (!wallUp(l)) return
  if (LEVEL.cityWall.gates && !isGate(l)) { G.cw.hit[l] = 0.12; return }   // solid stone: only the gates can be broken
  G.cw.seg[l] = Math.max(0, G.cw.seg[l] - dmg); G.cw.hit[l] = 0.25
  if (G.cw.seg[l] > 0) return
  const y = ry(LEVEL.cityWall.row + 0.6)   // the section falls: rubble, dust, and the defenders behind it pour out
  for (let i = 0; i < 14; i++) G.fx.push({ kind: 'dust', x: lx(l) + (Math.random() - 0.5) * cell, y, vx: (Math.random() - 0.5) * 80, vy: -20 - Math.random() * 40, t: 0.9 })
  G.shake = Math.max(G.shake, 8); sfx.crack()
  if (isGate(l)) announce('A gate is broken open! A storming party can enter the city here.', true, 3600)
  else announce(G.cw.breached ? 'Another breach in the wall!' : 'The wall is breached! The defenders pour out.', true, 3200)
  G.cw.breached = true
}
function canPlace(type, lane, row) {
  if (type === 'octavian') { const o = G.units.find(x => x.type === 'octavian'); return !!o && lane === o.lane && row > o.row && canStand(lane, row) }   // dragging the flagship: only backwards (the squares it may go show as free)
  if (LEVEL.midGate === row) return false   // the gate row is the horsemen's
  if (G.cw && row <= LEVEL.cityWall.row) return false   // on the wall or behind it
  if (lane < 0 || lane >= COLS || row < 0 || row >= ROWS || unitAt(lane, row) || row === LEVEL.ditch || LEVEL.closed?.includes(lane)) return false
  if (LEVEL.thickets?.some(([l, r]) => l === lane && r === row)) return false   // in the thicket
  if (LEVEL.sandPatches?.some(([l, r]) => l === lane && r === row)) return false   // in soft sand
  if (G.reefs?.some(r => reefCovers(r, lane, row + 0.5))) return false   // on the rocks
  return type === 'torch' ? !!houseAt(lane, row) : !houseAt(lane, row)
}
const canStand = (lane, row) => canPlace('slinger', lane, row)
function place(type, lane, row) {
  const U = UNITS[type]
  if (U.group) return placeCohort(type, lane, row)
  if (!LEVEL.units.includes(type) || !canPlace(type, lane, row)) return false
  if (G.phase === 'deploy' || LEVEL.reinforce) {   // veterans before the battle, or a battle fought with reinforcements instead of grain
    if (!(G.vets[type] > 0)) { sfx.deny(); return false }
    G.vets[type]--
  } else {
    if (G.rations < U.cost || G.cool[type] > 0) { sfx.deny(); return false }
    G.rations -= U.cost; G.cool[type] = LEVEL.recharge?.[type] ?? LEVEL.rechargeAll ?? U.recharge * (LEVEL.rechargeMul ?? 1)
  }
  G.units.push({ type, lane, row, hp: U.hp, max: U.hp, cd: U.grain ? 5 : 0.4, anim: 0, hurt: 0, armed: false, arm: U.armTime ?? 0, aiming: false, fighting: false })
  for (let i = 0; i < 6; i++) G.fx.push({ kind: 'dust', x: lx(lane) + (Math.random() - 0.5) * cell * 0.6, y: ry(row + 0.82), vx: (Math.random() - 0.5) * 30, vy: -Math.random() * 20, t: 0.5 })
  sfx.place(); updateCount(); if (G.phase !== 'deploy') tutorial('placed', type); else syncDeploy()
  return true
}
// a cohort fills three squares of a row: the one you chose and the two beside it (shifted to stay on the field)
function placeCohort(type, lane, row) {
  // all three or none: the square you chose is the middle man if it can be, otherwise the left or the right one
  const U = UNITS[type]
  let c = null, rows = [row]
  const wide = U.deep && LEVEL.narrowLegion ? 2 : 3   // on narrow ground the legion forms two squares wide
  const span = m => wide === 3 ? [m - 1, m, m + 1] : [m, m + 1]
  for (const rs of U.deep ? [[row, row + 1], [row - 1, row]] : [[row]]) {   // the legion stands two deep: the square you chose and the one behind it, or in front
    c = (wide === 3 ? [lane, lane - 1, lane + 1] : [lane, lane - 1]).find(m => span(m)[0] >= 0 && span(m).at(-1) <= COLS - 1 && (wide === 2 || (m >= 1 && m <= COLS - 2)) && span(m).every(l => rs.every(r => canPlace(U.group, l, r))))
    if (c != null) { rows = rs; break }
  }
  if (!LEVEL.units.includes(type)) { sfx.deny(); return false }
  if (c == null) { sfx.deny(); announce(type === 'legio' ? (wide === 2 ? 'A legion needs four free squares: two side by side, two deep.' : 'A legion needs six free squares: three side by side, two deep.') : type === 'clubband' ? 'The club-men need three free squares side by side.' : type === 'gothband' ? 'The warband needs three free squares side by side.' : type === 'legion' ? 'A Legion needs three free squares side by side.' : 'A cohort needs three free squares side by side.'); return false }
  const lanes = span(c)
  if (G.phase === 'deploy' || LEVEL.reinforce) { if (!(G.vets[type] > 0)) { sfx.deny(); return false } G.vets[type]-- }
  else { if (G.rations < U.cost || G.cool[type] > 0) { sfx.deny(); return false } G.rations -= U.cost; G.cool[type] = LEVEL.recharge?.[type] ?? LEVEL.rechargeAll ?? U.recharge * (LEVEL.rechargeMul ?? 1) }
  const G2 = UNITS[U.group], band = ++G.ids   // the three move together from now on
  for (const r of rows) for (const l of lanes) {
    G.units.push({ band, type: U.group, lane: l, row: r, hp: U.hp, max: U.hp, cd: 0.4, anim: 0, hurt: 0, armed: false, arm: 0, aiming: false, fighting: false, cohort: l === c && r === rows[0] ? 'standard' : true })
    for (let i = 0; i < 4; i++) G.fx.push({ kind: 'dust', x: lx(l) + (Math.random() - 0.5) * cell * 0.6, y: ry(r + 0.82), vx: (Math.random() - 0.5) * 30, vy: -Math.random() * 20, t: 0.5 })
  }
  sfx.place(); updateCount(); if (G.phase !== 'deploy') tutorial('placed', type); else syncDeploy()
  return true
}
const NO_TURN = new Set(['cart', 'caltrops', 'sudes', 'lilia', 'shed', 'aries'])   // things with no front or back
const FLIP_MACHINE = new Set(['scorpio', 'onager', 'petrobolos'])   // machines: below the gate they point down the field
// The counters at sea (Actium): each Roman ship does double damage to the kind of ship it answers, and half to the rest,
// with a little sign over the hit (at most one every half second per enemy) so the matches can be learned in play.
function matchMul(type, f) {
  if (!LEVEL.counters || !UNITS[type] || UNITS[type].neutral) return 1   // the flagship fights everything the same
  const strong = UNITS[type].counters?.includes(FOES[f.type].cls), m = strong ? 2 : 0.5
  if ((f.matchShown ?? 0) < G.t) { f.matchShown = G.t + 0.6; G.fx.push({ kind: 'text', x: foeX(f) + 10, y: ry(f.y) - 30 * k, text: strong ? '×2' : '½', t: 0.7, col: strong ? '#f0c24a' : '#cfd4d8' }) }
  return m
}
// Free aiming (a pilot for Actium, Nov 23): a ship shoots in any direction at a target within its range, measured in
// squares from its centre. Tap one of your ships, then an enemy ship: that ship keeps shooting at it while it is in range.
// Ships without an order shoot at the nearest enemy in range (supply boats at a fort first). The shots fly as arrows.
const unitPos = u => [u.lane + 0.5, u.row + 0.5]
const foePos = f => [foeX(f) / cell, f.y - 0.35]
const fortPos = o => [(o.side ?? 1) > 0 ? COLS - 0.5 : 0.5, o.y]
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const aimRange = U => U.aimRange ?? LEVEL.aim.range
function aimShoot(u, U, pow, dt) {
  if (u.travel || (u.acd = (u.acd ?? 0.6) - dt) > 0) return
  const me = unitPos(u), R = aimRange(U)
  let t = u.aim && u.aim.hp > 0 && dist(me, foePos(u.aim)) <= R ? { foe: u.aim } : null
  if (!t && U.fortReach) { const o = (G.forts ?? []).filter(o => o.hp > 0 && dist(me, fortPos(o)) <= R)[0]; if (o) t = { fort: o } }
  if (!t) { const f = G.foes.filter(f => f.hp > 0 && f.y > -0.5 && dist(me, foePos(f)) <= R).sort((a, b) => dist(me, foePos(a)) - dist(me, foePos(b)))[0]; if (f) t = { foe: f } }
  if (!t) { u.acd = 0.25; return }
  u.acd = U.sideReload ?? U.reload; u.anim = 0.3; sfx.bow()
  G.darts ??= []; G.darts.push({ x: me[0], y: me[1] - 0.1, ...t, dmg: (U.sideDmg ?? U.dmg) * pow, src: u.type })
}
function hitFort(o, dmg) {
  o.hp -= dmg; o.hurt = 0.15
  if (o.hp <= 0) { G.shake = Math.max(G.shake, 5); sfx.crack(); const [fx, fy] = fortPos(o); for (let i = 0; i < 10; i++) G.fx.push({ kind: 'dust', x: fx * cell, y: ry(fy), vx: (Math.random() - 0.5) * 80, vy: -Math.random() * 50, t: 0.7 }); fortSilenced(o) }
}
function updateDarts(dt) {   // arrows in flight, Roman and Antony's, each homing on its target
  for (const d of G.darts ?? []) {
    const tp = d.foe ? (d.foe.hp > 0 ? foePos(d.foe) : null) : d.fort ? (d.fort.hp > 0 ? fortPos(d.fort) : null) : d.unit ? (G.units.includes(d.unit) ? unitPos(d.unit) : null) : null
    if (!tp) { d.done = true; continue }
    const dx = tp[0] - d.x, dy = tp[1] - d.y, len = Math.hypot(dx, dy), step = 9 * dt
    d.ang = Math.atan2(dy, dx)
    if (len <= step + 0.2) {
      d.done = true
      if (d.foe) hurtFoe(d.foe, d.dmg * matchMul(d.src, d.foe))
      else if (d.fort) hitFort(d.fort, d.dmg)
      else if (d.unit) { d.unit.hp -= d.dmg; d.unit.hurt = 0.12; if (d.unit.hp <= 0) removeUnit(d.unit) }
    } else { d.x += dx / len * step; d.y += dy / len * step }
  }
  if (G.darts) G.darts = G.darts.filter(d => !d.done)
}
function drawAim() {   // the arrows, the range of the ship you picked, and every ship's chosen target
  const c = ctx
  const sel = G.moveSel && G.units.includes(G.moveSel) && (UNITS[G.moveSel.type].reload || UNITS[G.moveSel.type].side) ? G.moveSel : null
  if (sel) { const [x, y] = unitPos(sel); c.save(); c.strokeStyle = 'rgba(240, 194, 74, .85)'; c.fillStyle = 'rgba(240, 194, 74, .08)'; c.lineWidth = 2; c.setLineDash([6, 5]); c.beginPath(); c.arc(x * cell, ry(y), aimRange(UNITS[sel.type]) * cell, 0, TAU); c.fill(); c.stroke(); c.restore() }
  for (const u of G.units) if (u.aim && u.aim.hp > 0) {
    const a = unitPos(u), b = foePos(u.aim)
    c.save(); c.strokeStyle = u === sel ? 'rgba(240, 194, 74, .95)' : 'rgba(240, 194, 74, .45)'; c.lineWidth = u === sel ? 2.2 : 1.4; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(a[0] * cell, ry(a[1])); c.lineTo(b[0] * cell, ry(b[1])); c.stroke(); c.setLineDash([])
    c.beginPath(); c.arc(b[0] * cell, ry(b[1]), cell * 0.3, 0, TAU); c.stroke(); c.restore()
  }
  for (const d of G.darts ?? []) {
    c.save(); c.translate(d.x * cell, ry(d.y)); c.rotate(d.ang ?? -Math.PI / 2); c.scale(k * 1.4, k * 1.4)
    line(c, -11, 0, 7, 0, '#4a3420', 1.8); c.fillStyle = '#9aa3aa'; c.beginPath(); c.moveTo(11, 0); c.lineTo(6, -2.6); c.lineTo(6, 2.6); c.fill()
    c.fillStyle = d.unit ? '#2f6f8a' : '#e9e1cf'; c.beginPath(); c.moveTo(-11, 0); c.lineTo(-15, -3); c.lineTo(-8, 0); c.lineTo(-15, 3); c.fill(); c.restore()
  }
}
const MOVABLE = t => !UNITS[t].trap && t !== 'pigs' && t !== 'torch' && t !== 'lilia'
// At the Allia a Gaul's first blow knocks the man he hits one square back, toward the Tiber behind the line; from the
// last row he falls in and drowns, and panic slows the men around him. Triarii kneel behind their shields and don't
// budge, nor do carts and traps, nor a man with a comrade right behind him.
function shove(u) {
  if (u.type === 'triarius' || UNITS[u.type].grain || !MOVABLE(u.type)) return false
  if (u.row === ROWS - 1) { drownUnit(u, true); if (!G.tips.drown) { G.tips.drown = true; announce('Knocked into the Tiber! He drowns, and panic spreads to the men around him.', true, 3600) } return true }
  if (unitAt(u.lane, u.row + 1) || !canStand(u.lane, u.row + 1)) return false   // a comrade behind him holds him
  moveUnit(u, u.lane, u.row + 1)
  if (!G.tips.shove) { G.tips.shove = true; announce('The Gauls knock your men back toward the river! A soldier right behind each one stops it.', false, 3600) }
  return true
}
function drownUnit(u, panic) {
  removeUnit(u); sfx.boom()
  const x = lx(u.lane), y = ry(ROWS) + cell * 0.35
  for (let i = 0; i < 8; i++) G.fx.push({ kind: 'dust', x, y, vx: (Math.random() - 0.5) * 60, vy: -Math.random() * 60, t: 0.6 })
  G.fx.push({ kind: 'ring', x, y, t: 0.45 })
  if (panic) for (const v of G.units) if (Math.abs(v.lane - u.lane) <= 1 && Math.abs(v.row - u.row) <= 1) v.panic = 4
}
// a Gaul who reaches the river sweeps his whole lane into the water, and costs a life
function riverBreach(f) {
  f.hp = 0; G.killed++; G.charges++; G.shake = Math.max(G.shake, 8)
  for (const u of G.units.filter(u => u.lane === f.lane)) drownUnit(u, false)
  if (G.lives <= 0) return lose()
  G.lives--
  announce(LANG === 'bg'
    ? `Галите изтласкват линията в Тибър! ${G.lives ? (G.lives === 1 ? 'Остава един живот.' : `Остават ${G.lives} живота.`) : 'Не остават животи: следващият пробив решава битката.'}`
    : `The Gauls drive the lane into the Tiber! ${G.lives ? (G.lives === 1 ? 'One life left.' : G.lives + ' lives left.') : 'No lives left: the next one breaks the line.'}`, true, 3600)
}
function stepUnit(u, lane, row) {   // the vanguard's own step: unlike a placed soldier he may stand in a gateway or inside the city
  u.fromLane = u.lane; u.fromRow = u.row; u.lane = lane; u.row = row; u.travel = 0.6; u.travelT = 0
  for (const f of G.foes) if (f.eating === u) f.eating = null
}
function moveUnit(u, lane, row) {
  if (!canStand(lane, row) || (u.lane === lane && u.row === row)) return false
  if (u.type === 'octavian' && (lane !== u.lane || row < u.row)) { sfx.deny(); if (!G.tips.backOnly) { G.tips.backOnly = true; announce('Octavian’s flagship holds the middle: it can only fall back, down its own lane.') } return false }   // Actium
  u.fromLane = u.lane; u.fromRow = u.row; u.lane = lane; u.row = row
  u.travel = G.phase === 'deploy' ? 0 : Math.max(0.15, Math.hypot(u.lane - u.fromLane, u.row - u.fromRow) / 8); u.travelT = 0   // about eight squares a second
  for (const f of G.foes) if (f.eating === u) f.eating = null
  sfx.place(); return true
}
// a band (a Legion's maniples, a cohort's legionaries) moves as one line: every man shifts by the same squares
const bandOf = u => u.band ? G.units.filter(x => x.band === u.band) : [u]
function bandTargets(u, lane, row) {
  const men = bandOf(u), dl = lane - u.lane, dr = row - u.row
  const to = men.map(m => [m, m.lane + dl, m.row + dr])
  const free = (l, r) => { const there = unitAt(l, r); return (!there || men.includes(there)) && l >= 0 && l < COLS && r >= 0 && r < ROWS && r !== LEVEL.ditch && !LEVEL.closed?.includes(l) && !houseAt(l, r) && !(G.cw && r <= LEVEL.cityWall.row) && LEVEL.midGate !== r }   // its own men's squares count as free; never over a city wall
  const ok = (dl || dr) && men.every(m => !m.travel) && to.every(([, l, r]) => free(l, r))
  return ok ? to : null
}
function moveBand(u, lane, row) {
  if (!u.band) return moveUnit(u, lane, row)
  const to = bandTargets(u, lane, row)
  if (!to) { sfx.deny(); return false }
  for (const [m, l, r] of to) {
    m.fromLane = m.lane; m.fromRow = m.row; m.lane = l; m.row = r
    m.travel = G.phase === 'deploy' ? 0 : Math.max(0.15, Math.hypot(m.lane - m.fromLane, m.row - m.fromRow) / 8); m.travelT = 0
    for (const f of G.foes) if (f.eating === m) f.eating = null
  }
  sfx.place(); return true
}
function removeUnit(u, lost = true) { G.units = G.units.filter(x => x !== u); if (lost) G.lost++; for (const f of G.foes) if (f.eating === u) f.eating = null; if (u.type === 'octavian' && G.phase === 'play') { G.loseText = 'Octavian’s flagship has been sunk'; lose() } }
// In the Clash of the Gods a god's light flies through every Greek god except its twin (and says so, once)
function passes(s, f) {
  const twin = FOES[f.type].twin
  if (!twin || !UNITS[s.src]?.deity || s.src === twin) return true
  if (!G.tips['through' + f.type]) { G.tips['through' + f.type] = true; announce(`${UNITS[s.src].name}’s light passes through ${FOES[f.type].name}! Only ${UNITS[twin].name} can stop ${FOES[f.type].name}.`) }
  return false
}
// In the Clash of the Gods a Greek god is hurt only by his Roman twin: everyone else's blows almost bounce off
function twinMul(f, src) {
  const twin = FOES[f.type].twin
  if (!twin || src === twin) return 1
  if (!G.tips['twin' + f.type]) { G.tips['twin' + f.type] = true; announce(`It bounces off! Only ${UNITS[twin].name} can stop ${FOES[f.type].name}.`) }
  return 0.1
}
function hurtFoe(f, dmg, quiet = false, flank = false) {
  if (f.hp <= 0 || FOES[f.type].wagon) return   // a burning wagon: no missile or blade stops it, only stakes
  if (FOES[f.type].boulder && f.hp - dmg <= 0) { f.hp = 0; G.killed++; sfx.crack(); for (let i = 0; i < 14; i++) G.fx.push({ kind: 'shard', x: lx(f.lane), y: ry(f.y) - 25 * k, vx: (Math.random() - 0.5) * 120, vy: -Math.random() * 80, t: 0.7 }); if (!G.tips.boulderBroken) { G.tips.boulderBroken = true; announce('The boulder shatters!') } return }
  if (f.shield > 0 && !(flank && FOES[f.type].frontShield)) {
    const a = Math.min(f.shield, dmg); f.shield -= a; dmg -= a
    if (f.shield <= 0) { sfx.crack(); for (let i = 0; i < 8; i++) G.fx.push({ kind: 'shard', x: lx(f.lane), y: ry(f.y) - 25 * k, vx: (Math.random() - 0.5) * 90, vy: -Math.random() * 70, t: 0.6 }) }
    else if (!quiet) sfx.clang()
  } else if (!quiet) sfx.hit()
  f.hp -= dmg; f.flash = 0.12
  if (f.type === 'calf' && f.hp < f.max * 0.5 && !f.fleeing) {
    f.fleeing = true; f.eating = null
    const m = f.mother
    if (m && m.hp > 0 && !m.fleeing) { m.fleeing = true; m.eating = null; sfx.trumpet(); announce('The calf is hurt! Its mother panics and stampedes back.') }
  }
  if (f.hp <= 0 && FOES[f.type].queen && !G.queenCaught) { G.queenCaught = true; announce('Zenobia is caught, as in history! She will walk in Aurelian’s triumph.', true, 3600) }
  if (f.hp <= 0 && FOES[f.type].firewall) {   // the wall collapses in sparks (and the burning wall's pushers charge)
    f.hp = 0; G.killed++; sfx.crack(); G.shake = Math.max(G.shake, 5)
    for (let i = 0; i < 14; i++) G.fx.push({ kind: 'spark', x: lx(f.lane), y: ry(f.y) - 20 * k, vx: (Math.random() - 0.5) * 120, vy: -Math.random() * 90, t: 0.8 })
    for (let i = 0; i < (FOES[f.type].pushers ?? 0); i++) { const g = spawn('german', f.lane, Math.max(0, f.y - 0.15 - i * 0.35)); g.dx = (i - 1) * 0.18; G.total++ }
    if (FOES[f.type].pushers && !G.tips.wallFalls) { G.tips.wallFalls = true; announce('The burning wall collapses! Its three pushers charge.') }
    else if (!FOES[f.type].pushers && !G.tips.barricade) { G.tips.barricade = true; announce('The burning barricades collapse!') }
    return
  }
  if (f.hp <= 0) {
    f.hp = 0; G.killed++; sfx.die()
    G.corpses.push({ type: f.type, lane: f.lane, y: Math.min(f.y, ROWS + 0.3), dx: f.dx, t: 0, dir: Math.random() < 0.5 ? 1 : -1, shieldMax: f.shieldMax, phase: 0 })
  }
}
function explode(u) {
  removeUnit(u, false)
  for (const f of G.foes) if (f.lane === u.lane && f.hp > 0 && f.y >= u.row - 0.25 && f.y <= u.row + 1.4) hurtFoe(f, UNITS[u.type].dmg)
  G.shake = Math.max(G.shake, 5); sfx.boom()
  G.fx.push({ kind: 'ring', x: lx(u.lane), y: ry(u.row + 0.7), t: 0.45 })
  for (let i = 0; i < 16; i++) G.fx.push({ kind: 'dust', x: lx(u.lane), y: ry(u.row + 0.7), vx: (Math.random() - 0.5) * 160, vy: -Math.random() * 120, t: 0.7 })
}
function collect(d) {
  d.gone = true; G.rations += d.v; updateCount(true); sfx.collect()
  G.fx.push({ kind: 'text', text: '+' + d.v, x: d.x, y: d.y - 10, t: 0.8 })
  tutorial('collected')
}

function update(dt) {
  G.t += dt
  if (G.fury && G.t > G.fury) { G.fury = 0; announce('The Visigoths’ fury fades.', false, 2200) }
  if (LEVEL.volleys && G.t >= LEVEL.volleys.from) {   // the enemy's archers loose a massed volley: a band of rows is marked, then arrows rain on it
    const V = LEVEL.volleys
    if (!G.volley && G.t >= (G.nextVolley ?? V.from)) { const r0 = 1 + Math.floor(Math.random() * (ROWS - V.rows - 1)); G.volley = { r0, t: V.warn }; G.nextVolley = G.t + V.every * (0.85 + Math.random() * 0.3); announce(G.tips.volley ? (V.again ?? 'Another volley! Get out of the marked rows!') : (V.first ?? 'Maxentius’s archers darken the sky! Arrows will fall on the marked rows: move your soldiers out!'), true, 3000); G.tips.volley = true }
    if (G.volley && (G.volley.t -= dt) <= 0) {
      const { r0 } = G.volley; G.volley = null; G.shake = Math.max(G.shake, 5); sfx.bow()
      for (const u of [...G.units]) if (u.row >= r0 && u.row < r0 + V.rows && !u.travel) { u.hp -= V.dmg * (UNITS[u.type].arrowMul ?? 1); u.hurt = 0.3; if (u.hp <= 0) removeUnit(u) }
      for (let i = 0; i < 60; i++) G.fx.push({ kind: 'shard', x: Math.random() * W, y: ry(r0 + Math.random() * V.rows), vx: (Math.random() - 0.5) * 20, vy: 40 + Math.random() * 40, t: 0.5 })
    }
  }
  if (G.reinf) while (G.reinf.length && G.t >= G.reinf[0].t) { G.lastReinf = G.t; reinforce(G.reinf.shift()) }
  if (G.reinf && !G.reinf.length && G.t >= (G.lastReinf ?? 0) + 14 && G.phase === 'play') {   // after the last wave, help keeps coming while its men are still marching down the road
    const R = LEVEL.reinforce, left = G.foes.filter(f => f.hp > 0).reduce((a, f) => a + f.hp + (f.shield ?? 0), 0)
    G.lastReinf = G.t
    if (left > 0) reinforce({ budget: left * R.share * G.reinfMult * (R.taper?.at(-1) ?? 1), stage: R.stages.length - 1 })
  }
  if (LEVEL.sandPatches) {   // the wind blows sand off the dunes, and now and then a sand storm sweeps the field (an effect only)
    if ((G.nextGust = (G.nextGust ?? 4) - dt) <= 0) { G.nextGust = 4 + Math.random() * 5; const [l, r] = LEVEL.sandPatches[Math.floor(Math.random() * LEVEL.sandPatches.length)]; G.gust = { x: lx(l) + cell * 0.1, y: ry(r) + cell * 0.25, t: 1.4 } }
    if (G.gust && (G.gust.t -= dt) > 0) for (let i = 0; i < 2; i++) G.fx.push({ kind: 'sand', x: G.gust.x + (Math.random() - 0.5) * cell * 0.3, y: G.gust.y + (Math.random() - 0.5) * cell * 0.2, vx: (G.wind ?? 1) * (70 + Math.random() * 60), vy: -10 - Math.random() * 25, t: 0.9 + Math.random() * 0.5 })
    if ((G.nextStorm = (G.nextStorm ?? 35) - dt) <= 0) { G.nextStorm = 40 + Math.random() * 20; G.storm = 7; G.wind = -(G.wind ?? -1); if (!G.tips.sandstorm) { G.tips.sandstorm = true; announce('A sand storm sweeps across the field!', false, 2800) } }
    if (G.storm > 0) { G.storm -= dt; for (let i = 0; i < 12; i++) G.fx.push({ kind: 'sand', x: G.wind > 0 ? -10 : W + 10, y: Math.random() * H, vx: G.wind * (260 + Math.random() * 160), vy: (Math.random() - 0.5) * 30, t: 2 + Math.random() }) }
  }
  if (LEVEL.cityWall?.temple && !G.tips.templeIntro && G.t > 4) { G.tips.templeIntro = true; announce('The Temple takes 4 vanguards: one alone won’t burn it. Keep sending them through the gates!', true, 4500) }   // say it plainly, right at the start
  if (LEVEL.scroll) {   // the army marches on: the ground slides down; a battle that ends in a stand slows to a halt
    const v = LEVEL.scrollStop == null ? LEVEL.scroll : LEVEL.scroll * Math.max(0, Math.min(1, (LEVEL.scrollStop + 2 - G.t) / 2))
    G.march = (G.march ?? 0) + v * dt
    if (LEVEL.scrollStop != null && G.t >= LEVEL.scrollStop && !G.halted) { G.halted = true; announce(LEVEL.haltText ?? 'The army halts.', true, 4000) }
  }
  // spawns, wave announcements, new enemies
  while (G.queue.length && G.queue[0].t <= G.t) {
    const e = G.queue.shift()
    if (e.wave.big && !e.wave.announced) {
      e.wave.announced = true; sfx.horn()
      if (G.cw?.cycle) { for (const g of Object.values(G.cw.cycle)) { g.open = true; g.next = G.t + LEVEL.cityWall.gateCycle } announce('A great sally! All the gates open.', true, 3600) }   // a great wave: every gate swings open
      else announce(e.wave.big, true)
    }
    const first = e.type.split('+').filter(t => FOES[t].intro && !G.introduced.has(t))
    for (const t of first) { G.introduced.add(t); if (firstTime('foe:' + t)) announce(FOES[t].intro, false, 3600) }   // the first time ever; the Guide has them all
    if (G.spawned === 0 && levelIndex === 0) announce('The Latins are coming!')
    const f = spawnEntry(e)
    if (LEVEL.theme === 'gods' && f) {   // one god at a time: say who, and light up the lane
      G.fx.push({ kind: 'lane', lane: f.lane, t: 1.6 })
      const n = LANG === 'bg' ? bgName(FOES[f.type].name) : FOES[f.type].name, k = f.lane + 1
      if (!first.length) announce(LANG === 'bg' ? `${n} слиза по ${k}-${['', 'ва', 'ра', 'та', 'та', 'та', 'та', 'ма', 'ма'][k]} линия.` : `${n} is coming down the ${k}${['', 'st', 'nd', 'rd'][k] ?? 'th'} lane.`)
    }
  }
  renderBar()
  for (const st of LEVEL.storms ?? []) {
    if (!st.warned && G.t >= st.at - 8) { st.warned = true; announce('A sandstorm is approaching!', true, 4200); sfx.horn() }
    if (!st.over && G.t >= st.at + st.last - 6) { st.over = true; announce('The sandstorm is passing.') }
  }
  if (LEVEL.twinHints && G.t >= LEVEL.twinHints && !G.hintsGone) {   // from now on, from memory
    G.hintsGone = true; tray.classList.remove('hints')
    announce(LANG === 'bg' ? 'Оттук нататък – по памет: гръцките близнаци вече не са на картите.' : 'Now from memory: the Greek twins are gone from the cards.', true, 4200)
  }
  // the battle's turning points
  for (const ev of G.events) if (!ev.done && G.t >= ev.t) {
    ev.done = true; announce(ev.text, true, 4200); sfx.horn()
    if (ev.wings) for (const l of ev.wings) { if (G.equites[l].state === 'ready') G.equites[l].state = 'used'; G.equites[l].routed = true }   // that wing is lost: no eques can ride there now
    if (ev.wind) for (const f of G.foes) if (f.hp > 0 && FOES[f.type].ship && !f.eating && !f.slide && !f.fleeing) { const to = f.lane + ev.wind; if (to >= 0 && to < COLS && !LEVEL.closed?.includes(to) && !G.units.some(u => u.lane === to && Math.abs(u.row + 0.5 - f.y) < 1.2)) { f.slide = { from: f.lane, t: 0 }; f.lane = to } }
    if (ev.masinissa) for (const e of G.equites) if (e.state === 'used') { e.state = 'ready'; e.y = eqHome() }   // only those that had charged
    const leave = test => {   // these ships turn and sail away; those still to come never arrive
      for (const f of G.foes) if (test(FOES[f.type])) { f.fleeing = true; f.eating = null }
      const before = G.queue.length; G.queue = G.queue.filter(e => !test(FOES[e.type])); G.total -= before - G.queue.length
    }
    if (ev.fury) { G.fury = G.t + ev.fury; G.shake = Math.max(G.shake, 4); sfx.horn() }   // the Visigoths' fury
    if (ev.cleopatra) leave(F => F.egyptian)
    if (ev.ambush) for (const f of G.foes) if (f.hp > 0 && f.y < ROWS / 2) { hurtFoe(f, ev.ambush); G.fx.push({ kind: 'ring', x: lx(f.lane), y: ry(f.y), t: 0.45 }) }   // struck from behind
    if (ev.drown) for (const f of G.foes) if (f.hp > 0 && f.dir > 0 && f.y < ev.drown) { hurtFoe(f, 9999, true); G.fx.push({ kind: 'ring', x: lx(f.lane), y: ry(f.y), t: 0.5 }) }   // swept away
    if (ev.rout) for (const f of G.foes) if (f.hp > 0 && ev.rout.includes(f.lane)) { f.fleeing = true; f.eating = null }
    if (ev.antony) leave(F => F.flagship)
  }
  // grain falling from the sky
  if (!LEVEL.noSky) G.nextSky -= dt
  if (G.nextSky <= 0) { const sky = LEVEL.sky ?? SCORE.sky, lo = LEVEL.cityWall ? LEVEL.cityWall.row + 1.3 : 0.6; G.nextSky = sky[0] + Math.random() * (sky[1] - sky[0]); if (LEVEL.autoGrain) { G.rations += 25; updateCount(true); G.fx.push({ kind: 'text', text: '+25', x: cell * (0.6 + Math.random() * (COLS - 1.2)), y: ry(ROWS - 0.6), t: 0.8 }) } else { const dry = [...Array(COLS).keys()].filter(l => !(LEVEL.riverSides && LEVEL.closed?.includes(l))); G.drops.push({ x: lx(dry[Math.floor(Math.random() * dry.length)]) + (Math.random() - 0.5) * cell * 0.6, y: -12, ty: ry(lo + Math.random() * (ROWS - 1.2 - lo)), v: 25, life: 10, falling: true }) } }
  for (const d of G.drops) { if (d.falling) { d.y += 70 * k * dt; if (d.y >= d.ty) { d.y = d.ty; d.falling = false; if (LEVEL.autoGrain) collect(d) } } else d.life -= dt }   // (in some battles the grain is yours as soon as it lands)
  G.drops = G.drops.filter(d => !d.gone && (d.falling || d.life > 0))
  for (const t in G.cool) G.cool[t] = Math.max(0, G.cool[t] - dt)
  // your units
  const blessed = G.t < G.blessUntil   // the augur's good omens
  G.medicusWait = Math.max(0, G.medicusWait - dt)
  if ((G.hasMedicus || G.hasAugur) && Math.floor(G.t) !== Math.floor(G.t - dt)) syncTray()   // the helpers' countdowns
  for (const u of [...G.units]) {
    if (UNITS[u.type].shove && !u.travel && (u.shoveCd = (u.shoveCd ?? 1) - dt) <= 0) { const f = G.foes.find(f => f.eating === u && f.hp > 0); if (f) { u.shoveCd = UNITS[u.type].shove; u.anim = 0.4; shoveFoe(f) } }   // Constantine's horseman
    if (u.burning > 0) { u.burning -= dt; u.hp -= 30 * dt; u.hurt = Math.max(u.hurt ?? 0, 0.05); if (u.hp <= 0) { removeUnit(u); continue } }   // on fire
    const U = UNITS[u.type]
    u.cd -= dt; u.anim = Math.max(0, u.anim - dt); u.hurt = Math.max(0, u.hurt - dt)
    if (u.panic > 0) { u.panic -= dt; u.cd += dt * 0.5 }   // panic at the Allia: he fights at half speed for a while
    if (u.travel) { u.travelT += dt; if (u.travelT >= u.travel) u.travel = 0; continue }
    if (u.netted > 0) { u.netted -= dt; continue }   // caught in a retiarius's net
    const pow = (blessed ? AUGUR.damage : 1) * (G.units.some(c => UNITS[c.type].aura && c !== u && Math.abs(c.lane - u.lane) <= 1 && Math.abs(c.row - u.row) <= 1) ? 1.3 : 1) * (G.units.some(c => UNITS[c.type].laneAura && c !== u && c.lane === u.lane) ? 1.25 : 1)
    if (LEVEL.aim && (U.reload || U.side)) { aimShoot(u, U, pow, dt); if (!U.grain && !U.melee) continue }   // free aiming (the pilot): any direction, within range
    if (U.side && !LEVEL.aim) {   // shooting left and right along its row, never forward (supply boats at sea; the tower ship)
      u.scd = (u.scd ?? 1) - dt
      if (u.scd <= 0) {
        const yr = u.row + 0.5, ships = U.fortsOnly ? [] : G.foes.filter(f => f.hp > 0 && !f.hunting && f.lane !== u.lane && Math.abs(f.lane - u.lane) <= U.side && Math.abs(f.y - yr) <= 0.75)
        const fort = (G.forts ?? []).find(o => o.hp > 0 && ((o.side ?? 1) > 0 ? COLS - 1 - u.lane : u.lane) <= (U.fortReach ?? U.side) && Math.abs(o.y - yr) <= 0.9)
        const f = ships.sort((a, b) => Math.abs(a.lane - u.lane) - Math.abs(b.lane - u.lane))[0]
        if (f || fort) {
          u.scd = U.sideReload ?? U.reload; u.anim = 0.3; sfx.bow()
          const dmg = (U.sideDmg ?? U.dmg) * pow
          G.fx.push({ kind: 'sidearrow', x1: lx(u.lane), y1: ry(u.row + 0.45), x2: f ? foeX(f) : (fort.side ?? 1) > 0 ? lx(COLS - 1) : lx(0), y2: f ? ry(f.y) - 22 * k : ry(fort.y), t: 0.32 })
          if (f) hurtFoe(f, dmg * matchMul(u.type, f)); else { fort.hp -= dmg; fort.hurt = 0.15; if (fort.hp <= 0) { G.shake = Math.max(G.shake, 5); sfx.crack(); for (let i = 0; i < 10; i++) G.fx.push({ kind: 'dust', x: (fort.side ?? 1) > 0 ? lx(COLS - 1) : lx(0), y: ry(fort.y), vx: (Math.random() - 0.5) * 80, vy: -Math.random() * 50, t: 0.7 }); fortSilenced(fort) } }
        } else u.scd = 0.25
      }
      if (!U.grain && !U.melee) continue   // the flagship also fights at close quarters
    }
    if (U.grain && u.cd <= 0) {
      u.cd = 20; u.anim = 0.7
      G.drops.push({ x: lx(u.lane) + (Math.random() - 0.5) * cell * 0.4, y: ry(u.row + 0.2), ty: ry(u.row + 0.55), v: 25, life: 10, falling: true })
    }
    if (U.trap && !u.armed) { u.arm -= dt; if (u.arm <= 0) u.armed = true }
    if (u.type === 'torch') {   // the house burns down
      u.burn = (u.burn ?? 0) + dt
      if (u.burn >= U.burn) {
        const h = houseAt(u.lane, u.row); if (h) h.burned = true
        removeUnit(u, false); sfx.boom()
        for (let i = 0; i < 14; i++) G.fx.push({ kind: 'dust', x: lx(u.lane), y: ry(u.row + 0.6), vx: (Math.random() - 0.5) * 90, vy: -Math.random() * 90, t: 0.8 })
      }
      continue
    }
    if (U.horn && u.cd <= 0) {   // the trumpeter panics elephants coming at him
      const scared = G.foes.filter(f => FOES[f.type].elephant && f.hp > 0 && !f.fleeing && Math.abs(f.lane - u.lane) <= 1 && f.y >= u.row - U.horn.range && f.y <= u.row + 1)
      if (scared.length) {
        u.cd = U.horn.every; u.anim = 0.9; sfx.trumpet()
        for (const f of scared) { f.fleeing = true; f.eating = null }
        if (!G.tips.horn) { G.tips.horn = true; announce('The trumpets blare and the elephants panic!') }
      }
    }
    u.ramming = false
    if (U.march && G.cw && (u.marchCd = (u.marchCd ?? U.march) - dt) <= 0 && !u.fighting) {   // the vanguard advances
      u.marchCd = U.march
      const wr = LEVEL.cityWall.row, free = (l, r) => l >= 0 && l < COLS && !unitAt(l, r) && !G.foes.some(f => f.lane === l && f.hp > 0 && Math.abs(f.y - r - 0.3) < 0.8)
      const burned = G.cw.burned ??= new Set(), statues = (LEVEL.cityWall.statues ?? []).map(([l]) => l).filter(l => !burned.has(l))
      const target = statues.slice().sort((a, b) => Math.abs(a - u.lane) - Math.abs(b - u.lane))[0]
      if (u.row === 0 && target === u.lane) {   // at a statue of Carthage's gods (or Jerusalem's Temple, which takes several): he sets it on fire
        removeUnit(u, false)
        const st = LEVEL.cityWall.statues.find(([l]) => l === u.lane), name = st[1], need = st[2] ?? 1, fires = G.cw.fires ??= {}
        fires[u.lane] = (fires[u.lane] ?? 0) + 1; if (fires[u.lane] >= need) burned.add(u.lane)
        G.cw.entered = LEVEL.cityWall.statues.reduce((a, [l, , n]) => a + Math.min(fires[l] ?? 0, n ?? 1), 0)
        const left = LEVEL.cityWall.storm - G.cw.entered
        G.fx.push({ kind: 'ring', x: lx(u.lane), y: ry(0.5), t: 0.5 }); G.shake = Math.max(G.shake, 6); sfx.crack(); sfx.horn()
        if (LEVEL.cityWall.temple) announce(left > 0 ? `Fire at the Temple! ${left === 1 ? 'One more vanguard' : left + ' more vanguards'} to set it ablaze.` : 'The Temple is ablaze! Jerusalem falls.', true, 3600)
        else announce(left > 0 ? `The statue of ${name} burns! ${left} to go.` : `The statue of ${name} burns! Carthage falls.`, true, 3600)
        if (!left) { win(); return }
        continue
      }
      if (u.row === 0) {   // on the Byrsa: along it to the nearest statue still standing
        const l = u.lane + Math.sign(target - u.lane)
        if (target != null && free(l, 0)) stepUnit(u, l, 0)
        continue
      }
      if (u.row === wr + 1 && wallUp(u.lane)) {   // under the wall or a shut gate: along it toward the nearest open gate, or wait under a gate
        const near = a => a.slice().sort((p, q) => Math.abs(p - u.lane) - Math.abs(q - u.lane))[0]
        const gate = near(openGates()) ?? (isGate(u.lane) ? u.lane : near(LEVEL.cityWall.gates)), l = u.lane + Math.sign(gate - u.lane)
        if (l !== u.lane && free(l, u.row)) stepUnit(u, l, u.row)
      } else if (u.row < wr && target != null && target !== u.lane && Math.random() < 0.5) {   // inside the city: through the streets toward the nearest statue still standing
        const l = u.lane + Math.sign(target - u.lane)
        if (free(l, u.row)) stepUnit(u, l, u.row)
      } else {
        let next = u.row - 1
        while (next >= 0 && unitAt(u.lane, next)) next--   // through his own soldiers to the next free square
        if (next >= 0 && free(u.lane, next) && (next !== wr || !wallUp(u.lane))) {
          if (next === wr) G.fx.push({ kind: 'text', x: lx(u.lane), y: ry(wr) - 6, text: LANG === 'bg' ? 'В града!' : 'Into the city!', t: 1.6 })
          stepUnit(u, u.lane, next)
        }
      }
    }
    if (G.cw && u.row === LEVEL.cityWall.row + 1 && wallUp(u.lane) && !u.travel && (U.ram || (U.melee && !u.fighting))) {   // right under the wall: the ram pounds it, swordsmen hack at it
      hitWall(u.lane, (U.ram ?? U.melee * 0.25) * dt * pow); u.ramming = !!U.ram
      if (U.ram && Math.random() < dt * 1.2) { sfx.crack(); G.fx.push({ kind: 'dust', x: lx(u.lane), y: ry(LEVEL.cityWall.row + 0.95), vx: (Math.random() - 0.5) * 40, vy: -15, t: 0.4 }) }
    }
    if (U.melee) {   // swordsmen fight whoever reaches their square
      const inside = f => u.type === 'maniple' && FOES[f.type].reach ? FOES[f.type].reach : 0   // maniples push in past the pike points
      const foe = G.foes.filter(f => f.lane === u.lane && f.hp > 0 && !f.jump && !f.fleeing && (f.dir < 0 ? f.y >= u.row + 0.6 && f.y <= u.row + 1.45 + inside(f) : f.y >= u.row - 0.1 - inside(f) && f.y <= u.row + 1.0)).sort((a, b) => b.y - a.y)[0]
      u.fighting = !!foe
      if (foe && U.board) foe.pinned = Math.max(foe.pinned ?? 0, 0.3)   // held by the boarding bridge
      if (foe) { hurtFoe(foe, U.melee * dt * pow * (U.visigoth && G.fury > G.t ? 1.5 : 1) * matchMul(u.type, foe) * (u.panic > 0 ? 0.5 : 1) * (U.antiCav && FOES[foe.type].mounted ? U.antiCav : FOES[foe.type].ironclad ?? 1) * twinMul(foe, u.type), true); if (Math.random() < dt * 2.5) { sfx.clang(); G.fx.push({ kind: 'spark', x: lx(u.lane), y: ry(u.row + 0.4), t: 0.2 }) } }
    }
    if (U.flank) {   // the maniple strikes enemies in the lanes beside it, from the side
      const side = G.foes.filter(f => Math.abs(f.lane - u.lane) === 1 && f.hp > 0 && !f.jump && !f.fleeing && Math.abs(f.y - (u.row + 0.6)) < 0.75)
      for (const f of side) { hurtFoe(f, U.flank * dt * pow * (f.eating && f.eating.lane === f.lane ? 0.3 : 1), true, true); if (Math.random() < dt * 2) G.fx.push({ kind: 'spark', x: (lx(u.lane) + lx(f.lane)) / 2, y: ry(u.row + 0.4), t: 0.2 }) }   // full force on an enemy pushing past; half on one already held in his own lane
      if (side.length) u.fighting = true
    }
    if (U.blast && (u.arm += dt) >= U.blast.delay) {   // the volley lands on the nine squares around it
      for (const f of G.foes) if (f.hp > 0 && Math.abs(f.lane - u.lane) <= 1 && Math.abs(f.y - (u.row + 0.5)) <= 1.5) hurtFoe(f, U.blast.dmg)
      G.fx.push({ kind: 'ring', x: lx(u.lane), y: ry(u.row + 0.5), t: 0.5 }); sfx.throw(); removeUnit(u, false); continue
    }
    if (u.type === 'pigs' && G.foes.some(f => f.lane === u.lane && f.hp > 0 && !f.fleeing && f.y >= u.row - U.trigger && f.y <= u.row + 1)) {
      removeUnit(u, false); G.runners.push({ lane: u.lane, y: u.row + 0.82 }); sfx.squeal()
    }
    if (U.reload && !LEVEL.aim && !(U.melee && u.fighting)) {
      const lanes = U.spread ? [u.lane - 1, u.lane, u.lane + 1].filter(l => l >= 0 && l < COLS) : [u.lane]
      const downward = LEVEL.midGate != null && u.row > LEVEL.midGate   // below the middle gate: he faces down
      const above = f => !downward && f.y < u.row + 1.05 && f.y > Math.max(-0.55, u.row + 0.5 - U.range)
      const below = f => (LEVEL.twoFronts || LEVEL.rear || downward || U.both) && f.y > u.row + 0.6 && f.y < Math.min(ROWS + 0.7, u.row + 0.5 + U.range + 0.6)
      const sheltered = f => G.cw && !U.lob && u.row > LEVEL.cityWall.row && f.y < LEVEL.cityWall.row + 0.9 && wallUp(f.lane)   // behind solid wall, out of reach
      const inReach = G.foes.filter(f => lanes.includes(f.lane) && f.hp > 0 && (above(f) || below(f)) && !sheltered(f))
      const atWall = G.cw && lanes.some(l => wallUp(l) && (!LEVEL.cityWall.gates || isGate(l))) && u.row + 0.5 - U.range < LEVEL.cityWall.row + 1   // the city wall is in reach
      const atPost = G.posts?.some(p => p.up && p.hp > 0 && lanes.includes(p.lane)) && u.row + 0.5 - U.range < -0.2   // a post on the earthen wall is in reach
      const near = inReach.length > 0 || atWall || atPost
      u.aiming = near
      if (near && u.cd <= 0) {
        // shoot at the closest threat, up the field or (on two fronts) down it; with nobody in reach, at the wall
        const target = inReach.sort((a, b) => Math.abs(a.y - u.row - 0.5) - Math.abs(b.y - u.row - 0.5))[0], down = !!target && below(target) && !above(target)
        u.cd = U.reload * (blessed ? AUGUR.reload : 1); u.anim = 0.35
        for (const l of lanes) G.shots.push({ ty: target?.y, src: u.type, splash: U.splash, lob: U.lob, lane: l, from: u.lane, dir: down ? 1 : -1, y: u.row + (down ? 0.8 : 0.45), y0: u.row + (down ? 0.8 : 0.45), kind: U.kind ?? (U.pierce ? 'bolt' : u.type === 'slinger' ? 'stone' : 'pilum'), fire: U.fire, heavy: U.heavy, pierce: U.pierce === true ? 99 : U.pierce || 0, grapple: U.grapple, dmg: U.dmg * pow * (LEVEL.shotMul ?? 1), breaks: U.breaks, speed: U.pierce ? 9 : u.type === 'slinger' ? 7 : 6, end: down ? u.row + 0.5 + U.range + 0.3 : u.row + 0.5 - U.range - 0.3, x0: (Math.random() - 0.5) * 0.1 })
        U.kind === 'arrow' ? sfx.bow() : u.type === 'slinger' ? sfx.sling() : sfx.throw()
      }
    }
  }
  // missiles
  for (const s of G.shots) {
    const sd = s.dir ?? -1
    if (G.cw && sd < 0 && (!s.lob || isGate(s.lane)) && wallUp(s.lane) && s.y0 > LEVEL.cityWall.row + 0.95 && s.y < LEVEL.cityWall.row + 0.95) {   // the wall takes the blow (a lobbed stone flies over solid wall, but is aimed at a gate)
      hitWall(s.lane, s.dmg * (s.kind === 'boulder' ? 2 : 1)); s.done = true
      G.fx.push({ kind: 'dust', x: lx(s.lane) + (Math.random() - 0.5) * 10, y: ry(LEVEL.cityWall.row + 0.9), vx: (Math.random() - 0.5) * 40, vy: -20, t: 0.4 })
      continue
    }
    s.jolt = Math.max(0, (s.jolt ?? 0) - dt)
    s.y += sd * s.speed * dt * (s.jolt > 0 ? 0.2 : 1)
    if (LEVEL.thickets && !s.lob) {   // through a thicket: the brambles take half its strength, once per thicket
      const r = Math.floor(s.y)
      if (LEVEL.thickets.some(([l, rr]) => l === s.lane && rr === r) && !(s.thru ??= new Set()).has(r)) {
        s.thru.add(r); s.dmg *= 0.5; s.weak = (s.weak ?? 0) + 1
        for (let i = 0; i < 6; i++) G.fx.push({ kind: 'leaf', x: lx(s.lane) + (Math.random() - 0.5) * cell * 0.4, y: ry(s.y) - 14 * k, vx: (Math.random() - 0.5) * 70, vy: -Math.random() * 40, t: 0.6 })
        if (!G.tips.thicket) { G.tips.thicket = true; announce('Your shot flies through a thicket and loses half its strength!', false, 3000) }
      }
    }
    const hit = G.foes.filter(f => f.lane === s.lane && f.hp > 0 && !f.jump && !FOES[f.type].wagon && !s.hits?.has(f) && (!s.lob || s.ty == null || s.y <= s.ty + 0.6) && s.y <= f.y + 0.05 && s.y >= f.y - 0.85 && passes(s, f)).sort((a, b) => sd < 0 ? b.y - a.y : a.y - b.y)[0]
    if (hit) {
      hurtFoe(hit, s.dmg * (FOES[hit.type].ironclad ?? 1) * twinMul(hit, s.src) * matchMul(s.src, hit) * (s.heavy && (FOES[hit.type].fan || FOES[hit.type].boulder || FOES[hit.type].bolt || FOES[hit.type].engine) ? s.heavy : 1), s.kind, s.from != null && s.from !== s.lane)
      if (s.fire && hit.hp > 0) hit.burning = Math.max(hit.burning ?? 0, s.fire)   // a flaming bolt sets him alight   // a javelin from the next lane hits the side
      if (s.breaks && hit.shield > 0) { hit.shield = 0; sfx.crack() }   // the pilum bends: the shield is useless
      if (s.splash) for (const f of G.foes) if (f !== hit && f.hp > 0 && Math.abs(f.lane - hit.lane) === 1 && Math.abs(f.y - hit.y) < 0.8) hurtFoe(f, s.dmg * s.splash, true)
      if (s.grapple) { hit.pinned = s.grapple; G.fx.push({ kind: 'ring', x: lx(s.lane), y: ry(hit.y), t: 0.4 }) }
      if (s.pierce && ((s.hits ??= new Set()).add(hit), s.hits.size < s.pierce)) { s.jolt = 0.12; G.fx.push({ kind: 'ring', x: lx(s.lane), y: ry(hit.y + 0.3), t: 0.3 }) } else s.done = true   // a scorpion bolt punches through and flies on
      G.fx.push({ kind: 'spark', x: lx(s.lane), y: ry(s.y), t: 0.25 })
    }
    if (G.walls?.hp > 0 && sd < 0 && s.kind !== 'ray' && s.y < -0.38 && !s.done) {   // it flies on and strikes the walls of the city
      s.done = true; G.walls.hp = Math.max(0, G.walls.hp - s.dmg); G.walls.hit = 0.3
      const x = lx(s.lane) + s.x0 * cell, y = ry(APPROACH * 0.62 - APPROACH)   // the face of the wall
      if (s.kind === 'bolt') { G.walls.stuck.push({ x, y: y + (Math.random() - 0.5) * 6, tilt: (Math.random() - 0.5) * 0.5 }); if (G.walls.stuck.length > 24) G.walls.stuck.shift() }
      G.fx.push({ kind: 'ring', x, y, t: 0.3 })
      for (let i = 0; i < 6; i++) G.fx.push({ kind: 'dust', x: x + (Math.random() - 0.5) * 10, y, vx: (Math.random() - 0.5) * 50, vy: -20 - Math.random() * 20, t: 0.6 })
      sfx.crack()
      if (G.walls.hp <= 0) { G.walls.stuck = []; G.rations += LEVEL.walls.reward; G.shake = 10; sfx.crack(); announce(`The walls of Akragas are breached! The city falls silent. +${LEVEL.walls.reward} grain`, true, 3600) }
    }
    if (G.posts && sd < 0 && !s.done && s.y < -0.2) { const p = G.posts.find(p => p.up && p.lane === s.lane && p.hp > 0); if (p) { s.done = true; hitPost(p, s.dmg) } }   // it strikes the post on the earthen wall
    if (sd < 0 ? s.y < Math.max(-1, s.end) : s.y > Math.min(ROWS + 1, s.end)) s.done = true
  }
  G.shots = G.shots.filter(s => !s.done)
  if (G.cw && LEVEL.cityWall.gates && G.t >= G.cw.nextGate) {   // the gates swing open and the defenders sally out
    G.cw.nextGate = G.t + LEVEL.cityWall.gateEvery
    const shut = LEVEL.cityWall.gates.filter(l => G.cw.seg[l] > 0)
    if (shut.length) { G.cw.openGate = shut[G.cw.gateTurn++ % shut.length]; G.cw.gateUntil = G.t + LEVEL.cityWall.gateOpen; announce('A gate opens: the defenders sally out!'); sfx.horn() }
  }
  if (G.cw && LEVEL.cityWall.every && G.cw.seg.some(h => h > 0) && G.t >= G.cw.next) {   // a catapult on a standing section throws a stone at the first soldier in its lane
    const C = LEVEL.cityWall, lanes = [...new Set(G.units.filter(u => !u.travel && wallUp(u.lane)).map(u => u.lane))]
    G.cw.next = G.t + C.every[0] + Math.random() * (C.every[1] - C.every[0])
    if (lanes.length) {
      if (!G.cw.warned) { G.cw.warned = true; announce('The catapults on the walls open fire!') }
      G.foeShots.push({ lane: lanes[Math.floor(Math.random() * lanes.length)], y: C.row + 0.6, dir: 1, dmg: C.dmg, dx: 0, stone: true, big: true }); sfx.throw()
    }
  }
  if (G.cw) G.cw.hit = G.cw.hit.map(h => Math.max(0, h - dt))
  for (const g of G.igniting ?? []) if (G.t >= g.roll && !g.done) {   // the burning wagon starts to roll, and a band of warriors follows it down the lane
    g.done = true; if (g.house) g.house.burned = true; else G.carts[g.lane] = false; const f = spawn(g.type ?? 'wagon', g.lane, g.house ? g.row + 0.6 : -0.6); f.dx = 0
    const band = LEVEL.wagonBand ?? [], wave = { t: G.t, foes: [] }
    band.forEach((type, i) => G.queue.push({ t: G.t + 2.5 + i * 1.2, type, wave, lane: g.lane }))
    if (band.length) { G.total += band.length; G.queue.sort((a, b) => a.t - b.t); updateCount() }
  }
  if (G.igniting) G.igniting = G.igniting.filter(g => !g.done)
  if (G.cw?.cycle) for (const [l, g] of Object.entries(G.cw.cycle)) {   // the gates swing open and shut on their timers
    if (G.t >= g.next) {
      g.open = !g.open; g.next = G.t + LEVEL.cityWall.gateCycle * (0.85 + Math.random() * 0.3)
      G.fx.push({ kind: 'text', x: lx(+l), y: ry(LEVEL.cityWall.row) - 4, text: g.open ? (LANG === 'bg' ? 'Отворена' : 'Open') : (LANG === 'bg' ? 'Затворена' : 'Shut'), t: 1.2 }); sfx.crack()
    }
    g.doors = Math.max(0, Math.min(1, g.doors + (g.open ? 1 : -1) * dt * 1.2))
  }
  if (LEVEL.forts) {   // forts on the shore: one comes into view every so often, moves down with the coast and throws stones at the ships nearest the shore
    G.forts ??= []; G.nextFort ??= LEVEL.forts.first
    if (G.t >= G.nextFort) { G.fortSide = LEVEL.shore === 'both' ? -(G.fortSide ?? -1) : 1; G.forts.push({ y: -0.9, hp: LEVEL.forts.hp, max: LEVEL.forts.hp, cd: 2 + Math.random() * 2, hurt: 0, side: G.fortSide }); G.nextFort = G.t + LEVEL.forts.every * (0.8 + Math.random() * 0.4); if (!G.tips.fort) { G.tips.fort = true; announce('A fort on the shore! Its catapult hits the lanes nearest the coast. Supply boats near the shore can shoot at it.', true, 3600) } }
    for (const o of G.forts) {
      o.y += LEVEL.scroll * dt; o.hurt = Math.max(0, o.hurt - dt)
      if (o.hp > 0 && o.y > 0 && o.y < ROWS - 0.3 && (o.cd -= dt) <= 0) {
        o.cd = LEVEL.forts.reload * (0.8 + Math.random() * 0.4)
        const rows = G.units.filter(u => !u.travel && Math.abs(u.row + 0.5 - o.y) <= 1.5).map(u => u.row).sort((a, b) => Math.abs(a + 0.5 - o.y) - Math.abs(b + 0.5 - o.y))
        const targets = rows.length ? [G.units.filter(u => !u.travel && u.row === rows[0]).sort((a, b) => (b.lane - a.lane) * (o.side ?? 1))[0]] : []   // the ship nearest the fort's shore on its row: the others behind it are shielded
        if (targets.length) { const u = targets[0]; G.lobs ??= []; G.lobs.push({ x0: (o.side ?? 1) > 0 ? lx(COLS - 1) : lx(0), y0: ry(o.y) - 10 * k, lane: u.lane, row: u.row, t: 0, dur: 1.6, dmg: LEVEL.forts.dmg }); sfx.throw() }
      }
    }
    G.forts = G.forts.filter(o => o.y < ROWS + 1.5)
  }
  if (LEVEL.reefs) {   // reefs: one every so often, from one coast or the other, down with the scenery
    G.reefs ??= []; G.nextReef ??= LEVEL.reefs.first
    if (G.t >= G.nextReef) { G.reefs.push({ side: Math.random() < 0.5 ? -1 : 1, depth: Math.random() < 0.5 ? 1 : 2, y: -2.4, len: LEVEL.reefs.len, seed: Math.random() }); G.nextReef = G.t + LEVEL.reefs.every * (0.8 + Math.random() * 0.4) }
    for (const r of G.reefs) {
      r.y += LEVEL.scroll * dt
      if (r.y > -0.6 && !r.warned) { r.warned = true; if (!G.tips.reef) { G.tips.reef = true; announce('Rocks ahead! Move your ships out of the flashing lanes before the reef reaches them.', true, 3600) } }
      for (const u of [...G.units]) if (u.type !== 'octavian' && !u.travel && reefCovers(r, u.lane, u.row + 0.5)) { G.fx.push({ kind: 'ring', x: lx(u.lane), y: ry(u.row + 0.5), t: 0.5 }); for (let i = 0; i < 10; i++) G.fx.push({ kind: 'shard', x: lx(u.lane), y: ry(u.row + 0.5), vx: (Math.random() - 0.5) * 90, vy: -Math.random() * 60, t: 0.6 }); sfx.crack(); G.shake = Math.max(G.shake, 5); removeUnit(u); announce('One of your ships struck the rocks!') }
      for (const f of G.foes) if (f.hp > 0 && reefCovers(r, f.lane, f.y)) { f.hp = 0; G.killed++; G.fx.push({ kind: 'ring', x: foeX(f), y: ry(f.y), t: 0.5 }); sfx.crack(); if (!G.tips.reefFoe) { G.tips.reefFoe = true; announce('An enemy ship was wrecked on the rocks!') } }
    }
    G.reefs = G.reefs.filter(r => r.y < ROWS + 1.5)
  }
  for (const b of G.lobs ?? []) {   // a catapult stone in flight: it lands on the square it was aimed at
    if ((b.t += dt) < b.dur) continue
    b.done = true
    const u = unitAt(b.lane, b.row)
    if (u) { u.hp -= b.dmg * (UNITS[u.type].arrowMul ? 0.5 : 1); u.hurt = 0.2; if (u.hp <= 0) removeUnit(u) }
    for (let i = 0; i < 8; i++) G.fx.push({ kind: 'dust', x: lx(b.lane), y: ry(b.row + 0.8), vx: (Math.random() - 0.5) * 70, vy: -20 - Math.random() * 30, t: 0.6 })
    G.fx.push({ kind: 'ring', x: lx(b.lane), y: ry(b.row + 0.8), t: 0.4 }); sfx.crack(); G.shake = Math.max(G.shake, 3)
  }
  if (G.lobs) G.lobs = G.lobs.filter(b => !b.done)
  if (G.walls?.hp > 0 && G.t >= G.walls.next) {   // a catapult on the walls throws a stone at the first soldier in a lane
    const W_ = LEVEL.walls, lanes = [...new Set(G.units.filter(u => !u.travel && u.type !== 'caltrops').map(u => u.lane))]
    G.walls.next = G.t + W_.every[0] + Math.random() * (W_.every[1] - W_.every[0])
    if (lanes.length) {
      if (!G.walls.warned) { G.walls.warned = true; announce('The catapults of Akragas open fire!') }
      G.foeShots.push({ lane: lanes[Math.floor(Math.random() * lanes.length)], y: -0.5, dir: 1, dmg: W_.dmg, dx: 0, stone: true, big: true }); sfx.throw()
    }
  }
  if (G.walls) G.walls.hit = Math.max(0, G.walls.hit - dt)
  for (const p of G.posts ?? []) {   // the warriors behind the earthen wall hurl stones at the nearest soldiers below them
    p.anim = Math.max(0, p.anim - dt); p.hurt = Math.max(0, p.hurt - dt)
    if (!p.up) {
      if (G.t < p.at) continue
      p.up = true; for (let i = 0; i < 8; i++) G.fx.push({ kind: 'dust', x: lx(p.lane), y: ry(-0.3), vx: (Math.random() - 0.5) * 60, vy: -Math.random() * 30, t: 0.6 })
      announce(G.tips.rampart ? 'More warriors man the earthen wall!' : 'Warriors appear on the earthen wall! They hurl stones at your soldiers. Shoot them to silence the post.', true, 3600); G.tips.rampart = true
    }
    if (p.hp <= 0 || G.t < p.next) continue
    const R_ = LEVEL.rampart; p.next = G.t + R_.reload * (0.85 + Math.random() * 0.3)
    const lanes = [...new Set(G.units.filter(u => !u.travel && u.type !== 'caltrops' && Math.abs(u.lane - p.lane) <= R_.reach).map(u => u.lane))]
    if (!lanes.length) continue
    const lane = lanes.sort((a, b) => Math.abs(a - p.lane) - Math.abs(b - p.lane) || Math.random() - 0.5)[0]
    G.foeShots.push({ lane, y: -0.4, y0: -0.4, dir: 1, dmg: R_.dmg, dx: p.lane - lane, dx0: p.lane - lane, stone: true, big: true }); p.anim = 0.4; sfx.throw()
  }
  // enemy arrows hit the first soldier in their lane
  for (const s of G.foeShots) {
    s.y += 6 * dt * (s.dir ?? 1)
    if (s.dx0) s.dx = s.dx0 * Math.max(0, 1 - (s.y - s.y0) / 1.6)   // a stone from the wall flies across to its lane
    const back = s.lob ? G.units.filter(x => x.lane === s.lane && !x.travel && x.type !== 'caltrops' && x.type !== 'cart').sort((a, b) => b.row - a.row)[0] : null   // a lobbed stone flies over the front line to the man furthest back
    const u = s.lob ? (back && s.y >= back.row + 0.15 && s.y <= back.row + 0.95 ? back : null) : G.units.find(x => x.lane === s.lane && !x.travel && s.y >= x.row + 0.15 && s.y <= x.row + 0.95)
    if (u && !s.hit?.has(u)) { if (s.pierce) { s.hit.add(u); if (--s.pierce <= 0) s.done = true } else s.done = true; u.hp -= s.dmg * (UNITS[u.type].arrowMul ?? 1); u.hurt = 0.12; sfx.thunk(); if (u.hp <= 0) removeUnit(u) }   // a bolt goes on through
    if (s.y > ROWS + 0.5 || s.y < -1) s.done = true
  }
  G.foeShots = G.foeShots.filter(s => !s.done)
  // war pigs charging up their lane
  for (const r of G.runners) {
    r.y -= 3.2 * dt
    if (Math.random() < dt * 20) G.fx.push({ kind: 'dust', x: lx(r.lane), y: ry(r.y), vx: (Math.random() - 0.5) * 30, vy: -10, t: 0.5 })
    const hit = G.foes.find(f => f.lane === r.lane && f.hp > 0 && !f.fleeing && !f.jump && Math.abs(f.y - r.y) < 0.55)
    if (hit) {
      r.done = true
      if (FOES[hit.type].elephant) { hit.fleeing = true; hit.eating = null; sfx.trumpet(); announce('The elephant panics!') } else hurtFoe(hit, 200)
      G.fx.push({ kind: 'ring', x: lx(r.lane), y: ry(r.y), t: 0.45 })
    }
    if (r.y < -1) r.done = true
  }
  G.runners = G.runners.filter(r => !r.done)
  // the phalanx moves as one: when any man still in the block meets a soldier, the whole block halts
  const halted = new Set()
  for (const f of G.foes) if (f.block && !f.broken && f.hp > 0 && G.units.some(u => u.lane === f.lane && !u.travel && !UNITS[u.type].pit && f.y >= u.row + 0.3 - (FOES[f.type].reach ?? 0) && f.y < u.row + 1.0)) halted.add(f.block)
  // the Latins
  for (const f of G.foes) {
    if (f.hp <= 0) continue
    if (f.burning > 0) { f.burning -= dt; hurtFoe(f, 35 * dt, true); if (f.hp <= 0) continue }   // set alight by a flaming bolt
    f.flash = Math.max(0, f.flash - dt); f.phase += dt; f.anim = Math.max(0, f.anim - dt)
    if (FOES[f.type].fan) {   // Decebalus's war machine: stays put and looses five bolts at once, fanning out over its lane and two on each side
      const B = FOES[f.type].fan
      if ((f.cd -= dt) <= 0) {
        f.cd = B.reload
        const lanes = []; for (let d = -B.spread; d <= B.spread; d++) { const l = f.lane + d; if (l >= 0 && l < COLS && !LEVEL.closed?.includes(l)) lanes.push(l) }
        if (G.units.some(u => lanes.includes(u.lane) && !u.travel)) { for (const l of lanes) G.foeShots.push({ lane: l, y: f.y + 0.2, y0: f.y + 0.2, dir: 1, dmg: B.dmg, dx: f.lane - l, dx0: f.lane - l, bolt: true, pierce: B.pierce, hit: new Set() }); f.anim = 0.4; sfx.bow(); G.shake = Math.max(G.shake, 2) }
      }
      continue
    }
    if (FOES[f.type].bolt) {   // Pompey's scorpion: stays put and shoots a bolt down its lane, through up to three men
      const B = FOES[f.type].bolt
      if ((f.cd -= dt) <= 0) { f.cd = B.reload; if (G.units.some(u => u.lane === f.lane && !u.travel)) { G.foeShots.push({ lane: f.lane, y: f.y + 0.2, dir: 1, dmg: B.dmg, dx: 0, bolt: true, pierce: B.pierce, hit: new Set() }); f.anim = 0.3; sfx.bow() } }
      continue
    }
    if (FOES[f.type].engine) {   // a catapult inside the city: it stays put and lobs a stone over the wall at a lane near its own
      const E = FOES[f.type].engine
      if ((f.cd -= dt) <= 0) {
        const up = E.grow ? 1 + G.t / E.grow : 1   // (some grow stronger as the siege goes on)
        f.cd = (E.every[0] + Math.random() * (E.every[1] - E.every[0])) / Math.sqrt(up)
        if (E.grow && up > 2 && !G.tips.engineGrow) { G.tips.engineGrow = true; announce('The defenders’ catapults throw heavier stones, and faster!', true, 3200) }
        const targets = G.units.filter(u => !u.travel && Math.abs(u.lane - f.lane) <= E.reach)
        if (targets.length) { const u = targets[Math.floor(Math.random() * targets.length)]; G.lobs.push({ x0: lx(f.lane), y0: ry(f.y) - 30 * k, lane: u.lane, row: u.row, t: 0, dur: 1.6, dmg: Math.round(E.dmg * up) }); f.anim = 0.4; sfx.throw() }
      }
      continue
    }
    if (FOES[f.type].sideBow && !f.fleeing && f.y > 0 && f.y < ROWS) {   // Actium: archers on the enemy's light and fast ships shoot left and right at the Roman ship nearest them on their row
      const B = FOES[f.type].sideBow
      if ((f.scd = (f.scd ?? 1 + Math.random()) - dt) <= 0) {
        const me = foePos(f), t = LEVEL.aim ? G.units.filter(u => !u.travel && dist(me, unitPos(u)) <= (B.range ?? 4.5)).sort((a, b) => dist(me, unitPos(a)) - dist(me, unitPos(b)))[0]
          : G.units.filter(u => !u.travel && Math.abs(u.row + 0.5 - f.y) < 0.7 && Math.abs(u.lane - f.lane) >= 1 && Math.abs(u.lane - f.lane) <= B.reach).sort((a, b) => Math.abs(a.lane - f.lane) - Math.abs(b.lane - f.lane))[0]
        if (t) {
          f.scd = B.reload * (0.85 + Math.random() * 0.3); f.anim = 0.25; sfx.bow()
          if (LEVEL.aim) { G.darts ??= []; G.darts.push({ x: me[0], y: me[1], unit: t, dmg: B.dmg }) }   // an arrow that flies to it
          else { G.fx.push({ kind: 'sidearrow', x1: foeX(f), y1: ry(f.y) - 22 * k, x2: lx(t.lane), y2: ry(t.row + 0.45), t: 0.32, foe: true }); t.hp -= B.dmg; t.hurt = 0.12 }
          if (!G.tips.sideFire) { G.tips.sideFire = true; announce(LEVEL.aim ? 'Antony’s ships shoot at your ships in range! Aim yours back: tap a ship, then an enemy.' : 'Enemy ships shoot at your ships beside them! Answer with tower ships and supply boats.', true, 3400) }
          if (t.hp <= 0) removeUnit(t)
        } else f.scd = 0.4
      }
    }
    if (FOES[f.type].queen && !f.fleeing && f.hp < f.max / 2) { f.fleeing = true; f.eating = null; f.dir = 1; announce('Zenobia turns her camel and flees! Catch her before she escapes!', true, 3200) }   // at half strength she runs for it, as she did after Emesa
    if (FOES[f.type].target && !f.fleeing && f.hp < f.max / 2) { f.fleeing = true; f.eating = null; f.dir = 1; announce(`${FOES[f.type].target}’s flagship turns to flee! Sink it before it escapes!`, true, 3200) }   // Actium: at half strength they run for it
    if (f.fleeing) {   // a panicked elephant runs back up the lane, trampling its own side (anyone fleeing runs back the way he came)
      f.y -= (FOES[f.type].target || FOES[f.type].queen ? 0.32 : 0.9) * dt * (f.dir ?? 1)
      if (FOES[f.type].queen && f.y < -1.4) { f.hp = 0; G.queenEscaped = true; announce('Zenobia has escaped! (In history she was caught.) A star less.', true, 3600); continue }
      if (FOES[f.type].target && f.y < -1.4) { f.escaped = true; f.hp = 0; announce(`${FOES[f.type].target} has escaped, as in history!`, true, 3200); continue }
      f.trampled ??= new Set()
      if (FOES[f.type].elephant) for (const o of G.foes) if (o !== f && o !== f.calf && o.type !== 'calf' && o.lane === f.lane && o.hp > 0 && Math.abs(o.y - f.y) < 0.55 && !f.trampled.has(o)) { f.trampled.add(o); hurtFoe(o, 300) }
      if (f.y < -1.4 || f.y > ROWS + 1.4) { f.hp = 0; G.killed++ }
      continue
    }
    if (f.slide) { f.slide.t += dt / (f.slide.dur ?? 0.45); if (f.slide.t >= 1) f.slide = null }
    if (FOES[f.type].shove && LEVEL.riverSides && f.eating && G.units.includes(f.eating) && (f.shoveCd = (f.shoveCd ?? 2) - dt) <= 0) { f.shoveCd = FOES[f.type].shove; shoveUnit(f.eating, f); f.eating = null }   // a Praetorian shoves
    if (FOES[f.type].boulder && !LEVEL.straightRocks && !f.slide && f.y > 0.8 && f.y < ROWS - 1 && Math.random() < dt * 0.45 && ((f.veers ??= Math.random() < 0.6) || false)) {   // it strikes a stone and bounces into the next lane
      const to = [f.lane - 1, f.lane + 1].filter(l => l >= 0 && l < COLS && !LEVEL.closed?.includes(l)); if (to.length) {
        f.slide = { from: f.lane, t: 0, dur: 0.6 }; f.lane = to[Math.floor(Math.random() * to.length)]; f.crushed?.clear()
        for (let i = 0; i < 8; i++) G.fx.push({ kind: 'dust', x: lx(f.slide.from), y: ry(f.y), vx: (Math.random() - 0.5) * 60, vy: -Math.random() * 30, t: 0.5 })
        if (!G.tips.bounce) { G.tips.bounce = true; announce('The boulder bounces off a rock into the next lane!') }
      }
    }
    if (LEVEL.weave && FOES[f.type].ship && !f.slide && !f.eating && !f.fleeing && !(f.pinned > 0) && f.y > 0.4 && f.y < ROWS / 2 && Math.random() < dt * 0.14) {   // at sea a ship weaves into a neighbouring lane, but only in the upper half: from midfield it holds its lane, and a hooked ship can't
      const to = f.lane + (Math.random() < 0.5 ? -1 : 1)
      if (to >= 0 && to < COLS && !LEVEL.closed?.includes(to) && !G.units.some(u => u.lane === to && Math.abs(u.row + 0.5 - f.y) < 1.2)) { f.slide = { from: f.lane, t: 0 }; f.lane = to }   // only into free water
    }
    if (f.jump) {
      f.jump.t += dt / 0.6; f.y = f.jump.from + (f.jump.to - f.jump.from) * Math.min(1, f.jump.t)
      if (f.jump.t >= 1) { f.jump = null; f.speed = FOES.cavalry.after }
      continue
    }
    const F = FOES[f.type], reach = F.reach ?? 0   // pikes strike a square ahead
    const u = f.dir < 0
      ? G.units.find(u => u.lane === f.lane && !u.travel && !UNITS[u.type].pit && f.y <= u.row + 1.34 + reach && f.y > u.row + 0.6)
      : G.units.find(u => u.lane === f.lane && !u.travel && !UNITS[u.type].pit && f.y >= u.row + 0.3 - reach && f.y < u.row + 1.0)
    const pit = G.units.find(u => u.lane === f.lane && UNITS[u.type].pit && f.y >= u.row + 0.2 && f.y <= u.row + 1.0)
    if (pit && !(f.pits ??= new Set()).has(pit)) { f.pits.add(pit); hurtFoe(f, UNITS.lilia.pit.dmg); G.fx.push({ kind: 'spark', x: lx(f.lane), y: ry(f.y), t: 0.3 }) }
    const bow = F.bow
    if (u && F.boulder && !(f.crushed ??= new Set()).has(u)) {   // the boulder crushes whoever stands in its way, loses a little of itself, and rolls on
      f.crushed.add(u); u.hp -= F.boulder; u.hurt = 0.3; f.hp -= 300; if (F.burns) { u.burning = F.burns; if (!G.tips.onFire) { G.tips.onFire = true; announce('Your soldier is on fire!') } } G.shake = Math.max(G.shake, 7); sfx.crack()
      for (let i = 0; i < 12; i++) G.fx.push({ kind: 'dust', x: lx(f.lane) + (Math.random() - 0.5) * cell * 0.7, y: ry(f.y + 0.3), vx: (Math.random() - 0.5) * 80, vy: -20 - Math.random() * 40, t: 0.7 })
      if (u.hp <= 0) removeUnit(u)
      if (F.log) { if (!G.tips.logHit) { G.tips.logHit = true; announce('The burning trunk crushes and sets fire to whoever it hits! Shoot it before it reaches your line.') } }
      else if (!G.tips.boulder) { G.tips.boulder = true; announce('The boulder crushes everything in its path! Shoot at it early, with everything you have.') }
      if (f.hp <= 0) { f.hp = 0; G.killed++; for (let i = 0; i < 12; i++) G.fx.push({ kind: 'shard', x: lx(f.lane), y: ry(f.y) - 25 * k, vx: (Math.random() - 0.5) * 120, vy: -Math.random() * 80, t: 0.7 }) }
      else f.y = Math.max(f.y, u.row + 1.0)   // over him and on
      continue
    }
    if (u && F.boulder) { f.y += f.speed * dt; continue }
    if (u && F.wagon) {   // the burning wagon: stakes break it; anyone else in its path is crushed, and it rolls on
      const stakes = UNITS[u.type].stakes
      for (let i = 0; i < 12; i++) G.fx.push({ kind: 'dust', x: lx(f.lane) + (Math.random() - 0.5) * cell * 0.6, y: ry(f.y + 0.3), vx: (Math.random() - 0.5) * 70, vy: -20 - Math.random() * 40, t: 0.7 })
      G.fx.push({ kind: 'ring', x: lx(f.lane), y: ry(f.y + 0.4), t: 0.5 }); sfx.crack(); G.shake = Math.max(G.shake, stakes ? 3 : 6)
      if (stakes) {
        u.hp -= 60; u.hurt = 0.3; f.hp = 0; G.killed++; if (u.hp <= 0) removeUnit(u)
        if (!G.tips.stakes) { G.tips.stakes = true; announce('The wagon breaks on the stakes and burns out!') }
      } else { removeUnit(u); if (!G.tips.crush) { G.tips.crush = true; announce('The burning wagon crushes everyone in its path! Only stakes can stop it, and its warriors are right behind.') } }
      continue
    }
    if (u) {
      f.shooting = false
      if (F.charges && !f.charged) { f.charged = true; f.speed = F.after }
      if (F.switches && (f.switched ?? 0) < F.switches && !f.slide) {   // Numidians ride round whoever blocks them
        const r = Math.floor(f.y + 0.3), free = [f.lane - 1, f.lane + 1].filter(l => l >= 0 && l < COLS && !unitAt(l, r) && !unitAt(l, r + 1) && !unitAt(l, r - 1)).sort(() => Math.random() - 0.5)
        if (free.length) { f.slide = { from: f.lane, t: 0 }; f.lane = free[0]; f.switched = (f.switched ?? 0) + 1; f.eating = null; continue }
      }
      if (F.nets && !f.netted) { f.netted = true; u.netted = 3; if (!G.tips.net) { G.tips.net = true; announce('Caught in the net! That soldier can’t fight for a few seconds.') } }
      if (u.type === 'velites' && !u.fell && canStand(u.lane, u.row + f.dir)) { u.fell = true; moveUnit(u, u.lane, u.row + f.dir); continue }   // velites fall back, once
      if (UNITS[u.type].trap && u.armed) { explode(u); continue }
      if (FOES[f.type].jumps && !f.jumped) { f.jumped = true; f.jump = { from: f.y, to: f.dir < 0 ? u.row - 0.35 : u.row + 1.35, t: 0 }; f.eating = null; continue }
      if (LEVEL.backRiver && F.shoves && !f.shoved) { f.shoved = true; if (shove(u)) { f.eating = null; continue } }   // the Gallic charge at the Allia
      const pikes = F.phalanx && !f.broken ? (u.type === 'maniple' ? 0.75 : 2) : 1   // the sarissa outreaches a lone soldier; the maniples were drilled against it
      f.eating = u; u.hp -= FOES[f.type].dps * dt * pikes * (FOES[f.type].cleave && !UNITS[u.type].armour ? FOES[f.type].cleave : 1); u.hurt = 0.12; sfx.chop()
      if (u.hp < u.max * 0.5 && u.type !== 'triarius') tutorial('hurt')
      if (u.hp <= 0) removeUnit(u)
    } else {
      f.eating = null
      // archers stop within range of the first soldier ahead and shoot
      if (bow && !(LEVEL.aim && FOES[f.type].sideBow)) {   // (at Actium with free aiming, a ship that aims doesn't also shoot down its lane)
        const target = f.dir < 0
          ? G.units.filter(x => x.lane === f.lane && !x.travel && x.row + 0.82 < f.y).sort((a, b) => b.row - a.row)[0]
          : G.units.filter(x => x.lane === f.lane && !x.travel && x.row + 0.82 > f.y).sort((a, b) => a.row - b.row)[0]
        if (F.kites && target && Math.abs(target.row + 0.82 - f.y) < 1.7) { f.y = Math.max(-0.7, f.y - f.dir * f.speed * 0.7 * dt); f.shooting = false; continue }   // the Parthian shot: ride back and keep shooting
        f.shooting = !!target && Math.abs(target.row + 0.82 - f.y) <= bow.range && (f.dir < 0 ? f.y < ROWS + 0.4 : f.y > -0.4)
        if (f.shooting) {
          f.cd -= dt
          if (f.cd <= 0) { f.cd = bow.reload; f.anim = 0.3; G.foeShots.push({ lane: f.lane, y: f.y - (f.dir < 0 ? 0.6 : 0.35), dir: f.dir, dmg: bow.dmg, dx: f.dx, stone: !!bow.sling, lob: !!bow.lob, y0: f.y }); bow.sling ? sfx.sling() : sfx.bow() }
          if (!LEVEL.counters && !bow.walk) continue   // archers stop to shoot (a legionary throws his pilum and keeps coming); at sea (Actium) a ship keeps rowing while its archers shoot, so boarding ships can reach it
        }
      }
      const e = G.equites[f.lane]
      let v = f.guard ? 0 : f.speed   // the garrison holds its post
      if (f.block && !f.broken && halted.has(f.block)) { v = 0; if (!G.tips.wall) { G.tips.wall = true; announce(FOES[f.type].phalanx ? 'The phalanx halts as one and levels its pikes!' : FOES[f.type].ironclad ? 'The iron horsemen halt as one, knee to knee! Send club-men against them.' : FOES[f.type].marching ? 'Maxentius’s legion halts as one and starts to push!' : 'Pompey’s legion halts as one, shields locked!') } }
      const r = Math.floor(f.y)
      if (f.pinned > 0) { f.pinned -= dt; v = 0 }   // held by a grappling hook
      if (F.follows) { const lead = G.foes.find(o => o.type === F.follows && o.lane === f.lane && o.hp > 0 && o.y > f.y); if (lead && lead.y - f.y < 1.1) v = Math.min(v, lead.eating ? 0 : lead.speed) }   // they keep behind the fire until it falls
      if (LEVEL.uphill && f.dir > 0 && r >= ROWS - LEVEL.uphill) v *= 0.7   // charging uphill
      if (r === LEVEL.ditch) v *= 0.4   // climbing through the siege ditch
      if (LEVEL.sandPatches && F.mounted && LEVEL.sandPatches.some(([l, rr]) => l === f.lane && rr === r)) { v *= 0.3; if (!G.tips.sand) { G.tips.sand = true; announce('The horses bog down in the soft sand!') } }   // the soft sand
      if (LEVEL.heat && FOES[f.type].mounted && G.t - f.born > LEVEL.heat) { v *= 0.5; if (!G.tips.heat) { G.tips.heat = true; announce('The heat tires Zenobia’s armoured horses: they slow right down!') } }
      if (pit) v *= UNITS.lilia.pit.slow   // picking a way between the pits
      if (isRough(f.lane, r)) {
        v *= 0.75
        if (F.phalanx && !f.broken) {   // rough ground opens gaps in the phalanx: the man breaks ranks and loses his shield
          f.shield = 0; f.broken = true; sfx.crack()
          for (let i = 0; i < 8; i++) G.fx.push({ kind: 'shard', x: lx(f.lane), y: ry(f.y) - 25 * k, vx: (Math.random() - 0.5) * 90, vy: -Math.random() * 70, t: 0.6 })
          if (!G.tips.rough) { G.tips.rough = true; announce('Rough ground! Gaps open in the phalanx and its shields break.') }
        }
      }
      if (F.charges && !f.charged && f.y > 3) { f.charged = true; f.speed = F.after }
      if (f.dir < 0) f.y = Math.max(f.y - v * dt, G.equitesTop[f.lane]?.state === 'charge' ? -0.35 : -99)
      else f.y = Math.min(f.y + v * dt, e.state === 'charge' ? ROWS + 0.35 : 99)
      if (G.cw && f.y > LEVEL.cityWall.row + 0.3) f.through = true   // past the wall: from now on it no longer holds him
      if (G.cw && f.dir > 0 && !f.through && wallUp(f.lane) && f.y > LEVEL.cityWall.row - 0.15) {
        f.y = LEVEL.cityWall.row - 0.15   // held behind the wall
        const open = [...Array(COLS).keys()].filter(l => !wallUp(l)).sort((a, b) => Math.abs(a - f.lane) - Math.abs(b - f.lane))[0]
        if (open != null && !f.slide && Math.random() < dt * 0.8) { f.slide = { from: f.lane, t: 0 }; f.lane += Math.sign(open - f.lane) }   // along the wall toward the breach
      }
      if (G.cw && f.dir > 0 && !FOES[f.type].engine && f.y > LEVEL.cityWall.row + 0.6) {   // out through the gate: they fan out over the field
        if (f.goal == null) f.goal = Math.max(0, Math.min(COLS - 1, f.lane + Math.floor(Math.random() * 5) - 2))
        if (f.goal !== f.lane && !f.slide && f.y < LEVEL.cityWall.row + 4 && Math.random() < dt * 1.6) { f.slide = { from: f.lane, t: 0 }; f.lane += Math.sign(f.goal - f.lane) }
      }
      if (Math.random() < dt * 1.5) G.fx.push({ kind: 'dust', x: foeX(f), y: ry(f.y), vx: (Math.random() - 0.5) * 12, vy: -6, t: 0.5 })
    }
    if (LEVEL.midGate != null && (f.dir > 0 ? f.y >= LEVEL.midGate - 0.15 : f.y <= LEVEL.midGate + 1.15)) {   // at the gate in the middle
      const e = G.equites[f.lane]
      if (e.state === 'ready') { e.state = 'charge'; e.dir = f.dir > 0 ? -1 : 1; G.charges++; G.shake = Math.max(G.shake, 6); lastStand().sound(); announce(lastStand().charge) }
      else if (e.state !== 'charge') return lose()
      continue
    }
    if (LEVEL.admiral && f.dir < 0 && f.y <= -0.3) { f.hp = 0; continue }
    if (LEVEL.rear && f.dir < 0 && f.y <= -0.3) { f.dir = 1; f.eating = null; f.y = -0.3; continue }   // through your whole line from behind: he turns and comes at you again from the front   // Actium: back at the top after its one pass from behind, it sails off
    if (f.dir < 0 && f.y <= -0.3) {   // through the far line: the equites on that side charge
      const e = G.equitesTop[f.lane]
      if (e.state === 'ready') { e.state = 'charge'; G.charges++; G.shake = Math.max(G.shake, 6); lastStand().sound(); announce(lastStand().charge) }
      else if (e.state !== 'charge') return lose()   // spent, or no eques in that lane
    }
    if (f.dir > 0 && f.y >= ROWS + 0.3 && (F.wagon || F.boulder)) {   // a wagon that reaches the camp takes the horse of its lane with it, and burns out: it cannot win the battle
      const e = G.equites[f.lane]; if (e?.state === 'ready') { e.state = 'used'; announce('The burning wagon reaches the camp and kills the horseman of that lane!') }
      f.hp = 0; G.killed++; sfx.crack(); G.shake = Math.max(G.shake, 6)
      for (let i = 0; i < 14; i++) G.fx.push({ kind: 'dust', x: lx(f.lane) + (Math.random() - 0.5) * cell * 0.7, y: ry(ROWS + 0.3), vx: (Math.random() - 0.5) * 80, vy: -20 - Math.random() * 40, t: 0.8 })
      continue
    }
    if (f.dir > 0 && f.y >= ROWS + 0.3) {
      if (LEVEL.backRiver) { riverBreach(f); if (G.phase !== 'play') return; continue }   // the Allia: the river behind the line
      if (LEVEL.openLanes && F.elephant && !G.units.some(x => x.lane === f.lane)) {   // Scipio's lanes: down an empty lane, an elephant runs out of the battle
        f.hp = 0; G.killed++
        if (!G.tips.lanes) { G.tips.lanes = true; announce('The elephant ran down an empty lane and out of the battle, as at Zama!') }
        continue
      }
      const e = G.equites[f.lane]
      if (e.state === 'ready') { e.state = 'charge'; G.charges++; G.shake = Math.max(G.shake, 6); lastStand().sound(); announce(lastStand().charge); tutorial('equites') }
      else if (LEVEL.flagHits) {   // Actium: it rams Octavian's flagship and sinks with it in the collision; the last hit sends the flagship down
        f.hp = 0; G.flagHits--; G.flagHurt = 0.6; G.shake = Math.max(G.shake, 8); sfx.crack()
        if (G.flagHits <= 0) { G.loseText = 'Octavian’s flagship has been sunk'; return lose() }
        announce(G.flagHits === 1 ? 'An enemy ship rams Octavian’s flagship! One more hit and it sinks!' : `An enemy ship rams Octavian’s flagship! It can take ${G.flagHits} more hits.`, true, 3000)
        continue
      }
      else if (LEVEL.admiral) { f.dir = -1; f.y = ROWS + 0.25; f.eating = null; if (!G.tips.turn) { G.tips.turn = true; announce('A ship that got past your fleet turns and attacks from behind!', true, 3200) } continue }   // Actium: it turns once and comes back up, attacking from the rear
      else return lose()   // no eques under this lane, or he has already charged
    }
  }
  // the equites ride up their lane once, cutting down everyone in it
  for (const [lane, e] of G.equites.entries()) {
    if (e.state !== 'charge') continue
    const dir = e.dir ?? -1
    e.y += dir * 4.2 * dt
    if (G.cw && (e.y < (isGate(lane) && !wallUp(lane) ? 1.6 : LEVEL.cityWall.row + 1))) {   // the wall stops him, unless he rides through a gate; the Byrsa is the vanguard's work
      e.state = 'used'; sfx.crack(); G.shake = Math.max(G.shake, 4)
      for (let i = 0; i < 10; i++) G.fx.push({ kind: 'dust', x: lx(lane) + (Math.random() - 0.5) * cell * 0.6, y: ry(e.y + 0.3), vx: (Math.random() - 0.5) * 60, vy: -Math.random() * 40, t: 0.7 })
      if (!G.tips.wallHorse && wallUp(lane)) { G.tips.wallHorse = true; announce('The charge breaks on the wall! Only through a gate can the horsemen ride into the city.') }
      continue
    }
    for (const f of G.foes) if (f.lane === lane && f.hp > 0 && Math.abs(f.y - e.y) < 0.6) charged(f, e, dir)
    if (Math.random() < dt * 30) G.fx.push({ kind: 'dust', x: lx(lane) + (Math.random() - 0.5) * cell * 0.5, y: ry(e.y), vx: (Math.random() - 0.5) * 40, vy: -Math.random() * 30, t: 0.6 })
    if (e.y < -1.3 || e.y > ROWS + 1.3) e.state = 'used'
  }
  for (const [lane, e] of G.equitesTop.entries()) {   // on two fronts, the equites at the top ride down their lane
    if (e.state !== 'charge') continue
    e.y += 4.2 * dt
    for (const f of G.foes) if (f.lane === lane && f.hp > 0 && Math.abs(f.y - e.y) < 0.6) charged(f, e, 1)
    if (Math.random() < dt * 30) G.fx.push({ kind: 'dust', x: lx(lane) + (Math.random() - 0.5) * cell * 0.5, y: ry(e.y), vx: (Math.random() - 0.5) * 40, vy: -Math.random() * 30, t: 0.6 })
    if (e.y > ROWS + 1.3) e.state = 'used'
  }
  for (const f of G.foes) if (f.hp <= 0 && FOES[f.type].target && !G.resolved[f.type]) { G.resolved[f.type] = f.escaped ? 'escaped' : 'sunk'; if (!f.escaped) announce(`${FOES[f.type].target}’s flagship is sunk!`, true, 3000) }
  if (LEVEL.admiral && Object.keys(G.resolved).length >= 2 && G.phase === 'play') return win()   // both flagships sunk or fled: the battle is decided
  if (LEVEL.aim) updateDarts(dt)
  G.foes = G.foes.filter(f => f.hp > 0)
  for (const c of G.corpses) c.t += dt
  G.corpses = G.corpses.filter(c => c.t < 3.5)
  for (const p of G.fx) { p.t -= dt; if (p.vx != null) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.kind === 'sand' ? 0 : 120) * dt } if (p.kind === 'text') p.y -= 30 * dt }   // (blown sand drifts on the wind)
  G.fx = G.fx.filter(p => p.t > 0)
  G.shake = Math.max(0, G.shake - dt * 12)
  if (G.cw && LEVEL.cityWall.refill && !G.queue.length && G.t >= (G.cw.nextRefill ??= G.t + LEVEL.cityWall.refill)) {   // more defenders, until the city falls
    const pool = LEVEL.cityWall.pool, n = 4 + Math.floor(Math.random() * 4), wave = { t: G.t, foes: [] }
    for (let i = 0; i < n; i++) G.queue.push({ t: G.t + i * 1.5, type: pool[Math.floor(Math.random() * pool.length)], wave })
    G.total += n; G.cw.nextRefill = G.t + LEVEL.cityWall.refill; updateCount()
  }
  if (!G.queue.length && !G.foes.length && !G.igniting?.length && !LEVEL.cityWall?.storm && !LEVEL.admiral) win()   // at Actium only the two flagships decide it   // a wagon still catching fire is an enemy on its way
}

// ---------- drawing a frame ----------
function drawCityWall() {   // a section of stone per lane: cracks as it weakens, a strength bar, rubble where it has fallen
  const C = LEVEL.cityWall, y0 = ry(C.row), h = cell, c = ctx
  if (C.storm) {   // the Byrsa: the top row, where the vanguard must get to
    c.fillStyle = 'rgba(224, 166, 58, .18)'; c.fillRect(0, ry(0), W, cell)
    c.strokeStyle = 'rgba(224, 166, 58, .8)'; c.lineWidth = 2; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(0, ry(1)); c.lineTo(W, ry(1)); c.stroke(); c.setLineDash([])
    const now = performance.now() / 1000, burned = G.cw.burned ?? new Set()
    for (const [l, name] of C.statues ?? []) {   // a god of Carthage on a plinth; once a vanguard reaches it, a blackened statue in flames
      const x = lx(l), yb = ry(0.95), gone = burned.has(l), s2 = cell / 72
      if (C.temple) { drawTemple(c, x, yb, G.cw.fires?.[l] ?? 0, gone, now, name, C.statues.find(([sl]) => sl === l)?.[2] ?? 1); continue }
      c.fillStyle = '#8a7a5a'; c.fillRect(x - cell * 0.38, yb - cell * 0.2, cell * 0.76, cell * 0.2); c.fillStyle = '#a8977a'; c.fillRect(x - cell * 0.32, yb - cell * 0.26, cell * 0.64, cell * 0.08)   // the plinth
      const trim = gone ? '#1b1715' : '#f0c24a', top = yb - cell * 0.26, Y = h => yb - cell * h
      c.lineWidth = 2; c.strokeStyle = trim
      if (name === 'Tanit') {   // the sign of Tanit: a triangle robe, arms held out, a round head, a crescent moon above
        c.fillStyle = gone ? '#2e2620' : '#e0582a'
        c.beginPath(); c.moveTo(x - 16 * s2, top); c.lineTo(x, Y(0.9)); c.lineTo(x + 16 * s2, top); c.closePath(); c.fill(); c.stroke()
        c.fillRect(x - 17 * s2, Y(0.86), 34 * s2, 5 * s2); c.strokeRect(x - 17 * s2, Y(0.86), 34 * s2, 5 * s2)   // her arms
        c.beginPath(); c.arc(x, Y(1.02), 9 * s2, 0, TAU); c.fill(); c.stroke()
        if (!gone) { c.fillStyle = '#f0c24a'; c.beginPath(); c.arc(x, Y(1.28), 8 * s2, 0.15 * Math.PI, 0.85 * Math.PI); c.arc(x, Y(1.22), 7 * s2, 0.8 * Math.PI, 0.2 * Math.PI, true); c.fill() }   // the crescent
      } else {
        const crown = name === 'Baal Hammon'
        c.fillStyle = gone ? '#2e2620' : crown ? '#9e1f1a' : '#c8302a'
        c.beginPath(); c.moveTo(x - 15 * s2, top); c.lineTo(x - 9 * s2, Y(0.95)); c.lineTo(x + 9 * s2, Y(0.95)); c.lineTo(x + 15 * s2, top); c.closePath(); c.fill(); c.stroke()   // the robe
        c.beginPath(); c.arc(x, Y(1.06), 10 * s2, 0, TAU); c.fill(); c.stroke()   // the head
        if (crown) {   // Baal Hammon: a beard, a tall crown, a ram's horn and a sceptre
          c.fillStyle = gone ? '#1b1715' : '#5a2a1a'; c.beginPath(); c.moveTo(x - 7 * s2, Y(1.02)); c.lineTo(x, Y(0.86)); c.lineTo(x + 7 * s2, Y(1.02)); c.fill()
          if (!gone) {
            c.fillStyle = '#f0c24a'; c.beginPath(); c.moveTo(x - 8 * s2, Y(1.15)); c.lineTo(x - 5 * s2, Y(1.42)); c.lineTo(x + 5 * s2, Y(1.42)); c.lineTo(x + 8 * s2, Y(1.15)); c.fill()   // the tall crown
            c.strokeStyle = '#e8dcc0'; c.lineWidth = 2.5; c.beginPath(); c.arc(x - 11 * s2, Y(1.1), 5 * s2, -0.5 * Math.PI, 0.8 * Math.PI); c.stroke()   // the ram's horn
            c.strokeStyle = '#f0c24a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x + 13 * s2, top); c.lineTo(x + 16 * s2, Y(1.3)); c.stroke(); c.fillStyle = '#f0c24a'; c.beginPath(); c.arc(x + 16 * s2, Y(1.33), 3.5 * s2, 0, TAU); c.fill()   // the sceptre
          }
        } else if (!gone) {   // Eshmun, the healer: a laurel wreath and a staff with a snake wound round it
          c.strokeStyle = '#5fae4f'; c.lineWidth = 3; c.beginPath(); c.arc(x, Y(1.1), 9 * s2, Math.PI * 0.9, Math.PI * 2.1); c.stroke()
          c.strokeStyle = '#6b4a2b'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x + 15 * s2, top); c.lineTo(x + 15 * s2, Y(1.35)); c.stroke()
          c.strokeStyle = '#3f8a3a'; c.lineWidth = 2; c.beginPath(); for (let t = 0; t <= 1; t += 0.05) { const yy = top - (top - Y(1.3)) * t, xx = x + 15 * s2 + Math.sin(t * 14) * 4 * s2; t ? c.lineTo(xx, yy) : c.moveTo(xx, yy) } c.stroke()
        }
      }
      if (gone) for (let f = 0; f < 3; f++) {   // flames and smoke
        const fx = x + (f - 1) * 11 * s2, fh = cell * (0.75 + 0.2 * Math.sin(now * 9 + f * 2 + l))
        c.fillStyle = 'rgba(214, 72, 22, .9)'; c.beginPath(); c.moveTo(fx - 6 * s2, yb - cell * 0.2); c.quadraticCurveTo(fx, yb - cell * 0.2 - fh * 1.3, fx + 6 * s2, yb - cell * 0.2); c.fill()
        c.fillStyle = 'rgba(255, 196, 60, .95)'; c.beginPath(); c.moveTo(fx - 3 * s2, yb - cell * 0.2); c.quadraticCurveTo(fx, yb - cell * 0.2 - fh * 0.8, fx + 3 * s2, yb - cell * 0.2); c.fill()
        const ph = (now * 0.4 + f / 3 + l * 0.1) % 1; c.fillStyle = `rgba(70, 64, 58, ${0.4 * (1 - ph)})`; c.beginPath(); c.arc(fx + ph * 10, yb - cell * 0.9 - ph * cell * 1.2, 5 + ph * 9, 0, TAU); c.fill()
      }
      const nm = LANG === 'bg' ? (HTL_BG[name] ?? name) : name
      c.font = `900 ${Math.round(8 * k + 5)}px Nunito, system-ui, sans-serif`; c.textAlign = 'center'
      const tw = c.measureText(nm).width + 8; c.fillStyle = gone ? 'rgba(27, 23, 21, .6)' : 'rgba(27, 23, 21, .85)'; rr(c, x - tw / 2, yb + 1, tw, 10 * k + 5, 4); c.fill()
      c.fillStyle = gone ? '#9a8a7a' : '#f0c24a'; c.fillText(nm, x, yb + 8 * k + 4)
    }
    const nb = G.cw.entered ?? G.cw.burned?.size ?? 0, label = $('level'), text = `🔥 ${nb}/${C.storm} ${C.temple ? (LANG === 'bg' ? 'огъня в Храма' : 'fires at the Temple') : LANG === 'bg' ? 'статуи' : 'statues'}`
    if (label.textContent !== text) label.textContent = text   // the goal, where the battle's name is: no extra line taking room from the field
  }
  for (let l = 0; l < COLS; l++) {
    const x = l * cell, hp = G.cw.seg[l], frac = C.gates ? (isGate(l) ? hp / C.gateHp : 1) : hp / C.hp
    if ((hp <= 0 && C.gates && C.gateHp == null) || (G.cw.cycle && isGate(l))) {   // a gateway: stone either side of an arch, its wooden doors open, shut or swinging
      c.fillStyle = '#cdb98e'; c.fillRect(x, y0 + h * 0.04, cell, h * 0.96)
      c.fillStyle = '#c2ad80'; for (let q = 0; q < 2; q++) c.fillRect(x + cell * (0.04 + q * 0.76), y0, cell * 0.2, h * 0.12)   // the towers' battlements
      c.fillStyle = '#5a4a36'; c.beginPath(); c.moveTo(x + cell * 0.22, y0 + h); c.lineTo(x + cell * 0.22, y0 + h * 0.5); c.arc(x + cell * 0.5, y0 + h * 0.5, cell * 0.28, Math.PI, 0); c.lineTo(x + cell * 0.78, y0 + h); c.fill()
      c.fillStyle = '#e8dcc0'; c.beginPath(); c.moveTo(x + cell * 0.27, y0 + h); c.lineTo(x + cell * 0.27, y0 + h * 0.52); c.arc(x + cell * 0.5, y0 + h * 0.52, cell * 0.23, Math.PI, 0); c.lineTo(x + cell * 0.73, y0 + h); c.fill()   // daylight through the gateway
      const op = G.cw.cycle ? G.cw.cycle[l].doors : 1, dw = cell * 0.23 * (1 - op) + cell * 0.04   // each door leaf: across the arch when shut, folded to the side when open
      c.fillStyle = '#7a5232'; c.fillRect(x + cell * 0.27, y0 + h * 0.3, dw, h * 0.7); c.fillRect(x + cell * 0.73 - dw, y0 + h * 0.3, dw, h * 0.7)
      if (op < 0.2) { c.strokeStyle = '#4a3020'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + cell * 0.5, y0 + h * 0.3); c.lineTo(x + cell * 0.5, y0 + h); for (const yy of [0.55, 0.8]) { c.moveTo(x + cell * 0.27, y0 + h * yy); c.lineTo(x + cell * 0.73, y0 + h * yy) } c.stroke() }   // the planks and bars of a shut gate
      continue
    }
    if (hp <= 0) {   // rubble the defenders climb over
      c.fillStyle = '#b8a582'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(x + cell * (0.12 + i * 0.13), y0 + h * (0.72 + (i % 2) * 0.12), cell * 0.1, 0, TAU); c.fill() }
      continue
    }
    c.fillStyle = '#cdb98e'; c.fillRect(x, y0 + h * 0.18, cell, h * 0.82)
    c.strokeStyle = 'rgba(110, 90, 60, .55)'; c.lineWidth = 1
    for (let r = 0; r < 4; r++) { const yy = y0 + h * (0.18 + r * 0.205); c.beginPath(); c.moveTo(x, yy); c.lineTo(x + cell, yy); c.stroke(); for (let q = 0; q < 3; q++) { const xx = x + cell * ((q + (r % 2) * 0.5) / 3); c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, yy + h * 0.205); c.stroke() } }
    c.fillStyle = '#cdb98e'; for (let q = 0; q < 3; q++) c.fillRect(x + cell * (0.06 + q * 0.33), y0 + h * 0.04, cell * 0.2, h * 0.16)   // battlements
    if (C.gates?.includes(l)) {   // a gate: an arch with wooden doors, or a dark gateway while it stands open
      c.fillStyle = gateOpen(l) ? '#2a1f16' : '#7a5232'; c.beginPath(); c.moveTo(x + cell * 0.2, y0 + h); c.lineTo(x + cell * 0.2, y0 + h * 0.5); c.arc(x + cell * 0.5, y0 + h * 0.5, cell * 0.3, Math.PI, 0); c.lineTo(x + cell * 0.8, y0 + h); c.fill()
      if (!gateOpen(l)) { c.strokeStyle = '#4a3020'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + cell * 0.5, y0 + h * 0.2); c.lineTo(x + cell * 0.5, y0 + h); c.stroke(); for (const yy of [0.55, 0.8]) { c.beginPath(); c.moveTo(x + cell * 0.2, y0 + h * yy); c.lineTo(x + cell * 0.8, y0 + h * yy); c.stroke() } }
    }
    c.strokeStyle = '#4a3820'; c.lineWidth = 1.2 + (1 - frac) * 1.6
    let seed = 7 + l * 13; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < Math.floor((1 - frac) * 9); i++) { const cx = x + cell * (0.1 + rnd() * 0.8), cy = y0 + h * (0.25 + rnd() * 0.5); c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + (rnd() - 0.5) * 10, cy + 7); c.lineTo(cx + (rnd() - 0.5) * 12, cy + 14); c.stroke() }
    if (G.cw.hit[l] > 0) { c.fillStyle = `rgba(240, 230, 200, ${G.cw.hit[l] * 2})`; c.fillRect(x, y0 + h * 0.18, cell, h * 0.82) }
    if (!C.gates || isGate(l)) { c.fillStyle = 'rgba(27, 23, 21, .55)'; c.fillRect(x + cell * 0.15, y0 + h * 0.86, cell * 0.7, 5); c.fillStyle = frac > 0.5 ? '#e0a63a' : '#d4572d'; c.fillRect(x + cell * 0.15 + 1, y0 + h * 0.86 + 1, (cell * 0.7 - 2) * frac, 3) }   // only what can be broken has a strength bar
  }
}
function stormAt(t) {   // 0 to 1: how thick the sandstorm is at time t (it thickens over 8 seconds and clears over 8)
  let v = 0
  for (const st of LEVEL.storms ?? []) v = Math.max(v, Math.min(1, (t - st.at) / 8, (st.at + st.last - t) / 8))
  return Math.max(0, v)
}
function drawStorm() {
  const T = G.t, s = stormAt(T), c = ctx
  const warn = (LEVEL.storms ?? []).some(st => T >= st.at - 8 && T < st.at)
  if (warn) { const g = c.createLinearGradient(0, 0, 0, ry(0)); g.addColorStop(0, 'rgba(196, 150, 80, .75)'); g.addColorStop(1, 'rgba(196, 150, 80, 0)'); c.fillStyle = g; c.fillRect(0, 0, W, ry(0)) }   // a brown wall of dust on the horizon
  if (s <= 0) return
  const g = c.createLinearGradient(0, 0, 0, H)   // thickest where the enemy comes from; the Roman line stays in sight
  g.addColorStop(0, `rgba(205, 165, 100, ${0.97 * s})`); g.addColorStop(0.55, `rgba(205, 165, 100, ${0.9 * s})`); g.addColorStop(0.8, `rgba(205, 165, 100, ${0.45 * s})`); g.addColorStop(1, `rgba(205, 165, 100, ${0.15 * s})`)
  c.fillStyle = g; c.fillRect(0, 0, W, H)
  c.strokeStyle = `rgba(245, 225, 185, ${0.55 * s})`; c.lineWidth = 1.5
  for (let i = 0; i < 70; i++) {   // the sand blowing across
    const sp = 260 + (i % 5) * 70, x = ((i * 97.3 + T * sp) % (W + 120)) - 60, y = ((i * 53.7) % 1) * H * 0.85 + Math.sin(T * 2 + i) * 6
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 18 + (i % 4) * 6, y + 2); c.stroke()
  }
}
function drawWalls() {   // Akragas's walls: cracks, then holes, fallen battlements and towers, smoke and fire; and at victory the city burns
  const top = ry(0), c = ctx, now = performance.now() / 1000
  const burn = G.burn != null ? Math.min(1, G.burn / 3) : 0   // at victory the city falls and burns, whatever the walls had left
  const lost = Math.max(1 - G.walls.hp / LEVEL.walls.hp, burn), wy = top * 0.42, wh = top * 0.32
  const hill = (x0, w, y0 = -1) => { c.save(); c.beginPath(); c.rect(x0, y0, w, wy - y0); c.clip(); c.fillStyle = '#74853f'; c.fillRect(x0, -1, w, top); c.fillStyle = '#a89a6a'; c.beginPath(); c.moveTo(0, top); c.quadraticCurveTo(W / 2, -top * 0.7, W, top); c.fill(); c.restore() }
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  // scorch marks and cracks, thicker and longer as the damage grows
  for (let i = 0; i < Math.floor(lost * 30); i++) {
    const x = W * (0.12 + rnd() * 0.76), y = wy + rnd() * wh * 0.6, len = 6 + rnd() * 10 * (0.5 + lost)
    c.strokeStyle = '#4a3820'; c.lineWidth = 1.2 + lost * 1.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (rnd() - 0.5) * 10, y + len * 0.5); c.lineTo(x + (rnd() - 0.5) * 14, y + len); c.stroke()
  }
  // battlements knocked off, one by one
  const crenels = []; for (let x = W * 0.1; x < W * 0.9; x += 14) crenels.push(x)
  seed = 9; const order = crenels.map(x => [x, rnd()]).sort((p, q) => p[1] - q[1])
  for (const [x] of order.slice(0, Math.floor(order.length * Math.min(1, lost * 1.2)))) hill(x - 1, 10, top * 0.34 - 1)
  // holes punched through the wall, widening
  seed = 13
  const holes = [0.2, 0.62, 0.41, 0.8, 0.3, 0.52].slice(0, Math.floor(lost * 6.5))
  for (const [i, hx] of holes.entries()) {
    const r = (7 + rnd() * 5) * (0.6 + lost), x = W * hx, y = wy + wh * (0.25 + rnd() * 0.2)
    c.fillStyle = 'rgba(45, 35, 25, .3)'; c.beginPath(); c.ellipse(x, y - r * 0.6, r * 1.1, r * 1.1, 0, 0, TAU); c.fill()   // soot above the hole
    c.fillStyle = '#3a2c1e'; c.beginPath(); for (let j = 0; j < 9; j++) { const an = j / 9 * TAU, rr = r * (0.7 + ((j * 7 + i * 3) % 5) / 10); c.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr * 0.7) } c.closePath(); c.fill()
    c.fillStyle = '#c9b07a'; for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(x - r + j * r * 0.65, wy + wh + 2 - (j % 2) * 2, 3 + lost * 1.5, 0, TAU); c.fill() }   // the rubble at its foot
  }
  // the towers fall: a broken stump and rubble
  const fallen = [0.3, 0.7, 0.5].filter((_, i) => lost >= [0.34, 0.67, 1][i])
  for (const x of fallen) {
    hill(W * x - 12, 24)
    c.fillStyle = '#d9cfb4'; c.beginPath(); c.moveTo(W * x - 9, wy); c.lineTo(W * x - 9, top * 0.26); c.lineTo(W * x - 3, top * 0.32); c.lineTo(W * x + 2, top * 0.22); c.lineTo(W * x + 9, top * 0.3); c.lineTo(W * x + 9, wy); c.fill()
    c.fillStyle = '#c9b07a'; for (let j = 0; j < 7; j++) { c.beginPath(); c.arc(W * x - 14 + j * 4.7, wy - (j % 2) * 3, 4, 0, TAU); c.fill() }
  }
  if (G.walls.hp <= 0 && !burn) { c.fillStyle = 'rgba(80, 70, 55, .45)'; c.fillRect(W * 0.1, top * 0.34, W * 0.8, top * 0.4) }
  for (const b of G.walls.stuck) {   // bolts bristling from the wall, their shafts pointing back at us
    c.save(); c.translate(b.x, b.y); c.rotate(b.tilt); line(c, 0, 0, 0, 11 * k + 3, '#4a3420', 2.6); line(c, -2.5, 9 * k + 2, 0, 11 * k + 3, '#cfd4d8', 1.4); line(c, 2.5, 9 * k + 2, 0, 11 * k + 3, '#cfd4d8', 1.4)
    c.fillStyle = '#3b2a1c'; c.beginPath(); c.arc(0, 0, 2, 0, TAU); c.fill(); c.restore()
  }
  // fire: a few small fires in the breaches once the walls are badly hurt; at victory the whole city burns
  const flame = (x, y, h, ph) => {
    const f = h * (0.8 + 0.2 * Math.sin(now * 13 + ph) + 0.1 * Math.sin(now * 29 + ph * 3)), w = h * 0.38
    c.fillStyle = 'rgba(214, 72, 22, .9)'; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * 0.9, y - f * 0.6, x + Math.sin(now * 7 + ph) * w * 0.4, y - f); c.quadraticCurveTo(x + w * 0.9, y - f * 0.6, x + w, y); c.fill()
    c.fillStyle = 'rgba(255, 196, 60, .95)'; c.beginPath(); c.moveTo(x - w * 0.5, y); c.quadraticCurveTo(x - w * 0.4, y - f * 0.4, x + Math.sin(now * 9 + ph) * w * 0.25, y - f * 0.65); c.quadraticCurveTo(x + w * 0.4, y - f * 0.4, x + w * 0.5, y); c.fill()
  }
  const smoke = (x, y, n, size, dark) => {
    for (let i = 0; i < n; i++) {
      const ph = (now * 0.35 + i / n + x * 0.013) % 1, sx = x + Math.sin(ph * 5 + i) * 6 + ph * 14
      c.fillStyle = `rgba(${dark ? '60, 55, 50' : '120, 115, 105'}, ${0.45 * (1 - ph)})`; c.beginPath(); c.arc(sx, y - ph * top * 1.1, size * (0.5 + ph), 0, TAU); c.fill()
    }
  }
  if (lost >= 0.5) for (const hx of holes.slice(0, burn ? 0 : Math.floor((lost - 0.4) * 8))) smoke(W * hx, wy + wh * 0.3, 4, 4, false)
  if (lost >= 0.75 && !burn) for (const hx of holes.slice(0, 2)) flame(W * hx, wy + wh * 0.55, top * 0.22, hx * 40)
  if (burn > 0) {
    c.fillStyle = `rgba(255, 120, 30, ${0.22 * burn})`; c.fillRect(0, 0, W, top)   // the glow of the fire
    const glow = c.createLinearGradient(0, top, 0, top + cell * 1.4); glow.addColorStop(0, `rgba(255, 120, 30, ${0.25 * burn})`); glow.addColorStop(1, 'rgba(255, 120, 30, 0)'); c.fillStyle = glow; c.fillRect(0, top, W, cell * 1.4)
    const xs = []; for (let x = 0.13; x < 0.88; x += 0.055) xs.push(x)
    xs.forEach((x, i) => { const on = Math.min(1, Math.max(0, G.burn * 1.6 - ((i * 7) % xs.length) * 0.12)); if (on > 0) { smoke(W * x, wy, 3, 5 + on * 3, true); flame(W * x, wy + wh * 0.7, top * (0.25 + 0.3 * on) * (0.8 + ((i * 5) % 3) * 0.15), i * 2.1) } })
    for (const x of [0.3, 0.5, 0.7]) if (G.burn > 0.4) flame(W * x, wy, top * 0.5 * Math.min(1, G.burn - 0.4), x * 31)
    c.fillStyle = 'rgba(255, 210, 120, .9)'; for (let i = 0; i < 18 * burn; i++) { const ph = (now * 0.5 + i * 0.137) % 1; c.fillRect(W * (0.12 + ((i * 0.381) % 0.76)) + Math.sin(now * 3 + i) * 5, wy - ph * top * 0.9, 2, 2) }   // embers
  }
  if (G.walls.hit > 0) { c.fillStyle = `rgba(230, 220, 190, ${G.walls.hit * 1.5})`; c.fillRect(W * 0.1, wy, W * 0.8, wh) }
  if (G.walls.hp > 0 && !burn) {   // how much of the walls still stands
    const bw = Math.min(90, W * 0.3), x = W - bw - 6, y = 4
    c.fillStyle = 'rgba(27, 23, 21, .55)'; c.fillRect(x - 1, y - 1, bw + 2, 7); c.fillStyle = '#e0a63a'; c.fillRect(x, y, bw * (1 - lost), 5)
  }
}
function draw() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.save()
  if (G.shake > 0 && !reduceMotion) ctx.translate((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake)
  ctx.drawImage(bg, 0, 0, W, H)
  if (LEVEL.scroll) drawScroll()   // the field slides down: the fleet sails forward
  if (LEVEL.riverSides) {   // the Tiber flows: waves drift down along the sides and across the top
    const top = ry(0), bot = ry(ROWS), flow = (performance.now() / 1000) * cell * 0.6
    ctx.strokeStyle = 'rgba(235, 245, 255, .45)'; ctx.lineWidth = 1.3
    for (const l of LEVEL.closed ?? []) for (let i = 0; i < 14; i++) { const x = l * cell + cell * (0.15 + ((i * 0.618) % 1) * 0.7), y = top + ((i * 0.37 * (bot - top) + flow) % (bot - top)); ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.quadraticCurveTo(x, y + 3, x + 6, y); ctx.stroke() }
    if (LEVEL.ditch != null) { const y0 = ry(LEVEL.ditch); for (let i = 0; i < 18; i++) { const x = W - ((i * 0.53 * W + flow) % W), y = y0 + cell * (0.2 + ((i * 0.41) % 1) * 0.6); ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.quadraticCurveTo(x - 3, y, x, y + 4); ctx.stroke() } }
  }
  const T = G.t
  if (G.walls) drawWalls()
  // where the selected unit can go
  const moving = moveDrag?.moved && G.units.includes(moveDrag.u) ? moveDrag.u : G.moveSel && G.units.includes(G.moveSel) ? G.moveSel : null
  const placing = G.selected || G.dismiss || moving
  if (placing) {
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const ok = G.dismiss ? !!unitAt(c, r) : canPlace(G.selected ?? moving?.type ?? 'slinger', c, r)
      if (ok) { ctx.fillStyle = 'rgba(251, 243, 228, .10)'; ctx.fillRect(c * cell + 2, ry(r) + 2, cell - 4, cell - 4) }
    }
    if (G.hover) {
      const { lane, row } = G.hover, band = moving?.band ? bandTargets(moving, lane, row) : null
      const ok = G.dismiss ? !!unitAt(lane, row) : moving?.band ? !!band : canPlace(G.selected ?? moving?.type ?? 'slinger', lane, row)
      ctx.strokeStyle = ok ? '#fbf3e4' : 'rgba(212, 57, 45, .9)'; ctx.lineWidth = 3; ctx.strokeRect(lane * cell + 3, ry(row) + 3, cell - 6, cell - 6)
      if (ok && G.selected) { ctx.save(); ctx.globalAlpha = 0.55; ctx.translate(lx(lane), ry(row + 0.82)); ctx.scale(k, k); DRAW_UNIT[G.selected](ctx, ghostUnit(G.selected), T); ctx.restore() }
      if (ok && band) for (const [m, l, r] of band) {   // the whole line, where it would go
        ctx.strokeStyle = '#fbf3e4'; ctx.lineWidth = 3; ctx.strokeRect(l * cell + 3, ry(r) + 3, cell - 6, cell - 6)
        ctx.save(); ctx.globalAlpha = 0.7; ctx.translate(lx(l), ry(r + 0.82)); ctx.scale(k, k); DRAW_UNIT[m.type](ctx, m, T); ctx.restore()
      }
      else if (ok && moving) {
        ctx.strokeStyle = 'rgba(251, 243, 228, .8)'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.moveTo(lx(moving.lane), ry(moving.row + 0.6)); ctx.lineTo(lx(lane), ry(row + 0.6)); ctx.stroke(); ctx.setLineDash([])
        ctx.save(); ctx.globalAlpha = 0.7; ctx.translate(lx(lane), ry(row + 0.82)); ctx.scale(k, k); DRAW_UNIT[moving.type](ctx, moving, T); ctx.restore()
      }
    }
  }
  if (!LEVEL.backRiver && !LEVEL.admiral && !LEVEL.flagHits) for (let l = 0; l < COLS; l++) if ((G.equites[l]?.state === 'none' || G.equites[l]?.state === 'used') && !LEVEL.closed?.includes(l)) {   // an unguarded lane: no eques under it
    const free = equesDrag?.moved && !equesDrag.top
    ctx.fillStyle = free ? (equesDrag.to === l ? 'rgba(251, 243, 228, .35)' : 'rgba(251, 243, 228, .14)') : 'rgba(142, 43, 34, .16)'
    const gy = LEVEL.midGate != null ? ry(LEVEL.midGate) : ry(ROWS), gh = LEVEL.midGate != null ? cell : CAMP * cell
    ctx.fillRect(l * cell + 3, gy + 2, cell - 6, gh - 4)
    ctx.strokeStyle = free ? 'rgba(251, 243, 228, .7)' : 'rgba(142, 43, 34, .45)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]); ctx.strokeRect(l * cell + 3, gy + 2, cell - 6, gh - 4); ctx.setLineDash([])
  }
  if (LEVEL.twoFronts) for (let l = 0; l < COLS; l++) if (G.equitesTop[l]?.state === 'none' || G.equitesTop[l]?.state === 'used') {   // an unguarded lane at the top
    const free = equesDrag?.moved && equesDrag.top, y0 = ry(-0.85), h = ry(0) - y0 - 3
    ctx.fillStyle = free ? (equesDrag.to === l ? 'rgba(251, 243, 228, .35)' : 'rgba(251, 243, 228, .14)') : 'rgba(142, 43, 34, .16)'
    ctx.fillRect(l * cell + 3, y0, cell - 6, h)
    ctx.strokeStyle = free ? 'rgba(251, 243, 228, .7)' : 'rgba(142, 43, 34, .45)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]); ctx.strokeRect(l * cell + 3, y0, cell - 6, h); ctx.setLineDash([])
  }
  if (G.heal) for (const u of G.units) if (u.hp < u.max && u.type !== 'caltrops' && u.type !== 'pigs') {
    ctx.fillStyle = 'rgba(127, 176, 105, .28)'; ctx.fillRect(u.lane * cell + 3, ry(u.row) + 3, cell - 6, cell - 6)
    ctx.strokeStyle = '#7fb069'; ctx.lineWidth = 2.5; ctx.strokeRect(u.lane * cell + 3, ry(u.row) + 3, cell - 6, cell - 6)
  }
  if (G.cw) drawCityWall()
  if (G.moveSel && G.units.includes(G.moveSel)) for (const m of bandOf(G.moveSel)) {   // the soldier picked up by a tap
    ctx.strokeStyle = `rgba(240, 194, 74, ${0.65 + 0.3 * Math.sin(T * 6)})`; ctx.lineWidth = 3; ctx.strokeRect(m.lane * cell + 3, ry(m.row) + 3, cell - 6, cell - 6)
  }
  // everything on the ground, back to front
  const items = []
  for (const c of G.corpses) items.push([ry(c.y) - 2, () => {
    ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, 3.5 - c.t)) * 0.7
    ctx.translate(lx(c.lane) + c.dx * cell, ry(c.y) - 6 * k); ctx.scale(k, k); ctx.rotate(c.dir * Math.min(1, c.t * 4) * Math.PI / 2)
    drawFoe(ctx, { type: c.type, phase: 0, eating: null, shield: 0, shieldMax: c.shieldMax }, T); ctx.restore()
  }])
  for (const u of G.units) {
    // a soldier on the move walks from his old square to the new one
    const p = u.travel ? u.travelT / u.travel : 1
    const ux = u.travel ? lx(u.fromLane) + (lx(u.lane) - lx(u.fromLane)) * p : lx(u.lane)
    const uy = u.travel ? ry(u.fromRow + 0.82) + (ry(u.row + 0.82) - ry(u.fromRow + 0.82)) * p - Math.abs(Math.sin(T * 14)) * 3 * k : ry(u.row + 0.82)
    items.push([uy, () => {
      ctx.save(); ctx.translate(ux + (u.hurt > 0 && !reduceMotion ? (Math.random() - 0.5) * 2.5 : 0), uy); ctx.scale(k, k)
      if (moveDrag?.moved && moveDrag.u === u) ctx.globalAlpha = 0.45
      if (G.t < G.blessUntil && u.type !== 'caltrops' && u.type !== 'pigs') { ctx.globalAlpha = 0.55; ctx.drawImage(glow('240, 200, 90'), -30, -56, 60, 60); ctx.globalAlpha = 1 }
      const turned = LEVEL.midGate != null && u.row > LEVEL.midGate && !NO_TURN.has(u.type)   // below the middle gate he faces down: mirrored, and his face shows
      if (turned && FLIP_MACHINE.has(u.type)) { ctx.translate(0, -22); ctx.scale(1, -1); ctx.translate(0, 22) }   // a machine turned to shoot down
      else if (turned) ctx.scale(-1, 1)
      FACING_US = turned; DRAW_UNIT[u.type](ctx, u, T); FACING_US = false; ctx.restore()
      if (G.fury > G.t && UNITS[u.type].visigoth) { ctx.fillStyle = `rgba(220, 60, 30, ${0.25 + 0.15 * Math.sin(T * 8)})`; ctx.beginPath(); ctx.ellipse(ux, uy - 2 * k, 16 * k, 5 * k, 0, 0, TAU); ctx.fill() }   // the fury
      if (u.burning > 0) for (let i = 0; i < 3; i++) { const fx = ux + (i - 1) * 7 * k, fh = (14 + 4 * Math.sin(T * 12 + i * 2)) * k; ctx.fillStyle = 'rgba(224, 110, 36, .85)'; ctx.beginPath(); ctx.moveTo(fx - 4 * k, uy - 10 * k); ctx.quadraticCurveTo(fx, uy - 10 * k - fh * 1.6, fx + 4 * k, uy - 10 * k); ctx.fill() }   // on fire
      if (u.hp < u.max && u.type !== 'caltrops' && u.type !== 'pigs') hpBar(ux, uy + 5 * k, u.hp / u.max)
    }])
  }
  for (const h of G.houses) if (!h.burned) items.push([ry(h.row + 0.5), () => drawHouse(h, T)])
  for (const f of G.foes) items.push([ry(f.y), () => {
    ctx.save(); ctx.translate(foeX(f), ry(f.y) - (f.slide?.leap ? Math.sin(Math.PI * Math.min(1, f.slide.t)) * cell * 0.5 : 0)); ctx.scale(k, k)   // leaping out of the woods
    if (f.flash > 0) ctx.globalAlpha = 0.65   // a hit makes him flicker (a canvas filter would be far too slow on phones)
    drawFoe(ctx, f, T)
    if (f.burning > 0) for (let i = 0; i < 3; i++) { const fh = 16 + 5 * Math.sin(T * 12 + i * 2); ctx.fillStyle = 'rgba(224, 110, 36, .85)'; ctx.beginPath(); ctx.moveTo((i - 1) * 8 - 5, -14); ctx.quadraticCurveTo((i - 1) * 8, -14 - fh * 1.6, (i - 1) * 8 + 5, -14); ctx.fill() }   // on fire
    ctx.restore()
    if (f.hp < f.max || (f.shieldMax && f.shield < f.shieldMax)) hpBar(foeX(f), ry(f.y) - (FOES[f.type].elephant ? 140 : f.type === 'calf' ? 74 : f.type === 'phalangite' ? 80 : 74) * k, (f.hp + f.shield) / (f.max + f.shieldMax), f.shield > 0 ? '#b08a3e' : '#e2574c')
  }])
  for (const [lane, e] of G.equitesTop.entries()) if (e.state === 'ready' || e.state === 'charge') items.push([ry(e.y), () => { ctx.save(); if (equesDrag?.moved && equesDrag.top && equesDrag.from === lane) ctx.globalAlpha = 0.4; ctx.translate(lx(lane), ry(e.y)); ctx.scale(-k * 0.9, k * 0.9); FACING_US = true; drawEques(ctx, e, T); FACING_US = false; ctx.restore() }])   // facing down the field, toward the town's attackers
  if (LEVEL.backRiver) items.push([ry(ROWS + 1), () => {   // the lives left, on the river
    ctx.save(); ctx.font = `800 ${Math.round(11 + 3 * k)}px Nunito, system-ui, sans-serif`; ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(255, 255, 255, .92)'
    const label = (LANG === 'bg' ? 'Животи: ' : 'Lives: ') + (G.lives ? '♥'.repeat(G.lives) : (LANG === 'bg' ? 'няма' : 'none'))
    ctx.fillText(label, 8, ry(ROWS) + cell * 0.62); ctx.restore()
  }])
  if (LEVEL.flagHits) items.push([ry(ROWS + 0.9), () => {   // Octavian's flagship at the bottom, behind the fleet, and the hits it can still take
    G.flagHurt = Math.max(0, (G.flagHurt ?? 0) - 1 / 60)
    const x = W / 2, y = ry(ROWS) + CAMP * cell * 0.95
    ctx.save(); ctx.translate(x + (G.flagHurt > 0 && !reduceMotion ? (Math.random() - 0.5) * 4 : 0), y); ctx.scale(k * 1.15, k * 1.15); drawShip(ctx, 'admiral', T); ctx.restore()
    for (let i = 0; i < G.flagMax; i++) { const hx = x + cell * 0.55 + i * cell * 0.22, hy = ry(ROWS) + CAMP * cell * 0.5; ctx.fillStyle = i < G.flagHits ? '#e0b84a' : 'rgba(27, 23, 21, .45)'; ctx.beginPath(); ctx.arc(hx, hy, cell * 0.08, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(27, 23, 21, .6)'; ctx.lineWidth = 1; ctx.stroke() }
  }])
  for (const [lane, e] of G.equites.entries()) if (e.state !== 'used' && e.state !== 'none') items.push([ry(e.y), () => { ctx.save(); if (equesDrag?.moved && !equesDrag.top && equesDrag.from === lane) ctx.globalAlpha = 0.4; ctx.translate(lx(lane), ry(e.y)); ctx.scale(k * 0.9, k * 0.9); drawEques(ctx, e, T); ctx.restore() }])
  const dragRow = equesDrag && eqRow(equesDrag.top)
  if (equesDrag?.moved && equesDrag.to != null && equesDrag.to !== equesDrag.from && dragRow[equesDrag.from]) {   // the horse being dragged, under the pointer: gold where he can go, red where he can't
    const to = equesDrag.to, ok = (dragRow[to]?.state === 'none' || dragRow[to]?.state === 'used') && !dragRow[to].routed && !LEVEL.closed?.includes(to), y = ry(equesDrag.top ? TOP_EQ : eqHome())
    items.push([y + 1, () => {
      ctx.save(); ctx.strokeStyle = ok ? 'rgba(224, 166, 58, .95)' : 'rgba(190, 40, 30, .95)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(lx(to), y - 2, cell * 0.38, cell * 0.16, 0, 0, TAU); ctx.stroke(); ctx.restore()
      ctx.save(); ctx.globalAlpha = ok ? 0.85 : 0.45; ctx.translate(lx(to), y); if (equesDrag.top) { ctx.scale(-k * 0.9, k * 0.9); FACING_US = true } else ctx.scale(k * 0.9, k * 0.9); drawEques(ctx, dragRow[equesDrag.from], T); FACING_US = false; ctx.restore()
      if (!ok) { const m = cell * 0.16, cy = y - cell * 0.35; line(ctx, lx(to) - m, cy - m, lx(to) + m, cy + m, 'rgba(190, 40, 30, .95)', 4); line(ctx, lx(to) + m, cy - m, lx(to) - m, cy + m, 'rgba(190, 40, 30, .95)', 4) }
    }])
  }
  for (const r of G.runners) items.push([ry(r.y), () => { ctx.save(); ctx.translate(lx(r.lane), ry(r.y)); ctx.scale(k, k); drawPig(ctx, T, true); ctx.restore() }])
  items.sort((a, b) => a[0] - b[0]).forEach(([, fn]) => fn())
  for (const b of G.lobs ?? []) {   // incoming: a red mark where it will land, the stone high in its arc, its shadow on the ground
    const p = b.t / b.dur, x1 = lx(b.lane), y1 = ry(b.row + 0.8), gx = b.x0 + (x1 - b.x0) * p, gy = b.y0 + (y1 - b.y0) * p
    ctx.strokeStyle = `rgba(212, 57, 45, ${0.35 + 0.6 * p})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(x1, y1, cell * (0.42 - 0.12 * p), cell * (0.18 - 0.05 * p), 0, 0, TAU); ctx.stroke()
    ctx.fillStyle = 'rgba(0, 0, 0, .22)'; ctx.beginPath(); ctx.ellipse(gx, gy, 6 * k + 2, 3 * k + 1, 0, 0, TAU); ctx.fill()
    ctx.fillStyle = '#6f6a60'; ctx.beginPath(); ctx.arc(gx, gy - Math.sin(Math.PI * p) * cell * 2.4, 6 * k + 2, 0, TAU); ctx.fill()
  }
  for (const s of G.foeShots) { const x = lx(s.lane) + s.dx * cell, y = ry(s.y) - 20 * k; if (s.lob) { const back = G.units.filter(u => u.lane === s.lane && !u.travel).sort((a, b) => b.row - a.row)[0], end = back ? back.row + 0.5 : ROWS, p = Math.max(0, Math.min(1, (s.y - s.y0) / Math.max(0.5, end - s.y0))); ctx.fillStyle = 'rgba(0, 0, 0, .2)'; ctx.beginPath(); ctx.ellipse(x, y + 18 * k, 4 * k + 1, 2 * k + 1, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#5f5f58'; ctx.beginPath(); ctx.arc(x, y - Math.sin(Math.PI * p) * cell * 1.4, 3.6 * k + 1, 0, TAU); ctx.fill(); continue } if (s.bolt) { line(ctx, x, y - 16 * k, x, y + 8 * k, '#3f2a16', 2.6); line(ctx, x - 4 * k, y + 2 * k, x, y + 9 * k, '#9aa3aa', 2); line(ctx, x + 4 * k, y + 2 * k, x, y + 9 * k, '#9aa3aa', 2); continue } if (s.stone) { ctx.fillStyle = '#5f5f58'; ctx.beginPath(); ctx.arc(x, y, (s.big ? 5.5 : 3) * k + 1, 0, TAU); ctx.fill(); continue } line(ctx, x, y - 9 * k, x, y + 5 * k, '#3f2a16', 1.5); line(ctx, x - 2.5 * k, y + 2 * k, x, y + 6 * k, '#9aa3aa', 1.5); line(ctx, x + 2.5 * k, y + 2 * k, x, y + 6 * k, '#9aa3aa', 1.5) }
  // stones and javelins
  for (const s of G.shots) {
    const sideways = Math.min(1, Math.abs(s.y0 - s.y) / 0.9), x = lx(s.from ?? s.lane) + (lx(s.lane) - lx(s.from ?? s.lane)) * sideways + s.x0 * cell, y = ry(s.y) - 14 * k
    if (s.lob && s.ty != null) {   // a lobbed stone: its shadow on the ground, the stone high in its arc
      const p = Math.max(0, Math.min(1, (s.y0 - s.y) / Math.max(0.5, s.y0 - s.ty)))
      ctx.fillStyle = 'rgba(0, 0, 0, .2)'; ctx.beginPath(); ctx.ellipse(x, y + 14 * k, 5 * k + 1.5, 2.5 * k + 1, 0, 0, TAU); ctx.fill()
      ctx.fillStyle = '#7a7a70'; ctx.beginPath(); ctx.arc(x, y - Math.sin(Math.PI * p) * cell * 1.8, 5 * k + 1.5, 0, TAU); ctx.fill(); continue
    }
    if (s.weak) { ctx.save(); ctx.globalAlpha = s.weak > 1 ? 0.45 : 0.62; ctx.translate(x, y); ctx.scale(0.6, 0.6); ctx.translate(-x, -y) }   // weakened by a thicket: smaller and fainter
    if (s.kind === 'stone') { ctx.fillStyle = '#5f5f58'; ctx.beginPath(); ctx.arc(x, y, 3 * k + 1, 0, TAU); ctx.fill() }
    else if (s.kind === 'arrow') { const d = s.dir > 0 ? -1 : 1; line(ctx, x, y + 8 * k * d, x, y - 6 * k * d, '#3f2a16', 1.5); line(ctx, x, y - 4 * k * d, x, y - 8 * k * d, '#9aa3aa', 1.8) }
    else if (s.kind === 'hook') { line(ctx, x, y + 10 * k, x, y - 4 * k, '#4a3420', 2); ctx.strokeStyle = '#9aa3aa'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y - 6 * k, 4 * k, Math.PI + 0.3, -0.3); ctx.stroke() }
    else if (s.kind === 'boulder') { ctx.fillStyle = '#7a7a70'; ctx.beginPath(); ctx.arc(x, y, 5 * k + 1.5, 0, TAU); ctx.fill() }
    else if (s.kind === 'ray') { ctx.globalAlpha = 0.9; ctx.drawImage(glow('255, 225, 120'), x - 7 * k, y - 7 * k, 14 * k, 14 * k); ctx.globalAlpha = 1; ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.arc(x, y, 2.4 * k + 0.8, 0, TAU); ctx.fill() }   // divine light
    else if (s.kind === 'bolt') { line(ctx, x, y + 14 * k, x, y - 8 * k, '#4a3420', 3); line(ctx, x, y - 6 * k, x, y - 13 * k, '#cfd4d8', 2.6); if (s.fire) { ctx.fillStyle = 'rgba(240, 130, 40, .9)'; ctx.beginPath(); ctx.arc(x, y - 12 * k, 4.5 * k, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255, 220, 110, .95)'; ctx.beginPath(); ctx.arc(x, y - 12 * k, 2.2 * k, 0, TAU); ctx.fill() } }   // a flaming bolt glows at its tip
    else if (s.dir > 0) { line(ctx, x, y - 12 * k, x, y + 4 * k, '#6b4a2b', 2); line(ctx, x, y + 2 * k, x, y + 9 * k, '#cfd4d8', 1.8) }   // a javelin thrown down the field
    else { line(ctx, x, y + 12 * k, x, y - 4 * k, '#6b4a2b', 2); line(ctx, x, y - 2 * k, x, y - 9 * k, '#cfd4d8', 1.8) }
    if (s.weak) { ctx.restore(); ctx.fillStyle = 'rgba(70, 110, 46, .85)'; for (let i = 1; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(x + (i % 2 ? 3 : -3) * k, y + (s.dir > 0 ? -1 : 1) * 9 * k * i, 2.8 * k, 1.5 * k, i, 0, TAU); ctx.fill() } }   // leaves still caught on it
  }
  if (G.posts) drawRampart()
  if (LEVEL.wagonCarts) for (let l = 0; l < COLS; l++) if (G.carts[l]) {   // the Teutones' wagons along the top; one catching fire shakes and blazes up
    const g = G.igniting.find(g => g.lane === l), fire = g ? Math.min(1, (T - g.at) / 2) : 0, jig = g ? Math.sin(T * 30) * 1.5 : 0
    ctx.save(); ctx.translate(lx(l) + jig, ry(-0.12)); ctx.scale(k * 0.75, k * 0.75); drawWagon(ctx, T, fire); ctx.restore()
  }
  if (LEVEL.storms) drawStorm()
  // grain
  for (const d of G.drops) {
    if (!d.falling && d.life < 3 && Math.floor(d.life * 6) % 2) continue
    const r = 15 * k + 3, pulse = 1 + Math.sin(T * 5) * 0.06
    const R = r * 1.6 * pulse; ctx.globalAlpha = 0.75; ctx.drawImage(glow('255, 220, 120'), d.x - R, d.y - R, R * 2, R * 2); ctx.globalAlpha = 1
    ctx.fillStyle = '#e9dcc0'; ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(d.x, d.y + 2, r * 0.7, r * 0.62, 0, 0, TAU); ctx.fill(); ctx.stroke()
    ctx.fillStyle = '#e0a63a'; for (const [ox, oy, a] of [[0, -0.75, 0], [-0.35, -0.6, -0.5], [0.35, -0.6, 0.5]]) { ctx.beginPath(); ctx.ellipse(d.x + ox * r, d.y + oy * r, r * 0.16, r * 0.3, a, 0, TAU); ctx.fill() }
    line(ctx, d.x - r * 0.3, d.y - r * 0.4, d.x + r * 0.3, d.y - r * 0.4, '#8a6a44', 2)
  }
  if (G.volley) {   // the marked rows, flashing, with arrows coming down
    const { r0, t } = G.volley, a = 0.18 + 0.14 * Math.abs(Math.sin(performance.now() / 120))
    ctx.fillStyle = `rgba(190, 40, 30, ${a})`; ctx.fillRect(0, ry(r0), W, cell * LEVEL.volleys.rows)
    ctx.strokeStyle = 'rgba(190, 40, 30, .8)'; ctx.lineWidth = 2; ctx.setLineDash([8, 6]); ctx.strokeRect(1, ry(r0) + 1, W - 2, cell * LEVEL.volleys.rows - 2); ctx.setLineDash([])
    const fall = 1 - t / LEVEL.volleys.warn
    for (let i = 0; i < 24; i++) { const x = ((i * 0.618) % 1) * W, y = ry(r0) - cell * 1.5 + fall * cell * (1.5 + ((i * 0.37) % 1) * LEVEL.volleys.rows); line(ctx, x, y - 10 * k, x, y + 6 * k, '#3f2a16', 1.5); line(ctx, x, y + 4 * k, x, y + 8 * k, '#9aa3aa', 1.6) }
  }
  if (G.storm > 0) { ctx.fillStyle = `rgba(214, 184, 124, ${0.38 * Math.min(1, G.storm, 7 - G.storm)})`; ctx.fillRect(0, 0, W, H) }   // the sand storm hazes the field
  // effects
  for (const p of G.fx) {
    const a = Math.max(0, Math.min(1, p.t * 2.5))
    if (p.kind === 'sand') { ctx.fillStyle = `rgba(222, 196, 140, ${Math.min(0.85, a)})`; ctx.fillRect(p.x, p.y, (Math.abs(p.vx) > 200 ? 14 : 2.4) * k + 1, 1.6 * k + 0.6) }   // storm grains streak past
    if (p.kind === 'leaf') { ctx.fillStyle = `rgba(70, 110, 46, ${a})`; ctx.beginPath(); ctx.ellipse(p.x, p.y, 3.4 * k, 1.8 * k, p.x * 0.1, 0, TAU); ctx.fill() }
    if (p.kind === 'spark') { ctx.fillStyle = `rgba(250, 170, 60, ${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, 2.2 * k, 0, TAU); ctx.fill() }
    if (p.kind === 'dust') { ctx.fillStyle = `rgba(205, 185, 140, ${a * 0.6})`; ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(0.5, 3 * k + (0.7 - p.t) * 8), 0, TAU); ctx.fill() }
    if (p.kind === 'spark') { ctx.strokeStyle = `rgba(255, 230, 150, ${a})`; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 5; i++) { const an = i * TAU / 5; ctx.moveTo(p.x, p.y - 14 * k); ctx.lineTo(p.x + Math.cos(an) * 8 * k, p.y - 14 * k + Math.sin(an) * 8 * k) } ctx.stroke() }
    if (p.kind === 'shard') { ctx.fillStyle = `rgba(176, 138, 62, ${a})`; ctx.fillRect(p.x, p.y, 4 * k, 3 * k) }
    if (p.kind === 'lane') { ctx.fillStyle = `rgba(140, 185, 240, ${Math.min(1, p.t) * 0.28})`; ctx.fillRect(lx(p.lane) - cell / 2, ry(0), cell, ry(ROWS) - ry(0)) }
    if (p.kind === 'sidearrow') {   // an arrow flying sideways across the water: a shaft, a bronze head, feathers
      const q = 1 - p.t / 0.32, x = p.x1 + (p.x2 - p.x1) * q, y = p.y1 + (p.y2 - p.y1) * q - Math.sin(q * Math.PI) * cell * 0.12, a = Math.atan2(p.y2 - p.y1, p.x2 - p.x1)
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(k * 1.4, k * 1.4)
      line(ctx, -11, 0, 7, 0, '#4a3420', 1.8); ctx.fillStyle = '#9aa3aa'; ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(6, -2.6); ctx.lineTo(6, 2.6); ctx.fill()
      ctx.fillStyle = p.foe ? '#2f6f8a' : '#e9e1cf'; ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(-15, -3); ctx.lineTo(-8, 0); ctx.lineTo(-15, 3); ctx.fill(); ctx.restore()   // Antony's arrows have blue-green feathers
    }
    if (p.kind === 'ring') { ctx.strokeStyle = `rgba(251, 243, 228, ${a})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(p.x, p.y, (0.5 - p.t) * cell * 2, (0.5 - p.t) * cell, 0, 0, TAU); ctx.stroke() }
    if (p.kind === 'heal') { const y = p.y - (0.9 - p.t) * 30; ctx.fillStyle = `rgba(127, 176, 105, ${a})`; ctx.fillRect(p.x - 3, y - 11, 6, 22); ctx.fillRect(p.x - 11, y - 3, 22, 6) }
    if (p.kind === 'text') { ctx.fillStyle = p.col ? p.col : `rgba(251, 243, 228, ${a})`; ctx.strokeStyle = `rgba(27, 23, 21, ${a})`; ctx.lineWidth = 3; ctx.font = `900 ${Math.round(16 * k + 4)}px Nunito, system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.strokeText(p.text, p.x, p.y); ctx.fillText(p.text, p.x, p.y) }
  }
  ctx.restore()
}
// a house of Carthage: whitewashed walls and a flat roof; it burns when a torch-bearer stands on it
function drawHouse(h, T) {
  const ig = G.igniting?.find(g => g.house === h)
  if (ig) { ctx.save(); ctx.translate(Math.sin(T * 30) * 1.5, 0) }   // about to roll: it shakes
  drawHouseBody(h, T)
  if (ig) {
    const x = lx(h.lane), y = ry(h.row) + cell * 0.45, fire = Math.min(1, (G.t - ig.at) / 2)
    for (let i = 0; i < 4; i++) { const fx = x + (i - 1.5) * cell * 0.18, fh = cell * (0.25 + 0.3 * fire) * (0.8 + 0.3 * Math.sin(T * 11 + i * 2)); ctx.fillStyle = 'rgba(224, 100, 30, .9)'; ctx.beginPath(); ctx.moveTo(fx - cell * 0.07, y); ctx.quadraticCurveTo(fx, y - fh, fx + cell * 0.07, y); ctx.fill(); ctx.fillStyle = 'rgba(252, 210, 90, .95)'; ctx.beginPath(); ctx.moveTo(fx - cell * 0.035, y); ctx.quadraticCurveTo(fx, y - fh * 0.6, fx + cell * 0.035, y); ctx.fill() }
    ctx.restore()
  }
}
function drawHouseBody(h, T) {
  const x = h.lane * cell, y = ry(h.row), s = cell
  if (LEVEL.theme === 'adrianople') {   // a Gothic wagon of the laager
    ctx.fillStyle = 'rgba(25, 35, 10, .25)'; ctx.fillRect(x + s * 0.08, y + s * 0.8, s * 0.84, s * 0.1)
    ctx.fillStyle = '#8a6a3a'; ctx.fillRect(x + s * 0.1, y + s * 0.42, s * 0.8, s * 0.3)
    ctx.fillStyle = '#d9ccb0'; ctx.beginPath(); ctx.ellipse(x + s * 0.5, y + s * 0.44, s * 0.38, s * 0.26, 0, Math.PI, 0); ctx.fill()
    ctx.strokeStyle = '#3f2a16'; ctx.lineWidth = Math.max(1.5, s * 0.05); for (const dx of [0.25, 0.75]) { ctx.beginPath(); ctx.arc(x + s * dx, y + s * 0.74, s * 0.13, 0, TAU); ctx.stroke() }
    return
  }
  ctx.fillStyle = 'rgba(25, 35, 10, .25)'; ctx.fillRect(x + s * 0.1, y + s * 0.82, s * 0.86, s * 0.1)
  ctx.fillStyle = '#ede2c8'; ctx.fillRect(x + s * 0.08, y + s * 0.2, s * 0.84, s * 0.64)
  ctx.fillStyle = '#c9b48a'; ctx.fillRect(x + s * 0.05, y + s * 0.12, s * 0.9, s * 0.1)
  ctx.fillStyle = '#5a3a22'; ctx.fillRect(x + s * 0.42, y + s * 0.52, s * 0.16, s * 0.32)
  ctx.fillStyle = '#3f2a16'; ctx.fillRect(x + s * 0.18, y + s * 0.34, s * 0.12, s * 0.1); ctx.fillRect(x + s * 0.7, y + s * 0.34, s * 0.12, s * 0.1)
  const torch = G.units.find(u => u.type === 'torch' && u.lane === h.lane && u.row === h.row)
  if (torch) {
    const p = Math.min(1, (torch.burn ?? 0) / UNITS.torch.burn)
    for (let i = 0; i < 5; i++) { const fx = x + s * (0.2 + i * 0.15), fy = y + s * 0.18 - Math.abs(Math.sin(T * 9 + i)) * s * 0.2 * p; ctx.fillStyle = i % 2 ? '#e0a63a' : '#d4392d'; ctx.beginPath(); ctx.ellipse(fx, fy, s * 0.06, s * 0.14 * p + 2, 0, 0, TAU); ctx.fill() }
  }
}
// a soft round glow, painted once and then stamped wherever it's needed
const glows = {}
function glow(rgb) {
  if (!glows[rgb]) {
    const c = document.createElement('canvas'); c.width = c.height = 64
    const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32)
    g.addColorStop(0, `rgba(${rgb}, 1)`); g.addColorStop(1, `rgba(${rgb}, 0)`); x.fillStyle = g; x.fillRect(0, 0, 64, 64)
    glows[rgb] = c
  }
  return glows[rgb]
}
function hpBar(x, y, frac, color) {
  const w = 46 * k, h = Math.max(5, 7 * k)
  if (!color) color = frac > 0.6 ? '#7fb069' : frac > 0.3 ? '#e0a63a' : '#e2574c'   // your soldiers: green, then yellow, then red
  ctx.fillStyle = 'rgba(27, 23, 21, .85)'; ctx.beginPath(); ctx.roundRect(x - w / 2 - 2, y - 2, w + 4, h + 4, 4); ctx.fill()
  ctx.fillStyle = 'rgba(255, 255, 255, .15)'; ctx.fillRect(x - w / 2, y, w, h)
  ctx.fillStyle = color; ctx.fillRect(x - w / 2, y, w * Math.max(0, frac), h)
}
const ghostUnit = type => ({ type, hp: UNITS[type].hp, max: UNITS[type].hp, anim: 0, hurt: 0, armed: true, arm: 0, aiming: false })

// ---------- the card tray, controls and messages ----------
let tray
const twinOf = type => Object.values(FOES).find(f => f.twin === type)?.name
function renderTray() {
  tray.innerHTML = ''
  const nCards = Math.max(5, (G?.phase === 'deploy' ? Object.keys(G.vets) : LEVEL.units).length)
  tray.classList.toggle('hints', !!LEVEL.twinHints && !(G?.t >= LEVEL.twinHints)); tray.style.setProperty('--n', nCards); tray.classList.toggle('many', nCards > 7); tray.classList.toggle('named', !!LEVEL.units.some(t => UNITS[t].deity)); tray.classList.toggle('bg', LANG === 'bg')
  const deploying = G?.phase === 'deploy' || !!LEVEL.reinforce
  for (const type of G?.phase === 'deploy' && !LEVEL.reinforce ? Object.keys(G.vets) : LEVEL.units) {
    const U = UNITS[type], b = document.createElement('button')
    b.className = 'card'; b.dataset.type = type
    b.setAttribute('aria-label', `${U.name}, costs ${U.cost} rations`)
    b.innerHTML = deploying
      ? `<canvas width="92" height="92"></canvas><span class="name">${U.short}</span><span class="cost free" title="Free">×<span class="n">${G.vets[type] ?? 0}</span></span><span class="cool"></span>`
      : `<canvas width="92" height="92"></canvas><span class="name">${U.short}</span>${LEVEL.twinHints && twinOf(type) ? `<span class="twin">${twinOf(type)}</span>` : ''}${LEVEL.counters && !LEVEL.sea && (U.counters || U.arrowMul) ? `<span class="strong">${U.counters ? '×2 ' + U.counters.map(c => ({ horse: '🐎', foot: '🛡' })[c] ?? c).join('') + (U.spread ? ' ⇶' : '') : '🏹÷10'}</span>` : ''}<span class="cost"><svg class="wheat" viewBox="0 0 20 20" aria-hidden="true"><use href="#wheat"/></svg>${U.cost}</span><span class="cool"></span>`
    const ic = b.querySelector('canvas').getContext('2d')
    ic.setTransform(2, 0, 0, 2, 0, 0); const sc = { cart: 0.62, caltrops: 1.15, shed: 0.62, pigs: 1 }[type] ?? 0.52
    ic.translate(23, { cart: 38, caltrops: 30, shed: 40, pigs: 36 }[type] ?? 44); ic.scale(sc, sc)
    DRAW_UNIT[type](ic, { ...ghostUnit(type), icon: true }, 0)
    b.addEventListener('pointerdown', e => startDrag(e, type))
    b.addEventListener('contextmenu', e => e.preventDefault())
    b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(G.selected === type ? null : type) } })
    tray.append(b)
  }
  // the grain icon, defined once
  if (!$('wheat-def')) {
    const svg = sroot.querySelector('.rations svg').cloneNode(true)
    svg.id = 'wheat-def'; svg.style.display = 'none'
    const sym = document.createElementNS('http://www.w3.org/2000/svg', 'symbol'); sym.id = 'wheat'; sym.setAttribute('viewBox', '0 0 20 20')
    sym.append(...svg.childNodes); svg.innerHTML = ''; svg.append(sym); sroot.append(svg)
    sroot.querySelector('.rations svg').innerHTML = '<use href="#wheat"/>'
  }
}
// Runs every frame, so it touches the page only when something has actually changed (phones repaint slowly)
const setText = (el, t) => { t = String(t); if (el.textContent !== t) el.textContent = t }
function syncTray() {
  for (const b of tray.children) {
    const type = b.dataset.type, U = UNITS[type]
    const key = G.phase === 'deploy' || LEVEL.reinforce ? `d${G.vets[type]}${G.selected === type}` : `${G.rations < U.cost}${G.selected === type}${Math.ceil(G.cool[type] / (LEVEL.recharge?.[type] ?? LEVEL.rechargeAll ?? U.recharge * (LEVEL.rechargeMul ?? 1)) * 50)}`
    if (b._key === key) continue
    b._key = key
    if (G.phase === 'deploy' || LEVEL.reinforce) { b.querySelector('.n').textContent = G.vets[type] ?? 0; b.classList.toggle('poor', !G.vets[type]); b.classList.toggle('selected', G.selected === type); continue }
    b.classList.toggle('poor', G.rations < U.cost)
    b.classList.toggle('selected', G.selected === type)
    b.querySelector('.cool').style.height = (Math.ceil(G.cool[type] / (LEVEL.recharge?.[type] ?? LEVEL.rechargeAll ?? U.recharge * (LEVEL.rechargeMul ?? 1)) * 50) * 2) + '%'
  }
  const key = `${G.dismiss}${G.hasMedicus}${G.medicus}${Math.ceil(G.medicusWait)}${G.heal}${G.hasAugur}${G.augur}${Math.ceil(G.blessUntil - G.t)}`
  if (syncTray.key === key) return
  syncTray.key = key
  $('dismiss').classList.toggle('on', G.dismiss)
  const med = $('medicus'), aug = $('augur')
  med.hidden = !G.hasMedicus; aug.hidden = !G.hasAugur
  if (G.hasMedicus) { setText($('med-n'), !G.medicus ? '✓' : G.medicusWait > 0 ? `${Math.ceil(G.medicusWait)}s` : MEDICUS.heals > 1 ? G.medicus : ''); med.classList.toggle('on', G.heal); med.disabled = !G.medicus }
  if (G.hasAugur) { setText(aug, G.augur ? 'Augur' : G.t < G.blessUntil ? `Blessed ${Math.ceil(G.blessUntil - G.t)}s` : 'Augur ✓'); aug.disabled = !G.augur; aug.classList.toggle('on', G.t < G.blessUntil) }
}
let shownCount = -1
function updateCount(bump) {
  const el = $('count'); $('rations').hidden = !!LEVEL.reinforce
  if (shownCount !== G.rations) { el.textContent = G.rations; shownCount = G.rations }
  if (bump) { const r = $('rations'); r.classList.remove('bump'); void r.offsetWidth; r.classList.add('bump') }
}
function renderBar(reset) {
  const bar = $('bar')
  if (reset) bar.querySelectorAll('.flag').forEach(f => f.remove())
  if (!bar.querySelector('.flag')) {
    let i = 0
    const q = buildQueue()   // a flag where each big wave starts, counted in the real queue (extra troops included)
    q.forEach((e, n) => { if (e.wave.big && (n === 0 || q[n - 1].wave !== e.wave)) { const f = document.createElement('span'); f.className = 'flag'; f.style.left = (n / q.length * 100) + '%'; bar.append(f) } })
  }
  $('fill').style.width = (G.spawned / G.total * 100) + '%'
}
let bannerTimer = null
// the last defence of each lane, named for this battle
const lastStand = () => LEVEL.theme === 'gods'
  ? { charge: LANG === 'bg' ? 'Свещените гъски на Юнона го прогонват!' : 'Juno’s sacred geese drive the god back!', sound: () => sfx.honk() }
  : { charge: 'The equites charge!', sound: () => sfx.charge() }
function announce(text, big = false, ms = 2600) {
  const el = $('banner')
  el.textContent = text; el.className = 'msg' + (big ? ' big' : '')
  clearTimeout(bannerTimer); bannerTimer = setTimeout(() => { el.textContent = '' }, ms)   // the line keeps its height, so the field never jumps
}
// first-game hints, each shown once
// tips and enemy introductions are shown once ever on this device, not again in every battle
let SEEN; try { SEEN = new Set(JSON.parse(localStorage.getItem('htl-seen') || '[]')) } catch { SEEN = new Set() }
const firstTime = key => { if (SEEN.has(key)) return false; SEEN.add(key); try { localStorage.setItem('htl-seen', JSON.stringify([...SEEN])) } catch {} ; return true }
function tutorial(event, type) {
  const say = (key, text, ms = 4200) => { if (G.tips[key]) return; G.tips[key] = true; if (firstTime('tip:' + key)) announce(text, false, ms) }
  if (event === 'start') say('start', 'Drag a supply cart onto the field. Carts bring rations.')
  if (event === 'placed' && type === 'cart') say('cart', 'Tap the glowing grain to collect it. Then place slingers in front of your carts.')
  if (event === 'placed' && type === 'slinger') say('slinger', `Slingers shoot at anyone coming down their lane. Cover all ${['', '', '', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][COLS] ?? COLS} lanes!`)
  if (event === 'hurt' && levelIndex === 0) say('hurt', 'A soldier is hurt! Drag him to another square to pull him out of the fight.')
  if (event === 'equites') say('equites', LEVEL.theme === 'gods' ? 'Juno’s geese saved that lane, but only once.' : 'The equites saved that lane, but they only charge once.')
}
function select(type) { G.selected = type; G.dismiss = false; G.heal = false; G.moveSel = null; syncTray() }   // choosing a card puts down a soldier picked up by a tap

// ---------- input: drag a card onto a square, or tap a card then a square ----------
let drag = null, moveDrag = null, equesDrag = null
// The equites' charge cuts down everyone in its lane, except the heavy ones (the user, Nov 14): elephants, the great
// leaders and the big ships lose half their strength and are driven back half the field, once per
// charge, so the player has time to finish them off.
// (the armoured horsemen of Carrhae and Zenobia were on the list too, but they come in dozens: every one surviving a
// charge made those battles unwinnable even at 80%, so the charge still cuts them down)
const HEAVY = new Set(['elephant', 'charger', 'brennus', 'spartacus', 'arminius', 'attila', 'deceres', 'flagship', 'ironhorse'])
function shoveDir(lane) {   // toward the nearer water
  const W_ = LEVEL.closed ?? [], left = W_.filter(l => l < lane).length ? Math.max(...W_.filter(l => l < lane)) : -9, right = W_.filter(l => l > lane).length ? Math.min(...W_.filter(l => l > lane)) : 99
  return lane - left <= right - lane ? -1 : 1
}
function splash(lane, y) { for (let i = 0; i < 12; i++) G.fx.push({ kind: 'dust', x: lx(lane) + (Math.random() - 0.5) * cell * 0.5, y: ry(y), vx: (Math.random() - 0.5) * 70, vy: -30 - Math.random() * 50, t: 0.7 }); G.fx.push({ kind: 'ring', x: lx(lane), y: ry(y), t: 0.5 }); sfx.crack() }
function shoveFoe(f) {   // Constantine's horseman shoves an enemy one lane toward the Tiber; into the river, he drowns
  const to = f.lane + shoveDir(f.lane)
  if (LEVEL.closed?.includes(to) || to < 0 || to >= COLS) { splash(to, f.y); f.slide = { from: f.lane, t: 0 }; f.lane = Math.max(0, Math.min(COLS - 1, to)); f.hp = 0; G.killed++; if (!G.tips.drownFoe) { G.tips.drownFoe = true; announce('Shoved into the Tiber! The enemy drowns.') } return }
  if (G.foes.some(o => o !== f && o.hp > 0 && o.lane === to && Math.abs(o.y - f.y) < 0.7)) return
  f.slide = { from: f.lane, t: 0 }; f.lane = to; f.eating = null
}
function shoveUnit(u, by) {   // a Praetorian shoves your soldier one lane toward the Tiber; into the river, he is lost
  const to = u.lane + shoveDir(u.lane)
  if (LEVEL.closed?.includes(to) || to < 0 || to >= COLS) { splash(to, u.row + 0.5); removeUnit(u); if (!G.tips.drownUnit) { G.tips.drownUnit = true; announce('Your soldier is shoved into the Tiber! Keep your edges strong.', true, 3600) } return }
  if (unitAt(to, u.row) || u.band) {   // no room to the side: the marching legion drives him back a square instead
    if (!by || !FOES[by.type].shoveBack || u.band || u.row + 1 >= ROWS || unitAt(u.lane, u.row + 1)) return
    u.fromLane = u.lane; u.fromRow = u.row; u.row += 1; u.travel = 0.3; u.travelT = 0; for (const f of G.foes) if (f.eating === u) f.eating = null; return
  }
  u.fromLane = u.lane; u.fromRow = u.row; u.lane = to; u.travel = 0.3; u.travelT = 0
  for (const f of G.foes) if (f.eating === u) f.eating = null
}
function planReinforcements(score) {   // the harder the coming wave, the more men; archers first, then foot and horse, and Legions at the height of it
  const R = LEVEL.reinforce, byWave = new Map()
  for (const e of G.queue) { const F = FOES[e.type], w = byWave.get(e.wave) ?? { t: e.t, power: 0 }; w.t = Math.min(w.t, e.t); w.power += (F.hp ?? 0) + (F.shield ?? 0); byWave.set(e.wave, w) }
  const waves = [...byWave.values()].sort((a, b) => a.t - b.t), last = waves.at(-1)?.t || 1
  let mult = Math.max(0.8, Math.min(1.6, 1 + (score - 60) * 0.0175)) / pressureFor(score)   // a better test score brings more men (and the extra enemies a weak score adds bring none)
  G.reinfMult = mult
  return waves.map(w => { const stage = R.stages.findLastIndex(([at]) => w.t / last >= at); return { t: Math.max(1.5, w.t - R.lead), budget: w.power * R.share * mult * (R.taper?.[stage] ?? 1), stage } })   // (later deliveries can be a smaller share of a bigger wave)
}
function reinforce(r) {
  const mix = LEVEL.reinforce.stages[Math.max(0, r.stage)][1], got = {}
  let left = r.budget
  for (let tries = 0; tries < 40; tries++) {
    const can = Object.entries(mix).filter(([t]) => UNITS[t].cost <= left + 30)
    if (!can.length) break
    if (LEVEL.reinforce.cap && Object.values(G.vets).reduce((a, b) => a + b, 0) + Object.values(got).reduce((a, b) => a + b, 0) >= LEVEL.reinforce.cap) break   // the reserve holds only so many
    let pick = Math.random() * can.reduce((a, [, w]) => a + w, 0), type = can[0][0]
    for (const [t, w] of can) { if ((pick -= w) <= 0) { type = t; break } }
    got[type] = (got[type] ?? 0) + 1; left -= UNITS[type].cost
  }
  if (!Object.keys(got).length) { if (LEVEL.reinforce.cap && Object.values(G.vets).reduce((a, b) => a + b, 0) >= LEVEL.reinforce.cap) { announce('No reinforcements: your reserve is full. Use the men you have!', false, 2600); return } got[Object.keys(mix)[0]] = 1 }   // at least one man
  for (const [t, n] of Object.entries(got)) G.vets[t] = (G.vets[t] ?? 0) + n
  sfx.place(); announce('Reinforcements: ' + Object.entries(got).map(([t, n]) => `${UNITS[t].short} ×${n}`).join(', '), false, 3200)
}
function charged(f, e, back) {
  if (!HEAVY.has(f.type)) return hurtFoe(f, 9999)
  if (f.chargedBy === e) return
  f.chargedBy = e; f.eating = null
  f.hp = Math.ceil(f.hp / 2); f.flash = 0.25   // half its strength, whatever its armour or shield
  f.y = back < 0 ? Math.max(-0.6, f.y - ROWS / 2) : Math.min(ROWS + 0.6, f.y + ROWS / 2)   // half the field: time to finish him off
  G.shake = Math.max(G.shake, 5); sfx.crack()
  if (!G.tips.heavy) { G.tips.heavy = true; announce('Heavy enemies withstand the charge: they lose half their strength and are driven back.', true, 4200) }
}
// an eques rides along the camp to a lane that has none (before or during the battle)
const eqRow = top => top ? G.equitesTop : G.equites   // on two fronts the top row moves the same way
function moveEques(from, to, top = false) {
  const row = eqRow(top), y = top ? TOP_EQ : eqHome()
  const free = l => (row[l]?.state === 'none' || row[l]?.state === 'used') && !row[l].routed   // a lane with no eques, or whose eques has charged
  if (to == null || to === from || !free(to) || LEVEL.closed?.includes(to) || row[from]?.state !== 'ready') return false
  row[to] = { state: 'ready', y }; row[from] = { state: 'none', y }; sfx.place()
  return true
}
function cellAt(clientX, clientY) {
  const r = canvas.getBoundingClientRect()
  const x = clientX - r.left, y = clientY - r.top
  if (x < 0 || y < 0 || x > r.width || y > r.height) return null
  const lane = Math.floor(x / cell), row = Math.floor(y / cell - APPROACH)
  return { lane, row, x, y, inGrid: row >= 0 && row < ROWS && lane >= 0 && lane < COLS }
}
function startDrag(e, type) {
  if (G.phase !== 'play' && G.phase !== 'deploy') return
  e.preventDefault(); sfx.init()
  drag = { type, x0: e.clientX, y0: e.clientY, moved: false, wasSelected: G.selected === type }
  drag.hold = setTimeout(() => { if (drag && !drag.moved) { drag = null; select(null); showGuide(type) } }, 450)   // press and hold: the unit guide
  select(type)
}
document.addEventListener('pointermove', e => {
  if (!mounted || !G || panActive) return   // no battlefield on this screen (the gods' games, Divide the Land)
  const c = cellAt(e.clientX, e.clientY)
  if (moveDrag) { if (Math.hypot(e.clientX - moveDrag.x0, e.clientY - moveDrag.y0) > 8) moveDrag.moved = true; G.hover = c?.inGrid ? c : null; return }
  if (equesDrag) { if (Math.hypot(e.clientX - equesDrag.x0, e.clientY - equesDrag.y0) > 8) equesDrag.moved = true; equesDrag.to = c ? Math.max(0, Math.min(COLS - 1, c.lane)) : null; return }
  if (drag) { if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 8) { drag.moved = true; clearTimeout(drag.hold) } }
  if (drag || e.pointerType === 'mouse') G.hover = c?.inGrid ? c : null
})
document.addEventListener('pointerup', e => {
  if (!mounted) return
  if (equesDrag) {
    const d = equesDrag; equesDrag = null
    const dy = e.clientY - d.y0, dx = e.clientX - d.x0
    if (LEVEL.midGate != null && G.phase === 'play' && Math.abs(dy) > cell * 0.7 && Math.abs(dy) > Math.abs(dx) * 1.5) {   // flicked up or down: he charges that way now
      const q = G.equites[d.from]; if (q?.state === 'ready') { q.state = 'charge'; q.dir = dy < 0 ? -1 : 1; G.charges++; G.shake = Math.max(G.shake, 6); lastStand().sound(); announce(lastStand().charge) }
      return
    }
    if (d.moved && d.to !== d.from && !moveEques(d.from, d.to, d.top)) {
      sfx.deny()
      const row = eqRow(d.top)
      if (row[d.to]?.state === 'ready' || row[d.to]?.state === 'charge') announce('That lane already has an eques. Move him to a lane marked in red.')
      else if (row[d.to]?.routed) announce('The enemy’s cavalry holds that wing: no eques can ride there.')
    }
    return
  }
  if (moveDrag) {
    const c = cellAt(e.clientX, e.clientY), m = moveDrag
    moveDrag = null; G.hover = null
    if (m.moved && c?.inGrid && G.units.includes(m.u) && (G.phase === 'play' || G.phase === 'deploy')) moveBand(m.u, c.lane, c.row)
    else if (!m.moved && G.units.includes(m.u)) {   // a tap, not a drag: pick him up; the next tap on a free square moves him there
      G.moveSel = G.moveSel === m.u ? null : m.u
      if (G.moveSel && LEVEL.aim && (UNITS[G.moveSel.type].reload || UNITS[G.moveSel.type].side) && !G.tips.tapAim) { G.tips.tapAim = true; announce(LANG === 'bg' ? 'Докоснете вражески кораб в кръга, за да стреля по него, или свободно поле, за да го преместите.' : 'Tap an enemy ship inside the circle to make it the target, or a free square to move there.', true, 3600) }
      else if (G.moveSel && !G.tips.tapMove) { G.tips.tapMove = true; announce(LANG === 'bg' ? 'Докоснете свободно поле, за да го преместите там.' : 'Tap a free square to move him there.') }
    }
    return
  }
  if (!drag) return
  const c = cellAt(e.clientX, e.clientY), d = drag
  clearTimeout(d.hold); drag = null
  if (d.moved) {
    if (c?.inGrid) place(d.type, c.lane, c.row)
    select(null); G.hover = null
  } else if (d.wasSelected) select(null)     // tapping the selected card again puts it back
})

// ---------- campaign map, briefings, results ----------
let overlay
function showPanel(html, handlers) {
  overlay.innerHTML = `<div class="panel">${html}</div>`; overlay.hidden = false; overlay.scrollTop = 0
  for (const [id, fn] of Object.entries(handlers)) overlay.querySelector('#' + id)?.addEventListener('click', fn)
  paintIcons(overlay)
  overlay.querySelector('.primary, .road button:not([disabled])')?.focus({ preventScroll: true })
}
// small portraits of units and enemies inside panels
function paintIcons(root) {
  for (const cv of root.querySelectorAll('canvas.ic')) {
    const c = cv.getContext('2d'), unit = cv.dataset.unit, foe = cv.dataset.foe
    const k = cv.width / 44; c.setTransform(k, 0, 0, k, 0, 0)   // drawn on a 44-point square, sharp at any canvas size
    if (unit) { const sc = { cart: 0.6, caltrops: 1.1, shed: 0.6, pigs: 0.95 }[unit] ?? 0.5; c.translate(22, { cart: 36, caltrops: 28, shed: 38, pigs: 34 }[unit] ?? 41); c.scale(sc, sc); DRAW_UNIT[unit](c, ghostUnit(unit), 0) }
    if (foe) { const sc = { elephant: 0.29, cavalry: 0.42, phalangite: 0.38 }[foe] ?? 0.46; c.translate(22, 42); c.scale(sc, sc); drawFoe(c, { type: foe, phase: 0, eating: null, shield: FOES[foe].shield ?? 0, shieldMax: FOES[foe].shield ?? 0 }, 0) }
  }
}
const starText = n => '★'.repeat(n) + '☆'.repeat(3 - n)
function showMap() {
  if (G) G.phase = 'map'
  const stops = LEVELS.map((L, i) => {
    const s = progress.stars[i] ?? 0, open = unlocked(i)
    return `<li class="stop ${s ? 'done' : open ? 'open' : 'locked'}"><button id="lvl${i}" ${open ? '' : 'disabled'}>
      <span class="num">${i + 1}</span>
      <span class="what"><b>${L.name}</b><small>${open ? `${L.year} · ${L.enemy}` : `Locked: win ${LEVELS[i - 1].name.replace(/^The /, 'the ')} first`}</small></span>
      ${open ? `<span class="stars" aria-label="${s} of 3 stars">${starText(s)}</span>` : ''}</button></li>`
  }).join('')
  showPanel(`<span class="eyebrow">Campaign · the rise of Rome</span><h1>Hold the Line</h1>
    <p>${LEVELS.filter(x => !x.bonus).length} battles, from the Latin League to Attila, and a bonus contest of the gods. Each battle brings a new enemy and a new Roman unit.</p>
    <ol class="road">${stops}</ol>${opts.mode === 'chapter' ? '' : `<p><button class="tool" id="lang">${LANG === 'bg' ? 'English' : 'Български'}</button></p>`}`,
    { ...Object.fromEntries(LEVELS.map((L, i) => [`lvl${i}`, () => showBriefing(i)])), lang: () => { LANG = LANG === 'bg' ? 'en' : 'bg'; try { localStorage.setItem('ave-lang', LANG) } catch {} ; renderTray(); showMap(); trTree(sroot) } })
}
function showGuide(focus, onBack) {
  const wasPlaying = G?.phase === 'play'
  if (wasPlaying) G.phase = 'paused'
  const back = onBack ?? (() => { overlay.hidden = true; if (wasPlaying) { G.phase = 'play'; last = performance.now() } })
  const foes = foeTypes(LEVEL)
  showPanel(`<div class="panel-top"><span class="eyebrow">Unit guide · ${LEVEL.name}</span><button class="tool close" id="back-top" aria-label="Close the guide">${wasPlaying ? 'Back to battle' : 'Close'} ✕</button></div><h2>Your soldiers</h2>
    <ul class="guide">${LEVEL.units.map(t => `<li class="${t === focus ? 'focus' : ''}"><canvas class="ic" data-unit="${t}" width="88" height="88"></canvas>
      <div><b>${UNITS[t].name}</b><span class="price">${UNITS[t].cost} rations</span><p>${UNIT_GUIDE[t] ?? UNITS[t].about}</p></div></li>`).join('')}</ul>
    <h3>The enemy in this battle</h3>
    <ul class="guide">${foes.map(t => `<li><canvas class="ic" data-foe="${t}" width="88" height="88"></canvas><div><b>${FOES[t].name}</b><p>${FOE_GUIDE[t]}</p></div></li>`).join('')}</ul>
    <button class="primary" id="back">${wasPlaying ? 'Back to the battle' : 'Back'}</button>`, { back, 'back-top': back })
  overlay.querySelector('.focus')?.scrollIntoView({ block: 'center' })
  // tapping outside the guide, or Esc, closes it too
  closeGuide = back
  overlay.querySelector('.panel').classList.add('guide-panel')
}
let closeGuide = null
const guideOpen = () => mounted && !overlay.hidden && overlay.querySelector('.guide-panel')
document.addEventListener('pointerdown', e => { if (guideOpen() && !e.composedPath().some(n => n.classList?.contains('panel'))) { e.preventDefault(); closeGuide() } })
document.addEventListener('keydown', e => { if (e.key === 'Escape' && guideOpen()) closeGuide() })
const foeTypes = L => [...new Set(L.waves.flatMap(x => x.foes.flatMap(t => t.split('+')).map(t => BLOCKS[t]?.type ?? t)))]
function newFoesOf(i) {
  const seen = new Set(LEVELS.slice(0, i).flatMap(foeTypes))
  return foeTypes(LEVELS[i]).filter(t => !seen.has(t) && FOES[t].intro)
}
function showBriefing(i) {
  const L = LEVELS[i]
  if (L.pantheon) { levelIndex = i; LEVEL = L; return openPantheon() }
  if (L.land) { levelIndex = i; LEVEL = L; return openLand() }
  const news = [
    ...[L.newUnit ?? []].flat().map(t => `<li><canvas class="ic" data-unit="${t}" width="88" height="88"></canvas><span><b>New unit: ${UNITS[t].name}.</b> ${UNITS[t].about}</span></li>`),   // (a battle may bring two)
    ...(i > 0 ? newFoesOf(i).map(t => `<li><canvas class="ic" data-foe="${t}" width="88" height="88"></canvas><span><b>New enemy.</b> ${FOES[t].intro}</span></li>`) : []),
  ]
  const howto = i === 0 ? `<ul>
      <li><b>Drag</b> a unit onto a square, or tap it and then tap a square. <b>Press and hold</b> a unit to see what it does.</li>
      <li><b>Supply carts</b> bring rations. <b>Tap the grain</b> to collect it, and grain also falls from the sky.</li>
      <li><b>Slingers</b> shoot down their whole lane. <b>Triarii</b> kneel behind their shields and hold the line.</li>
      <li><b>Drag a soldier on the field</b> to move him to another empty square, to save him or to help another lane.</li>
      <li>If an enemy reaches the camp, the <b>equites</b> charge down that lane, but only once.</li>
    </ul>` : ''
  showPanel(`<span class="eyebrow">${L.bonus ? 'Bonus battle' : `Battle ${i + 1} of ${LEVELS.filter(x => !x.bonus).length}`} · ${L.year}</span><h2>${L.name}</h2><p>${L.blurb}</p>${howto}${L.twist ? `<p class="twist"><b>This battle:</b> ${L.twist}</p>` : ''}
    ${news.length ? `<ul class="news">${news.join('')}</ul>` : ''}
    ${opts.mode === 'chapter' ? `<p class="twist"><b>Your chapter test: ${quizScore}%.</b> ${armyLine(quizScore, L)}</p>` : `<div class="score-pick"><span class="label">Your quiz result (test switch)</span>
      <div class="chips">${[50, 60, 70, 80, 90, 100].map(v => `<button id="score${v}" aria-pressed="${v === quizScore}">${v}%</button>`).join('')}</div>
      <p class="army" id="army-line">${armyLine(quizScore, L)}</p></div>`}
    <div class="row"><button class="primary" id="go">To battle</button><button class="tool" id="guide-b">Unit guide</button><button class="tool" id="map">${opts.mode === 'chapter' ? 'Back to the chapter' : 'Map'}</button></div>`,
    { go: () => startLevel(i), map: opts.mode === 'chapter' ? () => exit({ left: true }) : showMap, 'guide-b': () => { newGame(i); showGuide(null, () => showBriefing(i)) },
      ...Object.fromEntries([50, 60, 70, 80, 90, 100].map(v => [`score${v}`, () => {
        quizScore = v
        overlay.querySelectorAll('.chips button').forEach(b => b.setAttribute('aria-pressed', b.id === `score${v}`))
        overlay.querySelector('#army-line').textContent = armyLine(v, L)
      }])) })
}
function armyLine(score, L) {
  if (L.reinforce) return LANG === 'bg' ? 'В тази битка няма жито: подкрепленията пристигат преди всяка вълна – повече, когато атаката е по-силна. Поставяте ги безплатно.' : 'No grain in this battle: reinforcements arrive before every wave, more when the attack is stronger. You place them for free.'
  if (LANG === 'bg') {   // in Bulgarian: "1 прашкар", "2 триарии"
    const a = armyFor(score, L), BGV = { slinger: ['прашкар', 'прашкари'], triarius: ['триарий', 'триарии'], hastatus: ['хастат', 'хастати'], ceres: ['Церера', 'Церери'] }
    const vets = Object.entries(a.vets).map(([t, n]) => `${n} ${(BGV[t] ?? [bgName(UNITS[t].name), bgName(UNITS[t].name)])[n === 1 ? 0 : 1]}`)
    return `Започвате с ${a.grain} жито, ${a.flagHits != null ? `флагман на Октавиан, който понася ${a.flagHits === 1 ? 'един удар' : a.flagHits + ' удара'}` : a.admiral != null ? `флагмана на Октавиан със сила ${a.admiral}` : a.lives != null ? (a.lives ? (a.lives === 1 ? 'един живот' : a.lives + ' живота') : 'без нито един живот') : a.equites ? (a.equites === 1 ? 'един еквит' : a.equites + ' еквити') : 'без еквити'}${vets.length ? ` и ветерани: ${vets.join(', ')}` : ' и без ветерани'}.${a.medicus ? ` С вас идва медик (военен лекар)${a.augur ? ' и авгур' : ''}.` : ''}`
  }
  const a = armyFor(score, L), vets = Object.entries(a.vets).map(([t, n]) => `${n} ${n === 1 ? UNITS[t].name.toLowerCase() : UNITS[t].name.toLowerCase() + (t === 'triarius' ? '' : 's')}`.replace('triarius', n === 1 ? 'triarius' : 'triarii').replace('hastatuss', 'hastati'))
  return `You start with ${a.grain} grain, ${a.flagHits != null ? `Octavian’s flagship, which can take ${a.flagHits === 1 ? 'one hit' : a.flagHits + ' hits'}` : a.admiral != null ? `Octavian’s flagship with ${a.admiral} strength` : a.lives != null ? (a.lives ? (a.lives === 1 ? 'one life' : a.lives + ' lives') : 'no lives') : a.equites ? (a.equites === 1 ? 'one eques' : a.equites + ' equites') : 'no equites'}${vets.length ? ` and veterans: ${vets.join(', ')}` : ' and no veterans'}.${a.medicus ? ` A medicus (army doctor) comes with you${a.augur ? ', and an augur' : ''}.` : ''}`
}
function startLevel(i, score = quizScore) {
  overlay.hidden = true
  newGame(i, score); sfx.init()
  if (Object.values(G.vets).some(n => n > 0) || LEVEL.backRiver || (!LEVEL.admiral && !LEVEL.flagHits && G.equites.some((e, l) => e.state === 'none' && !LEVEL.closed?.includes(l)))) { G.phase = 'deploy'; renderTray(); layout(); syncDeploy() }
  else beginBattle()
}
function syncDeploy() {
  const left = Object.values(G.vets).reduce((a, b) => a + b, 0), box = $('deploy'), had = Object.values(armyFor(G.score).vets).reduce((a, b) => a + b, 0)
  box.hidden = G.phase !== 'deploy'
  const bg = LANG === 'bg', eq = G.equites.filter(e => e.state === 'ready').length, open = G.equites.filter((e, l) => e.state === 'none' && !LEVEL.closed?.includes(l)).length
  $('deploy-text').textContent = (left
    ? (bg ? `Резултатът от теста ви донесе ветерани. Плъзнете ги на полето безплатно (остават ${left}). ` : `Your test score earned you veterans. Drag them onto the field for free (${left} still to place). `)
    : had ? (bg ? 'Ветераните ви са на място. Плъзнете, за да ги наместите. ' : 'Your veterans are in place. Drag to adjust them. ') : '')
    + (LEVEL.admiral ? (bg ? 'Флагманът на Октавиан влиза в средата на полето. Пазете го отвсякъде: отпред, от стрелите отгоре, от корабите, които минават до него, и от камъните на крепостите на брега.' : 'Octavian’s flagship sails into the middle of the field. Guard it on every side: from the front, from arrows from above, from ships passing beside it, and from the stones of the forts on the shore.')
      : LEVEL.backRiver
      ? (bg ? `Тибър е зад гърба ви. ${G.lives ? `Имате ${G.lives === 1 ? 'един живот' : G.lives + ' живота'}: гал, който стигне реката, помита линията си във водата и отнема живот.` : 'Нямате нито един живот: първият гал, който стигне реката, решава битката.'} Сложете втори войник точно зад всеки боец отпред.` : `The Tiber is at your back. ${G.lives ? `You have ${G.lives === 1 ? 'one life' : G.lives + ' lives'}: a Gaul who reaches the river sweeps his lane into the water and costs a life.` : 'You have no lives: the first Gaul to reach the river decides the battle.'} Put a second soldier right behind each fighter in front.`)
      : eq === 0
      ? (bg ? 'Нямате еквити: резултатът от теста е твърде нисък. Всеки враг, който пробие, печели битката.' : 'You have no equites: your test score was too low. Any enemy who breaks through wins the battle.')
      : open
        ? (bg ? `Имате ${eq === 1 ? 'един еквит' : eq + ' еквити'} за ${eq + open} линии. Те атакуват веднъж; линиите без еквит (отбелязани в червено) са незащитени. Плъзнете еквит по дъното, за да го преместите – и преди, и по време на битката.` : `You have ${eq === 1 ? 'one eques' : eq + ' equites'} for ${eq + open} lanes. Each charges once; the lanes without one (marked in red) are unguarded. Drag a horseman along the bottom to move him, before or during the battle.`)
        : (bg ? 'Всяка линия има еквит, който атакува веднъж.' : 'Every lane has an eques, who charges once.'))
  if (G.hasMedicus) $('deploy-text').textContent += bg ? ` Медикът ви може да излекува ${MEDICUS.heals === 1 ? 'един ранен войник, веднъж на битка' : `${MEDICUS.heals} ранени войници`}: натиснете ✚ Медик, после войника.` : ` Your medicus can heal ${MEDICUS.heals === 1 ? 'one wounded soldier, once per battle' : `${MEDICUS.heals} wounded soldiers`}: tap ✚ Medicus, then the soldier.`
  if (G.hasAugur) $('deploy-text').textContent += bg ? ' Веднъж на битка натиснете „Авгур“ за добри поличби: войниците ви се бият по-силно известно време.' : ' Once per battle, tap Augur for good omens: your soldiers fight harder for a while.'
}
function beginBattle() {
  if (G.phase !== 'deploy' && G.phase !== 'ready') return
  G.phase = 'play'; G.selected = null; last = performance.now()
  if (G.cw && !G.cw.engines) {   // the catapults and the garrison are in the city from the start
    G.cw.engines = true
    for (const [l, y] of LEVEL.cityWall.engines ?? []) { const f = spawn(LEVEL.cityWall.engineType ?? 'engine', l, y); f.dx = 0; f.cd = 6 + Math.random() * 6; G.total++ }
    for (const [type, l, y] of LEVEL.cityWall.garrison ?? []) { const f = spawn(type, l, y); f.dx = 0; f.guard = true; G.total++ }
    updateCount()
  }
  syncDeploy(); renderTray(); layout()
  sfx.horn()
  if (levelIndex === 0) tutorial('start'); else announce(`${LEVEL.name} · ${LEVEL.year}`, true)
}
function starsFor() { const used = G.charges, base = used === 0 ? 3 : used <= 2 ? 2 : 1; if (G.queenEscaped) return Math.max(1, base - 1); return LEVEL.admiral ? Math.max(1, base - Object.values(G.resolved ?? {}).filter(v => v === 'escaped').length) : base }   // Actium: a star less for each flagship that got away
function win() {
  if (G.phase !== 'play') return
  G.phase = 'won'; sfx.win()
  if (G.walls) { G.burn = 0; G.walls.stuck = []; G.shake = 8; sfx.crack(); announce('Akragas falls! The city burns.', true, 4000) }   // the walls come down and the city goes up in flames
  const stars = starsFor(), i = levelIndex, next = LEVELS[i + 1]
  if (opts.mode !== 'chapter') { progress.stars[i] = Math.max(progress.stars[i] ?? 0, stars); saveProgress() }
  setTimeout(() => showPanel(`<span class="eyebrow">Victory · ${LEVEL.year}</span><h2>You held the line at ${LEVEL.name.replace(/^The /, 'the ')}</h2>
    <p class="big-stars" aria-label="${stars} of 3 stars">${starText(stars)}</p>
    <p>${LANG === 'bg' ? `Паднаха ${G.killed} врагове, а вие загубихте ${G.lost === 1 ? 'един войник' : G.lost + ' войници'}. ${LEVEL.theme === 'gods' ? (stars === 3 ? 'Гъските на Юнона изобщо не се наложи да се намесят.' : 'Спечелете, без гъските на Юнона да се намесят, за три звезди.') : stars === 3 ? 'Еквитите изобщо не се наложи да атакуват.' : 'Спечелете, без еквитите да атакуват, за три звезди.'}` : `${G.killed} enemies fell and you lost ${G.lost === 1 ? 'one soldier' : G.lost + ' soldiers'}. ${LEVEL.theme === 'gods' ? (stars === 3 ? 'Juno’s geese never had to wake.' : 'Win without Juno’s geese for three stars.') : stars === 3 ? 'The equites never had to ride.' : 'Win without the equites charging for three stars.'}`}</p>
    ${LEVEL.admiral ? `<p>${['flagship', 'cleoflag'].map(t => `${FOES[t].target}’s flagship: <b>${G.resolved[t] === 'escaped' ? 'escaped' : 'sunk'}</b>`).join(' · ')}</p>` : ''}
    <p class="history">${LEVEL.after}</p>
    ${next || opts.mode === 'chapter' ? '' : '<p><b>You have won the whole campaign, from Romulus to Attila.</b></p>'}
    ${opts.mode === 'chapter' ? `<div class="row"><button class="primary" id="continue">Continue</button><button class="tool" id="again">Play again</button></div>`
      : `<div class="row">${next ? `<button class="primary" id="next">Next: ${next.name}</button>` : ''}<button class="tool" id="again">Play again</button><button class="tool" id="map">Map</button></div>`}`,
    { next: () => showBriefing(i + 1), again: () => startLevel(i), map: showMap, continue: () => exit({ won: true, stars }) }), G.walls ? 4500 : 1200)
}
function lose() {
  if (G.phase !== 'play') return
  G.phase = 'lost'; sfx.lose(); G.shake = 8
  const hint = { regillus: 'Build supply carts early, cover every lane, and keep triarii for the strongest attacks.',
    volsci: 'Raiders are fast: have a slinger in every lane before the bursts, and principes to cut down those who arrive.',
    veii: 'Archers stop out of reach and shoot your front soldier. Put siege sheds in front and slingers behind them.',
    allia: 'Put a second soldier right behind each front fighter: then the Gauls can’t knock him back. Keep the last row by the river for carts and slingers, and watch the hill on the right at the start.',
    aquilonia: 'The Linen Legion is hard to kill. Rorarii in the middle lanes hit three lanes at once.',
    beneventum: 'Keep war pigs ready in front of your line: an elephant they reach runs back and tramples its own army.',
    agrigentum: 'Balearic slingers stop out of reach: scorpions and slingers behind a sturdy front line deal with them.',
    cannae: 'Numidians ride round a blocker into the next lane, and late on the left wing collapses: keep the outer lanes strong.',
    zama: 'Trumpeters panic the elephants; an elephant down an empty lane runs off the field harmlessly.',
    pydna: 'The phalanx is shielded from the front: maniples and rorarii strike it from the side lanes.',
    carthage: 'Burn the houses near your lines with torch-bearers before the defenders burst out of them.',
    'aquae-sextiae': 'The Teutones are tough: hold them with triarii and break their shields with pila.',
    'colline-gate': 'The left wing breaks halfway: build up the left lanes before it does.',
    silarius: 'Keep shooters in every lane against the slaves, and save your strongest soldiers for Spartacus.',
    carrhae: 'Testudos shrug off the arrows; build supply carts, since no grain falls in the desert.',
    alesia: 'Enemies come from both sides: keep tough soldiers at the back as well as the front.',
    pharsalus: 'Pompey’s cavalry charges the left wing: fourth-line men there triple their damage against riders.',
    actium: 'Cover every lane before the waves arrive, and answer each enemy with its counter: archer ships for warships and fire ships, boarding ships for great ships and Antony’s flagship, tower ships for Cleopatra’s squadron.',
    teutoburg: 'Warriors burst out of the woods at the sides: keep shooters in the outer lanes too.',
    idistaviso: 'The Cherusci have big shields: pila break them. Save a cohort for Arminius.',
    boudica: 'Only the middle lanes are open: crowd them with shooters and throw a pilum volley at the biggest crowds.',
    jerusalem: 'The defenders come out of the two gates: build your strongest lines in those lanes.',
    dacia: 'The falx does double damage to ordinary soldiers: armoured legionaries hold it.',
    zenobia: 'Club-men beat the armoured horse; hold them long enough and the heat slows them down.',
    'milvian-bridge': 'Hold out until the bridge collapses: the labarum makes a whole lane fight harder.',
    adrianople: 'The cavalry comes from behind late in the battle: keep tough soldiers at the back.',
    catalaunian: 'The Huns shoot from a distance: testudos and allies in front, archers behind.',
    gods: 'Read the name tags: only Jupiter stops Zeus, only Minerva stops Athena, and so on.' }[LEVEL.id] ?? ''
  setTimeout(() => showPanel(`<span class="eyebrow">Defeat · ${LEVEL.year}</span><h2>${G.loseText ?? LEVEL.enemy[0].toUpperCase() + LEVEL.enemy.slice(1) + ' broke into the camp'}</h2>
    <p>${G.killed} enemies fell before the line broke. ${hint}</p>
    ${opts.mode === 'chapter' ? `<p>Go back to the chapter: re-read the sections you missed and retake the test for a stronger army. Or fight again with the same army.</p>
    <div class="row"><button class="primary" id="chapter">Back to the chapter</button><button class="tool" id="again">Fight again</button></div>`
      : `<div class="row"><button class="primary" id="again">Try again</button><button class="tool" id="map">Map</button></div>`}`,
    { again: () => startLevel(levelIndex), map: showMap, chapter: () => exit({ won: false }) }), 1400)
}

// ---------- the loop ----------
let last = performance.now()
function frame(now) {
  if (!mounted || panActive) return
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now   // the first frame can come in a hair before `last`
  if (G.phase === 'play') { for (let i = 0; i < G.speed; i++) update(dt) }
  else if (G.phase === 'won' || G.phase === 'lost') { for (const c of G.corpses) c.t = Math.min(c.t + dt, 1); G.shake = Math.max(0, G.shake - dt * 12); if (G.burn != null) G.burn += dt }
  draw(); syncTray()
  requestAnimationFrame(frame)
}

// ---------- Pantheon Siege: the contest of the gods (the Religion chapter) ----------
// The Greek gods walk down three lanes toward the gates of Rome, as marble statues with their names. Drop the matching
// Roman god on a lane to stop the one coming down it: the right twin turns the Greek god into the Roman one; a wrong
// one lets it walk on, rests that card for 5 seconds and flashes the right pair. Three levels bring the 15 pairs of the
// chapter's table in three groups, each ending with a boss who shows only its symbol and a clue.
const PAN_GODS = [
  { k: 'jupiter', tier: 1, en: ['Jupiter', 'Zeus', 'the sky and thunder'], bg: ['Юпитер', 'Зевс', 'небето и гръмотевиците'],
    clue: ['He hurls the thunderbolt and rules from Mount Olympus.', 'Той мята гръмотевици и царува от Олимп.'] },
  { k: 'juno', tier: 1, en: ['Juno', 'Hera', 'marriage and women'], bg: ['Юнона', 'Хера', 'брака и жените'],
    clue: ['Queen of the gods and guardian of marriage; the peacock is her bird.', 'Царица на боговете и закрилница на брака; паунът е нейната птица.'] },
  { k: 'neptune', tier: 1, en: ['Neptune', 'Poseidon', 'the sea'], bg: ['Нептун', 'Посейдон', 'морето'],
    clue: ['With his trident he shakes the earth and stirs up the sea.', 'С тризъбеца си разтърсва земята и вълнува морето.'] },
  { k: 'minerva', tier: 1, en: ['Minerva', 'Athena', 'wisdom and crafts'], bg: ['Минерва', 'Атина', 'мъдростта и занаятите'],
    clue: ['She sprang fully armed from her father’s head; the owl is her bird.', 'Родила се въоръжена от главата на баща си; совата е нейната птица.'] },
  { k: 'mars', tier: 1, en: ['Mars', 'Ares', 'war'], bg: ['Марс', 'Арес', 'войната'],
    clue: ['The god of war, and in Rome the father of Romulus and Remus.', 'Богът на войната, а в Рим – баща на Ромул и Рем.'] },
  { k: 'venus', tier: 1, en: ['Venus', 'Aphrodite', 'love and beauty'], bg: ['Венера', 'Афродита', 'любовта и красотата'],
    clue: ['The goddess of love, born from the foam of the sea.', 'Богинята на любовта, родена от морската пяна.'] },
  { k: 'diana', tier: 2, en: ['Diana', 'Artemis', 'hunting and the moon'], bg: ['Диана', 'Артемида', 'лова и луната'],
    clue: ['The huntress with the silver bow, twin sister of the god of light.', 'Ловджийката със сребърния лък, близначка на бога на светлината.'] },
  { k: 'vulcan', tier: 2, en: ['Vulcan', 'Hephaestus', 'fire and the forge'], bg: ['Вулкан', 'Хефест', 'огъня и ковачницата'],
    clue: ['The lame smith who forges the weapons of the gods under a volcano.', 'Куцият ковач, който кове оръжията на боговете под един вулкан.'] },
  { k: 'vesta', tier: 2, en: ['Vesta', 'Hestia', 'the hearth'], bg: ['Веста', 'Хестия', 'огнището'],
    clue: ['Her sacred fire burns in every home and must never go out.', 'Свещеният ѝ огън гори във всеки дом и никога не бива да угасне.'] },
  { k: 'mercury', tier: 2, en: ['Mercury', 'Hermes', 'messages, travellers and trade'], bg: ['Меркурий', 'Хермес', 'вестите, пътниците и търговията'],
    clue: ['The messenger of the gods, with winged sandals and a winged hat.', 'Вестителят на боговете, с крилати сандали и крилата шапка.'] },
  { k: 'ceres', tier: 2, en: ['Ceres', 'Demeter', 'grain and the harvest'], bg: ['Церера', 'Деметра', 'житото и реколтата'],
    clue: ['She makes the grain grow; while her daughter is in the underworld, it is winter.', 'Тя кара житото да расте; докато дъщеря ѝ е в подземното царство, е зима.'] },
  { k: 'apollo', tier: 3, en: ['Apollo', 'Apollo', 'light, music and prophecy'], bg: ['Аполон', 'Аполон', 'светлината, музиката и пророчествата'],
    clue: ['The god of the lyre, who speaks through the oracle at Delphi.', 'Богът с лирата, който говори чрез оракула в Делфи.'] },
  { k: 'bacchus', tier: 3, en: ['Bacchus', 'Dionysus', 'wine'], bg: ['Бакхус', 'Дионис', 'виното'],
    clue: ['The god of wine, followed by dancing maenads.', 'Богът на виното, следван от танцуващи менади.'] },
  { k: 'pluto', tier: 3, en: ['Pluto', 'Hades', 'the underworld'], bg: ['Плутон', 'Хадес', 'подземното царство'],
    clue: ['He rules the land of the dead, guarded by the three-headed dog Cerberus.', 'Той владее царството на мъртвите, пазено от триглавото куче Цербер.'] },
  { k: 'saturn', tier: 3, en: ['Saturn', 'Cronus', 'sowing and a lost golden age'], bg: ['Сатурн', 'Кронос', 'сеитбата и изгубения златен век'],
    clue: ['He swallowed his own children, until his youngest son overthrew him.', 'Той поглъщал децата си, докато най-малкият му син не го свалил.'] },
]
const PAN_LEVELS = [
  { tier: 1, en: 'The great Olympians', bg: 'Великите олимпийци', walk: 18, gap: 4.5 },
  { tier: 2, en: 'Gods of home and work', bg: 'Богове на дома и труда', walk: 16, gap: 4 },
  { tier: 3, en: 'The whole Pantheon', bg: 'Целият пантеон', walk: 15, gap: 3.6 },
]
// at most this many gods on the field in each wave (one at a time in the first), and never two within 2.5 s of each other
const PAN = { waves: 5, first: 4, hand: 5, rest: 5, slow: 5, cap: [1, 2, 2, 2, 3], apart: 2.5, cost: { slow: 3, reveal: 2, plus: 5 } }
const panGate = score => Math.max(1, Math.min(6, Math.floor(score / 10) - 4))   // the chapter test sets the gate: 1 at 50%, 2 at 60% … 6 at 100%
// ---------- The Land Commission: the Gracchi's land law (133 BC), the game of chapter 12 ----------
// Turn-based, eight seasons. Reclaim public land from rich families (the Senate's anger rises), pay to equip plots
// (fertile valley, hills, marshes that take a season to drain; the road costs extra), and settle the landless families
// who arrive each season, matching them to the land they need. The Senate answers each season: thin funds (Plutarch's
// nine obols a day), Octavius's veto, bribes. Once, the treasure King Attalus of Pergamum left to Rome can be claimed.
const LAND = {
  cols: 5, rows: 4, seasons: 8, allowance: 300, cool: 5, goal: [30, 40, 50],   // support for 1, 2, 3 stars
  types: { valley: { cost: 300, value: 3 }, hills: { cost: 150, value: 2 }, marsh: { cost: 100, value: 3 } }, road: 100,
  estates: { Cornelii: 25, Metelli: 20, Claudii: 15, Fabii: 12, Licinii: 8 },   // the anger it costs to reclaim each family's surplus
  map: [['valley', 'Cornelii'], ['valley', 'Cornelii'], ['valley', 'Cornelii'], ['hills', 'Fabii'], ['hills', 'Fabii'],
        ['valley', 'Cornelii'], ['valley', 'Cornelii'], ['marsh', null], ['hills', 'Fabii'], ['hills', null],
        ['marsh', 'Metelli'], ['marsh', 'Metelli'], ['valley', 'Claudii'], ['valley', 'Claudii'], ['hills', 'Licinii'],
        ['valley', 'Metelli'], ['valley', 'Metelli'], ['valley', 'Claudii'], ['hills', null], ['hills', 'Licinii']],
  roadCol: 2,   // the road runs down the middle column
  families: { farmer: { name: ['Farmer', 'Земеделец'], icon: '🌾' }, veteran: { name: ['Veteran', 'Ветеран'], icon: '⚔️', likes: 'road' },
              vintner: { name: ['Vine-grower', 'Лозар'], icon: '🍇', likes: 'hills' }, large: { name: ['Large family', 'Голямо семейство'], icon: '👪', likes: 'valley', dislikes: 'hills' } },
  pergamum: { money: 1500, anger: 25, from: 3 }, depose: 20, patience: 2,
}
const landMoney = score => 700 + Math.max(0, Math.floor(score / 10) - 5) * 100   // 700 denarii at 50%, 1,200 at 100%
const landStart = score => score >= 80 ? 0 : score >= 70 ? 10 : score >= 60 ? 20 : 30
let LD = null, landActive = false, lcv = null, lctx = null
const LAND_MARKUP = () => `<main class="game land">
  <div class="land-hud">
    <div class="land-stat"><span>${pt('Season', 'Сезон')}</span><b id="land-season"></b></div>
    <div class="land-stat"><span>${pt('Treasury', 'Хазна')}</span><b id="land-money"></b></div>
    <div class="land-stat anger"><span>${pt('Senate anger', 'Гневът на Сената')}</span><div class="land-bar"><i id="land-anger"></i></div></div>
    <div class="land-stat"><span>${pt('Support', 'Подкрепа')}</span><b id="land-support"></b></div>
  </div>
  <div class="field-wrap" id="wrap"><canvas id="land-field" aria-label="${pt('A map of public land: valleys, hills and marshes, much of it held by rich families.', 'Карта на обществената земя: долини, хълмове и блата, голяма част в ръцете на богати родове.')}"></canvas><div class="overlay" id="overlay" hidden></div></div>
  <div class="land-act" id="land-act"></div>
  <div class="land-fam" id="land-fam"></div>
  <div class="msg" id="banner" aria-live="polite"></div>
  <div class="controls"><button class="tool" id="land-pergamum">${pt('Pergamum’s treasure', 'Съкровището на Пергам')}</button><button class="tool" id="land-depose" hidden>${pt('Depose Octavius', 'Отстрани Октавий')}</button><span style="flex:1"></span><button class="primary small" id="land-next">${pt('End season', 'Край на сезона')} →</button></div>
</main>`
function openLand() {
  landActive = true; panActive = true; LD = null
  sroot.innerHTML = `<style>${HTL_CSS}</style>` + LAND_MARKUP()
  overlay = $('overlay'); lcv = $('land-field'); lctx = lcv.getContext('2d')
  lcv.addEventListener('pointerdown', landTap)
  $('land-next').addEventListener('click', landEndSeason)
  $('land-pergamum').addEventListener('click', landPergamum)
  $('land-depose').addEventListener('click', () => { if (LD?.event !== 'veto' || LD.deposed) return; LD.deposed = true; LD.event = null; landAnger(LAND.depose); sfx.crack()
    announce(pt('The assembly removes Octavius from office; no tribune had ever been deposed before. The veto is gone, and the Senate is furious.', 'Събранието отстранява Октавий от длъжност; никога досега трибун не е бил свалян. Ветото пада, а Сенатът е разгневен.'), true, 4200); landRender() })
  window.addEventListener('resize', landLayout)
  landLayout(); landBriefing()
  const tick = () => { if (!mounted || !landActive) return; if (LD?.pulse && LD.phase === 'play') landRender(); setTimeout(tick, 80) }   // keep the hinted squares pulsing
  tick()
}
function landNew() {
  const score = quizScore
  LD = { season: 1, money: landMoney(score), anger: landStart(score), peak: landStart(score), support: 0, gone: 0, phase: 'play',
    plots: LAND.map.map(([type, owner], k) => ({ type, owner, c: k % LAND.cols, r: Math.floor(k / LAND.cols), state: owner ? 'estate' : 'open', family: null })),
    families: [], selPlot: null, selFam: null, event: null, allowance: LAND.allowance, pergamum: false, deposed: false, fx: [] }
  landArrivals()
}
const isRoad = p => p.c === LAND.roadCol
const whoOf = t => ({ farmer: pt('a farmer’s family', 'семейство на земеделец'), veteran: pt('a veteran’s family', 'семейство на ветеран'), vintner: pt('a vine-grower’s family', 'семейство на лозар'), large: pt('a large family', 'голямо семейство') })[t]
const plotCost = p => LAND.types[p.type].cost + (isRoad(p) ? LAND.road : 0)
const matchOf = (f, p) => { const F = LAND.families[f.type]; return F.likes === p.type || (F.likes === 'road' && isRoad(p)) ? 2 : F.dislikes === p.type ? -1 : 0 }
function landArrivals() {   // two or three landless families reach Rome each season
  const kinds = ['farmer', 'veteran', 'vintner', 'large'], n = 2 + (LD.season % 2)
  for (let i = 0; i < n; i++) LD.families.push({ type: kinds[Math.floor(Math.random() * kinds.length)], age: 0, id: Math.random() })
}
function landAnger(n) {
  LD.anger = Math.max(0, LD.anger + n); LD.peak = Math.max(LD.peak, LD.anger)
  if (LD.anger >= 100) landEnd('anger')
}
function landBriefing() {
  landNew(); LD.phase = 'menu'
  showPanel(`<span class="eyebrow">${pt('133 BC · the land law of Tiberius Gracchus', '133 г. пр.н.е. · поземленият закон на Тиберий Гракх')}</span><h2>${pt('The Land Commission', 'Поземлената комисия')}</h2>
    <p>${pt('You run the commission that gives public land to landless Roman families. You have <b>8 seasons</b>.', 'Вие ръководите комисията, която дава обществена земя на безимотни римски семейства. Имате <b>8 сезона</b>.')}</p>
    <ul><li>${pt('<b>Reclaim</b> land from a rich family: free, but the Senate’s anger rises (more for powerful families).', '<b>Отнемете</b> земя от богат род: безплатно, но гневът на Сената расте (повече при могъщите родове).')}</li>
    <li>${pt('<b>Equip</b> a plot with tools, seed and oxen: valley 300 denarii, hills 150, marsh 100 (it takes a season to drain); by the road, 100 more.', '<b>Снабдете</b> парцел с инструменти, семе и волове: долина 300 денария, хълмове 150, блато 100 (пресушава се за един сезон); край пътя – още 100.')}</li>
    <li>${pt('<b>Settle</b> a waiting family on an equipped plot: choose the family, then the plot. Veterans like the road, vine-growers the hills, large families the valley. A good match brings more support.', '<b>Заселете</b> чакащо семейство на снабден парцел: изберете семейството, после парцела. Ветераните искат пътя, лозарите – хълмовете, големите семейства – долината. Добрият избор носи повече подкрепа.')}</li>
    <li>${pt('Families leave if they wait more than 2 seasons. Each season the Senate answers, and once you may claim the treasure King Attalus of Pergamum left to Rome.', 'Семействата си тръгват, ако чакат повече от 2 сезона. Всеки сезон Сенатът отговаря, а веднъж можете да поискате съкровището, което цар Атал от Пергам завещал на Рим.')}</li></ul>
    <p class="twist">${pt(`Win with ${LAND.goal[0]} support by the end of the 8th season. If the Senate’s anger reaches the top, the senators storm the Capitol. Your test score gives you ${LD.money} denarii and a Senate whose anger starts at ${LD.anger}.`, `Победа с ${LAND.goal[0]} подкрепа до края на 8-ия сезон. Ако гневът на Сената стигне върха, сенаторите нахлуват на Капитолия. Резултатът от теста ви дава ${LD.money} денария и Сенат, чийто гняв започва от ${LD.anger}.`)}</p>
    <div class="row"><button class="primary" id="begin-land">${pt('Begin', 'Начало')}</button><button class="tool" id="leave">${pt('Leave', 'Изход')}</button></div>`,
    { 'begin-land': () => { overlay.hidden = true; LD.phase = 'play'; sfx.horn(); landRender() }, leave: () => panLeave({ left: true }) })
  landRender()
}
function landLayout() {
  if (!landActive || !lcv) return
  const w = Math.min(Math.min(window.innerWidth, sroot.querySelector('.game').clientWidth) - 40, 520), h = Math.round(w * LAND.rows / LAND.cols)   // the screen's width, with room for the frame
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  lcv.style.width = w + 'px'; lcv.style.height = h + 'px'; lcv.width = Math.round(w * dpr); lcv.height = Math.round(h * dpr)
  landRender()
}
function landTap(e) {
  if (!LD || LD.phase !== 'play') return
  const r = lcv.getBoundingClientRect(), s = lcv.clientWidth / LAND.cols, c = Math.floor((e.clientX - r.left) / s), row = Math.floor((e.clientY - r.top) / s)
  const p = LD.plots.find(p => p.c === c && p.r === row); if (!p) return
  if (p.state === 'ready' && LD.selFam != null) return landSettle(p)
  LD.selPlot = p; landRender(); landCard(p)
}
function landCard(p) {   // what this square is, what you can do with it, and what it costs
  const type = { valley: pt('fertile valley', 'плодородна долина'), hills: pt('hills', 'хълмове'), marsh: pt('marsh', 'блато') }[p.type] + (isRoad(p) ? pt(', by the road', ', край пътя') : '')
  const close = () => { overlay.hidden = true; LD.selPlot = null; landRender() }
  if (p.state === 'estate') {
    const n = LD.plots.filter(q => q.owner === p.owner && q.state === 'estate').length, a = LAND.estates[p.owner]
    return showPanel(`<span class="eyebrow">${type}</span><h2>${pt(`Land of the ${p.owner}`, `Земята на рода ${p.owner}`)}</h2>
      <p>${pt(`A rich family, the ${p.owner}, holds ${n} square${n > 1 ? 's' : ''} of public land, more than the law allows. <b>Reclaim it</b> for the commission: it costs no money, but the Senate’s anger rises by <b>${a}</b>. Their squares become free land, ready to be equipped.`, `Богатият род ${p.owner} държи ${n} парцел${n > 1 ? 'а' : ''} обществена земя – повече, отколкото законът позволява. <b>Отнемете я</b> за комисията: не струва пари, но гневът на Сената расте с <b>${a}</b>. Парцелите им стават свободна земя, готова за снабдяване.`)}</p>
      ${LD.event === 'veto' ? `<p class="twist">${pt('Octavius has vetoed the law this season: you cannot reclaim until next season, unless you depose him (the button at the bottom).', 'Октавий е наложил вето на закона този сезон: не можете да отнемате до следващия сезон, освен ако не го отстраните (бутона отдолу).')}</p>` : ''}
      <div class="row">${LD.event === 'veto' ? '' : `<button class="primary" id="card-go">${pt(`Reclaim · anger +${a}`, `Отнеми · гняв +${a}`)}</button>`}<button class="tool" id="card-no">${pt('Not now', 'Не сега')}</button></div>`,
      { 'card-go': () => { overlay.hidden = true; landReclaim(p.owner) }, 'card-no': close })
  }
  if (p.state === 'open') {
    const cost = plotCost(p), poor = LD.money < cost
    return showPanel(`<span class="eyebrow">${type}</span><h2>${pt('Free public land', 'Свободна обществена земя')}</h2>
      <p>${p.type === 'marsh' ? pt(`Before a family can farm it, the marsh must be <b>drained and equipped</b>: <b>${cost} denarii</b>, and it is ready next season.`, `Преди семейство да го обработва, блатото трябва да се <b>пресуши и снабди</b>: <b>${cost} денария</b>, готово следващия сезон.`)
        : pt(`Before a family can farm it, it needs <b>tools, seed and oxen</b>: <b>${cost} denarii</b>${isRoad(p) ? ' (land by the road costs 100 more)' : ''}. Then it is ready at once.`, `Преди семейство да я обработва, тя има нужда от <b>инструменти, семе и волове</b>: <b>${cost} денария</b>${isRoad(p) ? ' (земята край пътя струва 100 повече)' : ''}. После е готова веднага.`)}
      ${pt(` Worth ${LAND.types[p.type].value} support once a family farms it.`, ` Носи ${LAND.types[p.type].value} подкрепа, щом семейство я обработва.`)}</p>
      ${poor ? `<p class="twist">${pt(`The treasury holds only ${LD.money} denarii.`, `В хазната има само ${LD.money} денария.`)}</p>` : ''}
      <div class="row">${poor ? '' : `<button class="primary" id="card-go">${pt(`Equip · ${cost} denarii`, `Снабди · ${cost} денария`)}</button>`}<button class="tool" id="card-no">${pt('Not now', 'Не сега')}</button></div>`,
      { 'card-go': () => { overlay.hidden = true; landEquip(p) }, 'card-no': close })
  }
  const say = (h, t) => showPanel(`<span class="eyebrow">${type}</span><h2>${h}</h2><p>${t}</p><div class="row"><button class="primary" id="card-no">OK</button></div>`, { 'card-no': close })
  if (p.state === 'draining') return say(pt('Being drained', 'Пресушава се'), pt('Workers are draining this marsh. It will be ready for a family next season.', 'Работници пресушават това блато. Ще е готово за семейство следващия сезон.'))
  if (p.state === 'ready') return say(pt('Ready for a family', 'Готов за семейство'), pt(`This square is equipped. <b>Tap a waiting family</b> at the bottom of the screen, then tap this square to settle them here. Worth ${LAND.types[p.type].value} support, +2 if it is the land the family likes.`, `Този парцел е снабден. <b>Докоснете чакащо семейство</b> в долната част на екрана, после докоснете парцела, за да го заселите тук. Носи ${LAND.types[p.type].value} подкрепа, +2 ако е земята, която семейството харесва.`))
  if (p.state === 'farm') return say(pt('A family’s farm', 'Ферма на семейство'), pt(`${whoOf(p.family)[0].toUpperCase() + whoOf(p.family).slice(1)} farms here now.`, `Тук вече живее ${whoOf(p.family)}.`))
}
function landReclaim(owner) {
  if (LD.event === 'veto') { sfx.deny(); return announce(pt('Octavius vetoes every reclaim this season. Wait for the next season, or depose him.', 'Октавий налага вето на всяко отнемане този сезон. Изчакайте следващия сезон или го отстранете.')) }
  for (const p of LD.plots) if (p.owner === owner && p.state === 'estate') p.state = 'open'
  sfx.crack(); announce(pt(`The ${owner} lose their surplus land. The Senate’s anger rises by ${LAND.estates[owner]}.`, `Родът ${owner} губи излишната си земя. Гневът на Сената расте с ${LAND.estates[owner]}.`))
  landAnger(LAND.estates[owner]); landRender()
}
function landEquip(p) {
  const cost = plotCost(p)
  if (LD.money < cost) { sfx.deny(); return announce(pt('Not enough money in the treasury.', 'Няма достатъчно пари в хазната.')) }
  LD.money -= cost; p.state = p.type === 'marsh' ? 'draining' : 'ready'; sfx.collect?.(); landRender()
}
function landSettle(p) {
  const i = LD.families.findIndex(f => f.id === LD.selFam); if (i < 0) return
  const f = LD.families[i], gain = LAND.types[p.type].value + matchOf(f, p)
  LD.families.splice(i, 1); LD.selFam = null; p.state = 'farm'; p.family = f.type; LD.support += gain; LD.selPlot = p
  sfx.place(); const who = whoOf(f.type), m = matchOf(f, p); announce(pt(`${who[0].toUpperCase() + who.slice(1)} settles: +${gain} support${m > 0 ? ' (a good match)' : m < 0 ? ' (a poor match)' : ''}.`, `${who[0].toUpperCase() + who.slice(1)} се заселва: +${gain} подкрепа${m > 0 ? ' (добър избор)' : m < 0 ? ' (лош избор)' : ''}.`))
  landRender()
}
function landPergamum() {
  if (!LD || LD.phase !== 'play' || LD.pergamum) return
  if (LD.season < LAND.pergamum.from) return announce(pt(`King Attalus’s will reaches Rome in season ${LAND.pergamum.from}.`, `Завещанието на цар Атал пристига в Рим през сезон ${LAND.pergamum.from}.`))
  LD.pergamum = true; LD.money += LAND.pergamum.money; sfx.collect?.()
  announce(pt(`Tiberius has the people vote Pergamum’s treasure to the settlers: +${LAND.pergamum.money} denarii. The Senate is outraged: +${LAND.pergamum.anger} anger.`, `Тиберий кара народа да гласува съкровището на Пергам за заселниците: +${LAND.pergamum.money} денария. Сенатът е възмутен: +${LAND.pergamum.anger} гняв.`), true, 4200)
  landAnger(LAND.pergamum.anger); landRender()
}
const LAND_EVENTS = {
  obols: { text: ['The Senate grants the commission only nine obols a day for its expenses, as Plutarch tells: this season’s allowance is just 100 denarii.', 'Сенатът отпуска на комисията само по девет обола на ден за разноските ѝ, както разказва Плутарх: тазсезонната издръжка е едва 100 денария.'], apply: () => { LD.allowance = 100 } },
  veto: { text: ['The tribune Octavius vetoes the law: no land can be reclaimed this season, unless the assembly deposes him.', 'Трибунът Октавий налага вето на закона: този сезон не може да се отнема земя, освен ако събранието не го отстрани.'] },
  bribe: { text: ['A rich family bribes a surveyor: one equipped plot goes back to its old owner.', 'Богат род подкупва землемер: един снабден парцел се връща на стария си собственик.'], apply: () => { const p = LD.plots.filter(p => p.state === 'ready' && p.owner)[0] ?? LD.plots.filter(p => p.state === 'open' && p.owner)[0]; if (p) p.state = 'estate' } },
  riot: { text: ['Agents of the rich stir up the city against the commission: the Senate’s anger rises by 8.', 'Хора на богатите настройват града срещу комисията: гневът на Сената расте с 8.'], apply: () => landAnger(8) },
  quiet: { text: ['The Senate grumbles, but does nothing this season.', 'Сенатът мърмори, но този сезон не прави нищо.'] },
}
function landEndSeason() {
  if (!LD || LD.phase !== 'play') return
  for (const f of LD.families) f.age++
  const left = LD.families.filter(f => f.age > LAND.patience)
  if (left.length) { LD.families = LD.families.filter(f => f.age <= LAND.patience); LD.gone += left.length; LD.support = Math.max(0, LD.support - 2 * left.length) }
  if (LD.season >= LAND.seasons) return landEnd('end')
  for (const p of LD.plots) if (p.state === 'draining') p.state = 'ready'
  LD.season++; LD.anger = Math.max(0, LD.anger - LAND.cool); LD.event = null
  LD.money += LD.allowance; LD.allowance = LAND.allowance
  landArrivals(); LD.selFam = null; LD.selPlot = null
  // the Senate answers: Octavius vetoes in season 3 (unless already deposed); otherwise a draw
  const key = LD.season === 3 && !LD.deposed ? 'veto' : ['obols', 'bribe', 'riot', 'quiet', 'obols', LD.deposed ? 'quiet' : 'veto'][Math.floor(Math.random() * 6)]
  LD.event = key; LAND_EVENTS[key].apply?.()
  if (LD.phase !== 'play') return
  LD.phase = 'event'
  showPanel(`<span class="eyebrow">${pt(`Season ${LD.season} of ${LAND.seasons}`, `Сезон ${LD.season} от ${LAND.seasons}`)}</span><h2>${pt('The Senate answers', 'Сенатът отговаря')}</h2><p>${pt(...LAND_EVENTS[key].text)}</p>
    ${left.length ? `<p>${pt(`${left.length} family${left.length > 1 ? ' families' : ''} gave up waiting and left Rome: −${2 * left.length} support.`, `${left.length} семейств${left.length > 1 ? 'а' : 'о'} се отказа${left.length > 1 ? 'ха' : ''} да чака${left.length > 1 ? 'т' : ''} и напусна${left.length > 1 ? 'ха' : ''} Рим: −${2 * left.length} подкрепа.`)}</p>` : ''}
    <p>${pt(`New families have arrived. The treasury holds ${LD.money} denarii.`, `Пристигнаха нови семейства. В хазната има ${LD.money} денария.`)}</p>
    <div class="row"><button class="primary" id="go-on">${pt('Continue', 'Продължи')}</button></div>`, { 'go-on': () => { overlay.hidden = true; LD.phase = 'play'; landRender() } })
  landRender()
}
function landEnd(why) {
  if (!LD || (LD.phase !== 'play' && LD.phase !== 'event')) return
  const won = why === 'end' && LD.support >= LAND.goal[0], stars = won ? LAND.goal.filter(g => LD.support >= g).length : 0
  LD.phase = won ? 'won' : 'lost'; won ? sfx.win() : sfx.lose?.()
  const body = won
    ? pt(`<p>${LD.support} support from ${LD.plots.filter(p => p.state === 'farm').length} settled families; the Senate’s anger peaked at ${Math.round(LD.peak)}.</p><p class="history">Tiberius’s commission went on to give land to tens of thousands of settlers; its boundary stones are still found across southern Italy. But the senators never forgave him: in 133 BC a mob led by his own cousin beat him to death on the Capitol.</p>`,
         `<p>${LD.support} подкрепа от ${LD.plots.filter(p => p.state === 'farm').length} заселени семейства; гневът на Сената стигна най-много ${Math.round(LD.peak)}.</p><p class="history">Комисията на Тиберий раздала земя на десетки хиляди заселници; граничните ѝ камъни още се намират из Южна Италия. Но сенаторите никога не му простили: през 133 г. пр.н.е. тълпа, водена от собствения му братовчед, го пребила до смърт на Капитолия.</p>`)
    : why === 'anger'
      ? pt('<p>The Senate’s anger boils over. As in 133 BC, senators and their followers storm the Capitol with clubs and broken benches, and the reform dies with its tribune.</p><p>Reclaim the land you can afford to equip, not all of it at once; Pergamum’s treasure and deposing Octavius both cost a lot of anger.</p>', '<p>Гневът на Сената прелива. Както през 133 г. пр.н.е., сенатори и привържениците им нахлуват на Капитолия с тояги и строшени пейки, а реформата загива заедно с трибуна си.</p><p>Отнемайте земята, която можете да снабдите, не цялата наведнъж; съкровището на Пергам и отстраняването на Октавий струват много гняв.</p>')
      : pt(`<p>Eight seasons are over with ${LD.support} support; you needed ${LAND.goal[0]}.</p><p>Settle families before they give up, match them to the land they like, and use the cheap hills and marshes when money is short.</p>`, `<p>Осемте сезона свършиха с ${LD.support} подкрепа; трябваха ${LAND.goal[0]}.</p><p>Заселвайте семействата, преди да се откажат, давайте им земята, която харесват, и ползвайте евтините хълмове и блата, когато парите не стигат.</p>`)
  setTimeout(() => showPanel(`<span class="eyebrow">${won ? pt('Victory', 'Победа') : pt('Defeat', 'Поражение')} · 133 ${pt('BC', 'пр.н.е.')}</span><h2>${won ? pt('The land is divided', 'Земята е разделена') : why === 'anger' ? pt('Murder on the Capitol', 'Убийство на Капитолия') : pt('Not enough support', 'Недостатъчна подкрепа')}</h2>
    ${won ? `<p class="big-stars" aria-label="${stars} of 3 stars">${'★'.repeat(stars) + '☆'.repeat(3 - stars)}</p>` : ''}${body}
    <div class="row">${opts.mode === 'chapter' ? `<button class="primary" id="continue">${pt('Continue', 'Продължи')}</button>` : ''}<button class="tool" id="again">${pt('Play again', 'Играй отново')}</button></div>`,
    { continue: () => exit({ won, stars, killed: LD.plots.filter(p => p.state === 'farm').length, lost: LD.gone, secs: 0 }), again: () => landBriefing() }), 600)
  landRender()
}
const ESTATE_COLORS = { Cornelii: 'rgba(160, 50, 40, .55)', Metelli: 'rgba(110, 60, 140, .5)', Claudii: 'rgba(40, 80, 150, .5)', Fabii: 'rgba(170, 110, 30, .55)', Licinii: 'rgba(30, 110, 100, .5)' }
function landRender() {
  if (!LD || !lctx) return
  const c = lctx, dpr = lcv.width / lcv.clientWidth, s = lcv.clientWidth / LAND.cols
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = '#c9b98a'; c.fillRect(0, 0, lcv.clientWidth, lcv.clientHeight)
  for (const p of LD.plots) {   // the land itself: valley, hills or marsh
    const x = p.c * s, y = p.r * s
    if (p.type === 'valley') { c.fillStyle = '#8fae58'; c.fillRect(x, y, s, s); c.strokeStyle = 'rgba(255, 255, 255, .2)'; c.lineWidth = 1; for (let k = 1; k < 5; k++) { c.beginPath(); c.moveTo(x + 4, y + s * k / 5); c.lineTo(x + s - 4, y + s * k / 5); c.stroke() } }
    if (p.type === 'hills') { c.fillStyle = '#b59a5e'; c.fillRect(x, y, s, s); c.fillStyle = '#a3884e'; for (const [hx, hy, hr] of [[0.3, 0.75, 0.32], [0.72, 0.8, 0.28], [0.55, 0.55, 0.22]]) { c.beginPath(); c.arc(x + s * hx, y + s * hy, s * hr, Math.PI, 0); c.fill() } }
    if (p.type === 'marsh') { c.fillStyle = '#6f9a8a'; c.fillRect(x, y, s, s); c.strokeStyle = '#4e7a5a'; c.lineWidth = 2; for (const rx of [0.25, 0.45, 0.7]) { c.beginPath(); c.moveTo(x + s * rx, y + s * 0.85); c.lineTo(x + s * rx + 3, y + s * 0.55); c.stroke() } c.strokeStyle = 'rgba(220, 240, 250, .5)'; c.beginPath(); c.moveTo(x + s * 0.15, y + s * 0.35); c.quadraticCurveTo(x + s * 0.3, y + s * 0.3, x + s * 0.45, y + s * 0.35); c.stroke() }
  }

  for (const p of LD.plots) {
    const x = p.c * s, y = p.r * s
    c.font = `800 ${Math.round(s * 0.13 + 4)}px Nunito, system-ui, sans-serif`; c.textAlign = 'center'
    if (p.state === 'estate') { c.fillStyle = ESTATE_COLORS[p.owner]; c.fillRect(x + 1, y + 1, s - 2, s - 2); c.fillStyle = '#fbf3e4'; c.fillText(p.owner, x + s / 2, y + s * 0.22) }
    if (p.state === 'open') { c.strokeStyle = '#fbf3e4'; c.lineWidth = 2; c.setLineDash([5, 4]); c.strokeRect(x + 4, y + 4, s - 8, s - 8); c.setLineDash([]); c.fillStyle = '#1b1715'; c.fillText(`${plotCost(p)} d`, x + s / 2, y + s * 0.22) }
    if (p.state === 'draining') { c.fillStyle = 'rgba(70, 120, 170, .55)'; c.fillRect(x + 1, y + 1, s - 2, s - 2); c.fillStyle = '#fbf3e4'; c.fillText(pt('draining', 'пресушава се'), x + s / 2, y + s * 0.55) }
    if (p.state === 'ready') { c.fillStyle = 'rgba(251, 243, 228, .35)'; c.fillRect(x + 1, y + 1, s - 2, s - 2); c.font = `${Math.round(s * 0.36)}px system-ui`; c.fillText('⚒️', x + s / 2, y + s * 0.66) }
    if (p.state === 'farm') { c.fillStyle = '#efe4cc'; c.fillRect(x + s * 0.3, y + s * 0.45, s * 0.4, s * 0.3); c.fillStyle = '#9a5a32'; c.beginPath(); c.moveTo(x + s * 0.24, y + s * 0.47); c.lineTo(x + s * 0.5, y + s * 0.24); c.lineTo(x + s * 0.76, y + s * 0.47); c.fill(); c.font = `${Math.round(s * 0.22)}px system-ui`; c.fillText(LAND.families[p.family].icon, x + s * 0.78, y + s * 0.3) }
    if (isRoad(p)) { const t = pt('road', 'път'); c.font = `800 ${Math.round(s * 0.12 + 3)}px Nunito, system-ui, sans-serif`; const tw = c.measureText(t).width + 8; c.fillStyle = 'rgba(120, 90, 50, .9)'; rr(c, x + s - tw - 3, y + s - 15, tw, 12, 4); c.fill(); c.fillStyle = '#fbf3e4'; c.textAlign = 'center'; c.fillText(t, x + s - tw / 2 - 3, y + s - 6) }   // a road sign on squares by the road
    c.strokeStyle = 'rgba(27, 23, 21, .35)'; c.lineWidth = 1; c.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1)
    if (LD.selPlot === p) { c.strokeStyle = '#e0a63a'; c.lineWidth = 4; c.strokeRect(x + 2, y + 2, s - 4, s - 4) }
    if (LD.pulse === p.state && (p.state !== 'open' || LD.money >= plotCost(p))) { c.strokeStyle = `rgba(240, 194, 74, ${0.5 + 0.45 * Math.sin(performance.now() / 160)})`; c.lineWidth = 4; c.strokeRect(x + 3, y + 3, s - 6, s - 6) }   // the squares the next step means
    if (p.state === 'ready' && LD.selFam != null) { const f = LD.families.find(f => f.id === LD.selFam), m = f ? matchOf(f, p) : 0; c.strokeStyle = m > 0 ? '#7fb069' : m < 0 ? '#d4392d' : '#fbf3e4'; c.lineWidth = 3; c.strokeRect(x + 5, y + 5, s - 10, s - 10) }
  }
  // the HUD
  $('land-season').textContent = `${Math.min(LD.season, LAND.seasons)} / ${LAND.seasons}`
  $('land-money').textContent = LD.money
  $('land-support').textContent = `${LD.support} / ${LAND.goal[0]}`
  const bar = $('land-anger'); bar.style.width = Math.min(100, LD.anger) + '%'; bar.style.background = LD.anger > 75 ? '#d4392d' : LD.anger > 50 ? '#e0a63a' : '#7fb069'
  $('land-pergamum').disabled = LD.pergamum; $('land-pergamum').textContent = LD.pergamum ? pt('Pergamum’s treasure: spent', 'Съкровището на Пергам: похарчено') : pt('Pergamum’s treasure', 'Съкровището на Пергам')
  $('land-depose').hidden = !(LD.event === 'veto' && !LD.deposed && LD.phase === 'play')
  // the next step, always in view; the squares it means pulse
  const has = st => LD.plots.some(q => q.state === st), step = LD.phase !== 'play' ? null
    : LD.selFam != null ? (has('ready') ? 3.5 : 2)
    : has('ready') && LD.families.length ? 3 : has('open') && LD.money >= 100 ? 2 : has('estate') && LD.event !== 'veto' ? 1 : 4
  LD.pulse = step === 1 ? 'estate' : step === 2 ? 'open' : step === 3.5 ? 'ready' : null
  $('land-act').innerHTML = step == null ? '' : `<b>${{ 1: pt('Step 1', 'Стъпка 1'), 2: pt('Step 2', 'Стъпка 2'), 3: pt('Step 3', 'Стъпка 3'), 3.5: pt('Step 3', 'Стъпка 3'), 4: '✓' }[step]}</b> ${{
    1: pt('Tap a rich family’s coloured land and reclaim it for the commission.', 'Докоснете цветната земя на богат род и я отнемете за комисията.'),
    2: pt('Tap a free square (dashed outline) and equip it with tools, seed and oxen.', 'Докоснете свободен парцел (с пунктир) и го снабдете с инструменти, семе и волове.'),
    3: pt('Tap a waiting family below, then a ⚒ square to settle them there.', 'Докоснете чакащо семейство отдолу, после парцел с ⚒, за да го заселите там.'),
    3.5: pt('Now tap a ⚒ square: green outline = land this family likes.', 'Сега докоснете парцел с ⚒: зелена рамка = земя, която семейството харесва.'),
    4: pt('Nothing more you can do now: end the season.', 'Засега нямате друг ход: завършете сезона.') }[step]}`
  // the families waiting for land
  const fam = $('land-fam')
  fam.innerHTML = `<span class="land-hint">${LD.families.length ? pt('Waiting for land:', 'Чакат земя:') : pt('No family is waiting. New families arrive at the start of each season: get land ready now, then end the season.', 'Никое семейство не чака. Нови семейства пристигат в началото на всеки сезон: подгответе земя сега, после завършете сезона.')}</span>` + LD.families.map(f => { const F = LAND.families[f.type], likes = F.likes ? pt(` · likes ${{ road: 'the road', hills: 'hills', valley: 'valley' }[F.likes]}`, ` · иска ${{ road: 'път', hills: 'хълмове', valley: 'долина' }[F.likes]}`) : ''
    return `<button class="land-card${LD.selFam === f.id ? ' on' : ''}" data-id="${f.id}"><span class="ic">${F.icon}</span><b>${pt(...F.name)}</b><small>${likes}</small><i>${'●'.repeat(LAND.patience + 1 - f.age)}${'○'.repeat(f.age)}</i></button>` }).join('')
  fam.querySelectorAll('.land-card').forEach(b => b.addEventListener('click', () => { LD.selFam = LD.selFam === +b.dataset.id ? null : +b.dataset.id; landRender() }))
}

const PAN_KEY = 'ave-pantheon'
let panSave = { open: 1, stars: [], best: [], fall: { open: 1, stars: [], best: [] } }
try { panSave = { ...panSave, ...JSON.parse(localStorage.getItem(PAN_KEY) || '{}') }; panSave.fall ??= { open: 1, stars: [], best: [] } } catch {}
// the two games of the gods' chapter: the Pantheon Siege ('siege') and the Falling Gods ('fall'), each with its own levels won
let panGame = 'fall'
try { panGame = localStorage.getItem('ave-pantheon-game') === 'siege' ? 'siege' : 'fall' } catch {}
const slotOf = game => game === 'fall' ? panSave.fall : panSave
const titleOf = game => game === 'fall' ? pt('The Falling Gods', 'Падащите богове') : pt('Pantheon Siege', 'Обсадата на Пантеона')
const startGame = (game, li) => game === 'fall' ? fallStart(li) : panStart(li)
const panStore = () => { try { localStorage.setItem(PAN_KEY, JSON.stringify(panSave)) } catch {} }
const pt = (en, bg) => LANG === 'bg' ? bg : en
const panGod = k => PAN_GODS.find(g => g.k === k)
const rName = k => panGod(k)[LANG === 'bg' ? 'bg' : 'en'][0], gName = k => panGod(k)[LANG === 'bg' ? 'bg' : 'en'][1], godOf = k => panGod(k)[LANG === 'bg' ? 'bg' : 'en'][2]
let P = null, panActive = false, panCanvas = null, pctx = null, panLast = 0, panDrag = null, flashTimer = null
const PAN_MARKUP = () => `<main class="game pan">
  <div class="pan-hud">
    <div class="pan-gate" id="pan-gate" aria-live="polite"></div>
    <div class="pan-score"><b id="pan-score">0</b><span id="pan-combo"></span></div>
    <div class="pan-wave" id="pan-wave"></div>
  </div>
  <div class="field-wrap pan-wrap" id="wrap">
    <canvas id="pan-field" aria-label="${pt('Three lanes down to the gates of Rome. The Greek gods walk down from Olympus at the top.', 'Три линии към портите на Рим. Гръцките богове слизат от Олимп горе.')}"></canvas>
    <div class="pan-flash" id="pan-flash" hidden></div>
    <div class="overlay" id="overlay" hidden></div>
  </div>
  <div class="pan-hand" id="pan-hand" hidden aria-label="${pt('Your Roman gods. Drag one onto a lane, or tap it and then tap a lane.', 'Вашите римски богове. Плъзнете един върху линия или го натиснете, а после натиснете линия.')}"></div>
  <div class="pan-steer" id="pan-steer" hidden>
    <button class="tool" id="fall-left" aria-label="${pt('Left', 'Наляво')}">◀</button><button class="tool" id="fall-drop">▼ ${pt('Drop', 'Пусни')}</button><button class="tool" id="fall-right" aria-label="${pt('Right', 'Надясно')}">▶</button>
  </div>
  <div class="msg" id="banner" aria-live="polite"></div>
  <div class="pan-tools" id="pan-tools" hidden>
    <span class="pan-favor" id="pan-favor"></span>
    <button class="tool" id="pan-slow"></button><button class="tool" id="pan-reveal"></button><button class="tool" id="pan-plus"></button>
    <button class="tool" id="pan-pause">${pt('Pause', 'Пауза')}</button>
  </div>
</main>`

function openPantheon() {
  panActive = true; P = null
  sroot.innerHTML = `<style>${HTL_CSS}</style>` + PAN_MARKUP()
  overlay = $('overlay'); panCanvas = $('pan-field'); pctx = panCanvas.getContext('2d')
  panCanvas.addEventListener('pointerdown', e => P?.mode === 'fall' ? fallPointerDown(e) : panTapField(e))
  panCanvas.addEventListener('pointerup', fallPointerUp)
  $('fall-left').addEventListener('click', () => fallMove(-1)); $('fall-right').addEventListener('click', () => fallMove(1)); $('fall-drop').addEventListener('click', fallDrop)
  $('pan-slow').addEventListener('click', () => { if (!P || P.phase !== 'play' || P.favor < PAN.cost.slow) return; P.arm = P.arm === 'slow' ? null : 'slow'; if (P.arm) announce(pt('Tap a lane to slow the god on it.', 'Натиснете линия, за да забавите бога по нея.')); panHud() })
  $('pan-reveal').addEventListener('click', panReveal)
  $('pan-plus').addEventListener('click', () => { if (!P || P.phase !== 'play' || P.favor < PAN.cost.plus || P.gate >= P.gateMax + 2) return; P.favor -= PAN.cost.plus; P.gate++; sfx.collect(); announce(pt('The gate of Rome is stronger.', 'Портата на Рим е по-здрава.')); panHud() })
  $('pan-pause').addEventListener('click', panPause)
  window.addEventListener('resize', panLayout)
  panLayout(); panBriefing()
  panLast = performance.now(); requestAnimationFrame(panFrame)
}
function panLeave(result) {
  if (opts.mode === 'chapter') return exit(result)
  mount(host, { ...opts })   // the standalone page: back to the campaign map
}
function panBriefing() {
  if (P) P.phase = 'menu'
  const sv = slotOf(panGame)
  const open = i => i < sv.open || (typeof window.__aveOpenAll === 'function' && window.__aveOpenAll())
  const nextLevel = Math.max(0, PAN_LEVELS.findIndex((L, i) => open(i) && !sv.stars[i]))   // the first open level not yet won, else the first
  const stops = PAN_LEVELS.map((L, i) => {
    const st = sv.stars[i] ?? 0, ok = open(i)
    const gods = PAN_GODS.filter(g => g.tier === L.tier).map(g => rName(g.k)).join(', '), FL = FALL_LEVELS[i]
    const name = panGame === 'fall' ? pt(FL.en, FL.bg) : pt(L.en, L.bg)
    const what = panGame === 'fall' ? pt(['All fifteen pairs, falling gently', 'All fifteen pairs, falling faster', 'All fifteen pairs, falling fastest'][i], ['Всичките петнадесет двойки, падат спокойно', 'Всичките петнадесет двойки, падат по-бързо', 'Всичките петнадесет двойки, падат най-бързо'][i]) : (i ? pt('New: ', 'Нови: ') : '') + gods
    return `<li class="stop ${st ? 'done' : ok ? 'open' : 'locked'}"><button id="pl${i}" ${ok ? '' : 'disabled'}>
      <span class="num">${i + 1}</span>
      <span class="what"><b>${name}</b><small>${ok ? what : pt('Beat the boss of the level before', 'Победете боса на предишното ниво')}</small></span>
      ${ok ? `<span class="stars" aria-label="${st} of 3 stars">${starText(st)}</span>` : ''}</button></li>`
  }).join('')
  const rules = panGame === 'fall' ? [
    pt('One <b>Roman god</b> falls at a time. Eight <b>Greek gods</b>, out of all fifteen, stand in a row at the bottom.', 'Пада по един <b>римски бог</b>. Осем <b>гръцки бога</b> от всичките петнадесет стоят в редица долу.'),
    pt('<b>Tap its Greek twin</b> (or use the arrows) and it lands there. Swipe down to drop it faster.', '<b>Натиснете гръцкия му близнак</b> (или ползвайте стрелките) и той ще падне там. Плъзнете надолу, за да го пуснете по-бързо.'),
    pt('The <b>right twin</b> wins points; right answers in a row multiply them. At the <b>wrong one</b> the god bounces back: try again. Miss twice and the gate loses a point.', '<b>Правилният близнак</b> носи точки; верни отговори подред ги умножават. При <b>грешния</b> богът отскача: опитайте пак. Два пропуска – и портата губи точка.'),
    pt('Each time you find a twin, a new Greek god takes its place; each god falls a little faster.', 'Всеки път, щом откриете близнак, мястото му заема нов гръцки бог; всеки бог пада малко по-бързо.'),
    pt('Each level ends with a <b>boss</b> who shows only a symbol and a clue.', 'Всяко ниво завършва с <b>бос</b>, който показва само символ и подсказка.'),
  ] : [
    pt('<b>Drag</b> the Roman twin onto the lane of the Greek god coming down it, or tap the card and then the lane.', '<b>Плъзнете</b> римския близнак върху линията на гръцкия бог, който слиза по нея, или натиснете картата и после линията.'),
    pt('The <b>right god</b> wins points and Favor; right answers in a row multiply your points.', '<b>Правилният бог</b> носи точки и благоволение; верни отговори подред умножават точките.'),
    pt('A <b>wrong god</b> lets the Greek one walk on and rests for 5 seconds. Three wrong in a row and the Senate loses faith.', '<b>Грешен бог</b> пропуска гръцкия да продължи и почива 5 секунди. Три грешни подред – и Сенатът губи вяра.'),
    pt('Spend <b>Favor</b> to slow a lane, to see who comes next, or to strengthen the gate.', 'Харчете <b>благоволение</b>, за да забавите линия, да видите кой идва или да укрепите портата.'),
    pt('Each level ends with a <b>boss</b> who shows only a symbol and a clue.', 'Всяко ниво завършва с <b>бос</b>, който показва само символ и подсказка.'),
  ]
  const choose = g => { panGame = g; try { localStorage.setItem('ave-pantheon-game', g) } catch {} ; panBriefing() }
  showPanel(`<span class="eyebrow">${pt('A game of myth', 'Игра по митовете')}</span><h2>${titleOf(panGame)}</h2>
    <p>${pt('The Romans matched their gods with the gods of the Greeks. Do you know who is who?', 'Римляните съпоставили своите богове с боговете на гърците. Знаете ли кой кой е?')}</p>
    <div class="pan-games" role="group" aria-label="${pt('Choose the game', 'Изберете играта')}">
      <button id="pg-fall" aria-pressed="${panGame === 'fall'}"><b>${titleOf('fall')}</b><small>${pt('steer each falling god to its twin', 'насочете всеки падащ бог към близнака му')}</small></button>
      <button id="pg-siege" aria-pressed="${panGame === 'siege'}"><b>${titleOf('siege')}</b><small>${pt('stop the gods marching on Rome', 'спрете боговете, които вървят към Рим')}</small></button>
    </div>
    <div class="row pan-go-row"><button class="primary" id="pan-go">${pt(`▶ Start level ${nextLevel + 1}: ${(panGame === 'fall' ? FALL_LEVELS : PAN_LEVELS)[nextLevel].en}`, `▶ Започни ниво ${nextLevel + 1}: ${(panGame === 'fall' ? FALL_LEVELS : PAN_LEVELS)[nextLevel].bg}`)}</button></div>
    <ul class="pan-rules">${rules.map(r => `<li>${r}</li>`).join('')}</ul>
    <p class="pan-pick">${pt('Or choose a level (tap it):', 'Или изберете ниво (натиснете го):')}</p>
    <ol class="road">${stops}</ol>
    <p class="twist">${opts.mode === 'chapter' ? `<b>${pt(`Your chapter test: ${quizScore}%.`, `Вашият тест на главата: ${quizScore}%.`)}</b> ` : ''}${panGame === 'fall' ? pt(`The gate of Rome can take ${panGate(quizScore)} double misses.`, `Портата на Рим издържа ${panGate(quizScore)} двойни пропуска.`) : pt(`The gate of Rome can take ${panGate(quizScore)} gods.`, `Портата на Рим издържа ${panGate(quizScore)} бога.`)}</p>
    <div class="row"><button class="tool" id="pan-leave">${opts.mode === 'chapter' ? pt('Back to the chapter', 'Обратно към главата') : pt('Back to the map', 'Към картата')}</button></div>`,
    { ...Object.fromEntries(PAN_LEVELS.map((L, i) => [`pl${i}`, () => startGame(panGame, i)])), 'pan-go': () => startGame(panGame, nextLevel),
      'pg-fall': () => choose('fall'), 'pg-siege': () => choose('siege'), 'pan-leave': () => panLeave({ left: true }) })
}
function panStart(li, score = quizScore) {   // (a score can be given for testing)
  const L = PAN_LEVELS[li], gate = panGate(score)
  const pool = PAN_GODS.filter(g => g.tier <= L.tier).map(g => g.k), fresh = PAN_GODS.filter(g => g.tier === L.tier).map(g => g.k)
  const pick = a => a[Math.floor(Math.random() * a.length)]
  const queue = []
  let t = 2.5, prev = null
  for (let w = 0; w < PAN.waves; w++) {
    const f = 1 + 0.08 * w   // each wave a little faster: the fifth comes a third faster than the first
    for (let i = 0; i < PAN.first + w; i++) {
      let k; do k = pick(Math.random() < 0.55 ? fresh : pool); while (k === prev)   // the new gods of the level come most
      prev = k; queue.push({ t, k, walk: L.walk / f, wave: w }); t += L.gap / f
    }
    t += 4   // a breath between waves
  }
  P = { mode: 'siege', li, L, pool, t: 0, phase: 'play', gate, gateMax: gate, score: 0, streak: 0, favor: 0, mistakes: 0, wrongRow: 0, gods: [], hand: [], cool: {}, queue,
    wave: -1, fx: [], slow: {}, boss: pick(fresh), bossOut: false, sel: null, arm: null, hover: null, shake: 0, ids: 0 }
  overlay.hidden = true; $('pan-flash').hidden = true; $('pan-hand').hidden = false; $('pan-tools').hidden = false; $('pan-steer').hidden = true
  panLayout(); panFill(); panHud()
  announce(pt(`Level ${li + 1}: ${L.en}`, `Ниво ${li + 1}: ${L.bg}`), true)
  sfx.init()
}
// every god on the field has its Roman twin in the hand; the other cards are decoys from the level's gods
function panFill(slot) {
  const H = P.hand, need = [...new Set(P.gods.filter(g => g.state === 'walk').map(g => g.k))]
  if (slot != null) { if (H.length > PAN.hand) H.splice(slot, 1); else H[slot] = null }
  for (const k of need) if (!H.includes(k)) {
    let i = H.indexOf(null)
    if (i < 0) i = H.findIndex(c => !need.includes(c) && !((P.cool[c] ?? 0) > P.t))
    if (i < 0) i = H.length
    H[i] = k
  }
  for (let i = 0; i < PAN.hand; i++) if (H[i] == null) { const free = P.pool.filter(k => !H.includes(k)); H[i] = free[Math.floor(Math.random() * free.length)] }
  panHandRender()
}
function panSpawn(e, boss = false) {
  const busy = l => P.gods.some(g => g.lane === l && g.state === 'walk' && g.y < 0.28)
  const free = [0, 1, 2].filter(l => !busy(l)), lanes = free.length ? free : [0, 1, 2]
  const lane = lanes[Math.floor(Math.random() * lanes.length)]
  P.gods.push({ id: ++P.ids, k: e.k, lane, y: 0, walk: e.walk, state: 'walk', t: 0, boss, named: !boss })
  panFill()
}
function panUpdate(dt) {
  P.t += dt
  while (P.queue.length && P.queue[0].t <= P.t) {
    const on = P.gods.filter(g => g.state === 'walk').length
    if (on >= PAN.cap[P.queue[0].wave] || P.t < (P.nextSpawn ?? 0)) break   // time to read and drag: the next god waits
    const e = P.queue.shift()
    if (e.wave !== P.wave) { P.wave = e.wave; announce(pt(`Wave ${e.wave + 1} of ${PAN.waves}`, `Вълна ${e.wave + 1} от ${PAN.waves}`), true); sfx.horn(); panHud() }
    panSpawn(e); P.nextSpawn = P.t + PAN.apart
  }
  if (!P.queue.length && !P.bossOut && !P.gods.some(g => g.state === 'walk')) {
    P.bossOut = true; P.wave = PAN.waves
    const g = panGod(P.boss)
    announce(pt(`The boss! Only its symbol and a clue: ${g.clue[0]}`, `Босът! Само символ и подсказка: ${g.clue[1]}`), true, 7000); sfx.horn()
    panSpawn({ k: P.boss, walk: P.L.walk * 1.35 }, true)
    panHud()
  }
  for (const g of P.gods) {
    g.t += dt
    if (g.state === 'in') g.y += dt * 0.25
    if (g.state !== 'walk') continue
    g.y += dt / g.walk * ((P.slow[g.lane] ?? 0) > P.t ? 0.35 : 1)
    if (g.y >= 1) panBreach(g)
    if (P.phase !== 'play') return
  }
  P.gods = P.gods.filter(g => g.state === 'walk' || g.t < 0.9)
  for (const f of P.fx) f.t -= dt
  P.fx = P.fx.filter(f => f.t > 0)
  P.shake = Math.max(0, P.shake - dt * 14)
}
function panBreach(g) {
  P.gate--; P.streak = 0; P.mistakes++; P.shake = 9; sfx.boom()
  if (g.boss) {   // the boss climbs back to Olympus and comes again, now with its name
    g.y = 0; g.named = true
    panFlashHtml(`<span class="g">${gName(g.k)}</span>${g.k === 'apollo' ? '' : ` = <span class="r">${rName(g.k)}</span>`}<small>${godOf(g.k)}</small>`)
  } else { g.state = 'in'; g.t = 0; panFlash(g.k) }
  panHud()
  if (P.gate <= 0) panLose('gate')
}
function panDrop(i, lane) {
  const card = P?.hand[i]
  if (!card || P.phase !== 'play') return
  P.sel = null
  if ((P.cool[card] ?? 0) > P.t) { announce(pt(`${rName(card)} is still resting.`, `${rName(card)} още почива.`)); return panHandRender() }
  const target = P.gods.filter(g => g.lane === lane && g.state === 'walk').sort((a, b) => b.y - a.y)[0]
  if (!target) { announce(pt('No god is coming down that lane.', 'По тази линия не слиза бог.')); return panHandRender() }
  if (target.k === card) {   // the twins meet: the Greek god becomes the Roman one
    target.state = 'won'; target.t = 0; target.named = true
    P.streak++; P.wrongRow = 0
    const mult = P.streak >= 10 ? 4 : P.streak >= 6 ? 3 : P.streak >= 3 ? 2 : 1, pts = 100 * mult * (target.boss ? 5 : 1)
    P.score += pts; P.favor += mult >= 3 ? 2 : 1
    P.fx.push({ kind: 'text', text: '+' + pts, lane, y: target.y, t: 1.1 })
    sfx.collect(); if (target.boss) sfx.charge()
    if (P.streak === 3 || P.streak === 6 || P.streak === 10) announce(pt(`${P.streak} in a row: points ×${mult}!`, `${P.streak} подред: точки ×${mult}!`))
    panFill(i)
    if (target.boss) { P.phase = 'won'; setTimeout(() => { if (P?.phase === 'won') panVictory() }, 1200) }
  } else {   // the wrong god: knocked aside, the Greek one walks on
    P.mistakes++; P.wrongRow++; P.streak = 0; P.cool[card] = P.t + PAN.rest; P.shake = 3
    P.fx.push({ kind: 'knock', k: card, lane, y: Math.min(0.97, target.y + 0.14), t: 0.8, dir: Math.random() < 0.5 ? -1 : 1 })
    sfx.clang()
    if (target.boss && !target.named) { target.named = true; panFlashHtml(pt(`Not ${rName(card)}! It is <span class="g">${gName(target.k)}</span>.`, `Не е ${rName(card)}! Това е <span class="g">${gName(target.k)}</span>.`)) }
    else panFlash(target.k)
    panHandRender()
    if (P.wrongRow >= 3) return panLose('senate')
  }
  panHud()
}
const panFlash = k => panFlashHtml(`<span class="g">${gName(k)}</span>${k === 'apollo' ? ` = <span class="r">${rName(k)}</span>${pt(': the same name', ': същото име')}` : ` = <span class="r">${rName(k)}</span>`}<small>${DEITY_LOOK[k]?.female ? pt('goddess of ', 'богиня на ') : pt('god of ', 'бог на ')}${godOf(k)}</small>`)
function panFlashHtml(html) {
  const el = $('pan-flash'); if (!el) return
  el.innerHTML = html; el.hidden = false
  clearTimeout(flashTimer); flashTimer = setTimeout(() => { el.hidden = true }, 1700)
}
function panReveal() {
  if (!P || P.phase !== 'play' || P.favor < PAN.cost.reveal) return
  const boss = P.gods.find(g => g.boss && !g.named && g.state === 'walk')
  if (boss) { boss.named = true; panFlashHtml(pt(`The boss is <span class="g">${gName(boss.k)}</span>.`, `Босът е <span class="g">${gName(boss.k)}</span>.`)) }
  else if (P.queue.length) panFlashHtml(pt(`Next comes <span class="g">${gName(P.queue[0].k)}</span>.`, `Следва <span class="g">${gName(P.queue[0].k)}</span>.`))
  else panFlashHtml(pt('Next comes the boss.', 'Следва босът.'))
  P.favor -= PAN.cost.reveal; panHud()
}
function panPause() {
  if (!P || P.phase !== 'play') return
  P.phase = 'paused'
  showPanel(`<span class="eyebrow">${pt('Paused', 'Пауза')} · ${pt(P.L.en, P.L.bg)}</span><h2>${titleOf(P.mode)}</h2>
    <p>${pt(`${P.score} points so far.`, `${P.score} точки досега.`)}</p>
    <div class="row"><button class="primary" id="resume">${pt('Resume', 'Продължи')}</button><button class="tool" id="levels">${pt('Choose a level', 'Избери ниво')}</button><button class="tool" id="leave">${pt('Leave', 'Излез')}</button></div>`,
    { resume: () => { overlay.hidden = true; P.phase = 'play'; panLast = performance.now() }, levels: panBriefing, leave: () => panLeave({ left: true }) })
}
function panVictory() {
  const stars = P.mistakes === 0 ? 3 : P.mistakes <= 2 ? 2 : 1, li = P.li, next = li + 1 < PAN_LEVELS.length, sv = slotOf(P.mode), game = P.mode
  sv.stars[li] = Math.max(sv.stars[li] ?? 0, stars); sv.best[li] = Math.max(sv.best[li] ?? 0, P.score)
  if (next) sv.open = Math.max(sv.open, li + 2)
  panStore(); sfx.win()
  const newGods = !next ? '' : game === 'fall' ? pt(`${FALL_LEVELS[li + 1].en.toLowerCase()}`, `${FALL_LEVELS[li + 1].bg.toLowerCase()}`) : PAN_GODS.filter(g => g.tier === PAN_LEVELS[li + 1].tier).map(g => rName(g.k)).join(', ')
  showPanel(`<span class="eyebrow">${pt('Victory', 'Победа')} · ${pt(P.L.en, P.L.bg)}</span><h2>${pt('Rome holds!', 'Рим устоя!')}</h2>
    <p class="big-stars" aria-label="${stars} of 3 stars">${starText(stars)}</p>
    <p>${pt(`${P.score} points (best ${sv.best[li]}) · ${P.mistakes === 0 ? 'no mistakes' : P.mistakes === 1 ? 'one mistake' : P.mistakes + ' mistakes'}.`, `${P.score} точки (най-добре ${sv.best[li]}) · ${P.mistakes === 0 ? 'без грешки' : P.mistakes === 1 ? 'една грешка' : P.mistakes + ' грешки'}.`)}
      ${stars < 3 ? pt('No mistakes for three stars.', 'Без грешки – за три звезди.') : ''}</p>
    <p class="history">${next ? pt(`Next level: ${newGods}.`, `Следващо ниво: ${newGods}.`) : pt('You know the whole Pantheon: all fifteen pairs of the chapter’s table.', 'Знаете целия пантеон: всичките петнадесет двойки от таблицата в главата.')}</p>
    <div class="row">${next ? `<button class="primary" id="pan-next">${pt('Next level', 'Следващо ниво')}</button>` : ''}
      <button class="${next ? 'tool' : 'primary'}" id="pan-done">${opts.mode === 'chapter' ? pt('Continue', 'Продължи') : pt('Back to the map', 'Към картата')}</button>
      <button class="tool" id="pan-again">${pt('Play again', 'Играй отново')}</button></div>`,
    { 'pan-next': () => startGame(game, li + 1), 'pan-done': () => panLeave({ won: true, stars }), 'pan-again': () => startGame(game, li) })
}
function panLose(why) {
  P.phase = 'lost'; sfx.lose()
  const li = P.li, game = P.mode
  showPanel(`<span class="eyebrow">${pt('Defeat', 'Поражение')} · ${pt(P.L.en, P.L.bg)}</span>
    <h2>${why === 'senate' ? pt('The Senate loses faith', 'Сенатът губи вяра') : pt('The gates of Rome fall', 'Портите на Рим падат')}</h2>
    <p>${why === 'senate' ? pt('Three wrong gods in a row: no more guessing!', 'Три грешни бога подред: стига гадаене!') : (game === 'fall' ? pt('Too many gods landed on the wrong twin.', 'Твърде много богове паднаха при грешния близнак.') : pt('Too many Greek gods reached the gate.', 'Твърде много гръцки богове стигнаха портата.'))} ${pt(`${P.score} points.`, `${P.score} точки.`)}</p>
    <p class="history">${pt('The table of the Roman and Greek gods is in the chronicle, under “Foreign Gods and Mystery Cults”.', 'Таблицата с римските и гръцките богове е в хрониката, в раздела за чуждите богове и мистериите.')}</p>
    <div class="row"><button class="primary" id="pan-again">${pt('Try again', 'Опитай пак')}</button><button class="tool" id="pan-levels">${pt('Choose a level', 'Избери ниво')}</button>
      <button class="tool" id="pan-out">${opts.mode === 'chapter' ? pt('Back to the chapter', 'Обратно към главата') : pt('Back to the map', 'Към картата')}</button></div>`,
    { 'pan-again': () => startGame(game, li), 'pan-levels': panBriefing, 'pan-out': () => panLeave({ won: false }) })
}
function panHud() {
  if (!P) return
  $('pan-gate').innerHTML = `<span class="lbl">${pt('Gate', 'Порта')}</span>` + Array.from({ length: Math.max(P.gateMax, P.gate) }, (_, i) => `<span class="hp ${i < P.gate ? '' : 'lost'}"></span>`).join('')
  $('pan-score').textContent = P.score
  const mult = P.streak >= 10 ? 4 : P.streak >= 6 ? 3 : P.streak >= 3 ? 2 : 1
  $('pan-combo').textContent = mult > 1 ? '×' + mult : ''
  const waves = P.mode === 'fall' ? FALL.drops / FALL.every : PAN.waves
  $('pan-wave').textContent = P.wave >= waves ? pt('Boss', 'Бос') : P.wave >= 0 ? pt(`Wave ${P.wave + 1}/${waves}`, `Вълна ${P.wave + 1}/${waves}`) : ''
  if (P.mode === 'fall') return
  $('pan-favor').textContent = `✦ ${P.favor} ${pt('Favor', 'благоволение')}`
  const tool = (id, label, cost, ok) => { const b = $(id); b.innerHTML = `${label} <b>✦${cost}</b>`; b.disabled = !ok || P.phase !== 'play'; b.classList.toggle('armed', id === 'pan-slow' && P.arm === 'slow') }
  tool('pan-slow', pt('Slow a lane', 'Забави'), PAN.cost.slow, P.favor >= PAN.cost.slow)
  tool('pan-reveal', pt('Who’s next', 'Кой идва'), PAN.cost.reveal, P.favor >= PAN.cost.reveal)
  tool('pan-plus', pt('+1 gate', '+1 порта'), PAN.cost.plus, P.favor >= PAN.cost.plus && P.gate < P.gateMax + 2)
}
function panHandRender() {
  const el = $('pan-hand'); if (!el || !P) return
  el.style.setProperty('--n', P.hand.length)
  el.innerHTML = P.hand.map((k, i) => `<button class="pan-card ${P.sel === i ? 'selected' : ''}" data-i="${i}" aria-label="${rName(k)}"><canvas width="96" height="104"></canvas><span class="name">${rName(k)}</span><span class="cool" data-k="${k}"></span></button>`).join('')
  for (const b of el.querySelectorAll('.pan-card')) {
    const k = P.hand[+b.dataset.i], c = b.querySelector('canvas').getContext('2d')
    c.setTransform(2, 0, 0, 2, 0, 0); c.translate(24, 49); c.scale(0.62, 0.62); drawDeity(c, k, 0, false, { tag: false })
    b.addEventListener('pointerdown', e => panDragStart(e, +b.dataset.i))
    b.addEventListener('contextmenu', e => e.preventDefault())
  }
  panCool()
}
function panCool() {
  if (!P) return
  for (const s of sroot.querySelectorAll('.pan-card .cool')) { const left = (P.cool[s.dataset.k] ?? 0) - P.t; s.style.height = left > 0 ? `${Math.min(100, left / PAN.rest * 100)}%` : '0' }
}
const laneAt = (x, y) => {
  const r = panCanvas.getBoundingClientRect()
  if (x < r.left - 10 || x > r.right + 10 || y < r.top - 10 || y > r.bottom + 30) return null
  return Math.max(0, Math.min(2, Math.floor((x - r.left) / r.width * 3)))
}
function panDragStart(e, i) {
  if (!P || P.phase !== 'play' || panDrag) return
  sfx.init(); e.preventDefault()
  const card = e.currentTarget, sx = e.clientX, sy = e.clientY
  panDrag = { i, moved: false, ghost: null }
  const move = ev => {
    if (!panDrag.moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 8) return
    if (!panDrag.moved) {
      panDrag.moved = true
      const g = document.createElement('canvas'); g.width = 128; g.height = 140; g.className = 'pan-ghost'
      const c = g.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); c.translate(32, 64); c.scale(0.85, 0.85); drawDeity(c, P.hand[i], 0, false, { tag: false })
      sroot.querySelector('.pan').append(g); panDrag.ghost = g; card.classList.add('lifted')
    }
    panDrag.ghost.style.left = ev.clientX + 'px'; panDrag.ghost.style.top = ev.clientY + 'px'
    P.hover = laneAt(ev.clientX, ev.clientY)
  }
  const up = ev => {
    window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up)
    const d = panDrag; panDrag = null; d.ghost?.remove(); card.classList.remove('lifted'); if (P) P.hover = null
    if (!P || P.phase !== 'play') return
    if (!d.moved) { P.sel = P.sel === i ? null : i; P.arm = null; panHandRender(); panHud(); if (P.sel != null) announce(pt(`Now tap the lane for ${rName(P.hand[i])}.`, `Сега натиснете линията за ${rName(P.hand[i])}.`)); return }
    const l = ev.type === 'pointerup' ? laneAt(ev.clientX, ev.clientY) : null
    if (l != null) panDrop(i, l)
  }
  window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up)
}
function panTapField(e) {
  if (!P || P.phase !== 'play') return
  sfx.init()
  const l = laneAt(e.clientX, e.clientY); if (l == null) return
  if (P.arm === 'slow') { P.arm = null; P.favor -= PAN.cost.slow; P.slow[l] = P.t + PAN.slow; sfx.place(); announce(pt('That lane is slowed for 5 seconds.', 'Тази линия е забавена за 5 секунди.')); return panHud() }
  if (P.sel != null) panDrop(P.sel, l)
}
function panLayout() {
  if (!panActive || !panCanvas) return
  const fall = P?.mode ? P.mode === 'fall' : panGame === 'fall'
  const w = $('wrap').clientWidth, h = Math.round(Math.min(window.innerHeight * (fall ? 0.66 : 0.52), w * (fall ? 1.55 : 1.3)))   // the falling game: tall and narrow
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  panCanvas.style.height = h + 'px'; panCanvas.width = Math.round(w * dpr); panCanvas.height = Math.round(h * dpr)
}
function panFrame(now) {
  if (!mounted || !panActive) return
  const dt = Math.max(0, Math.min(0.05, (now - panLast) / 1000)); panLast = now
  if (P?.phase === 'play') P.mode === 'fall' ? fallUpdate(dt) : panUpdate(dt)
  else if (P?.phase === 'won') { for (const g of P.gods) g.t += dt; for (const f of P.fx) f.t -= dt; P.fx = P.fx.filter(f => f.t > 0) }
  if (P?.mode === 'fall') fallDraw(now / 1000); else panDraw(now / 1000)
  panCool()
  requestAnimationFrame(panFrame)
}
function panDraw(T) {
  const c = pctx, dpr = panCanvas.width / (panCanvas.clientWidth || 1), W = panCanvas.width / dpr, H = panCanvas.height / dpr
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H)
  const sh = P?.shake ? (Math.random() - 0.5) * P.shake : 0
  c.save(); c.translate(sh, 0)
  const top = H * 0.13, gateY = H * 0.86, lw = W / 3, s = Math.min(lw / 56, (gateY - top) / 5 / 70 * 1.6)
  // the three roads, and the lane being aimed at
  for (let l = 0; l < 3; l++) {
    c.fillStyle = l % 2 ? '#e9dfca' : '#f1e8d6'; c.fillRect(l * lw, 0, lw, H)
    c.strokeStyle = 'rgba(120, 95, 60, .12)'; c.lineWidth = 1
    for (let y = top; y < gateY; y += 26) { c.beginPath(); c.moveTo(l * lw, y); c.lineTo(l * lw + lw, y); c.stroke() }
    if (P && (P.slow[l] ?? 0) > P.t) { c.fillStyle = 'rgba(120, 170, 230, .22)'; c.fillRect(l * lw, 0, lw, H) }
    if (P && P.hover === l) { c.fillStyle = 'rgba(224, 166, 58, .25)'; c.fillRect(l * lw, 0, lw, H) }
  }
  c.strokeStyle = 'rgba(90, 70, 45, .3)'; c.lineWidth = 2
  for (const x of [lw, lw * 2]) { c.setLineDash([6, 8]); c.beginPath(); c.moveTo(x, top); c.lineTo(x, gateY); c.stroke(); c.setLineDash([]) }
  // Olympus: sky and clouds at the top
  const sky = c.createLinearGradient(0, 0, 0, top); sky.addColorStop(0, '#9cc3e6'); sky.addColorStop(1, '#dbe9f4')
  c.fillStyle = sky; c.fillRect(0, 0, W, top)
  c.fillStyle = 'rgba(255, 255, 255, .95)'
  for (let i = 0; i < 7; i++) { const x = ((i * 97 + T * 6) % (W + 80)) - 40; c.beginPath(); c.ellipse(x, top * 0.82, 34, 13, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x + 22, top * 0.66, 22, 11, 0, 0, TAU); c.fill() }
  // the gods, the farthest first
  if (P) for (const g of [...P.gods].sort((a, b) => a.y - b.y)) {
    const x = lw * (g.lane + 0.5), y = top + Math.min(1, g.y) * (gateY - top), k = s * (g.boss ? 1.3 : 1)
    const walk = Math.sin(T * 6 + g.id) * 1.6
    c.save(); c.translate(x, y); c.scale(k, k)
    if (g.state === 'walk' || g.state === 'in') {
      if (g.state === 'in') c.globalAlpha = Math.max(0, 1 - g.t / 0.9)
      if (g.boss) { c.globalAlpha *= 0.9; c.drawImage(glow('255, 210, 110'), -40, -86, 80, 80); c.globalAlpha = g.state === 'in' ? Math.max(0, 1 - g.t / 0.9) : 1 }
      drawDeity(c, g.k, T, true, { marble: true, plain: !g.boss, walk, name: g.named ? gName(g.k) : '?' })
    } else if (g.state === 'won') {   // a flash of laurel: the Greek statue turns into the Roman god
      const a = Math.min(1, g.t / 0.45), out = Math.max(0, (g.t - 0.6) / 0.3)
      c.globalAlpha = (1 - a); drawDeity(c, g.k, T, true, { marble: true, plain: !g.boss, name: gName(g.k) })
      c.globalAlpha = a * (1 - out); drawDeity(c, g.k, T, false, { name: rName(g.k), anim: 1 })
      c.globalAlpha = (1 - a) * 0.9 + 0.1 * (1 - out)
      c.strokeStyle = '#5f8a3a'; c.lineWidth = 3; c.beginPath(); c.arc(0, -30, 18 + g.t * 50, 0, TAU); c.stroke()
      c.fillStyle = '#7aa64a'; for (let j = 0; j < 10; j++) { const an = j * TAU / 10 + g.t * 2, r = 18 + g.t * 50; c.beginPath(); c.ellipse(Math.cos(an) * r, -30 + Math.sin(an) * r, 4, 2, an, 0, TAU); c.fill() }
    }
    c.restore()
  }
  // wrong gods knocked aside, and points
  if (P) for (const f of P.fx) {
    const x = lw * (f.lane + 0.5), y = top + f.y * (gateY - top)
    if (f.kind === 'knock') {
      const p = 1 - f.t / 0.8
      c.save(); c.globalAlpha = Math.max(0, 1 - p); c.translate(x + f.dir * p * lw * 0.6, y - Math.sin(p * Math.PI) * 30); c.rotate(f.dir * p * 1.6); c.scale(s, s)
      drawDeity(c, f.k, T, false, { name: rName(f.k) }); c.restore()
    }
    if (f.kind === 'text') {
      c.globalAlpha = Math.min(1, f.t * 2); c.font = `900 ${Math.round(18 + 6 * s)}px Nunito, system-ui, sans-serif`; c.textAlign = 'center'
      c.lineWidth = 4; c.strokeStyle = '#1b1715'; c.fillStyle = '#f7d046'; const ty = y - 90 * s - (1.1 - f.t) * 30
      c.strokeText(f.text, x, ty); c.fillText(f.text, x, ty); c.globalAlpha = 1
    }
  }
  // the gate of Rome at the bottom
  c.fillStyle = '#b79c74'; c.fillRect(0, gateY, W, H - gateY)
  c.strokeStyle = 'rgba(70, 50, 30, .35)'; c.lineWidth = 1
  for (let y = gateY + 9; y < H; y += 9) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let x = (y / 9) % 2 ? 0 : 12; x < W; x += 24) { c.beginPath(); c.moveTo(x, y - 9); c.lineTo(x, y); c.stroke() } }
  c.fillStyle = '#8f7650'; for (let x = 0; x < W; x += 18) c.fillRect(x, gateY - 7, 11, 8)   // battlements
  for (let l = 0; l < 3; l++) {   // a gate for each road
    const gx = lw * (l + 0.5), gw = Math.min(46, lw * 0.42)
    c.fillStyle = '#3b2a1c'; c.beginPath(); c.moveTo(gx - gw / 2, H); c.lineTo(gx - gw / 2, gateY + 12); c.arc(gx, gateY + 12, gw / 2, Math.PI, 0); c.lineTo(gx + gw / 2, H); c.fill()
  }
  c.fillStyle = '#fbf3e4'; c.font = `900 ${Math.round(11 + 2 * s)}px Nunito, system-ui, sans-serif`; c.textAlign = 'center'; c.fillText('SPQR', W / 2, H - 6)
  c.restore()
}

// ---------- The Falling Gods: the second game of the gods' chapter ----------
// One Roman god falls at a time; eight Greek gods, from all fifteen of the chapter's table, stand in one row at the
// bottom, their name tags staggered high and low so that each has room. Tap its Greek twin (or use the arrows) and it lands there. The right twin: points and a laurel flash, and a
// new Greek god takes that place; the wrong one bounces it back up with the right pair flashing (a mistake), and a
// second miss costs a point of the gate. Three levels, each faster; each ends with a boss who falls showing only its
// symbol and a clue.
const FALL_LEVELS = [
  { en: 'Gently', bg: 'Спокойно', fall: 10, min: 7 },
  { en: 'Faster', bg: 'По-бързо', fall: 8.5, min: 5.5 },
  { en: 'Fastest', bg: 'Най-бързо', fall: 7, min: 4.5 },
]
const FALL = { drops: 20, every: 5, cols: 8, rows: 1 }   // gods per level, a wave every 5, one row of eight
const ALL_GODS = PAN_GODS.map(g => g.k)
function fallStart(li, score = quizScore) {
  const gate = panGate(score), pick = a => a[Math.floor(Math.random() * a.length)]
  P = { mode: 'fall', li, L: FALL_LEVELS[li], F: FALL_LEVELS[li], t: 0, phase: 'play', gate, gateMax: gate, score: 0, streak: 0, favor: 0, mistakes: 0, wrongRow: 0,
    gods: [], fx: [], row: [], born: [], dropped: 0, wave: 0, cur: null, boss: pick(ALL_GODS), bossOut: false, shake: 0, ids: 0, mark: null, wait: 1.2 }
  const left = ALL_GODS.slice()
  for (let i = 0; i < FALL.cols * FALL.rows; i++) { const k = pick(left); left.splice(left.indexOf(k), 1); P.row.push(k); P.born.push(-1) }
  overlay.hidden = true; $('pan-flash').hidden = true; $('pan-hand').hidden = true; $('pan-tools').hidden = true; $('pan-steer').hidden = false
  panLayout(); panHud()
  announce(pt(`Level ${li + 1}: ${FALL_LEVELS[li].en}`, `Ниво ${li + 1}: ${FALL_LEVELS[li].bg}`), true)
  sfx.init()
}
// a matched Greek god leaves its place to one of the gods not on the shelves
function fallRefill(slot) {
  const out = ALL_GODS.filter(k => !P.row.includes(k))
  P.row[slot] = out[Math.floor(Math.random() * out.length)]; P.born[slot] = P.t
}
function fallNext() {
  const boss = P.dropped >= FALL.drops
  if (boss && !P.bossOut) {
    P.bossOut = true; P.wave = FALL.drops / FALL.every
    if (!P.row.includes(P.boss)) { const s = Math.floor(Math.random() * P.row.length); P.row[s] = P.boss; P.born[s] = P.t }   // its twin is in the row
    const g = panGod(P.boss)
    announce(pt(`The boss! Only its symbol and a clue: ${g.clue[0]}`, `Босът! Само символ и подсказка: ${g.clue[1]}`), true, 7000); sfx.horn()
  } else if (!boss && P.dropped % FALL.every === 0) {
    P.wave = P.dropped / FALL.every
    announce(pt(`Wave ${P.wave + 1} of ${FALL.drops / FALL.every}`, `Вълна ${P.wave + 1} от ${FALL.drops / FALL.every}`), true); sfx.horn()
  }
  let k
  if (boss) k = P.boss
  else { const cand = P.row.filter(x => x !== P.last); k = cand[Math.floor(Math.random() * cand.length)] }
  P.last = k
  const time = (P.F.fall - (P.F.fall - P.F.min) * Math.min(1, P.dropped / FALL.drops)) * (boss ? 1.3 : 1)   // each god a little faster
  const slot = Math.floor(Math.random() * FALL.cols)   // it starts over a random place
  P.cur = { id: ++P.ids, k, slot, x: slot % FALL.cols, y: 0, time, fast: false, boss, named: !boss }
  panHud()
}
const landAt = () => 1
function fallUpdate(dt) {
  P.t += dt
  if (P.refill && P.t >= P.refill.at) { fallRefill(P.refill.slot); P.refill = null }
  if (!P.cur) { P.wait -= dt; if (P.wait <= 0 && P.phase === 'play' && !P.refill) fallNext() }
  const c = P.cur
  if (c) {
    c.x += (c.slot % FALL.cols - c.x) * Math.min(1, dt * 14)   // it slides across to its place
    c.y += dt / c.time * (c.fast ? 7 : 1)
    if (c.y >= landAt(c.slot) && Math.abs(c.x - c.slot % FALL.cols) < 0.2) fallLand(c)
    else if (c.y > 1) c.y = 1
  }
  for (const g of P.gods) g.t += dt
  P.gods = P.gods.filter(g => g.t < 0.9)
  for (const f of P.fx) f.t -= dt
  P.fx = P.fx.filter(f => f.t > 0)
  if (P.mark && P.mark.t > 0) P.mark.t -= dt
  P.shake = Math.max(0, P.shake - dt * 14)
}
function fallLand(c) {
  const twin = P.row[c.slot]
  if (twin !== c.k && !c.missed) {   // a first miss: it bounces back up and the right pair flashes; aim again
    c.missed = true; c.y = 0.2; c.fast = false; c.named = true
    P.mistakes++; P.wrongRow++; P.streak = 0; P.shake = 5; sfx.clang()
    const right = P.row.indexOf(c.k)
    if (right >= 0) P.mark = { slot: right, t: 1.8 }
    panFlash(c.k); panHud()
    return
  }
  P.cur = null; P.wait = 0.7
  if (twin === c.k) {
    P.streak++; P.wrongRow = 0
    const mult = P.streak >= 10 ? 4 : P.streak >= 6 ? 3 : P.streak >= 3 ? 2 : 1, pts = 100 * mult * (c.boss ? 5 : 1)
    P.score += pts
    P.gods.push({ k: c.k, slot: c.slot, t: 0 })   // the laurel flash over the Greek twin
    P.fx.push({ kind: 'text', text: '+' + pts, slot: c.slot, t: 1.1 })
    sfx.collect(); if (c.boss) sfx.charge()
    if (P.streak === 3 || P.streak === 6 || P.streak === 10) announce(pt(`${P.streak} in a row: points ×${mult}!`, `${P.streak} подред: точки ×${mult}!`))
    if (c.boss) { P.phase = 'won'; panHud(); setTimeout(() => { if (P?.phase === 'won') panVictory() }, 1200); return }
    P.dropped++
    P.refill = { slot: c.slot, at: P.t + 0.6 }   // after the flash, a new Greek god takes the place
  } else {   // wrong twice: it breaks through, a point of the gate
    P.wrongRow++; P.streak = 0; P.gate--; P.shake = 8; sfx.clang(); sfx.boom()
    P.fx.push({ kind: 'knock', k: c.k, slot: c.slot, t: 0.8, dir: c.slot % FALL.cols < FALL.cols / 2 ? -1 : 1 })
    const right = P.row.indexOf(c.k)
    if (right >= 0) P.mark = { slot: right, t: 1.8 }
    panFlash(c.k)
    if (c.boss) { P.wait = 1.2; P.bossNamed = true }   // the boss falls again, now with its name
    else P.dropped++
    if (P.gate <= 0) { panHud(); return panLose('gate') }
  }
  panHud()
}
// aiming: tap a Greek god (or anywhere above it), the arrows, or the keyboard
function fallMove(d) { if (P?.mode === 'fall' && P.phase === 'play' && P.cur) { P.cur.slot = Math.max(0, Math.min(FALL.cols - 1, P.cur.slot + d)); sfx.place() } }
function fallTo(slot) { if (P?.mode === 'fall' && P.phase === 'play' && P.cur && slot >= 0) { P.cur.slot = slot; if (P.cur.y > landAt(slot)) P.cur.y = landAt(slot) - 0.02; sfx.place() } }
function fallDrop() { if (P?.mode === 'fall' && P.phase === 'play' && P.cur) P.cur.fast = true }
let fallPointer = null
function fallPointerDown(e) { if (P?.mode !== 'fall' || P.phase !== 'play') return; sfx.init(); fallPointer = { x: e.clientX, y: e.clientY } }
function fallPointerUp(e) {
  if (!fallPointer || P?.mode !== 'fall') return
  const dx = e.clientX - fallPointer.x, dy = e.clientY - fallPointer.y; fallPointer = null
  if (dy > 50 && dy > Math.abs(dx)) return fallDrop()   // a swipe down drops it
  if (Math.abs(dx) > 30) return fallMove(Math.sign(dx))
  const r = panCanvas.getBoundingClientRect()
  fallTo(Math.max(0, Math.min(FALL.cols - 1, Math.floor((e.clientX - r.left) / r.width * FALL.cols))))
}
document.addEventListener('keydown', e => {
  if (!panActive || P?.mode !== 'fall' || P.phase !== 'play') return
  if (e.key === 'ArrowLeft') { e.preventDefault(); fallMove(-1) }
  if (e.key === 'ArrowRight') { e.preventDefault(); fallMove(1) }
  if (e.key === 'ArrowDown' || e.key === ' ') { e.preventDefault(); fallDrop() }
})
function fallDraw(T) {
  const c = pctx, dpr = panCanvas.width / (panCanvas.clientWidth || 1), W = panCanvas.width / dpr, H = panCanvas.height / dpr
  const n = FALL.cols, cw = W / n, top = H * 0.09, tag = Math.round(Math.min(12, Math.max(9.5, cw * 0.25)))
  const floor = H - tag * 2 - 22, s = Math.min(cw / 36, (floor - top) / 5 / 70)   // small figures; the names below them
  const fs = s * 1.15   // the falling Roman god, a little bigger than the statues
  const fallSpan = floor - 4 - top - 30 * fs, yOf = () => floor
  const xOf = slot => cw * (slot + 0.5)
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H)
  c.save(); c.translate(P.shake ? (Math.random() - 0.5) * P.shake : 0, 0)
  for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#e9dfca' : '#f1e8d6'; c.fillRect(i * cw, 0, cw, H) }
  const sky = c.createLinearGradient(0, 0, 0, top); sky.addColorStop(0, '#9cc3e6'); sky.addColorStop(1, '#dbe9f4')
  c.fillStyle = sky; c.fillRect(0, 0, W, top)
  c.fillStyle = 'rgba(255, 255, 255, .95)'
  for (let i = 0; i < 6; i++) { const x = ((i * 97 + T * 6) % (W + 80)) - 40; c.beginPath(); c.ellipse(x, top * 0.8, 28, 10, 0, 0, TAU); c.fill() }
  // where the falling god will land, and (after a miss) where its twin is: the whole column
  const cur = P.cur
  const glowAt = (slot, rgba) => { c.fillStyle = rgba; c.fillRect(slot * cw + 1, top, cw - 2, H - top) }
  if (cur) glowAt(cur.slot, 'rgba(224, 166, 58, .22)')
  if (P.mark && P.mark.t > 0) glowAt(P.mark.slot, `rgba(127, 176, 105, ${0.5 * Math.min(1, P.mark.t)})`)
  // the row of Greek gods, and their names below, high and low in turn
  c.fillStyle = '#c9b48e'; c.fillRect(0, floor - 2, W, H - floor + 2); c.fillStyle = '#b39d76'; c.fillRect(0, floor - 2, W, 4)
  c.font = `800 ${tag}px Nunito, system-ui, sans-serif`; c.textAlign = 'center'
  // the names: two tiers, high for even places and low for odd; each tag as close under its god as the field and its
  // neighbours on the same tier allow
  const tags = Array.from({ length: n }, (_, slot) => { const name = gName(P.row[slot]).toUpperCase(); return { slot, name, w: c.measureText(name).width + 8, x: xOf(slot) } })
  for (const tier of [0, 1]) {
    const row = tags.filter(t => t.slot % 2 === tier)
    for (const t of row) t.x = Math.max(t.w / 2 + 3, Math.min(W - t.w / 2 - 3, t.x))
    for (let i = row.length - 2; i >= 0; i--) row[i].x = Math.min(row[i].x, row[i + 1].x - row[i + 1].w / 2 - 4 - row[i].w / 2)   // make room from the right
    for (let i = 1; i < row.length; i++) row[i].x = Math.max(row[i].x, row[i - 1].x + row[i - 1].w / 2 + 4 + row[i].w / 2)   // and from the left
  }
  for (let slot = 0; slot < n; slot++) {
    const x = xOf(slot), k = P.row[slot], t = tags[slot]
    const born = P.born[slot] >= 0 ? Math.min(1, (P.t - P.born[slot]) / 0.4) : 1
    if (!P.gods.some(g => g.slot === slot)) {
      c.save(); c.globalAlpha = born; c.translate(x, floor - 2); c.scale(s * (0.8 + 0.2 * born), s * (0.8 + 0.2 * born))
      drawDeity(c, k, T, true, { marble: true, plain: true, tag: false })
      c.restore()
    }
    const ty = floor + 6 + (slot % 2) * (tag + 8)
    c.globalAlpha = born
    c.strokeStyle = 'rgba(31, 52, 84, .5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, floor + 2); c.lineTo(t.x, ty); c.stroke()   // a thread from the god to its name
    c.fillStyle = 'rgba(31, 52, 84, .94)'; c.beginPath(); c.roundRect(t.x - t.w / 2, ty, t.w, tag + 5, 4); c.fill()
    c.fillStyle = '#ffffff'; c.fillText(t.name, t.x, ty + tag + 0.5)
    c.globalAlpha = 1
  }
  // the laurel flash where a twin landed
  for (const g of P.gods) {
    const x = xOf(g.slot), a = Math.min(1, g.t / 0.3), out = Math.max(0, (g.t - 0.5) / 0.4)
    c.save(); c.translate(x, yOf(g.slot) - 2); c.scale(s, s); c.globalAlpha = a * (1 - out)
    drawDeity(c, g.k, T, false, { name: rName(g.k), anim: 1 })
    c.strokeStyle = '#5f8a3a'; c.lineWidth = 3; c.beginPath(); c.arc(0, -30, 18 + g.t * 50, 0, TAU); c.stroke()
    c.fillStyle = '#7aa64a'; for (let j = 0; j < 10; j++) { const an = j * TAU / 10 + g.t * 2, rr2 = 18 + g.t * 50; c.beginPath(); c.ellipse(Math.cos(an) * rr2, -30 + Math.sin(an) * rr2, 4, 2, an, 0, TAU); c.fill() }
    c.restore()
  }
  // the falling Roman god
  if (cur) {
    const x = cw * (cur.x + 0.5), y = top + 30 * fs + cur.y * fallSpan, k = fs * (cur.boss ? 1.2 : 1)
    c.save(); c.translate(x, y); c.scale(k, k)
    if (cur.boss) { c.globalAlpha = 0.9; c.drawImage(glow('255, 210, 110'), -40, -86, 80, 80); c.globalAlpha = 1 }
    drawDeity(c, cur.k, T, false, { tag: false, anim: Math.sin(T * 8) > 0 ? 1 : 0 })
    c.restore()
    // its name under it, a little larger than the statues' names, and always inside the field
    const name = (cur.named || P.bossNamed ? rName(cur.k) : '?').toUpperCase()
    c.font = `800 ${tag + 2}px Nunito, system-ui, sans-serif`; c.textAlign = 'center'
    const w = c.measureText(name).width + 10, tx = Math.max(w / 2 + 3, Math.min(W - w / 2 - 3, x)), ty = y + 4
    c.fillStyle = 'rgba(142, 43, 34, .95)'; c.beginPath(); c.roundRect(tx - w / 2, ty, w, tag + 8, 5); c.fill()
    c.fillStyle = '#ffffff'; c.fillText(name, tx, ty + tag + 2.5)
  }
  for (const f of P.fx) {
    const x = xOf(f.slot), y = yOf(f.slot)
    if (f.kind === 'knock') {
      const p = 1 - f.t / 0.8
      c.save(); c.globalAlpha = Math.max(0, 1 - p); c.translate(x + f.dir * p * cw * 0.8, y - 40 * s - Math.sin(p * Math.PI) * 40); c.rotate(f.dir * p * 1.6); c.scale(s, s)
      drawDeity(c, f.k, T, false, { name: rName(f.k) }); c.restore()
    }
    if (f.kind === 'text') {
      c.globalAlpha = Math.min(1, f.t * 2); c.font = `900 ${Math.round(18 + 5 * s)}px Nunito, system-ui, sans-serif`; c.textAlign = 'center'
      c.lineWidth = 4; c.strokeStyle = '#1b1715'; c.fillStyle = '#f7d046'; const ty = y - 110 * s - (1.1 - f.t) * 30
      c.strokeText(f.text, x, ty); c.fillText(f.text, x, ty); c.globalAlpha = 1
    }
  }
  c.restore()
}

// ---------- mounting: one game inside a host element (its styles kept apart in a shadow root) ----------
const MARKUP = `<main class="game">
  <div class="tray" id="tray" aria-label="Your units. Drag one onto the field, or tap it and then tap a square."></div>
  <div class="field-wrap" id="wrap">
    <canvas id="field" aria-label="The battlefield: lanes in front of the Roman camp. The enemy marches down from the top."></canvas>
    <div class="deploy" id="deploy" hidden><p id="deploy-text"></p><button class="primary" id="begin">Begin the battle</button></div>
    <div class="overlay" id="overlay"></div>
  </div>
  <div class="side">
  <div class="status">
      <div class="rations" id="rations" aria-live="polite"><svg class="wheat" viewBox="0 0 20 20" aria-hidden="true"><g fill="#e0a63a"><ellipse cx="10" cy="4" rx="2.4" ry="3.6"/><ellipse cx="6.5" cy="8" rx="2.2" ry="3.3" transform="rotate(-30 6.5 8)"/><ellipse cx="13.5" cy="8" rx="2.2" ry="3.3" transform="rotate(30 13.5 8)"/><ellipse cx="7" cy="12.5" rx="2" ry="3" transform="rotate(-30 7 12.5)"/><ellipse cx="13" cy="12.5" rx="2" ry="3" transform="rotate(30 13 12.5)"/></g><path d="M10 6v13" stroke="#b8862a" stroke-width="1.6"/></svg><span id="count">100</span></div>
    <div class="hud-right">
      <button class="tool" id="dismiss" title="Send a soldier home (frees the square)">Dismiss</button>
      <button class="tool helper" id="medicus" hidden title="Tap, then tap a wounded soldier to heal him">✚ Medicus <b id="med-n"></b></button>
      <button class="tool helper" id="augur" hidden title="Once per battle: good omens make your soldiers fight harder">Augur</button>
    </div>
  </div>
  <div class="msg" id="banner" aria-live="polite"></div>
  <div class="controls">
    <div class="progress"><span class="label" id="level">Lake Regillus</span><div class="bar" id="bar"><div class="fill" id="fill"></div></div><span class="build" translate="no">build __HTL_BUILD__</span></div>
    <button class="tool" id="pause">Pause</button>
    <button class="tool" id="speed">1×</button>
    <button class="tool" id="guide">Guide</button>
    <button class="tool" id="sound">Sound</button>
  </div>
  </div>
</main>`
let host = null, sroot = null, mounted = false, opts = { mode: 'campaign' }
// ---------- language: English or Bulgarian. The Bulgarian strings come from strings.bg.json (added by the builds as
// window.HTL_BG); text is translated as it appears in the game's shadow root, and the gods' name tags on the canvas.
const HTL_BG = window.HTL_BG ?? {}
let LANG = 'en', langObserver = null
const bgYear = y => y.replace(/^c\. /, 'ок. ').replace(/AD (\d+)(–\d+)?/g, '$1$2 г. сл.н.е.').replace(/(\d+)(\/\d+)?\s*BC\b/g, '$1$2 г. пр.н.е.').replace(/^(\d+)(\/\d+)?$/, '$1$2 г.').replace(/(\d+)th century( BC)?/, (m, n, bc) => `${n} в.${bc ? ' пр.н.е.' : ''}`)
const bgName = n => HTL_BG[n] ?? n
const HTL_RE = [
  [/^Battle (\d+) of (\d+) · (.+)$/, (m, a, b, y) => `Битка ${a} от ${b} · ${bgYear(HTL_BG[y] ?? y)}`],
  [/^Bonus battle · (.+)$/, (m, y) => `Бонус битка · ${HTL_BG[y] ?? bgYear(y)}`],
  [/^(Victory|Defeat) · (.+)$/, (m, v, y) => `${v === 'Victory' ? 'Победа' : 'Поражение'} · ${HTL_BG[y] ?? bgYear(y)}`],
  [/^An enemy ship rams Octavian’s flagship! It can take (\d+) more hits\.$/, (m, n) => `Вражески кораб таранира флагмана на Октавиан! Може да понесе още ${n} удара.`],
  [/^A post on the earthen wall is silenced! \+(\d+) grain$/, (m, n) => `Пост на земния вал е заглушен! +${n} жито`],
  [/^Slingers shoot at anyone coming down their lane\. Cover all (\w+) lanes!$/, (m, n) => `Прашкарите стрелят по всеки, който слиза по тяхната линия. Покрийте всички ${({ three: 'три', four: 'четири', five: 'пет', six: 'шест', seven: 'седем', eight: 'осем', nine: 'девет' })[n] ?? n} линии!`],
  [/^Fire at the Temple! (\d+) more vanguards to set it ablaze\.$/, (m, n) => `Огън в Храма! Още ${n} от авангарда, за да пламне.`],
  [/^Reinforcements: (.+)$/, (m, list) => 'Подкрепления: ' + list.split(', ').map(x => { const [n, c] = x.split(' ×'); return bgName(n) + ' ×' + c }).join(', ')],
  [/^You held the line at (.+)$/, (m, b) => `Удържахте линията: ${bgName(b.replace(/^the /, 'The '))}`],
  [/^(Antony|Cleopatra)’s flagship turns to flee! Sink it before it escapes!$/, (m, who) => `Флагманът на ${(who === 'Antony' ? 'Антоний' : 'Клеопатра')} бяга! Потопете го, преди да се измъкне!`],
  [/^(Antony|Cleopatra) has escaped, as in history!$/, (m, who) => `${(who === 'Antony' ? 'Антоний' : 'Клеопатра')} се измъкна – като в историята!`],
  [/^(Antony|Cleopatra)’s flagship is sunk!$/, (m, who) => `Флагманът на ${(who === 'Antony' ? 'Антоний' : 'Клеопатра')} е потопен!`],
  [/^An enemy ship broke through and rammed Octavian’s flagship! \(−(\d+)\)$/, (m, n) => `Вражески кораб проби и таранира флагмана на Октавиан! (−${n})`],
  [/^(Antony|Cleopatra)’s flagship: $/, (m, who) => `Флагманът на ${(who === 'Antony' ? 'Антоний' : 'Клеопатра')}: `],
  [/^ · (Antony|Cleopatra)’s flagship: $/, (m, who) => ` · флагманът на ${(who === 'Antony' ? 'Антоний' : 'Клеопатра')}: `],
  [/^(sunk|escaped)$/, (m, w) => w === 'sunk' ? 'потопен' : 'избягал'],
  [/^(.+) broke into the camp$/, (m, e) => `${bgName(e[0].toLowerCase() + e.slice(1)) === e[0].toLowerCase() + e.slice(1) ? bgName(e) : bgName(e[0].toLowerCase() + e.slice(1))} нахлуха в лагера`],
  [/^(\d+) enemies fell and you lost (one soldier|(\d+) soldiers)\.$/, (m, a, x, b) => `Паднаха ${a} врагове, а вие загубихте ${b ? b + ' войници' : 'един войник'}.`],
  [/^(\d+) enemies fell before the line broke\.$/, 'Паднаха $1 врагове, преди линията да се пречупи.'],
  [/^(\d+) enemies fell before the line broke\. (.+)$/, (m, a, h) => `Паднаха ${a} врагове, преди линията да се пречупи. ${HTL_BG[h] ?? h}`],
  [/^(\d+) of 3 stars$/, '$1 от 3 звезди'],
  [/^New unit: (.+)\.$/, (m, u) => 'Нова част: ' + bgName(u) + '.'],
  [/^Next: (.+)$/, (m, b) => 'Следваща: ' + bgName(b)],
  [/^Blessed (\d+)s$/, 'Благословени $1 с'],
  [/^(\d+)s$/, '$1 с'],
  [/^(\d+) rations$/, '$1 дажби'],
  [/^Unit guide · (.+)$/, (m, b) => 'Ръководство · ' + bgName(b)],
  [/^(Back to battle|Close) ✕$/, (m, b) => (b === 'Close' ? 'Затвори' : 'Обратно към битката') + ' ✕'],
  [/^The augur reads the birds: the gods favour Rome! Your soldiers fight harder for (\d+) seconds\.$/, 'Авгурът разчита птиците: боговете са на страната на Рим! Войниците ви се бият по-силно $1 секунди.'],
  [/^(.+), costs (\d+) rations$/, (m, n, c) => `${bgName(n)}, струва ${c} дажби`],
  [/^(\d+) battles, from the Latin League to Attila, and a bonus contest of the gods\. Each battle brings a new enemy and a new Roman unit\.$/, '$1 битки – от Латинския съюз до Атила – и бонус състезание на боговете. Всяка битка носи нов враг и нова римска част.'],
  [/^Locked: win (.+) first$/, (m, b) => 'Заключено: първо спечелете ' + bgName(b.replace(/^the /, 'The '))],
  [/^(.+) · (.+)$/, (m, a, b) => (HTL_BG[a] || HTL_BG[b] || /\d/.test(a)) ? `${HTL_BG[a] ?? bgYear(a)} · ${HTL_BG[b] ?? bgName(b)}` : m],
  [/^It bounces off! Only (\w+) can stop (\w+)\.$/, (m, a, b) => `Отскача! Само ${bgName(a)} може да спре ${bgName(b)}.`],
  [/^The statue of (.+) burns! (\d+) to go\.$/, (m, a, b) => `Статуята на ${HTL_BG[a] ?? a} гори! Остават ${b}.`],
  [/^The statue of (.+) burns! Carthage falls\.$/, (m, a) => `Статуята на ${HTL_BG[a] ?? a} гори! Картаген пада.`],
  [/^(\w+)’s light passes through (\w+)! Only (\w+) can stop (\w+)\.$/, (m, a, b, c, d) => `Светлината на ${bgName(a)} минава през ${bgName(b)}! Само ${bgName(c)} може да спре ${bgName(d)}.`],
]
function trT(s) {
  if (LANG !== 'bg' || !s) return s
  const k = s.trim()
  if (!k || !/[A-Za-z]/.test(k)) return s
  let out = HTL_BG[k]
  if (out == null) for (const [re, to] of HTL_RE) if (re.test(k)) { out = k.replace(re, to); break }
  return out == null || out === k ? s : s.replace(k, out)
}
function trTree(root) {
  if (LANG !== 'bg') return
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  for (let n; (n = w.nextNode());) { if (n.parentNode?.nodeName === 'STYLE') continue; const t = trT(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t }
  for (const el of [root, ...(root.querySelectorAll?.('[title], [aria-label]') ?? [])]) if (el.getAttribute) for (const a of ['title', 'aria-label']) if (el.hasAttribute(a)) { const t = trT(el.getAttribute(a)); if (t !== el.getAttribute(a)) el.setAttribute(a, t) }
}
function watchLanguage() {
  langObserver?.disconnect()
  langObserver = new MutationObserver(ms => { if (LANG !== 'bg') return; for (const m of ms) for (const n of m.addedNodes) n.nodeType === 3 ? (n.nodeValue = trT(n.nodeValue)) : n.nodeType === 1 && trTree(n) })
  langObserver.observe(sroot, { childList: true, subtree: true })
  trTree(sroot)
}
const $ = id => sroot.getElementById(id)
function bindControls() {
  // a touch that starts near the screen's edge on the field or a card belongs to the game, not to the phone's swipe-back gesture
  // (which otherwise closes the page when you drag a soldier out of the leftmost lane); buttons near the edge still work
  sroot.addEventListener('touchstart', e => {
    const t = e.touches[0], edge = 32
    if (t && (t.clientX < edge || t.clientX > innerWidth - edge) && e.composedPath().some(n => n === canvas || n.classList?.contains('card'))) e.preventDefault()
  }, { passive: false })
  canvas.addEventListener('pointerdown', e => e.preventDefault())   // a press on the field is the player's: no text selection, no browser drag
  sroot.addEventListener('dragstart', e => e.preventDefault())   // nor the browser dragging a selection or picture across the screen
  canvas.addEventListener('pointerdown', e => {
    if (!G || (G.phase !== 'play' && G.phase !== 'deploy') || drag) return
    sfx.init()
    const c = cellAt(e.clientX, e.clientY); if (!c) return
    // an eques in the camp (his head reaches a little above it): drag him to another lane. He comes before grain, or a sack beside him would steal the press
    const fr = c.y / cell - APPROACH, onEq = LEVEL.midGate != null ? fr >= LEVEL.midGate - 0.1 && fr < LEVEL.midGate + 1 : fr >= ROWS - 0.2
    if (onEq && c.lane >= 0 && c.lane < COLS && G.equites[c.lane]?.state === 'ready') {
      equesDrag = { from: c.lane, x0: e.clientX, y0: e.clientY, moved: false }; canvas.setPointerCapture(e.pointerId); return
    }
    if (LEVEL.twoFronts && fr < 0.1 && c.lane >= 0 && c.lane < COLS && G.equitesTop[c.lane]?.state === 'ready') {   // a top eques (two fronts): he stands just above the inner wall
      equesDrag = { from: c.lane, x0: e.clientX, y0: e.clientY, moved: false, top: true }; canvas.setPointerCapture(e.pointerId); return
    }
    // then grain: it's the most urgent tap
    const d = G.drops.find(d => Math.hypot(d.x - c.x, d.y - c.y) < 26 * k + 8)
    if (d) return collect(d)
    if (!c.inGrid) return
    if (G.heal) {
      const u = unitAt(c.lane, c.row)
      if (u && u.hp < u.max && u.type !== 'caltrops' && u.type !== 'pigs') {
        u.hp = u.max; G.medicus--; G.medicusWait = MEDICUS.wait; G.heal = false; sfx.collect()
        G.fx.push({ kind: 'heal', x: lx(u.lane), y: ry(u.row + 0.5), t: 0.9 })
      } else sfx.deny()
      syncTray(); return
    }
    if (G.dismiss) { const u = unitAt(c.lane, c.row); if (u?.type === 'octavian') { sfx.deny(); announce('Octavian’s flagship stays in the battle!') } else if (u) { removeUnit(u, false); sfx.place() } G.dismiss = false; syncTray(); return }
    if (G.selected) { if (place(G.selected, c.lane, c.row)) select(null); return }
    if (LEVEL.aim && G.moveSel && G.units.includes(G.moveSel) && (UNITS[G.moveSel.type].reload || UNITS[G.moveSel.type].side)) {   // aiming: the tap was on an enemy ship?
      const at = [c.x / cell, c.y / cell - APPROACH], f = G.foes.filter(f => f.hp > 0 && dist(at, foePos(f)) < 0.75).sort((a, b) => dist(at, foePos(a)) - dist(at, foePos(b)))[0]
      if (f) {
        if (dist(unitPos(G.moveSel), foePos(f)) > aimRange(UNITS[G.moveSel.type])) { sfx.deny(); announce('Out of range: pick a ship inside the circle.') }
        else { G.moveSel.aim = f; sfx.place(); G.fx.push({ kind: 'ring', x: foeX(f), y: ry(f.y - 0.35), t: 0.4 }); G.moveSel = null }
        return
      }
    }
    const u = unitAt(c.lane, c.row)
    if (!u && G.moveSel && G.units.includes(G.moveSel)) { moveBand(G.moveSel, c.lane, c.row); G.moveSel = null; return }   // the second tap of tap-to-move
    if (!u) G.moveSel = null
    if (u && MOVABLE(u.type) && !u.travel) { moveDrag = { u, x0: e.clientX, y0: e.clientY, moved: false }; canvas.setPointerCapture(e.pointerId) }
  })
  $('dismiss').addEventListener('click', () => { if (G.phase !== 'play') return; G.dismiss = !G.dismiss; G.heal = false; G.selected = null; syncTray() })
  $('medicus').addEventListener('click', () => {
    if (G.phase !== 'play' || !G.medicus || G.medicusWait > 0) { sfx.deny(); return }
    G.heal = !G.heal; G.dismiss = false; G.selected = null; syncTray()
    if (G.heal) announce('Tap a wounded soldier to heal him.', false, 2000)
  })
  $('augur').addEventListener('click', () => {
    if (G.phase !== 'play' || !G.augur) { sfx.deny(); return }
    G.augur = 0; G.blessUntil = G.t + AUGUR.seconds; sfx.charge(); syncTray()
    announce(`The augur reads the birds: the gods favour Rome! Your soldiers fight harder for ${AUGUR.seconds} seconds.`, true, 3200)
  })
  $('speed').addEventListener('click', e => { G.speed = G.speed === 1 ? 2 : 1; e.currentTarget.textContent = G.speed + '×' })
  $('sound').addEventListener('click', e => { sfx.init(); sfx.on = !sfx.on; e.currentTarget.textContent = sfx.on ? 'Sound' : 'Muted'; e.currentTarget.classList.toggle('on', !sfx.on) })
  $('guide').addEventListener('click', () => { if (G.phase === 'play') showGuide() })
  $('begin').addEventListener('click', beginBattle)
  $('pause').addEventListener('click', () => {
    if (G.phase !== 'play') return
    G.phase = 'paused'
    showPanel(`<span class="eyebrow">Paused · ${LEVEL.name}</span><h2>Hold the Line</h2><p>${G.killed} enemies down, ${G.total - G.spawned} still to come.</p>
      <div class="row"><button class="primary" id="resume">Resume</button><button class="tool" id="map">Leave the battle</button></div>`,
      { resume: () => { overlay.hidden = true; G.phase = 'play'; last = performance.now() }, map: opts.mode === 'chapter' ? () => exit({ left: true }) : showMap })
  })

}
// the battle's own record goes back with the result: enemies down, soldiers lost, how long it took (the gods' games:
// points and mistakes)
function exit(result) {
  const cb = opts.onExit
  const stats = panActive ? (P ? { points: P.score, mistakes: P.mistakes } : {}) : G ? { killed: G.killed, lost: G.lost, secs: Math.round(G.t), breaks: G.charges } : {}
  unmount(); cb?.({ ...stats, ...result })
}
// opts: { mode: 'campaign' } (the standalone page: map, five battles, saved stars)
//    or { mode: 'chapter', level, score, onExit({ won, stars, left }) } (one battle with the army a chapter test earned)
function mount(el, o = {}) {
  unmount()
  host = el; opts = { mode: 'campaign', ...o }
  try { LANG = o.lang ?? (localStorage.getItem('ave-lang') === 'bg' ? 'bg' : 'en') } catch { LANG = o.lang ?? 'en' }
  sroot = host.shadowRoot ?? host.attachShadow({ mode: 'open' })
  sroot.innerHTML = `<style>${HTL_CSS}</style>` + MARKUP
  watchLanguage()
  canvas = $('field'); ctx = canvas.getContext('2d'); tray = $('tray'); overlay = $('overlay')
  shownCount = -1; mounted = true
  bindControls()
  history.pushState({ htl: true }, ''); window.addEventListener('popstate', onBackSwipe)   // a "back" swipe uses up this step instead of leaving the page
  window.addEventListener('resize', layout); WIDE.addEventListener?.('change', () => requestAnimationFrame(layout))
  panActive = false
  if (opts.mode === 'chapter' && LEVELS[opts.level]?.pantheon) { quizScore = opts.score; levelIndex = opts.level; LEVEL = LEVELS[opts.level]; return openPantheon() }
  if (opts.mode === 'chapter' && LEVELS[opts.level]?.land) { quizScore = opts.score; levelIndex = opts.level; LEVEL = LEVELS[opts.level]; return openLand() }
  if (opts.mode === 'chapter') { quizScore = opts.score; newGame(opts.level, opts.score); showBriefing(opts.level) }
  else { newGame(0); showMap() }
  last = performance.now(); requestAnimationFrame(frame)
}
function onBackSwipe() {   // the phone's back gesture fired: stay, put the step back, pause
  if (!mounted) return
  history.pushState({ htl: true }, '')
  if (panActive && P?.phase === 'play') panPause()
  else if (G?.phase === 'play') $('pause')?.click()
  announce(LANG === 'bg' ? 'Това беше жестът „назад“ на телефона: битката е на пауза. За изход използвайте „Напусни битката“.' : 'That was the phone’s “back” gesture: the battle is paused. To leave, use “Leave the battle”.', true, 4200)
}
function unmount() {
  if (!mounted) return
  window.removeEventListener('popstate', onBackSwipe)
  mounted = false; drag = null; moveDrag = null; equesDrag = null
  clearTimeout(bannerTimer); window.removeEventListener('resize', layout); window.removeEventListener('resize', panLayout); window.removeEventListener('resize', landLayout); panActive = false; landActive = false; P = null; LD = null
  sroot.innerHTML = ''
}
// the gods' drawings and texts, for the Pantheon in the Ave Caesar chronicle
const gods = { list: PAN_GODS, female: k => !!DEITY_LOOK[k]?.female, draw: (c, k, T, o = {}) => drawDeity(c, k, T, !!o.greek, o) }
return { mount, unmount, armyFor, LEVELS, gods, debug: { moveEques, moveUnit, moveBand, get P() { return P }, panStart, panDrop, panUpdate, fallStart, fallUpdate, fallTo, fallDrop, fallMove, openPantheon, PAN_GODS, get G() { return G }, showBriefing, win, lose, paintIcons, foeTypes, place, collect, update, startLevel, beginBattle, armyFor, showMap, LEVELS, UNITS, FOES, progress } }
})()
