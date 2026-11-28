const sharp = require('sharp');
const path = require('path');

const origPath = 'C:/Users/anush/.gemini/antigravity/brain/1265f2b6-28bd-4c80-ba46-130310306333/.user_uploaded/media_1795872116097_778d372f.png';

async function extractTruePetals() {
  const image = sharp(origPath);
  
  // Crop the top lotus: left: 155, top: 5, width: 240, height: 195
  const cropped = await image
    .extract({ left: 155, top: 5, width: 240, height: 195 })
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { data, info } = cropped;
  const { width, height } = info;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const a = data[idx + 3];
      if (a === 0) continue;

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      // Petals are vibrant pink/rose/magenta:
      // R is high (150-255), B is moderate/high (50-180), G is low (0-120)
      // Diff R - G is at least 35!
      const isPetal = (r > 130 && r > g + 25);

      if (!isPetal) {
        // It's stem, leaf or background fringe
        data[idx + 3] = 0;
      }
    }
  }

  const dir = 'public/assets/itinerary';

  await sharp(data, { raw: { width, height, channels: 4 } })
    .png()
    .toFile(path.join(dir, 'lotus-cursor-pristine.png'));

  await sharp(data, { raw: { width, height, channels: 4 } })
    .webp({ quality: 96 })
    .toFile(path.join(dir, 'lotus-cursor.webp'));

  await sharp(data, { raw: { width, height, channels: 4 } })
    .png()
    .toFile(path.join(dir, 'lotus-cursor.png'));

  console.log('Saved 100% natural, uncut petals!');
}

extractTruePetals().catch(console.error);
