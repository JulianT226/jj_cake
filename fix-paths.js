const fs = require('fs');
const path = require('path');

function fixHtml(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      fixHtml(fullPath);
    } else if (fullPath.endsWith('.html')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      content = content.replace(/src="\//g, 'src="/jj_cake/');
      content = content.replace(/href="\//g, 'href="/jj_cake/');
      content = content.replace(/url\("\//g, 'url("/jj_cake/');
      fs.writeFileSync(fullPath, content);
    }
  }
}

const distDir = path.join(__dirname, 'dist');
fixHtml(distDir);
fs.writeFileSync(path.join(distDir, '.nojekyll'), '');
console.log('Fixed HTML paths and added .nojekyll for GitHub Pages!');
