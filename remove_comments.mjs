// remove_comments.mjs - recursively strip // and /* */ comments from source files in the project
import fs from 'fs';
import path from 'path';

// Define file extensions to process
const extensions = ['.js', '.jsx', '.ts', '.tsx', '.css'];

function stripComments(content, ext) {
  if (ext === '.css') {
    // Remove /* */ comments in CSS
    return content.replace(/\/\*[\s\S]*?\*\//g, '');
  }
  // Remove block comments /* */
  let result = content.replace(/\/\*[\s\S]*?\*\//g, '');
  // Remove line comments // but ignore URLs (e.g., http://) and // inside strings
  const lines = result.split('\n');
  const processed = lines.map(line => {
    // Simple heuristic: if // appears after a closing quote, treat as comment
    const quoteMatch = line.match(/(["'`])(?:(?!\1).)*\1/);
    if (quoteMatch && line.indexOf('//') > quoteMatch.index) {
      return line; // // inside a string, keep unchanged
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
      // Skip node_modules, .git, dist, build directories
      if (['node_modules', '.git', 'dist', 'build'].includes(entry.name)) continue;
      walk(fullPath);
    } else {
      processFile(fullPath);
    }
  }
}

// Start from project root (current working directory)
walk(process.cwd());
console.log('Comment removal complete.');
