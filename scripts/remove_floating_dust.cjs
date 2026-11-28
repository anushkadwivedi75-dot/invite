const sharp = require('sharp');
const path = require('path');

async function removeFloatingDust() {
  const dir = 'public/assets/itinerary';
  const imgPath = path.join(dir, 'lotus-cursor-pristine.png');
  const { data, info } = await sharp(imgPath).raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;

  // Connected component analysis from seed inside main petal (120, 100)
  const visited = new Uint8Array(width * height);
  const queue = [100 * width + 120];
  visited[100 * width + 120] = 1;

  let head = 0;
  while (head < queue.length) {
    const curr = queue[head++];
    const cx = curr % width;
    const cy = Math.floor(curr / width);

    const neighbors = [
      [cx - 1, cy],
      [cx + 1, cy],
      [cx, cy - 1],
      [cx, cy + 1],
      [cx - 1, cy - 1],
      [cx + 1, cy - 1],
      [cx - 1, cy + 1],
      [cx + 1, cy + 1]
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

  // Erase any pixel not visited (floating dust specks)
  for (let i = 0; i < width * height; i++) {
    if (!visited[i]) {
      data[i * 4 + 3] = 0;
    }
  }

  await sharp(data, { raw: { width, height, channels: 4 } }).png().toFile(path.join(dir, 'lotus-cursor.png'));
  await sharp(data, { raw: { width, height, channels: 4 } }).webp({ quality: 96 }).toFile(path.join(dir, 'lotus-cursor.webp'));
  console.log('Main connected petal component kept, all floating specks erased!');
}

removeFloatingDust().catch(console.error);
