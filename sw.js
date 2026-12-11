/* 복복이 수유·육아 기록기 — 서비스 워커
   전략: network-first (항상 최신 index.html 우선, 오프라인일 때만 캐시 사용)
   v3: 화면 방향(가로/세로) 전환 · 음성 오인식 보정 반영
   v4: 분유 ml 증감 버튼을 -10/-5/-1/+1/+5/+10 6개로 확장
   v5: 알림/확인 탭(젖병·영양제·위생·목욕) + 날씨·미세먼지 카드
   v6: 가이드 탭(예방접종·건강검진·서산/정부 지원) 추가
   v7: 날씨 카드 미세먼지 최근 값 유지
   v8: 알림·가이드 탭 빨간 숫자 배지(체크 필요 건수) 추가
   v9: 가이드 3분할(아기·엄마아빠·다곰이 심장사상충 일지) · 체온 추이 · 성장 기록 · 오늘 요약 복사
   v10: 음성인식 배너 크게(인식 문장 크게 표시 + 기록 예정/완료 미리보기, 원탭 모드 통일)
   v11: 화면 방향 전환 시 전체화면을 거쳐 실제 화면 회전까지 적용(일반 모바일 브라우저)
   v12: 대기 탭을 한 화면(100dvh) 안에 스크롤 없이 꽉 차는 컴팩트 레이아웃으로 최적화(세로·가로)
   v13: 대기 탭 사진·버튼·글자를 화면 크기에 맞춰 자동 최적화(--sbs 배율) · 같은 말이 두 번 기록되는
        음성 중복 인식 차단(인덱스/정규화 문장/액션 시그니처) · 하단 탭 글자 조금 크게
   v14: ✨ Gemini AI 추가 — 설정 탭 API 키(이 기기 localStorage에만) · AI 자연어/음성 다중 기록 ·
        통계 탭 AI 육아 브리핑·질문 (키 없음/실패/할당량 초과 시 기존 규칙 파서로 폴백)
   v15: Gemini 모델 자동 탐색 — /v1beta/models로 이 키의 가용 모델을 조회해 flash 계열 1순위를 자동 선택,
        선택 모델이 404(종료·이름 변경)면 자동 전환 후 재시도 · 설정에 '모델 새로고침' · AQ. 키 지원 안내 ·
        실패 시 Google 실제 오류 메시지 표시
   v16: 기록 탭을 한 화면 무스크롤 대시보드로 개편 — 왼쪽(가로)/위(세로)에 오늘 통계·마지막 기록(수유·기저귀·
        수면·체온·투약), 오른쪽(가로)/아래(세로)에 큼직한 기록 버튼 9개. 버튼을 누르면 전체 화면 입력 창이
        열리고 저장하면 바로 돌아와 마지막 기록이 즉시 바뀐다. 화면 크기에 맞춰 글자·버튼 자동 확대(--rsc)
   v17: 통계 탭을 한 화면 무스크롤로 — 왼쪽(가로·태블릿)/위(세로)에 월간 달력(기록·메모 표시),
        오른쪽(가로)/아래(세로)에 고른 날짜의 메모·기록 내역과 바로 쓰는 메모 입력칸. 기존 체온·기저귀·
        수유·수면·성장·AI 브리핑은 ‘📊 상세 통계·AI’ 전체 화면 창으로 그대로 유지.
        대기 탭에 ‘주요 알림 · 챙길 것’ 카드 추가 — 가이드 D-7(기한 지남 포함)·심장사상충·위생 주기
   v18: v17의 무스크롤 달력+메모 판을 통계 탭에서 달력 탭으로 옮김 — 달력 탭에서 한 화면에 달력(기록·메모 점)
        과 고른 날짜의 메모·기록 확인, 메모 저장·일정 추가·월 이동이 스크롤 없이 된다. 통계 탭은 원래의
        체온 추이·수유/수면 막대·기저귀 7일 평균·성장 기록·AI 육아 브리핑 화면으로 원복(상세 통계 창 제거)
   v19: 태블릿 큰 화면(1280×800·1024×768 등)에서 대기·기록 탭 글자와 아이콘을 대폭 확대 —
        카드 안 최소 글자 크기(floor) · 기록 타일 글자 상한 확대(--rsc 1.6→2.3 이상) ·
        가로 태블릿은 시계 위·사진 아래 배치로 시계를 카드 폭만큼 크게 · 하단 탭/상단 음성 바도 확대
   v20: 본문 글꼴을 배민 주아체(BM JUA)로 — fonts/BMJUA.woff2·woff를 저장소에 넣고 미리 받아 둠.
        폰트 로드 후 대기·기록·달력 무스크롤 레이아웃을 한 번 더 맞춤(fonts.ready)
        프리캐시는 woff2만(모바일 데이터 절약) — woff는 woff2 실패 때만 받는 예비
   v21: 시계·경과시간 숫자를 고정폭으로 — 주아체에 없는 tnum 대신 숫자 한 자씩 같은 폭 슬롯
        (.numw)에 넣어 초가 바뀌어도 흔들리지 않게 함(11:11:11 = 88:88:88 폭)
        경과시간은 줄바꿈 금지(nowrap) + fitTimeTexts()가 카드 폭에 맞춰 글자 크기를 줄여
        대기·기록 탭에서 '12시간 9분' 같은 값이 항상 한 줄로 들어가게 함
   v22: 대기화면 가로 3칸(시계·사진 / 백색소음기 / 주요알림+날씨)으로 재구성
        · 칸 경계를 좌우로 끌어 너비 조절(2개 핸들, 13~55%) · 비율 localStorage 저장 · 1:1:1 초기화
        · '📐 칸 조절' 버튼으로 조절 모드 ↔ 잠금(기본은 잠금이라 실수로 안 밀림)
        · 칸마다 자기 폭·높이에 맞춰 글자 배율(--sbs)을 따로 계산, 최소 글자 크기(--pz)도 칸 폭에 비례
        · 시계는 '88:88:88' 기준 폭으로 1열 폭에 맞는 최대 크기를 자동 계산 → 오른쪽 잘림 없음
        · AI 질문: 최근 기록이 없어도 막지 않고(기록 없음 안내) 일반 육아·자유 질문에 답변 */
const CACHE_NAME = 'bokbok-care-v22';
const PRECACHE = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './fonts/BMJUA.woff2'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch (e) {
    return;
  }
  // Supabase API, jsDelivr CDN 등 외부 오리진은 그대로 통과
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(async () => {
        const cached = await caches.match(req);
        if (cached) return cached;
        if (req.mode === 'navigate') {
          const shell = await caches.match('./index.html');
          if (shell) return shell;
        }
        return new Response('오프라인 상태입니다.', {
          status: 503,
          statusText: 'Offline',
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      })
  );
});
