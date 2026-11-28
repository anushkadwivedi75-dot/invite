const sharp = require('sharp');
const path = require('path');

const origPath = 'C:/Users/anush/.gemini/antigravity/brain/1265f2b6-28bd-4c80-ba46-130310306333/.user_uploaded/media_1795872116097_778d372f.png';

async function extractPristineLotus() {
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

      // Erase right branch line completely (x > 175 && y > 80)
      if (x > 175 && y > 80) {
        data[idx + 3] = 0;
        continue;
      }

      // Erase bottom right diagonal branch (x > 150 && y > 140)
      if (x > 150 && y > 140) {
        data[idx + 3] = 0;
        continue;
      }

      // Erase bottom center stem line (y > 153 && x >= 110 && x <= 145)
      if (y > 153 && x >= 110 && x <= 145) {
        data[idx + 3] = 0;
        continue;
      }

      // Erase any olive/green/yellowish pixel anywhere:
      // Petals are purely vibrant pink/magenta: R > 150, B > 50, R > G + 25.
      // If R is close to G or G > B + 15, it's stem/artifact!
      const isNotPetal = (g > b + 15 || r < g + 25 || r < 120);
      if (isNotPetal) {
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

  console.log('Saved 100% spotless lotus-cursor.png & webp');
}

extractPristineLotus().catch(console.error);
