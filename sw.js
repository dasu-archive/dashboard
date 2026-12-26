// 서비스워커 1단계: 인터넷이 끊겼을 때 브라우저 오류 대신 offline.html을 보여준다.
// - 페이지 이동(navigate) 요청만 다룬다. JSON·assets는 건드리지 않는다 (저장은 2단계).
// - 서버가 응답한 경우(404, 500 포함)는 그대로 보여준다. 네트워크 자체가 실패했을 때만 offline.html.
// - dasu-archive.github.io는 다른 Pages 레포와 Cache Storage를 같이 쓴다.
//   그래서 캐시 이름은 dashboard-로 시작하고, 찾을 때도 내 캐시만, 지울 때도 dashboard-만.

const CACHE_PREFIX = 'dashboard-';
const CACHE = `${CACHE_PREFIX}v1`;
const OFFLINE_URL = new URL('offline.html', self.location).href; // sw.js 위치 기준

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.add(new Request(OFFLINE_URL, { cache: 'reload' }))),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE).map((k) => caches.delete(k))),
    ),
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.mode !== 'navigate') return;
  event.respondWith(
    fetch(event.request).catch(async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(OFFLINE_URL)) || Response.error();
    }),
  );
});
