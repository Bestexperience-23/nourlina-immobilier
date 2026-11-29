const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

async function run() {
  const svgPath = path.join(__dirname, '../src/app/icon.svg');
  const svgBuffer = fs.readFileSync(svgPath);

  // Copy to public/icon.svg
  fs.writeFileSync(path.join(__dirname, '../public/icon.svg'), svgBuffer);

  // Generate 32x32 PNG for favicon.ico
  const png32 = await sharp(svgBuffer).resize(32, 32).png().toBuffer();
  fs.writeFileSync(path.join(__dirname, '../public/favicon-32.png'), png32);
  fs.writeFileSync(path.join(__dirname, '../src/app/favicon.ico'), png32);
  fs.writeFileSync(path.join(__dirname, '../public/favicon.ico'), png32);

  // Generate 192x192 and 512x512 apple-touch-icon / android icon
  const png192 = await sharp(svgBuffer).resize(192, 192).png().toBuffer();
  fs.writeFileSync(path.join(__dirname, '../public/apple-touch-icon.png'), png192);

  console.log('Luxury favicon and icons generated successfully!');
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
