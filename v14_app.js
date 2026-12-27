

/* ══════════════════════════════════════════════════════════════
   천명록 v9 — 주제 선선택 퍼널 · 심플 UX
   STEP 1 주제 선택 홈(알약 카테고리 + 질문형 카드)
   STEP 2 기본 정보 입력 (선택 주제 배지)
   STEP 3 집중 결과 (컴팩트 요약 · 고른 분야 무료 맛보기 · 3단 가격)
   ══════════════════════════════════════════════════════════════ */
(() => {
  const Eng = window.SAJU_ENGINE;
  const Con = window.CONTENT;
  const LOCK_SVG = '<span class="lock-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg></span>';
  const STORE_KEY = 'cmr_store_v3';
  const PROFILE_KEY = 'cmr_profile_v9';
  const PRICE = { single: 4900, pkg: 9900, pass: 19900 };
  const UNLOCK_CODES = { '8401': 'single', '8403': 'pkg', '8410': 'pass' };
  const CODE_ERR = '확인 코드가 맞지 않아요. 오픈채팅으로 다시 확인해 주세요.';
  const TIER_KO = { single: '한 분야', pkg: '3종', pass: '전체' };
  const BANK = { bank: '농협', account: '485810-52-120791', owner: '임재대' };
  const OPEN_CHAT = { url: 'https://open.kakao.com/o/gwnQFzXi', label: 'https://open.kakao.com/o/gwnQFzXi' };
  const DEPOSIT_STATUS = { pending: '입금 확인 대기', confirmed: '입금 확인 완료' };
  const ADMIN_PIN = '0124';
  /* GA4 — 실패해도 앱이 멈추지 않게 감싼다 */
  const track = (name, params) => { try { if (typeof gtag === 'function') gtag('event', name, params || {}); } catch (e) {} };

  const state = {
    saju: null, input: null, analysis: null,
    mode: 'theme', focus: 'wealth', lens: 'yeonhae', partner: null,
    purchases: {}, pass: false, pkgSlots: 0,
    pendingProduct: 'single', depositor: '', visitorId: null,
    gender: '남', cal: 'solar', homeCat: 'all',
    entryKey: null, entered: false
  };
  let adminUnlocked = false;

  /* ── 홈 주제 데이터 ────────────────────────────────────── */
  const CATS = [
    { k: 'all', label: '전체' },
    { k: 'wealth', label: '재물운' },
    { k: 'biz', label: '사업운' },
    { k: 'career', label: '직장운' },
    { k: 'love', label: '연애운' },
    { k: 'gunghap', label: '궁합' },
    { k: 'child', label: '자녀운' },
    { k: 'health', label: '건강운' },
    { k: 'yearflow', label: '신년운세' },
    { k: 'people', label: '귀인운' },
    { k: 'estate', label: '부동산운' }
  ];
  const HOMES = [
    { key: 'wealth', q: '돈도 일도, 언제쯤 풀릴까?', sub: '새는 곳과 들어오는 문 · 2026년 돈의 흐름' },
    { key: 'biz', q: '내 판은 언제 커질까?', sub: '혼자 벌이기와 사람과 키우기 사이' },
    { key: 'career', q: '직장에서 언제 인정받을까?', sub: '내 그릇에 맞는 자리와 시기' },
    { key: 'love', q: '내 사람은 언제 찾아올까?', sub: '배우자 자리에 찍힌 인연의 결' },
    { key: 'gunghap', q: '우리는 잘 맞을까?', sub: '두 사람의 기운을 겹쳐 보기' },
    { key: 'child', q: '자식·작품 인연은 있을까?', sub: '낳고 기르는 힘이 있는지' },
    { key: 'health', q: '어디가 먼저 지칠까?', sub: '몸이 보내는 신호와 계절의 온도' },
    { key: 'yearflow', q: '올해는 어떤 한 해일까?', sub: '밀어도 되는 해와 지켜야 하는 해' },
    { key: 'people', q: '내 귀인은 누구일까?', sub: '도움을 부르는 자리와 먼저 할 말' },
    { key: 'estate', q: '집과 서류, 언제 잡힐까?', sub: '문서를 쥐는 힘과 계약의 시기' }
  ];
  const ALL_ITEM = { key: 'all', icon: '📜', name: '10종 전체 + 15장', han: '', q: '앞으로 내 인생에 무슨 일이 생길까?', sub: '열 가지 운세 전부 + 90세까지의 15장 지도' };
  const EMPTY_FALLBACK = { icon: '🔮', name: '사주', han: '命' };

  /* ── v11 · ?theme= 링크 키 매핑 ──────────────────────────
     쇼츠·스레드 링크에 붙이는 영문 키(짧은 쪽)와 앱 안의 키, 한글 이름을 모두 같은 주제로 모은다. */
  const THEME_ALIAS = {
    wealth: 'wealth', money: 'wealth', 재물운: 'wealth', 재물: 'wealth', 돈: 'wealth',
    love: 'love', 연애운: 'love', 연애: 'love', 사랑: 'love',
    compat: 'gunghap', gunghap: 'gunghap', 궁합: 'gunghap', 궁합운: 'gunghap',
    career: 'career', 직장운: 'career', 직장: 'career', 직업운: 'career',
    business: 'biz', biz: 'biz', 사업운: 'biz', 사업: 'biz',
    health: 'health', 건강운: 'health', 건강: 'health',
    children: 'child', child: 'child', 자녀운: 'child', 자녀: 'child', 자식운: 'child',
    newyear: 'yearflow', yearflow: 'yearflow', 신년운세: 'yearflow', 신년: 'yearflow', 신년운: 'yearflow', 올해운세: 'yearflow',
    noble: 'people', people: 'people', 귀인운: 'people', 귀인: 'people',
    realestate: 'estate', estate: 'estate', 부동산운: 'estate', 부동산: 'estate',
    all: 'all', 전체: 'all', 전부: 'all'
  };
  /* 공유·링크에 쓰는 정식 키 */
  const THEME_SHARE_KEY = { wealth: 'wealth', love: 'love', gunghap: 'compat', career: 'career', biz: 'business',
    health: 'health', child: 'children', yearflow: 'newyear', people: 'noble', estate: 'realestate', all: 'all' };
  const LIVE_URL = 'https://jdl840-hub.github.io/cheonmyeongrok/';
  function normTheme(v) {
    if (v === null || v === undefined) return null;
    const raw = String(v).trim();
    if (!raw) return null;
    return THEME_ALIAS[raw.toLowerCase()] || THEME_ALIAS[raw] || null;
  }
  function themeFromUrl() {
    try { return normTheme(new URLSearchParams(location.search).get('theme')); } catch (e) { return null; }
  }
  function syncThemeUrl(k) {
    try {
      const u = new URL(location.href);
      if (k) u.searchParams.set('theme', THEME_SHARE_KEY[k] || k);
      else u.searchParams.delete('theme');
      history.replaceState(null, '', u.pathname + (u.search || '') + (u.hash || ''));
    } catch (e) {}
  }

  /* ── 분야별 전담 도사 ──────────────────────────────────── */
  const CHAR_IMG = window.CHAR_IMG || {};
  const CHARS = {
    yeonhal: { name: '예리 할머니 도사', short: '예리 할머니', tag: '만세력 40년 · 큰스승', emoji: '👵', img: CHAR_IMG.yeonhal || '' },
    seoyeon: { name: '서연 명리사', short: '서연 명리사', tag: '모던 한복 · 인연과 일', emoji: '👘', img: CHAR_IMG.seoyeon || '' },
    cheongmyeong: { name: '청명 애기동자', short: '청명 동자', tag: '총명한 동자 · 몸과 자식', emoji: '🧒', img: CHAR_IMG.cheongmyeong || '' },
    hyunwoo: { name: '현우 풍수 도사', short: '현우 도사', tag: '풍수 40년 · 돈과 판', emoji: '🧔', img: CHAR_IMG.hyunwoo || '' },
    wolha: { name: '예리 할머니', short: '예리 할머니', tag: '인생 지도 · 15장', emoji: '🌙', img: CHAR_IMG.yeonhal || '' },
    mukhwang: { name: '서연 명리사', short: '서연 명리사', tag: '다섯 가지 눈 해설', emoji: '📖', img: CHAR_IMG.seoyeon || '' }
  };
  const THEME_CHAR = {
    wealth: 'hyunwoo', biz: 'hyunwoo', estate: 'hyunwoo',
    love: 'seoyeon', gunghap: 'seoyeon', career: 'seoyeon',
    child: 'cheongmyeong', health: 'cheongmyeong',
    yearflow: 'yeonhal', people: 'yeonhal', all: 'yeonhal'
  };
  const THEME_LINE = {
    wealth: '돈의 물길이 열리는 해를 짚어드려요.',
    biz: '판을 키울 때와 지킬 때, 그 갈림길을 봅니다.',
    estate: '문서 한 장이 집 한 채를 지킵니다. 그 시점을 보죠.',
    love: '내 사람이 오는 문, 그 시기를 읽어드릴게요.',
    gunghap: '두 사람의 빈 곳을 서로 채우는지 봐요.',
    career: '인정받는 자리는 따로 있어요. 그 자리를 찾아드릴게요.',
    child: '기르는 힘이 있는지, 제가 솔직하게 말할게요!',
    health: '몸이 먼저 지치는 곳, 제가 콕 짚어볼게요!',
    yearflow: '올해가 밀 해인지 쉬는 해인지, 같이 보자꾸나.',
    people: '귀인은 기다리는 게 아니라 부르는 거란다.',
    all: '앞으로 네 인생, 열다섯 장을 함께 펼쳐 보자꾸나.'
  };
  const charOf = key => CHARS[THEME_CHAR[key] || 'yeonhal'];

  /* ── 저장소 ─────────────────────────────────────────────── */
  function seedStore() { return { visits: 0, views: 0, themeViews: {}, visitors: [], payments: [], logs: [] }; }
  function withPayments(s) {
    if (Array.isArray(s.payments)) return s;
    s.payments = (s.visitors || []).filter(v => (v.paid || 0) > 0).map(v => ({
      id: newId('p'), at: v.paidAt || v.createdAt || Date.now(), visitorId: v.id,
      name: v.name, depositor: v.depositor || v.name, kind: v.paid >= PRICE.pass ? 'pass' : v.paid >= PRICE.pkg ? 'pkg' : 'single',
      label: '풀이 열람', amount: v.paid, method: '계좌이체', status: v.payStatus === 'pending' ? 'pending' : 'confirmed'
    })).sort((a, b) => b.at - a.at);
    return s;
  }
  function loadStore() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) { const s = JSON.parse(raw); if (s && Array.isArray(s.visitors)) return withPayments(s); }
    } catch (e) {}
    return seedStore();
  }
  let store = loadStore();
  function saveStore() { try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) {} }
  function newId(p) { return p + Math.random().toString(36).slice(2, 8); }

  /* ── 유틸 ───────────────────────────────────────────────── */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const won = n => n.toLocaleString('ko-KR') + '원';
  const pad = n => String(n).padStart(2, '0');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function toast(msg, ms) {
    const t = $('#toast'); t.innerHTML = msg; t.classList.add('on');
    clearTimeout(t._tm); t._tm = setTimeout(() => t.classList.remove('on'), ms || 2600);
  }
  function show(id) {
    $$('.screen').forEach(s => s.classList.remove('active'));
    const el = document.getElementById(id); if (el) el.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
  function elCls(i) { return 'e' + i; }
  const STEM_EMOJI = { '甲': '🌲', '乙': '🌿', '丙': '☀️', '丁': '🕯️', '戊': '⛰️', '己': '🌾', '庚': '🪓', '辛': '💎', '壬': '🌊', '癸': '🌧️' };
  const EW = { '목': '나무', '화': '불', '토': '흙', '금': '쇠', '수': '물' };
  const GOD_EASY = {
    '비견': '나와 같은 기운', '겁재': '겨루는 기운', '식신': '만드는 재주', '상관': '표현하는 재주',
    '편재': '움직이는 돈', '정재': '모으는 돈', '편관': '밀어붙이는 책임', '정관': '직장·명예',
    '편인': '남다른 배움', '정인': '배움·도움'
  };
  const GRP_SHORT = { 비겁: '나·동료', 식상: '재주·표현', 재성: '돈·성과', 관성: '책임·이름', 인성: '배움·도움' };
  const BADGE_KO = b => b === 'g' ? '밀어도 좋은 해' : b === 'r' ? '힘 빼고 지키는 해' : '천천히 가는 해';
  const REL_KO = { 합: '붙는 자리', 충: '부딪히는 자리', 형: '긁히는 자리', 파: '갈라서는 자리', 해: '서운한 자리' };
  const yearGod = yy => `${yy.stemGod}·${yy.branchGod}`;
  const BADGE_EMOJI = b => b === 'g' ? '🟢' : b === 'r' ? '🔴' : '🟡';
  const calLabel = c => c === 'solar' ? '양력' : c === 'lunarLeap' ? '음력(윤달)' : '음력';

  /* ── 내 정보 저장 (자동 저장 OFF · 항상 빈칸에서 시작) ────── */
  function saveProfile(input) {
    /* 저장하지 않음. 예전 버전이 남긴 흔적이 있으면 함께 지운다. */
    try { localStorage.removeItem(PROFILE_KEY); } catch (e) {}
  }
  function loadProfile() {
    /* 불러오지 않음. 폰에 이미 남아 있던 저장 정보도 접속 시 바로 지운다. */
    try { localStorage.removeItem(PROFILE_KEY); } catch (e) {}
    return null;
  }
  function clearProfile() { try { localStorage.removeItem(PROFILE_KEY); } catch (e) {} }
  function profileLine(p) {
    const h = (p.hour === null || p.hour === undefined) ? '시간 모름' : `${Eng.HOURS[p.hour].name} ${Eng.HOURS[p.hour].range}`;
    return `${calLabel(p.calendar)} ${p.y}.${pad(p.m)}.${pad(p.d)} · ${h}`;
  }

  /* ══════════ STEP 1 · 홈 ══════════ */
  function catbarHTML(active, prefix) {
    return CATS.map(c => `<button type="button" class="cat${c.k === active ? ' on' : ''}" data-${prefix}="${c.k}"${c.k === active ? ' aria-current="true"' : ''}>${c.label}</button>`).join('');
  }
  function themeCardHTML(item, compact) {
    const isAll = item.key === 'all';
    const t = isAll ? ALL_ITEM : Con.THEMES[item.key];
    const c = charOf(item.key);
    const picked = !!state.entered && (isAll ? state.mode === 'all' : (state.mode === 'theme' && state.focus === item.key));
    const badge = picked ? '<span class="tc-free">✓ 선택됨</span>'
      : isAll ? '<span class="tc-badge">★ 인기 추천</span>' : '<span class="tc-free">무료</span>';
    return `<button type="button" class="tcard${isAll ? ' all' : ''}${compact ? ' sm' : ''}${picked ? ' sel' : ''}" data-k="${item.key}"${picked ? ' aria-current="true"' : ''}>
      <span class="tc-body">
        <span class="tc-top"><span class="tc-name">${t.name}</span>${t.han ? `<span class="tc-han">${t.han}</span>` : ''}${badge}</span>
        <span class="tc-q">${item.q}</span>
        <span class="tc-sub">${item.sub}</span>
        <span class="tc-who"><b>${c.short}</b> · “${THEME_LINE[item.key] || ''}”</span>
        <span class="tc-cta">${isAll ? '10종 전체 무료로 맛보기' : '이 분야 무료로 보기'} <i aria-hidden="true">→</i></span>
      </span>
      <span class="tc-frame">
        <span class="tc-portrait">${c.img ? `<img src="${c.img}" alt="${esc(c.short)} 초상" decoding="async">` : `<span class="av-fb">${c.emoji}</span>`}</span>
        <span class="tc-ico" aria-hidden="true">${t.icon}</span>
        <span class="tc-tag">${esc(c.tag)}</span>
      </span>
    </button>`;
  }
  function renderHome() {
    $('#catbar').innerHTML = catbarHTML(state.homeCat, 'c');
    const tl = $('#theme-list');
    if (state.homeCat === 'all') {
      /* 전체 탭 — 큰 추천 카드 하나 + 열 가지 운세는 2열 카드로 */
      tl.innerHTML = themeCardHTML(ALL_ITEM) +
        `<div class="thin-h"><span>열 가지 운세</span><em>한 곳만 골라도 무료</em></div>` +
        `<div class="thin-grid">${HOMES.map(h => themeCardHTML(h, true)).join('')}</div>`;
    } else {
      tl.innerHTML = HOMES.filter(h => h.key === state.homeCat).map(h => themeCardHTML(h)).join('');
    }
    $$('#catbar [data-c]').forEach(b => b.onclick = () => { state.homeCat = b.dataset.c; renderHome(); });
    $$('#theme-list [data-k]').forEach(b => b.onclick = () => startTheme(b.dataset.k));
    renderSavedStrip();
  }
  function renderSavedStrip() {
    const el = $('#saved-strip'); if (!el) return;
    const p = loadProfile();
    if (!p) { el.hidden = true; el.innerHTML = ''; return; }
    el.hidden = false;
    el.innerHTML = `<span class="ss-ico">📌</span>
      <span class="ss-tx"><b>${esc(p.name || '내')} 님</b> · ${profileLine(p)}<em>저장된 정보로 바로 볼 수 있어요</em></span>
      <button type="button" class="mini-btn" id="ss-edit">정보 변경</button>`;
    const b = $('#ss-edit'); if (b) b.onclick = () => openInput();
  }
  function startTheme(k) {
    track('select_theme', { theme: k });
    if (k === 'all') { state.mode = 'all'; }
    else { state.mode = 'theme'; state.focus = k; }
    state.entered = true;
    syncThemeUrl(k);
    if (state.mode === 'theme') { store.themeViews = store.themeViews || {}; store.themeViews[k] = (store.themeViews[k] || 0) + 1; saveStore(); }
    const p = loadProfile();
    if (p) runWith(p); else { resetForm({ quiet: true }); openInput(); }
  }
  function runWith(p) {
    const input = {
      y: +p.y, m: +p.m, d: +p.d, calendar: p.calendar || 'solar',
      hour: (p.hour === null || p.hour === undefined || p.hour === '') ? null : +p.hour,
      name: (p.name || '').trim() || '손님', gender: p.gender || '남',
      phone: p.phone || '', consent: !!p.consent
    };
    const saju = Eng.computeSaju(input);
    if (saju.error) { toast(saju.error); openInput(); return; }
    state.input = input; state.saju = saju;
    state.analysis = C8DATA.analyze(saju, input);
    state.partner = null; state.purchases = {}; state.pass = false; state.pkgSlots = 0; state.depositor = '';
    state.lens = (state.mode === 'theme' && C8.TM[state.focus]) ? (C8.TM[state.focus].lens || 'yeonhae') : 'yeonhae';
    recordReading(input, saju);
    renderResult();
    show('scr-result');
  }

  /* ══════════ STEP 2 · 입력 ══════════ */
  function openInput() {
    show('scr-input');
    paintPicked();
    fillFormFromProfile();
  }
  function currentCard() {
    if (state.mode === 'all') return ALL_ITEM;
    const t = Con.THEMES[state.focus] || EMPTY_FALLBACK;
    return { key: state.focus, icon: t.icon, name: t.name, han: t.han, q: C8.themeQuestion(state.focus) };
  }
  function paintPicked() {
    const c = currentCard();
    const badge = $('#picked-badge');
    if (badge) badge.innerHTML = `<span class="pb-k">선택한 풀이</span><span class="pb-v">${c.icon} ${c.name}</span><span class="pb-q">${c.q || ''}</span>`;
    const entry = $('#entry-note');
    if (entry) {
      const fromLink = !!state.entryKey && ((state.mode === 'all' && state.entryKey === 'all') || (state.mode === 'theme' && state.focus === state.entryKey));
      if (fromLink) {
        entry.hidden = false;
        const label = state.mode === 'all' ? '10종 전체' : c.name;
        entry.innerHTML = `<span class="en-ico" aria-hidden="true">${c.icon}</span>
          <span class="en-tx"><b>선택하신 [${label}] 무료 풀이가 바로 준비됐어요</b>
          <em>이름과 생년월일만 넣으면 바로 볼 수 있어요 · 결제 없이</em></span>`;
      } else {
        entry.hidden = true; entry.innerHTML = ''; entry.classList.remove('pulse');
      }
    }
    const sub = $('#f-submit-sub');
    if (sub) sub.textContent = state.mode === 'all' ? '인생지도 기본 풀이' : `${c.name} 기본 풀이`;
    const psub = $('#btn-paid-sub');
    if (psub) psub.textContent = state.mode === 'all' ? '10종 전체 · 4,900원~' : `${c.name} 세부 풀이 · 4,900원~`;
    const pcta = $('#partner-cta');
    if (pcta) {
      pcta.hidden = state.mode !== 'theme' || state.focus !== 'gunghap';
      const note = $('#partner-cta-note');
      if (note) note.textContent = state.partner ? `${state.partner.input.name || '상대방'} 님 정보가 들어 있어요. 눌러서 바꿀 수 있어요.` : '상대방 생일을 넣으면 두 사람 기운을 겹쳐 봐요.';
    }
    renderSavedStrip();
  }
  function initForm() {
    const ySel = $('#f-year'), mSel = $('#f-month'), dSel = $('#f-day'), hSel = $('#f-hour');
    ySel.add(new Option('년', ''));
    for (let y = 2049; y >= 1900; y--) ySel.add(new Option(y + '년', y));
    mSel.add(new Option('월', ''));
    for (let m = 1; m <= 12; m++) mSel.add(new Option(m + '월', m));
    resetDaySelect(dSel);
    hSel.add(new Option('태어난 시간을 선택해 주세요', ''));
    hSel.add(new Option('시간 모름 (세 기둥으로도 봐드려요)', 'none'));
    Eng.HOURS.forEach(h => hSel.add(new Option(`${h.name} ${h.han} · ${h.range}`, h.i)));
    hSel.value = '';
    hSel.onchange = () => setFieldError('f-hour', false);

    bindSeg('#f-gender', v => { state.gender = v; });
    bindSeg('#f-cal', v => { state.cal = v; syncDays(); });
    ySel.onchange = mSel.onchange = () => { setFieldError('f-birth', false); syncDays(); };
    dSel.onchange = () => { setFieldError('f-birth', false); updateDateHint(); };
    $('#f-name').addEventListener('input', () => setFieldError('f-name', false));
    $('#f-phone').addEventListener('input', e => {
      const d = e.target.value.replace(/\D/g, '').slice(0, 11);
      e.target.value = d.length > 7 ? `${d.slice(0, 3)}-${d.slice(3, d.length - 4)}-${d.slice(-4)}`
        : d.length > 3 ? `${d.slice(0, 3)}-${d.slice(3)}` : d;
    });
    $('#btn-reset').onclick = resetForm;
    $('#form').addEventListener('submit', onSubmit);
    updateDateHint();
  }
  function fillFormFromProfile() {
    const p = loadProfile(); if (!p) return;
    if ($('#f-name').value) return; /* 사용자가 이미 입력 중이면 건드리지 않음 */
    $('#f-name').value = p.name || '';
    $('#f-phone').value = p.phone || '';
    $('#f-consent').checked = !!p.consent;
    state.gender = p.gender || '남';
    state.cal = p.calendar || 'solar';
    $$('#f-gender button').forEach(b => b.classList.toggle('on', b.dataset.v === state.gender));
    $$('#f-cal button').forEach(b => b.classList.toggle('on', b.dataset.v === state.cal));
    $('#f-year').value = p.y || '';
    $('#f-month').value = p.m || '';
    syncDays();
    $('#f-day').value = p.d || '';
    $('#f-hour').value = (p.hour === null || p.hour === undefined) ? 'none' : String(p.hour);
    updateDateHint();
  }
  function resetForm(opts) {
    const quiet = !!(opts && opts.quiet);
    $('#f-name').value = '';
    $('#f-phone').value = '';
    $('#f-consent').checked = false;
    ['#f-year', '#f-month', '#f-day', '#f-hour'].forEach(s => { $(s).value = ''; });
    resetDaySelect($('#f-day'));
    state.gender = '남'; state.cal = 'solar';
    $$('#f-gender button').forEach(b => b.classList.toggle('on', b.dataset.v === '남'));
    $$('#f-cal button').forEach(b => b.classList.toggle('on', b.dataset.v === 'solar'));
    ['f-name', 'f-birth', 'f-hour'].forEach(k => setFieldError(k, false));
    clearProfile();
    if (typeof renderSavedStrip === 'function') renderSavedStrip();
    updateDateHint();
    if (quiet) return;
    toast('입력값을 모두 지웠어요.');
    try { $('#f-name').focus(); } catch (e) {}
  }
  function bindSeg(sel, cb) {
    const wrap = $(sel); if (!wrap) return;
    wrap.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      $$('button', wrap).forEach(x => x.classList.toggle('on', x === b));
      cb(b.dataset.v);
    });
  }
  const daysInMonth = (y, m) => new Date(y, m, 0).getDate();
  function resetDaySelect(dSel) { dSel.innerHTML = ''; dSel.add(new Option('일', '')); dSel.value = ''; }
  function setFieldError(which, on) { const err = $('#' + which + '-err'); if (err) err.hidden = !on; }
  function flagField(el, msg) {
    if (msg) toast(msg, 2800);
    if (!el) return;
    el.classList.add('is-invalid');
    clearTimeout(el._badTm); el._badTm = setTimeout(() => el.classList.remove('is-invalid'), 2200);
    try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {}
    setTimeout(() => { try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } }, 80);
  }
  function syncDays() {
    const y = +$('#f-year').value, m = +$('#f-month').value, dSel = $('#f-day');
    const prev = dSel.value;
    if (!y || !m) { resetDaySelect(dSel); updateDateHint(); return; }
    let max;
    if (state.cal === 'solar') max = daysInMonth(y, m);
    else max = Eng.lunarMonthLen(y, m, state.cal === 'lunarLeap') || 30;
    dSel.innerHTML = ''; dSel.add(new Option('일', ''));
    for (let d = 1; d <= max; d++) dSel.add(new Option(d + '일', d));
    dSel.value = prev && +prev <= max ? prev : '';
    updateDateHint();
  }
  function updateDateHint() {
    const y = +$('#f-year').value, m = +$('#f-month').value, d = +$('#f-day').value;
    const hint = $('#date-hint');
    if (!y || !m || !d) { hint.className = 'hint'; hint.textContent = '년 · 월 · 일을 차례로 골라 주세요.'; return; }
    if (state.cal === 'solar') {
      const l = Eng.solarToLunar(y, m, d);
      hint.className = 'hint';
      hint.textContent = l ? `양력 ${y}.${pad(m)}.${pad(d)} 그대로 풀이합니다 (음력 ${l.y}.${pad(l.m)}.${pad(l.d)}${l.leap ? ' 윤달' : ''})` : '';
      return;
    }
    const leapMonth = Eng.lunarLeapMonthOf(y);
    if (state.cal === 'lunarLeap') {
      if (!leapMonth) { hint.className = 'hint warn'; hint.textContent = `${y}년에는 윤달이 없어요. 음력(평달)로 다시 골라 주세요.`; return; }
      if (m !== leapMonth) { hint.className = 'hint warn'; hint.textContent = `${y}년 윤달은 ${leapMonth}월뿐이에요. 윤${leapMonth}월로 골라 주세요.`; return; }
    }
    const s = Eng.lunarToSolar(y, m, d, state.cal === 'lunarLeap');
    hint.className = 'hint';
    hint.textContent = s ? `음력 ${y}.${m}.${d} → 양력 ${s.y}.${pad(s.m)}.${pad(s.d)}` : '';
  }

  /* ── 제출 → STEP 3 ──────────────────────────────────────── */
  function readForm(opts) {
    const paid = !!(opts && opts.paid);
    const nameEl = $('#f-name');
    if (!nameEl.value.trim()) { setFieldError('f-name', true); flagField(nameEl, paid ? '성함을 넣으면 결제 옵션이 바로 열려요.' : '성함을 입력해 주세요.'); return null; }
    setFieldError('f-name', false);
    const yEl = $('#f-year'), mEl = $('#f-month'), dEl = $('#f-day');
    if (!yEl.value || !mEl.value || !dEl.value) {
      setFieldError('f-birth', true);
      flagField(!yEl.value ? yEl : !mEl.value ? mEl : dEl, paid ? '생년월일을 넣으면 결제 옵션이 바로 열려요.' : '생년월일을 입력해 주세요.');
      return null;
    }
    setFieldError('f-birth', false);
    const y = +yEl.value, m = +mEl.value, d = +dEl.value;
    if (state.cal === 'lunarLeap') {
      const lm = Eng.lunarLeapMonthOf(y);
      if (!lm) { toast('그 해에는 윤달이 없어요. 음력(평달)로 다시 골라 주세요.'); return null; }
      if (lm !== m) { toast(`${y}년 윤달은 ${lm}월뿐이에요. 윤${lm}월로 골라 주세요.`); return null; }
    }
    const hourVal = $('#f-hour').value;
    if (hourVal === '') { setFieldError('f-hour', true); flagField($('#f-hour'), paid ? "태어난 시간을 고르면 결제 옵션이 바로 열려요 (모르시면 '시간 모름')" : "태어난 시간을 선택해 주세요 (모르시면 '시간 모름' 선택)"); return null; }
    setFieldError('f-hour', false);
    return {
      y, m, d, calendar: state.cal, hour: hourVal === 'none' ? null : +hourVal,
      name: nameEl.value.trim(), gender: state.gender,
      phone: $('#f-phone').value.trim(), consent: $('#f-consent').checked
    };
  }
  /* 방금 입력한 정보로 결과 화면을 바로 그린다 (무료·유료 공통) */
  function startReading(input) {
    const saju = Eng.computeSaju(input);
    if (saju.error) { toast(saju.error); return false; }
    state.input = input; state.saju = saju;
    state.purchases = {}; state.pass = false; state.pkgSlots = 0; state.depositor = '';
    if (state.mode === 'theme' && state.focus !== 'gunghap') state.partner = null;
    state.lens = (state.mode === 'theme' && C8.TM[state.focus]) ? (C8.TM[state.focus].lens || 'yeonhae') : 'yeonhae';
    state.analysis = C8DATA.analyze(saju, input);
    saveProfile(input);
    recordReading(input, saju);
    renderResult();
    show('scr-result');
    return true;
  }
  function onSubmit(e) {
    e.preventDefault();
    const input = readForm();
    if (!input) return;
    track('free_start', { mode: state.mode, theme: state.mode === 'all' ? 'all' : state.focus });
    startReading(input);
  }
  /* 입력 폼의 '유료 결제' — 입력을 먼저 확인하고, 결제 옵션 → 코드 인증까지 한 줄로 */
  function onPaidFromInput() {
    const input = readForm({ paid: true });
    if (!input) return;
    track('paid_cta_click', { from: 'input', mode: state.mode, theme: state.mode === 'all' ? 'all' : state.focus });
    if (!startReading(input)) return;
    setTimeout(() => openOptSheet('input'), 180);
  }
  function recordReading(input, saju) {
    store.views = (store.views || 0) + 1;
    if (!store.themeViews) store.themeViews = {};
    if (state.mode === 'all') store.themeViews.all = (store.themeViews.all || 0) + 1;
    const key = (input.name || '') + '|' + input.y + '-' + input.m + '-' + input.d + '|' + input.calendar;
    let v = store.visitors.find(x => x.key === key);
    const hourLabel = input.hour === null ? '시간 모름' : `${Eng.HOURS[input.hour].name}(${Eng.HOURS[input.hour].range})`;
    if (!v) {
      v = { id: newId('v'), key, name: input.name || '익명', gender: input.gender,
        birth: `${input.y}-${pad(input.m)}-${pad(input.d)}`, cal: calLabel(input.calendar), time: hourLabel,
        theme: 'v9', picked: state.mode === 'all' ? '전체' : (Con.THEMES[state.focus] || {}).name || '', phone: input.phone, consent: !!input.consent, paid: 0, createdAt: Date.now() };
      store.visitors.unshift(v);
    } else {
      if (input.phone) v.phone = input.phone;
      if (input.consent) v.consent = true;
      v.lastVisit = Date.now();
    }
    state.visitorId = v.id;
    saveStore();
  }

  /* ══════════ STEP 3 · 렌더 ══════════ */
  function pillarHTML(pos, p, a, isDay) {
    if (!p) {
      return `<div class="pl empty"><div class="pos">${pos}</div>
        <div class="han">未詳</div><div class="ko">시간 모름</div>
        <div class="line"></div><div class="ko">세 기둥으로 봄</div></div>`;
    }
    const st = Eng.STEMS[p.stem], br = Eng.BRANCHES[p.branch];
    const se = Eng.STEM_EL[p.stem], be = Eng.BRANCH_EL[p.branch];
    const easy = isDay ? '배우자 자리' : (GOD_EASY[Eng.tenGod(a.s.dayStem, p.stem)] || '');
    return `<div class="pl${isDay ? ' day' : ''}">
      <div class="pos">${pos}</div>
      <div class="god">${easy || '&nbsp;'}</div>
      <div class="han ${elCls(se)}">${st}</div>
      <div class="ko">${Eng.STEM_KO[st]} · ${EW[Eng.ELEM_KO[se]]}</div>
      <div class="line"></div>
      <div class="han ${elCls(be)}">${br}</div>
      <div class="ko">${Eng.BRANCH_KO[br]} · ${EW[Eng.ELEM_KO[be]]}</div>
    </div>`;
  }
  function radarHTML(a) {
    const vals = a.s.elements;
    const maxV = Math.max(4, ...vals);
    const cx = 165, cy = 146, R = 88;
    const ang = i => (-90 + i * 72) * Math.PI / 180;
    const pt = (i, r) => [cx + Math.cos(ang(i)) * r, cy + Math.sin(ang(i)) * r];
    const polyOf = f => [0, 1, 2, 3, 4].map(i => pt(i, R * f).map(n => n.toFixed(1)).join(',')).join(' ');
    const valPoly = vals.map((v, i) => pt(i, R * Math.max(.07, v / maxV)).map(n => n.toFixed(1)).join(',')).join(' ');
    const axes = [0, 1, 2, 3, 4].map(i => { const [x, y] = pt(i, R); return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(212,175,106,.16)" stroke-width="1"/>`; }).join('');
    const colors = ['#6FD3A6', '#EE8B74', '#DFBE6B', '#D9E3EE', '#8FB4E8'];
    const labels = vals.map((v, i) => {
      const [x, y] = pt(i, R + 22);
      return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" fill="${colors[i]}" font-size="12.5" font-family="Noto Serif KR,serif" font-weight="600">${Eng.ELEM_KO[i]}<tspan fill="rgba(241,237,228,.5)" font-size="9" font-weight="400"> ${Eng.ELEM_HANJA[i]}</tspan></text>
        <text x="${x.toFixed(1)}" y="${(y + 13).toFixed(1)}" text-anchor="middle" fill="rgba(241,237,228,.62)" font-size="9.5">${v}개</text>`;
    }).join('');
    const dots = vals.map((v, i) => { const [x, y] = pt(i, R * Math.max(.07, v / maxV)); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#EBD3A2" stroke="#12141B" stroke-width="1"/>`; }).join('');
    return `<div class="radar-wrap"><svg viewBox="0 0 330 292" role="img" aria-label="다섯 기운 균형 차트">
      <defs><radialGradient id="rgOld" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="rgba(212,175,106,.40)"/><stop offset="100%" stop-color="rgba(212,175,106,.10)"/></radialGradient></defs>
      <polygon points="${polyOf(1)}" fill="none" stroke="rgba(212,175,106,.22)"/>
      <polygon points="${polyOf(.66)}" fill="none" stroke="rgba(212,175,106,.12)"/>
      <polygon points="${polyOf(.33)}" fill="none" stroke="rgba(212,175,106,.09)"/>
      ${axes}
      <polygon points="${valPoly}" fill="url(#rgOld)" stroke="#E8CF9A" stroke-width="1.7" stroke-linejoin="round"/>
      ${dots}${labels}
    </svg></div>`;
  }
  function summaryHTML(a) {
    const inp = a.input, s = a.s, es = a.es;
    const hourLabel = inp.hour === null ? '시간 모름' : `${Eng.HOURS[inp.hour].name} ${Eng.HOURS[inp.hour].range}`;
    const lackLine = es.missing.length
      ? `<b>${es.missing.map(m => m.key).join('·')}</b> 기운이 비어 있어요.`
      : '다섯 기운이 골고루 들어 있어요.';
    const strongLine = es.strongest.n >= 3 ? ` <b>${es.strongest.key}</b> 기운이 ${es.strongest.n}개로 넘쳐요.` : '';
    const chips = Eng.ELEM_KO.map((ko, i) => `<span class="el-chip ${elCls(i)}">${ko} ${s.elements[i]}</span>`).join('');
    return `<section class="v9-sum">
      <div class="vs-head">
        <span class="d-eyebrow">천명록 · 내 사주 요약</span>
        <h1>${esc(inp.name)} 님의 사주</h1>
        <p class="d-sub">${calLabel(inp.calendar)} ${inp.y}.${pad(inp.m)}.${pad(inp.d)} · ${hourLabel}</p>
        <div class="d-master"><span class="dm-emoji">${STEM_EMOJI[a.stemHan] || '✨'}</span><b>${a.stem.ko}</b> 나의 기운 <em>· ${EW[Eng.ELEM_KO[a.dayEl]]}</em></div>
        <p class="d-oneline">${a.stem.first}</p>
      </div>
      <div class="vip">
        <div class="vip-h"><span>네 기둥</span><em>해 · 달 · 날 · 시간</em></div>
        <div class="vip-grid">
          ${pillarHTML('해', s.pillars.year, a, false)}
          ${pillarHTML('달', s.pillars.month, a, false)}
          ${pillarHTML('날', s.pillars.day, a, true)}
          ${pillarHTML('시간', s.pillars.hour, a, false)}
        </div>
        <p class="vip-note">가운데가 나예요. 나머지는 태어난 때의 기운입니다.</p>
      </div>
      <button type="button" class="vs-radar-btn" id="btn-radar" aria-expanded="false">
        <span class="vr-lb">다섯 기운의 균형</span>
        <span class="vr-chips">${chips}</span>
        <span class="vr-go">⌄</span>
      </button>
      <div class="vs-radar" id="vs-radar" hidden>
        ${radarHTML(a)}
        <p class="rc-line">${lackLine}${strongLine}</p>
      </div>
      ${guideBadgeHTML(state.mode === 'all' ? 'all' : state.focus, true)}
    </section>`;
  }

  /* ── 무료 맛보기 · 2026 ~ 2027 핵심 힌트 ─────────────────────
     v11 수정: 예전에는 두 해의 '십성 그룹'만 비교했다. 병오년(丙午)과 정미년(丁未)은
     천간이 둘 다 불(丙·丁)이라 그룹이 늘 같아서, 누구에게나 2026·2027 힌트가
     “나란히 ○○ 기운”으로 똑같이 나왔다. 이제는 천간·지지의 정확한 십성과
     일지 관계까지 넣어 두 해를 각각 다르게 읽는다. */
  function yearHint(a, key) {
    const meta = (C8.TM && C8.TM[key]) || {};
    const godTxt = g => { const s = GOD_EASY[g] || g; return /기운$/.test(s) ? s : s + ' 기운'; };
    const one = yy => {
      if (!yy) return '';
      const fav = !!meta.fav && (yy.group === meta.fav || yy.bgGroup === meta.fav);
      const rel = yy.rel ? ` · 일지와 ${REL_KO[yy.rel] || yy.rel}` : '';
      return `<b>${yy.year}년(${yy.ko}년)</b>은 하늘 <b>${godTxt(yy.stemGod)}</b> · 땅 <b>${godTxt(yy.branchGod)}</b>${rel} — ${BADGE_KO(yy.badge)}${fav ? ', 이 분야 문이 열려요' : ''}`;
    };
    return [one(a.seun[0]), one(a.seun[1])].filter(Boolean).join('<br>');
  }

  /* ── v11 · 결과 요약 공유 ───────────────────────────────── */
  function shareKey() { return state.mode === 'all' ? 'all' : state.focus; }
  function shareUrl(key) {
    const k = key || shareKey();
    return `${LIVE_URL}?theme=${THEME_SHARE_KEY[k] || k}`;
  }
  function shareSummary(key) {
    const k = key || shareKey();
    const a = state.analysis;
    const t = k === 'all' ? ALL_ITEM : (Con.THEMES[k] || EMPTY_FALLBACK);
    const sc = (k !== 'all' && a) ? C8.scoreOf(a, k, partner()) : null;
    const head = k === 'all'
      ? '열 가지 운세 + 90세까지 15장 인생지도'
      : `${t.name} ${sc.score}점 · ${sc.band}`;
    const line = k === 'all'
      ? '한 분야만 골라 봐도 무료'
      : (C8.keyword(a, k, sc, partner()) || (C8.TM[k] || {}).q || '');
    return `🔮 천명록 — 내 사주 미리보기\n${head}\n${line}\n생년월일만 넣으면 10초, 결제 없이 무료로 볼 수 있어요.\n${shareUrl(k)}`;
  }
  function copyShare(text, btn) {
    writeClipboard(text).then(ok => {
      if (!ok) { toast('복사가 안 되면 결과를 길게 눌러 직접 복사해 주세요.', 3200); return; }
      toast('복사되었습니다! 카카오톡 등에 붙여넣어 공유해 보세요', 3400);
      if (btn) {
        const em = btn.querySelector('.sb-tx em');
        if (em) {
          if (!em.dataset.label) em.dataset.label = em.innerHTML;
          em.textContent = '복사 완료 ✓ — 카카오톡 등에 붙여넣어 보세요';
        }
        btn.classList.add('done');
        setTimeout(() => {
          btn.classList.remove('done');
          if (em && em.dataset.label) em.innerHTML = em.dataset.label;
        }, 3000);
      }
    });
  }
  function shareResult(key, btn) {
    const k = key || shareKey();
    const url = shareUrl(k);
    const text = shareSummary(k);
    track('share_result', { theme: k, method: (navigator.share ? 'native' : 'clipboard') });
    if (navigator.share) {
      const body = text.replace('\n' + url, '');
      navigator.share({ title: '천명록 — 내 사주 미리보기', text: body, url })
        .catch(err => { if (err && err.name === 'AbortError') return; copyShare(text, btn); });
      return;
    }
    copyShare(text, btn);
  }
  function shareCardHTML(where) {
    const k = shareKey();
    const t = k === 'all' ? ALL_ITEM : (Con.THEMES[k] || EMPTY_FALLBACK);
    return `<section class="share-box" data-share-where="${where}">
      <button class="share-btn" type="button" data-share-go="${k}" aria-label="내 사주 결과 친구에게 공유하기">
        <span class="sb-tx"><b>📤 내 사주 결과 친구에게 공유하기</b>
          <em>${t.icon} ${t.name} · 요약 문구와 링크가 함께 복사돼요</em></span>
        <span class="sb-go" aria-hidden="true">›</span>
      </button>
      <p class="share-fine">이름·생년월일은 담기지 않아요. 링크를 받은 친구도 자기 사주를 무료로 볼 수 있어요.</p>
    </section>`;
  }
  function partner() { return state.partner ? state.partner.saju : null; }
  function partnerAskHTML() {
    return `<div class="ask-partner">
      <span class="sum-k">궁합 · 상대방 사주</span>
      <h4>상대방 생일을 알려 주실래요</h4>
      <p>두 사람의 기운을 겹쳐 봐야 궁합이 나옵니다. 이름은 비워 두셔도 돼요.</p>
      <button class="btn-primary" type="button" id="btn-partner-open" style="width:100%;margin-top:12px">상대방 정보 입력하기</button>
    </div>`;
  }
  function partnerCardHTML() {
    const pt = state.partner, ps = pt.saju, pin = pt.input;
    const hour = pin.hour === null ? '시간 모름' : Eng.HOURS[pin.hour].name;
    const g = Eng.gunghap(state.saju, ps);
    const relKo = g.elRel.type === 'same' ? '같은 기운' : g.elRel.type === 'saeng' ? '살려 주는 기운' : '부딪히는 기운';
    const cell = (pos, p) => {
      if (!p) return `<div class="pcm-cell"><span class="pc-pos">${pos}</span><span class="pc-han empty">時</span></div>`;
      const se = Eng.STEM_EL[p.stem], be = Eng.BRANCH_EL[p.branch];
      return `<div class="pcm-cell"><span class="pc-pos">${pos}</span>
        <span class="pc-han ${elCls(se)}">${Eng.STEMS[p.stem]}</span>
        <span class="pc-han ${elCls(be)}">${Eng.BRANCHES[p.branch]}</span>
        <span class="pc-ko">${Eng.STEM_KO[Eng.STEMS[p.stem]]}${Eng.BRANCH_KO[Eng.BRANCHES[p.branch]]}</span></div>`;
    };
    return `<div class="pcm">
      <div class="pcm-h"><b>${esc(pin.name || '상대방')}</b>
        <span>${pin.gender} · ${calLabel(pin.calendar)} ${pin.y}.${pad(pin.m)}.${pad(pin.d)} · ${hour}</span>
        <em>${g.score}점</em>
        <button class="mini-btn" type="button" id="btn-partner-edit">변경</button></div>
      <div class="pcm-grid">
        ${cell('해', ps.pillars.year)}${cell('달', ps.pillars.month)}${cell('날', ps.pillars.day)}${cell('시간', ps.pillars.hour)}
      </div>
      <div class="pcm-chips">
        <span>나와 ${relKo}</span><span>생활의 자리 ${g.jijiRel || '무난'}</span>
        <span>${g.fillA.length ? '상대가 채워 주는 기운 ' + g.fillA.map(i => Eng.ELEM_KO[i]).join('·') : '채움 적음'}</span>
      </div>
    </div>`;
  }
  function topicHeadHTML() {
    const c = currentCard();
    return `<section class="topic-head">
      <span class="th-k">선택한 풀이</span>
      <h2>${c.icon} ${c.name}</h2>
      <p>${c.q || ''}</p>
    </section>`;
  }
  function guideBadgeHTML(key, big) {
    const c = charOf(key);
    return `<div class="guide${big ? ' guide-lg' : ''}">
      <span class="gb-av">${c.img ? `<img src="${c.img}" alt="${c.short}">` : `<span class="av-fb">${c.emoji}</span>`}</span>
      <span class="gb-tx">
        <span class="gb-name">${c.name}</span>
        <span class="gb-tag">${c.tag}</span>
        <span class="gb-line">“${THEME_LINE[key] || ''}”</span>
      </span>
    </div>`;
  }
  function guideMiniHTML(which, title, sub) {
    const c = CHARS[which];
    return `<div class="guide-mini">
      <span class="gm-av">${c.img ? `<img src="${c.img}" alt="${c.short}" loading="lazy">` : `<span class="av-fb">${c.emoji}</span>`}</span>
      <span class="gm-tx"><b>${title}</b><em>${sub}</em></span>
    </div>`;
  }
  function themeFreeHTML(a) {
    const key = state.focus, t = Con.THEMES[key];
    const pn = partner();
    const sc = C8.scoreOf(a, key, pn);
    const blocks = C8.fortuneDetail(a, key, pn);
    const story = (blocks.find(b => b.t === 'story') || {}).paras || [];
    const kwBlock = blocks.find(b => b.t === 'kw');
    const lines = [story[0], story[2] || story[3]].filter(Boolean);
    const g = (key === 'gunghap' && pn) ? Eng.gunghap(a.s, pn) : null;
    return `${topicHeadHTML()}
    ${key === 'gunghap' ? (state.partner ? partnerCardHTML() : partnerAskHTML()) : ''}
    <article class="free-card">
      <div class="free-top">
        <span class="free-badge">${t.icon} 무료 맛보기</span>
        <span class="free-score"><b>${g ? g.score : sc.score}</b><span><em>점</em>${g ? g.band : sc.band}</span></span>
      </div>
      <div class="free-concl">
        <span class="fc-k">한 줄 핵심 결론</span>
        <p>${blocks[0].text}</p>
      </div>
      ${kwBlock ? kwTagsHTML(kwBlock.tags) : ''}
      <div class="free-p">${lines.map(l => `<p>${l}</p>`).join('')}</div>
      <div class="free-hint">
        <span class="fh-k">2026 · 2027 핵심 힌트</span>
        <p>${yearHint(a, key)}</p>
      </div>
    </article>`;
  }

  /* ── 5대 고전 요약 (전체 모드) ──────────────────────────── */
  function lensFreeHTML(a) {
    const built = C8.classicLenses(a);
    return `<div class="lens-block">
      ${guideMiniHTML('mukhwang', '서연 명리사의 다섯 가지 눈', '같은 사주를 다섯 가지 눈으로 겹쳐 읽어요')}
      <div class="lens-tabs">
        ${built.map(l => `<button type="button" class="ltab${l.key === state.lens ? ' on' : ''}" data-lens="${l.key}">
          <b>${l.easy}</b><span class="ltab-src">${l.book}</span></button>`).join('')}
      </div>
      ${built.map(l => `<div class="paper lens-card" data-lpanel="${l.key}"${l.key === state.lens ? '' : ' hidden'}>
        <div class="lc-top"><div class="lc-tt">
          <h3>${l.easy}</h3>
          <p>${l.q || l.keyword}</p>
        </div><span class="src-badge" title="옛 원전 출처">📜 ${l.book} ${l.han}</span></div>
        <p class="lc-lead">${l.lead}</p>
        <div class="lc-free"><p>${l.body[0] || ''}</p></div>
        <p class="lc-tip"><span>해볼 일</span>${l.tip}</p>
      </div>`).join('')}
    </div>`;
  }
  function tenOverviewHTML(a) {
    const pn = partner();
    return `<div class="ten-ov">
      <div class="ten-ov-h"><span>열 가지 운세 한눈에</span><em>누르면 그 분야로 이동</em></div>
      ${Con.THEME_ORDER.map(k => {
        const t = Con.THEMES[k];
        const sc = C8.scoreOf(a, k, pn);
        const open = state.pass || !!state.purchases[k];
        return `<button type="button" class="to-row" data-go="${k}">
          <span class="to-ico">${t.icon}</span>
          <span class="to-tx"><b>${t.name}</b><em>${C8.keyword(a, k, sc, pn) || C8.themeQuestion(k)}</em></span>
          <span class="to-sc">${open ? '열림' : sc.score + '점'}</span>
          <span class="to-go">›</span>
        </button>`;
      }).join('')}
    </div>`;
  }
  function allFreeHTML(a) {
    return `${topicHeadHTML()}
    <div class="all-free">
      <div class="all-free-h"><span>다섯 가지 눈으로 보기</span><em>미리보기</em></div>
      ${lensFreeHTML(a)}
    </div>
    <article class="free-card">
      <div class="free-hint" style="margin-top:0">
        <span class="fh-k">2026 · 2027 핵심 힌트</span>
        <p>${yearHint(a, '')}</p>
      </div>
    </article>
    ${tenOverviewHTML(a)}`;
  }

  /* ── 가격 · 잠금 ────────────────────────────────────────── */
  /* v10.9 · 무료 결과 하단 통합 결제 카드 (결제 유도는 이 카드 하나)
     v10.11 · '여기까지 무료 풀이' 바로 아래에 안내 문구(더 자세한 내용을 보시려면
     아래 유료 버튼을 클릭해 주세요)를 2줄 부제로 넣고, 이어지는 내용은 작은 한 줄로 정리 */
  /* ── v13 · 무료 맛보기 끝 '핵심 1줄 잠금' ───────────────────
     무료 풀이에서는 기본 성향·흐름만 보여 주고, 독자가 가장 궁금해할 핵심 1가지는
     블러 잠금 카드로 가린다. 결제하면 열린 세부 풀이(12개월 흐름·함정 카드)에서
     이 한 줄의 실제 내용이 그대로 보인다. */
  const CORE_HOOK = {
    wealth: { k: '2027년 재물이 터지는 결정적 한 달은?', sub: '그 달과 피해야 할 함정 한 가지' },
    people: { k: '2027년 인복이 터지는 결정적 한 달은?', sub: '그 달과 피해야 할 함정 한 가지' },
    all: { k: '재물·인복이 터지는 결정적 한 달은?', sub: '2027년 재물운·인복의 결정적 한 달과 가장 조심할 달' }
  };
  const CORE_HOOK_DEFAULT = { k: '2027년 가장 조심할 달과 피해야 할 함정은?', sub: '이 두 가지만 알면 2027년을 지킬 수 있어요' };
  function coreSecretHTML(a) {
    const one = key => {
      const blocks = C8.fortuneDetail(a, key, partner());
      const flow = blocks.find(b => b.t === 'months');
      const y27 = flow ? (flow.years.find(y => y.year === 2027) || flow.years[flow.years.length - 1]) : null;
      const trapB = blocks.find(b => b.t === 'trap');
      return {
        good: y27 ? y27.good.join('·') : '',
        bad: y27 ? y27.bad.join('·') : '',
        keep: (trapB && trapB.title) || (C8.TM[key] || {}).keep || ''
      };
    };
    if (state.mode === 'all') {
      const w = one('wealth'), p = one('people');
      return `2027년 재물운은 <b>${w.good}</b>, 인복은 <b>${p.good}</b>에 터져요. 가장 조심할 달은 재물 <b>${w.bad}</b>, 인복 <b>${p.bad}</b> — 피해야 할 함정은 “${esc(w.keep)}”.`;
    }
    const s = one(state.focus);
    if (CORE_HOOK[state.focus]) return `2027년 <b>${s.good}</b>이 결정적 한 달이에요. 가장 조심할 달은 <b>${s.bad}</b>, 피해야 할 함정은 “${esc(s.keep)}”.`;
    return `2027년 가장 조심할 달은 <b>${s.bad}</b>, 피해야 할 함정은 “${esc(s.keep)}”. 문이 열리는 달은 <b>${s.good}</b>이에요.`;
  }
  function coreLockHTML(a) {
    const hook = state.mode === 'all' ? CORE_HOOK.all : (CORE_HOOK[state.focus] || CORE_HOOK_DEFAULT);
    return `<section class="corelock" id="core-lock" aria-label="잠긴 핵심 1줄">
      <div class="core-head">
        <span class="core-k">🔒 핵심 1줄 잠금</span>
        <h3>${hook.k}</h3>
        <p>${hook.sub}</p>
      </div>
      <div class="core-box">
        <p class="core-blur" aria-hidden="true">${coreSecretHTML(a)}</p>
        <div class="core-cover">
          <span class="core-lock" aria-hidden="true">${LOCK_SVG}</span>
          <b>결제하면 이 한 줄이 바로 열려요</b>
          <em>잠긴 핵심 1줄 · 아래 버튼 하나면 끝</em>
        </div>
      </div>
      <button type="button" class="core-cta" data-lock-go>잠긴 핵심 1줄 열고 내 풀이 보기 <i aria-hidden="true">→</i></button>
    </section>`;
  }

  /* v14 · 2호 「2027 정미년 맞춤 신년운세 PDF 리포트」 실제 미리보기 카드 +
     래피드(오픈 특가 5,900원) · 크티(5,900원) 두 판매처 구매 버튼.
     표지를 탭하면 #pdf-sheet 로 크게 본다. */
  const PDF_PREVIEW_SRC = 'pdf_preview_2027_cover.jpg';
  const PDF_POINTS_HTML = `<ul class="pp-points">
          <li><b>19~31쪽</b> 맞춤 리포트</li>
          <li><b>쉬운 말 풀이</b> · 한자 용어 0%</li>
          <li><b>12개월 흐름</b>·주의할 달</li>
        </ul>`;
  function pdfPreviewHTML() {
    return `<div class="pdfprev" id="pdf-preview">
        <div class="pp-head">
          <span class="pp-k">📄 실제 샘플 PDF</span>
          <h4>2027 정미년 맞춤 신년운세 PDF 리포트 미리보기</h4>
          <p class="pp-sub">생년월일시로 만든 맞춤 리포트 · 표지는 견본이에요</p>
        </div>
        <div class="pp-body">
          <button type="button" class="pp-shot" data-pdf-open aria-label="2027 정미년 맞춤 신년운세 PDF 리포트 미리보기 크게 보기">
            <img src="${PDF_PREVIEW_SRC}" alt="2027 정미년 맞춤 신년운세 PDF 리포트 표지 미리보기" width="1200" height="1697" loading="lazy" decoding="async">
            <span class="pp-zoom" aria-hidden="true">🔍 탭하면 크게 보기</span>
          </button>
          ${PDF_POINTS_HTML}
        </div>
      </div>`;
  }
  function unifiedPayHTML() {
    const inAll = state.mode === 'all';
    return `<section class="upay" id="unified-pay">
      <span class="up-k">유료 상세보기</span>
      <h3>여기까지 무료 풀이</h3>
      <p class="up-lead">더 자세한 내용을 보시려면<br>아래 <b>유료 버튼</b>을 클릭해 주세요</p>
      <p class="up-sub">${inAll ? '10종 전체 세부 풀이' : '세부 풀이'} · 15장 인생지도가 이어져요</p>
      ${pdfPreviewHTML()}
      <a class="up-cardcta" href="https://www.latpeed.com/products/uvcsk" target="_blank" rel="noopener" data-rapid="unified">
        <span class="ucc-ico" aria-hidden="true">💳</span>
        <span class="ucc-tx"><b>카드·간편결제로 19쪽 리포트 바로 받기</b><em>래피드 오픈 특가 5,900원</em></span>
        <span class="ucc-go" aria-hidden="true">›</span>
      </a>
      <a class="up-cteecta" href="https://ctee.kr/item/store/139576" target="_blank" rel="noopener" data-ctee="unified">
        <span class="ucc-ico" aria-hidden="true">🛍️</span>
        <span class="ucc-tx"><b>크티(CTEE)에서 5,900원에 받기</b><em>오픈 특가 5,900원 · 같은 맞춤 리포트</em></span>
        <span class="ucc-go" aria-hidden="true">›</span>
      </a>
      <p class="ucc-sub">래피드는 결제 즉시, 크티는 주문 후 2일 이내에 <b>2027 신년운세 PDF 19쪽</b>을 받아요 · 정가 12,000원 → <b>5,900원</b> (선착순 10명)</p>
      <details class="up-alt">
        <summary>계좌이체 · 오픈채팅 · 확인 코드로 열기 (4,900원~)</summary>
        <div class="up-alt-body">
          <div class="up-tiers">
            ${optRowsData(inAll).map(o => `<button class="up-tier${o.hot ? ' hot' : ''}" type="button" data-p="${o.k}">
              <span class="ut-ico">${o.ico}</span>
              <span class="ut-tx">
                <span class="ut-l1"><b>${o.b}</b><span class="ut-pr">${o.p}</span></span>
                <small>${o.s}</small>
              </span>
            </button>`).join('')}
          </div>
          <button class="up-code" type="button" data-codewave>확인 코드가 있어요 — 코드로 열기</button>
          <div class="up-steps">
            <span><i>1</i><span>농협 <b>485810-52-120791</b> (예금주 임재대)로 입금</span></span>
            <span><i>2</i><span>오픈채팅에 <b>입금자명·금액</b> 알리기</span></span>
            <span><i>3</i><span>받은 <b>확인 코드</b>를 넣으면 바로 열람</span></span>
          </div>
          <p class="ur-fine">계좌이체·확인 코드로 앱 안에서 바로 열고 싶으실 때 · 래피드 「2027 신년운세 맞춤 사주 PDF 리포트」</p>
        </div>
      </details>
    </section>`;
  }

  /* ── 열린 세부 풀이 ─────────────────────────────────────── */
  function unlockedStripHTML() {
    const inAll = state.mode === 'all';
    const t = inAll ? ALL_ITEM : (Con.THEMES[state.focus] || EMPTY_FALLBACK);
    const more = state.pkgSlots > 0;
    return `<div class="unlocked-strip">
      <span class="us-k">✓ 열렸어요</span>
      <p>${state.pass ? '전체 패스 · 10종 전체와 15장 인생지도가 열려 있어요.' : `${t.name} 세부 풀이가 열려 있어요.`}</p>
      ${more ? `<button type="button" class="us-more" data-pick="1">3종 중 ${state.pkgSlots}개 더 고르기</button>` : ''}
    </div>`;
  }
  function lensDeepHTML(a, lensKey, titleSuffix) {
    const l = C8.classicLenses(a).find(x => x.key === lensKey) || C8.classicLenses(a)[0];
    return `<div class="paper paid-lens">
      <div class="lc-top"><div class="lc-tt">
        <h3>${l.easy}</h3>
        <p>${titleSuffix || (l.q || l.keyword)}</p>
      </div><span class="src-badge" title="옛 원전 출처">📜 ${l.book} ${l.han}</span></div>
      <p class="lc-lead">${l.lead}</p>
      <div class="rblock"><div class="b-label">옛이야기로 풀면</div>
        <div class="story-box">${l.deep.story.map(p => `<p>${p}</p>`).join('')}</div></div>
      <div class="rblock"><div class="b-label">내 사주에 대입하면</div>
        <div class="story-box">${l.deep.personal.map(p => `<p>${p}</p>`).join('')}</div></div>
      <div class="rblock"><div class="b-label">해볼 일 세 가지</div>
        <div class="act-box"><ul>${l.deep.practice.map(p => `<li>${p}</li>`).join('')}</ul></div></div>
    </div>`;
  }
  function yearTableHTML(a, key) {
    const meta = C8.TM[key] || {};
    const yrs = a.seun.slice(0, 5);
    const note = yy => {
      const fav = yy.group === meta.fav || yy.bgGroup === meta.fav;
      const base = fav ? '문이 열리는 해' : (['충', '형'].includes(yy.rel) ? '지키는 해' : yy.rel === '합' ? '붙는 해' : '쌓는 해');
      return yy.rel ? `${base}<span class="cell-sub">${REL_KO[yy.rel] || yy.rel}</span>` : base;
    };
    const rows = yrs.map(yy => ({ c: [`${yy.year}년<span class="cell-sub">${yy.ko}</span>`, `${yearGod(yy)}<span class="cell-sub">${GRP_SHORT[yy.group] || yy.group} · ${yy.elPair}</span>`, note(yy)], badge: yy.badge }));
    return `<div class="paper paid-years">
      <div class="py-h"><span>연도별 시기표</span><em>2026 ~ 2030</em></div>
      ${tableHTML({ label: '', head: ['해', '기운', '이 분야 흐름'], rows, note: '🟢 밀어도 되는 해 · 🟡 천천히 가는 해 · 🔴 지키는 해' })}
    </div>`;
  }
  function themePaidHTML(a) {
    const key = state.focus, t = Con.THEMES[key];
    const blocks = C8.fortuneDetail(a, key, partner());
    const meta = C8.TM[key] || {};
    return `<section class="paid" id="paid-top">
      ${unlockedStripHTML()}
      <div class="paid-head"><span>세부 풀이</span><h3>${t.icon} ${t.name}</h3><p>${C8.themeQuestion(key)}</p></div>
      <div class="paper"><div class="fd-body">${blocksHTML(blocks)}</div></div>
      ${lensDeepHTML(a, meta.lens || 'yeonhae', `${t.name}을 ‘${(C8.classicLenses(a).find(x => x.key === meta.lens) || {}).easy || '다섯 가지 눈'}’의 눈으로`)}
      ${yearTableHTML(a, key)}
    </section>`;
  }
  function allThemesHTML(a) {
    return `<div class="all-themes">
      <div class="at-head"><span>10종 전체 세부 풀이</span><em>한 분야씩 펼쳐 보세요</em></div>
      ${Con.THEME_ORDER.map(k => {
        const t = Con.THEMES[k];
        return `<details class="at-item">
          <summary><span class="at-ico">${t.icon}</span><span class="at-tt"><b>${t.name}</b><small>${C8.themeQuestion(k)}</small></span><span class="ds-chev">⌄</span></summary>
          <div class="at-body"><div class="paper">${blocksHTML(C8.fortuneDetail(a, k, partner()))}</div></div>
        </details>`;
      }).join('')}
    </div>`;
  }
  function allPaidHTML(a) {
    return `<section class="paid" id="paid-top">
      ${unlockedStripHTML()}
      ${deepHTML(a)}
      ${allThemesHTML(a)}
    </section>`;
  }

  /* ── 15장 심층 ─────────────────────────────────────────── */
  function deepHTML(a) {
    const secs = C8.deep15(a, partner());
    return `<div class="deep" id="deep">
      ${guideMiniHTML('wolha', '예리 할머니의 인생 지도', '90세까지 열다섯 장을 한 장씩 짚어드립니다')}
      <div class="deep-head">
        <span>15장 · 깊이 읽는 리포트</span>
        <h3>${esc(a.input.name)} 님의 15장 리포트</h3>
        <p>앞으로 내 인생에 무슨 일이 생길까? 90세까지의 지도로 한 장씩 짚어 드립니다.</p>
      </div>
      ${secs.map((s, i) => `<details class="ds"${i === 0 ? ' open' : ''}>
        <summary><span class="ds-no">${s.no}</span>
          <span class="ds-tt"><b>${s.title}</b><small>${s.sub}</small></span>
          <span class="ds-chev">⌄</span></summary>
        <div class="ds-body">${blocksHTML(s.blocks)}</div>
      </details>`).join('')}
    </div>`;
  }
  function deepTeaseHTML() {
    const PREV = [
      { no: '02', q: '가장 힘든 때는 언제일까?', t: '가장 고단한 시기' },
      { no: '08', q: '돈과 일은 언제 풀릴까?', t: '지금의 10년 흐름' },
      { no: '11', q: '2026~2027년 꼭 피해야 할 것', t: '2026년 · 2027년 자세히' }
    ];
    return `<div class="toc toc-mini">${PREV.map(p => `<button type="button" class="toc-row tl" data-lock="${p.no}"><span>${p.no}</span><b>${p.q}</b><i>${LOCK_SVG}</i></button>`).join('')}</div>`;
  }

  /* ── 블록 · 표 ─────────────────────────────────────────── */
  function kwTagsHTML(tags) {
    return `<div class="kw-tags">${(tags || []).map(t => `<span class="kw-tag"># ${esc(t)}</span>`).join('')}</div>`;
  }
  function vsCardHTML(b) {
    const g = b.good || {}, tr = b.trap || {};
    return `<div class="rblock"><div class="b-label">${b.label || '좋은 기운 vs 조심할 함정'}</div>
      <div class="vs-card">
        <div class="vs-col vs-good">
          <div class="vs-head"><span class="vs-ico" aria-hidden="true">🍀</span><b>${g.title || '좋은 기운'}</b></div>
          <ul>${(g.items || []).map(x => `<li>${x}</li>`).join('')}</ul>
        </div>
        <div class="vs-col vs-trap">
          <div class="vs-head"><span class="vs-ico" aria-hidden="true">⚠️</span><b>${tr.title || '조심할 함정'}</b>${tr.cat ? `<span class="vs-cat">${esc(tr.cat)}</span>` : ''}</div>
          <p class="vs-trap-main">“${esc(tr.keep || '')}”</p>
          <p class="vs-trap-sub">${tr.sub || ''}</p>
        </div>
      </div></div>`;
  }
  function monthFlowHTML(b) {
    const ys = b.years || [];
    return `<div class="rblock"><div class="b-label">${b.label || '12개월 흐름 한눈에'}</div>
      <div class="mflow">
        <div class="mf-tabs" role="tablist" aria-label="해 선택">
          ${ys.map((y, i) => `<button type="button" role="tab" aria-selected="${i === 0}" class="mf-tab${i === 0 ? ' on' : ''}" data-myear="${y.year}">${esc(y.label)}</button>`).join('')}
        </div>
        ${ys.map((y, i) => `<div class="mf-panel" data-mpanel="${y.year}"${i === 0 ? '' : ' hidden'}>
          <p class="mf-sub">${esc(y.sub)} · 막대가 높을수록 기운이 좋아요</p>
          <div class="mf-chart" role="img" aria-label="${esc(y.sub)} 흐름 막대그래프">
            ${y.months.map(m => `<div class="mf-col mf-${m.badge}" title="${esc(m.label)} ${m.score}점">
              <span class="mf-v">${m.score}</span>
              <span class="mf-bar" style="height:${m.h}px"></span>
              <span class="mf-m">${m.short.replace('월', '')}</span></div>`).join('')}
          </div>
          <p class="mf-sum">${y.sum}</p>
        </div>`).join('')}
        <p class="mf-legend"><span class="lg g">🟢 밀어볼 때</span><span class="lg y">🟡 천천히 갈 때</span><span class="lg r">🔴 지킬 때</span></p>
      </div></div>`;
  }
  function peopleBlockHTML(b) {
    return `<div class="rblock"><div class="b-label">${b.label || '나와 잘 맞는 사람 · 조심할 사람'}</div>
      <div class="people-card">
        <div class="pc-row pc-yes"><span class="pc-badge">잘 맞는 사람</span><p><b>${esc((b.good || {}).title || '')}</b>${(b.good || {}).desc || ''}</p></div>
        <div class="pc-row pc-care"><span class="pc-badge">조심할 사람</span><p><b>${esc((b.care || {}).title || '')}</b>${(b.care || {}).desc || ''}</p></div>
      </div></div>`;
  }
  function trapBlockHTML(b) {
    return `<div class="rblock"><div class="b-label">${b.label || '돈·관계에서 피해야 할 함정 1가지'}</div>
      <div class="trap-card"><span class="trap-cat">${esc(b.cat || '함정')}</span>
        <h4>“${esc(b.title || '')}”</h4>
        <p>${b.body || ''}</p>
        ${b.how ? `<p class="trap-how"><span>피하는 법</span>${b.how}</p>` : ''}
      </div></div>`;
  }
  function routineBlockHTML(b) {
    return `<div class="rblock"><div class="b-label">${b.label || '이번 주부터 실천하는 개운 루틴 3가지'}</div>
      <ol class="routine-list">${(b.items || []).map((x, i) => `<li><span class="rt-n">${i + 1}</span><p>${x}</p></li>`).join('')}</ol></div>`;
  }
  function blocksHTML(blocks) {
    return blocks.map(b => {
      if (!b) return '';
      if (b.t === 'kw') return `<div class="rblock"><div class="b-label">${b.label || '핵심 키워드'}</div>${kwTagsHTML(b.tags)}</div>`;
      if (b.t === 'vs') return vsCardHTML(b);
      if (b.t === 'months') return monthFlowHTML(b);
      if (b.t === 'people') return peopleBlockHTML(b);
      if (b.t === 'trap') return trapBlockHTML(b);
      if (b.t === 'routine') return routineBlockHTML(b);
      if (b.t === 'sum') return `<div class="rblock"><div class="summary-holder"><div class="sum-box"><span class="sum-k">${b.label || '한 줄 핵심 결론'}</span><p>${b.text}</p></div></div></div>`;
      if (b.t === 'story') return `<div class="rblock"><div class="b-label">${b.label || '쉽게 말하면'}</div><div class="story-box">${(b.paras || []).map(p => `<p>${p}</p>`).join('')}</div></div>`;
      if (b.t === 'cmp') return `<div class="rblock"><div class="b-label">고전 원론 vs 현대 해석</div>
        <div class="cmp-2">
          <div class="cmp-a"><div class="cmp-src"><i></i>${b.klass.src} · ${b.klass.title}</div>${(b.klass.paras || []).map(p => `<p>${p}</p>`).join('')}</div>
          <div class="cmp-b"><div class="cmp-src"><i></i>${b.modern.src} · ${b.modern.title}</div>${(b.modern.paras || []).map(p => `<p>${p}</p>`).join('')}</div>
        </div></div>`;
      if (b.t === 'act') return `<div class="rblock"><div class="b-label">${b.label || '지금 할 일'}</div><div class="act-box"><ul>${b.items.map(x => `<li>${x}</li>`).join('')}</ul></div></div>`;
      if (b.t === 'warn') return `<div class="rblock"><div class="b-label">${b.label || '조심할 것'}</div><div class="warn-box"><p>${b.text}</p></div></div>`;
      if (b.t === 'tbl') return tableHTML(b);
      if (b.t === 'cards') return `<div class="rblock"><div class="b-label">${b.label || '정리'}</div>
        <div class="card-list">${b.items.map(it => `<div class="cl-item cl-${it.badge || 'y'}">
          <div class="cl-h"><span class="badge ${it.badge || 'y'}">${it.badge === 'g' ? '🟢' : it.badge === 'r' ? '🔴' : '🟡'}</span>
            <b>${it.k}</b><em>${it.v || ''}</em></div>
          ${it.meta ? `<div class="cl-meta">${it.meta}</div>` : ''}
          ${it.body ? `<p class="cl-body">${it.body}</p>` : ''}
          ${it.brk ? `<p class="cl-brk"><span>푸는 법</span>${it.brk}</p>` : ''}
        </div>`).join('')}</div>
        ${b.note ? `<p class="tbl-note">${b.note}</p>` : ''}</div>`;
      return '';
    }).join('');
  }
  function tableHTML(b) {
    const anyBadge = b.rows.some(r => r.badge);
    return `<div class="rblock">${b.label ? `<div class="b-label">${b.label}</div>` : ''}
      <div class="tbl-wrap"><table class="rt"><thead><tr>${b.head.map(h => `<th>${h}</th>`).join('')}${anyBadge ? '<th>상태</th>' : ''}</tr></thead>
      <tbody>${b.rows.map(r => `<tr>${r.c.map(c => `<td>${c}</td>`).join('')}${anyBadge ? `<td><span class="badge ${r.badge || 'y'}">${r.badge === 'g' ? '🟢' : r.badge === 'r' ? '🔴' : '🟡'}</span></td>` : ''}</tr>`).join('')}</tbody></table></div>
      ${b.note ? `<p class="tbl-note">${b.note}</p>` : ''}</div>`;
  }

  /* ── v10.5 · 쉬운 말 다듬기 + 핵심 문장 굵게 ─────────────── */
  const EASY_PHRASES = [
    ['인성 기운', '배움·도움 기운'], ['관성 기운', '책임·이름 기운'], ['재성 기운', '돈·성과 기운'],
    ['식상 기운', '재주·표현 기운'], ['비겁 기운', '나·동료 기운'],
    ['적극 공략', '밀어볼 때'], ['방어 집중', '지킬 때'], ['신중 유지', '천천히 갈 때'],
    ['일간(日干)', '나의 기운'], ['일간', '나의 기운'],
    ['병이 없는 사주', '기울기가 없는 사주'], ['투출', '드러남']
  ];
  const EASY_NODE = {
    '인성': '배움·도움', '관성': '책임·이름', '재성': '돈·성과', '식상': '재주·표현', '비겁': '나·동료',
    '적극 공략': '밀어볼 때', '방어 집중': '지킬 때', '신중 유지': '천천히 갈 때', '일간': '나의 기운'
  };
  const EMPH_SEL = '.story-box p, .free-p p, .free-hint p, .warn-box p, .sum-box p, .act-box li, .cl-body, .cl-brk, .ds-body p, .cmp-a p, .cmp-b p, .lc-lead, .d-oneline, .rc-line';
  const EMPH_SIGNAL = /(지금|올해|내년|20\d\d|가장|반드시|꼭 |먼저|주의|조심|피하|기회|문이 열|버티|미루지)/;
  function polishResult(root) {
    if (!root) return;
    /* 1) 어려운 말 → 쉬운 말 (글자만 바꾸므로 서식은 그대로) */
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    const tnodes = [];
    while (walker.nextNode()) tnodes.push(walker.currentNode);
    tnodes.forEach(n => {
      const p = n.parentNode; if (!p) return;
      const tag = (p.nodeName || '').toUpperCase();
      if (tag === 'SCRIPT' || tag === 'STYLE') return;
      const raw = n.nodeValue; if (!raw) return;
      const trimmed = raw.trim();
      if (raw === trimmed && EASY_NODE[trimmed]) { n.nodeValue = EASY_NODE[trimmed]; return; }
      let out = raw;
      EASY_PHRASES.forEach(pair => { if (out.indexOf(pair[0]) >= 0) out = out.split(pair[0]).join(pair[1]); });
      if (out !== raw) n.nodeValue = out;
    });
    /* 2) 핵심 문장·낱말만 굵게 */
    const cleanLen = t => String(t || '').replace(/[\s“”"'’.,·!?…—\-~()]/g, '').length;
    function wrapRange(el, from, to) {
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
      let pos = 0, node, sn = null, so = 0, en = null, eo = 0;
      while ((node = w.nextNode())) {
        const len = (node.nodeValue || '').length;
        if (!sn && pos + len > from) { sn = node; so = from - pos; }
        if (pos + len >= to) { en = node; eo = to - pos; break; }
        pos += len;
      }
      if (!sn || !en || sn !== en) return false;
      try {
        const r = document.createRange();
        r.setStart(sn, Math.max(0, so)); r.setEnd(sn, Math.min(eo, (en.nodeValue || '').length));
        const st = document.createElement('strong');
        r.surroundContents(st);
        return true;
      } catch (e) { return false; }
    }
    function emphasizeKeyword(el) {
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
      let node;
      while ((node = w.nextNode())) {
        const v = node.nodeValue || '';
        const m = v.match(/(20\d\d년?(?:\s*[~∼-]\s*20\d\d년?)?|지금|올해|내년|가장|반드시|꼭|먼저|주의|조심|기회|문이 열)/);
        if (!m) continue;
        const at = m.index, word = m[0];
        const after = v.slice(at + word.length);
        const frag = document.createDocumentFragment();
        if (v.slice(0, at)) frag.appendChild(document.createTextNode(v.slice(0, at)));
        const st = document.createElement('strong'); st.textContent = word; frag.appendChild(st);
        if (after) frag.appendChild(document.createTextNode(after));
        node.parentNode.replaceChild(frag, node);
        return;
      }
    }
    $$(EMPH_SEL, root).forEach(el => {
      if (el.querySelector('strong')) return;
      const txt = el.textContent || '';
      if (!txt.trim() || txt.length > 320) return;
      const parts = [];
      const re = /[^.!?…\n]+[.!?…]?/g;
      let m;
      while ((m = re.exec(txt))) parts.push({ t: m[0], i: m.index });
      const ok = parts.map(p => cleanLen(p.t) >= 6);
      const isList = el.tagName === 'LI';
      const hits = parts.map((p, k) => (ok[k] && EMPH_SIGNAL.test(p.t) ? k : -1)).filter(k => k >= 0);
      const last = parts.length - 1, lastOk = ok[last], lastTxt = parts[last] ? parts[last].t.trim() : '';
      const freeLike = !!(el.closest && (el.closest('.free-p') || el.closest('.sum-box') || el.closest('.free-hint')));
      let pick = -1;
      if (hits.length) {
        if (isList) pick = hits[0];
        else if (lastOk && EMPH_SIGNAL.test(lastTxt)) pick = last;
        else if (lastOk && lastTxt.length <= 70) pick = last;
        else pick = hits[hits.length - 1];
      } else if (freeLike && lastOk && parts.length >= 2 && lastTxt.length <= 90) {
        pick = last;
      }
      if (pick >= 0) {
        const p = parts[pick], lead = p.t.length - p.t.replace(/^\s+/, '').length;
        const body = p.t.trim();
        if (wrapRange(el, p.i + lead, p.i + lead + body.length)) return;
      }
      emphasizeKeyword(el);
    });
  }

  /* ── 결과 전체 ─────────────────────────────────────────── */
  function sfxScrollTop() { try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (e) {} }
  function openTheme(k, scroll) {
    state.mode = k === 'all' ? 'all' : 'theme';
    if (k !== 'all') { state.focus = k; store.themeViews = store.themeViews || {}; store.themeViews[k] = (store.themeViews[k] || 0) + 1; saveStore(); }
    state.entered = true;
    syncThemeUrl(k);
    renderResult();
    if (scroll) sfxScrollTop();
  }
  function renderResult() {
    const a = state.analysis;
    if (!a) return;
    track('view_saju', { mode: state.mode, theme: state.mode === 'all' ? 'all' : state.focus });
    const ttl = $('#res-ttl');
    if (ttl) ttl.textContent = state.mode === 'all' ? '전체 풀이' : (Con.THEMES[state.focus] || {}).name || '天命錄';
    $('#catbar-res').innerHTML = catbarHTML(state.mode === 'all' ? 'all' : state.focus, 'r');
    const inAll = state.mode === 'all';
    const unlocked = inAll ? state.pass : (state.pass || !!state.purchases[state.focus]);
    let body = summaryHTML(a);
    body += '<div class="report"><div class="book-seam"></div>';
    body += '<div class="sec-div"><i></i><span>오늘의 무료 풀이</span><i></i></div>';
    body += inAll ? allFreeHTML(a) : themeFreeHTML(a);
    /* v13 · 무료 맛보기 끝 — 핵심 1줄은 블러 잠금 카드로 가려 결제로 넘기게 한다 */
    if (!unlocked) body += coreLockHTML(a);
    /* v11 · 무료 풀이 바로 아래에서도 공유할 수 있게 (통합 결제 카드 위) */
    body += shareCardHTML('free');
    if (unlocked) {
      body += '<div class="sec-div"><i></i><span>열린 세부 풀이</span><i></i></div>';
      body += inAll ? allPaidHTML(a) : themePaidHTML(a);
      if (state.pass && !inAll) body += deepHTML(a) + allThemesHTML(a);
      /* v11 · 유료 풀이 하단에도 한 번 더 */
      body += shareCardHTML('paid');
    } else {
      body += unifiedPayHTML();
    }
    /* v10.10 — 무료 결과 화면 하단의 '15장 인생 지도' 미리보기/잠금/중복 결제 섹션 제거.
       무료 상태에서는 통합 결제 카드(#unified-pay) 다음 바로 맺음말로 이어진다.
       (한 분야·3종을 이미 연 사용자에게는 전체 패스 상향 동선으로 이 섹션을 그대로 둔다) */
    if (!state.pass && unlocked) {
      body += `<div class="sec-div"><i></i><span>15장 인생 지도</span><i></i></div>`;
      body += `<div class="deep-tease">${guideMiniHTML('wolha', '예리 할머니의 인생 지도', '90세까지 열다섯 장 — 미리보기')}<div class="deep-head"><span>15장 · 깊이 읽는 리포트</span><h3>인생 지도 미리보기</h3><p>전체 패스에 15장이 모두 들어 있습니다.</p></div>${deepTeaseHTML()}${deepSlimHTML()}</div>`;
    }
    body += `<div class="sign">
        <p>사주는 정해진 답이 아니라,<br>어디로 걸어갈지 알려 주는 지도입니다.<br>오늘 한 걸음이면 충분합니다.</p>
        <span class="seal">命</span>
      </div></div>`;
    $('#result-body').innerHTML = body;
    bindResult();
    try { polishResult($('#result-body')); } catch (e) {}
  }
  function bindResult() {
    $$('#catbar-res [data-r]').forEach(b => b.onclick = () => openTheme(b.dataset.r, true));
    $$('[data-go]').forEach(b => b.onclick = () => openTheme(b.dataset.go, true));
    const rad = $('#btn-radar');
    if (rad) rad.onclick = () => {
      const box = $('#vs-radar'); if (!box) return;
      box.hidden = !box.hidden;
      rad.setAttribute('aria-expanded', String(!box.hidden));
      rad.classList.toggle('open', !box.hidden);
    };
    $$('.ltab').forEach(b => b.onclick = () => {
      const k = b.dataset.lens;
      state.lens = k;
      $$('.ltab').forEach(x => x.classList.toggle('on', x.dataset.lens === k));
      $$('[data-lpanel]').forEach(p => { p.hidden = p.dataset.lpanel !== k; });
    });
    $$('.mflow').forEach(flow => {
      $$('.mf-tab', flow).forEach(b => b.onclick = () => {
        $$('.mf-tab', flow).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', String(x === b)); });
        $$('.mf-panel', flow).forEach(p => { p.hidden = p.dataset.mpanel !== b.dataset.myear; });
      });
    });
    $$('[data-p]').forEach(b => b.onclick = () => openPaywall(b.dataset.p));
    $$('[data-paid-opt]').forEach(b => b.onclick = () => openOptSheet(b.dataset.paidOpt));
    $$('[data-open-pass]').forEach(b => b.onclick = () => {
      track('paid_cta_click', { from: b.dataset.openPass || 'pass', mode: state.mode, kind: 'pass' });
      openPaywall('pass');
    });
    $$('[data-lock]').forEach(b => b.onclick = () => {
      track('paid_cta_click', { from: 'life-map-' + b.dataset.lock, mode: state.mode, kind: 'options' });
      openOptSheet('life-map');
    });
    $$('[data-codewave]').forEach(b => b.onclick = openCodeSheet);
    $$('[data-pick]').forEach(b => b.onclick = () => openPickSheet('pkg'));
    $$('[data-lock-go]').forEach(b => b.onclick = () => {
      track('paid_cta_click', { from: 'core-lock', mode: state.mode, kind: 'options' });
      const up = $('#unified-pay');
      if (up) up.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $$('[data-rapid]').forEach(a => a.addEventListener('click', () => {
      track('paid_cta_click', { from: 'rapid-' + a.dataset.rapid, mode: state.mode, kind: 'card' });
    }));
    $$('[data-pdf-open]').forEach(b => b.onclick = openPdfSheet);
    $$('[data-ctee]').forEach(a => a.addEventListener('click', () => {
      track('paid_cta_click', { from: 'ctee-' + a.dataset.ctee, mode: state.mode, kind: 'card' });
    }));
    const po = $('#btn-partner-open'); if (po) po.onclick = openPartnerSheet;
    const pe = $('#btn-partner-edit'); if (pe) pe.onclick = openPartnerSheet;
    $$('[data-share-go]').forEach(b => b.onclick = () => shareResult(b.dataset.shareGo, b));
  }

  /* ── 궁합 상대방 ────────────────────────────────────────── */
  function partnerFormHTML(p) {
    return `
      <label class="field" style="margin-bottom:10px"><span class="label">상대방 이름 <em>선택</em></span>
        <input type="text" id="${p}-name" maxlength="12" placeholder="예) 이수진"></label>
      <div class="field" style="margin-bottom:10px"><span class="label">성별</span>
        <div class="seg" id="${p}-gender"><button type="button" data-v="여">여</button><button type="button" data-v="남">남</button></div></div>
      <div class="field" style="margin-bottom:10px"><span class="label">양력 / 음력</span>
        <div class="seg" id="${p}-cal"><button type="button" data-v="solar">양력</button><button type="button" data-v="lunar">음력</button><button type="button" data-v="lunarLeap">음력(윤달)</button></div></div>
      <div class="field" style="margin-bottom:10px"><span class="label">생년월일</span>
        <div class="date-row"><select id="${p}-year" aria-label="상대 년"></select><select id="${p}-month" aria-label="상대 월"></select><select id="${p}-day" aria-label="상대 일"></select></div>
        <p class="hint" id="${p}-date-hint"></p></div>
      <div class="field" style="margin-bottom:2px"><span class="label">태어난 시간</span>
        <select id="${p}-hour" aria-label="상대 태어난 시간"></select>
        <p class="hint">모르셔도 괜찮아요. 세 기둥으로도 봐드려요.</p></div>`;
  }
  function mountPartnerForm(root, p, preset) {
    if (!root) return;
    root.innerHTML = partnerFormHTML(p);
    const ySel = $('#' + p + '-year'), mSel = $('#' + p + '-month'), dSel = $('#' + p + '-day'), hSel = $('#' + p + '-hour');
    ySel.add(new Option('년', '')); for (let y = 2049; y >= 1900; y--) ySel.add(new Option(y + '년', y));
    mSel.add(new Option('월', '')); for (let m = 1; m <= 12; m++) mSel.add(new Option(m + '월', m));
    hSel.add(new Option('시간 모름 (그래도 봐드려요)', ''));
    Eng.HOURS.forEach(h => hSel.add(new Option(`${h.name} ${h.range}`, h.i)));
    const pg = preset ? preset.gender : (state.gender === '남' ? '여' : '남');
    const pc = preset ? preset.calendar : 'solar';
    $$('#' + p + '-gender button').forEach(b => b.classList.toggle('on', b.dataset.v === pg));
    $$('#' + p + '-cal button').forEach(b => b.classList.toggle('on', b.dataset.v === pc));
    $('#' + p + '-name').value = preset ? (preset.name || '') : '';
    ySel.value = preset ? preset.y : ''; mSel.value = preset ? preset.m : '';
    pSyncDays(p);
    if (preset) { dSel.value = preset.d ? String(Math.min(preset.d, dSel.options.length - 1)) : ''; hSel.value = preset.hour == null ? '' : String(preset.hour); }
    ySel.onchange = mSel.onchange = () => pSyncDays(p);
    dSel.onchange = () => updatePartnerHint(p);
    bindSeg('#' + p + '-gender', () => {});
    bindSeg('#' + p + '-cal', () => pSyncDays(p));
    updatePartnerHint(p);
  }
  const pCal = p => { const b = $('#' + p + '-cal button.on'); return b ? b.dataset.v : 'solar'; };
  function pSyncDays(p) {
    const y = +$('#' + p + '-year').value, m = +$('#' + p + '-month').value, dSel = $('#' + p + '-day');
    const prev = dSel.value;
    if (!y || !m) { resetDaySelect(dSel); updatePartnerHint(p); return; }
    let max = pCal(p) === 'solar' ? daysInMonth(y, m) : (Eng.lunarMonthLen(y, m, pCal(p) === 'lunarLeap') || 30);
    dSel.innerHTML = ''; dSel.add(new Option('일', ''));
    for (let d = 1; d <= max; d++) dSel.add(new Option(d + '일', d));
    dSel.value = prev && +prev <= max ? prev : '';
    updatePartnerHint(p);
  }
  function updatePartnerHint(p) {
    const y = +$('#' + p + '-year').value, m = +$('#' + p + '-month').value, d = +$('#' + p + '-day').value;
    const hint = $('#' + p + '-date-hint'); if (!hint) return;
    if (!y || !m || !d) { hint.className = 'hint'; hint.textContent = '상대방 생년월일을 년 · 월 · 일 순서대로 골라 주세요.'; return; }
    const cal = pCal(p);
    if (cal === 'lunarLeap') {
      const lm = Eng.lunarLeapMonthOf(y);
      if (!lm || lm !== m) { hint.className = 'hint warn'; hint.textContent = lm ? `${y}년 윤달은 ${lm}월뿐이에요.` : `${y}년에는 윤달이 없어요.`; return; }
    }
    const s = cal === 'solar' ? Eng.solarToLunar(y, m, d) : Eng.lunarToSolar(y, m, d, cal === 'lunarLeap');
    hint.className = 'hint';
    hint.textContent = s ? (cal === 'solar' ? `양력 ${y}.${pad(m)}.${pad(d)} 그대로 풀이합니다 (음력 ${s.y}.${pad(s.m)}.${pad(s.d)}${s.leap ? ' 윤달' : ''})` : `음력 ${y}.${pad(m)}.${pad(d)} → 양력 ${s.y}.${pad(s.m)}.${pad(s.d)}`) : '';
  }
  function readPartner(p) {
    const gb = $('#' + p + '-gender button.on');
    const hv = $('#' + p + '-hour').value;
    return { y: +$('#' + p + '-year').value || 0, m: +$('#' + p + '-month').value || 0, d: +$('#' + p + '-day').value || 0,
      calendar: pCal(p), hour: hv === '' ? null : +hv, name: $('#' + p + '-name').value.trim(), gender: gb ? gb.dataset.v : '여' };
  }
  function openPartnerSheet() {
    mountPartnerForm($('#partner-sheet-body'), 'ps', state.partner ? state.partner.input : null);
    const sh = $('#partner-sheet'); sh.classList.add('on'); sh.setAttribute('aria-hidden', 'false');
  }
  function closePartnerSheet() { const sh = $('#partner-sheet'); sh.classList.remove('on'); sh.setAttribute('aria-hidden', 'true'); }
  function savePartner() {
    const pin = readPartner('ps');
    if (!pin.y || !pin.m || !pin.d) { toast('상대방 생년월일을 입력해 주세요.'); return; }
    const saju = Eng.computeSaju(pin);
    if (saju.error) { toast(saju.error); return; }
    state.partner = { input: pin, saju };
    closePartnerSheet();
    if (state.analysis) {
      renderResult();
      toast(`${pin.name || '상대방'} 님과의 궁합을 봤어요.`);
    } else {
      paintPicked();
      toast(`${pin.name || '상대방'} 님 정보를 저장했어요.`);
    }
  }

  /* ── v10.5 · 유료 결제 버튼 공통 동선 ──────────────────── */
  function josa(word, withJong, withoutJong) {
    const ch = String(word || '').trim().slice(-1);
    const code = ch.charCodeAt(0);
    if (code < 0xAC00 || code > 0xD7A3) return withoutJong;
    return ((code - 0xAC00) % 28) ? withJong : withoutJong;
  }
  function optRowsData(inAll) {
    const t = inAll ? ALL_ITEM : (Con.THEMES[state.focus] || EMPTY_FALLBACK);
    const nm = inAll ? '' : t.name;
    return [
      { k: 'single', ico: inAll ? '🔎' : t.icon,
        b: inAll ? '한 분야 세부내용 보기' : `${nm} 세부내용 보기`,
        s: inAll ? '원하는 분야 하나를 골라 세부 풀이 열람' : '다섯 가지 눈 세부 풀이 · 시기별 전략',
        p: won(PRICE.single) },
      { k: 'pkg', ico: '🗂️',
        b: inAll ? '3가지 사주 세부내용 보기' : `${nm}${josa(nm, '을', '를')} 포함해 3가지 사주 세부내용 보기`,
        s: inAll ? '원하는 3개 분야 세부 풀이' : `${nm} + 원하는 2개 분야 세부 풀이`,
        p: won(PRICE.pkg) },
      { k: 'pass', ico: '🗝️', hot: true,
        b: '10종 사주 전체 + 예리 할머니의 15장 인생지도',
        s: '90세까지 짚어 주는 흐름 (예: 가장 힘든 때 · 돈과 일이 풀리는 시기 · 2026~2027년 꼭 피해야 할 것 등)',
        sShort: '열 가지 운세 전체 + 90세까지의 15장 인생지도',
        p: won(PRICE.pass) }
    ];
  }
  function openOptSheet(from) {
    const inAll = state.mode === 'all';
    const t = inAll ? ALL_ITEM : (Con.THEMES[state.focus] || EMPTY_FALLBACK);
    const sub = $('#opt-sub');
    if (sub) sub.textContent = inAll
      ? '원하시는 범위를 골라 주세요. 지금 입력하신 정보로 바로 열립니다.'
      : `${t.name} 세부내용을 아래에서 골라 주세요. 지금 입력하신 정보로 바로 열립니다.`;
    const list = $('#opt-list');
    if (list) {
      list.innerHTML = optRowsData(inAll).map(o => `<button class="pc-opt${o.hot ? ' hot' : ''}" type="button" data-opt="${o.k}">
        <span class="po-ico">${o.ico}</span>
        <span class="po-tx"><b>${o.b}</b><small>${o.sShort || o.s}</small></span>
        <span class="po-pr">${o.p}</span>
      </button>`).join('');
      $$('#opt-list [data-opt]').forEach(b => b.onclick = () => {
        const k = b.dataset.opt;
        closeOptSheet();
        setTimeout(() => openPaywall(k), 120);
      });
    }
    track('view_pay_options', { mode: state.mode, theme: inAll ? 'all' : state.focus, from: from || 'cta' });
    const sh = $('#opt-sheet'); if (!sh) return;
    sh.classList.add('on'); sh.setAttribute('aria-hidden', 'false');
  }
  function closeOptSheet() { const sh = $('#opt-sheet'); if (!sh) return; sh.classList.remove('on'); sh.setAttribute('aria-hidden', 'true'); }
  function deepSlimHTML() {
    return `<button class="dt-slim" type="button" data-open-pass="life-map">
      <b>잠긴 12장 전체</b> · 10종 전체 패스 19,900원 <i aria-hidden="true">→</i>
    </button>`;
  }

  /* ══════════ 결제 · 코드 ══════════ */
  function normCode(v) { return String(v || '').replace(/\s+/g, '').toUpperCase(); }
  function payLabels(kind) {
    const inAll = state.mode === 'all';
    const t = inAll ? ALL_ITEM : (Con.THEMES[state.focus] || EMPTY_FALLBACK);
    if (kind === 'pass') return { name: '10종 사주 전체 + 15장 인생지도', amount: PRICE.pass };
    if (kind === 'pkg') return { name: inAll ? '3가지 사주 세부내용 보기' : `${t.name}${josa(t.name, '을', '를')} 포함해 3가지 사주 세부내용 보기`, amount: PRICE.pkg };
    return { name: inAll ? '한 분야 세부내용 보기' : `${t.name} 세부내용 보기`, amount: PRICE.single };
  }
  function paintPayFlow(step) {
    $$('#pay-flow [data-pf]').forEach(el => {
      const n = Number(el.dataset.pf);
      el.classList.toggle('on', n === step);
      el.classList.toggle('done', n < step);
    });
  }
  function paintPaywall(kind) {
    state.pendingProduct = kind;
    const L = payLabels(kind);
    $('#pay-name').textContent = L.name;
    $('#pay-amount').textContent = won(L.amount);
    $$('#pay-tiers [data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === kind));
  }
  function openPaywall(kind) {
    track('begin_checkout', { kind: kind || 'single' });
    paintPaywall(kind || 'single');
    const dep = $('#pay-depositor');
    if (dep) {
      const nm = ((state.input && state.input.name) || '').trim();
      if (!dep.value) dep.value = state.depositor || nm;
      const hint = $('#pay-depositor-hint');
      if (hint) hint.textContent = (nm && dep.value === nm) ? '사주에 적으신 이름이에요 · 다르면 고쳐 주세요' : '은행 이체에 표시된 입금자명을 적어 주세요';
    }
    const cErr = $('#pay-code-err'); if (cErr) { cErr.hidden = true; cErr.textContent = ''; }
    if (dep) dep.classList.remove('need');
    paintPayFlow(1);
    const sh = $('#paywall'); sh.classList.add('on'); sh.setAttribute('aria-hidden', 'false');
  }
  function closePaywall() { const sh = $('#paywall'); sh.classList.remove('on'); sh.setAttribute('aria-hidden', 'true'); }
  function openCodeSheet() {
    track('begin_checkout', { kind: 'code' });
    const el = $('#code-only'); if (el) { el.value = ''; el.classList.remove('need'); }
    const err = $('#code-only-err'); if (err) { err.hidden = true; err.textContent = ''; }
    const sh = $('#code-sheet'); sh.classList.add('on'); sh.setAttribute('aria-hidden', 'false');
    setTimeout(() => { try { $('#code-only').focus(); } catch (e) {} }, 160);
  }
  function closeCodeSheet() { const sh = $('#code-sheet'); if (!sh) return; sh.classList.remove('on'); sh.setAttribute('aria-hidden', 'true'); }
  /* v14 · PDF 리포트 표지 미리보기 크게 보기 시트 */
  function openPdfSheet() {
    track('pdf_preview_open', { mode: state.mode, theme: state.mode === 'all' ? 'all' : state.focus });
    const sh = $('#pdf-sheet'); if (!sh) return;
    sh.classList.add('on'); sh.setAttribute('aria-hidden', 'false');
  }
  function closePdfSheet() { const sh = $('#pdf-sheet'); if (!sh) return; sh.classList.remove('on'); sh.setAttribute('aria-hidden', 'true'); }
  function bindPdfSheet() {
    const sh = $('#pdf-sheet'); if (!sh) return;
    $$('[data-pdf-close]', sh).forEach(el => { el.onclick = closePdfSheet; });
    const buy = sh.querySelector('[data-pdf-buy]');
    if (buy) buy.addEventListener('click', () => track('paid_cta_click', { from: 'rapid-pdf-sheet', mode: state.mode, kind: 'card' }));
  }
  function legacyCopyText(text) {
    let ok = false;
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none';
      document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
      ok = document.execCommand('copy'); document.body.removeChild(ta);
    } catch (e) { ok = false; }
    return ok;
  }
  function writeClipboard(text) {
    return new Promise(resolve => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => resolve(true), () => resolve(legacyCopyText(text)));
        else resolve(legacyCopyText(text));
      } catch (e) { resolve(legacyCopyText(text)); }
    });
  }
  function copyAccount() {
    const text = `${BANK.bank} ${BANK.account}`;
    writeClipboard(text).then(ok => {
      if (ok) {
        toast(`계좌번호를 복사했어요 · ${text}`);
        const b = $('#btn-copy-acct');
        if (b) { b.textContent = '복사됨 ✓'; b.classList.add('done'); setTimeout(() => { b.textContent = '복사'; b.classList.remove('done'); }, 1800); }
      } else toast('복사가 안 되면 계좌번호를 길게 눌러 직접 복사해 주세요.', 3000);
    });
  }
  function recordDeposit(kind, amount, depositor, label) {
    const at = Date.now();
    if (!Array.isArray(store.payments)) store.payments = [];
    const v = store.visitors.find(x => x.id === state.visitorId);
    const recent = store.payments.find(p => p.status === 'pending' && p.kind === kind && (at - p.at) < 30 * 60000 &&
      (p.visitorId === state.visitorId || (depositor && p.depositor === depositor)));
    if (recent) { recent.at = at; recent.depositor = depositor; recent.label = label; recent.amount = amount; recent.name = (state.input && state.input.name) || depositor; }
    else {
      store.payments.unshift({ id: newId('p'), at, visitorId: state.visitorId || '', name: (state.input && state.input.name) || depositor,
        depositor, kind, label, amount, method: '계좌이체', status: 'pending' });
      if (v) v.paid = (v.paid || 0) + amount;
    }
    if (v) { v.paidAt = at; v.depositor = depositor; v.payMethod = '계좌이체'; v.payStatus = 'pending'; }
    saveStore();
  }
  function confirmByCode(kind, amount, depositor, label, code) {
    const at = Date.now();
    if (!Array.isArray(store.payments)) store.payments = [];
    const pending = store.payments.filter(x => x.status === 'pending' && (x.visitorId === state.visitorId || (depositor && x.depositor === depositor)))
      .sort((a, b) => b.at - a.at)[0];
    let added = 0;
    if (pending) {
      pending.status = 'confirmed'; pending.confirmedAt = at; pending.kind = kind; pending.amount = amount;
      pending.label = label; pending.code = code; pending.depositor = depositor;
      pending.name = pending.name || (state.input && state.input.name) || depositor;
    } else {
      store.payments.unshift({ id: newId('p'), at, visitorId: state.visitorId || '', name: (state.input && state.input.name) || depositor,
        depositor, kind, label, amount, method: '계좌이체', status: 'confirmed', confirmedAt: at, code });
      added = amount;
    }
    const v = store.visitors.find(x => x.id === state.visitorId);
    if (v) { if (added) v.paid = (v.paid || 0) + added; v.depositor = depositor || v.depositor; v.payMethod = '계좌이체'; v.payStatus = 'confirmed'; v.paidAt = v.paidAt || at; }
    saveStore();
  }
  function requestDeposit() {
    const depEl = $('#pay-depositor');
    const depositor = ((depEl && depEl.value) || '').trim();
    if (!depositor) {
      if (depEl) { depEl.focus(); depEl.classList.add('need'); setTimeout(() => depEl.classList.remove('need'), 1800); }
      toast('입금자명을 먼저 적어 주세요 · 실제 입금하신 이름이에요.', 2800); return;
    }
    const kind = state.pendingProduct || 'single';
    const L = payLabels(kind);
    const text = `천명록 입금 확인 요청합니다\n입금자명: ${depositor}\n상품: ${L.name} (${won(L.amount)})`;
    let w = null;
    try { w = window.open(OPEN_CHAT.url, '_blank'); } catch (e) { w = null; }
    if (w) { try { w.opener = null; } catch (e) {} }
    state.depositor = depositor;
    recordDeposit(kind, L.amount, depositor, L.name);
    paintPayFlow(3);
    writeClipboard(text).then(ok => {
      const tail = w ? '' : ` · 오픈채팅이 안 열리면 ${OPEN_CHAT.url}`;
      if (ok) toast('요청 양식을 복사했어요! 오픈채팅에 붙여넣어 주세요' + tail, 4200);
      else toast('붙여넣을 양식: ' + text.replace(/\n/g, ' / ') + tail, 6000);
    });
  }
  function applyUnlock(kind, code, depositor) {
    const inAll = state.mode === 'all';
    const amount = PRICE[kind] || PRICE.single;
    let label;
    if (kind === 'pass') {
      state.pass = true; state.pkgSlots = 0;
      label = '10종 전체 + 15장 인생지도';
    } else if (kind === 'pkg') {
      if (inAll) { state.pkgSlots = 3; }
      else { state.purchases[state.focus] = 'pkg'; state.pkgSlots = 2; }
      label = payLabels('pkg').name;
    } else {
      if (inAll) { state.pkgSlots = 1; label = '한 분야 세부 풀이'; }
      else { state.purchases[state.focus] = 'single'; label = (Con.THEMES[state.focus] || {}).name + ' 세부 풀이'; }
    }
    if (depositor) state.depositor = depositor;
    confirmByCode(kind, amount, depositor || (state.input && state.input.name) || '', label, code);
    renderResult();
    if (kind === 'single' && inAll) { openPickSheet('single'); return; }
    if (kind === 'pkg') { openPickSheet('pkg'); return; }
    toast(`확인 코드 확인 완료 · ${TIER_KO[kind]} 풀이를 열었어요`, 3600);
    const paid = $('#paid-top'); if (paid) setTimeout(() => paid.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
  }
  function verifyCodeValue(raw, errEl, inputEl) {
    const kind = UNLOCK_CODES[normCode(raw)];
    if (!kind) {
      if (errEl) { errEl.textContent = CODE_ERR; errEl.hidden = false; }
      if (inputEl) { inputEl.classList.add('need'); inputEl.focus(); try { inputEl.select(); } catch (e) {} setTimeout(() => inputEl.classList.remove('need'), 1800); }
      toast(CODE_ERR, 3000); return false;
    }
    if (errEl) { errEl.hidden = true; errEl.textContent = ''; }
    const depEl = $('#pay-depositor');
    const depositor = ((depEl && depEl.value) || state.depositor || (state.input && state.input.name) || '').trim();
    closePaywall(); closeCodeSheet();
    applyUnlock(kind, normCode(raw), depositor);
    return true;
  }
  function verifyCode() {
    const el = $('#pay-code');
    verifyCodeValue(el ? el.value : '', $('#pay-code-err'), el);
    if (el) el.value = '';
  }
  function verifyCodeOnly() {
    const el = $('#code-only');
    verifyCodeValue(el ? el.value : '', $('#code-only-err'), el);
  }
  function bindPayment() {
    $$('[data-close]').forEach(el => el.onclick = closePaywall);
    $$('[data-code-close]').forEach(el => el.onclick = closeCodeSheet);
    $$('[data-opt-close]').forEach(el => el.onclick = closeOptSheet);
    $$('[data-codewave-opt]').forEach(el => el.onclick = () => { closeOptSheet(); openCodeSheet(); });
    $$('#pay-tiers [data-t]').forEach(b => b.onclick = () => paintPaywall(b.dataset.t));
    const dep = $('#pay-depositor');
    if (dep) {
      dep.addEventListener('input', () => { state.depositor = dep.value; });
      dep.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); requestDeposit(); } });
    }
    const cp = $('#btn-copy-acct'); if (cp) cp.onclick = copyAccount;
    const chat = $('#pay-chat'); if (chat) chat.onclick = requestDeposit;
    const cgo = $('#pay-code-go'); if (cgo) cgo.onclick = verifyCode;
    const cgo2 = $('#code-only-go'); if (cgo2) cgo2.onclick = verifyCodeOnly;
    const chatLink = $('#pay-chat-link');
    if (chatLink) { chatLink.href = OPEN_CHAT.url; chatLink.textContent = OPEN_CHAT.label.replace(/^https?:\/\//, ''); }
    const codeEl = $('#pay-code');
    if (codeEl) {
      codeEl.addEventListener('focus', () => paintPayFlow(3));
      codeEl.addEventListener('input', () => { const e2 = $('#pay-code-err'); if (e2) e2.hidden = true; paintPayFlow(3); });
      codeEl.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); verifyCode(); } });
    }
    const codeEl2 = $('#code-only');
    if (codeEl2) {
      codeEl2.addEventListener('input', () => { const e2 = $('#code-only-err'); if (e2) e2.hidden = true; });
      codeEl2.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); verifyCodeOnly(); } });
    }
  }

  /* ── 분야 선택 (1종 · 3종) ─────────────────────────────── */
  let pick = { kind: 'pkg', sel: [], max: 3 };
  function openPickSheet(kind) {
    pick.kind = kind;
    pick.max = kind === 'pkg' ? Math.max(1, state.pkgSlots || 3) : 1;
    pick.sel = [];
    paintPick();
    const sh = $('#pick-sheet'); sh.classList.add('on'); sh.setAttribute('aria-hidden', 'false');
  }
  function closePickSheet() { const sh = $('#pick-sheet'); if (!sh) return; sh.classList.remove('on'); sh.setAttribute('aria-hidden', 'true'); }
  function paintPick() {
    const title = $('#pick-title'), sub = $('#pick-sub');
    if (title) title.textContent = pick.kind === 'pkg' ? '3종 세부 풀이 — 분야 고르기' : '한 분야 세부 풀이 — 분야 고르기';
    if (sub) sub.textContent = pick.kind === 'pkg'
      ? `${pick.max}개 중 ${pick.sel.length}개 골랐어요. 세부 풀이를 열 분야를 골라 주세요.`
      : '세부 풀이를 열 분야 하나를 골라 주세요.';
    const list = $('#pick-list');
    if (!list) return;
    list.innerHTML = Con.THEME_ORDER.map(k => {
      const t = Con.THEMES[k];
      const owned = !!state.purchases[k];
      const on = pick.sel.includes(k);
      return `<button type="button" class="pick-row${on ? ' on' : ''}${owned ? ' owned' : ''}" data-pk="${k}"${owned ? ' disabled' : ''}>
        <span class="pr-ico">${t.icon}</span>
        <span class="pr-tx"><b>${t.name}</b><em>${owned ? '이미 열려 있어요' : C8.themeQuestion(k)}</em></span>
        <span class="pr-ck">${owned ? '열림' : on ? '✓' : ''}</span>
      </button>`;
    }).join('');
    $$('#pick-list [data-pk]').forEach(b => b.onclick = () => {
      const k = b.dataset.pk;
      if (pick.sel.includes(k)) pick.sel = pick.sel.filter(x => x !== k);
      else {
        if (pick.sel.length >= pick.max) { toast(`최대 ${pick.max}개까지 고를 수 있어요.`); return; }
        pick.sel.push(k);
      }
      paintPick();
    });
    const ok = $('#pick-ok');
    if (ok) ok.textContent = pick.kind === 'pkg' ? `${pick.sel.length}/${pick.max} — 이 분야 열기` : '이 분야 열기';
  }
  function confirmPick() {
    if (!pick.sel.length) { toast('분야를 하나 이상 골라 주세요.'); return; }
    if (pick.kind === 'pkg' && pick.sel.length < pick.max) { toast(`${pick.max}개 중 ${pick.sel.length}개만 골랐어요.`); return; }
    pick.sel.forEach(k => { state.purchases[k] = pick.kind; });
    state.pkgSlots = Math.max(0, (state.pkgSlots || 0) - pick.sel.length);
    const first = pick.sel[0];
    closePickSheet();
    state.mode = 'theme'; state.focus = first;
    state.lens = (C8.TM[first] || {}).lens || state.lens;
    renderResult();
    toast(`${pick.sel.map(k => Con.THEMES[k].name).join(' · ')} 세부 풀이를 열었어요`, 3600);
    const paid = $('#paid-top'); if (paid) setTimeout(() => paid.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
  }

  /* ══════════ 관리자 ══════════ */
  function renderAdmin() {
    const paidCount = store.visitors.filter(v => (v.paid || 0) > 0).length;
    const consentCount = store.visitors.filter(v => v.consent && v.phone).length;
    const paidSum = store.visitors.reduce((a, v) => a + (v.paid || 0), 0);
    const payments = (Array.isArray(store.payments) ? store.payments.slice() : []).sort((a, b) => b.at - a.at);
    const pendingCount = payments.filter(p => p.status === 'pending').length;
    const tierCount = { single: 0, pkg: 0, pass: 0, free: 0 };
    store.visitors.forEach(v => { if (!v.paid) tierCount.free++; else if (v.paid >= PRICE.pass) tierCount.pass++; else if (v.paid >= PRICE.pkg) tierCount.pkg++; else tierCount.single++; });
    const tv = store.themeViews || {};
    const pop = CATS.filter(c => c.k !== 'all' && tv[c.k]).sort((a, b) => tv[b.k] - tv[a.k]).slice(0, 4)
      .map(c => `${c.label} ${tv[c.k]}`).join(' · ') || '아직 없음';

    const rows = store.visitors.map(v => {
      const st = v.payStatus === 'pending' ? 'pending' : 'confirmed';
      const payMeta = (v.paid || 0) > 0 ? `<div class="l2 pay-meta"><span class="pchip bank">[계좌이체]</span>
        <span>입금자명 <b>${esc(v.depositor || v.name || '—')}</b></span>
        <span class="pchip ${st}">[${DEPOSIT_STATUS[st]}]</span></div>` : '';
      return `<div class="vrow"><div class="l1"><span class="nm">${esc(v.name)}</span>
        <span class="th">${esc(v.birth || '')} · ${esc(v.cal || '')}</span>
        <span class="pay ${v.paid ? '' : 'free'}">${v.paid ? won(v.paid) : '미결제'}</span></div>
        <div class="l2"><span>${esc(v.time || '')}</span><span>${esc(v.phone || '번호 없음')}</span>
        <span class="${v.consent ? 'on' : 'off'}">${v.consent ? '✓ 수신 동의' : '– 미동의'}</span></div>
        ${payMeta}</div>`;
    }).join('');

    const payRows = payments.map(p => {
      const st = p.status === 'pending' ? 'pending' : 'confirmed';
      return `<div class="prow"><div class="p1"><span class="nm">${esc(p.depositor || p.name || '—')}</span>
        <span class="pchip bank">[계좌이체]</span><span class="pchip ${st}">[${DEPOSIT_STATUS[st]}]</span>
        <span class="amt">${won(p.amount)}</span></div>
        <div class="p2"><span>${esc(p.label || '풀이 열람')}</span><span>사주 이름 ${esc(p.name || '—')}</span>
        ${p.code ? `<span>코드 ${esc(p.code)}</span>` : ''}
        <span>${new Date(p.at).toLocaleString('ko-KR', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}</span></div>
        ${st === 'pending' ? `<button class="mini-btn wide" type="button" data-confirm="${p.id}">입금 확인 처리 (확인 코드 전달)</button>` : ''}</div>`;
    }).join('');

    const logs = (store.logs || []).map(l => `<div class="log"><div class="t">${esc(l.title)}</div>
      <div class="m">${esc(l.message)}</div><div class="f">${new Date(l.at).toLocaleString('ko-KR', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })} · 수신 ${l.count}명</div></div>`).join('') || '<p class="adm-note">아직 보낸 이력이 없어요.</p>';

    const codeRows = [['한 분야 4,900원', '8401'], ['3종 9,900원', '8403'], ['10종 전체 19,900원', '8410']].map(([nm, code]) => `
      <div class="cd-row"><span class="cl">${nm}</span><span class="cv">${code}</span>
      <button class="mini-btn" type="button" data-cc="${code}" data-lb="${nm}">복사</button></div>`).join('');

    $('#admin-body').innerHTML = `
    <div class="admin">
      <div class="card code-card" style="margin:8px 0 12px">
        <div class="card-head" style="margin-bottom:10px"><span class="eyebrow">DEPOSIT CODE</span>
          <h2>🔑 입금 확인 코드</h2>
          <p>입금 확인 후 손님에게 이 코드를 오픈채팅으로 알려 주세요. 결제창의 <b>확인 코드 입력</b>에 넣으면 그 등급이 열립니다.</p></div>
        ${codeRows}
        <div class="cd-chat"><span class="cl">💬 오픈채팅</span><a href="${OPEN_CHAT.url}" target="_blank" rel="noopener">${OPEN_CHAT.label}</a>
          <button class="mini-btn" type="button" data-cc="chat">링크 복사</button></div>
      </div>
      <div class="card" style="margin:0 0 12px">
        <div class="card-head" style="margin-bottom:12px"><span class="eyebrow">DASHBOARD</span><h2>천명록 v9 운영 현황</h2>
          <p>입력한 정보는 따로 저장되지 않습니다.</p></div>
        <div class="stat">
          <div class="c"><div class="v">${store.visits}<span style="font-size:12px;color:var(--on-4)"> / ${store.views}</span></div><div class="k">방문 / 사주조회</div></div>
          <div class="c"><div class="v">${paidCount}</div><div class="k">유료 결제(건)</div></div>
          <div class="c"><div class="v">${consentCount}</div><div class="k">알림 동의</div></div>
        </div>
        <div style="font-size:12.5px;color:var(--on-3)">누적 결제액 ${won(paidSum)} · 회원 ${store.visitors.length}명 · 단품 ${tierCount.single} / 3종 ${tierCount.pkg} / 패스 ${tierCount.pass}</div>
        <div style="font-size:12.5px;color:${pendingCount ? '#D9A24A' : 'var(--on-3)'};margin-top:4px">입금 확인 대기 ${pendingCount}건</div>
        <div style="font-size:12.5px;color:var(--on-3);margin-top:4px">인기 주제 — ${pop}</div>
      </div>
      <div class="card" style="margin:0 0 12px">
        <div class="card-head" style="margin-bottom:10px"><span class="eyebrow">MEMBERS</span><h2>방문자 · 회원</h2></div>
        ${rows || '<p class="adm-note">아직 방문자가 없어요.</p>'}
      </div>
      <div class="card" style="margin:0 0 12px">
        <div class="card-head" style="margin-bottom:10px"><span class="eyebrow">PAYMENTS</span><h2>결제 기록 · 계좌이체</h2>
          <p>${BANK.bank} ${BANK.account} · 예금주 ${BANK.owner}</p></div>
        ${payRows || '<p class="adm-note">아직 입금 기록이 없어요.</p>'}
      </div>
      <div class="card" style="margin:0 0 12px">
        <div class="card-head" style="margin-bottom:10px"><span class="eyebrow">BROADCAST</span><h2>릴스 · 쇼츠 발행 알림</h2></div>
        <label class="field"><span class="label">제목</span><input type="text" id="ad-title" value="[천명록] 새 릴스 올렸어요"></label>
        <label class="field"><span class="label">메시지</span><textarea id="ad-msg">[이름]님, 할미가 새 릴스 하나 올렸어요.</textarea></label>
        <label class="field" style="margin-bottom:12px"><span class="label">릴스 / 쇼츠 URL</span><input type="text" id="ad-url" placeholder="https://youtube.com/shorts/..."></label>
        <button class="btn-primary" type="button" id="ad-send">수신 동의 회원 ${consentCount}명에게 발송 (테스트)</button>
        <p class="fine">* 테스트 모드입니다. 발송 이력만 쌓입니다.</p>
      </div>
      <div class="card" style="margin:0 0 12px"><div class="card-head" style="margin-bottom:10px"><span class="eyebrow">LOG</span><h2>발송 이력</h2></div>${logs}</div>
      <button class="btn-ghost" type="button" id="ad-reset" style="width:100%;margin-bottom:24px">기록 전체 초기화</button>
    </div>`;

    $('#ad-send').onclick = () => {
      const title = $('#ad-title').value.trim(), msg = $('#ad-msg').value.trim(), url = $('#ad-url').value.trim();
      if (!title || !msg) { toast('제목과 메시지를 채워 주세요.'); return; }
      const targets = store.visitors.filter(v => v.consent && v.phone);
      store.logs.unshift({ id: newId('l'), at: Date.now(), title, message: msg, url, count: targets.length });
      saveStore(); renderAdmin();
      toast(`${targets.length}명에게 보냈어요(테스트)`, 3000);
    };
    $('#ad-reset').onclick = () => { store = seedStore(); saveStore(); renderAdmin(); toast('데이터를 모두 비웠어요.'); };
    $$('[data-confirm]').forEach(b => b.onclick = () => confirmDeposit(b.dataset.confirm));
    $$('[data-cc]').forEach(b => b.onclick = () => copyAdminCode(b));
  }
  function copyAdminCode(btn) {
    const v = btn.dataset.cc;
    const text = v === 'chat' ? OPEN_CHAT.url : v;
    writeClipboard(text).then(ok => {
      if (ok) {
        const old = btn.textContent;
        btn.textContent = '복사 완료 ✓'; btn.classList.add('done');
        setTimeout(() => { btn.textContent = old; btn.classList.remove('done'); }, 1600);
        toast(v === 'chat' ? '오픈채팅 링크를 복사했어요' : `확인 코드 ${v}를 복사했어요`, 2400);
      } else toast('복사가 안 되면 코드를 길게 눌러 직접 복사해 주세요.', 3000);
    });
  }
  function confirmDeposit(id) {
    const p = (store.payments || []).find(x => x.id === id);
    if (!p) return;
    p.status = 'confirmed'; p.confirmedAt = Date.now();
    const v = store.visitors.find(x => x.id === p.visitorId) || store.visitors.find(x => x.name === p.name);
    if (v) { v.payStatus = 'confirmed'; if (!v.depositor) v.depositor = p.depositor; }
    saveStore(); renderAdmin();
    toast(`${p.depositor} 님 입금을 확인했어요 · 확인 코드를 알려 주세요`, 3400);
  }

  /* ── 관리자 잠금 ────────────────────────────────────────── */
  function openPinGate() {
    if (adminUnlocked) { renderAdmin(); show('scr-admin'); return; }
    const gate = $('#pin-gate'), inp = $('#admin-pin'); if (!gate || !inp) return;
    inp.value = ''; inp.classList.remove('is-invalid');
    $('#admin-pin-err').hidden = true;
    gate.classList.add('on'); gate.setAttribute('aria-hidden', 'false');
    setTimeout(() => { try { inp.focus(); } catch (e) {} }, 140);
  }
  function closePinGate() {
    const gate = $('#pin-gate'); if (!gate) return;
    gate.classList.remove('on'); gate.setAttribute('aria-hidden', 'true');
    const inp = $('#admin-pin'); if (inp) { inp.value = ''; inp.classList.remove('is-invalid'); }
    const err = $('#admin-pin-err'); if (err) err.hidden = true;
  }
  function submitPin() {
    const inp = $('#admin-pin'); if (!inp) return;
    const val = inp.value.replace(/\D/g, '');
    if (val === ADMIN_PIN) {
      adminUnlocked = true; document.body.classList.add('admin-unlocked'); closePinGate();
      try { if (/(?:^|[?&])admin=1(?:&|$)/.test(location.search) || location.hash === '#admin') history.replaceState(null, '', location.pathname); } catch (e) {}
      renderAdmin(); show('scr-admin'); toast('관리자 모드로 들어왔어요.', 2200); return;
    }
    $('#admin-pin-err').hidden = false;
    inp.classList.add('is-invalid'); inp.value = '';
    try { inp.focus(); } catch (e) {}
  }
  function bindAdminGate() {
    const openAdmin = () => { if (adminUnlocked) { renderAdmin(); show('scr-admin'); } else openPinGate(); };
    ['#btn-admin', '#btn-admin2', '#btn-admin3', '#btn-admin4'].forEach(sel => { const el = $(sel); if (el) el.onclick = openAdmin; });
    const ok = $('#admin-pin-ok'), cancel = $('#admin-pin-cancel'), pin = $('#admin-pin');
    if (ok) ok.onclick = submitPin;
    if (cancel) cancel.onclick = closePinGate;
    $$('[data-pin-close]').forEach(el => { el.onclick = closePinGate; });
    if (pin) {
      pin.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); submitPin(); } });
      pin.addEventListener('input', () => { $('#admin-pin-err').hidden = true; });
    }
    let taps = 0, lastTap = 0;
    $$('.foot-brand').forEach(el => el.addEventListener('click', () => {
      const now = Date.now();
      taps = (now - lastTap < 1500) ? taps + 1 : 1; lastTap = now;
      if (taps >= 5) { taps = 0; lastTap = 0; openPinGate(); }
    }));
    const wantsAdmin = /(?:^|[?&])admin=1(?:&|$)/.test(location.search) || location.hash === '#admin';
    if (wantsAdmin) setTimeout(openPinGate, 300);
    window.addEventListener('hashchange', () => { if (location.hash === '#admin') openPinGate(); });
  }

  /* ══════════ 부트 ══════════ */
  function paintHero() {
    $$('.hs-av').forEach(el => {
      const k = el.dataset.char; const src = CHAR_IMG[k];
      if (src && !el.querySelector('img')) el.innerHTML = `<img src="${src}" alt="${(CHARS[k] || {}).name || ''}" decoding="async">`;
    });
    const cta = $('#btn-quick-free');
    if (cta) cta.onclick = () => { startTheme('all'); };
  }
  function boot() {
    paintHero();
    store.visits = (store.visits || 0) + 1; saveStore();
    initForm(); bindPayment(); bindAdminGate(); bindPdfSheet(); renderHome();
    $('#partner-save').onclick = savePartner;
    $$('[data-close-p]').forEach(el => el.onclick = closePartnerSheet);
    $$('[data-pick-close]').forEach(el => el.onclick = closePickSheet);
    $('#pick-ok').onclick = confirmPick;
    $('#btn-admin-out').onclick = () => show(state.analysis ? 'scr-result' : 'scr-home');
    $('#btn-home').onclick = () => { show('scr-home'); renderHome(); };
    $('#btn-edit').onclick = openInput;
    $('#btn-home-back').onclick = () => { show('scr-home'); renderHome(); };
    $('#btn-partner-step2').onclick = openPartnerSheet;
    const paidIn = $('#btn-paid-input'); if (paidIn) paidIn.onclick = onPaidFromInput;
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { closePaywall(); closeCodeSheet(); closeOptSheet(); closePickSheet(); closePartnerSheet(); closePdfSheet(); closePinGate(); } });
    /* v11 · ?theme=noble 처럼 링크로 들어오면 그 주제를 바로 선택하고 입력 폼을 최상단에 보여 준다 */
    const deep = themeFromUrl();
    if (deep) {
      state.entryKey = deep;
      track('theme_entry', { theme: deep });
      startTheme(deep);
      const entry = $('#entry-note');
      if (entry && !entry.hidden) setTimeout(() => entry.classList.add('pulse'), 240);
    }
  }
  let booted = false;
  function bootOnce() { if (booted) return; booted = true; boot(); }
  document.addEventListener('DOMContentLoaded', bootOnce);
  if (document.readyState === 'complete' || document.readyState === 'interactive') bootOnce();
})();


