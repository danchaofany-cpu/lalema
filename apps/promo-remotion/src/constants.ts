export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;
export const FPS = 30;
export const DURATION_IN_FRAMES = 30 * FPS;

export const COLORS = {
  background: '#F7F3EC',
  ink: '#1F2933',
  muted: '#66717C',
  softInk: '#4C5965',
  green: '#8DBD9F',
  greenDeep: '#5FA379',
  greenSoft: '#E1EFE7',
  cream: '#FFF3D8',
  creamDeep: '#F6D99E',
  blueSoft: '#E2EEF7',
  blueDeep: '#5F86A8',
  white: '#FFFFFF',
  coral: '#F6A58E',
  line: '#ECE7DE'
};

export const SCENES = [
  {start: 0, duration: 60},
  {start: 60, duration: 66},
  {start: 126, duration: 129},
  {start: 255, duration: 120},
  {start: 375, duration: 150},
  {start: 525, duration: 165},
  {start: 690, duration: 105},
  {start: 795, duration: 105}
] as const;

export const FONT_FAMILY =
  '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif';

export const asset = (fileName: string) => `assets/${fileName}`;
