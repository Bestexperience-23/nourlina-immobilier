const path = require('path');
const sharp = require('sharp');

async function main() {
  const inputPath = path.join(__dirname, '../public/properties/villa-chrifia/photo-1.jpeg');
  const outPath = path.join(__dirname, '../public/og-image.jpg');

  const overlaySvg = `
    <svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#141414" stop-opacity="0.72" />
          <stop offset="50%" stop-color="#141414" stop-opacity="0.58" />
          <stop offset="100%" stop-color="#141414" stop-opacity="0.88" />
        </linearGradient>
      </defs>
      <rect width="1200" height="630" fill="url(#bg)" />
      <rect x="36" y="36" width="1128" height="558" fill="none" stroke="#C5A880" stroke-opacity="0.45" stroke-width="1.5" />
      <text x="600" y="210" font-family="Georgia, 'Times New Roman', serif" font-size="22" letter-spacing="10" fill="#C5A880" text-anchor="middle">IMMOBILIER DE PRESTIGE • MARRAKECH</text>
      <text x="600" y="305" font-family="Georgia, 'Times New Roman', serif" font-size="82" font-weight="600" letter-spacing="18" fill="#FFFFFF" text-anchor="middle">NOURLINA</text>
      <line x1="490" y1="342" x2="710" y2="342" stroke="#A65E44" stroke-width="2" />
      <text x="600" y="405" font-family="Arial, Helvetica, sans-serif" font-size="24" letter-spacing="3" fill="#FAF8F5" text-anchor="middle">Villas, Riads Titrés, Hôtels &amp; Domaines d'Exception</text>
      <text x="600" y="475" font-family="Arial, Helvetica, sans-serif" font-size="18" letter-spacing="4" fill="#C5A880" text-anchor="middle">CHRIFIA • MÉDINA • GUÉLIZ • AMIZMIZ • +212 700 171 306</text>
    </svg>
  `;

  await sharp(inputPath)
    .resize(1200, 630, { fit: 'cover', position: 'center' })
    .composite([{ input: Buffer.from(overlaySvg), top: 0, left: 0 }])
    .jpeg({ quality: 90, progressive: true, mozjpeg: true })
    .toFile(outPath);

  console.log('Generated luxury 1200x630 OpenGraph image:', outPath);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
