import fs from 'node:fs';
import path from 'node:path';
import { packager } from '@electron/packager';

async function main() {
  const cwd = process.cwd();
  const outDir = path.resolve(cwd, 'release');
  const iconPath = path.resolve(cwd, 'build-assets', 'icon.ico');

  const baseOptions = {
    dir: cwd,
    out: outDir,
    name: 'No Checkpoints Grandpa',
    platform: 'win32',
    arch: 'x64',
    overwrite: true,
    asar: true,
    ignore: [
      /^\/src($|\/)/,
      /^\/scripts($|\/)/,
      /^\/release($|\/)/,
      /^\/node_modules($|\/)/,
      /^\/\.git($|\/)/,
      /^\/play\.bat$/,
      /^\/README\.md$/,
      /^\/tsconfig\.json$/,
      /^\/vite\.config\.ts$/,
      /^\/index\.html$/,
      /^\/package-lock\.json$/,
      /^\/electron\/README-PLAYER\.txt$/,
    ],
  };

  let appPaths;
  try {
    appPaths = await packager({
      ...baseOptions,
      icon: fs.existsSync(iconPath) ? iconPath : undefined,
    });
  } catch (err) {
    console.warn('Packaging with icon failed, retrying without exe icon:', err?.message ?? err);
    appPaths = await packager(baseOptions);
  }

  const playerReadme = path.resolve(cwd, 'electron', 'README-PLAYER.txt');
  for (const appPath of appPaths) {
    if (fs.existsSync(playerReadme)) {
      const destReadme = path.join(appPath, 'README.txt');
      fs.copyFileSync(playerReadme, destReadme);
      console.log(`COPIED: ${destReadme}`);
    }
    const exePath = path.join(appPath, 'No Checkpoints Grandpa.exe');
    if (fs.existsSync(exePath)) {
      const stat = fs.statSync(exePath);
      console.log(`SUCCESS: ${exePath} (${(stat.size / (1024 * 1024)).toFixed(1)} MB)`);
    } else {
      console.log(`PACKAGED: ${appPath}`);
    }
  }
}

main().catch((err) => {
  console.error('Packaging failed:', err);
  process.exit(1);
});
