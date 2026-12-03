/* 매일 history.js 가 갱신되면 실행: 찜한 상품이 '새로' 기록 최저가가 된 구독자에게 웹 푸시.
   새로 = 오늘 판매가가 기록 최저(7일 이상 기록, 기록 중 5% 이상 비쌌던 날 있음)이고, 직전 기록일보다 내려감.
   TEST=1 이면 시트에서 '테스트 대상'=Y 인 구독자에게만, 실제 알림과 같은 문구로 시험 알림. */
const fs = require('fs'), vm = require('vm'), webpush = require('web-push');
const PUB = 'BPPbmEVDy0uUA2wWNUI-nKX-J-V89sB5C-iTQYBaVK3-0isw4sK7XAQmCImYaOUgvZHntNW7lVoqDUkAqPjsfgU';
const {VAPID_PRIVATE_KEY, PUSH_API, PUSH_TOKEN, TEST} = process.env;
const SITE = 'https://proteinfit.github.io/';
if (!VAPID_PRIVATE_KEY || !PUSH_API || !PUSH_TOKEN) { console.log('비밀값이 없어 건너뜀 (VAPID_PRIVATE_KEY, PUSH_API, PUSH_TOKEN)'); process.exit(0); }
webpush.setVapidDetails(SITE, PUB, VAPID_PRIVATE_KEY);

const ctx = {window: {}}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync('history.js', 'utf8'), ctx);
vm.runInContext(fs.readFileSync('data.js', 'utf8'), ctx);
const H = ctx.window.PP_HIST, P = ctx.window.PP_DATA.products, last = H.d.length - 1;
const won = v => Math.round(v).toLocaleString('ko-KR') + '원';
const md = d => d.slice(5).replace('-', '/').replace(/^0/, '').replace('/0', '/');
const shortName = n => n.replace(/,\s*\d+(\.\d+)?\s*(kg|g|개|포|Pou\w*).*$/i, '').replace(/,\s*1개.*$/, '').trim();

const lows = {};
for (const p of P) {
  const pid = ((p.url || '').match(/\/products\/(\d+)/) || [])[1]; if (!pid || p.soldout) continue;
  const a = H.h[pid] || [], vals = a.filter(v => v != null), t = a[last];
  if (vals.length < 7 || t == null) continue;
  const low = Math.min(...vals), high = Math.max(...vals), prev = a.slice(0, last).filter(v => v != null).pop();
  if (t <= low && high >= low * 1.05 && prev != null && t < prev) lows[pid] = {name: shortName(p.n), price: t, prev};
}
console.log(`${md(H.d[last])} 새 기록 최저가: ${Object.keys(lows).length}개`, Object.values(lows).map(x => x.name).join(' / '));

(async () => {
  const r = await fetch(`${PUSH_API}?token=${encodeURIComponent(PUSH_TOKEN)}`, {redirect: 'follow'});
  const j = await r.json(); if (!j.ok) throw new Error('구독자 목록을 못 읽음 (토큰 확인)');
  const gone = []; let sent = 0;
  for (const s of j.subs) {
    let msg = null, hit = [];
    if (TEST === '1') {
      /* 시험: 테스트 대상에게 실제 알림과 같은 문구로 보냄. 찜한 상품 중 새 기록 최저가가 없으면 오늘 새 기록 최저가 상품 1개를 예시로 씀 */
      if (!s.test) continue;
      hit = s.likes.filter(pid => lows[pid]);
      if (!hit.length) hit = Object.keys(lows).slice(0, 1);
      if (!hit.length) msg = {title: '헬과장 시험 알림', body: `오늘은 새 기록 최저가 상품이 없어 시험 문구로 보냅니다. 찜 ${s.likes.length}개`, url: SITE, tag: 'test'};
    } else hit = s.likes.filter(pid => lows[pid]);
    if (!msg && hit.length === 1) { const x = lows[hit[0]]; msg = {title: `♥ 기록 최저가: ${x.name}`, body: `${won(x.price)} (전 기록 ${won(x.prev)}) · ${md(H.d[last])} 오전 기준`, url: SITE + '?low=1'}; }
    else if (!msg && hit.length > 1) msg = {title: `♥ 찜한 상품 ${hit.length}개가 기록 최저가`, body: hit.slice(0, 3).map(p => lows[p].name).join(', ') + ` · ${md(H.d[last])} 오전 기준`, url: SITE + '?low=1'};
    if (!msg) continue;
    try { await webpush.sendNotification(s.sub, JSON.stringify(msg), {TTL: 60 * 60 * 20}); sent++; }
    catch (e) { if (e.statusCode === 404 || e.statusCode === 410) gone.push(s.id); else console.log('발송 실패', s.id, e.statusCode || e.message); }
  }
  if (gone.length) await fetch(PUSH_API, {method: 'POST', body: JSON.stringify({action: 'gone', token: PUSH_TOKEN, ids: gone}), redirect: 'follow'});
  console.log(`구독자 ${j.subs.length}명 중 ${sent}명에게 보냄, 만료 ${gone.length}명 정리`);
})().catch(e => { console.error(e.message); process.exit(1); });
