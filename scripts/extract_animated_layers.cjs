const sharp = require('sharp');
const path = require('path');

async function extractAnimatedLayers() {
  const masterPath = 'public/assets/destination/dest-frame-clean.png';
  const image = sharp(masterPath);
  const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;

  // 1. Left corner floral bush (x: 0..270, y: 350..576)
  const leftBush = Buffer.alloc(width * height * 4);
  for (let y = 350; y < height; y++) {
    for (let x = 0; x < 280; x++) {
      const idx = (y * width + x) * 4;
      // Only keep the pink flower petals and green leaves, leave stone pillar intact in master
      const r = data[idx], g = data[idx+1], b = data[idx+2], a = data[idx+3];
      // Pink flower (r >> g) or green leaves (g > r || g > b)
      const isFloral = (r > 150 && b > 120 && g < 150) || (g > r && g > 80);
      if (a > 50 && isFloral) {
        leftBush[idx] = r;
        leftBush[idx+1] = g;
        leftBush[idx+2] = b;
        leftBush[idx+3] = a;
      }
    }
  }

  // 2. Right corner floral bush (x: 740..width, y: 350..576)
  const rightBush = Buffer.alloc(width * height * 4);
  for (let y = 350; y < height; y++) {
    for (let x = 740; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = data[idx], g = data[idx+1], b = data[idx+2], a = data[idx+3];
      const isFloral = (r > 150 && b > 120 && g < 150) || (g > r && g > 80);
      if (a > 50 && isFloral) {
        rightBush[idx] = r;
        rightBush[idx+1] = g;
        rightBush[idx+2] = b;
        rightBush[idx+3] = a;
      }
    }
  }

  await sharp(leftBush, { raw: { width, height, channels: 4 } })
    .webp({ quality: 95 })
    .toFile('public/assets/destination/dest-bush-left.webp');

  await sharp(rightBush, { raw: { width, height, channels: 4 } })
    .webp({ quality: 95 })
    .toFile('public/assets/destination/dest-bush-right.webp');

  console.log('Saved separate animated floral overlays');
}

extractAnimatedLayers().catch(console.error);
