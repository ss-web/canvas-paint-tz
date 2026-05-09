export const CANVAS_CONFIG = {
  DEFAULT_WIDTH: 800,
  DEFAULT_HEIGHT: 600,
  STROKE_WIDTH: 2,
  STROKE_COLOR: '#000000',
} as const;

export const SOCKET_EVENTS = {
  JOIN_ROOM: 'join-room',
  LEAVE_ROOM: 'leave-room',
  STROKE: 'stroke',
  STROKE_RECEIVED: 'stroke-received',
  ROOM_JOINED: 'room-joined',
  PLAYER_JOINED: 'player-joined',
  PLAYER_LEFT: 'player-left',
  ROOM_FULL: 'room-full',
} as const;

export const LESSON_DIFFICULTY = {
  BEGINNER: 'beginner',
  INTERMEDIATE: 'intermediate',
  ADVANCED: 'advanced',
} as const;

export const MAX_PLAYERS_PER_ROOM = 4;
export const ML_VALIDATION_TIMEOUT = 100; // ms


