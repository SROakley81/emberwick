// Everything tunable lives here: regions, stages, foes, classes, talents, loot.
const MIN = [0, 2, 3, 5, 7, 8, 10], MAJ = [0, 2, 4, 5, 7, 9, 11], DOR = [0, 2, 3, 5, 7, 9, 10], PHR = [0, 1, 3, 5, 7, 8, 10], PHD = [0, 1, 4, 5, 7, 8, 10];

const REGIONS = [
  { id: 'wood', name: 'Whisperwood', sky: ['#16264d', '#3f6f86', '#f4b97c'], body: ['#ffe9b0', .7, .34, 15], far: '#4c7c86', near: '#102f38', ground: '#7a5140', top: '#62b548', style: 'earth', plank: '#9a6a42', liquid: '#4aa8d8', bg: ['hills', 'pines', 'trunks'], weather: 'firefly', props: ['tree', 'fern', 'shroom', 'flower'], foes: ['slime', 'shroomling', 'bat', 'boar', 'sporeshot'], boss: 'thornhide', tune: { root: 60, scale: DOR, bpm: 104, seed: 4 },
    stages: [['Lantern Road', 'run'], ['Up the Old Oak', 'climb'], ['Night Ambush', 'waves']], boss_name: 'Thornhide\'s Hollow', lore: 'The first beacon went dark here. Something with tusks sleeps on the ashes.' },
  { id: 'fen', name: 'Drowned Fen', sky: ['#152b2c', '#4a7050', '#d3cd72'], body: ['#f3f0b0', .3, .3, 20], far: '#56764f', near: '#13281f', ground: '#57513a', top: '#93a83c', style: 'earth', plank: '#74683e', liquid: '#86c93a', toxic: 1, bg: ['mist', 'deadtrees', 'reeds'], weather: 'rain', props: ['deadtree', 'reed', 'shroom', 'lily'], foes: ['toad', 'gnat', 'bogman', 'shroomling', 'sporeshot'], boss: 'croak', tune: { root: 57, scale: MIN, bpm: 92, seed: 11 },
    stages: [['Stilt Walk', 'bog'], ['Sinking Trail', 'run'], ['The Gloam Gives Chase', 'chase']], boss_name: 'Mother Croak\'s Pool', lore: 'The water is green, and it is not friendly. Keep your boots dry.' },
  { id: 'mine', name: 'Glimmer Mines', sky: ['#0e0b22', '#1f1a48', '#2e4a7c'], far: '#34408a', near: '#0d0b22', ground: '#544c7d', top: '#59d6d8', style: 'rock', plank: '#8a5f42', liquid: '#3a5fd8', cave: 1, dark: .82, bg: ['crystals', 'stalac', 'beams'], weather: 'glint', props: ['crystal', 'crystal2', 'cart', 'lampost'], foes: ['bat', 'digger', 'shellback', 'slimeblue', 'bomber'], boss: 'shardback', tune: { root: 62, scale: PHR, bpm: 96, seed: 23 },
    stages: [['Lamplit Shaft', 'dark'], ['The Long Drop', 'drop'], ['Crystal Gallery', 'waves']], boss_name: 'The Shard Vault', lore: 'No sun has ever reached this place. Wick is the only light you have.' },
  { id: 'ruin', name: 'Sunscour Ruins', sky: ['#31508c', '#e8935a', '#ffe09a'], body: ['#fff6cf', .55, .42, 22], far: '#d98a5a', near: '#7a3f3a', ground: '#c48a4c', top: '#f2cf7e', style: 'block', plank: '#a8703c', liquid: '#d9b05c', bg: ['dunes', 'pyramids', 'columns'], weather: 'sand', props: ['cactus', 'pillar', 'skull', 'urn'], foes: ['scarab', 'mummy', 'vulture', 'digger', 'eyebeam'], boss: 'pharaoh', tune: { root: 64, scale: PHD, bpm: 108, seed: 31 },
    stages: [['Sandstorm Pass', 'run'], ['Stair of Kings', 'climb'], ['Tomb Gauntlet', 'waves']], boss_name: 'Court of the Beetle King', lore: 'The wind pushes back, and the dead still take attendance.' },
  { id: 'ice', name: 'Frostspine', sky: ['#1a2c60', '#5e95d1', '#e6f6ff'], body: ['#ffffff', .25, .28, 12], far: '#8fb8e0', near: '#27477d', ground: '#5b83b4', top: '#f6fcff', style: 'rock', plank: '#86a9cf', liquid: '#9be0ff', icy: 1, bg: ['peaks', 'pines', 'icicles'], weather: 'snow', props: ['snowpine', 'iceshard', 'snowman', 'rockp'], foes: ['wolf', 'frostlet', 'slimeice', 'yetling', 'bat'], boss: 'rimewyrm', tune: { root: 65, scale: MAJ, bpm: 88, seed: 42 },
    stages: [['Glasswalk', 'run'], ['Needle Ascent', 'climb'], ['Avalanche', 'chase']], boss_name: 'The Rime Throne', lore: 'Everything is slippery, including the wolves.' },
  { id: 'sea', name: 'Sunken Reach', sky: ['#1a86a0', '#0d5278', '#06213f'], far: '#1b7a92', near: '#062540', ground: '#4a6d86', top: '#ee8c7c', style: 'earth', plank: '#5f8a8a', liquid: '#3ab8d8', cave: 1, water: 1, bg: ['kelp', 'arches', 'corals'], weather: 'bubble', props: ['coral', 'coral2', 'kelpp', 'shell'], foes: ['piranha', 'jelly', 'urchin', 'crab', 'eel'], boss: 'lure', tune: { root: 62, scale: MAJ, bpm: 78, seed: 55 },
    stages: [['Kelp Descent', 'swim'], ['The Rising Tide', 'flood'], ['Blackwater Trench', 'swimdark']], boss_name: 'The Pale Light', lore: 'Hold your breath. Follow the light, unless it has teeth.' },
  { id: 'forge', name: 'The Cinder Pits', sky: ['#1b0a16', '#6a1a22', '#ff7a30'], far: '#8a2a26', near: '#1b0b14', ground: '#4c343c', top: '#a8553c', style: 'rock', plank: '#7a5550', liquid: '#ff8a1e', lava: 1, ember: 1, bg: ['volcano', 'chimneys', 'chains'], weather: 'ember', props: ['anvil', 'furnace', 'chainp', 'rockp'], foes: ['imp', 'slimefire', 'fiend', 'bomber', 'hound'], boss: 'titan', tune: { root: 57, scale: PHR, bpm: 122, seed: 64, drive: 1 },
    stages: [['Causeway of Sinners', 'bog'], ['The Burning Well', 'flood'], ['Black Mass', 'waves']], boss_name: 'Altar of Vorgath', lore: 'The demons came up through here. The hole never closed.' },
  { id: 'keep', name: 'Gloamkeep', sky: ['#0c0920', '#35215c', '#c25a7c'], body: ['#ffd9e0', .72, .24, 24], far: '#5a3a74', near: '#140c26', ground: '#4b4869', top: '#b0304e', style: 'brick', plank: '#7a5a6a', liquid: '#8a3ad8', toxic: 1, bg: ['clouds', 'towers', 'windows'], weather: 'gloam', props: ['candle', 'banner', 'statue', 'pillar'], foes: ['shade', 'skeleton', 'gargoyle', 'cultist', 'forgeknight'], boss: 'snuffer', tune: { root: 60, scale: MIN, bpm: 116, seed: 77, drive: 1 },
    stages: [['Broken Skybridge', 'sky'], ['Hall of Dead Candles', 'dark'], ['The Last Stair', 'climb']], boss_name: 'The Snuffer', lore: 'The archdemon sits where the high altar was. Go and take the light back.' },
];
const STAGES = [];
REGIONS.forEach((r, ri) => { r.stages.forEach(([name, mode], i) => STAGES.push({ name, mode, region: ri, i })); STAGES.push({ name: r.boss_name, mode: 'boss', region: ri, i: 3, boss: r.boss }); });
const MODE_HINT = {
  run: 'Reach the beacon', climb: 'Climb to the beacon', waves: 'Survive each ambush', bog: 'Don\'t touch the liquid', chase: 'Outrun the dark', dark: 'Stay close to Wick\'s light', drop: 'Find the way down', swim: 'Jump to swim up', swimdark: 'Follow the light', flood: 'Climb before it catches you', sky: 'Mind the gaps', boss: 'Defeat the guardian', vault: 'Off the map'
};

// ai, body size, hp, damage and speed multipliers
const FOES = {
  slime: { n: 'Slime', ai: 'hop', w: 14, h: 11, hp: 1, dmg: 1, spd: 60, art: ['blob', '#6fcf4a'] },
  slimeblue: { n: 'Gel', ai: 'hop', w: 14, h: 11, hp: 1.2, dmg: 1, spd: 70, art: ['blob', '#4a9be8'] },
  slimeice: { n: 'Slush', ai: 'hop', w: 14, h: 11, hp: 1.2, dmg: 1, spd: 80, art: ['blob', '#a8e4ff'] },
  slimefire: { n: 'Magmaw', ai: 'hop', w: 14, h: 11, hp: 1.3, dmg: 1.2, spd: 85, art: ['blob', '#ff7a2a'], trail: 1 },
  shroomling: { n: 'Shroomling', ai: 'walk', w: 13, h: 15, hp: 1.1, dmg: 1, spd: 34, art: ['shroom', '#d8483e'] },
  sporeshot: { n: 'Sporecaster', ai: 'shoot', w: 13, h: 15, hp: .9, dmg: .9, spd: 24, art: ['shroom', '#8a5ad0'], shot: 'spore' },
  bat: { n: 'Dusk Bat', ai: 'fly', w: 13, h: 10, hp: .6, dmg: .8, spd: 62, art: ['bat', '#5a4a86'] },
  gnat: { n: 'Fen Gnat', ai: 'dive', w: 12, h: 10, hp: .5, dmg: .8, spd: 150, art: ['bug', '#9ab84a'] },
  vulture: { n: 'Carrion Bird', ai: 'dive', w: 15, h: 11, hp: .9, dmg: 1, spd: 180, art: ['bat', '#8a4a3a'] },
  gargoyle: { n: 'Gargoyle', ai: 'dive', w: 16, h: 13, hp: 1.5, dmg: 1.2, spd: 200, art: ['bat', '#77779a'] },
  boar: { n: 'Tuskling', ai: 'charge', w: 18, h: 13, hp: 1.4, dmg: 1.2, spd: 190, art: ['beast', '#8a5a3c', 1] },
  wolf: { n: 'Frost Wolf', ai: 'charge', w: 19, h: 13, hp: 1.2, dmg: 1.2, spd: 235, art: ['beast', '#b9cfe6'] },
  hound: { n: 'Hellhound', ai: 'charge', w: 19, h: 13, hp: 1.3, dmg: 1.3, spd: 245, art: ['beast', '#5a2a2e'] },
  toad: { n: 'Mud Toad', ai: 'hop', w: 15, h: 12, hp: 1.3, dmg: 1, spd: 95, art: ['toad', '#7f9a3e'] },
  bogman: { n: 'Bog Walker', ai: 'walk', w: 14, h: 20, hp: 2.2, dmg: 1.3, spd: 26, art: ['man', '#56683a', '#39472a', 'none'] },
  digger: { n: 'Kobold Digger', ai: 'shoot', w: 12, h: 16, hp: 1, dmg: 1, spd: 34, art: ['man', '#c98a4a', '#6a4a7a', 'pick'], shot: 'pick' },
  shellback: { n: 'Shellback', ai: 'shield', w: 17, h: 12, hp: 1.8, dmg: 1.1, spd: 26, art: ['crab', '#5fc8d8'] },
  bomber: { n: 'Fusewick', ai: 'bomb', w: 12, h: 13, hp: .7, dmg: 1.8, spd: 80, art: ['bomb', '#3a3448'] },
  scarab: { n: 'Scarab', ai: 'charge', w: 15, h: 10, hp: 1, dmg: 1, spd: 200, art: ['crab', '#3a8a9a'] },
  mummy: { n: 'Mummy', ai: 'walk', w: 13, h: 20, hp: 2, dmg: 1.2, spd: 30, art: ['man', '#e0d0a4', '#c0a878', 'none'] },
  eyebeam: { n: 'Watcher', ai: 'turret', w: 14, h: 14, hp: 1.1, dmg: 1, spd: 0, art: ['eye', '#e8b84a'], shot: 'orb' },
  frostlet: { n: 'Frostlet', ai: 'flyshoot', w: 12, h: 14, hp: .8, dmg: .9, spd: 50, art: ['wisp', '#9fe6ff'], shot: 'ice' },
  yetling: { n: 'Yetling', ai: 'shoot', w: 15, h: 18, hp: 1.7, dmg: 1.2, spd: 32, art: ['man', '#e8f2fb', '#c6dbee', 'none'], shot: 'snow' },
  piranha: { n: 'Gnasher', ai: 'swim', w: 14, h: 10, hp: .8, dmg: 1, spd: 88, art: ['fish', '#e0604a'] },
  eel: { n: 'Volt Eel', ai: 'swim', w: 18, h: 9, hp: 1.1, dmg: 1.2, spd: 105, art: ['fish', '#e8d84a'] },
  jelly: { n: 'Moon Jelly', ai: 'jelly', w: 13, h: 14, hp: .9, dmg: 1.1, spd: 40, art: ['jelly', '#d88ae8'] },
  urchin: { n: 'Urchin', ai: 'turret', w: 13, h: 12, hp: 1.3, dmg: 1, spd: 0, art: ['urchin', '#6a4a9a'], shot: 'spine' },
  crab: { n: 'Reef Crab', ai: 'shield', w: 17, h: 12, hp: 1.7, dmg: 1.1, spd: 34, art: ['crab', '#f0763e'] },
  imp: { n: 'Imp', ai: 'flyshoot', w: 13, h: 14, hp: 1, dmg: 1, spd: 60, art: ['bat', '#e0503a'], shot: 'fire' },
  forgeknight: { n: 'Iron Warden', ai: 'shield', w: 14, h: 20, hp: 2.4, dmg: 1.4, spd: 34, art: ['man', '#8a90a4', '#50566c', 'sword'] },
  fiend: { n: 'Pit Fiend', ai: 'charge', w: 15, h: 21, hp: 2, dmg: 1.4, spd: 175, art: ['man', '#c2382e', '#5a1e2a', 'fork', 1] },
  shade: { n: 'Shade', ai: 'ghost', w: 13, h: 17, hp: 1.1, dmg: 1.2, spd: 54, art: ['ghost', '#6a5ab8'] },
  skeleton: { n: 'Bone Guard', ai: 'charge', w: 13, h: 19, hp: 1.5, dmg: 1.2, spd: 180, art: ['man', '#e6e0cc', '#8a8494', 'sword'] },
  cultist: { n: 'Fallen Priest', ai: 'shoot', w: 13, h: 19, hp: 1.3, dmg: 1.1, spd: 34, art: ['man', '#5a2a5a', '#3a1a48', 'staff'], shot: 'orb' },
};
const SHOTS = { // speed, radius, gravity, homing, colour
  spore: { v: 95, r: 4, c: '#c78af0', home: .6 }, pick: { v: 150, r: 4, g: 260, up: 130, c: '#d8d8e0' }, orb: { v: 105, r: 4, c: '#ff5a8a' }, ice: { v: 130, r: 4, c: '#a8ecff', chill: 1 }, snow: { v: 160, r: 5, g: 240, up: 130, c: '#ffffff', chill: 1 }, spine: { v: 125, r: 3, c: '#b08ae8', fan: 6 }, fire: { v: 125, r: 4, c: '#ff8a2a', burn: 1 },
  spit: { v: 130, r: 5, g: 160, up: 110, c: '#b8e04a' }, shard: { v: 170, r: 4, c: '#7af0f0' }, dark: { v: 100, r: 5, c: '#a86af0', home: .5 }
};
const BOSSES = {
  thornhide: { n: 'Thornhide', sub: 'the root-eater', w: 40, h: 30, hp: 26, spd: 55, moves: ['charge', 'leap', 'rain', 'summon'], shot: 'spore', add: 'slime', c: '#7a4a34' },
  croak: { n: 'Mother Croak', sub: 'who swallowed the beacon', w: 44, h: 34, hp: 29, spd: 40, moves: ['leap', 'fan', 'summon', 'leap', 'rain'], shot: 'spit', add: 'gnat', c: '#6f8f3a' },
  shardback: { n: 'Shardback', sub: 'the walking vault', w: 40, h: 42, hp: 34, spd: 34, moves: ['slam', 'rain', 'pillars', 'charge'], shot: 'shard', add: 'bat', c: '#6a64a8' },
  pharaoh: { n: 'Khet-Amun', sub: 'the beetle king', w: 38, h: 38, hp: 34, spd: 60, fly: 1, moves: ['fan', 'pillars', 'dive', 'summon'], shot: 'orb', add: 'scarab', c: '#d8a43a' },
  rimewyrm: { n: 'Rimewyrm', sub: 'the long winter', w: 30, h: 26, hp: 36, spd: 95, fly: 1, wyrm: 1, moves: ['dive', 'rain', 'fan', 'dive', 'pillars'], shot: 'ice', add: 'frostlet', c: '#8fd0f0' },
  lure: { n: 'The Pale Light', sub: 'do not follow it', w: 46, h: 36, hp: 38, spd: 60, fly: 1, moves: ['dive', 'fan', 'summon', 'orbs', 'dive'], shot: 'orb', add: 'piranha', c: '#3f5a86' },
  titan: { n: 'Vorgath', sub: 'demon lord of the pits', w: 42, h: 48, hp: 44, spd: 36, moves: ['slam', 'pillars', 'fan', 'leap', 'rain'], shot: 'fire', add: 'imp', c: '#5a4650' },
  snuffer: { n: 'The Snuffer', sub: 'archdemon who put out the sun', w: 34, h: 50, hp: 56, spd: 70, fly: 1, blink: 1, moves: ['fan', 'orbs', 'blink', 'dive', 'pillars', 'summon', 'rain'], shot: 'dark', add: 'shade', c: '#3a2a5a' },
};

// skills: [id, name, description, cooldown seconds, damage multiplier]; they unlock at the levels in SKILL_LV
const SKILL_LV = [1, 2, 4, 7, 10];
const CLASSES = {
  knight: { n: 'Knight', weapon: 'Sword', blurb: 'Tough and steady. Wades in with a three-hit sword chain.', bars: [5, 3, 2], hp: 1.3, spd: 1, col: ['#b9c4d8', '#d2413c'], atk: { kind: 'melee', t: .34, reach: 30, combo: [1, 1, 1.7] },
    skills: [['charge', 'Shield Rush', 'Barrel forward behind your shield, stunning whatever you hit.', 5, 2.2], ['whirl', 'Whirlwind', 'Spin for over a second, cutting everything around you.', 8, .8], ['blades', 'Heaven\'s Armoury', 'Six swords of light fall from the sky ahead of you.', 9, 1.5], ['banner', 'Oathbanner', 'Plant a banner. Standing near it heals you and burns demons.', 16, .5], ['sunfall', 'Sunfall', 'Leap up and crash down in rings of golden light.', 20, 6]], passive: ['Bulwark', '7% chance per rank to block a hit completely'] },
  ranger: { n: 'Ranger', weapon: 'Bow', blurb: 'Fights from a safe distance and never stops moving.', bars: [3, 3, 5], hp: 1, spd: 1.08, col: ['#4f9a4a', '#e0b04a'], atk: { kind: 'shot', t: .36, v: 330, shot: 'arrow', mul: .95 },
    skills: [['volley', 'Volley', 'Loose a fan of five arrows.', 4.5, 1.1], ['snare', 'Tumble Snare', 'Roll back and drop a bramble bloom that roots enemies.', 8, .7], ['falcons', 'Spirit Falcons', 'Three glowing falcons hunt down your enemies.', 9, 1.7], ['phoenix', 'Phoenix Arrow', 'A burning bird flies through everything in its path.', 11, 3], ['storm', 'Starfall', 'A hundred falling stars rain across the screen.', 20, 1]], passive: ['Long Shot', '+8% damage per rank to distant enemies'] },
  mage: { n: 'Mage', weapon: 'Staff', blurb: 'Fragile, but bends fire, frost and lightning.', bars: [2, 5, 4], hp: .82, spd: .97, col: ['#3d63c9', '#f2c24a'], atk: { kind: 'shot', t: .42, v: 230, shot: 'bolt', mul: 1.1, home: 2 },
    skills: [['fireball', 'Fireball', 'A slow orb that bursts and sets enemies alight.', 5, 2.8], ['nova', 'Frost Nova', 'A ring of ice flowers freezes everything close to you.', 9, 1.5], ['prism', 'Prism Ray', 'A rainbow beam that burns through the whole screen.', 10, .65], ['well', 'Star Well', 'A tiny galaxy that drags enemies into its heart.', 13, .7], ['thunder', 'Thunderhead', 'Lightning strikes every enemy in sight, again and again.', 20, 1.4]], passive: ['Echo', '10% chance per rank to cast a second bolt'] },
  rogue: { n: 'Rogue', weapon: 'Daggers', blurb: 'The fastest hands around. Lives on critical hits.', bars: [3, 4, 3], hp: .92, spd: 1.14, crit: .12, col: ['#4a4660', '#e8464e'], atk: { kind: 'melee', t: .2, reach: 24, combo: [.64, .64, .64, 1.05] },
    skills: [['knives', 'Fan of Knives', 'Throw poisoned knives in every direction.', 5, .9], ['step', 'Shadowstep', 'Appear behind the nearest enemy with a sure critical hit.', 6, 2.6], ['moon', 'Crescent Moons', 'Two spinning moons fly out and return to you.', 8, 1], ['smoke', 'Nightshade Cloud', 'A cloud of violet petals poisons all who breathe it.', 11, .4], ['cuts', 'Thousand Cuts', 'Vanish and carve through everything nearby.', 20, 1]], passive: ['Backstab', '+12% damage per rank when striking from behind'] },
  grave: { n: 'Gravekeeper', weapon: 'Scythe', blurb: 'Wide, slow swings. Raises the dead and drinks souls.', bars: [4, 4, 3], hp: 1.05, spd: .96, col: ['#6a4a8e', '#7ff0b0'], atk: { kind: 'melee', t: .46, reach: 38, combo: [1.35, 1.6] },
    skills: [['spear', 'Bone Spear', 'A spear of bone that passes through every enemy.', 4.5, 2], ['wisps', 'Soul Wisps', 'Six green souls circle out and seek the living.', 8, .85], ['raise', 'Raise Dead', 'Two skeletons claw up to fight for you.', 14, .8], ['hands', 'Grasping Graves', 'Spectral hands burst from the ground in a line.', 10, 1.4], ['harvest', 'Soul Harvest', 'Drag enemies in and drain their life.', 20, 1.1]], passive: ['Soul Feast', 'Kills heal 1% of your health per rank'] },
  priest: { n: 'Priest', weapon: 'Sceptre', blurb: 'Calls down holy light. Heals, shields and scorches demons.', bars: [3, 4, 4], hp: .98, spd: .98, col: ['#f3ead6', '#e8b23c'], atk: { kind: 'shot', t: .4, v: 250, shot: 'light', mul: 1.05, home: 1.4 },
    skills: [['smite', 'Smite', 'A pillar of light falls on the nearest enemies.', 4.5, 2.3], ['mend', 'Sanctuary', 'A stained-glass circle that heals you and wards off harm.', 13, .4], ['halo', 'Seraph Halo', 'A golden ring sweeps outward and back.', 8, 1.5], ['choir', 'Choir of Light', 'Beams leap from enemy to enemy in harmony.', 10, 1.8], ['wings', 'Angel Wings', 'Take flight on wings of light while feathers rain down.', 22, 1.1]], passive: ['Exorcist', '+8% damage per rank to demons, undead and bosses'] },
};
const TALENTS = { might: ['Might', '+6% damage', 10], vigor: ['Vigor', '+7% health', 10], quick: ['Quickness', '+3% attack and move speed', 8], keen: ['Keen Eye', '+3% critical chance', 8], focus: ['Focus', '-4% skill cooldowns', 8], luck: ['Fortune', '+8% gold and loot luck', 8], own: [null, null, 5] };

const RAR = [['Common', '#c9c3b4'], ['Magic', '#5aa9ff'], ['Rare', '#ffd23e'], ['Epic', '#d06bff'], ['Legendary', '#ff7a2e']];
const SLOTS = { weapon: 'Weapon', helm: 'Helm', armor: 'Armour', boots: 'Boots', ring: 'Ring', charm: 'Charm' };
const AFFIX = { // label, base value, growth per item level, percent?, slots (all when missing), prefix, suffix
  atk: ['damage', 6, .12, 1, null, 'Brutal', 'of Force'], hp: ['health', 6, .12, 1, null, 'Stout', 'of the Bear'], crit: ['critical chance', 4, .06, 1, null, 'Keen', 'of the Hawk'], cdmg: ['critical damage', 14, .3, 1, null, 'Savage', 'of Ruin'],
  aspd: ['attack speed', 5, .06, 1, ['weapon', 'ring', 'helm'], 'Swift', 'of Haste'], mspd: ['move speed', 5, .04, 1, ['boots', 'charm'], 'Fleet', 'of the Hare'], leech: ['of damage healed', 1, .03, 1, ['weapon', 'ring', 'charm'], 'Thirsty', 'of the Leech'], armor: ['armour', 8, .5, 0, ['helm', 'armor', 'boots'], 'Plated', 'of Stone'],
  cdr: ['faster skills', 5, .07, 1, ['helm', 'charm', 'ring'], 'Focused', 'of the Sage'], gold: ['gold found', 12, .3, 1, ['ring', 'charm', 'boots'], 'Gilded', 'of Greed'], thorns: ['damage reflected', 25, .8, 1, ['armor', 'helm'], 'Barbed', 'of Thorns'], regen: ['health each second', .4, .012, 1, ['armor', 'charm'], 'Mending', 'of Renewal'],
  burn: ['chance to burn', 12, .15, 1, ['weapon', 'ring'], 'Blazing', 'of Cinders'], chill: ['chance to chill', 12, .15, 1, ['weapon', 'ring'], 'Frozen', 'of Winter'], shock: ['chance to shock', 10, .13, 1, ['weapon', 'ring'], 'Crackling', 'of Storms'], poison: ['chance to poison', 12, .15, 1, ['weapon', 'ring'], 'Venomous', 'of the Adder'],
};
const BASES = {
  Sword: ['Shortsword', 'Longsword', 'Broadsword', 'Runeblade', 'Greatblade'], Bow: ['Shortbow', 'Hunting Bow', 'Longbow', 'Recurve Bow', 'Warbow'], Staff: ['Driftwood Staff', 'Oak Staff', 'Orb Staff', 'Runestaff', 'Archstaff'], Daggers: ['Shivs', 'Dirks', 'Stilettos', 'Kris Pair', 'Fangs'], Sceptre: ['Prayer Rod', 'Candle Rod', 'Censer', 'Sun Sceptre', 'Saint\'s Hand'], Scythe: ['Sickle', 'Reaping Hook', 'War Scythe', 'Bone Scythe', 'Soulreaper'],
  helm: ['Cap', 'Hood', 'Half Helm', 'Great Helm', 'Crown'], armor: ['Tunic', 'Leather Coat', 'Chainmail', 'Scale Coat', 'Plate'], boots: ['Sandals', 'Boots', 'Riding Boots', 'Greaves', 'Sabatons'], ring: ['Copper Ring', 'Silver Ring', 'Gold Ring', 'Jade Ring', 'Star Ring'], charm: ['Bone Charm', 'Glass Charm', 'Locket', 'Idol', 'Relic']
};
const LEGEND = {
  sunspitter: ['Sunspitter', 'weapon', 'Every third attack throws a wave of fire.'], stormcall: ['Stormcaller', 'weapon', 'Hits leap to two more enemies as lightning.'], widow: ['Widow\'s Kiss', 'weapon', 'Critical hits burst into poison.'], giant: ['Giantsbane', 'weapon', '+50% damage to bosses and champions.'], frostbrand: ['Winter\'s Edge', 'weapon', 'Killing an enemy sprays shards of ice.'],
  glass: ['The Glass Crown', 'helm', '+45% damage, but you have 25% less health.'], thirdeye: ['Oracle\'s Third Eye', 'helm', 'Skills always land critical hits.'], wyrmheart: ['Wyrmheart Mail', 'armor', 'Being hit freezes nearby enemies.'], phoenix: ['Phoenix Down', 'armor', 'Once per stage, rise again instead of dying.'], bramblecoat: ['Bramblecoat', 'armor', 'You are ringed by thorns that hurt anything close.'],
  hare: ['Boots of the Moon Hare', 'boots', 'Jump a third time in mid-air.'], comet: ['Comet Striders', 'boots', 'Your dash leaves a trail of fire.'], echo: ['Ring of Echoes', 'ring', '25% chance a skill has no cooldown.'], midas: ['The Midas Band', 'ring', 'Double gold, and picking it up heals you.'], blades: ['Twin Star Idol', 'charm', 'Two spirit blades circle you.'], wickheart: ['Wickheart', 'charm', 'Wick throws sparks at your enemies.'], hourglass: ['Broken Hourglass', 'charm', 'Dashing past danger slows time for a moment.']
};

// The faith of the lamp-lit lands. One patron at a time; offerings at any chapel raise their favour.
const GODS = {
  aurelle: { n: 'Aurelle', t: 'the Dawn Mother', c: '#ffc65a', d: 'health and slow healing', per: { hp: 5, regen: .15 }, boon: 'Dawn\'s Mercy: healing over time' },
  korrum: { n: 'Korrum', t: 'the Anvil Father', c: '#ff6a4a', d: 'damage and armour', per: { atk: 4, armor: 4 }, boon: 'Anvil\'s Weight: +30% damage' },
  nym: { n: 'Nym', t: 'the Quiet Moon', c: '#a99aff', d: 'critical hits and faster skills', per: { crit: 2, cdr: 3 }, boon: 'Moonlit: skills recharge twice as fast' },
  tithe: { n: 'Old Tithe', t: 'who counts the dead', c: '#7fe0a0', d: 'gold and life stolen from foes', per: { gold: 10, leech: .4 }, boon: 'Tithe\'s Cut: +100% gold and lifesteal' },
};
const TOWNS = [
  ['Candlebrook', 'Father Osric', ['They say the beacon went out in one breath.', 'My gran says demons hate a lit window.', 'You\'re off up the Lantern Road? Take a potion.']],
  ['Stiltmarket', 'Sister Wenna', ['Mind the third plank. And the fifth.', 'Mother Croak was a sweet little thing once. Then it whispered to her.', 'The green water sings at night. Don\'t sing back.']],
  ['Pickaxe Rest', 'Brother Dunstan', ['We dug too deep, then dug a bit more.', 'Down there the dark has a heartbeat.', 'Fusewicks run AT you. Everyone forgets that part.']],
  ['Saffron Gate', 'Mother Ishara', ['The dead king still holds court. Attendance is mandatory.', 'Sand in the bread again.', 'Old Tithe is popular here. We have many graves.']],
  ['Hearthhold', 'Father Bjarke', ['Shut the gate! You\'re letting the winter in.', 'Wolves don\'t howl here any more. They pray.', 'If the mountain growls, run left to right.']],
  ['Pearl Harrow', 'Sister Maren', ['The tide comes in and it does not go home.', 'If you see a kind light down there, swim away.', 'I sold my boots. Best day of my life.']],
  ['Last Mercy', 'Mother Calla', ['This was a pilgrim town, before the Pits opened.', 'The demons hold a mass at midnight. Backwards.', 'Holy light hurts them. So does a hammer.']],
  ['Vesper\'s End', 'The Last Priest', ['You can hear the Snuffer breathing from here.', 'I stopped praying. Then you lit seven beacons.', 'Bring back the morning, would you?']],
];
const ELIXIRS = { might: ['Elixir of Might', '+25% damage for the next stage', '#ff6a4a', { atk: 25 }], stone: ['Elixir of Stone', '+35% health for the next stage', '#b9a88a', { hp: 35 }], haste: ['Elixir of Haste', '+20% attack and move speed for the next stage', '#6ae0ff', { aspd: 20, mspd: 12 }], fortune: ['Elixir of Fortune', 'Better loot and +60% gold for the next stage', '#ffd23e', { gold: 60, luck: 50 }] };
const HOLY = new Set(['imp', 'hound', 'fiend', 'cultist', 'shade', 'skeleton', 'mummy', 'gargoyle', 'bogman', 'forgeknight']);

// Moral choices. Each region has one stranger on the road (second stage) and one verdict after its boss.
// Effects: soul (+ is grace, - is sin), gold (in stage-sized purses), item (rarity), potion, and lasting pct bonuses.
const CHOICES = [
  { who: 'A trapped imp', art: ['bat', '#e0503a'], text: 'A small demon is caught in a hunter\'s snare. It holds up a coin purse with a shaking claw. "Please. I only carry the letters."',
    good: ['Set it free', 'It bows, terribly confused, and presses a charm into your hand.', { soul: 12, item: 2, slot: 'charm' }], bad: ['Take the purse and leave it', 'The coins are warm. The crying stops before you are out of earshot.', { soul: -12, gold: 5 }] },
  { who: 'A fevered ferryman', art: ['man', '#c98a5a', '#4a5a6a', 'none'], text: '"I drank the green water. One potion, traveller, and I\'ll remember you to every saint I know."',
    good: ['Give him a potion', 'Colour comes back to his face. He gives you the boots he won\'t need for swimming.', { soul: 12, potion: -1, item: 2, slot: 'boots' }], bad: ['Take his boat money', 'He is too weak to stop you. You tell yourself he was dying anyway.', { soul: -14, gold: 7 }] },
  { who: 'A voice in the crystal', art: ['ghost', '#5fd6e0'], text: '"Break the stone and I will make you strong," it says. Behind it, faintly, you hear miners hammering on the wall for help.',
    good: ['Dig out the miners', 'Six of them, blinking at Wick like a sunrise. One gives you his ring.', { soul: 14, item: 3, slot: 'ring' }], bad: ['Break the crystal', 'Something cold moves in behind your eyes. The hammering stops.', { soul: -16, pct: { atk: 4 } }] },
  { who: 'A tomb robber', art: ['man', '#d8a07a', '#8a3a3a', 'pick'], text: '"Half for you, half for me, nobody tells the priests." He is holding a child\'s funeral mask.',
    good: ['Put the mask back', 'The tomb sighs. A blessing settles on your shoulders like warm sand.', { soul: 12, pct: { hp: 4 } }], bad: ['Take your half', 'Gold is gold. The mask looks at you all the way out.', { soul: -12, gold: 10 }] },
  { who: 'A deserter in the snow', art: ['man', '#e8c0a0', '#7a8a9a', 'sword'], text: 'He wears the Snuffer\'s mark, cut through with a knife. "They will kill me if I go back. Will you kill me if I don\'t?"',
    good: ['Give him your cloak', 'He weeps, then tells you where demon armour is thin.', { soul: 14, pct: { crit: 2 } }], bad: ['Collect the bounty', 'It is quick. The bounty is generous.', { soul: -16, gold: 12 }] },
  { who: 'A drowned bell', art: ['jelly', '#e8d08a'], text: 'Ring it, and the souls held under the bay go free. Keep it silent, and their strength could be yours.',
    good: ['Ring the bell', 'A thousand small lights rise past you to the surface.', { soul: 16, pct: { regen: .4 } }], bad: ['Drink the souls', 'They taste of salt and birthdays.', { soul: -18, pct: { leech: 1.2 } }] },
  { who: 'A demon at prayer', art: ['man', '#c2382e', '#5a1e2a', 'none', 1], text: 'She kneels at a broken altar to Aurelle. "Does your goddess hear us? Any of us?"',
    good: ['Kneel beside her', 'You say the words together. For a moment, the Pits are quiet.', { soul: 18, item: 3, slot: 'armor' }], bad: ['Strike while she kneels', 'She does not even turn around.', { soul: -20, item: 3, slot: 'weapon' }] },
  { who: 'Your own shadow', art: ['ghost', '#4a3a7a'], text: '"One light went out and the whole world begged for a master. Put the last beacon out with me. We would be kind."',
    good: ['Refuse', '"Then walk in front of me," it says, "where you can\'t see." You feel lighter.', { soul: 20, pct: { hp: 6 } }], bad: ['Take its hand', 'It fits you perfectly. It always did.', { soul: -22, pct: { atk: 6 } }] },
];
const VERDICT = { good: ['Cleanse', 'Burn the demon out and let the guardian rest. +3% health forever.', { soul: 10, pct: { hp: 3 } }], bad: ['Devour', 'Swallow the demon\'s ember whole. +3% damage forever.', { soul: -10, pct: { atk: 3 } }] };
const ENDINGS = {
  good: ['Morning', 'You set Wick on the high altar. The little flame looks back once, then climbs, and keeps climbing, until it is the sun. Every window in every town is open. Nobody lights a lamp that night, and nobody needs to.'],
  bad: ['The New Dark', 'You lift the snuffer from the ash. It weighs nothing. Wick gutters in your palm, and asks you, in a very small voice, whether you are cold. The throne is still warm. Below, one by one, the beacons kneel.'],
};
const soulName = s => s >= 60 ? 'Saint' : s >= 25 ? 'Virtuous' : s > -25 ? 'Untested' : s > -60 ? 'Corrupted' : 'Damned';

// The world branches: a region opens once any region leading to it has its beacon lit. Its level is fixed the first time you enter.
const ROADS = [[], [0], [0], [1, 2], [1, 2], [3, 4], [3, 4], [5, 6]];
// One pet waits in a cage on each region's third path.
const PETS = {
  fox: { n: 'Bramble', kind: 'Ember fox', region: 0, d: 'Bites at your heels\' enemies. +5% critical chance.', c: '#f0843a', atk: 'bite', mul: .55, cd: .8, bonus: { crit: 5 } },
  frog: { n: 'Dew', kind: 'Rain frog', region: 1, d: 'Spits poison from range. +8% health.', c: '#5ac86a', atk: 'shot', mul: .45, cd: 1.2, fx: { poison: 1 }, glow: '#9ae06a', bonus: { hp: 8 } },
  moth: { n: 'Lumen', kind: 'Glow moth', region: 2, fly: 1, d: 'Lights up dark places and shocks foes. +8% faster skills.', c: '#7ae8f0', atk: 'zap', mul: .5, cd: 1.3, bonus: { cdr: 8 } },
  cat: { n: 'Saffron', kind: 'Sand cat', region: 3, d: 'Quick claws and quicker paws. +30% gold.', c: '#e8c07a', atk: 'bite', mul: .4, cd: .5, bonus: { gold: 30 } },
  owl: { n: 'Flurry', kind: 'Snow owl', region: 4, fly: 1, d: 'Throws chilling feathers. +10% loot luck.', c: '#eef6ff', atk: 'shot', mul: .5, cd: 1.1, fx: { chill: 1 }, glow: '#bff2ff', bonus: { luck: 10 } },
  turtle: { n: 'Pebble', kind: 'Pearl turtle', region: 5, fly: 1, d: 'Swims through the air and heals you every few seconds.', c: '#58c0a8', atk: 'heal', mul: .04, cd: 7, bonus: { armor: 10 } },
  pup: { n: 'Cinder', kind: 'Hellpup', region: 6, d: 'A very good dog from a very bad place. Sets foes alight. +6% damage.', c: '#c2383a', atk: 'bite', mul: .6, cd: .8, fx: { burn: 1 }, bonus: { atk: 6 } },
  garg: { n: 'Grumble', kind: 'Little gargoyle', region: 7, fly: 1, d: 'Hurls bolts of holy light. +2% of damage healed.', c: '#9a9ac0', atk: 'shot', mul: .85, cd: 1.2, glow: '#ffe9a0', bonus: { leech: 2 } },
};
const petOf = r => Object.keys(PETS).find(k => PETS[k].region === r);
