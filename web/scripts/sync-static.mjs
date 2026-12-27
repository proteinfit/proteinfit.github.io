// 저장소 루트의 기존 사이트 파일(매일 업데이트가 바꾸는 data.js 등)을 public/ 으로 복사한다.
// 메인 화면은 지금 index.html 을 그대로 쓰고, robots.txt·sitemap.xml 은 Next.js 가 만든다.
import { cpSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..', '..');
const out = join(import.meta.dirname, '..', 'public');
const skip = new Set(['robots.txt', 'sitemap.xml', 'README.md', '.nojekyll']);

rmSync(out, { recursive: true, force: true });
mkdirSync(out);
for (const f of readdirSync(root, { withFileTypes: true })) {
  if (!f.isFile() || skip.has(f.name) || f.name.startsWith('.')) continue;
  cpSync(join(root, f.name), join(out, f.name));
}
console.log('public/ 준비:', readdirSync(out).join(', '));
