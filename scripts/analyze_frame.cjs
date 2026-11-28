const sharp = require('sharp');
const path = require('path');

const imgPath = 'C:/Users/anush/.gemini/antigravity/brain/1265f2b6-28bd-4c80-ba46-130310306333/.user_uploaded/media_1795874918369_4cd5f1dd.jpg';

async function main() {
  const { data, info } = await sharp(imgPath).raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  
  // Flood fill from known checkerboard seeds:
  // Center is guaranteed checkerboard: (512, 288)
  // Corners are guaranteed checkerboard: (0, 0), (1023, 0), (0, 300), (1023, 300)
  
  // Let's create an alpha mask buffer (width x height)
  // 0 = transparent, 255 = opaque artwork
  const mask = new Uint8Array(width * height).fill(255);
  
  function isCheckerPixel(x, y) {
    if (x < 0 || x >= width || y < 0 || y >= height) return false;
    const idx = (y * width + x) * channels;
    const r = data[idx];
    const g = data[idx+1];
    const b = data[idx+2];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const diff = max - min;
    // Checkerboard pixels have virtually zero color saturation (greyscale) and are bright/mid
    return (diff <= 8 && min >= 150);
  }
  
  // BFS flood fill from seeds
  const queue = [];
  const visited = new Uint8Array(width * height);
  
  function addSeed(x, y) {
    if (isCheckerPixel(x, y)) {
      const idx = y * width + x;
      if (!visited[idx]) {
        visited[idx] = 1;
        queue.push(idx);
      }
    }
  }
  
  // Add seeds in center and around border
  for (let x = 400; x <= 600; x += 10) {
    for (let y = 200; y <= 400; y += 10) {
      addSeed(x, y);
    }
  }
  for (let y = 0; y < height; y += 10) {
    addSeed(0, y);
    addSeed(width - 1, y);
  }
  for (let x = 0; x < width; x += 10) {
    addSeed(x, 0);
    addSeed(x, height - 1);
  }
  
  console.log('Initial seeds in queue:', queue.length);
  
  let head = 0;
  while (head < queue.length) {
    const curr = queue[head++];
    const cx = curr % width;
    const cy = Math.floor(curr / width);
    
    // Mark as transparent
    mask[curr] = 0;
    
    // Check 4 neighbors
    const neighbors = [
      [cx - 1, cy],
      [cx + 1, cy],
      [cx, cy - 1],
      [cx, cy + 1]
    ];
    
    for (const [nx, ny] of neighbors) {
      if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
        const nIdx = ny * width + nx;
        if (!visited[nIdx]) {
          if (isCheckerPixel(nx, ny)) {
            visited[nIdx] = 1;
            queue.push(nIdx);
          }
        }
      }
    }
  }
  
  console.log('Total flood-filled checkerboard pixels:', head);
  
  // Output RGBA image with transparent background
  const rgba = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const srcIdx = i * channels;
    const dstIdx = i * 4;
    rgba[dstIdx] = data[srcIdx];
    rgba[dstIdx+1] = data[srcIdx+1];
    rgba[dstIdx+2] = data[srcIdx+2];
    rgba[dstIdx+3] = mask[i];
  }
  
  // Save as PNG and WebP
  await sharp(rgba, { raw: { width, height, channels: 4 } })
    .png()
    .toFile('public/assets/destination/dest-frame-full.png');
    
  await sharp(rgba, { raw: { width, height, channels: 4 } })
    .webp({ quality: 95 })
    .toFile('public/assets/destination/dest-frame-full.webp');
    
  console.log('Successfully created dest-frame-full.png & webp');
}

main().catch(console.error);
