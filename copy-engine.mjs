import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve('node_modules/stockfish');
const out = path.resolve('public/engine');
fs.mkdirSync(out, { recursive: true });
function walk(dir) {
  for (const entry of fs.readdirSync(dir, {withFileTypes:true})) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p);
    else if (/stockfish-19-lite-single\.(js|wasm)$/.test(entry.name)) {
      fs.copyFileSync(p, path.join(out, entry.name));
    }
  }
}
walk(root);
const files = fs.readdirSync(out);
if (!files.some(f => f.endsWith('.js')) || !files.some(f => f.endsWith('.wasm'))) {
  throw new Error('Stockfish 19 lite single-thread JS/WASM files were not found in the installed package.');
}
console.log('Copied Stockfish engine:', files.join(', '));
