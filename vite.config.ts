import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';

const ICON_CANDIDATES = [
  'icon.png',
  'icon.svg',
  'icon.ico',
  'icon.webp',
  'favicon.ico',
  'favicon.png',
  'favicon.svg',
];

const LOGO_CANDIDATES = [
  'logo.png',
  'logo.svg',
  'logo.webp',
  'logo.jpg',
  'logo.jpeg',
];

const DEFAULT_PIXEL_FAVICON =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">' +
      '<rect width="16" height="16" fill="#06171b"/>' +
      '<rect x="4" y="2" width="8" height="12" fill="#1ff0dc"/>' +
      '<rect x="6" y="4" width="4" height="8" fill="#a8fff6"/>' +
      '<rect x="5" y="13" width="2" height="2" fill="#1ff0dc"/>' +
      '<rect x="10" y="14" width="1" height="1" fill="#1ff0dc"/>' +
      '<rect x="11" y="3" width="2" height="2" fill="#ff3b5c"/>' +
      '</svg>'
  );

function findPublicAsset(candidates: string[]): string | null {
  const publicDir = path.resolve(process.cwd(), 'public');
  for (const name of candidates) {
    if (fs.existsSync(path.join(publicDir, name))) {
      return `./${name}`;
    }
  }
  return null;
}

function brandingAssetsPlugin(): Plugin {
  return {
    name: 'branding-assets-plugin',
    transformIndexHtml(html) {
      const customIcon = findPublicAsset(ICON_CANDIDATES);
      const href = customIcon ?? DEFAULT_PIXEL_FAVICON;
      const tag = `<link rel="icon" href="${href}" />`;
      return html.replace('<!--FAVICON-->', tag);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [brandingAssetsPlugin()],
  define: {
    __BRAND_LOGO_URL__: JSON.stringify(findPublicAsset(LOGO_CANDIDATES)),
  },
  server: {
    host: true,
    port: 5173,
    strictPort: false,
    watch: {
      ignored: ['**/release/**', '**/build-assets/**'],
    },
  },
  build: {
    target: 'ES2022',
    sourcemap: false,
  },
});
