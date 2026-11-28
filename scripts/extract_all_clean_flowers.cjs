const sharp = require('sharp');
const path = require('path');

const origPath = 'C:/Users/anush/.gemini/antigravity/brain/1265f2b6-28bd-4c80-ba46-130310306333/.user_uploaded/media_1795872116097_778d372f.png';

async function extractAllCleanFlowers() {
  const dir = 'public/assets/itinerary';
  
  // Crop definitions from original trail image (434x1024):
  const flowers = [
    { name: 'lotus-flower-sm', crop: { left: 220, top: 200, width: 130, height: 120 } },
    { name: 'lotus-flower-mid', crop: { left: 70, top: 350, width: 235, height: 185 } },
    { name: 'lotus-flower-side', crop: { left: 100, top: 520, width: 100, height: 95 } },
    { name: 'lotus-flower-base', crop: { left: 180, top: 570, width: 160, height: 160 } }
  ];

  for (const { name, crop } of flowers) {
    const cropped = await sharp(origPath)
      .extract(crop)
      .raw()
      .toBuffer({ resolveWithObject: true });

    const { data, info } = cropped;
    const { width, height } = info;

    // Filter by color: Keep ONLY pure pink petals!
    for (let i = 0; i < width * height; i++) {
      const idx = i * 4;
      const r = data[idx], g = data[idx + 1], b = data[idx + 2];
      const isPetal = (r > 130 && r > g + 25);
      if (!isPetal) {
        data[idx + 3] = 0;
      }
    }

    // Connected component to remove disconnected dust
    const visited = new Uint8Array(width * height);
    // Find highest alpha seed
    let maxIdx = -1, maxA = 0;
    for (let i = 0; i < width * height; i++) {
      if (data[i * 4 + 3] > maxA) {
        maxA = data[i * 4 + 3];
        maxIdx = i;
      }
    }

    if (maxIdx >= 0) {
      const queue = [maxIdx];
      visited[maxIdx] = 1;
      let head = 0;
      while (head < queue.length) {
        const curr = queue[head++];
        const cx = curr % width;
        const cy = Math.floor(curr / width);

        const neighbors = [
          [cx - 1, cy], [cx + 1, cy], [cx, cy - 1], [cx, cy + 1],
          [cx - 1, cy - 1], [cx + 1, cy - 1], [cx - 1, cy + 1], [cx + 1, cy + 1]
        ];

        for (const [nx, ny] of neighbors) {
          if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
            const nIdx = ny * width + nx;
            if (!visited[nIdx] && data[nIdx * 4 + 3] > 20) {
              visited[nIdx] = 1;
              queue.push(nIdx);
            }
          }
        }
      }

      for (let i = 0; i < width * height; i++) {
        if (!visited[i]) data[i * 4 + 3] = 0;
      }
    }

    await sharp(data, { raw: { width, height, channels: 4 } }).png().toFile(path.join(dir, `${name}.png`));
    await sharp(data, { raw: { width, height, channels: 4 } }).webp({ quality: 96 }).toFile(path.join(dir, `${name}.webp`));
    console.log(`Cleaned ${name} completely!`);
  }
}

extractAllCleanFlowers().catch(console.error);
