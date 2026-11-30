const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const propsDir = path.join(__dirname, '../public/properties');
const outFile = path.join(__dirname, '../src/data/imageBlurData.ts');

async function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(full)));
    } else if (/\.(jpe?g|png|webp)$/i.test(entry.name)) {
      files.push(full);
    }
  }
  return files.sort();
}

async function main() {
  const files = await walk(propsDir);
  const blurMap = {};
  let savedBytes = 0;

  for (const fullPath of files) {
    const rel = '/properties/' + path.relative(propsDir, fullPath).replace(/\\/g, '/');
    const origBuf = fs.readFileSync(fullPath);

    // Strip metadata and encode progressive high-quality JPEG (q=92) if beneficial
    const optimizedBuf = await sharp(origBuf)
      .rotate() // preserve EXIF orientation cleanly before stripping metadata
      .jpeg({ quality: 92, progressive: true, mozjpeg: true })
      .toBuffer();

    if (optimizedBuf.length < origBuf.length) {
      fs.writeFileSync(fullPath, optimizedBuf);
      savedBytes += origBuf.length - optimizedBuf.length;
    }

    // Generate lightweight 16px wide WebP blur placeholder for instant zero-flash load
    const blurBuf = await sharp(optimizedBuf.length < origBuf.length ? optimizedBuf : origBuf)
      .resize(16)
      .webp({ quality: 55 })
      .toBuffer();

    blurMap[rel] = `data:image/webp;base64,${blurBuf.toString('base64')}`;
  }

  const tsContent = `// Auto-generated lightweight blur placeholders (16px WebP LQIP) for instant perceived loading.
export const IMAGE_BLUR_DATA: Record<string, string> = ${JSON.stringify(blurMap, null, 2)} as const;

export function getBlurDataUrl(src: string): string | undefined {
  return IMAGE_BLUR_DATA[src];
}
`;

  fs.writeFileSync(outFile, tsContent, 'utf8');
  console.log(`Processed ${files.length} images. Saved ${(savedBytes / 1024).toFixed(1)} KB on originals (q=92 progressive).`);
  console.log(`Wrote blur placeholders to ${outFile}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
