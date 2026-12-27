# 헬과장 Next.js (Vercel 배포용)

- 메인 화면 `/` = 저장소 루트의 `index.html` 그대로 (빌드 때 `scripts/sync-static.mjs`가 루트 파일을 `public/`으로 복사).
- 제품 상세 페이지 `/products/{번호}` = 루트 `data.js`로 빌드 때 전부 미리 만듦 (번호 = 엑셀 순위 열).
- `/products` 전체 제품 목록, `/sitemap.xml`·`/robots.txt` 자동 생성.
- 매일 업데이트가 루트 `data.js`를 main에 올리면 Vercel이 다시 빌드해서 상세 페이지도 갱신됨.

## Vercel 설정
- Import: `proteinfit/proteinfit.github.io`, **Root Directory = `web`**, Framework = Next.js (나머지 기본값).
- 도메인을 바꾸면 환경 변수 `SITE_URL`(예: `https://example.com`)을 넣어 sitemap·canonical 주소를 맞춤.

## 로컬 확인
```
cd web && npm install && npm run build && npx next start
```
