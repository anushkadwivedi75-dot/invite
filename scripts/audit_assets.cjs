const fs = require('fs');
const path = require('path');

function getFiles(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(getFiles(file));
    } else if (file.endsWith('.tsx') || file.endsWith('.ts')) {
      results.push(file);
    }
  });
  return results;
}

const files = getFiles('src');
const assetRegex = /['"](\/(?:images|videos|audio|live-illustration)[^'"]+)['"]/g;
const referenced = new Set();

files.forEach(f => {
  const content = fs.readFileSync(f, 'utf8');
  let match;
  while ((match = assetRegex.exec(content)) !== null) {
    referenced.add(match[1]);
  }
});

console.log('Referenced assets count:', referenced.size);
let missing = 0;
referenced.forEach(r => {
  // Strip any query strings or hashes
  const cleanPath = r.split('?')[0].split('#')[0];
  const localPath = path.join('public', cleanPath.replace(/^\//, ''));
  if (!fs.existsSync(localPath)) {
    console.error('MISSING ASSET:', r, '=> checked', localPath);
    missing++;
  } else {
    console.log('OK:', r);
  }
});

if (missing === 0) {
  console.log('ALL REFERENCED ASSETS EXIST IN public/!');
} else {
  console.error(`Found ${missing} missing assets!`);
  process.exit(1);
}
