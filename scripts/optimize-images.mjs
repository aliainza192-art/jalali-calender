import { mkdir, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const sourceDir = join(root, 'public', 'wallpapers');
const outputDir = join(sourceDir, 'optimized');
await mkdir(outputDir, { recursive: true });

const entries = await readdir(sourceDir, { withFileTypes: true });
let converted = 0;
for (const entry of entries) {
  if (!entry.isFile() || !/\.(jpe?g)$/i.test(entry.name)) continue;
  const input = join(sourceDir, entry.name);
  const output = join(outputDir, entry.name.replace(/\.(jpe?g)$/i, '.webp'));
  const inputStat = await stat(input);
  try {
    const outputStat = await stat(output);
    if (outputStat.mtimeMs >= inputStat.mtimeMs) continue;
  } catch {
    // Output does not exist yet; create it below.
  }
  await sharp(input)
    .rotate()
    .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 78, effort: 5 })
    .toFile(output);
  converted += 1;
}
console.log(`Optimized wallpapers: ${converted} converted; output: ${outputDir}`);
