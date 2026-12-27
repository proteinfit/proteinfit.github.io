import './globals.css';
import { SITE } from '../lib/site';

export const metadata = {
  metadataBase: new URL(SITE),
  title: { default: '헬과장 - 맞춤 프로틴 비교·추천', template: '%s | 헬과장' },
  description: '쿠팡 인기 단백질 보충제를 성분·1회 가격·맛·품질로 비교하고, 30초 질문으로 나에게 맞는 프로틴을 추천받으세요.',
  manifest: '/manifest.webmanifest',
  icons: { apple: '/icon-192.png' },
};
export const viewport = { themeColor: '#0D0B0A', width: 'device-width', initialScale: 1 };

// 방문 분석: 메인 화면(index.html)과 같은 규칙 (?me=1 관리자 제외, 공개 주소에서만)
const ANALYTICS = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
(function(){var GA='G-18K1P7PCM1',CL='zk9963d7ku';
try{var q=new URLSearchParams(location.search),me=q.get('me');
if(me==='1')localStorage.setItem('pf_me','1');else if(me==='0')localStorage.removeItem('pf_me');
if(localStorage.getItem('pf_me')==='1')return;}catch(e){}
if(location.hostname!=='proteinfit.github.io'&&!/\\.vercel\\.app$/.test(location.hostname))return;
var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+GA;document.head.appendChild(s);
gtag('js',new Date());gtag('config',GA);
(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/'+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,'clarity','script',CL);
})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <head><script dangerouslySetInnerHTML={{ __html: ANALYTICS }} /></head>
      <body>
        <header className="top"><a href="/" className="brand">헬과장 <small>맞춤 프로틴 비교·추천</small></a></header>
        <main>{children}</main>
        <footer>
          <p>이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p>
          <p><a href="/">전체 비교·맞춤 추천</a> · <a href="/products">전체 제품 목록</a> · <a href="/privacy.html">개인정보처리방침</a></p>
        </footer>
      </body>
    </html>
  );
}
