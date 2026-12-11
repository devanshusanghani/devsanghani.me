// Regenerates public/og-default.png and public/profile.jpg. Run after changing your photo or tagline:
//   node scripts/make-images.mjs
import sharp from 'sharp';

const photo = 'src/assets/profile.jpg';
await sharp(photo).rotate().resize(800, 800, { fit: 'cover', position: 'top' }).jpeg({ quality: 82, mozjpeg: true }).toFile('public/profile.jpg');

const face = await sharp(photo).rotate().resize(420, 420, { fit: 'cover', position: 'top' }).png().toBuffer();
const grid = Array.from({ length: 22 }, (_, i) => `<path d="M${i * 56} 0V630M0 ${i * 56}H1200" stroke="#1d2530"/>`).join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="#07090c"/>${grid}
  <rect x="0" y="0" width="1200" height="630" fill="url(#f)"/>
  <defs><radialGradient id="f" cx="0.3" cy="0.4" r="0.9"><stop offset="0.3" stop-color="#07090c" stop-opacity="0"/><stop offset="1" stop-color="#07090c"/></radialGradient></defs>
  <text x="72" y="150" font-family="DejaVu Sans Mono, Consolas, monospace" font-size="26" fill="#4dffb5">// VEHICLE CYBERSECURITY RESEARCHER</text>
  <text x="72" y="270" font-family="DejaVu Sans, Segoe UI, Arial, sans-serif" font-weight="700" font-size="78" fill="#e8eef4" letter-spacing="-2">Dev Sanghani</text>
  <text x="72" y="345" font-family="DejaVu Sans, Segoe UI, Arial, sans-serif" font-size="38" fill="#4dffb5">Securing the machines that</text>
  <text x="72" y="395" font-family="DejaVu Sans, Segoe UI, Arial, sans-serif" font-size="38" fill="#4dffb5">move the world.</text>
  <text x="72" y="540" font-family="DejaVu Sans Mono, Consolas, monospace" font-size="26" fill="#9fb0c0">devsanghani.me</text>
  <rect x="707" y="104" width="422" height="422" rx="20" fill="none" stroke="#2b3644" stroke-width="2"/>
</svg>`;
await sharp(Buffer.from(svg)).composite([{ input: face, left: 708, top: 105 }]).png({ compressionLevel: 9 }).toFile('public/og-default.png');
console.log('wrote public/og-default.png and public/profile.jpg');
