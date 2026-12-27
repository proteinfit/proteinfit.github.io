/** @type {import('next').NextConfig} */
export default {
  outputFileTracingRoot: new URL('..', import.meta.url).pathname,
  async rewrites() {
    // 메인 화면 = 기존 index.html 그대로 (public/ 에 복사됨)
    return { beforeFiles: [{ source: '/', destination: '/index.html' }] };
  },
};
