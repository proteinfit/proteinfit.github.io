// 제품 상세 페이지 (메인 화면의 '자세히' 팝업 내용을 주소가 있는 페이지로). 빌드 때 data.js 로 전부 미리 만든다.
import { notFound } from 'next/navigation';
import { getData, getProduct, buyUrl } from '../../../lib/data';

export const dynamicParams = false;
export function generateStaticParams() {
  return getData().products.map(p => ({ r: String(p.r) }));
}

const won = v => (v == null ? '확인 불가' : Math.round(v).toLocaleString('ko-KR') + '원');
const pct = v => (v == null ? '확인 불가' : Math.round(v * 100) + '%');
const gram = v => (v == null ? '—' : v >= 1000 ? `${+(v / 1000).toFixed(v % 1000 ? 2 : 0)}kg` : `${v}g`);
const md = d => (d ? d.slice(5).replace('-', '/') : '');
const V = ({ v }) => (v == null || v === '' ? <span className="na">확인 안 됨</span> : v);
const QD = [['제3자 인증', 25], ['성적서 공개', 20], ['아미노산 조성', 15], ['표시 정확도', 15], ['중금속', 10], ['미생물', 5], ['원료 출처', 5], ['회수 이력 없음', 5]];
const safeU = u => (/^https?:\/\//.test(u || '') ? u : null);

function options(p) {
  if (!p.opts || p.opts.length < 2) return [];
  const L = p.opts.filter(o => o.main || !o.so).map(o => {
    const tw = o.w ? o.w * (o.c || 1) : null, price = o.main && p.price != null ? p.price : o.price;
    const kg = o.w ? (o.w >= 1000 ? +(o.w / 1000).toFixed(3) + 'kg' : Math.round(o.w) + 'g') : null;
    return { ...o, price, size: kg ? kg + (o.c > 1 ? ` × ${o.c}개` : '') : o.c > 1 ? `${o.c}개` : '용량 확인 불가',
      p20: price && tw && p.pct ? (price / (tw * p.pct)) * 20 : null,
      url: o.main ? buyUrl(p) : `https://www.coupang.com/vp/products/${o.pid}?itemId=${o.it}` };
  }).sort((a, b) => a.so - b.so || (a.p20 ?? 1e12) - (b.p20 ?? 1e12));
  return L.length > 1 ? L : [];
}

export async function generateMetadata({ params }) {
  const { r } = await params;
  const p = getProduct(r);
  if (!p) return {};
  const { meta } = getData();
  const bits = [p.sp != null && `1회 단백질 ${p.sp}g`, p.pct != null && `단백질 함량 ${pct(p.pct)}`,
    p.p20 != null && `단백질 20g당 ${won(p.p20)}`, p.price != null && `판매가 ${won(p.price)}(${md(meta.collected)} 기준)`].filter(Boolean);
  const description = `${p.mk} ${p.short}: ${bits.join(', ')}. 원재료·알레르기·맛 옵션·회수 이력까지 한눈에 비교해요.`;
  const img = p.img && /^https?:/.test(p.img) ? p.img : '/banner.jpg';
  return {
    title: `${p.short} 성분·가격 비교`,
    description,
    alternates: { canonical: `/products/${p.r}` },
    openGraph: { title: `${p.short} | 헬과장`, description, url: `/products/${p.r}`, images: [img], type: 'website' },
  };
}

export default async function ProductPage({ params }) {
  const { r } = await params;
  const p = getProduct(r);
  if (!p) notFound();
  const { meta } = getData();
  const u = buyUrl(p), rel = p.aff ? 'sponsored noopener' : 'noopener';
  const opts = options(p), best = opts.find(o => !o.so && o.p20 != null);
  return (
    <article>
      <p className="crumb"><a href="/">헬과장</a> › <a href="/products">전체 제품</a> › {p.short}</p>
      <div className="dt-top">
        {p.img ? <img className="ph" src={p.img} alt={p.short} referrerPolicy="no-referrer" /> : null}
        <div className="info">
          <h1>{p.n}{p.soldout ? <span className="sold">품절</span> : null}</h1>
          <div className="sub">{p.mk} · {p.origin} · 쿠팡 랭킹 {p.r}위 · 리뷰 {p.rev.toLocaleString('ko-KR')}개 · 평점 {p.rating ?? '—'}</div>
          <div className="price">{won(p.price)}</div>
          <div className="unit">
            {p.servings ? `${p.servings}회분(회당 ${won(p.perServ)}) · ` : ''}1스쿱 단백질 {p.sp != null ? p.sp + 'g' : '확인 불가'} · 20g당 {won(p.p20)}
          </div>
          <div className="tags">{p.src ? <span>주원료 {p.src}</span> : null}{p.cert && p.cert !== '표기 없음' ? <span>{p.cert}</span> : null}{(p.flav || []).map(f => <span key={f}>{f}</span>)}{p.leu ? <span>1회 류신 {(Math.round(p.leu / 100) / 10).toFixed(1)}g</span> : null}</div>
          {u ? <a className="btn pri" href={u} target="_blank" rel={rel}>쿠팡에서 보기</a> : null}
          <a className="btn" href="/">비교·맞춤 추천 보기</a>
        </div>
      </div>

      <h2>영양·가격</h2>
      <table><tbody>
        <tr><th>판매가 ({md(meta.collected)})</th><td>{won(p.price)}</td></tr>
        <tr><th>총량</th><td>{p.w ? `${gram(p.w)}${p.ss && p.servings ? ` · 1회 ${p.ss}g 기준 약 ${p.servings}회분` : ''}` : '확인 불가'}</td></tr>
        <tr><th>1회 제공량 / 단백질</th><td>{p.ss ?? '—'}g / {p.sp ?? '—'}g</td></tr>
        <tr><th>1스쿱 가격</th><td>{p.perServ != null ? won(p.perServ) : <V v={null} />}</td></tr>
        <tr><th>단백질 함량</th><td>{pct(p.pct)}</td></tr>
        <tr><th>단백질 20g당 가격</th><td>{won(p.p20)}</td></tr>
        <tr><th>맛있어요</th><td>{p.taste == null ? '설문 없음' : pct(p.taste)}</td></tr>
      </tbody></table>

      {opts.length ? (<>
        <h2>맛·용량 옵션 <span className="cov">{opts.length}개 · 단백질 20g당 싼 순</span></h2>
        <table><thead><tr><th>맛</th><th>용량</th><th className="n">가격</th><th className="n">20g당</th></tr></thead><tbody>
          {opts.map((o, i) => (
            <tr key={i}>
              <td><a href={o.url} target="_blank" rel={o.main ? rel : 'noopener'}>{o.f && o.f !== '표기 없음' ? o.f : '기본'}</a>{o === best ? <span className="cov"> · 20g당 최저</span> : null}</td>
              <td>{o.size}</td><td className="n">{o.so ? '품절' : won(o.price)}</td><td className="n">{o.p20 != null ? won(o.p20) : '—'}</td>
            </tr>))}
        </tbody></table>
        <p className="cov">가격은 쿠팡 순위 목록에서 마지막으로 본 날 기준이라 지금과 다를 수 있어요.</p>
      </>) : null}

      <h2>맛·알레르기·영양 <span className="cov">{p.checked ? `확인일 ${p.checked}` : '라벨 조사 전'}</span></h2>
      <table><tbody>
        <tr><th>맛</th><td><V v={p.flavText} /></td></tr>
        <tr><th>우유 함유</th><td><V v={p.milk} /></td></tr>
        <tr><th>대두 함유</th><td><V v={p.soy} /></td></tr>
        <tr><th>락토프리 표기</th><td><V v={p.lacfree} /></td></tr>
        <tr><th>1회 칼로리</th><td>{p.kcal != null ? p.kcal + 'kcal' : <V v={null} />}</td></tr>
        <tr><th>1회 당류 · 탄수화물 · 지방</th><td>{[p.sugar, p.carb, p.fat].map(v => (v == null ? '—' : v + 'g')).join(' · ')}</td></tr>
      </tbody></table>

      <h2>알레르기 유발물질 표시</h2><p><V v={p.algText} /></p>
      <h2>{p.ingFull ? '원재료 전체' : '원재료 앞 3개'}</h2><p>{p.ingFull || p.ing}</p>

      {p.qhs || (p.qh && p.qh.length) ? (<>
        <h2>회수·부적합 이력 <span className="cov">{p.qhd ? `공식 기록 확인일 ${p.qhd}` : ''}</span></h2>
        {p.qh && p.qh.length ? (
          <ul>{p.qh.map((h, i) => <li key={i}><b>{h.d || '날짜 미상'} · {h.k}</b>{h.c ? ` — ${h.c}` : ''}{h.res ? <span className="cov"> (해소 여부: {h.res})</span> : null}{safeU(h.u) ? <> <a href={h.u} target="_blank" rel="noopener">공식 출처</a></> : null}</li>)}</ul>
        ) : p.qhs === '이력 없음' ? <p>식품의약품안전처 공개 기록(식품안전나라·수입식품정보마루)에서 이 제품의 회수·판매중지·부적합 기록을 찾지 못했어요.{p.qhn ? ` ${p.qhn}` : ''}</p>
          : <p>{p.qhs}{p.qhn ? ` ${p.qhn}` : ''}</p>}
        {p.qo && p.qo.length ? (<>
          <p><b>같은 제조원의 다른 제품 기록</b> <span className="cov">이 제품의 기록이 아니에요</span></p>
          <ul>{p.qo.map((h, i) => <li key={i}>{h.d} · {h.k}{h.c ? ` — ${h.c}` : ''}</li>)}</ul>
        </>) : null}
      </>) : null}

      <h2>품질 참고 점수 <span className="cov">추천 순위에는 반영하지 않아요</span></h2>
      <table><tbody>
        {QD.map(([l, m], i) => <tr key={l}><th>{l}</th><td className="n">{p.qd[i]}/{m}</td></tr>)}
        <tr><th><b>총점</b></th><td className="n"><b>{p.q}/100</b></td></tr>
      </tbody></table>
      <p className="cov">제3자 인증·성적서처럼 공개 자료로 확인된 항목만 점수를 준 값이에요. 낮은 점수가 품질이 나쁘다는 뜻은 아니에요.</p>

      <h2>라벨 확인</h2>
      <table><tbody>
        <tr><th>영양정보 미게시</th><td>{p.nopost ? <span className="warn">미게시 · {p.nopost}</span> : '없음 (판매 페이지에 게시)'}</td></tr>
        <tr><th>라벨 표기 문제</th><td>{p.lblx ? <span className="warn">있음 · {p.lblx}</span> : '없음'}</td></tr>
        <tr><th>Non-GMO · 대두·옥수수 원료</th><td>{p.gmo} · 대두·옥수수 {p.soycorn}</td></tr>
      </tbody></table>

      {p.memo ? (<><h2>조사 메모</h2><p>{p.memo}</p></>) : null}
      <p>{u ? <a className="btn pri" href={u} target="_blank" rel={rel}>쿠팡에서 보기</a> : null}<a className="btn" href="/">다른 제품과 비교하기</a></p>
    </article>
  );
}
