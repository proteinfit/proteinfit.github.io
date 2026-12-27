// 정식 주소. Vercel 에서는 프로젝트 기본 도메인을 쓰고, 도메인을 바꾸면 SITE_URL 환경 변수로 지정한다.
export const SITE = (process.env.SITE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')
).replace(/\/$/, '');
