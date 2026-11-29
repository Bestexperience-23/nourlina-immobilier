const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const sharp = require('sharp');

const IP = '184.94.213.114';
const HOST = 'nourlina-immobilier.com';

const properties = [
  {
    folder: 'villa-chrifia',
    prefix: 'https://nourlina-immobilier.com/upload/hebergement/15/img-produit',
    count: 10,
  },
  {
    folder: 'hotel-amizmiz',
    prefix: 'https://nourlina-immobilier.com/upload/hebergement/6/img-produit',
    count: 6,
  },
  {
    folder: 'riad-medina',
    prefix: 'https://nourlina-immobilier.com/upload/hebergement/10/img-produit',
    count: 1,
  },
  {
    folder: 'appartement-gueliz',
    prefix: 'https://nourlina-immobilier.com/upload/hebergement/5/img-produit',
    count: 3,
  },
  {
    folder: 'appartement-bab-marrakech',
    prefix: 'https://nourlina-immobilier.com/upload/hebergement/13/img-produit',
    count: 9,
  },
  {
    folder: 'terrain-zerkten',
    prefix: 'https://nourlina-immobilier.com/upload/hebergement/11/img-produit',
    count: 1,
  },
  {
    folder: 'restaurant-gueliz',
    prefix: 'https://nourlina-immobilier.com/upload/hebergement/14/img-produit',
    count: 6,
  },
];

function getContentLength(url) {
  try {
    const cmd = `curl.exe -k -s -I --resolve ${HOST}:443:${IP} "${url}"`;
    const out = execSync(cmd, { encoding: 'utf8', timeout: 15000 });
    const match = out.match(/content-length:\s*(\d+)/i);
    return match ? parseInt(match[1], 10) : null;
  } catch (err) {
    return null;
  }
}

async function verifyImage(filePath) {
  try {
    const buf = await sharp(filePath).toBuffer();
    return buf && buf.length > 0;
  } catch (err) {
    return false;
  }
}

async function downloadFileWithRetry(url, destPath) {
  const expectedLength = getContentLength(url);
  if (!expectedLength) {
    console.log(`[SKIP] Could not get Content-Length for ${url}`);
    return false;
  }

  // If already exists, check if valid and size matches
  if (fs.existsSync(destPath)) {
    const stat = fs.statSync(destPath);
    if (stat.size === expectedLength) {
      const isValid = await verifyImage(destPath);
      if (isValid) {
        console.log(`[ALREADY OK] ${path.basename(destPath)} (${stat.size} bytes)`);
        return true;
      }
    }
    // Delete corrupt or incomplete file
    fs.unlinkSync(destPath);
  }

  console.log(`[DOWNLOADING] ${url} -> ${path.basename(destPath)} (expected ${expectedLength} bytes)...`);

  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      // Use curl with retry and connection timeout
      const curlCmd = `curl.exe -k -s --connect-timeout 10 --max-time 30 --resolve ${HOST}:443:${IP} -o "${destPath}" "${url}"`;
      execSync(curlCmd, { timeout: 35000 });

      if (fs.existsSync(destPath)) {
        const stat = fs.statSync(destPath);
        if (stat.size === expectedLength) {
          const isValid = await verifyImage(destPath);
          if (isValid) {
            console.log(`[SUCCESS attempt ${attempt}] ${path.basename(destPath)}: ${stat.size} bytes, verified valid.`);
            return true;
          } else {
            console.log(`[WARN attempt ${attempt}] File downloaded but sharp decode failed. Retrying...`);
          }
        } else {
          console.log(`[WARN attempt ${attempt}] Incomplete download: got ${stat.size} of ${expectedLength} bytes.`);
        }
      }
    } catch (err) {
      console.log(`[ERROR attempt ${attempt}] ${err.message}`);
    }

    // Brief pause before retry
    execSync('powershell.exe -Command "Start-Sleep -Milliseconds 500"');
  }

  return false;
}

async function main() {
  const baseDir = path.join(__dirname, '../public/properties');
  console.log('Starting full download and verification for all properties...');

  let totalFiles = 0;
  let successfulFiles = 0;

  for (const prop of properties) {
    const propDir = path.join(baseDir, prop.folder);
    if (!fs.existsSync(propDir)) {
      fs.mkdirSync(propDir, { recursive: true });
    }

    console.log(`\n=== Processing ${prop.folder} (${prop.count} images) ===`);

    for (let i = 1; i <= prop.count; i++) {
      totalFiles++;
      const url = `${prop.prefix}${i}.jpeg`;
      const dest = path.join(propDir, `photo-${i}.jpeg`);

      const ok = await downloadFileWithRetry(url, dest);
      if (ok) {
        successfulFiles++;
      } else {
        console.error(`[CRITICAL FAIL] Failed to download valid image for ${prop.folder} photo-${i}`);
      }
    }
  }

  console.log(`\n========================================`);
  console.log(`Downloaded & Verified: ${successfulFiles} / ${totalFiles} images.`);
  console.log(`========================================`);
}

main().catch(console.error);
