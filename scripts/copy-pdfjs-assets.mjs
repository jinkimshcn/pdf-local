import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const srcRoot = join(root, 'node_modules', 'pdfjs-dist');
const destRoot = join(root, 'public', 'pdfjs');

const copies = ['cmaps', 'standard_fonts', 'iccs', 'wasm'];

mkdirSync(destRoot, { recursive: true });

for (const name of copies) {
  const from = join(srcRoot, name);
  if (!existsSync(from)) continue;
  cpSync(from, join(destRoot, name), { recursive: true });
}

console.log('copied pdfjs local assets');
