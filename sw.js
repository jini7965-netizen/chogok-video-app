/* 초곡샬레 영상편집기 — 오프라인 캐시 서비스워커 (v23)
   전략: 설치 시 앱 껍데기 선캐시 → 요청 시 캐시 우선 + 백그라운드 갱신(stale-while-revalidate)
   내비게이션 요청이 오프라인이면 index.html로 폴백.
   v14: 캐시 이름을 앱 버전과 맞추고(chogok-video-v14), 새 버전이 이 화면을 넘겨받으면
        페이지에 SW_UPDATED 를 알려 '새 버전이 있어요 · 다시 열기' 배너를 띄울 수 있게 한다.
   v15: 클립을 톡 누르면 보이는 타임라인 맨 앞으로 부드럽게 정렬(+왼쪽 가장자리 드래그 자동 스크롤,
        Wake Lock release 시 안내 문구 복원) → 캐시 chogok-video-v15.
   v16: 사진·영상을 올린 뒤 타임라인이 오른쪽 빈 여백 끝까지 밀려 방금 넣은 클립이 화면 밖으로
        사라지던 것을 막고(새 클립이 보이는 자리까지만 스크롤) → 캐시 chogok-video-v16.
   v17: 목소리 녹음 구간에서 배경음악을 30%로 자동 줄이고(앞뒤 0.2초 램프), 사진 여러 장을
        배경음악 길이에 맞춰 자동 슬라이드쇼로 넣는다 → 캐시 chogok-video-v17.
   v18: 최근 작업 목록(IndexedDB projects, 최대 10개) — 지난 영상을 골라 이어서 편집·이름 바꾸기·삭제
        → 캐시 chogok-video-v18.
   v19: 포스터 템플릿 14장(7종 × 세로 9:16 · 가로 16:9) — 그림을 누르면 4초 표지 장면으로
        타임라인 맨 앞에 들어가고 어울리는 배경음악이 함께 깔린다.
   v20: 올린 사진이 화면에 크게 보이고, 두 손가락(핀치)·한 손가락·－/＋ 버튼으로 확대·축소·
        위치를 바꾼다(재생·저장·최근 작업·프로젝트 파일·내보내기에 그대로 반영).
        ⛶로 미리보기를 화면 가득 펴서 조절할 수 있다 → 캐시 chogok-video-v20.
   v21: 휴대폰 편집 화면의 윗부분 미리보기 창이 화면 너비에 꽉 차게 보인다(9:16 틀은 가운데 기준으로
        위·아래만 잘라 보여 주고, '⤢ 전체 프레임' 버튼으로 틀 전체를 볼 수 있다. ⛶는 좌우 여백 없이
        틀 전체를 최대한 크게). 사진 조절 막대는 미리보기 바로 아래 별도 줄로 옮겨 사진을 가리지 않는다.
        → 캐시 chogok-video-v21.
   v22: 휴대폰 편집 화면의 타임라인 세로를 172 → 126px 로 줄이고(눈금자·세 트랙·간격 슬림),
        도구 줄·재생 바·하단 탭도 조금씩 줄여 남는 세로 공간을 전부 윗부분 미리보기 창에 준다.
        기기 높이에 맞춰 미리보기가 저절로 커지고(도구 열림 340~360 · ✓ 확인 접힘 470~480),
        화면 아래가 비거나 재생 바·타임라인·탭이 잘리지 않는다 → 캐시 chogok-video-v22.
   v23: 타임라인 세로를 126 → 94px 로 한 번 더 줄이고(눈금자 10 · 영상 28 · 자막·이미지 19 · 음악 15 · 간격 1),
        편집 탭 도구 칸도 124 → 98px 로 컴팩트하게(✓ 확인 줄·프로젝트 버튼 두 줄·자동 저장 안내).
        남는 세로(~62px)는 전부 윗부분 미리보기 창이 가져가 도구 열림 400~410 · ✓ 확인 접힘 500+. → 캐시 chogok-video-v23.
   v24: 사진·영상을 새로 불러오면 '전체 보이기'(contain)가 기본 — 흐린 배경 위에 사진 전체가 잘리지 않고 다 보인다.
        조절 막대에서 '꽉 채우기' 버튼을 없애고 '－ · 100% · ＋ · 전체 보이기 · ↺ 원래대로'만 둔다(＋·핀치로 확대,
        한 손가락으로 이동, 전체 보이기·원래대로 = 처음 전체 보기). 예전에 꽉 채우기로 저장한 클립은 그대로 보인다.
        → 캐시 chogok-video-v24. */
const CACHE = 'chogok-video-v24';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './apple-touch-icon.png',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(ASSETS))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
      .then(() => self.clients.matchAll({ type: 'window' }))
      .then(clients => clients.forEach(c => { try { c.postMessage({ type: 'SW_UPDATED', cache: CACHE }); } catch (e) {} }))
      .catch(() => {})
  );
});

/* v14: 페이지가 '다시 열기'를 누르면 대기 중인 새 버전을 바로 활성화한다 */
self.addEventListener('message', event => {
  const d = event.data;
  if (d === 'SKIP_WAITING' || (d && d.type === 'SKIP_WAITING')) self.skipWaiting();
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  // 같은 출처만 캐시
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put('./index.html', copy)).catch(() => {});
        return res;
      }).catch(() => caches.match('./index.html').then(r => r || caches.match('./')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(cached => {
      const network = fetch(req).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
