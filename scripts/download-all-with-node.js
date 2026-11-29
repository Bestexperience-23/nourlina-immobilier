const https = require('https');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const IP = '184.94.213.114';
const HOST = 'nourlina-immobilier.com';

const properties = [
  {
    folder: 'restaurant-gueliz',
    prefix: '/upload/hebergement/14/img-produit',
    count: 6,
  },
  {
    folder: 'villa-chrifia',
    prefix: '/upload/hebergement/15/img-produit',
    count: 10,
  },
  {
    folder: 'hotel-amizmiz',
    prefix: '/upload/hebergement/6/img-produit',
    count: 6,
  },
  {
    folder: 'riad-medina',
    prefix: '/upload/hebergement/10/img-produit',
    count: 1,
  },
  {
    folder: 'appartement-gueliz',
    prefix: '/upload/hebergement/5/img-produit',
    count: 3,
  },
  {
    folder: 'appartement-bab-marrakech',
    prefix: '/upload/hebergement/13/img-produit',
    count: 9,
  },
  {
    folder: 'terrain-zerkten',
    prefix: '/upload/hebergement/11/img-produit',
    count: 1,
  },
];

function downloadOne(remotePath, destPath) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: IP,
      port: 443,
      path: remotePath,
      method: 'GET',
      headers: {
        'Host': HOST,
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
        'Accept-Language': 'fr-FR,fr;q=0.9,en-US;q=0.8,en;q=0.7',
        'Connection': 'keep-alive',
      },
      rejectUnauthorized: false,
      timeout: 25000,
    };

    const req = https.request(options, (res) => {
      if (res.statusCode !== 200) {
        res.resume();
        return reject(new Error(`HTTP status ${res.statusCode} for ${remotePath}`));
      }

      const expectedLength = parseInt(res.headers['content-length'] || '0', 10);
      const tempPath = destPath + '.tmp';
      const file = fs.createWriteStream(tempPath);
      let downloaded = 0;

      res.on('data', (chunk) => {
        downloaded += chunk.length;
      });

      res.pipe(file);

      file.on('finish', () => {
        file.close(async () => {
          if (expectedLength > 0 && downloaded !== expectedLength) {
            fs.unlinkSync(tempPath);
            return reject(new Error(`Incomplete download: got ${downloaded} of ${expectedLength} bytes`));
          }

          // Test sharp decoding of the full image
          try {
            const meta = await sharp(tempPath).metadata();
            const buf = await sharp(tempPath).toBuffer();
            if (!buf || buf.length === 0) {
              throw new Error('Empty buffer decoded');
            }
            // Move tempPath to destPath
            if (fs.existsSync(destPath)) {
              fs.unlinkSync(destPath);
            }
            fs.renameSync(tempPath, destPath);
            resolve({ width: meta.width, height: meta.height, size: downloaded });
          } catch (err) {
            if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
            reject(new Error(`Sharp decode failed: ${err.message}`));
          }
        });
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    req.on('timeout', () => {
      req.destroy(new Error(`Request timed out for ${remotePath}`));
    });

    req.end();
  });
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function downloadWithRetry(remotePath, destPath, maxRetries = 4) {
  // If destination already exists, verify its integrity first
  if (fs.existsSync(destPath)) {
    try {
      const meta = await sharp(destPath).metadata();
      const buf = await sharp(destPath).toBuffer();
      if (buf && buf.length > 0) {
        console.log(`  [ALREADY PERFECT] ${path.basename(destPath)} (${meta.width}x${meta.height}, ${fs.statSync(destPath).size} bytes)`);
        return true;
      }
    } catch (e) {
      // Corrupt, will re-download
      fs.unlinkSync(destPath);
    }
  }

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const res = await downloadOne(remotePath, destPath);
      console.log(`  [SUCCESS attempt ${attempt}] ${path.basename(destPath)}: ${res.width}x${res.height}, ${res.size} bytes - Verified complete.`);
      return true;
    } catch (err) {
      console.warn(`  [RETRY ${attempt}/${maxRetries}] ${path.basename(destPath)} failed: ${err.message}`);
      await sleep(1500 * attempt);
    }
  }
  return false;
}

async function main() {
  const baseDir = path.join(__dirname, '../public/properties');
  console.log('=== Starting Verified Node.js Image Downloader ===');

  let total = 0;
  let successful = 0;
  const failed = [];

  for (const prop of properties) {
    const dir = path.join(baseDir, prop.folder);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    console.log(`\n--- Property: ${prop.folder} (${prop.count} photos) ---`);
    for (let i = 1; i <= prop.count; i++) {
      total++;
      const remote = `${prop.prefix}${i}.jpeg`;
      const local = path.join(dir, `photo-${i}.jpeg`);

      const ok = await downloadWithRetry(remote, local);
      if (ok) {
        successful++;
      } else {
        failed.push({ folder: prop.folder, photo: `photo-${i}.jpeg`, url: remote });
      }
      await sleep(300);
    }
  }

  console.log('\n==================================================');
  console.log(`Results: ${successful} / ${total} images verified 100% complete.`);
  if (failed.length > 0) {
    console.error(`Failed items (${failed.length}):`, failed);
  } else {
    console.log('ALL images passed full decode verification with ZERO errors!');
  }
  console.log('==================================================');
}

main().catch(console.error);
