// Ember Clash — shared tuning constants for the whole game.
// One file, one job: every number the fighters, arena and rules share lives here.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const FLOOR_Y = 596;
export const ARENA_LEFT = 60;
export const ARENA_RIGHT = 1220;
export const GRAVITY = 0.55;
export const WALK_SPEED = 4.6;
export const JUMP_SPEED = 13.5;
export const ROUND_TIME = 60;
export const ROUNDS_TO_WIN = 2;

// Punch: fast, short reach, small damage. Kick: slow, long reach, big damage.
export const PUNCH = { damage: 6, range: 78, startup: 4, active: 5, recover: 9, lunge: 7 };
export const KICK = { damage: 13, range: 108, startup: 9, active: 6, recover: 16, lunge: 9 };
export const BLOCK_PUSHBACK = 7;
export const HIT_PUSHBACK = 9;
export const HIT_STOP_MS = 70;
export const SHAKE_HARD = 9;
export const SHAKE_SOFT = 4;

// Announcement timing, in seconds: "ROUND n" shows, then "FIGHT!", then the fight runs.
export const ANNOUNCE_ROUND_SECONDS = 1.0;
export const ANNOUNCE_FIGHT_SECONDS = 0.7;
export const BETWEEN_ROUNDS_SECONDS = 2.0;
export const WINNER_HOLD_SECONDS = 2.2;

export const FIGHTER_DEFS = {
  roka: {
    id: 'roka',
    name: 'ROKA',
    title: 'Ember Brawler',
    body: '#e8542a',
    bodyDark: '#a32e12',
    glow: '#ffb347',
    accent: '#ff6a00',
    skin: '#f2a65a',
    glove: '#ff5722',
    pants: '#5c1a08',
    hpColor: '#ff5a1f',
    hpDark: '#7a1e00',
    element: 'fire',
  },
  nixa: {
    id: 'nixa',
    name: 'NIXA',
    title: 'Frost Duelist',
    body: '#3fa9e0',
    bodyDark: '#1b5f8a',
    glow: '#aee6ff',
    accent: '#38c6ff',
    skin: '#cfe9f7',
    glove: '#7fd4ff',
    pants: '#0e2f4d',
    hpColor: '#35b6ff',
    hpDark: '#0b4a73',
    element: 'ice',
  },
};
