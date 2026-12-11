// Finds metadata a downloaded image could leak: EXIF (GPS, camera, timestamps), XMP, IPTC,
// ICC profiles, comments, PNG text/time chunks and SVG editor data. Returns what it found.
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

export const IMAGE_RE = /\.(jpe?g|png|webp|avif|gif|ico|svg)$/i;

export function walkImages(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return walkImages(full);
    return IMAGE_RE.test(name) ? [full] : [];
  });
}

const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const PNG_BAD = new Set(['tEXt', 'iTXt', 'zTXt', 'eXIf', 'tIME', 'iCCP']);

function jpeg(b: Buffer): string[] {
  const found: string[] = [];
  let i = 2;
  while (i + 4 <= b.length && b[i] === 0xff) {
    const marker = b[i + 1]!;
    if (marker === 0xda || marker === 0xd9) break; // start of scan: no more metadata segments
    const len = b.readUInt16BE(i + 2);
    const head = b.subarray(i + 4, i + 4 + 32).toString('latin1');
    if (marker === 0xe1) found.push(head.startsWith('Exif') ? 'EXIF' : 'XMP');
    else if (marker === 0xe2) found.push('ICC');
    else if (marker === 0xed) found.push('IPTC');
    else if (marker === 0xfe) found.push('JPEG comment');
    i += 2 + len;
  }
  return found;
}

function png(b: Buffer, at = 0): string[] {
  const found: string[] = [];
  let i = at + 8;
  while (i + 8 <= b.length) {
    const len = b.readUInt32BE(i);
    const type = b.subarray(i + 4, i + 8).toString('latin1');
    if (PNG_BAD.has(type)) found.push(`PNG ${type}`);
    if (type === 'IEND') break;
    i += 12 + len;
  }
  return found;
}

function webp(b: Buffer): string[] {
  const found: string[] = [];
  for (let i = 12; i + 8 <= b.length; ) {
    const type = b.subarray(i, i + 4).toString('latin1');
    const len = b.readUInt32LE(i + 4);
    if (type === 'EXIF' || type === 'XMP ' || type === 'ICCP') found.push(`WebP ${type.trim()}`);
    i += 8 + len + (len % 2);
  }
  return found;
}

export function findMetadata(b: Buffer, name: string): string[] {
  const ext = name.toLowerCase().split('.').pop();
  if (ext === 'svg') {
    const s = b.toString('utf8');
    return [
      /<metadata[\s>]/i.test(s) && 'SVG <metadata>',
      /<!--/.test(s) && 'SVG comment',
      /(inkscape|sodipodi):/i.test(s) && 'SVG editor namespace',
      /(docname|export-filename)=/i.test(s) && 'SVG editor attribute',
    ].filter((x): x is string => Boolean(x));
  }
  const found =
    b[0] === 0xff && b[1] === 0xd8 ? jpeg(b)
    : b.subarray(0, 8).equals(PNG_SIG) ? png(b)
    : b.subarray(8, 12).toString('latin1') === 'WEBP' ? webp(b)
    : [];
  // ICO, AVIF, GIF and anything above: also look for embedded PNGs and well-known payload signatures.
  if (ext === 'ico') for (let i = b.indexOf(PNG_SIG, 1); i !== -1; i = b.indexOf(PNG_SIG, i + 1)) found.push(...png(b, i));
  if (b.includes('Exif\0\0') && !found.includes('EXIF')) found.push('EXIF');
  if (b.includes('<x:xmpmeta') && !found.some((f) => f.includes('XMP'))) found.push('XMP');
  return found;
}
