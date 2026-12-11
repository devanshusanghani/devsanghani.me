// Strips metadata (including GPS location) and resizes a photo for the site.
//   node scripts/add-photo.mjs <input.jpg> <name>   ->  src/assets/photos/<name>.jpg
import sharp from 'sharp';

const [input, name] = process.argv.slice(2);
if (!input || !name || !/^[a-z0-9-]+$/.test(name)) {
  console.error('Usage: node scripts/add-photo.mjs <input.jpg> <name-in-kebab-case>');
  process.exit(1);
}
const out = `src/assets/photos/${name}.jpg`;
// sharp drops EXIF/XMP unless .withMetadata() is called; .rotate() applies the EXIF orientation first.
await sharp(input).rotate().resize(1600, 1600, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 84, mozjpeg: true }).toFile(out);
console.log(`wrote ${out}. Import it in src/data/photos.ts`);
