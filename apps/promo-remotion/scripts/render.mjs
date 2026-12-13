import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';

const root = process.cwd();
const assetsDir = join(root, 'public', 'assets');
const hasAudio =
  existsSync(join(assetsDir, 'voice.mp3')) || existsSync(join(assetsDir, 'bgm.mp3'));

const args = [
  'render',
  'src/index.ts',
  'LalemaPromo',
  'out/lalema-promo.mp4',
  '--codec=h264',
  '--pixel-format=yuv420p'
];

if (!hasAudio) {
  args.push('--muted');
}

const result = spawnSync('remotion', args, {
  stdio: 'inherit',
  shell: process.platform === 'win32'
});

process.exit(result.status ?? 1);
