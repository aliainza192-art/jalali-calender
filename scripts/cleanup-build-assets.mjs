import { readdir, unlink, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const dist = join(process.cwd(), 'dist');
const wallpaperDir = join(dist, 'wallpapers');
try {
  for (const name of await readdir(wallpaperDir)) {
    if (/\.(jpe?g)$/i.test(name)) await unlink(join(wallpaperDir, name));
  }
} catch {
  // No wallpaper output directory; nothing to clean.
}

// Make every lazy-loaded screen available offline after the first PWA install.
const assetsDir = join(dist, 'assets');
const generatedAssets = (await readdir(assetsDir))
  .filter((name) => /\.(js|css)$/i.test(name))
  .map((name) => `/assets/${name}`);
const swPath = join(dist, 'sw.js');
const sw = await readFile(swPath, 'utf8');
const marker = 'const CORE_ASSETS = [';
if (!sw.includes(marker)) throw new Error('Service worker core asset list was not found');
const injected = `const CORE_ASSETS = [
  ...${JSON.stringify(generatedAssets)},`;
const buildId = process.env.GITHUB_SHA?.slice(0, 12) || Date.now().toString(36);
const versionedSw = sw.replace(
  /const CACHE_NAME = 'jalali-calendar-[^']+';/,
  `const CACHE_NAME = 'jalali-calendar-${buildId}';`
).replace(marker, injected);
await writeFile(swPath, versionedSw, 'utf8');
console.log(`Removed source JPEGs from build and precached ${generatedAssets.length} app chunks.`);
