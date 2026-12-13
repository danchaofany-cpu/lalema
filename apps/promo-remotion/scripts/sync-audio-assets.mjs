import {existsSync, mkdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';

const root = process.cwd();
const assetsDir = join(root, 'public', 'assets');
const generatedDir = join(root, 'src', 'generated');
const outputFile = join(generatedDir, 'audioAssets.ts');

const audioAssets = {
  voice: existsSync(join(assetsDir, 'voice.mp3')),
  bgm: existsSync(join(assetsDir, 'bgm.mp3'))
};

mkdirSync(generatedDir, {recursive: true});
writeFileSync(
  outputFile,
  `export const audioAssets = ${JSON.stringify(audioAssets, null, 2)} as const;\n`
);
