const sharp = require('sharp');
const path = require('path');

async function testComposite() {
  const framePath = 'public/assets/destination/dest-frame-landscape.png';
  const { width, height } = await sharp(framePath).metadata();
  
  // Create a background of #E3E8D8 (R: 227, G: 232, B: 216)
  const bg = await sharp({
    create: {
      width,
      height,
      channels: 4,
      background: { r: 227, g: 232, b: 216, alpha: 1 }
    }
  }).png().toBuffer();
  
  // Composite frame on background
  const result = await sharp(bg)
    .composite([{ input: framePath }])
    .png()
    .toFile('public/assets/destination/test-composite-preview.png');
    
  console.log('Saved test-composite-preview.png');
}

testComposite().catch(console.error);
