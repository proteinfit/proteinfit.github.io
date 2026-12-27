// 전체 제품 목록: 모든 상세 페이지로 가는 링크 (검색 로봇이 페이지를 찾기 쉽게)
import { getData } from '../../lib/data';

export const metadata = {
  title: '전체 단백질 보충제 목록',
  description: '헬과장이 조사한 쿠팡 인기 단백질 보충제 전체 목록. 제품별 단백질 함량, 20g당 가격, 원재료를 확인하세요.',
  alternates: { canonical: '/products' },
};

export default function Products() {
  const { products, meta } = getData();
  return (<>
    <h1>전체 단백질 보충제 {products.length}개</h1>
    <p className="cov">{meta.collected} 쿠팡 판매가 기준 · 쿠팡 랭킹순</p>
    <ul className="plist">
      {products.map(p => (
        <li key={p.r}><a href={`/products/${p.r}`}>{p.short}</a><span className="pr">{p.price != null ? Math.round(p.price).toLocaleString('ko-KR') + '원' : ''}</span></li>
      ))}
    </ul>
  </>);
}
