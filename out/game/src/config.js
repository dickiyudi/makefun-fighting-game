// Ember Clash — tuning constants and fighter identities.
// One place for every number the combat, physics and match rules share.

export const ARENA = {
  width: 1280,
  height: 720,
  floorY: 606,
  leftBound: 64,
  rightBound: 1216,
};

export const MATCH = {
  roundTimeSeconds: 60,
  roundsToWin: 2,
  maxRounds: 3,
  walkSpeed: 4.4,
  jumpVelocity: -13.5,
  gravity: 0.75,
  fighterRadius: 34,
};

// Each move: reach in pixels, damage, and its timing in frames at 60fps.
// Punch is quick and short; kick is slow, long and heavy. That is the match-up.
// Recovery is the punish window: a whiffed kick leaves you open twice as long.
export const MOVES = {
  punch: { range: 82, damage: 6, startup: 4, active: 5, recovery: 9, hitstun: 13, blockstun: 7, hitstop: 4, push: 4, blockPush: 2 },
  kick: { range: 118, damage: 11, startup: 9, active: 5, recovery: 16, hitstun: 20, blockstun: 10, hitstop: 7, push: 9, blockPush: 4 },
};

export const BLOCK_DAMAGE = 1;

export const FIGHTER_DEFS = {
  roka: {
    id: 'roka',
    name: 'ROKA',
    title: 'the Ember Ronin',
    primary: '#e8442e',
    secondary: '#ff9a3d',
    dark: '#7d1a10',
    skin: '#f2c184',
    accent: '#ffd166',
    homeX: 380,
  },
  nixa: {
    id: 'nixa',
    name: 'NIXA',
    title: 'the Storm Heron',
    primary: '#1fa8a0',
    secondary: '#6ee7d8',
    dark: '#0b4f4a',
    skin: '#e8d3ae',
    accent: '#a5f3fc',
    homeX: 900,
  },
};

export const CONTROLS = {
  p1: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', punch: 'KeyF', kick: 'KeyG' },
  p2: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', punch: 'KeyK', kick: 'KeyL' },
};
