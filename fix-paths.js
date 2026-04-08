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
      fs.writeFileSync(fullPath, content);
    }
  }
}

fixHtml(path.join(__dirname, 'dist'));
console.log('Fixed HTML paths for GitHub Pages!');
