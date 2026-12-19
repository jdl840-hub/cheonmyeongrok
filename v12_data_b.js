
/* ══════════════════════════════════════════════════════════════
   천명록 v8 — 5대 고전(五大古典) 데이터 · 계산
   · 연해자평 · 삼명통회 · 적천수 · 자평진전 · 궁통보감
   · 대운/세운 · 용신/희신/기신/구신 · 격국 · 조후 · 합충형파해
   ══════════════════════════════════════════════════════════════ */
const C8DATA = (() => {
  const E = window.SAJU_ENGINE;
  const K = window.CONTENT;
  const EL = E.ELEM_KO, ELH = E.ELEM_HANJA;

  /* ── 날짜 유틸 (엔진과 동일식) ─────────────────────────── */
  function jdFromYMD(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }
  const JEOL_PAIRS = [[2,0],[4,1],[6,2],[8,3],[10,4],[12,5],[14,6],[16,7],[18,8],[20,9],[22,10],[0,11]];
  function jeolList(year) {
    const out = [];
    for (const y of [year - 1, year, year + 1]) {
      for (const [ti, mi] of JEOL_PAIRS) out.push({ jd: E.solarTermJD(y, ti), mi, name: E.TERMS[ti][0], year: y });
    }
    out.sort((a, b) => a.jd - b.jd);
    return out;
  }
  function idx60(stem, branch) {
    for (let i = 0; i < 60; i++) if (i % 10 === stem && i % 12 === branch) return i;
    return 0;
  }
  function tzOffset(y) { return y < 1908 ? 548 / 60 : (y < 1912 ? 8.5 : 9); }
  const stemKo = i => E.STEM_KO[E.STEMS[i]];
  const branchKo = i => E.BRANCH_KO[E.BRANCHES[i]];
  const pillarHan = p => p ? E.STEMS[p.stem] + E.BRANCHES[p.branch] : '時間未詳';
  const pillarKo = p => p ? stemKo(p.stem) + branchKo(p.branch) : '시간 모름';
  const groupOf = (dayStem, stem) => E.SIPSENG_GROUP[E.tenGod(dayStem, stem)];
  const groupEl = (dayEl, group) => ({ 비겁: 0, 식상: 1, 재성: 2, 관성: 3, 인성: 4 }[group] + dayEl) % 5;

  /* ══════════════════════════════════════════════════════════
     1. 천간 — 고전 물상(物象)과 현대의 얼굴
     ══════════════════════════════════════════════════════════ */
  const STEM = {
    '甲': { ko: '갑목', han: '甲木', el: 0, image: '곧게 하늘로 뻗는 큰 나무',
      klass: '《연해자평》이 말하는 갑목은 동량지재(棟樑之材) — 집을 짓는 기둥이 될 재목입니다. 곧고 길게 자라야 쓸모가 생기는 나무지요.',
      gift: '방향을 한 번 정하면 흔들리지 않는 추진력', shadow: '굽히지 못해 꺾일 때 크게 다침',
      body: '간·담·눈·힘줄', money: '크게 벌고 크게 씀 — 창고를 늘리기보다 길을 넓히는 쪽',
      love: '좋으면 곧장 가는 사랑, 상대의 속도를 기다리는 법을 배우면 오래 갑니다',
      work: '처음부터 끝까지 책임지는 자리 — 1인 사업, 전문직, 현장 지휘',
      modern: '2020년대 한국에서는 회의에서 방향을 잡아 주는 사람입니다. 다만 조직 정치에서는 손해를 봐요. 말보다 결과로 증명하는 자리로 가야 삽니다.',
      first: '뿌리가 보이지 않아도 줄기가 곧은 사람',
      ninety: '끝까지 자기 길을 걸은 사람' },
    '乙': { ko: '을목', han: '乙木', el: 0, image: '담장을 타고 오르는 덩굴',
      klass: '《삼명통회》의 물상으로 을목은 등라계갑(藤蘿繫甲) — 큰 나무를 감고 오르는 덩굴입니다. 혼자서는 못 서도 붙을 곳을 만나면 끝까지 올라갑니다.',
      gift: '어디에 붙어도 살아나는 유연함과 눈치', shadow: '맞춰 주다 속을 못 말해 한 번에 돌아섬',
      body: '간·신경·위장', money: '작은 길을 여러 개 내는 쪽이 맞음',
      love: '배려가 몸에 밴 사랑, 다만 속마음을 미루면 어느 날 확 돌아섭니다',
      work: '사람 사이를 잇는 영업·기획·중개·교육',
      modern: '조직 개편에도 살아남는 관계형 생존자입니다. 다만 자기 이름을 남기지 않아 공을 놓쳐요. 한 줄이라도 기록으로 남기세요.',
      first: '바람에 눕지만 뽑히지 않는 풀',
      ninety: '휘어서 더 멀리 간 사람' },
    '丙': { ko: '병화', han: '丙火', el: 1, image: '정오의 해',
      klass: '《연해자평》에서 병화는 태양지화(太陽之火) — 만물을 비추는 해입니다. 숨기지 않고 다 비추는 것이 이 불의 본성입니다.',
      gift: '숨김없는 밝음, 방을 밝히는 힘', shadow: '감정이 얼굴에 다 나와 손해를 봄(뒤끝은 없음)',
      body: '심장·혈압·눈', money: '들어오면 시원하게 나가는 돈',
      love: '뜨겁게 시작하는 사랑, 온도를 오래 유지하는 것이 숙제',
      work: '앞에 서서 말하는 자리 — 영업·강의·방송·무대',
      modern: '무대가 주어지면 커지는 타입입니다. 유튜브·릴스·강의처럼 얼굴이 보이는 일이 유리해요. 다만 뒷담화에 약하니 말을 아끼는 연습이 필요합니다.',
      first: '들어서자마자 방이 밝아지는 사람',
      ninety: '한 번도 숨지 않고 산 사람' },
    '丁': { ko: '정화', han: '丁火', el: 1, image: '어둠을 밝히는 등잔불',
      klass: '《삼명통회》가 이르는 정화는 등촉지화(燈燭之火) — 가까운 곳을 데우는 불입니다. 멀리 비추지는 못해도 곁에 있는 사람은 반드시 따뜻해집니다.',
      gift: '가까운 사람을 데우는 속정, 한 우물을 파는 힘', shadow: '표현을 아껴 상대가 모른 채 떠남',
      body: '위·눈·심장', money: '한 우물의 축적',
      love: '말보다 행동으로 보여 주는 사랑, 한마디를 더 보태면 완성됩니다',
      work: '전문직·기술·상담처럼 깊이 파는 자리',
      modern: '1인 전문가형입니다. 넓히기보다 깊게 파서 브랜드가 되는 길이 잘 맞아요. 조용한 사람이 오래 남는 시대니까요.',
      first: '어두운 방에 놓인 등잔 같은 사람',
      ninety: '곁을 데운 사람' },
    '戊': { ko: '무토', han: '戊土', el: 2, image: '쉽게 흔들리지 않는 큰 산',
      klass: '《적천수》가 보는 무토는 성원지토(城垣之土) — 성벽과 큰 산입니다. 자리를 지키는 것 자체가 힘이 되는 흙입니다.',
      gift: '흔들리지 않는 중심, 지키는 약속', shadow: '말이 적어 사랑이 전달되지 않음',
      body: '위·비장·허리', money: '버는 것보다 지키는 힘이 셈',
      love: '무뚝뚝하지만 한 번 정하면 안 바꿈',
      work: '땅·건설·제조·관리처럼 오래 쌓는 일',
      modern: '없으면 모두가 불편한데 아무도 모르는 인프라형입니다. 성과를 문서와 숫자로 남기지 않으면 승진에서 밀려요.',
      first: '자리를 지키는 산',
      ninety: '한 번도 약속을 어기지 않은 사람' },
    '己': { ko: '기토', han: '己土', el: 2, image: '곡식을 품는 기름진 밭',
      klass: '《궁통보감》이 다루는 기토는 전원지토(田園之土) — 곡식을 기르는 밭입니다. 스스로 빛나지 않지만 만물을 길러내는 자리지요.',
      gift: '담고 챙기는 힘, 남이 흘린 것을 줍는 눈', shadow: '속에 쌓아 두고 꺼내지 않아 몸에 쌓임',
      body: '소화기·피부', money: '창고는 큰데 들어오는 길이 좁음',
      love: '헌신적인 사랑, 당연하게 여기는 사람에게 다 쏟으면 내가 먼저 지침',
      work: '살림·돌봄·운영·회계처럼 뒤를 받치는 일',
      modern: '모두가 편한데 정작 본인 몫이 없는 운영형입니다. 도움을 받으면 고맙다고 말하고, 내 몫을 청구하는 연습이 필요해요.',
      first: '아무도 안 줍는 것을 줍는 사람',
      ninety: '남의 몫까지 챙긴 사람' },
    '庚': { ko: '경금', han: '庚金', el: 3, image: '벼려야 쓸 수 있는 무쇠',
      klass: '《적천수》의 경금은 검극지금(劍戟之金) — 벼려야 쓸 수 있는 쇠입니다. 불에 달구고 두드려야 날이 서지, 그냥 두면 무쇠 덩어리입니다.',
      gift: '결단과 추진력, 잘라내는 힘', shadow: '칼이 가까운 사람에게 먼저 감',
      body: '폐·대장·피부', money: '빠른 판단이 무기, 급한 손절이 화',
      love: '쿨하고 시원한 사랑, 말이 칼이 되지 않게 한 번만 삼키세요',
      work: '결단·추진·영업·현장·구조조정',
      modern: '문제를 잘라내는 사람입니다. 회사에서는 필요하지만 적도 만듭니다. 자를 때 이유를 한 줄 설명해 주면 오래 갑니다.',
      first: '벼려야 쓸 수 있는 쇠',
      ninety: '미련 없이 자르고 산 사람' },
    '辛': { ko: '신금', han: '辛金', el: 3, image: '빛을 받아야 빛나는 보석',
      klass: '《연해자평》이 이르는 신금은 주옥지금(珠玉之金) — 다듬어야 값이 되는 보석입니다. 흙에 묻히면 빛이 안 나고, 빛을 받아야 비로소 값이 됩니다.',
      gift: '섬세한 안목, 남이 못 보는 것을 먼저 봄', shadow: '예민함이 잔소리로 나와 사람이 지침',
      body: '호흡기·피부·신경', money: '취향과 안목이 그대로 돈이 됨',
      love: '한 번 빠지면 깊지만 기준이 높아 상대가 긴장함',
      work: '디자인·브랜드·전문 서비스처럼 감각이 값이 되는 일',
      modern: '좋은 것을 골라 값이 되게 하는 큐레이션형입니다. 다만 완벽을 요구하면 함께 일하는 사람이 먼저 지쳐요.',
      first: '빛을 받아야 빛나는 보석',
      ninety: '끝까지 자기 취향을 지킨 사람' },
    '壬': { ko: '임수', han: '壬水', el: 4, image: '모든 걸 받아내는 큰 물',
      klass: '《적천수》가 보는 임수는 강하지수(江河之水) — 큰 강과 바다입니다. 모든 물을 받아 흐르되, 막으면 넘치고 터 주면 흐릅니다.',
      gift: '넓은 그릇, 사람과 정보를 받아내는 힘', shadow: '다 받아내고 정작 내 속을 아는 사람이 없음',
      body: '신장·방광·혈액순환', money: '크게 돌리는 돈, 흐름을 타면 커짐',
      love: '자유로운 사랑, 붙잡으면 도망갑니다',
      work: '판을 키우고 사람을 모으는 일 — 사업·플랫폼·유통',
      modern: '사람과 정보를 모으는 플랫폼형입니다. 다만 벌여 놓고 거두지 못하면 물이 마르듯 돈도 사람도 빠져나가요.',
      first: '모든 것을 받아내는 강',
      ninety: '많이 흘려보내고 많이 남긴 사람' },
    '癸': { ko: '계수', han: '癸水', el: 4, image: '마른 땅에 스며드는 이슬비',
      klass: '《궁통보감》이 말하는 계수는 우로지수(雨露之水) — 이슬과 단비입니다. 세차게 쏟아지지 않지만 마른 땅을 실제로 살리는 물입니다.',
      gift: '조용히 스며드는 힘, 디테일을 놓치지 않는 눈', shadow: '티 안 나게 일하고 공도 못 받음',
      body: '신장·방광·냉증', money: '작은 돈이 모여 큰돈이 되는 구조',
      love: '표현이 적어 애태우지만 한 번 마음 주면 끝까지 감',
      work: '기획·연구·분석처럼 뒤에서 판을 짜는 일',
      modern: '뒤에서 판을 짜는 백오피스형입니다. 하신 일은 반드시 말과 기록으로 남기세요. 이 시대는 조용한 사람에게 공을 안 돌려줍니다.',
      first: '마른 땅에 스며드는 비',
      ninety: '조용히 많은 것을 살린 사람' }
  };

  /* ══════════════════════════════════════════════════════════
     2. 지지 — 계절·몸·배우자 자리의 결
     ══════════════════════════════════════════════════════════ */
  const BRANCH = {
    '子': { ko: '자', el: 4, img: '밤의 저수지', hidden: '癸', body: '신장·방광', season: '한겨울',
      spouse: '속을 잘 안 여는 결 — 다정한데 진짜 마음은 늦게 보입니다',
      modern: '낮에 다 쏟고 밤에 혼자 정리하는 시간이 꼭 필요한 사람',
      line: '겉은 조용한데 안에는 물이 가득한 자리예요.' },
    '丑': { ko: '축', el: 2, img: '겨울 밭', hidden: '己', body: '위·비장', season: '늦겨울',
      spouse: '참고 챙기는 결 — 말없이 삭이다가 속앓이를 합니다',
      modern: '겉으론 무던한데 속에는 응어리가 쌓이는 사람',
      line: '찬 땅인데 그 안에 씨앗을 품고 있어요.' },
    '寅': { ko: '인', el: 0, img: '봄의 첫 울림', hidden: '甲', body: '간·담', season: '초봄',
      spouse: '먼저 나서는 결 — 앞장서다 지치면 말수가 확 줄어요',
      modern: '시작은 누구보다 빠른데 마무리 점검이 필요한 사람',
      line: '시작하는 힘이에요. 먼저 나서고 나서 생각하는 자리지요.' },
    '卯': { ko: '묘', el: 0, img: '새벽의 풀', hidden: '乙', body: '간·신경', season: '봄',
      spouse: '부드럽게 미는 결 — 서운함을 말로 잘 안 꺼냅니다',
      modern: '인간관계의 문이 넓지만 정작 내 편은 적은 사람',
      line: '부드럽게 밀고 나가는 자리예요. 사람을 만나는 문이 넓어요.' },
    '辰': { ko: '진', el: 2, img: '안개 낀 둑', hidden: '戊', body: '위·비장', season: '늦봄(습함)',
      spouse: '겉은 온순한데 속은 깊은 결 — 서운함을 오래 담아 둡니다',
      modern: '물을 가두듯 감정을 저장해 두는 사람',
      line: '물을 가두는 땅이에요. 겉은 온순한데 속은 깊어요.' },
    '巳': { ko: '사', el: 1, img: '한낮으로 가는 불', hidden: '丙', body: '심장·소장', season: '초여름',
      spouse: '겉과 속이 다른 결 — 밖에서는 쿨한데 집에서는 뜨겁습니다',
      modern: '속으로 타오르는데 표현은 아끼는 사람',
      line: '속으로 타오르는 자리예요. 겉과 속이 조금 달라요.' },
    '午': { ko: '오', el: 1, img: '한낮의 불', hidden: '丁', body: '심장·혈압', season: '여름',
      spouse: '정면으로 부딪히는 결 — 감정의 진폭이 큽니다',
      modern: '감정이 올라오면 숨길 수 없어 손해를 보는 사람',
      line: '정면으로 부딪히는 자리예요. 화려하고 빠릅니다.' },
    '未': { ko: '미', el: 2, img: '여름의 마른 땅', hidden: '己', body: '위·비장', season: '늦여름(습열)',
      spouse: '품고 있는 결 — 미련이 오래 남습니다',
      modern: '한 번 마음에 들어온 것을 오래 붙드는 사람',
      line: '품고 있는 자리예요. 속에 열이 남아 있어요.' },
    '申': { ko: '신', el: 3, img: '가을로 가는 쇠', hidden: '庚', body: '폐·대장', season: '초가을',
      spouse: '빠르고 날카로운 결 — 말이 앞서 상처를 남기곤 합니다',
      modern: '손재주와 순발력이 좋아 새 도구를 빨리 익히는 사람',
      line: '빠르고 날카로운 자리예요. 손재주와 결단이 있어요.' },
    '酉': { ko: '유', el: 3, img: '가을의 칼', hidden: '辛', body: '폐·피부', season: '가을',
      spouse: '정교하고 예민한 결 — 기준이 높아 잔소리가 됩니다',
      modern: '완벽을 추구해 마감을 놓치거나 사람을 지치게 하는 사람',
      line: '정교하고 예민한 자리예요. 끝까지 보는 눈이 있어요.' },
    '戌': { ko: '술', el: 2, img: '저녁의 언덕', hidden: '戊', body: '위·근육', season: '늦가을(건조)',
      spouse: '지키고 막는 결 — 책임감과 고집이 함께 있습니다',
      modern: '책임은 끝까지 지되 남의 말은 잘 안 듣는 사람',
      line: '지키고 막는 자리예요. 책임과 고집이 함께 있어요.' },
    '亥': { ko: '해', el: 4, img: '겨울로 가는 물', hidden: '壬', body: '신장·방광', season: '초겨울',
      spouse: '다 받아내는 결 — 넓은데 속마음은 잘 안 보여 줍니다',
      modern: '속을 안 보여 줘 가까운 사람도 서운해하는 사람',
      line: '다 받아내는 자리예요. 넓고 깊은데 속마음은 잘 안 보여요.' }
  };

  /* ══════════════════════════════════════════════════════════
     3. 조후(調候) — 태어난 달의 온도와 습도
     ══════════════════════════════════════════════════════════ */
  const SEASON = {
    '寅': { label: '초봄', temp: '찬 기운이 남은 봄', need: 1, needKo: '따뜻한 기운',
      why: '나무가 자라려면 아직 찬 땅을 데워 줄 불이 먼저 필요합니다.',
      modern: '새 일을 벌일수록 몸을 따뜻하게, 사람을 곁에 두고 속도를 조금만 늦추세요.' },
    '卯': { label: '봄 한복판', temp: '서늘한 기운이 섞인 봄', need: 4, needKo: '서늘한 물기',
      why: '나무가 무성하면 물이 마르기 쉬워, 적셔 주는 기운이 있어야 꽃이 오래 갑니다.',
      modern: '벌여 놓은 일이 많다면 쉬는 시간과 수분이 곧 성과입니다.' },
    '辰': { label: '늦봄', temp: '축축하고 무거운 땅', need: 0, needKo: '뚫고 나가는 기운',
      why: '습한 흙은 나무뿌리로 뚫어 주고 햇빛으로 말려야 곡식이 됩니다.',
      modern: '미루는 일을 하나 골라 뚫고 나가면 몸도 마음도 가벼워집니다.' },
    '巳': { label: '초여름', temp: '건조하게 달아오르는 불', need: 4, needKo: '식히는 물기',
      why: '불이 이글이글 타면 물로 식혀야 오래갑니다. 식히지 않으면 급하게 타 버립니다.',
      modern: '일이 잘될수록 물 한 잔, 잠, 휴식으로 온도를 낮추세요.' },
    '午': { label: '한여름', temp: '한낮의 화염', need: 4, needKo: '식히는 물기',
      why: '한여름 불에는 물이 가장 급합니다. 물이 없으면 만물이 타 버립니다.',
      modern: '열정이 곧 손실이 되는 달이 있어요. 그때는 결정을 미루는 게 실력입니다.' },
    '未': { label: '늦여름', temp: '습하고 더운 흙', need: 4, needKo: '식히는 물기',
      why: '습열한 흙은 물로 식히고 쇠로 정리해야 열매가 맺힙니다.',
      modern: '머리로 정리하고 몸으로 식히세요. 미련을 끊는 게 개운법입니다.' },
    '申': { label: '초가을', temp: '서늘하게 마르는 쇠', need: 1, needKo: '데우는 기운',
      why: '찬 쇠는 불에 달구어야 칼이 됩니다. 데우지 않으면 결실이 무뎌집니다.',
      modern: '잘된 일을 스스로 칭찬하고 사람들과 나누면 다음 결실이 커집니다.' },
    '酉': { label: '가을', temp: '메마르고 예민한 쇠', need: 4, needKo: '촉촉한 기운',
      why: '마른 가을 쇠는 물기가 있어야 윤이 납니다. 예민함도 물기를 만나면 안목이 됩니다.',
      modern: '잠과 수분, 취향을 즐기는 시간이 예민함을 무기로 바꿔 줍니다.' },
    '戌': { label: '늦가을', temp: '건조한 흙', need: 4, needKo: '적시는 물기',
      why: '바짝 마른 흙은 물을 머금어야 다시 무엇을 기를 수 있습니다.',
      modern: '말보다 물, 약속보다 휴식. 마르면 고집이 세집니다.' },
    '亥': { label: '초겨울', temp: '찬 물', need: 1, needKo: '데우는 기운',
      why: '찬물은 불로 데워야 흐르며 살아납니다. 그대로 두면 얼어붙습니다.',
      modern: '사람을 만나고 몸을 움직여 온기를 만들어야 흐름이 풀립니다.' },
    '子': { label: '한겨울', temp: '가장 찬 물', need: 1, needKo: '따뜻한 기운',
      why: '한겨울 물에는 불이 가장 급합니다. 불이 있어야 봄이 옵니다.',
      modern: '겨울 사주는 혼자 두면 얼어붙어요. 햇빛·사람·규칙적인 식사가 약입니다.' },
    '丑': { label: '늦겨울', temp: '얼어붙은 땅', need: 1, needKo: '녹이는 온기',
      why: '얼어붙은 땅은 불로 녹여야 씨앗이 깨어납니다.',
      modern: '몸을 데우는 일(온수·산책·반신욕)이 곧 재물운과 인연운입니다.' }
  };

  /* ══════════════════════════════════════════════════════════
     4. 격국(格局) — 사회적 그릇
     ══════════════════════════════════════════════════════════ */
  const GYEOK = {
    '비견': { name: '건록격', han: '建祿格', line: '내 힘으로 서는 그릇',
      vessel: '남의 밑에서 이름을 빌리기보다 내 이름을 걸고 끝까지 책임지는 자리에서 그릇이 커집니다.',
      success: '내 것을 오래 쌓아 본인 이름으로 남길 때', fail: '남과 견주며 남의 판에 올라탈 때',
      jobs: '1인 사업 · 전문직 · 프리랜서 · 현장 지휘 · 기술 창업',
      klass: '월지에 내 힘이 그대로 앉은 격입니다. 《자평진전》은 이 자리를 두고 스스로 서는 힘이 세나 나눌 줄을 배워야 오래 간다고 봅니다.' },
    '겁재': { name: '양인격', han: '羊刃格', line: '칼을 어디에 쓰느냐의 그릇',
      vessel: '결단과 승부의 기운이 강합니다. 그 칼을 돈에 쓰면 사람을 잃고, 일에 쓰면 판을 얻습니다.',
      success: '목표를 하나로 좁혀 정면 승부할 때', fail: '가까운 사람과 돈으로 겨룰 때',
      jobs: '영업 · 투자 · 스포츠 · 현장 관리 · 경쟁 입찰 · 긴급 대응',
      klass: '양인(羊刃)은 날이 선 칼입니다. 《삼명통회》는 이 칼을 제어하는 관성(官星)이 있어야 쓰임이 된다고 봅니다.' },
    '식신': { name: '식신격', han: '食神格', line: '낳고 기르는 그릇',
      vessel: '내가 만든 것이 밖으로 나가 사람을 먹이고 기르는 자리입니다. 콘텐츠·요식·교육·돌봄이 그릇에 맞습니다.',
      success: '한 번 만들어 두고 오래 돌리는 구조를 세울 때', fail: '눈앞의 돈을 좇아 만들기를 멈출 때',
      jobs: '콘텐츠 · 요식 · 교육 · 육아·돌봄 · 제조 · 농업 · 반복 수익 사업',
      klass: '식신은 내가 낳은 기운입니다. 《연해자평》은 식신이 살아 있으면 평생 먹을 복이 따라온다고 봅니다.' },
    '상관': { name: '상관격', han: '傷官格', line: '기존 질서를 깨는 재주의 그릇',
      vessel: '정해진 틀을 깨는 재주가 있습니다. 기획·마케팅·크리에이터처럼 새것을 만들어 내는 자리에서 빛납니다.',
      success: '말과 재주를 작품과 성과로 남길 때', fail: '윗사람과 말로 부딪혀 스스로 문을 닫을 때',
      jobs: '기획 · 마케팅 · 크리에이터 · 디자인 · 방송 · 법조 · 컨설팅',
      klass: '상관(傷官)은 관(官)을 상하게 하는 기운입니다. 《자평진전》은 이 기운이 인성(印星)을 만나면 재주가 그릇이 된다고 봅니다.' },
    '편재': { name: '편재격', han: '偏財格', line: '판을 넓히는 그릇',
      vessel: '돈과 사람이 크게 오가는 판에 어울립니다. 다만 벌인 판을 거두는 사람이 곁에 있어야 남습니다.',
      success: '사람과 정보를 연결해 판을 키울 때', fail: '혼자 다 벌이고 혼자 다 쓰려 할 때',
      jobs: '사업 · 영업 · 유통 · 무역 · 투자 · 플랫폼 · 중개',
      klass: '편재는 움직이는 큰 재물입니다. 《삼명통회》는 편재가 투출(透出)하면 세상 밖으로 나가 크게 번다고 봅니다.' },
    '정재': { name: '정재격', han: '正財格', line: '쌓고 지키는 그릇',
      vessel: '성실함이 곧 재산이 되는 자리입니다. 작아도 오래 가는 구조를 만들 때 그릇이 커집니다.',
      success: '꾸준히 쌓고 관리하는 시스템을 만들 때', fail: '급한 큰돈을 좇아 쌓은 것을 걸 때',
      jobs: '관리 · 회계 · 자산 · 공무 · 유통 관리 · 안정형 사업',
      klass: '정재는 내 손에 쥐는 돈입니다. 《연해자평》은 정재가 신왕(身旺)하면 재물이 두터워진다고 봅니다.' },
    '편관': { name: '편관격', han: '偏官格', line: '압박을 이기는 그릇',
      vessel: '압박과 경쟁이 있어야 강해지는 자리입니다. 책임이 무거운 자리에서 오히려 힘이 나옵니다.',
      success: '압박을 목표로 바꿔 정면에서 이길 때', fail: '압박을 피해 뒷걸음치며 불만만 쌓을 때',
      jobs: '조직 관리 · 법무 · 의료 · 군경 · 품질·규제 · 위기 관리',
      klass: '편관은 나를 누르는 기운입니다. 《적천수》는 편관이 제 역할을 하면 사람을 크게 다듬는다고 봅니다.' },
    '정관': { name: '정관격', han: '正官格', line: '이름과 신용의 그릇',
      vessel: '이름과 신용이 곧 재산이 되는 자리입니다. 조직과 자격, 계약 위에 판을 쌓으면 오래 갑니다.',
      success: '신용과 자격을 오래 쌓을 때', fail: '형식에만 매달려 사람을 잃을 때',
      jobs: '공직 · 대기업 관리직 · 전문 자격직 · 인사·총무 · 금융',
      klass: '정관은 나를 바르게 누르는 기운입니다. 《자평진전》은 정관격이 재성(財星)의 도움을 받으면 이름과 재물이 함께 간다고 봅니다.' },
    '편인': { name: '편인격', han: '偏印格', line: '남다른 길을 파는 그릇',
      vessel: '남들이 안 가는 길을 먼저 파는 재주가 있습니다. 틈새와 전문 기술에서 그릇이 드러납니다.',
      success: '남이 모르는 분야를 깊이 파서 대체 불가가 될 때', fail: '혼자만의 판단으로 검증 없이 밀어붙일 때',
      jobs: '연구 · 기술 · 분석 · 틈새 사업 · 특수 자격 · 의료·상담',
      klass: '편인은 정인이 아닌 배움입니다. 《삼명통회》는 편인이 살아 있으면 남다른 재주가 있다고 봅니다.' },
    '정인': { name: '정인격', han: '正印格', line: '배움과 보호의 그릇',
      vessel: '배우고 가르치고 품는 자리에서 그릇이 커집니다. 자격과 신뢰가 오래 돈이 됩니다.',
      success: '배운 것을 자격과 콘텐츠로 값 매길 때', fail: '배우기만 하고 세상에 내놓지 않을 때',
      jobs: '교육 · 연구 · 의료 · 행정 · 상담 · 출판 · 자격 전문직',
      klass: '정인은 나를 생(生)하는 기운입니다. 《연해자평》은 인성이 있으면 어려울 때 도움을 받는다고 봅니다.' }
  };

  /* ══════════════════════════════════════════════════════════
     5. 십성 — 고전의 눈과 현대의 쓰임
     ══════════════════════════════════════════════════════════ */
  const SIP8 = {
    '비겁': { role: '나와 어깨를 나란히 하는 힘', klass: '옛 책은 이 기운을 형제·동료의 자리로 봤어요. 내 힘이 겹쳐 있으면 스스로 서는 힘은 세지만, 나눌 줄을 모르면 돈이 새어 나갑니다.',
      modern: '요즘 말로 하면 사이드 프로젝트를 같이 하는 동료이자 경쟁자입니다. 협업은 잘하지만 성과 배분에서 감정이 상하기 쉬워요.',
      gift: '내 힘으로 판을 세우는 추진력', shadow: '나눠야 할 것을 붙들어 사람을 잃음',
      body: '어깨·근육·관절', practice: '동업은 지분과 정산을 첫날 문서로 남기세요.' },
    '식상': { role: '내가 낳아 밖으로 내보내는 힘', klass: '옛 책은 이 기운을 말·재주·자식의 자리로 봤어요. 안에 있던 것이 밖으로 나와 쓸모가 되는 힘입니다.',
      modern: '콘텐츠·강의·영업처럼 내가 만든 것이 곧 평가가 되는 시대의 핵심 기운입니다. 다만 말이 앞서면 윗사람과 부딪혀요.',
      gift: '만들고 말해 사람을 움직이는 재주', shadow: '말이 재주를 이겨서 관계를 잃음',
      body: '목·가슴·피부', practice: '말하기 전에 한 번, 올리기 전에 한 번 더 보세요.' },
    '재성': { role: '돈과 결과를 담는 창고', klass: '옛 책은 이 기운을 “내가 관리하는 재물”로 봤어요. 돈은 벌어서 끝이 아니라 지켜야 내 것이 됩니다.',
      modern: '월급·부수입·자산 모두 여기에 들어갑니다. 재성이 살아 있으면 성과가 눈에 보이는 일에서 강해요.',
      gift: '성과를 숫자로 만들어 내는 힘', shadow: '벌기만 하고 관리하지 않아 새는 돈',
      body: '폐·대장·호흡기', practice: '들어온 돈은 하루 안에 고정 지출부터 빼두세요.' },
    '관성': { role: '나를 책임지게 하는 힘', klass: '옛 책은 이 기운을 “나를 다스리는 힘”으로 봤어요. 이게 없으면 자유롭지만 흐트러지고, 제 역할을 하면 사람이 크게 다듬어집니다.',
      modern: '회사의 규칙, 계약, 자격, 평판이 모두 관성입니다. 관성이 강하면 조직 생활이 몸에 잘 맞아요.',
      gift: '책임을 지고 이름을 세우는 힘', shadow: '형식과 체면에 매여 사람을 잃음',
      body: '목·어깨·혈압', practice: '맡은 일은 완벽하지 않아도 기한 안에 내놓으세요.' },
    '인성': { role: '나를 채우고 지켜 주는 힘', klass: '옛 책은 이 기운을 “나를 살리는 힘”으로 봤어요. 배움과 도움, 서류와 보호가 여기서 나옵니다.',
      modern: '자격증·학위·경력·멘토가 바로 그 힘이에요. 이 힘이 두터우면 어려울 때 도움을 받지만, 받기만 하면 세상에 나갈 힘이 약해져요.',
      gift: '배우고 품어 사람을 살리는 힘', shadow: '배우기만 하고 내놓지 않아 값이 없음',
      body: '두뇌·신경·위', practice: '배운 것은 한 달 안에 한 번 가르쳐 보세요.' }
  };

  /* ══════════════════════════════════════════════════════════
     6. 오행 — 기질과 현대의 생활
     ══════════════════════════════════════════════════════════ */
  const EL8 = {
    '목': { nature: '뻗고 시작하는 기운', body: '간·담·눈·힘줄', career: '기획·교육·출판·농업·패션',
      modern: '새로운 것을 먼저 시작하는 사람이 많은 자리입니다. 다만 시작만 하고 마무리를 놓치면 성과가 안 남아요.',
      gift: '먼저 움직여 길을 내는 힘', shadow: '벌여 놓고 마무리하지 못함' },
    '화': { nature: '피어오르고 드러내는 기운', body: '심장·혈압·눈', career: '영업·방송·요식·마케팅·무대',
      modern: '드러내야 값이 되는 시대에 유리한 기운입니다. 다만 감정이 그대로 나와 관계를 태우기도 해요.',
      gift: '분위기를 밝히고 사람을 움직이는 힘', shadow: '열이 올라 판단이 급해짐' },
    '토': { nature: '품고 가운데를 잡는 기운', body: '위·비장·허리', career: '부동산·건설·행정·운영·농업',
      modern: '모두를 받쳐 주는 운영의 기운입니다. 다만 쌓아 두기만 하면 몸도 돈도 굳어요.',
      gift: '중심을 잡고 오래 버티는 힘', shadow: '쌓아 두고 꺼내지 않음' },
    '금': { nature: '자르고 정리하는 기운', body: '폐·대장·피부', career: '회계·법무·품질·금융·제조·디자인',
      modern: '복잡한 것을 정리해 값이 되게 하는 기운입니다. 다만 자르는 말이 사람을 베면 혼자 남아요.',
      gift: '끊고 정리해 결론을 내는 힘', shadow: '너무 일찍 자르고 너무 세게 말함' },
    '수': { nature: '흐르고 받아들이는 기운', body: '신장·방광·혈액', career: '유통·무역·상담·연구·플랫폼·물류',
      modern: '정보와 사람을 잇는 시대의 물길입니다. 다만 흐르기만 하고 붙잡지 않으면 남는 게 없어요.',
      gift: '받아들이고 이어 주는 넓은 힘', shadow: '결론 없이 흘려보내 결정을 미룸' }
  };

  /* ══════════════════════════════════════════════════════════
     7. 합·충·형·파·해 — 살아 있는 자리와 타파법
     ══════════════════════════════════════════════════════════ */
  const REL8 = {
    '합': { han: '合', name: '합', good: true,
      life: '두 기운이 손을 잡아 하나로 묶이는 자리입니다. 사람·돈·일이 붙어서 잘 떨어지지 않습니다.',
      warn: '너무 붙어 있어 끊어야 할 때 못 끊는 것이 문제입니다.',
      break: '붙은 자리는 끊는 것이 아니라 방향을 정하는 거예요. 어디로 데려갈지 한 줄로 정하세요.',
      use: '계약·동업·혼인처럼 오래 붙어 있어야 하는 일을 이 자리에 두세요.' },
    '충': { han: '沖', name: '충', good: false,
      life: '정면으로 부딪히는 자리입니다. 변화가 크게 일어나고, 있던 판이 흔들립니다.',
      warn: '급하게 결정하면 크게 다칩니다. 말과 돈이 함께 흔들리는 자리예요.',
      break: '부딪히는 달은 피하는 게 아니라 미리 움직여 흡수하는 거예요. 그 달에는 새로 벌이지 말고 하던 일의 속도를 줄이세요. 이사·이직·계약은 그 달을 피해 한 달 뒤로 미루면 절반은 사라집니다.',
      use: '막힌 것을 뚫어야 할 때는 오히려 충의 달에 밀어붙이는 것이 약이 됩니다.' },
    '형': { han: '刑', name: '형', good: false,
      life: '안에서 서로 긁히며 다듬어지는 자리입니다. 큰 사고보다 잔소리·서운함·소송 같은 것이 쌓입니다.',
      warn: '가까운 사람과의 말이 가장 큰 위험입니다. 문서와 말을 남기세요.',
      break: '긁히는 자리는 말로 풀어야 해요. 서운한 것을 그날 안에 한 문장으로 말하고, 서류로 남길 것은 반드시 남기세요. 그런 달에는 수술·소송·이사처럼 몸과 서류가 얽히는 일을 미루는 게 좋습니다.',
      use: '형의 달에 자기 몸을 다듬는 일(운동·검진·공부)을 하면 긁힘이 단련이 됩니다.' },
    '파': { han: '破', name: '파', good: false,
      life: '결국 갈라서는 자리입니다. 시작은 좋은데 중간에 틀어지는 결이에요.',
      warn: '말을 아끼면 이 결이 이깁니다. 화가 날수록 한 문장만 하세요.',
      break: '갈라서는 자리는 처음부터 끝을 정해 두면 약해져요. 계약에는 해지 조건과 기한을 꼭 넣고, 사람 사이에서는 약속을 작게 쪼개서 확인하세요.',
      use: '파의 기운은 정리해야 할 것을 정리할 때 씁니다. 미련 남은 일을 끝내기 좋은 자리예요.' },
    '해': { han: '害', name: '해', good: false,
      life: '은근히 마음을 상하게 하는 자리입니다. 대놓고 싸우지는 않는데 자꾸 서운해집니다.',
      warn: '말투 하나가 오래 남습니다. 장난도 한 번 더 생각하고 하세요.',
      break: '서운한 자리는 거리를 조금 두면 약해져요. 상대의 말을 내 문제로 받지 말고, 내 말도 한 번 순하게 바꿔 보세요. 그런 달에는 결정을 혼자 하지 마세요.',
      use: '해의 기운은 사람을 가려내는 눈이 됩니다. 누가 나를 편하게 하는지 이때 알 수 있어요.' }
  };

  /* ══════════════════════════════════════════════════════════
     8. 5대 고전 — 렌즈의 정체
     ══════════════════════════════════════════════════════════ */
  const LENS = [
    { key: 'yeonhae', name: '연해자평', han: '淵海子平', role: '뼈대', keyword: '일간 · 통근 · 신강약',
      summary: '사주의 뼈대를 세우는 책', color: '#D4AF6A',
      doctrine: '《연해자평》은 사주를 볼 때 먼저 일간(日干)을 몸으로 삼고, 그 몸이 계절의 땅에 뿌리를 내렸는지(通根)를 봅니다. 뿌리가 있으면 사람의 중심이 서고, 뿌리가 없으면 재주가 있어도 오래 못 갑니다.',
      modern: '지금으로 옮기면 “이 사람이 자기 중심을 갖고 있는가”를 먼저 보는 렌즈입니다. 중심이 선 사람은 유행과 남의 말에 흔들리지 않고, 중심이 약한 사람은 재능이 있어도 결정을 남에게 맡깁니다.',
      terms: [['통근', '通根', '나무가 땅에 뿌리를 내렸다는 뜻 — 내 기운이 사주 안에 실제 자리를 갖고 있는가'],
        ['득령', '得令', '태어난 달의 계절이 내 편인가 — 계절의 힘을 얻었다는 말'],
        ['신강·신약', '身強·身弱', '내 몸의 기운이 센가, 조금 빠듯한가']] },
    { key: 'sammyeong', name: '삼명통회', han: '三命通會', role: '백과사전', keyword: '십신 · 신살 · 물상',
      summary: '사람과 사물의 모양을 읽는 백과사전', color: '#C9A86A',
      doctrine: '《삼명통회》는 세상 만물을 십성(十神)과 물상(物象)으로 분류해 사람의 성격과 일을 읽습니다. 같은 나무라도 큰 나무(甲)와 덩굴(乙)이 다르고, 같은 불이라도 해(丙)와 등잔(丁)이 다릅니다.',
      modern: '요즘 말로 하면 “이 사람은 어떤 캐릭터인가”를 읽는 렌즈입니다. 같은 직장에서도 어떤 사람은 총무가 맞고 어떤 사람은 영업이 맞습니다. 그 차이를 십성과 물상으로 봅니다.',
      terms: [['십성', '十神', '나와 다른 글자의 관계를 열 가지 이름으로 부른 것 — 비견·식신·정재 등'],
        ['물상', '物象', '글자를 사물의 모양으로 읽는 것 — 나무·불·흙·쇠·물'],
        ['신살', '神煞', '특별한 자리에 붙는 표시 — 도화·역마·천을귀인 등']] },
    { key: 'jeokcheon', name: '적천수', han: '滴天髓', role: '기세', keyword: '오행 흐름 · 중화 · 병약',
      summary: '기운의 흐름과 균형을 보는 책', color: '#C79A5B',
      doctrine: '《적천수》는 글자 하나하나보다 기세(氣勢)의 흐름을 먼저 봅니다. 기운이 한쪽으로 쏠리면 병(病)이 생기고, 그 병을 다스리는 약(藥)이 있으면 오히려 큰 그릇이 됩니다. 그래서 “병이 있는 사주가 약이 있으면 귀하다”고 말합니다.',
      modern: '지금으로 옮기면 “이 사람의 에너지가 어디로 쏠려 있고, 무엇이 균형을 잡아 주는가”를 보는 렌즈입니다. 일에만 쏠린 사람에게는 사람이 약이 되고, 생각에만 쏠린 사람에게는 몸을 움직이는 것이 약이 됩니다.',
      terms: [['기세', '氣勢', '기운이 어느 쪽으로 몰려 흐르는가'],
        ['중화', '中和', '어느 쪽도 넘치지 않고 고르게 잡힌 상태'],
        ['병약', '病藥', '사주의 병(쏠림)과 그것을 다스리는 약(균형)']] },
    { key: 'japyeong', name: '자평진전', han: '子平眞詮', role: '격국', keyword: '사회적 그릇 · 성패',
      summary: '사회에서 어떤 그릇인가를 보는 책', color: '#D8B45A',
      doctrine: '《자평진전》은 월령(月令)에서 격국(格局)을 세우고, 그 격을 살리는 용신(用神)을 정합니다. 같은 재물이라도 격에 따라 벌이는 방식과 지키는 방식이 다르고, 격이 서면 사람의 사회적 그릇이 보입니다.',
      modern: '지금으로 옮기면 “이 사람이 사회에서 어떤 역할로 값을 매기는가”를 보는 렌즈입니다. 창업가로 큰 사람, 조직에서 오래 가는 사람, 전문가로 깊어지는 사람이 격에 따라 갈립니다.',
      terms: [['격국', '格局', '사회적 그릇의 종류 — 정관격·식신격처럼 이름이 붙습니다'],
        ['용신', '用神', '그 격을 살리는 핵심 기운 — 이 사주에 꼭 필요한 것'],
        ['성패', '成敗', '격이 이루어지는가(성), 무너지는가(패)']] },
    { key: 'gungtong', name: '궁통보감', han: '窮通寶鑑', role: '계절', keyword: '조후 · 온도와 습도',
      summary: '계절의 온도로 사람을 살피는 책', color: '#C9A227',
      doctrine: '《궁통보감》은 태어난 달의 계절을 가장 중요하게 봅니다. 한겨울 물에는 불이 급하고, 한여름 불에는 물이 급합니다. 온도와 습도가 맞으면 평범한 글자도 살고, 맞지 않으면 좋은 글자도 힘을 못 씁니다.',
      modern: '지금으로 옮기면 “이 사람에게 지금 필요한 온도는 무엇인가”를 보는 렌즈입니다. 겨울 사주에게는 사람과 햇빛이 약이 되고, 여름 사주에게는 쉼과 물, 결정을 미루는 지혜가 약이 됩니다.',
      terms: [['조후', '調候', '계절의 온도와 습도를 맞추는 것'],
        ['한난조습', '寒暖燥濕', '춥고 따뜻함, 마르고 축축함의 네 가지 결'],
        ['급한 약', '急藥', '그 사주에 가장 먼저 필요한 기운']] }
  ];

  /* ══════════════════════════════════════════════════════════
     9. 계산 — 대운 · 세운 · 용신 · 격 · 점수
     ══════════════════════════════════════════════════════════ */
  function daewoon(s, input) {
    const solar = s.solar;
    const hourClock = s.hourIdx === null ? 12 : (s.hourIdx === 0 ? 0.5 : s.hourIdx * 2);
    const birthJD = jdFromYMD(solar.y, solar.m, solar.d) + hourClock / 24 - tzOffset(solar.y) / 24;
    const list = jeolList(solar.y);
    const yangYear = s.pillars.year.stem % 2 === 0;
    const male = (input.gender || '남') === '남';
    const forward = (yangYear && male) || (!yangYear && !male);
    let days = 0;
    if (forward) {
      const t = list.find(j => j.jd > birthJD);
      days = t ? t.jd - birthJD : 30;
    } else {
      const prev = list.filter(j => j.jd <= birthJD);
      const t = prev[prev.length - 1];
      days = t ? birthJD - t.jd : 30;
    }
    const startAge = Math.max(1, Math.min(10, Math.round(days / 3)));
    const m60 = idx60(s.pillars.month.stem, s.pillars.month.branch);
    const out = [];
    for (let i = 1; i <= 8; i++) {
      const n = ((m60 + (forward ? i : -i)) % 60 + 60) % 60;
      const stem = n % 10, branch = n % 12;
      const fromAge = startAge + (i - 1) * 10;
      out.push({ i, stem, branch, han: E.STEMS[stem] + E.BRANCHES[branch],
        ko: stemKo(stem) + branchKo(branch), hanja: E.STEMS[stem] + E.BRANCHES[branch],
        fromAge, toAge: fromAge + 9, fromYear: solar.y + fromAge, toYear: solar.y + fromAge + 9 });
    }
    return { forward, startAge, list: out, days: Math.round(days * 10) / 10 };
  }

  function yongsin(s) {
    const es = K.elementStats(s);
    const d = E.STEM_EL[s.dayStem];
    const ts = K.topSipseong(s);
    const elCnt = g => { const el = groupEl(d, g); return s.elements[el] || 0; };
    let yong, hee, gi, gu, tiaohou = false, tiaohouKo = '';
    const month = E.BRANCHES[s.pillars.month.branch];
    const cold = ['亥', '子', '丑'].includes(month), hot = ['巳', '午', '未'].includes(month);
    const fireCnt = s.elements[1] || 0, waterCnt = s.elements[4] || 0;
    if (s.strength === '신강') {
      if (ts.top === '인성') { yong = '재성'; hee = '식상'; }
      else if (ts.top === '비겁') { yong = '관성'; hee = '재성'; }
      else { yong = '식상'; hee = '재성'; }
      gi = '인성'; gu = '비겁';
    } else if (s.strength === '신약') {
      if (ts.top === '재성' || ts.top === '관성') { yong = '인성'; hee = '비겁'; gi = '재성'; gu = '관성'; }
      else { yong = '비겁'; hee = '인성'; gi = '식상'; gu = '재성'; }
    } else {
      if (ts.top === '식상') { yong = '재성'; hee = '관성'; }
      else if (ts.top === '재성') { yong = '관성'; hee = '식상'; }
      else { yong = '식상'; hee = '재성'; }
      gi = '인성'; gu = '비겁';
    }
    /* 조후가 더 급하면 계절의 약을 용신으로 올린다 (궁통보감) */
    const needEl = cold ? 1 : hot ? 4 : null;
    const needCnt = cold ? fireCnt : hot ? waterCnt : 99;
    if (needEl !== null && needCnt <= 1) {
      const ng = ['비겁', '식상', '재성', '관성', '인성'].find(g => groupEl(d, g) === needEl);
      if (ng) {
        tiaohou = true;
        gu = gi; gi = hee; hee = yong; yong = ng;
        tiaohouKo = cold ? '한겨울(혹은 찬 달)에 태어나 불(火)이 가장 급합니다'
          : '한여름(혹은 더운 달)에 태어나 물(水)이 가장 급합니다';
      }
    }
    const mk = (g, kind) => {
      const el = groupEl(d, g);
      const e = K.ELEM[EL[el]];
      return { group: g, el, elKo: EL[el], han: ELH[el], kind,
        color: K.ELEM_COLOR[EL[el]], dir: e.dir, taste: e.taste, num: e.num, habit: e.habit,
        label: `${g}(${EL[el]})` };
    };
    return { yong: mk(yong, '용신'), hee: mk(hee, '희신'), gi: mk(gi, '기신'), gu: mk(gu, '구신'),
      tiaohou, tiaohouKo, es };
  }

  function gyeokOf(s) {
    const mb = E.BRANCHES[s.pillars.month.branch];
    const god = E.tenGod(s.dayStem, E.BRANCH_MAIN[s.pillars.month.branch]);
    const g = GYEOK[god];
    return { god, ...g, monthBranch: mb };
  }

  function pillarScore(s, stem, branch, y) {
    let v = 62;
    const sg = groupOf(s.dayStem, stem), bg = groupOf(s.dayStem, E.BRANCH_MAIN[branch]);
    const sel = E.STEM_EL[stem], bel = E.BRANCH_EL[branch];
    const add = (g, w) => {
      if (g === y.yong.group) v += w; else if (g === y.hee.group) v += Math.round(w * .6);
      else if (g === y.gi.group) v -= w; else if (g === y.gu.group) v -= Math.round(w * .5);
    };
    add(sg, 10); add(bg, 5);
    if (sel === y.yong.el) v += 3; else if (sel === y.gi.el) v -= 3;
    if (bel === y.yong.el) v += 3; else if (bel === y.gi.el) v -= 3;
    if (sg === y.hee.group) v += 2;
    const rel = E.relationName(branch, s.pillars.day.branch);
    if (rel === '합') v += 6; else if (rel === '충') v -= 8; else if (rel === '형') v -= 4;
    else if (rel === '파') v -= 5; else if (rel === '해') v -= 3;
    return Math.max(36, Math.min(97, Math.round(v)));
  }
  const badgeOf = v => v >= 72 ? 'g' : v >= 58 ? 'y' : 'r';
  const BADGE_KO = { g: '밀어볼 때', y: '천천히 갈 때', r: '지킬 때' };

  function seunList(s, y) {
    const out = [];
    for (let yy = 2026; yy <= 2035; yy++) {
      const st = ((yy - 4) % 10 + 10) % 10, br = ((yy - 4) % 12 + 12) % 12;
      const v = pillarScore(s, st, br, y);
      out.push({ year: yy, stem: st, branch: br, han: E.STEMS[st] + E.BRANCHES[br],
        ko: stemKo(st) + branchKo(br),
        elPair: EL[E.STEM_EL[st]] + '·' + EL[E.BRANCH_EL[br]],
        stemGod: E.tenGod(s.dayStem, st),
        branchGod: E.tenGod(s.dayStem, E.BRANCH_MAIN[br]),
        group: groupOf(s.dayStem, st), bgGroup: groupOf(s.dayStem, E.BRANCH_MAIN[br]),
        rel: E.relationName(br, s.pillars.day.branch), score: v, badge: badgeOf(v) });
    }
    return out;
  }

  function rankBands(list) {
    const vals = list.map(x => x.score).slice().sort((a, b) => a - b);
    const q = p => vals[Math.max(0, Math.min(vals.length - 1, Math.round(p * (vals.length - 1))))];
    const hi = q(0.68), lo = q(0.32);
    list.forEach(x => { x.badge = x.score >= hi ? 'g' : x.score <= lo ? 'r' : 'y'; });
    return list;
  }

  function analyze(s, input) {
    const es = K.elementStats(s);
    const ts = K.topSipseong(s);
    const y = yongsin(s);
    const dw = daewoon(s, input);
    const gk = gyeokOf(s);
    const birthYear = s.solar.y;
    const nowYear = 2026;
    const age = nowYear - birthYear;
    const list = dw.list.map(d => {
      const v = pillarScore(s, d.stem, d.branch, y);
      return { ...d, score: v, badge: badgeOf(v), god: E.tenGod(s.dayStem, d.stem),
        group: groupOf(s.dayStem, d.stem), relDay: E.relationName(d.branch, s.pillars.day.branch) };
    });
    rankBands(list);
    const cur = list.find(d => age >= d.fromAge && age <= d.toAge) || list[0];
    const season = SEASON[E.BRANCHES[s.pillars.month.branch]];
    const seun = rankBands(seunList(s, y));
    const rels = [];
    for (const r of s.relations) {
      rels.push({ a: r.a, b: r.b, rel: r.rel, aBranch: E.BRANCHES[s.pillars[r.a].branch],
        bBranch: E.BRANCHES[s.pillars[r.b].branch], ...REL8[r.rel] });
    }
    seun.slice(0, 3).forEach(yy => {
      if (yy.rel) rels.push({ a: 'seun', b: 'day', rel: yy.rel, aBranch: yy.han[1], bBranch: E.BRANCHES[s.pillars.day.branch], seun: yy.year, ...REL8[yy.rel] });
    });
    return { s, input, es, ts, y, dw, gk, season, cur, list, seun, rels, age, nowYear,
      stem: STEM[E.STEMS[s.pillars.day.stem]], branch: BRANCH[E.BRANCHES[s.pillars.day.branch]],
      stemHan: E.STEMS[s.pillars.day.stem], branchHan: E.BRANCHES[s.pillars.day.branch],
      dayEl: E.STEM_EL[s.dayStem], monthBranch: E.BRANCHES[s.pillars.month.branch],
      sex: (input.gender || '남') };
  }

  /* 월별 표 — 2026년 12개월 */
  function monthRows(s, year) {
    const ys = ((year - 4) % 10 + 10) % 10;
    const out = [];
    for (let mi = 0; mi < 12; mi++) {
      const stem = ((ys % 5) * 2 + 2 + mi) % 10;
      const branch = (2 + mi) % 12;
      out.push({ mi, stem, branch, han: E.STEMS[stem] + E.BRANCHES[branch],
        labelText: mi === 11 ? `${year + 1}년 1월` : `${((mi + 2 - 1) % 12) + 1}월`,
        rel: E.relationName(branch, s.pillars.day.branch),
        god: E.tenGod(s.dayStem, E.BRANCH_MAIN[branch]),
        group: groupOf(s.dayStem, E.BRANCH_MAIN[branch]),
        stemGroup: groupOf(s.dayStem, stem),
        godStem: E.tenGod(s.dayStem, stem) });
    }
    return out;
  }

  return { jdFromYMD, jeolList, idx60, stemKo, branchKo, pillarHan, pillarKo, groupOf, groupEl,
    STEM, BRANCH, SEASON, GYEOK, SIP8, EL8, REL8, LENS, analyze, daewoon, yongsin, seunList,
    monthRows, pillarScore, badgeOf, rankBands, BADGE_KO };
})();




/* ══════════════════════════════════════════════════════════════
   천명록 v8.1 — 쉬운 말로 다시 쓴 풀이
   · 모든 문장은 계산된 값(나무·불·흙·쇠·물, 열 살의 기운, 10년 흐름)에서 만든다
   · 어려운 한자어는 걷어내고, 꼭 필요한 말만 괄호로 살짝 붙인다
   ══════════════════════════════════════════════════════════════ */
const C8 = (() => {
  const E = window.SAJU_ENGINE;
  const K = window.CONTENT;
  const D = C8DATA;
  const EL = E.ELEM_KO;
  const G = g => K.GROUP_MEANING[g] || g;
  const BAND = v => v >= 90 ? '아주 좋아요' : v >= 80 ? '좋아요' : v >= 70 ? '무난해요' : v >= 60 ? '채워 가면 좋아요' : '지키는 게 좋아요';

  /* 붙는 자리·부딪히는 자리 — 어려운 이름 대신 쉬운 말 */
  const REL_EASY = { 합: '붙는 자리', 충: '부딪히는 자리', 형: '긁히는 자리', 파: '갈라서는 자리', 해: '서운한 자리' };
  const relEasy = r => REL_EASY[r] || '얽힌 자리';

  const numKo = n => ['0', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'][n] || n;
  const hash = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h; };
  const elWord = i => EL[i];
  const hasJong = w => { const c = String(w).trim().slice(-1); const code = c.charCodeAt(0); return code >= 0xAC00 && code <= 0xD7A3 ? (code - 0xAC00) % 28 !== 0 : true; };
  const J = (w, a, b) => hasJong(w) ? a : b;
  const EW = { '목': '나무', '화': '불', '토': '흙', '금': '쇠', '수': '물' };
  const SHORT = { 비겁: '나·동료', 식상: '재주·표현', 재성: '돈·성과', 관성: '책임·이름', 인성: '배움·도움' };

  /* ── v12 · 쉬운 말 개편 보조 데이터 ───────────────────────
     어려운 한자 용어 대신 일상어로: 용신→나를 살리는 기운, 희신→힘을 보태는 기운,
     기신→힘을 빼는 기운, 구신→그 힘을 거드는 기운. 원전 이름은 작은 배지로만 남긴다. */
  const GOD_SHORT = { 비견: '같은 힘', 겁재: '겨루는 힘', 식신: '만드는 재주', 상관: '표현 재주',
    편재: '움직이는 돈', 정재: '모은 돈', 편관: '책임', 정관: '명예', 편인: '새 배움', 정인: '배움' };
  const godShort = g => GOD_SHORT[g] || g;
  const EL_PEOPLE = {
    목: { yes: '새 판을 같이 기획하고 키워 주는 사람 — “해보자”가 입에 붙은 사람',
      no: '성장 이야기로 나를 조급하게 만드는 사람' },
    화: { yes: '표현이 밝고 열정이 넘쳐 내 마음까지 데워 주는 사람',
      no: '화가 많고 말이 앞서는 사람 — 곁에 있으면 지쳐요' },
    토: { yes: '묵묵히 자리를 지키고 챙겨 주는 사람 — 곁에 있으면 마음이 놓여요',
      no: '답답할 만큼 느리고 고집만 센 사람' },
    금: { yes: '결단이 빠르고 규칙을 지키는 사람 — 내 미루는 습관을 잘라 줘요',
      no: '칼 같은 말로 긁고 훈수부터 두는 사람' },
    수: { yes: '생각이 깊고 유연하게 흐르는 사람 — 내 쏠린 마음을 식혀 줘요',
      no: '속을 알 수 없고 결정을 자꾸 미루게 하는 사람' }
  };
  const THEME_TAGS = {
    wealth: ['새는 곳 막기', '자동이체 먼저', '큰 지출 이틀 묵기', '비상금 3개월'],
    love: ['한 사람 오래 보기', '그날 말은 하루 묵히기', '먼저 표현하기', '서두르지 않기'],
    health: ['잠이 제일 큰 보약', '체온 챙기기', '검진보다 습관', '계절 바뀔 때 쉬기'],
    child: ['낳고 기르는 힘', '먼저 손 내밀기', '표현으로 남기기', '작품·콘텐츠'],
    biz: ['혼자보다 구조', '동업은 문서로', '현금 흐름', '사람 키우기'],
    gunghap: ['빈 곳 채워 주기', '같은 날 화 금지', '한 사람 오래', '서로의 온도'],
    career: ['내 그릇에 맞는 자리', '결과물로 증명', '자격·신용', '평가를 서두르지 않기'],
    yearflow: ['밀 해와 쉴 해', '한 번에 하나', '정리하는 해', '다음 해 준비'],
    people: ['먼저 고마움 말하기', '한 사람을 오래', '배움·도움 자리', '귀인은 부르는 것'],
    estate: ['서류 두 번 보기', '계약은 하루 묵히기', '등기 한 장', '문서 쥐는 힘']
  };
  const TRAP_CAT = { wealth: '돈', biz: '돈', estate: '돈', career: '일', love: '관계', gunghap: '관계', child: '관계', people: '관계', health: '몸', yearflow: '한 해' };
  const TRAP_HOW = {
    wealth: '큰 지출은 카드 대신 이틀 뒤에 결정하세요. 이틀 묵으면 절반은 사라져요.',
    biz: '동업·투자·보증은 문서 없이 시작하지 마세요. 말로 한 약속은 남지 않아요.',
    career: '평가가 급할수록 말로 먼저 묻지 말고, 결과물로 보여 주세요.',
    love: '서운한 말은 그날 밤에 쏟지 말고 하루 묵혀서 한 가지만 꺼내세요.',
    gunghap: '두 사람이 같은 날 화가 났다면 그날은 결론을 내리지 마세요.',
    child: '내 방식만 옳다고 밀지 말고, 아이·작품이 고르게 해 보게 하세요.',
    health: '잠을 줄여 일을 늘리지 마세요. 이 사주에 잠이 제일 큰 보약이에요.',
    yearflow: '쉴 해에는 크게 새로 벌이지 마세요. 그 한 줄이 열 해를 지켜요.',
    people: '고맙다는 말을 미루지 마세요. 미룬 고마움은 관계를 식혀요.',
    estate: '서류를 대충 보고 도장 찍지 마세요. 계약서는 하루 두고 다시 읽으세요.'
  };
  const ROUTINE_BY_THEME = {
    wealth: ['월급 들어온 날 자동이체부터 — 고정 지출 먼저 빼기', '현금·카드값 종이 한 장에 적어 눈에 붙이기'],
    love: ['오늘 한 번 “고마워”를 말로 꺼내기', '서운한 일은 그날 밤 대신 다음 날 한 가지만 말하기'],
    health: ['이번 주는 11시 전에 눕기 3일', '아침 햇빛 10분, 물 한 잔부터'],
    child: ['아이·작품에게 “해봐” 한 번 더 말해 주기', '이번 주에 내 이름으로 작은 결과물 하나 남기기'],
    biz: ['동업·정산 약속은 이번 주에 문서로 남기기', '거래처·동료에게 먼저 연락 한 번'],
    gunghap: ['상대의 자랑 하나를 구체적으로 말해 주기', '화가 난 날에는 결론을 내리지 않기'],
    career: ['이번 주 결과물 하나를 문서·숫자로 남기기', '상사에게 30초 보고 한 번'],
    yearflow: ['올해 할 일 하나만 골라 적어 두기', '수익 없는 일 하나 정리해 두기'],
    people: ['고마웠던 사람 한 명에게 오늘 연락하기', '도움을 청할 한 명을 정해 두기'],
    estate: ['서류·계약서 읽는 습관 — 하루 두고 다시 보기', '등기·계약 일정 달력에 표시하기']
  };
  const GOOD_LINE = {
    wealth: '들어온 돈을 먼저 떼어 두는 습관', love: '서두르지 않고 한 사람을 오래 보는 것',
    health: '잠과 체온을 검진보다 먼저 챙기기', child: '먼저 낳고 먼저 표현하기',
    biz: '나를 받쳐 줄 사람을 곁에 두기', gunghap: '서로의 빈 곳을 채워 주기',
    career: '내 그릇에 맞는 자리에서 결과물로 증명하기', yearflow: '밀 해엔 밀고 쉴 해엔 쉬기',
    people: '내가 먼저 고마움을 말하기', estate: '서류를 두 번, 계약은 하루 묵히기'
  };

  /* 유년(세운) 읽기 — '그룹'이 아니라 정확한 십성으로
     2026 병오(丙午)와 2027 정미(丁未)는 천간이 둘 다 불(丙·丁)이라 그룹으로만 보면
     누구에게나 같은 글자가 된다. 그래서 천간·지지의 십성과 짜임을 함께 남긴다. */
  const yearGod = yy => `${godShort(yy.stemGod)}·${godShort(yy.branchGod)}`;
  const yearTitle = yy => `${yy.year}년(${yy.ko}년)`;

  /* 열 가지 운세 — 무엇을 보는지, 옛 책은 뭐라고 했는지 */
  const TM = {
    wealth: { fav: '재성', lens: 'japyeong', q: '돈은 언제쯤 풀릴까?' ,
      classic: '옛 책은 돈을 “벌 줄 아는 힘보다 감당할 줄 아는 힘”이라고 봤어요.',
      now: '요즘은 월급·부수입·카드값이 한 통장에서 오가요. 그래서 버는 힘보다 새는 곳을 막는 힘이 돈을 남깁니다.',
      keep: '남을 따라 큰돈을 움직이는 것' },
    love: { fav: '관성', lens: 'sammyeong', q: '내 사람은 언제 올까?',
      classic: '옛 책은 배우자 자리(태어난 날 아래 글자)를 보고, 그 자리에 앉은 기운이 사람을 대하는 결을 드러낸다고 봤어요.',
      now: '요즘 연애는 만남의 횟수보다 한 사람과 오래 버티는 힘으로 갈립니다.',
      keep: '서운한 말을 그날 밤에 쏟아내는 것' },
    health: { fav: '인성', lens: 'gungtong', q: '어디가 먼저 지칠까?',
      classic: '옛 책은 태어난 계절의 온도가 맞지 않으면 몸이 먼저 상한다고 봤어요.',
      now: '요즘은 검진보다 잠·혈당·자세가 먼저 무너집니다. 어느 곳이 먼저 지치는지가 계절과 다섯 기운에 그대로 나와요.',
      keep: '잠을 줄여 일을 늘리는 것' },
    child: { fav: '식상', lens: 'sammyeong', q: '자식·작품 인연은 있을까?',
      classic: '옛 책은 자식과 내가 만든 것을 같은 자리에서 본다고 했어요. 낳고 기르는 힘이 거기 있답니다.',
      now: '요즘은 자식만이 아니라 내가 만든 콘텐츠·사업도 자식이에요. 무엇을 낳아 기르는지가 이 자리의 숙제입니다.',
      keep: '내 방식만 옳다고 밀어붙이는 것' },
    biz: { fav: '관성', lens: 'jeokcheon', q: '사업은 언제 커질까?',
      classic: '옛 책은 한쪽으로 쏠린 사주가 균형을 만나면 크게 이룬다고 봤어요.',
      now: '지금 사업은 혼자 잘해서 되는 판이 아닙니다. 사람·자본·시스템이 함께 받쳐 줘야 오래 갑니다.',
      keep: '혼자 다 벌이고 혼자 다 쓰려는 마음' },
    gunghap: { fav: '관성', lens: 'sammyeong', q: '우리는 잘 맞을까?',
      classic: '옛 책은 두 사람의 태어난 날과 그 아래 글자를 겹쳐 봤어요. 궁합은 점수가 아니라 서로의 빈 곳을 채워 주는 자리라고 했지요.',
      now: '지금의 관계는 성격 차이를 견디느냐보다 서로의 빈 기운을 채워 주느냐에서 오래 갑니다.',
      keep: '서운한 것을 그날 밤에 다 쏟는 것' },
    career: { fav: '관성', lens: 'japyeong', q: '직장에서 언제 인정받을까?',
      classic: '옛 책은 태어난 달에서 “사회적 그릇”을 세우고, 그 그릇에 맞는 자리를 찾으라고 했어요.',
      now: '지금은 한 회사에 오래 있는 것보다 내 그릇에 맞는 자리를 찾는 것이 승진보다 중요해졌습니다.',
      keep: '평가를 서두르다 관계를 잃는 것' },
    yearflow: { fav: '재성', lens: 'gungtong', q: '올해는 어떤 한 해일까?',
      classic: '옛 책은 해마다 들어오는 기운을 그해의 계절이라고 봤어요. 같은 사람도 해에 따라 삶의 온도가 바뀝니다.',
      now: '한 해의 운은 큰 사건보다 “언제 밀고 언제 쉬는가”에서 갈립니다.',
      keep: '쉴 해에 무리하게 새로 벌이는 것' },
    people: { fav: '인성', lens: 'sammyeong', q: '내 귀인은 누구일까?',
      classic: '옛 책은 귀인을 “내 기운이 부르는 사람”이라고 봤어요. 도움을 받는 자리가 살아 있으면 돕는 사람이 자연히 옵니다.',
      now: '요즘은 인맥의 수보다 한 사람을 오래 두는 힘이 귀합니다. 그 힘은 내가 먼저 고마움을 말하는 데서 나옵니다.',
      keep: '고맙다는 말을 미루는 것' },
    estate: { fav: '인성', lens: 'yeonhae', q: '집과 서류, 언제 잡힐까?',
      classic: '옛 책은 문서와 땅을 따로 봤어요. 문서를 쥐는 힘이 있어야 땅도 내 것이 된다고 했지요.',
      now: '요즘 부동산은 계약서 한 줄과 등기 한 장이 집 한 채를 지킵니다.',
      keep: '서류를 대충 보고 도장 찍는 것' }
  };

  /* ── 열 가지 운세 점수 ─────────────────────────────────── */
  function scoreOf(a, key, partner) {
    const s = a.s, meta = TM[key];
    const favEl = D.groupEl(a.dayEl, meta.fav);
    const cnt = s.elements[favEl] || 0;
    const grpCnt = a.ts.groups[meta.fav] || 0;
    let v = 63;
    v += Math.min(8, grpCnt * 2);
    if (K.favorGroups(s).includes(meta.fav)) v += 6;
    v += Math.min(8, cnt * 1.6);
    if (cnt === 0) v -= 6;
    if (meta.fav === '재성' || meta.fav === '관성') v += s.strength === '신강' ? 4 : s.strength === '신약' ? -3 : 1;
    else v += s.strength === '신약' ? 4 : s.strength === '신강' ? -2 : 1;
    const y26 = a.seun[0];
    if (y26 && y26.group === meta.fav) v += 5;
    if (y26 && (y26.rel === '충' || y26.rel === '형')) v -= 3;
    v += (hash((a.input.name || '') + a.input.y + a.input.m + a.input.d + key) % 7) - 3;
    v = Math.max(45, Math.min(97, Math.round(v)));
    return { score: v, band: BAND(v), favEl, cnt, grpCnt };
  }

  /* ── 카드 한 줄 (15자 안팎) ─────────────────────────────── */
  function keyword(a, key, sc, partner) {
    const y26 = a.seun[0], y27 = a.seun[1];
    if (key === 'wealth') return sc.cnt === 0 ? '버는 문이 좁아요' : y26.group === '재성' ? '2026년 돈 도는 해' : '2026년은 모으는 해';
    if (key === 'love') return y26.group === '관성' ? '올해 마음의 문이 열려요' : '사람을 고르는 한 해';
    if (key === 'health') return `${a.stem.body.split('·')[0]}가 먼저 지쳐요`;
    if (key === 'child') return sc.grpCnt >= 2 ? '기르는 힘이 넉넉해요' : '기르는 힘이 비었어요';
    if (key === 'biz') return y26.badge === 'g' ? '2026년 판이 커져요' : '2026년은 지키는 해';
    if (key === 'gunghap') return partner ? '겹쳐야 보이는 자리' : '배우자 자리에 찍혀요';
    if (key === 'career') return y26.badge === 'g' ? '2026년 인정받는 해' : '실력을 쌓는 해';
    if (key === 'yearflow') return y27 && y27.badge !== y26.badge ? '밀 해와 쉴 해가 갈려요' : '한 해씩 천천히 가요';
    if (key === 'people') return a.ts.groups['인성'] >= 2 ? '도와주는 사람이 있어요' : '먼저 말할 때 와요';
    if (key === 'estate') return a.ts.groups['인성'] >= 2 ? '서류 쥔 손이 든든해요' : '서류 한 장 더 보세요';
    return '';
  }

  /* ── 무료 맛보기: 가장 조심할 때 한 줄 ─────────────────── */
  function cliffhanger(a) {
    const five = a.seun.slice(0, 5);
    const worst = five.slice().sort((x, y) => x.score - y.score)[0];
    const best = five.slice().sort((x, y) => y.score - x.score)[0];
    const y26 = a.seun[0], y27 = a.seun[1];
    const why = worst.rel ? `생활의 자리와 ${relEasy(worst.rel)}가 겹쳐요` : `${G(worst.group)}이 크게 들어와요`;
    const twoYears = `${yearTitle(y26)}엔 <b>${yearGod(y26)}</b> 기운이, ${yearTitle(y27)}엔 <b>${yearGod(y27)}</b> 기운이 들어와요.`;
    return {
      head: worst.year <= y26.year ? `올해(${worst.year})가 가장 조심할 때예요` : `${worst.year}년이 가장 조심할 때예요`,
      text: `${twoYears} 그중 <b>${best.year}년</b>에 문이 크게 열리고, <b>${worst.year}년</b>엔 ${why}. 그 사이에 꼭 지켜야 할 한 가지가 있어요.`,
      line: `${worst.year}년에는 새로 크게 벌이지 마세요. 그 한 줄이 열 해를 지켜요.`
    };
  }

  /* ══════════════════════════════════════════════════════════
     다섯 가지 눈 — 내 중심 / 성향 / 기운 흐름 / 일 그릇 / 계절
     ══════════════════════════════════════════════════════════ */
  function classicLenses(a) {
    const s = a.s, es = a.es, t = a.ts, gk = a.gk, yong = a.y, sea = a.season, stem = a.stem;
    const rootCnt = (() => {
      let n = 0;
      ['year', 'month', 'hour'].forEach(k => {
        const p = s.pillars[k]; if (!p) return;
        if (E.STEM_EL[p.stem] === a.dayEl) n++;
        if (E.BRANCH_EL[p.branch] === a.dayEl) n += 2;
      });
      if (E.BRANCH_EL[s.pillars.day.branch] === a.dayEl) n += 2;
      return n;
    })();
    const rootKo = rootCnt >= 4 ? '중심이 아주 단단해요' : rootCnt >= 2 ? '중심이 제법 서 있어요' : '중심이 조금 여린 편이에요';
    const rootLine = rootCnt >= 2 ? '남의 말에 쉽게 휘지 않는 사람' : '재주는 좋은데 결정을 남에게 맡기기 쉬운 사람';
    const strongEl = es.strongest, lackEl = es.missing[0];
    const sip = D.SIP8[t.top];
    const db = D.BRANCH[a.branchHan];

    const out = [];

    /* 1. 내 중심 · 뼈대 */
    out.push({
      key: 'yeonhae', book: '연해자평', han: '淵海子平', easy: '내 중심 · 뼈대',
      keyword: '내 중심이 서 있는지 봅니다', q: '내 중심은 얼마나 단단할까?', color: '#D4AF6A',
      lead: `${stem.ko}(${a.stemHan})로 태어나 ${rootKo}. 그래서 ${rootLine}${J(rootLine, '이에요', '예요')}.`,
      body: [
        '옛 책은 사람을 볼 때 “중심이 서 있는가”를 가장 먼저 봤어요. 나무로 치면 뿌리가 있느냐를 보는 거예요.',
        '중심이 선 사람은 유행이 바뀌어도 자기 할 일을 계속합니다. 지금 시대에 가장 비싼 능력이 그거예요.'
      ],
      tip: '오늘 결정할 작은 일 하나를 남에게 묻지 말고 스스로 정해 보세요.',
      deep: {
        story: [
          `뿌리가 있으면 밖에서 바람이 불어도 몸이 흔들리지 않습니다. 이 사주는 ${a.monthBranch}월 ${sea.label}에 태어나 ${rootKo}.`,
          `기운은 ${s.strength === '신강' ? '넉넉한 편이라 밀고 나가는 힘이 세요. 대신 주변 말이 잘 안 들어옵니다.' : s.strength === '신약' ? '조금 빠듯한 편이라 혼자 짊어지면 먼저 지쳐요. 사람을 쓰면 두 배가 됩니다.' : '잘 균형 잡혀 있어 어느 자리에 놓아도 무리 없이 적응해요.'}`
        ],
        personal: [
          `이 사주의 가장 큰 재산은 <b>${stem.gift}</b>이고, 가장 큰 숙제는 <b>${stem.shadow}</b>입니다. 둘은 같은 뿌리에서 나와요 — 세게 뻗는 힘과 꺾이는 힘은 한 몸이니까요.`,
          `${stem.image}처럼 사는 사람이에요. ${stem.modern}`
        ],
        practice: [
          '아침에 오늘 내릴 결정 하나를 정하고, 저녁에 그 결정을 지켰는지 한 줄 적어 보세요.',
          `큰 결정은 ${yong.yong.elKo} 기운을 만난 뒤에 하세요 — ${yong.yong.dir}${J(yong.yong.dir, '으로', '로')} 가까운 사람과 이야기하거나 ${yong.yong.color} 소품을 곁에 두면 판단이 맑아집니다.`,
          '한 달에 한 번 “내가 바꾸지 않을 것” 세 가지를 종이에 적어 두세요.'
        ]
      }
    });

    /* 2. 성향 · 재능 */
    out.push({
      key: 'sammyeong', book: '삼명통회', han: '三命通會', easy: '성향 · 재능',
      keyword: '나는 어떤 사람인지 봅니다', q: '나는 어떤 사람일까?', color: '#C9A86A',
      lead: `사주에서 가장 많은 기운은 <b>${G(t.top)}</b> ${t.topCount}개. 그래서 ${sip.gift}이 이 사람의 캐릭터예요.`,
      body: [
        '옛 책은 같은 나무라도 큰 나무와 덩굴이 다르고, 같은 불이라도 해와 등잔불이 다르다고 봤어요. 사람도 그렇게 봤지요.',
        '지금은 캐릭터가 곧 브랜드입니다. 내가 어떤 사람인지 알면 어떤 일에서 값이 오르는지 보여요.'
      ],
      tip: `“나는 ${sip.gift}이 강한 사람입니다” 한 문장으로 나를 소개해 보세요.`,
      deep: {
        story: [
          `이 사주의 중심에는 ${sip.role}이 있습니다. 강점은 ${sip.gift}, 숙제는 ${sip.shadow}이에요.`,
          `태어난 날 아래 글자는 ${db.img}(${a.branchHan})입니다. ${db.line}`
        ],
        personal: [
          `${sip.modern}`,
          `사람들이 이 사주를 한마디로 그리면 “${stem.first}”입니다. 이 문장이 마음에 걸린다면, 그게 평생 다듬을 자리예요.`
        ],
        practice: [
          `내 캐릭터를 한 문장으로 소개해 보세요 — “나는 ${t.top}의 사람이고, ${sip.gift}이 강점입니다.” 면접·소개팅·사업 제안에서 이 한 문장이 값을 만듭니다.`,
          `${sip.practice}`,
          `한 달에 한 번 ${yong.yong.elKo} 기운을 채우는 날을 정하세요 — ${yong.yong.habit}`
        ]
      }
    });

    /* 3. 전체 기운 흐름 */
    out.push({
      key: 'jeokcheon', book: '적천수', han: '滴天髓', easy: '전체 기운 흐름',
      keyword: '어디로 쏠려 있는지 봅니다', q: '내 기운은 어디로 쏠렸을까?', color: '#C79A5B',
      lead: `<b>${strongEl.key}</b> 기운이 ${strongEl.n}개로 가장 많고, ${lackEl ? `<b>${lackEl.key}</b> 기운이 비어 있어요` : '다섯 기운이 골고루 있어요'}. 이 쏠림을 다스리는 약은 <b>${yong.yong.elKo}</b>${J(yong.yong.elKo, '이에요', '예요')}.`,
      body: [
        '옛 책은 사주를 병과 약으로 읽었어요. 기운이 한쪽으로 넘치면 그게 병이고, 그 병을 다스리는 기운이 약이지요.',
        '일에 쏠린 사람에게는 사람이 약이 되고, 생각에 쏠린 사람에게는 몸을 움직이는 것이 약이 됩니다.'
      ],
      tip: `하루 10분 ${yong.yong.elKo} 기운을 몸으로 느껴 보세요 — ${yong.yong.dir} 산책, ${yong.yong.color} 소품.`,
      deep: {
        story: [
          `이 사주의 병은 <b>${strongEl.key}</b> 기운 ${strongEl.n}개입니다. 약은 <b>${yong.yong.elKo}</b> 기운이고요. ${K.ELEM[yong.yong.elKo].habit}`,
          `병이 없는 사주는 평탄하지만 크게 이름을 남기기 어렵고, 병이 있어도 약이 있으면 오히려 큰 그릇이 됩니다.`
        ],
        personal: [
          `그래서 이 사람은 “고르게 잘난 사람”이 아니라 “한쪽으로 쏠린 대신 그 쏠림을 다스릴 줄 아는 사람”이에요. ${strongEl.n >= 3 ? `특히 ${strongEl.key} 기운이 ${strongEl.n}개로 넘쳐서, 좋은 쪽으로 쓰이면 큰 힘이 되고 나쁜 쪽으로 쓰이면 사람을 잃습니다.` : '쏠림이 크지 않아 어디에나 무리 없이 적응해요. 대신 스스로 판을 키우는 힘은 약할 수 있어요.'}`,
          `${lackEl ? `${lackEl.key} 기운이 없다고 불행은 아닙니다. 비어 있는 자리는 평생 채워 가는 자리이고, 그 자리를 채우는 사람에게 큰 선물이 옵니다.` : '다섯 기운이 다 있어 크게 비는 자리가 없습니다. 대신 넘치는 쪽을 덜어내는 일이 평생의 숙제예요.'}`
        ],
        practice: [
          `하루 한 번 ${yong.yong.elKo} 기운을 몸으로 느끼는 10분을 두세요 — ${yong.yong.taste} 음식, ${yong.yong.dir} 산책, ${yong.yong.color} 소품.`,
          '에너지가 넘치는 날일수록 결정을 미루세요. 넘칠 때 내린 결정이 가장 비쌉니다.',
          '한 달에 한 번 “내가 지금 무엇에 쏠려 있는가”를 한 줄로 적어 보세요.'
        ]
      }
    });

    /* 4. 일 · 사회적 그릇 */
    out.push({
      key: 'japyeong', book: '자평진전', han: '子平眞詮', easy: '일 · 사회적 그릇',
      keyword: '어떤 자리에서 커지는지 봅니다', q: '나는 어떤 자리에서 클까?', color: '#D8B45A',
      lead: `이 사주는 <b>${gk.line}</b>이에요. ${gk.jobs.split(' · ').slice(0, 3).join('·')} 쪽이 잘 맞아요.`,
      body: [
        '옛 책은 태어난 달에서 그 사람의 “사회적 그릇”을 세웠어요. 그릇이 서면 이름이 남고, 무너지면 재주가 있어도 오래 못 갑니다.',
        '지금은 직함보다 결과물이 그릇을 증명합니다. 맞는 자리에 서면 일이 편해지고, 안 맞는 자리에서는 명이 닳아요.'
      ],
      tip: `올해 안에 “${gk.line}”을 증명할 결과물 하나를 정해 보세요.`,
      deep: {
        story: [
          `${gk.vessel}`,
          `이 그릇이 이루어지는 조건은 <b>${gk.success}</b>이고, 무너지는 조건은 <b>${gk.fail}</b>이에요. 같은 사주도 이 두 줄 사이에서 인생이 갈립니다.`
        ],
        personal: [
          `그릇에 맞는 자리는 ${gk.jobs}입니다. 지금 하시는 일이 여기서 한참 벗어나 있다면, 그게 이 사주가 가장 답답해하는 지점이에요.`,
          `${gk.success}에 해당하는 결과물을 한 해에 하나씩 남기세요. 10년 뒤 이 사주는 대체 불가가 됩니다.`
        ],
        practice: [
          `올해 안에 “${gk.line}”을 증명할 결과물 하나를 정하세요 — 문서, 작품, 자격, 실적 중 하나.`,
          `${gk.fail}에 해당하는 자리는 일부러 피하세요. 피하는 것이 곧 실력입니다.`,
          '내 그릇을 모르는 사람에게 30초 안에 설명하는 연습을 하세요. 그릇은 말로 설명될 때 사람을 부릅니다.'
        ]
      }
    });

    /* 5. 계절과 온도 */
    out.push({
      key: 'gungtong', book: '궁통보감', han: '窮通寶鑑', easy: '계절과 온도',
      keyword: '지금 필요한 온도를 봅니다', q: '내게 필요한 온도는 무엇일까?', color: '#C9A227',
      lead: `${sea.label} 태생 — ${sea.temp}. 이 사주에 가장 급한 약은 <b>${sea.needKo}</b>${J(sea.needKo, '이에요', '예요')}.`,
      body: [
        '옛 책은 태어난 달의 계절을 가장 중요하게 봤어요. 한겨울 물에는 불이, 한여름 불에는 물이 급하다고 했지요.',
        '겨울 사주에는 사람과 햇빛이, 여름 사주에는 쉼과 물이 약이 됩니다.'
      ],
      tip: `${sea.need === 1 ? '아침 햇빛 10분과 따뜻한 물 한 잔' : sea.need === 4 ? '하루 물 1.5L와 밤 11시 전 잠' : '규칙적인 식사와 20분 걷기'} — 오늘부터.`,
      deep: {
        story: [
          `${sea.why}`,
          `이 사주는 불이 ${s.elements[1]}개, 물이 ${s.elements[4]}개입니다. ${sea.need === 1 ? (s.elements[1] <= 1 ? '찬 달에 태어났는데 불이 적어 몸도 마음도 잘 얼어붙어요.' : '찬 달에 태어났지만 불이 있어 제법 살아나는 사주예요.') : sea.need === 4 ? (s.elements[4] <= 1 ? '더운 달에 태어났는데 물이 적어 열이 올라 판단이 급해져요.' : '더운 달에 태어났지만 물이 있어 열을 식힐 줄 알아요.') : '계절의 습도를 맞춰 주는 것이 이 사주의 숙제예요.'}`
        ],
        personal: [
          `온도가 맞으면 이 사람은 “옆에 있으면 편한 사람”이 됩니다. 그게 인연운과 돈그릇의 바탕이에요.`,
          `${sea.modern}`
        ],
        practice: [
          `${sea.need === 1 ? '아침 햇빛 10분, 따뜻한 물, 반신욕' : sea.need === 4 ? '하루 물 1.5L, 밤 11시 전 취침, 저녁 산책' : '규칙적인 식사와 20분 걷기'} — 이 세 가지가 이 사주의 약이에요.`,
          `집 안에 ${sea.need === 1 ? '따뜻한 색(주황·붉은색)' : '차분한 색(남색·검정)'} 소품을 하나 두세요. 눈에 보이는 온도가 마음의 온도를 바꿉니다.`,
          '계절이 바뀌는 때(입춘·입하·입추·입동 무렵)에는 큰 결정을 피하고 몸을 먼저 돌보세요.'
        ]
      }
    });
    return out;
  }

  /* ══════════════════════════════════════════════════════════
     열 가지 운세 — 자세히 (유료)
     ══════════════════════════════════════════════════════════ */
  const CAREER_BY_GROUP = {
    비겁: '내 이름을 걸고 끝까지 책임지는 일', 식상: '만들고 가르치고 말로 승부하는 일',
    재성: '숫자와 사람을 움직여 성과를 남기는 일', 관성: '책임과 규칙이 있는 일', 인성: '배우고 가르치고 살피는 일'
  };
  const MONTH_WORD = {
    재성: '돈과 성과가 걸리는 달', 관성: '평가·계약·책임이 걸리는 달', 인성: '배움·문서·도움을 받는 달',
    식상: '내가 만들고 말하는 일이 늘어나는 달', 비겁: '동료·경쟁·내 몫이 걸리는 달'
  };

  function lensPersonal(a, key) {
    const s = a.s;
    if (key === 'wealth') return `이 사주는 ${s.strength === '신강' ? '내 힘이 재물보다 세서 돈이 사람을 망치지는 않아요. 다만 크게 쓰는 습관이 새는 곳입니다.' : s.strength === '신약' ? '내 힘이 조금 빠듯해서 돈이 들어와도 감당이 벅찰 때가 있어요. 작게 여러 번이 맞습니다.' : '잘 균형 잡혀 있어 번 만큼 지킬 수 있는 사주예요.'}`;
    if (key === 'health') return `이 사주에서 먼저 지치는 곳은 <b>${a.stem.body}</b>예요. ${a.es.strongest.n >= 3 ? `${a.es.strongest.key} 기운이 넘쳐 그쪽이 먼저 신호를 보냅니다.` : '한 곳에 몰리기보다 계절이 바뀔 때 컨디션이 흔들려요.'}`;
    if (key === 'career') return `${a.gk.line}${J(a.gk.line, '은', '는')} ${CAREER_BY_GROUP[a.ts.top]} 쪽에서 커집니다.`;
    if (key === 'biz') {
      const over = a.es.strongest, lack = a.y.yong.elKo;
      return `이 사주는 <b>${over.key} 기운이 ${over.n}개</b>로 가장 많고, <b>${lack} 기운</b>은 적은 편이에요. 많은 쪽은 사업의 무기가 되고, 적은 쪽은 사람과 구조로 채우면 좋아요.`;
    }
    if (key === 'love' || key === 'gunghap') return `배우자 자리(${a.branchHan} · ${a.branch.img})가 이 사주의 관계 방식을 정해요. ${a.branch.spouse}.`;
    if (key === 'child') return `낳고 기르는 자리에 기운이 ${a.ts.groups['식상']}개 — ${a.ts.groups['식상'] >= 2 ? '자식·작품 인연이 두터워요.' : '조금 비어 있어, 먼저 낳고 먼저 표현할 때 인연이 옵니다.'}`;
    if (key === 'people') return `도움을 받는 자리에 기운이 ${a.ts.groups['인성']}개, 내 힘의 자리가 ${a.ts.groups['비겁']}개 — ${a.ts.groups['인성'] >= 2 ? '귀인이 붙는 사주예요.' : '먼저 다가가야 귀인이 옵니다.'}`;
    if (key === 'estate') return `문서를 쥐는 자리에 기운이 ${a.ts.groups['인성']}개 — ${a.ts.groups['인성'] >= 2 ? '계약서를 꼼꼼히 보는 습관이 재산을 지켜요.' : '서류를 한 번 더 확인하는 습관이 곧 재산입니다.'}`;
    if (key === 'yearflow') return `${a.season.label} 태생이라 ${a.season.needKo}${J(a.season.needKo, '이', '가')} 급한 사주 — 한 해도 그 온도에 맞춰 움직이면 편해요.`;
    return '';
  }

  function fortuneVerdict(a, key, sc, partner) {
    const base = {
      wealth: `돈그릇은 <b>${sc.score}점</b>. ${sc.cnt === 0 ? '창고는 있는데 들어오는 문이 좁아요 — 문을 넓히는 것이 2026년의 숙제입니다.' : `타고난 바탕에 ${sc.cnt}개의 ${EL[sc.favEl]} 기운이 있어요. 지키는 습관만 붙이면 남는 돈이 확실히 달라집니다.`}`,
      love: `인연의 결은 <b>${sc.score}점</b>. ${a.branch.spouse.split(' — ')[0]} — 서두르기보다 한 사람을 오래 보는 쪽이 이 사주에 맞아요.`,
      health: `몸의 신호는 <b>${sc.score}점</b>. ${a.stem.body.split('·')[0]}가 먼저 지치는 사주라, 검진보다 잠과 체온이 먼저예요.`,
      child: `자식·작품 인연은 <b>${sc.score}점</b>. ${sc.grpCnt >= 2 ? '낳고 기르는 힘이 넉넉해요.' : '기르는 힘이 비어 있어, 먼저 손을 내밀 때 인연이 옵니다.'}`,
      biz: `판의 그릇은 <b>${sc.score}점</b>. ${a.gk.line} — 혼자 벌이기보다 나를 받쳐 줄 사람을 곁에 두세요.`,
      gunghap: partner ? `두 사람의 온도는 <b>${E.gunghap(a.s, partner).score}점</b>. ${E.gunghap(a.s, partner).band} — 점수보다 서로의 빈 곳을 채우는 법이 오래 갑니다.` : '궁합은 상대의 사주를 겹쳐야 나옵니다.',
      career: `직장의 그릇은 <b>${sc.score}점</b>. ${a.gk.line} — ${CAREER_BY_GROUP[a.ts.top]} 쪽에서 이름이 남아요.`,
      yearflow: `2026년(${a.seun[0].ko}년)의 문은 <b>${sc.score}점</b> · ${a.seun[0].stemGod}·${a.seun[0].branchGod}. 2027년(${a.seun[1].ko}년)은 ${a.seun[1].stemGod}·${a.seun[1].branchGod} — ${a.seun[0].badge === 'g' ? '2026년에 밀고 2027년에 거두는 흐름이에요.' : '2026년은 지키고 2027년에 다시 보는 흐름이에요.'}`,
      people: `귀인의 자리는 <b>${sc.score}점</b>. ${a.ts.groups['인성'] >= 2 ? '도움을 받는 자리가 살아 있어요.' : '내가 먼저 고마움을 말할 때 귀인이 붙어요.'}`,
      estate: `문서의 손은 <b>${sc.score}점</b>. ${a.ts.groups['인성'] >= 2 ? '계약서를 쥐는 힘이 든든해요.' : '서류를 한 번 더 보는 습관이 집 한 채를 지켜요.'}`
    }[key];
    return base;
  }

  /* ── v12 · 12개월 흐름 · 비교 카드 · 사람 유형 · 함정 · 루틴 ── */
  /* 이 분야에 맞는 달 점수 — 분야에서 좋은 기운(meta.fav)이 드는 달을 올리고,
     생활의 자리와 부딪히는 달을 내린다. 시기 표와 12개월 그래프가 같은 점수를 쓴다. */
  function monthThemeScores(a, key, yr) {
    const s = a.s, meta = TM[key];
    const ms = D.monthRows(s, yr).map(m => {
      let v = D.pillarScore(s, m.stem, m.branch, a.y);
      if (m.stemGroup === meta.fav) v += 8;
      if (m.group === meta.fav) v += 6;
      if (m.stemGroup === a.y.gi.group) v -= 4;
      if (m.group === a.y.gi.group) v -= 3;
      if (['충', '형'].includes(m.rel)) v -= 7;
      const score = Math.max(36, Math.min(97, Math.round(v)));
      return { mi: m.mi, short: (m.mi === 11 ? 1 : m.mi + 2) + '월', label: m.labelText, score, badge: D.badgeOf(score),
        h: Math.round(14 + ((score - 36) / 61) * 70) };
    });
    const good = ms.slice().sort((x, y) => y.score - x.score).slice(0, 2).sort((x, y) => x.mi - y.mi).map(x => x.short);
    const bad = ms.slice().sort((x, y) => x.score - y.score).slice(0, 2).sort((x, y) => x.mi - y.mi).map(x => x.short);
    return { months: ms, good, bad };
  }
  function monthFlowOf(a, key) {
    const years = [2026, 2027].map(yr => {
      const mt = monthThemeScores(a, key, yr);
      return { year: yr, label: `${yr}년`, sub: `${yr}년 2월 ~ ${yr + 1}년 1월`, months: mt.months, good: mt.good, bad: mt.bad,
        sum: `밀어볼 달 <b>${mt.good.join('·')}</b> · 쉬어갈 달 <b>${mt.bad.join('·')}</b>` };
    });
    return { t: 'months', label: '12개월 흐름 한눈에', years };
  }

  function extrasOf(a, key, partner) {
    const y = a.y, meta = TM[key], sc = scoreOf(a, key, partner);
    const yong = y.yong, gi = y.gi, gu = y.gu;
    const flow = monthFlowOf(a, key);
    const goodMonths = flow.years[0].good.join('·');
    const tags = [...(THEME_TAGS[key] || []).slice(0, 4), `${yong.elKo} 기운 보충`];
    const good = {
      title: '좋은 기운', items: [
        `<b>나를 살리는 기운 · ${yong.elKo}</b>${K.ELEM[yong.elKo].habit}`,
        `<b>문이 열리는 달 · ${goodMonths}</b>큰 결정은 이 달에 미리 잡아 두세요`,
        `<b>잘 통하는 방식</b>${GOOD_LINE[key] || ''}`
      ]
    };
    const trap = {
      title: '조심할 함정', cat: `${TRAP_CAT[key] || '주의'} 함정`, keep: meta.keep,
      sub: `약점 “${a.stem.shadow}”${J(a.stem.shadow, '이', '가')} 올라올 때 가장 크게 나타나요.`
    };
    const ppl = {
      t: 'people', label: '나와 잘 맞는 사람 · 조심할 사람',
      good: { title: `${yong.elKo} 기운이 넉넉한 사람`, desc: (EL_PEOPLE[yong.elKo] || {}).yes || '' },
      care: { title: `${gi.elKo} 기운이 강한 사람`, desc: `${(EL_PEOPLE[gi.elKo] || {}).no || ''}. ${gu.elKo} 기운까지 겹치면 더 지쳐요` }
    };
    const trapBlock = {
      t: 'trap', label: '돈·관계에서 피해야 할 함정 1가지',
      cat: `${TRAP_CAT[key] || '주의'} 함정`, title: meta.keep,
      body: `약점 “${a.stem.shadow}”${J(a.stem.shadow, '이', '가')} 올라올 때 가장 크게 나타나는 함정이에요. 이걸 놓치면 운이 아니라 습관이 결과를 정하게 됩니다.`,
      how: TRAP_HOW[key] || ''
    };
    const routine = {
      t: 'routine', label: '이번 주부터 실천하는 개운 루틴 3가지',
      items: [
        `${yong.elKo} 기운 채우기 — ${K.ELEM[yong.elKo].habit}`,
        ...(ROUTINE_BY_THEME[key] || []).slice(0, 2)
      ]
    };
    return { kw: { t: 'kw', label: '핵심 키워드', tags }, vs: { t: 'vs', label: '좋은 기운 vs 조심할 함정', good, trap },
      flow, ppl, trapBlock, routine };
  }

  function fortuneDetail(a, key, partner) {
    const s = a.s, meta = TM[key], sc = scoreOf(a, key, partner);
    const blocks = [];
    const y26 = a.seun[0], y27 = a.seun[1];
    const t = K.THEMES[key];
    const ex = extrasOf(a, key, partner);

    blocks.push({ t: 'sum', label: '한 줄 핵심 결론', text: fortuneVerdict(a, key, sc, partner) });
    blocks.push(ex.kw);
    blocks.push(ex.vs);

    const story = [];
    const ig = K.ILGAN[a.stemHan] || {};
    const igLine = { wealth: ig.wealth, love: ig.love, health: ig.health, child: ig.child, biz: ig.biz,
      career: ig.biz, people: ig.love, estate: ig.biz, yearflow: ig.wealth, gunghap: ig.love }[key];
    if (igLine) story.push(igLine);
    const fieldKo = meta.fav === '재성' ? '돈을 담는 자리' : meta.fav === '관성' ? '책임을 지는 자리' : meta.fav === '인성' ? '배우고 도움받는 자리' : meta.fav === '식상' ? '만들고 표현하는 자리' : '나와 같은 힘의 자리';
    story.push(sc.cnt === 0
      ? `이 사주에는 <b>${EL[sc.favEl]}</b> 기운이 하나도 없어요. ${fieldKo}가 비어 있는 것이 바로 이 운의 숙제입니다. 그 자리를 사람과 습관으로 채우면 점수가 올라갑니다.`
      : `이 사주에는 <b>${EL[sc.favEl]}</b> 기운이 <b>${sc.cnt}개</b> 있고, ${fieldKo}가 <b>${sc.grpCnt}곳</b>에 자리해요. 그래서 이 운은 “타고난 바탕 + 채워 가는 몫”으로 봅니다.`);
    story.push(`${meta.classic} ${meta.now}`);
    story.push(lensPersonal(a, key));
    if (key === 'gunghap' && partner) {
      const g = E.gunghap(s, partner);
      story.push(`두 사람 사주를 겹쳐 보니 태어난 날의 기운은 <b>${g.elRel.type === 'same' ? '서로 같은 결' : g.elRel.type === 'saeng' ? '서로 살려 주는 결' : '부딪히는 결'}</b>, 아래 글자는 <b>${g.jijiRel || '무난'}</b>이에요. ${g.fillA.length ? `상대가 ${g.fillA.map(i => EL[i]).join('·')} 기운을 채워 줍니다.` : '서로의 빈 기운을 채우는 자리는 약한 편이에요.'}`);
    }
    blocks.push({ t: 'story', label: '왜 그런지 쉽게 풀면', paras: story });
    blocks.push(ex.flow);

    /* 시기 표 */
    const rows = [];
    [2026, 2027].forEach(yr => {
      const yy = a.seun[yr - 2026];
      const mt = monthThemeScores(a, key, yr);
      const months = `<b>${mt.good.join('·')}</b>에 문이 열려요<br><span class="mini-warn">힘 빼기 ${mt.bad.join('·')}</span>`;
      rows.push({ c: [`${yr}<span class="cell-sub">${yy.ko}</span>`, `${yearGod(yy)}<span class="cell-sub">${SHORT[yy.group]}</span>`, months], badge: yy.badge });
    });
    blocks.push({ t: 'tbl', label: '언제가 좋을까 — 2026 · 2027', head: ['해', '기운', '핵심 달'],
      rows, note: '🟢 밀어도 되는 해 · 🟡 천천히 가는 해 · 🔴 지키는 해' });
    blocks.push(ex.ppl);

    /* 실전 전략 */
    const acts = (t.practice || []).slice(0, 3);
    blocks.push({ t: 'act', label: '지금 할 일', items: acts });
    blocks.push(ex.trapBlock);
    blocks.push(ex.routine);
    return blocks;
  }

  /* ══════════════════════════════════════════════════════════
     15장 — 쉬운 말로 다시 쓴 심층 리포트
     ══════════════════════════════════════════════════════════ */
  function deep15(a, partner) {
    const s = a.s, es = a.es, t = a.ts, gk = a.gk, y = a.y, stem = a.stem, sea = a.season;
    const yrs = a.seun;
    const worst = yrs.slice(0, 10).sort((x, y2) => x.score - y2.score)[0];
    const best = yrs.slice(0, 10).sort((x, y2) => y2.score - x.score)[0];
    const futureDws = a.list.filter(d => d.fromAge > a.age);
    const pool = futureDws.length ? futureDws : a.list;
    const worstDw = pool.slice().sort((x, y2) => x.score - y2.score)[0];
    const bestDw = pool.slice().sort((x, y2) => y2.score - x.score)[0];
    const strongEl = es.strongest, lackEl = es.missing[0];
    const relCnt = a.rels.length;
    const goodRels = a.rels.filter(r => r.good).length;
    const badRels = relCnt - goodRels;
    const out = [];
    const push = (no, title, sub, blocks) => out.push({ no, title, sub, blocks });

    const KEEP = {
      재성: '돈 들어오는 문과 새는 곳 적어 두기', 관성: '평가·계약 서류 미리 준비',
      인성: '자격이나 공부 하나 끝내기', 식상: '내 이름으로 결과물 하나 내놓기', 비겁: '동업·지분·정산을 문서로'
    };
    const keepOf = yy => (yy.badge === 'r' ? '힘 빼기 · ' : yy.badge === 'g' ? '밀기 · ' : '') + (KEEP[yy.group] || '몸과 잠 먼저 챙기기');
    const KEEP_SHORT = { 재성: '돈 문·새는 곳 점검', 관성: '평가·계약 서류', 인성: '자격·공부 하나 끝내기', 식상: '내 결과물 하나', 비겁: '동업·정산 문서' };
    const keepShort = yy => KEEP_SHORT[yy.group] || '몸과 잠 챙기기';

    /* 01 */
    push('01', '타고난 성격과 첫인상', '나는 어떤 사람일까?', [
      { t: 'sum', label: '핵심 한 줄', text: `당신은 <b>${stem.image}</b> 같은 사람이에요 — ${stem.first}.` },
      { t: 'story', label: '천천히 들여다보면', paras: [
        `사주를 처음 펼치면 글자보다 사람의 자세를 먼저 봅니다. ${stem.ko}(${a.stemHan})로 태어난 분은 ${stem.gift}이 있어요. 태어난 날 아래 ${a.branch.img}(${a.branchHan}) 자리에 앉아 ${a.branch.line}`,
        `다섯 기운을 세어 보면 <b>${strongEl.key}</b> 기운이 ${strongEl.n}개로 가장 많고, <b>${lackEl ? lackEl.key + ' 기운이 비어 있습니다' : '비는 기운 없이 고르게 들어 있습니다'}</b>. 그래서 이 사주는 ${strongEl.n >= 3 ? `${strongEl.key} 쪽으로 힘이 쏠린 사람` : '어디에나 무리 없이 어울리는 사람'}이에요.`,
        `만약 이 사주가 제 손녀라면 이렇게 말하겠습니다. “너는 ${stem.ninety}이 될 사람이란다. 다만 ${stem.shadow}${J(stem.shadow, '을', '를')} 조심해야 해. 네 가장 큰 힘과 가장 큰 약점이 같은 뿌리에서 나오니까.”`
      ] },
      { t: 'act', label: '지금 할 일', items: [
        '오늘 결정할 작은 일 하나를 스스로 끝까지 정해 보세요. 중심은 큰 결심이 아니라 작은 결정으로 자랍니다.',
        `${y.yong.elKo} 기운을 곁에 두세요 — ${y.yong.dir}${J(y.yong.dir, '으로', '로')} 산책, ${y.yong.color} 소품.`,
        '한 달에 한 번 “내가 바꾸지 않을 것” 세 가지를 적어 두세요.'
      ] }
    ]);

    /* 02 */
    const dw2 = worstDw;
    const worstInDw = (() => {
      let lo = 999; let row = null;
      for (let yy = Math.max(1930, dw2.fromYear + 1); yy <= Math.min(2060, dw2.toYear - 1); yy++) {
        const st = ((yy - 4) % 10 + 10) % 10, br = ((yy - 4) % 12 + 12) % 12;
        const v = D.pillarScore(s, st, br, y);
        if (v < lo) { lo = v; row = { year: yy, rel: E.relationName(br, s.pillars.day.branch) }; }
      }
      return row || { year: dw2.fromYear, rel: dw2.relDay };
    })();
    push('02', '가장 고단한 시기', '가장 힘든 때는 언제일까?', [
      { t: 'sum', label: '핵심 한 줄', text: `가장 고단한 시기는 만 <b>${dw2.fromAge}~${dw2.toAge}세</b>(${dw2.fromYear}~${dw2.toYear}년)입니다. 그중 <b>${worstInDw.year}년</b>이 가장 무거워요.` },
      { t: 'story', label: '왜 그때인가', paras: [
        `그 10년은 <b>${G(dw2.group)}</b>이 들어오는 때예요. ${dw2.group === y.yong.group ? '이 사주에 약이 되는 기운이라 오히려 힘이 됩니다만' : '이 사주에는 숙제를 놓는 기운이라 조금 무겁습니다.'} ${dw2.relDay ? `게다가 생활의 자리와 ${relEasy(dw2.relDay)}로 얽혀요. ${D.REL8[dw2.relDay].life}` : '생활의 자리와 직접 부딪히지는 않지만 기운이 무거운 편이에요.'}`,
        `${worstInDw.rel ? `그해는 생활의 자리와 ${relEasy(worstInDw.rel)}가 겹쳐 이사·이직·가족 일이 함께 흔들리기 쉬워요.` : '그해는 넘치는 기운이 더해져 몸과 마음이 함께 지칩니다.'}`,
        `고단함은 사건 하나로 오지 않습니다. 돈·관계·몸 중 하나가 흔들리고, 그 흔들림에 대응하는 방식이 또 다른 흔들림을 부를 때 그 10년이 무거워져요. 그래서 이 시기의 처방은 “잘하는 것”이 아니라 “줄이는 것”입니다.`
      ] },
      { t: 'tbl', label: '그 10년의 지도', head: ['때', '이렇게'], rows: [
        { c: ['들어가는 해', '새 약속을 최소로, 현금을 최대로'], badge: 'y' },
        { c: [`가장 무거운 해 ${worstInDw.year}년`, '큰 결정 미루고 몸부터 챙기기'], badge: 'r' },
        { c: ['정리하는 해', '정리하고 새 판을 준비'], badge: 'g' }
      ] },
      { t: 'act', label: '그 시기를 지나려면', items: [
        `${Math.max(dw2.fromYear, 2027)}년 1월에 “올해는 새로 벌이지 않는다”를 종이에 적어 두세요.`,
        `그 10년 동안은 ${y.yong.elKo} 기운을 생활에 고정하세요 — ${y.yong.habit}`,
        '몸이 먼저 신호를 보냅니다. 1년에 한 번 검진, 6개월에 한 번 치과. 이 둘만 지켜도 절반은 지나갑니다.'
      ] }
    ]);

    /* 03 */
    const emo = {
      비겁: { feel: '비교와 소외감', act: '남의 성과를 보며 내가 뒤처졌다는 마음이 들고, 혼자 결정하려다 지칩니다.' },
      식상: { feel: '답답함과 표현 욕구', act: '하고 싶은 말이 많은데 상대가 안 들어줄까 봐 혼자 삭힙니다.' },
      재성: { feel: '조급함과 성과 불안', act: '숫자를 자주 확인하고, 지출 후에 후회하는 일이 반복됩니다.' },
      관성: { feel: '압박과 책임감', act: '완벽하게 해야 한다는 마음에 시작을 미루고, 남의 기대를 먼저 챙깁니다.' },
      인성: { feel: '생각 과다와 불안', act: '검색과 준비만 늘고 실행이 늦어집니다. 밤에 생각이 많아 잠이 얕아요.' }
    }[t.top];
    push('03', '요즘 가장 자주 느끼는 마음', '요즘 왜 이렇게 지칠까?', [
      { t: 'sum', label: '핵심 한 줄', text: `요즘 가장 자주 느끼는 감정은 <b>${emo.feel}</b>입니다. 그래서 ${emo.act}` },
      { t: 'story', label: '하루를 들여다보면', paras: [
        `사주에서 <b>${G(t.top)}</b>이 ${t.topCount}개로 가장 많아요. 이 기운이 강한 사람은 ${emo.feel}에 특히 민감합니다. 나약해서가 아니라 그 자리에 힘이 몰려 있어서예요.`,
        `${emo.act} ${strongEl.n >= 3 ? `여기에 ${strongEl.key} 기운까지 넘쳐서, 한 번 불붙으면 멈추기 어렵습니다.` : ''}`,
        `몸도 같은 신호를 보냅니다. 이 사주는 <b>${stem.body}</b>가 먼저 지쳐요. 마음의 피로가 몸의 피로로 바뀌는 자리입니다.`
      ] },
      { t: 'act', label: '오늘부터 바꿀 세 가지', items: [
        '아침 30분은 남의 피드를 보지 마세요. 그 30분이 하루의 기준을 내 것으로 만듭니다.',
        `감정이 올라오면 몸을 먼저 움직이세요 — ${sea.need === 1 ? '따뜻한 물 한 잔과 10분 걷기' : '찬물 세수와 5분 호흡'}.`,
        `일주일에 한 번 ${y.yong.elKo} 기운을 채우는 날을 정해 두세요 — ${y.yong.habit}`
      ] }
    ]);

    /* 04 */
    const curIdx = Math.max(0, a.list.indexOf(a.cur));
    const nextDw = a.list[curIdx + 1] || a.list[a.list.length - 1];
    const lateDw = a.list[curIdx + 2] || nextDw;
    push('04', '지금 흐름대로 살면 그려지는 인생', '이대로 가면 어떻게 될까?', [
      { t: 'sum', label: '핵심 한 줄', text: `지금 흐름대로 가면 <b>${a.cur.fromAge}~${a.cur.toAge}세</b>는 ${D.BADGE_KO[a.cur.badge]}, 그다음 <b>${nextDw.fromAge}~${nextDw.toAge}세</b>는 ${D.BADGE_KO[nextDw.badge]}예요.` },
      { t: 'story', label: '이야기로 풀면', paras: [
        `이 사주는 ${stem.image}입니다. 20~30대에는 ${stem.gift}${J(stem.gift, '으로', '로')} 인정을 받기 시작해요. ${gk.line}${J(gk.line, '이', '가')} 서는 시기지요. 그 시절의 가장 큰 적은 ${stem.shadow}입니다.`,
        `그다음 10년(${nextDw.fromAge}~${nextDw.toAge}세)은 ${nextDw.badge === 'g' ? '그동안 쌓은 것이 한 번에 값이 됩니다. 미루지 마세요.' : '쌓아 온 것을 정리하고 다시 세우는 시간이 와요.'} 사람과 돈을 나누는 법을 배우면 이후가 편해집니다.`,
        `그 뒤(${lateDw.fromAge}~${lateDw.toAge}세)에는 이 사주가 가장 편안해집니다. 그때의 선택이 노년의 모양을 정해요.`
      ] },
      { t: 'tbl', label: '10년 흐름 — 지금 결대로 가면', head: ['나이', '기운', '국면', '한 줄'], rows: a.list.slice(0, 6).map(d => ({
        c: [`${d.fromAge}~${d.toAge}세`, `${SHORT[d.group]}`, D.BADGE_KO[d.badge], d.badge === 'g' ? '밀어도 되는 때 — 미루지 말 것' : d.badge === 'y' ? '쌓고 지키는 때 — 확장 금지' : '줄이는 때 — 새로 벌이지 말 것'],
        badge: d.badge
      })) },
      { t: 'act', label: '시나리오를 바꾸려면', items: [
        '30대에 “내 이름으로 남는 것”을 하나 만드세요. 이 사주는 이름이 남아야 다음 판이 열립니다.',
        '40대에는 사람을 쓰는 법을 배우세요. 혼자 다 하면 그 10년이 가장 무거워집니다.'
      ] }
    ]);

    /* 05 */
    push('05', '노력하면 도달하는 곳', '노력하면 어디까지 갈까?', [
      { t: 'sum', label: '핵심 한 줄', text: `이 사주는 <b>${lackEl ? lackEl.key + ' 기운' : strongEl.key + ' 기운'}</b>을 스스로 다스리는 사람이 됩니다. 그때 도달하는 곳은 <b>${gk.line}</b>을 완성하는 자리예요.` },
      { t: 'story', label: '노력이 쌓이는 방식', paras: [
        `사주는 바뀌지 않습니다. 그런데 같은 사주에서도 “타고난 대로 사는 사람”과 “한 번씩 뒤돌아보는 사람”의 결말은 완전히 달라요. 뒤돌아보는 사람은 ${lackEl ? `비어 있는 ${lackEl.key} 기운을 평생 조금씩 채웁니다` : `넘치는 ${strongEl.key} 기운을 조금씩 덜어냅니다`}.`,
        `그 사람이 도달하는 곳은 ${gk.vessel} 그 자리입니다. ${stem.gift}이 오래 쌓이면 ${stem.ninety}이 되고, 그 이름이 곧 재산이 됩니다.`,
        `반대로 성찰 없이 가면 재주는 남는데 사람이 남지 않아요. 이 사주의 가장 큰 손실은 돈이 아니라 “나를 아는 사람”입니다.`
      ] },
      { t: 'act', label: '성취로 가는 세 걸음', items: [
        '한 해에 “남에게 보여 줄 결과물” 하나를 정하고, 12월에 스스로 평가하세요.',
        `${D.SIP8[t.top].practice}`,
        '3년마다 사주를 다시 보세요. 같은 사주도 나이와 계절에 따라 약이 달라집니다.'
      ] }
    ]);

    /* 06 */
    const top3 = a.list.slice().sort((x, y2) => y2.score - x.score).slice(0, 3);
    push('06', '가장 평안한 시기', '가장 편안한 때는 언제일까?', [
      { t: 'sum', label: '핵심 한 줄', text: `가장 편안한 시기는 만 <b>${bestDw.fromAge}~${bestDw.toAge}세</b>(${bestDw.fromYear}~${bestDw.toYear}년), <b>${SHORT[bestDw.group]}</b> 기운이 들어오는 때예요.` },
      { t: 'story', label: '왜 편안한가', paras: [
        `${bestDw.group === y.yong.group ? '이 사주에 꼭 필요한 기운이 들어와 숨을 쉬듯 편안합니다.' : '등을 받쳐 주는 기운이 들어와 버티는 힘이 생깁니다.'} ${bestDw.relDay === '합' ? '생활의 자리와 붙는 결이라 사람과 살림이 안정돼요.' : ''}`,
        `평안은 큰 사건이 없는 것이 아니라, 흔들려도 돌아올 자리가 있는 것입니다. 그 자리가 생기는 시기가 이때예요.`,
        `이 시기를 그냥 보내지 마세요. 편안할 때 만들어 둔 것이 다음 고단한 시기를 지켜 줍니다.`
      ] },
      { t: 'tbl', label: '평안한 시기 지도', head: ['나이', '기운', '상태', '이때 할 일'], rows: top3.map((d, i) => ({
        c: [`${d.fromAge}~${d.toAge}세`, d.group, D.BADGE_KO[d.badge],
          i === 0 ? '저축·관계·건강을 미리 만들어 두기' : i === 1 ? '무리한 확장은 피하고 내실 다지기' : '다음 세대와 사람을 남기기'],
        badge: d.badge
      })) },
      { t: 'act', label: '평안을 오래 쓰는 법', items: [
        '편안한 시기에 사람에게 잘하세요. 그때 심은 인연이 고단한 시기에 돌아옵니다.',
        '몸을 미리 관리하세요. 편안할 때 안 챙긴 몸은 다음 시기에 갚아야 합니다.'
      ] }
    ]);

    /* 07 */
    const five = yrs.slice(0, 5);
    const turn = five.slice().sort((x, y2) => Math.abs(y2.score - 68) - Math.abs(x.score - 68))[0];
    push('07', '앞으로 5년, 크게 바뀌는 해', '앞으로 5년, 뭐가 바뀔까?', [
      { t: 'sum', label: '핵심 한 줄', text: `가장 크게 바뀌는 해는 <b>${turn.year}년</b>이에요 — ${turn.rel ? `생활의 자리와 ${relEasy(turn.rel)}가 겹쳐` : `${G(turn.group)}이 크게 들어와`} 삶의 판이 한 번 바뀝니다.` },
      { t: 'story', label: '해마다 이렇게', paras: [
        `2026년(${yrs[0].ko}년)은 하늘 ${yrs[0].stemGod}·땅 ${yrs[0].branchGod} — ${G(yrs[0].group)}의 해예요. ${MONTH_WORD[yrs[0].group]}이라 ${yrs[0].badge === 'g' ? '밀어도 됩니다. 새 일을 시작하기에 좋아요.' : '지키는 쪽이 이깁니다. 새로 벌이면 손해가 커요.'}`,
        `2027년(${yrs[1].ko}년)은 ${yrs[1].stemGod}·${yrs[1].branchGod}, 2028년(${yrs[2].ko}년)은 ${yrs[2].stemGod}·${yrs[2].branchGod}이 들어옵니다. ${yrs[1].badge === 'g' && yrs[2].badge === 'g' ? '두 해가 연달아 좋은 것은 드문 일이에요. 미루지 마세요.' : '좋은 해와 지키는 해가 번갈아 오니, 좋은 해에 크게 하고 지키는 해에 정리하세요.'}`,
        `${turn.year}년이 바뀌는 해인 이유는 ${turn.rel ? `생활의 자리와 ${relEasy(turn.rel)}가 걸려서예요. ${D.REL8[turn.rel].life}` : `이 사주에 ${G(turn.group)}이 크게 들어와 ${turn.group === y.yong.group ? '오래 미뤄 온 일이 풀립니다' : '숙제가 한 번 크게 드러납니다'}.`}`
      ] },
      { t: 'cards', label: '2026~2030 연도별', items: five.map(yy => ({
        k: `${yy.year}년`, v: D.BADGE_KO[yy.badge], meta: SHORT[yy.group],
        body: keepOf(yy), badge: yy.badge
      })), note: '🟢 밀어도 되는 해 · 🟡 천천히 가는 해 · 🔴 지키는 해' },
      { t: 'act', label: '5년을 쓰는 법', items: [
        `${turn.year <= 2026 ? '지금 바로' : `${turn.year - 1}년에`} 현금과 사람을 미리 준비하세요.`,
        '좋은 해에는 한 번에 하나만 크게 하세요. 두 개를 동시에 하면 둘 다 놓칩니다.'
      ] }
    ]);

    /* 08 */
    const cur = a.cur;
    push('08', '지금의 10년 흐름', '지금 10년은 어떤 때일까?', [
      { t: 'sum', label: '핵심 한 줄', text: `지금은 <b>${SHORT[cur.group]}</b> 기운의 10년, 만 ${cur.fromAge}~${cur.toAge}세(${cur.fromYear}~${cur.toYear}년)입니다. ${cur.badge === 'g' ? '밀어도 되는 10년이에요.' : cur.badge === 'y' ? '쌓고 지키는 10년이에요.' : '줄이고 배우는 10년이에요.'}` },
      { t: 'story', label: '이 10년의 성격', paras: [
        `10년 흐름은 계절 같은 거예요. 지금 계절은 <b>${G(cur.group)}</b>입니다. ${D.SIP8[cur.group].klass}`,
        `${cur.relDay ? `이 시기는 생활의 자리와 <b>${relEasy(cur.relDay)}</b>로 얽혀 있어요. ${D.REL8[cur.relDay].life}` : '생활의 자리와 직접 부딪히지 않아 큰 흔들림은 적습니다.'} 그래서 이 10년은 ${cur.badge === 'g' ? '밀어도 됩니다. 미뤄 온 일을 여기서 시작하세요.' : cur.badge === 'r' ? '지키는 것이 곧 이기는 10년이에요. 새로 벌이면 몸과 돈이 함께 상합니다.' : '쌓아 두는 10년이에요. 여기서 쌓은 것이 다음 10년에 크게 쓰입니다.'}`,
        '10년을 한 번에 보지 말고, 해마다 밀 해와 쉴 해를 나눠 보세요. 아래 표가 그 지도입니다.'
      ] },
      { t: 'tbl', label: '2026~2035 연도별', head: ['해', '기운', '꼭 챙길 것'], rows: yrs.map(yy => ({
        c: [`${yy.year}<span class="cell-sub">${yy.ko}</span>`, `${yearGod(yy)}<span class="cell-sub">${SHORT[yy.group]}${yy.rel ? ' · ' + relEasy(yy.rel) : ''}</span>`, keepShort(yy)],
        badge: yy.badge
      })), note: '🟢 밀어도 되는 해 · 🟡 천천히 가는 해 · 🔴 지키는 해' },
      { t: 'act', label: '올해의 세 줄', items: [
        `2026년은 ${yrs[0].badge === 'g' ? '미뤄 온 일 하나를 시작하세요.' : '새로 벌이지 말고 하던 일의 완성도를 올리세요.'}`,
        `${yrs[1].year}년을 준비하며 ${G(yrs[1].group)}에 맞는 사람을 한 명 만나 두세요.`,
        '10년 뒤의 나에게 편지를 한 장 써 두세요. 그런 사람에게 흐름이 힘을 실어 줍니다.'
      ] }
    ]);

    /* 09 */
    push('09', '크게 흔들릴 수 있는 때', '언제 크게 흔들릴까?', [
      { t: 'sum', label: '핵심 한 줄', text: `가장 경계할 해는 <b>${worst.year}년</b>입니다. 그 전후 2년을 함께 보세요.` },
      { t: 'story', label: '어떻게 흔들리는가', paras: [
        `${worst.year}년은 ${G(worst.group)}이 들어오고 ${worst.rel ? `생활의 자리와 ${relEasy(worst.rel)}가 겹칩니다. ${D.REL8[worst.rel].warn}` : '이 사주에 무거운 기운이 더해집니다.'}`,
        `나락은 큰 사건 하나로 오지 않습니다. ${worst.rel === '충' ? '부딪히는 해에 큰 결정을 하고, 다음 해에 그 결정을 수습하지 못할 때' : '숙제를 세 번 반복할 때'} 옵니다. 그래서 위기는 사주보다 습관에서 시작돼요.`,
        `이 사주에서 가장 위험한 습관은 ${stem.shadow}입니다. 그 습관이 돈·관계·몸 중 하나에 걸리면 그 해가 어려워집니다.`
      ] },
      { t: 'act', label: '흔들림을 푸는 세 가지', items: [
        `큰 결정은 ${worst.year}년을 피해 한 해 미루세요. 미루는 것이 이기는 것입니다.`,
        '보증·동업·투자는 문서 없이 하지 마세요. 이 사주는 사람을 믿어 서류를 놓칩니다.',
        `몸이 먼저 신호를 보냅니다 — ${stem.body}. 6개월에 한 번은 검진이나 치과를 다녀오세요.`
      ] }
    ]);

    /* 10 */
    const grades = (() => {
      const g1 = a.s.strength === '중화' ? 88 : 78;
      const g2 = Math.round(70 + Math.min(20, t.topCount * 4));
      const g3 = Math.round(100 - (strongEl.n >= 4 ? 26 : strongEl.n === 3 ? 14 : 4) - (lackEl ? 6 : 0));
      const g4 = gk.success ? 84 : 74;
      const g5 = Math.round((sea.need === 1 ? Math.min(100, 60 + (s.elements[1] || 0) * 12) : sea.need === 4 ? Math.min(100, 60 + (s.elements[4] || 0) * 12) : 78));
      return [
        { k: '중심·뼈대', src: '연해자평', v: g1 }, { k: '성향·재능', src: '삼명통회', v: g2 },
        { k: '기운 흐름', src: '적천수', v: g3 }, { k: '일 그릇', src: '자평진전', v: g4 }, { k: '계절 온도', src: '궁통보감', v: g5 }
      ];
    })();
    const total = Math.round(grades.reduce((x, g) => x + g.v, 0) / grades.length);
    const gradeKo = total >= 87 ? 'A+' : total >= 80 ? 'A' : total >= 73 ? 'B+' : total >= 66 ? 'B' : 'C+';
    push('10', '다섯 가지로 본 종합 점수', '내 사주는 몇 점일까?', [
      { t: 'sum', label: '핵심 한 줄', text: `종합 <b>${total}점 · ${gradeKo}</b> — ${total >= 80 ? '다섯 눈이 고르게 살아 있는 좋은 사주입니다.' : total >= 70 ? '강점도 약점도 뚜렷한, 쓰는 법에 따라 크게 갈리는 사주입니다.' : '약점이 보이는 만큼 채우는 재미가 큰 사주입니다.'}` },
      { t: 'story', label: '점수를 읽는 법', paras: [
        '점수는 사람의 등급이 아닙니다. 다섯 눈이 각각 얼마나 살아 있는지 본 것뿐이에요. 낮은 항목은 고칠 곳이 아니라 “약을 쓰면 좋아지는 곳”입니다.',
        `가장 높은 항목은 <b>${grades.slice().sort((x, y2) => y2.v - x.v)[0].k}</b>, 가장 낮은 항목은 <b>${grades.slice().sort((x, y2) => x.v - y2.v)[0].k}</b>이에요. 높은 곳으로 먹고살고, 낮은 곳을 채우면 오래갑니다.`
      ] },
      { t: 'tbl', label: '다섯 눈 점수', head: ['보는 눈', '원전 근거', '점수'], rows: grades.map(g => ({
        c: [g.k, `<span class="src-mini">${g.src}</span>`, `<b>${g.v}점</b> · ${g.v >= 85 ? '아주 좋음' : g.v >= 75 ? '좋음' : g.v >= 65 ? '무난' : '채우는 재미'}`],
        badge: g.v >= 82 ? 'g' : g.v >= 70 ? 'y' : 'r'
      })), note: '🟢 살아 있음 · 🟡 무난 · 🔴 채워 가면 좋아짐' }
    ]);

    /* 11 */
    const y26 = yrs[0], y27 = yrs[1];
    push('11', '2026년 · 2027년 자세히', '올해와 내년은 어떨까?', [
      { t: 'sum', label: '핵심 한 줄', text: `2026년(${y26.ko}년)은 <b>${yearGod(y26)}</b>, 2027년(${y27.ko}년)은 <b>${yearGod(y27)}</b> 기운의 해예요. ${y26.badge === 'g' ? '2026년에 밀고' : '2026년에 지키고'} ${y27.badge === 'g' ? '2027년에 거두세요.' : '2027년에 정리하세요.'}` },
      { t: 'story', label: '2026년', paras: [
        `2026년은 <b>${y26.ko}</b>년 — 하늘에서 <b>${y26.stemGod}</b>, 땅에서 <b>${y26.branchGod}</b>이 들어와요. 해의 짜임은 <b>${y26.elPair}</b>이고, 큰 결은 <b>${G(y26.group)}</b>입니다. ${D.SIP8[y26.group].klass}`,
        `${y26.rel ? `이 해의 기운이 생활의 자리와 <b>${relEasy(y26.rel)}</b>로 얽힙니다. ${D.REL8[y26.rel].life}` : '생활의 자리와 직접 부딪히지 않아 큰 흔들림 없이 흐릅니다.'} 그래서 2026년은 ${y26.group === y.yong.group ? '오래 미뤄 온 일을 시작하기에 가장 좋은 해' : '새로 벌이기보다 하던 일을 단단히 하는 해'}입니다.`
      ] },
      { t: 'tbl', label: '2026 · 2027 달별 지도', head: ['해', '기운', '밀 달', '쉬는 달'], rows: [y26, y27].map(yy => {
        const mt = D.monthRows(s, yy.year);
        const ranked = mt.map(m => ({ m, v: (m.stemGroup === y.yong.group ? 3 : 0) + (m.group === y.yong.group ? 2 : 0)
          - (m.stemGroup === y.gi.group ? 3 : 0) - (m.group === y.gi.group ? 2 : 0)
          - (['충', '형'].includes(m.rel) ? 2 : 0) })).sort((x, y2) => y2.v - x.v);
        const good = ranked.filter(x => x.v > 0).slice(0, 2).map(x => x.m).sort((p1, p2) => p1.mi - p2.mi).map(m => m.labelText);
        const bad = ranked.filter(x => x.v < 0).slice(0, 2).map(x => x.m).sort((p1, p2) => p1.mi - p2.mi).map(m => m.labelText);
        const compact = arr => arr.join('·').replace(/월·/g, '·');
        return { c: [`${yy.year}<span class="cell-sub">${yy.ko}</span>`, `${yearGod(yy)}<span class="cell-sub">${yy.elPair}</span>`, compact(good) || '뚜렷하지 않음', compact(bad) || '없음'], badge: yy.badge };
      }) },
      { t: 'story', label: '2027년', paras: [
        `2027년은 <b>${y27.ko}</b>년 — 하늘에서 <b>${y27.stemGod}</b>, 땅에서 <b>${y27.branchGod}</b>이 들어와요. 해의 짜임은 <b>${y27.elPair}</b>, 큰 결은 <b>${G(y27.group)}</b>입니다.${y26.group === y27.group ? ` 2026년과 그릇은 같지만, ${y26.stemGod}에서 ${y27.stemGod}으로 · ${y26.branchGod}에서 ${y27.branchGod}으로 결이 바뀝니다.` : ''} ${D.SIP8[y27.group].modern}`,
        `${y27.rel ? `생활의 자리와 ${relEasy(y27.rel)} — ${D.REL8[y27.rel].warn}` : '생활의 자리와 부딪히지 않아 안정적입니다.'} 이 해에는 ${y27.badge === 'g' ? '2026년에 시작한 것을 거두세요.' : '수확보다 정리에 힘을 쓰세요.'}`
      ] },
      { t: 'act', label: '두 해에 꼭 할 것', items: [
        `2026년 상반기에 ${y26.group === '재성' ? '돈 문서와 계약' : y26.group === '관성' ? '평가·승진 서류' : '미뤄 온 신청서 하나'}를 끝내세요.`,
        '2027년에는 수익이 안 나는 일을 정리하세요. 정리가 곧 다음 해의 재산입니다.'
      ] }
    ]);

    /* 12 */
    push('12', '나에게 필요한 기운과 피할 기운', '내게 필요한 기운은 뭘까?', [
      { t: 'sum', label: '한 줄평', text: `<b>${stem.first}</b> — ${stem.gift}${J(stem.gift, '으로', '로')} 먹고살되, ${stem.shadow}${J(stem.shadow, '을', '를')} 다스리면 ${stem.ninety}이 되는 사주.` },
      { t: 'cards', label: '네 가지 기운', items: [
        { k: '나를 살리는 기운', v: `${y.yong.elKo}(${EW[y.yong.elKo]})`, meta: `${y.yong.color} · ${y.yong.dir} · ${y.yong.taste}`, body: '먼저 채워야 하는 약이에요. 이 기운이 들어오면 몸과 마음이 먼저 편해집니다.', badge: 'g' },
        { k: '힘을 보태는 기운', v: `${y.hee.elKo}(${EW[y.hee.elKo]})`, meta: `${y.hee.color} · ${y.hee.dir} · ${y.hee.taste}`, body: '나를 살리는 기운을 거들어 힘을 더해요. 함께 쓰면 효과가 두 배가 됩니다.', badge: 'g' },
        { k: '힘을 빼는 기운', v: `${y.gi.elKo}(${EW[y.gi.elKo]})`, meta: `${y.gi.color} · ${y.gi.dir} · ${y.gi.taste}`, body: '나쁜 기운이 아니라 많은 것이 나쁜 기운이에요. 이 기운이 넘치는 날엔 결정을 미루세요.', badge: 'r' },
        { k: '그 힘을 거드는 기운', v: `${y.gu.elKo}(${EW[y.gu.elKo]})`, meta: `${y.gu.color} · ${y.gu.dir} · ${y.gu.taste}`, body: '힘을 빼는 기운을 더 세게 만드는 기운이에요. 이 기운이 강한 사람과 오래 있으면 힘들어집니다.', badge: 'y' }
      ], note: y.tiaohou ? `계절의 온도가 더 급해 ${y.yong.elKo} 기운을 가장 필요한 것으로 올렸습니다 — ${y.tiaohouKo}` : '기운의 세기와 분포로 정한 결과예요.' },
      { t: 'story', label: '쉽게 말하면', paras: [
        `가장 필요한 기운은 이 사주의 약입니다. ${y.yong.elKo} 기운을 일상에 넣으면 몸과 마음이 먼저 편해지고, 그다음에 운이 따라와요. ${K.ELEM[y.yong.elKo].habit}`,
        `해로운 기운은 없애는 게 아니라 덜어내는 거예요. ${y.gi.elKo} 기운이 많은 달이나 해에는 결정을 미루고 몸을 먼저 챙기세요.`,
        `남는 것은 사람이에요. ${y.gu.elKo} 기운이 강한 사람과 오래 있으면 마음이 먼저 지칩니다. 사람을 가리는 것이 곧 개운법이에요.`
      ] },
      { t: 'act', label: '이 기운을 쓰는 네 가지', items: [
        `${y.yong.color} 계열 옷이나 소품을 하나 두세요.`,
        `${y.yong.dir}${J(y.yong.dir, '으로', '로')} 산책하고, 그 방향에 책상을 두세요.`,
        `${y.yong.taste} 음식을 주 2회 드세요.`,
        `${y.gi.elKo} 기운이 강한 날(색·방향·사람)은 큰 결정을 피하세요.`
      ] }
    ]);

    /* 13 */
    const relCards = a.rels.slice(0, 4).map(r => ({
      k: relEasy(r.rel),
      v: r.a === 'seun' ? `${r.seun}년` : '사주 안',
      meta: r.a === 'seun' ? `${r.seun}년에 들어오는 기운` : '타고난 자리',
      body: r.life,
      brk: r.break,
      badge: r.good ? 'g' : 'r'
    }));
    push('13', '얽히는 자리와 푸는 법', '어디서 부딪히고 어떻게 풀까?', [
      { t: 'sum', label: '핵심 한 줄', text: `이 사주에는 얽힘이 <b>${relCnt}개</b> 있어요 — 힘이 되는 자리 <b>${goodRels}개</b>, 조심할 자리 <b>${badRels}개</b>.` },
      { t: 'story', label: '얽힘은 나쁜 것이 아닙니다', paras: [
        '사주에서 글자끼리 얽히는 모양은 다섯 가지예요. 붙는 자리, 부딪히는 자리, 서로 긁히는 자리, 갈라서는 자리, 은근히 서운하게 하는 자리입니다.',
        `부딪혀도 붙는 자리가 있으면 풀립니다. 이 사주는 ${goodRels ? `붙는 자리가 ${goodRels}개 있어 부딪혀도 이어질 곳이 있습니다.` : '붙는 자리가 적어 부딪히면 오래 남습니다. 그래서 말을 순하게 하는 것이 중요해요.'}`,
        `${badRels ? `조심할 자리는 ${a.rels.filter(r => !r.good).map(r => relEasy(r.rel)).join('·')}입니다. 없애는 것이 아니라 다루는 것이에요.` : '조심할 얽힘은 거의 없습니다. 대신 큰 자극이 없어 스스로 판을 키워야 합니다.'}`
      ] },
      { t: 'cards', label: '얽힘 지도와 푸는 법', items: relCards.length ? relCards : [
        { k: '얽힘 없음', v: '사주 안', meta: '부드러운 사주', body: '크게 부딪히거나 붙는 자리가 없습니다. 대신 큰 자극이 없어 스스로 판을 키워야 합니다.', brk: '한 해에 한 번, 일부러 새로운 판을 만들어 보세요.', badge: 'y' }
      ], note: '🟢 힘이 되는 자리 · 🔴 조심할 자리' },
      { t: 'act', label: '올해의 푸는 법', items: [
        `${worst.year}년에는 새 계약·이사·큰 지출을 피하세요.`,
        '부딪히는 달에는 결정을 한 달 미루고, 긁히는 달에는 서운한 말을 그날 안에 푸세요.',
        '붙는 자리는 사람을 잇는 데 쓰세요 — 소개·동업·혼인. 이 사주는 붙는 자리가 재산입니다.'
      ] }
    ]);

    /* 14 */
    const missingList = [];
    if (!t.groups['재성']) missingList.push('재성');
    if (!t.groups['관성']) missingList.push('관성');
    if (!t.groups['인성']) missingList.push('인성');
    if (!t.groups['식상']) missingList.push('식상');
    if (!t.groups['비겁']) missingList.push('비겁');
    const one = missingList[0] || t.top;
    const adv = {
      재성: '돈을 담는 자리가 비어 있는 사주는 버는 재주보다 관리하는 시스템이 약해요. 자동이체·가계부·비상금, 이 세 개를 먼저 만드세요.',
      관성: '책임지는 자리가 비어 있는 사주는 자유로운 대신 규칙이 약해요. 스스로 기한을 정하고 지키는 연습이 곧 승진입니다.',
      인성: '배우고 도움받는 자리가 비어 있는 사주는 배움과 서류가 약해요. 자격 하나와 멘토 한 명을 꼭 두세요.',
      식상: '표현하는 자리가 비어 있는 사주는 말과 글이 약해요. 하루 한 줄이라도 기록하고 말로 남기세요.',
      비겁: '나와 같은 힘의 자리가 비어 있는 사주는 동료가 약해요. 혼자 다 하지 말고 한 명에게 미리 부탁하는 습관을 들이세요.'
    }[one];
    push('14', '꼭 알아야 할 세 가지', '꼭 알아야 할 게 뭘까?', [
      { t: 'sum', label: '핵심 한 줄', text: adv },
      { t: 'story', label: '세 가지 당부', paras: [
        `첫째, 이 사주에서 가장 아픈 곳은 <b>${stem.body}</b>입니다. 여기서 신호가 오면 늦은 것이 아니라, 그때가 마지막 기회예요.`,
        `둘째, ${missingList.length ? `${missingList.join('·')} 기운이 사주에 없거나 약해요. 없는 기운은 억지로 만들지 말고 사람에게서 빌리세요.` : '다섯 기운이 다 있어 크게 비는 곳이 없습니다. 대신 넘치는 쪽을 덜어내는 일이 평생의 숙제예요.'}`,
        `셋째, ${a.branch.spouse.split(' — ')[0]}. 이 결이 가족과 가까운 사람에게 그대로 나옵니다. 밖에서 잘하는 사람이 집에서 더 잘해야 복을 받아요.`
      ] },
      { t: 'act', label: '오늘부터', items: [
        adv,
        `몸의 신호를 적으세요 — ${stem.body} 쪽이 불편한 날과 그날의 감정을 함께 적으면 패턴이 보입니다.`,
        '가까운 사람 한 명에게 오늘 고맙다고 말하세요. 이 사주의 복은 그 한마디에서 시작됩니다.'
      ] }
    ]);

    /* 15 */
    push('15', '매일 하는 개운법', '매일 뭘 하면 좋을까?', [
      { t: 'sum', label: '핵심 한 줄', text: `매일 <b>${y.yong.elKo}</b> 기운을 조금씩, 매주 한 번 <b>${sea.needKo}</b>${J(sea.needKo, '을', '를')} 크게. 이 두 가지만 30일 해 보세요.` },
      { t: 'story', label: '왜 습관인가', paras: [
        '개운법은 부적이 아니라 습관이에요. 사주는 못 바꾸지만, 사주가 원하는 방향으로 하루를 짜면 같은 사주가 훨씬 편하게 흐릅니다.',
        `이 사주에 필요한 것은 ${y.yong.elKo} 기운과 ${sea.needKo} ${J(sea.needKo, '이에요', '예요')}. ${K.ELEM[y.yong.elKo].habit} ${sea.modern}`,
        '30일만 해 보세요. 몸이 먼저 달라지고, 그다음 사람과 돈이 따라옵니다.'
      ] },
      { t: 'tbl', label: '하루 · 한 주 · 한 달', head: ['때', '무엇을', '왜'], rows: [
        { c: ['아침', `${y.yong.elKo} 10분 — ${y.yong.dir} 산책, ${y.yong.color} 소품`, '하루의 기준을 내 것으로'], badge: 'g' },
        { c: ['낮', `물 한 잔과 3분 호흡, ${y.yong.taste} 한 끼`, '쏠린 기운을 식히기'], badge: 'g' },
        { c: ['저녁', '오늘 한 일 세 줄 적기, 11시 전 취침', '공을 남기고 몸을 회복'], badge: 'y' },
        { c: ['주 1회', `${sea.need === 1 ? '따뜻한 목욕과 사람 만나기' : '물·수분·조용한 휴식'}, 집 한 곳 정리`, '계절의 약 채우기'], badge: 'g' },
        { c: ['월 1회', `${y.gi.elKo} 기운이 강한 날 피하기, 큰 결정 하루 미루기`, '해로운 기운을 다스리기'], badge: 'y' },
        { c: ['30일', '사주 일기 — 몸·감정·돈을 한 줄씩', '패턴이 보이면 운이 보임'], badge: 'g' }
      ], note: '🟢 매일 · 🟡 주기적으로' },
      { t: 'act', label: '이번 주에 시작할 것', items: [
        `아침 10분 ${y.yong.dir} 산책 — 오늘부터.`,
        '11시 전에 눕기 — 이 사주는 잠이 가장 큰 보약입니다.',
        `${y.gi.elKo} 계열 색 옷은 한 달만 쉬어 보세요. 눈에 보이는 것이 마음을 바꿉니다.`
      ] }
    ]);

    return out;
  }

  const themeQuestion = key => (TM[key] && TM[key].q) || '';

  return { TM, BAND, scoreOf, keyword, themeQuestion, cliffhanger, classicLenses, fortuneDetail, fortuneVerdict, deep15 };
})();


