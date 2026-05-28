
const fs = require('fs');
const path = require('path');


const extensions = ['.js', '.jsx', '.ts', '.tsx', '.css'];

function stripComments(content, ext) {
  if (ext === '.css') {
    
    return content.replace(/\/\*[\s\S]*?\*\
  }
  
  let result = content.replace(/\/\*[\s\S]*?\*\
  
  const lines = result.split('\n');
  const processed = lines.map(line => {
    
    const quoteMatch = line.match(/(["'`])(?:(?!\1).)*\1/);
    if (quoteMatch && line.indexOf('//') > quoteMatch.index) {
      
      return line;
    }
    const idx = line.indexOf('//');
    return idx >= 0 ? line.slice(0, idx) : line;
  });
  return processed.join('\n');
}

function processFile(filePath) {
  const ext = path.extname(filePath);
  if (!extensions.includes(ext)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  const newContent = stripComments(content, ext);
  if (newContent !== content) {
    fs.writeFileSync(filePath, newContent, 'utf8');
    console.log(`Stripped comments from ${filePath}`);
  }
}

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      
      if (['node_modules', '.git', 'dist', 'build'].includes(entry.name)) continue;
      walk(fullPath);
    } else {
      processFile(fullPath);
    }
  }
}


walk(process.cwd());
console.log('Comment removal complete.');
