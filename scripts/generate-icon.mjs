import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const outDir = path.resolve(process.cwd(), 'build-assets');
fs.mkdirSync(outDir, { recursive: true });

const publicDir = path.resolve(process.cwd(), 'public');
const customPng = path.join(publicDir, 'icon.png');
const customIco = path.join(publicDir, 'icon.ico');
const outPng = path.join(outDir, 'icon.png');
const outIco = path.join(outDir, 'icon.ico');

// CRC32 helper for valid PNG chunks
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // filter: None
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }

  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    sig,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', idat),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

function wrapPngInIco(pngBuf) {
  // 6-byte ICONDIR + 16-byte ICONDIRENTRY (0x00 width/height represents 256px)
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: 1 = ICO
  header.writeUInt16LE(1, 4); // count: 1 image

  const entry = Buffer.alloc(16);
  entry[0] = 0; // width = 256
  entry[1] = 0; // height = 256
  entry[2] = 0; // colors
  entry[3] = 0; // reserved
  entry.writeUInt16LE(1, 4); // planes
  entry.writeUInt16LE(32, 6); // bpp
  entry.writeUInt32LE(pngBuf.length, 8);
  entry.writeUInt32LE(22, 12); // offset

  return Buffer.concat([header, entry, pngBuf]);
}

function hexToRgba(hex) {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
    255,
  ];
}

function buildGrandpaIconPng() {
  const logical = 32;
  const scale = 8;
  const size = logical * scale; // 256x256
  const rgba = Buffer.alloc(size * size * 4);

  const setLogical = (x, y, hex) => {
    if (x < 0 || x >= logical || y < 0 || y >= logical) return;
    const [r, g, b, a] = hexToRgba(hex);
    for (let sy = 0; sy < scale; sy++) {
      for (let sx = 0; sx < scale; sx++) {
        const px = x * scale + sx;
        const py = y * scale + sy;
        const idx = (py * size + px) * 4;
        rgba[idx] = r;
        rgba[idx + 1] = g;
        rgba[idx + 2] = b;
        rgba[idx + 3] = a;
      }
    }
  };

  // Fill deep dark-teal background
  for (let y = 0; y < logical; y++) {
    for (let x = 0; x < logical; x++) {
      setLogical(x, y, '#06171b');
    }
  }

  // Subtle dual-color portal frame border (Turquoise left/top, Neon Lime right/bottom)
  for (let i = 1; i < 31; i++) {
    setLogical(i, 1, i < 16 ? '#1ff0dc' : '#a8ff3e');
    setLogical(i, 30, i < 16 ? '#1ff0dc' : '#a8ff3e');
    setLogical(1, i, i < 16 ? '#1ff0dc' : '#a8ff3e');
    setLogical(30, i, i < 16 ? '#a8ff3e' : '#1ff0dc');
  }
  // Crisp outer beveled dark border corners
  setLogical(1, 1, '#0d272d');
  setLogical(30, 1, '#0d272d');
  setLogical(1, 30, '#0d272d');
  setLogical(30, 30, '#0d272d');

  // 28x28 Dr. Grandpa pixel portrait inside the frame
  const map = {
    '.': null,
    'b': '#0c2931',
    'H': '#ffffff', // wild white hair bright
    'h': '#b8dce6', // wild white hair shade
    's': '#f4cfb0', // skin
    'd': '#dca682', // skin shade
    'G': '#eab354', // brass goggle rim
    'g': '#c89036', // brass shade
    'C': '#1ff0dc', // glowing turquoise goggle glass
    'c': '#a8fff6', // goggle glint
    'K': '#061a1f', // pupil / dark
    'W': '#eef8fa', // lab coat
    'w': '#cbe4ea', // lab coat shade
    'V': '#183e47', // vest
    'L': '#a8ff3e', // neon lime glow
    'M': '#ffe66d', // gold highlight
  };

  const art = [
    '............................',
    '.........HH....HH...........',
    '.......HHHHH..HHHHH.........',
    '......hHHHHH.HHHHHHh........',
    '....HHhHHHHHHHHHHHHhHH......',
    '....hHHHHHHHHHHHHHHHHh......',
    '...HHHhHHHHHHHHHHHHhHHH.....',
    '...hhHHHhhHHHHHHhhHHHhh.....',
    '....hHHh.ssddddss.hHHh......',
    '.....hh.ssssssssss.hh.......',
    '.....h.HHsssssssHH..h.......',
    '....hh.dGGGGddGGGGd.hh......',
    '....h.dGcCCKGgGcCCKd.h......',
    '......dGCCCCGgGCCCCd........',
    '......dsgGGgsssgGGsd........',
    '......dsssssddsssssd........',
    '......dsssHHHHHHsssd........',
    '......hHHHHHHHHHHHHh........',
    '......hhHHKKKKKKHHhh........',
    '.......dddHHHHHHddd.........',
    '........dssssssssd..........',
    '......WWHddssssddHWW........',
    '....WWWWWhVMMMMVhWWWWW......',
    '...WWwWCVhVVMMVVhVWwWWW.....',
    '...WWwWCVhVVMMVVhVWwWWW.....',
    '...WWwWCVhVVMMVVhVggGLW.....',
    '...WWwWCVhVVVVVVhVgCCLW.....',
    '....wWWCVhVVVVVVhWgggg......',
  ];

  for (let y = 0; y < art.length; y++) {
    const row = art[y];
    for (let x = 0; x < row.length; x++) {
      const col = map[row[x]];
      if (col) setLogical(x + 2, y + 2, col);
    }
  }

  return encodePng(size, size, rgba);
}

// Preserve user-supplied icons in public/ if present
if (fs.existsSync(customPng)) {
  fs.copyFileSync(customPng, outPng);
  console.log('Copied custom public/icon.png -> build-assets/icon.png');
} else {
  const pngBuf = buildGrandpaIconPng();
  fs.writeFileSync(outPng, pngBuf);
  console.log(`Generated build-assets/icon.png (${pngBuf.length} bytes)`);
}

if (fs.existsSync(customIco)) {
  fs.copyFileSync(customIco, outIco);
  console.log('Copied custom public/icon.ico -> build-assets/icon.ico');
} else {
  const pngBuf = fs.readFileSync(outPng);
  const icoBuf = wrapPngInIco(pngBuf);
  fs.writeFileSync(outIco, icoBuf);
  console.log(`Generated build-assets/icon.ico (${icoBuf.length} bytes)`);
}
