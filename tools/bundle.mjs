// 把多文件版打包成一个可离线双击打开的 HTML：dist/ember-vigil.html
// Bundle the multi-file game into one self-contained HTML file (no dependencies).
// 用法 / Usage: node tools/bundle.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
let html = readFileSync(join(root, 'index.html'), 'utf8');
let count = 0;
html = html.replace(/<script src="([\w.-]+\.js)"><\/script>/g, (_, file) => {
  count++;
  // 防止脚本里的 "</script" 提前结束标签
  const code = readFileSync(join(root, file), 'utf8').replace(/<\/script/gi, '<\\/script');
  return `<script>/* ${file} */\n${code}\n</script>`;
});
mkdirSync(join(root, 'dist'), { recursive: true });
const out = join(root, 'dist', 'ember-vigil.html');
writeFileSync(out, html);
console.log(`inlined ${count} scripts -> dist/ember-vigil.html (${(Buffer.byteLength(html) / 1024).toFixed(0)} KB)`);
