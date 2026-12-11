import { readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { findMetadata, walkImages } from '../../tests/image-metadata';

const ROOT = process.cwd();
const IMAGES = ['src/assets', 'public'].flatMap((d) => walkImages(join(ROOT, d)));

// Phone photos carry GPS coordinates in EXIF, and editors leave names and paths behind.
// Anyone can download a published image, so none of them may carry metadata.
describe('images', () => {
  it('finds the images to check', () => expect(IMAGES.length).toBeGreaterThan(10));
  it.each(IMAGES.map((f) => relative(ROOT, f)))('%s has no metadata', (file) => {
    expect(findMetadata(readFileSync(join(ROOT, file)), file)).toEqual([]);
  });
});

describe('findMetadata', () => {
  it('catches EXIF in a JPEG', () => {
    const exif = Buffer.from([0xff, 0xd8, 0xff, 0xe1, 0x00, 0x08, ...Buffer.from('Exif\0\0'), 0xff, 0xda]);
    expect(findMetadata(exif, 'x.jpg')).toContain('EXIF');
  });
  it('catches SVG editor metadata', () => {
    expect(findMetadata(Buffer.from('<svg><metadata>x</metadata></svg>'), 'x.svg')).toEqual(['SVG <metadata>']);
  });
});
