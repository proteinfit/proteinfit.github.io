// 빌드할 때 저장소 루트의 data.js·imgs.js 를 읽는다 (매일 업데이트가 바꾸는 그 파일).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(/*turbopackIgnore: true*/ process.cwd(), '..');  // 페이지는 모두 빌드 때 만들어져 실행 중엔 안 읽음
const readObj = f => {
  const s = readFileSync(join(root, f), 'utf8');
  return JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1));
};

let cache;
export function getData() {
  if (cache) return cache;
  const { meta, products } = readObj('data.js');
  const imgs = readObj('imgs.js');
  for (const p of products) {
    p.pid = ((p.url || '').match(/\/products\/(\d+)/) || [])[1] || null;
    p.short = p.n.replace(/,\s*\d+(\.\d+)?\s*(kg|g|개|포|Pou\w*).*$/i, '').replace(/,\s*1개.*$/, '').trim();
    p.img = (p.pid && imgs[p.pid]) || null;
    p.servings = p.w && p.ss ? Math.floor(p.w / p.ss) : null;
    p.perServ = p.price && p.w && p.ss ? (p.price * p.ss) / p.w : null;
    if (p.mk === '확인 불가') p.mk = '제조원 미확인';
  }
  products.sort((a, b) => a.r - b.r);
  cache = { meta, products };
  return cache;
}
export const getProduct = r => getData().products.find(p => String(p.r) === String(r));
export const buyUrl = p => p.aff || p.url;
