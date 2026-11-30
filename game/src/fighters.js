// Ember Clash v3 — the two fighters and their move data.
// ROKA is big, broad and orange-red, with flame horns; NIXA is slim, pale blue
// and white, with an ice crown. Their silhouettes, colours and specials differ
// on purpose, so the match-up reads at a glance even when shrunk. Punch is
// fast and short; kick is slower, longer and hits harder.
export const FIGHTER_DEFS = {
  roka: {
    id: 'roka',
    name: 'ROKA',
    title: 'Flame Horn',
    color: '#ff6a1a',
    dark: '#b3270e',
    light: '#ffb347',
    accent: '#ffd23e',
    skin: '#e86a2a',
    width: 86,
    height: 152,
    punch: { damage: 8, range: 84, duration: 0.3, startup: 0.09, meter: 20, knock: 260 },
    kick: { damage: 12, range: 102, duration: 0.4, startup: 0.13, meter: 30, knock: 390 },
    special: { kind: 'fireball', label: 'FIREBALL', damage: 18, speed: 470, color: '#ff7a1a', slow: 0 },
  },
  nixa: {
    id: 'nixa',
    name: 'NIXA',
    title: 'Ice Crown',
    color: '#4fc3ff',
    dark: '#1d5fd6',
    light: '#cfeeff',
    accent: '#8ef1ff',
    skin: '#7ec8f2',
    width: 64,
    height: 144,
    punch: { damage: 8, range: 78, duration: 0.28, startup: 0.08, meter: 20, knock: 250 },
    kick: { damage: 12, range: 96, duration: 0.38, startup: 0.12, meter: 30, knock: 370 },
    special: { kind: 'iceblast', label: 'ICE BLAST', damage: 14, speed: 640, color: '#7fe3ff', slow: 0.8 },
  },
};

/** Build one fighter's live state from its definition. `x` is its left edge. */
export function createFighter(defId, x, facing) {
  const def = FIGHTER_DEFS[defId];
  return {
    def,
    id: def.id,
    name: def.name,
    x,
    y: 0,
    vx: 0,
    vy: 0,
    width: def.width,
    height: def.height,
    hp: 100,
    maxHp: 100,
    facing,
    state: 'idle',
    attack: null,
    blocking: false,
    onGround: true,
    meter: 0,
    combo: 0,
    comboTimer: 0,
    slowTimer: 0,
    hitTimer: 0,
    flashTimer: 0,
    walkPhase: 0,
    wins: 0,
  };
}

/** The body rectangle a hitbox or a projectile is tested against. */
export function bodyRect(fighter) {
  return { x: fighter.x, y: fighter.y, width: fighter.width, height: fighter.height };
}

/** True when two axis-aligned rectangles overlap. */
export function rectsOverlap(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}
