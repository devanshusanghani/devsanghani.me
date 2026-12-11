import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const DIR = join(process.cwd(), 'src/assets/photos');

// Phone photos carry GPS coordinates in EXIF. Publishing them would leak where they were taken.
describe('photos', () => {
  it.each(readdirSync(DIR).filter((f) => /\.jpe?g$/i.test(f)))('%s has no EXIF metadata', (file) => {
    const bytes = readFileSync(join(DIR, file));
    expect(bytes.includes(Buffer.from('Exif\0\0'))).toBe(false);
  });
});
