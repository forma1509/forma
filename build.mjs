import { cpSync, mkdirSync, rmSync } from 'node:fs';

const output = new URL('./dist/', import.meta.url);
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });

for (const file of [
  'index.html',
  'styles.css',
  'script.js',
  'supabase-config.js',
  'admin.html',
  'admin.css',
  'admin.js',
]) {
  cpSync(new URL(`./${file}`, import.meta.url), new URL(`./dist/${file}`, import.meta.url));
}
