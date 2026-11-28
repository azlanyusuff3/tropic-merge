// Adventure mode uses the existing Monster Match 8x8 engine and original sprite IDs.
// Pure functions are shared with browser code and deterministic Node regression tests.
export const TOTAL_LEVELS = 100;
export const ISLANDS = Object.freeze([
  { name: 'Sunlit Shores', theme: 'beach', guardian: 'Slimelet', image: '01-slimelet.webp' },
  { name: 'Bamboo Bluffs', theme: 'jungle', guardian: 'Groveling', image: '08-groveling.webp' },
  { name: 'Coral Coves', theme: 'coral', guardian: 'Tidalon', image: '09-tidalon.webp' },
  { name: 'Skywind Peaks', theme: 'sky', guardian: 'Puffling', image: '03-puffling.webp' },
  { name: 'Razor Reef', theme: 'reef', guardian: 'Rockro', image: '05-rockro.webp' },
  { name: 'Ancient Stonewilds', theme: 'ancient', guardian: 'Infernodon', image: '11-infernodon.webp' },
  { name: 'Ironwreck Harbor', theme: 'harbor', guardian: 'Bubblo', image: '02-bubblo.webp' },
  { name: 'Shadowmist Isle', theme: 'shadow', guardian: 'Shadebub', image: '07-shadebub.webp' },
  { name: 'Abyssal Depths', theme: 'abyss', guardian: 'Frostbop', image: '06-frostbop.webp' },
  { name: 'Emberfall Caldera', theme: 'volcano', guardian: 'Lumiorb', image: '10-lumiorb.webp' }
]);
export const BASE_MONSTERS = Object.freeze([
  ['Slimelet', './assets/monsters/01-slimelet.webp'],
  ['Tidalon', './match/assets/tidalon-match.webp'],
  ['Puffling', './assets/monsters/03-puffling.webp'],
  ['Sproutiball', './assets/monsters/04-sproutiball.webp'],
  ['Rockro', './assets/monsters/05-rockro.webp'],
  ['Frostbop', './match/assets/frostbop-match.webp']
]);
export const EVOLVED_MONSTERS = Object.freeze([
  ['Groveling', './assets/monsters/08-groveling.webp'],
  ['Bubblo', './assets/monsters/02-bubblo.webp'],
  ['Shadebub', './assets/monsters/07-shadebub.webp'],
  ['Lumiorb', './assets/monsters/10-lumiorb.webp'],
  ['Infernodon', './assets/monsters/11-infernodon.webp']
]);
const clamp = (value, min, max) => Math.min(max, Math.max(min, Number.isFinite(Number(value)) ? Math.floor(Number(value)) : min));
const random = seed => {
  let n = seed >>> 0;
  return () => {
    n = (n + 0x6d2b79f5) | 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
// ---------------------------------------------------------------------------------------------
// v20 ISLAND MECHANICS. Obstacles sit on board SQUARES (not on monsters), so the 8x8 engine is
// untouched. A clear ON a square (or NEXT to it, for ice/fog) chips the obstacle.
//   ice   : 1 hit, on or next to it. Locks the monster under it (can't be swiped).
//   thick : 2 hits, on or next to it. Locks.
//   mud   : 1 hit, only a clear ON it. Locks. In mud levels it spreads when you ignore it.
//   cage  : 1 hit, only a clear ON it. Locks. Breaking it rescues a baby monster.
//   fog   : 1 hit, on or next to it. Hides the monster underneath (does not lock).
// ---------------------------------------------------------------------------------------------
export const COVER_INFO = Object.freeze({
  ice:   { name: 'Ice', icon: '🧊', hp: 1, near: true,  locks: true },
  thick: { name: 'Thick ice', icon: '🧊', hp: 2, near: true,  locks: true },
  mud:   { name: 'Mud', icon: '🟤', hp: 1, near: false, locks: true },
  cage:  { name: 'Baby cage', icon: '🐣', hp: 1, near: false, locks: true },
  fog:   { name: 'Fog', icon: '☁️', hp: 1, near: true,  locks: false }
});
const ISLAND_MECHANICS = [[], ['cage'], ['ice'], ['fog', 'cage'], ['thick', 'ice'], ['mud'], ['cage', 'ice', 'mud'], ['fog', 'thick', 'mud'], ['thick', 'cage', 'mud'], ['thick', 'mud', 'fog', 'cage']];
const NEW_MECHANIC_TIPS = {
  cage: 'New! Baby monsters are trapped in cages. Match ON a cage to set the baby free.',
  ice: 'New! Ice locks a monster in place. Match on or next to it to melt the ice.',
  fog: 'New! Fog hides monsters. Match on or next to it to blow it away.',
  thick: 'New! Thick ice needs two hits to break.',
  mud: 'New! Mud spreads every turn you leave it alone. Match right ON it to clean it!'
};
// What each island Guardian throws at you every few moves.
const BOSS_ATTACKS = [
  { cover: 'mud', count: 2, text: 'splats slime on the board!' },
  { cover: 'cage', count: 2, text: 'traps monsters in vines!' },
  { cover: 'fog', count: 4, text: 'sprays a cloud of mist!' },
  { cover: 'fog', count: 5, text: 'blows a puffy cloud!' },
  { cover: 'ice', count: 3, text: 'throws ice rocks!' },
  { cover: 'mud', count: 3, text: 'erupts with hot mud!' },
  { cover: 'cage', count: 3, text: 'locks monsters in bubble cages!' },
  { cover: 'fog', count: 6, text: 'covers the board in shadow!' },
  { cover: 'thick', count: 3, text: 'freezes the board solid!' },
  { cover: 'mix', count: 4, text: 'unleashes holy chaos!' }
];
export const COVER_VERSION = 3;
const keyOf = (r, c) => r * 8 + c;
const near = (key, r, c) => Math.abs(Math.floor(key / 8) - r) + Math.abs(key % 8 - c) <= 1;
function shuffled(list, rng) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
export function levelCoverLayout(level) {
  const rng = random(level.id * 619 + 81), cover = {};
  const spots = [];
  for (let r = 1; r < 8; r++) for (let c = 0; c < 8; c++) spots.push(keyOf(r, c));
  const order = shuffled(spots, rng);
  let i = 0;
  for (const [type, count] of Object.entries(level.covers || {})) {
    for (let n = 0; n < count && i < order.length; n++, i++) cover[order[i]] = { t: type, hp: COVER_INFO[type].hp };
  }
  return cover;
}
export function lockedKeys(run) {
  return new Set(Object.entries(run?.cover || {}).filter(([, v]) => COVER_INFO[v.t]?.locks).map(([k]) => Number(k)));
}
export function getLevel(id) {
  const n = clamp(id, 1, TOTAL_LEVELS);
  const island = Math.floor((n - 1) / 10);
  const chapter = island + 1;
  const within = (n - 1) % 10 + 1;
  const boss = within === 10;
  const mechs = ISLAND_MECHANICS[island];
  const mech = mechs.length ? mechs[(within - 1) % mechs.length] : null;
  const kinds = n < 4 ? [((n + 4) * 3) % 6] : [(n + island) % 6, (n + island + 3) % 6];
  const pattern = within % 3; // 1: collect, 2: clear obstacles, 0: rescue / score
  const objectives = [];
  const covers = {};
  let moves = boss ? 28 + Math.floor(island / 2) : 23 + Math.floor(island / 2) + (within > 6 ? 2 : 0);
  const collectCount = (n < 4 ? 9 : 7 + Math.floor(island / 2) + (within % 4));
  const amount = type => ({ ice: 6 + Math.floor(island / 2), thick: 4 + Math.floor(island / 3), mud: 3 + Math.floor(island / 4), cage: 3 + Math.floor(island / 3), fog: 7 + Math.floor(island / 2) })[type];
  if (boss) objectives.push({ type: 'boss' });
  else if (!mech) {
    if (pattern === 0 && n > 3) objectives.push({ type: 'score', count: 1800 + within * 160 });
    else kinds.slice(0, pattern === 2 ? 1 : 2).forEach((kind, index) => objectives.push({ type: 'collect', kind, count: collectCount + (pattern === 2 ? 4 : index) }));
  } else if (pattern === 1) {
    kinds.forEach((kind, index) => objectives.push({ type: 'collect', kind, count: collectCount + index }));
    covers[mech] = Math.max(3, Math.floor(amount(mech) * .6));
    if (mech === 'cage') objectives.push({ type: 'rescue', count: covers.cage });
  } else if (pattern === 2) {
    covers[mech] = amount(mech);
    objectives.push(mech === 'cage' ? { type: 'rescue', count: covers.cage } : { type: 'clear', cover: mech === 'thick' ? 'ice' : mech });
    objectives.push({ type: 'collect', kind: kinds[0], count: Math.max(6, collectCount - 3) });
    moves += 3;
  } else {
    covers.cage = amount('cage');
    if (mech !== 'cage') covers[mech] = Math.max(3, Math.floor(amount(mech) * .5));
    objectives.push({ type: 'rescue', count: covers.cage });
    moves += 2;
  }
  if (covers.mud) moves += 3;
  const firstOfIsland = !boss && mech && ISLAND_MECHANICS.slice(0, island).every(list => !list.includes(mech)) &&
    Array.from({ length: within - 1 }, (_, k) => mechs[k % mechs.length]).every(m => m !== mech);
  return Object.freeze({
    id: n, island, chapter, within, boss, moves,
    objectives: Object.freeze(objectives.map(o => Object.freeze(o))),
    goals: objectives.filter(o => o.type === 'collect'),
    covers: Object.freeze(covers),
    mudSpreads: !boss && !!covers.mud,
    tip: firstOfIsland ? NEW_MECHANIC_TIPS[mech] : '',
    bossHp: boss ? 78 + island * 7 : 0,
    bossAttack: boss ? BOSS_ATTACKS[island] : null,
    title: boss ? ISLANDS[island].guardian + ' Guardian' : 'Level ' + n
  });
}
export const LEVELS = Object.freeze(Array.from({ length: TOTAL_LEVELS }, (_, i) => getLevel(i + 1)));
export function freshProgress() {
  return { version: 2, unlocked: 1, stars: {}, bestScores: {}, active: null };
}
// User-owned Classic saves are never read from, or written to, this structure.
export function readProgress(raw) {
  const next = freshProgress();
  if (!raw || raw.version !== 2 || typeof raw !== 'object') return next;
  next.unlocked = clamp(raw.unlocked, 1, TOTAL_LEVELS);
  for (let i = 1; i <= TOTAL_LEVELS; i++) {
    if (i < next.unlocked || i === TOTAL_LEVELS) {
      const star = clamp(raw.stars?.[i], 0, 3);
      if (star) next.stars[i] = star;
    }
    const best = clamp(raw.bestScores?.[i], 0, 999999999);
    if (best) next.bestScores[i] = best;
  }
  // Runs saved before v20 obstacles restart cleanly instead of loading with the wrong rules.
  if (raw.active && raw.active.cv === COVER_VERSION && Number.isInteger(raw.active.level) && raw.active.level >= 1 &&
      raw.active.level <= next.unlocked && raw.active.level <= TOTAL_LEVELS) next.active = raw.active;
  return next;
}
export function beginLevel(id, board) {
  const level = getLevel(id);
  return {
    cv: COVER_VERSION,
    level: level.id,
    game: { board, score: 0, best: 0, matches: 0, moves: 0 },
    counts: Array(6).fill(0),
    cover: levelCoverLayout(level),
    rescued: 0,
    bossDamage: 0,
    status: 'playing'
  };
}
// Count actual disappeared tiles, not raw run lengths. Powered tiles and chains
// count once; upgraded anchor tiles are not incorrectly counted as removed.
// coverSteps[i] = obstacles after stage i, so the board can show them breaking stage by stage.
export function applyLevelMove(level, run, result) {
  const counts = Array.from({ length: 6 }, (_, i) => clamp(run.counts?.[i], 0, 999999));
  const cover = Object.fromEntries(Object.entries(run.cover || {}).map(([k, v]) => [k, { ...v }]));
  let bossDamage = clamp(run.bossDamage, 0, 999999), rescued = clamp(run.rescued, 0, 999), mudCleared = 0, broken = 0;
  let before = result.swapped;
  const coverSteps = [];
  for (const stage of result.stages || []) {
    const hit = new Set();
    for (const [r, c] of stage.clear) {
      const tile = before?.[r]?.[c];
      if (tile && Number.isInteger(tile.kind) && tile.kind >= 0 && tile.kind < 6) counts[tile.kind]++;
      for (const k of Object.keys(cover)) {
        const key = Number(k), info = COVER_INFO[cover[k].t];
        if (key === keyOf(r, c) || (info.near && near(key, r, c))) hit.add(k);
      }
      if (level.boss) bossDamage++;
    }
    for (const k of hit) {
      const v = cover[k]; v.hp--;
      if (v.hp <= 0) { if (v.t === 'cage') rescued++; if (v.t === 'mud') mudCleared++; delete cover[k]; broken++; if (level.boss) bossDamage += 2; }
    }
    if (level.boss) {
      bossDamage += (stage.effects || []).filter(effect => effect.type === 'evolved').length * 9;
      bossDamage += (stage.effects || []).filter(effect => effect.type === 'mega').length * 18;
      bossDamage += (stage.created || []).filter(tile => tile.special === 'evolved').reduce((n, tile) => n + (tile.rank || 1) * 3, 0);
    }
    coverSteps.push(Object.fromEntries(Object.entries(cover).map(([k, v]) => [k, { ...v }])));
    before = stage.afterFall;
  }
  return { ...run, counts, cover, rescued, bossDamage, coverSteps, mudCleared, broken };
}
export function bossAttackIn(level, run, movesUsed) {
  if (!level.boss) return 0;
  const every = (run.bossDamage || 0) * 2 >= level.bossHp ? 2 : 3;
  return every - (movesUsed % every);
}
// After a move: mud creeps, and Guardians strike back. Deterministic per level + move number.
export function afterMove(level, run, movesUsed) {
  const { coverSteps, mudCleared, broken, ...clean } = run;
  const cover = { ...clean.cover }, events = [];
  const rng = random(level.id * 7919 + movesUsed * 131 + 7);
  const free = () => shuffled(Array.from({ length: 64 }, (_, k) => k).filter(k => !cover[k]), rng);
  if (level.mudSpreads && !mudCleared) {
    const muds = Object.keys(cover).filter(k => cover[k].t === 'mud').map(Number);
    const targets = shuffled(muds, rng).flatMap(k => [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([dr, dc]) => [Math.floor(k / 8) + dr, k % 8 + dc]))
      .filter(([r, c]) => r >= 0 && r < 8 && c >= 0 && c < 8 && !cover[keyOf(r, c)]);
    if (targets.length) { const k = keyOf(...targets[0]); cover[k] = { t: 'mud', hp: 1 }; events.push({ type: 'spread', keys: [k] }); }
  }
  if (level.boss && movesUsed > 0 && (clean.bossDamage || 0) < level.bossHp) {
    const every = (clean.bossDamage || 0) * 2 >= level.bossHp ? 2 : 3;
    if (movesUsed % every === 0) {
      const attack = level.bossAttack, keys = free().slice(0, attack.count);
      const mix = ['ice', 'mud', 'fog', 'cage'];
      keys.forEach((k, i) => { const t = attack.cover === 'mix' ? mix[i % mix.length] : attack.cover; cover[k] = { t, hp: COVER_INFO[t].hp }; });
      if (keys.length) events.push({ type: 'attack', keys, cover: attack.cover, text: ISLANDS[level.island].guardian + ' ' + attack.text });
    }
  }
  return { run: { ...clean, cover }, events };
}
export function coverLeft(run, type) {
  return Object.values(run.cover || {}).filter(v => type === 'ice' ? (v.t === 'ice' || v.t === 'thick') : v.t === type).length;
}
export function objectiveStatus(level, run, score = 0) {
  return level.objectives.map(o => {
    if (o.type === 'collect') { const have = Math.min(o.count, run.counts?.[o.kind] || 0); return { ...o, have, done: have >= o.count }; }
    if (o.type === 'rescue') { const have = Math.min(o.count, run.rescued || 0); return { ...o, have, done: have >= o.count }; }
    if (o.type === 'clear') { const left = coverLeft(run, o.cover); return { ...o, left, done: left === 0 }; }
    if (o.type === 'score') return { ...o, have: Math.min(o.count, score), done: score >= o.count };
    if (o.type === 'boss') { const hp = Math.max(0, level.bossHp - (run.bossDamage || 0)); return { ...o, hp, done: hp === 0 }; }
    return { ...o, done: true };
  });
}
export function isLevelWon(level, run, score = run?.game?.score || 0) {
  return objectiveStatus(level, run, score).every(o => o.done);
}
export function starsFor(level, movesUsed) {
  const left = Math.max(0, level.moves - movesUsed);
  return left >= Math.ceil(level.moves * .3) ? 3 : left >= Math.ceil(level.moves * .12) ? 2 : 1;
}
export function recordVictory(progress, level, score, movesUsed) {
  const stars = starsFor(level, movesUsed);
  return {
    ...progress,
    unlocked: Math.max(progress.unlocked, Math.min(TOTAL_LEVELS, level.id + 1)),
    stars: { ...progress.stars, [level.id]: Math.max(progress.stars?.[level.id] || 0, stars) },
    bestScores: { ...progress.bestScores, [level.id]: Math.max(progress.bestScores?.[level.id] || 0, score) }
  };
}
export function totalStars(progress) {
  return Object.values(progress.stars || {}).reduce((n, x) => n + clamp(x, 0, 3), 0);
}
