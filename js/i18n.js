/* Language switch: English (authored in index.html) and Korean (dictionary below).
   - Elements with data-i18n="key" get their Korean HTML from KO[key]; the English HTML is read from the page.
   - Generated text (tables, diagrams, statuses) uses I18n.t(key).
   - Placeholder prompts ([ ... ]) are translated with I18n.ph(text).
   Korean text is a translation of the English material: have a native speaker review it before the event. */
(function (global) {
  'use strict';
  var STORAGE_KEY = 'water-deck-lang';
  var root = document.documentElement;

  /* ---------- Korean HTML for [data-i18n] elements ---------- */
  var V = '<span data-bind="location.village" data-ph="Village name"></span>';
  var S = '<span data-bind="location.suco" data-ph="Suco"></span>';
  var KO = {
    // Cover
    'cover.title': '산 위로 물을 끌어올리다',
    'cover.sub': '한국에서 일하는 ' + S + ' 수쿠 출신 사람들, 기부자, 동티모르 정부(BTL)가 기금을 마련하는, 동티모르 산간 마을의 다단계 양수식 급수 시설',
    'cover.place': '대한민국',

    // Project overview (material slide 1)
    'title.loc': '마을: <span data-bind="location.village" data-ph="name"></span> · 수쿠(Suco): <span data-bind="location.suco" data-ph="name"></span> · 지방자치단체: <span data-bind="location.municipality" data-ph="name"></span>, 동티모르',
    'title.draft': '[대괄호] 안의 항목은 아직 채워야 할 데이터입니다. 현지 수치나 가격은 가정하지 않았습니다.',

    // Problem
    'problem.h': '문제',
    'problem.b1': V + '은(는) 산 정상 가까이에 있지만 <strong>자체 수원이 없습니다</strong>. 샘도, 강도, 우물도 없습니다.',
    'problem.b2': '가장 가까운 안정적인 수원은 강 건너편, <strong>같은 산 아래에 있는 다른 마을</strong>에 있습니다.',
    'problem.b3': '물이 필요한 사람들보다 물이 <em>아래에</em> 있기 때문에 중력으로는 해결할 수 없습니다.',
    'problem.b4': '현재 가족들은 <span data-bind="village.currentWaterAccess" data-ph="describe how they get water now: walking down and carrying containers? How long does it take?"></span>',
    'problem.sv1': '마을',
    'problem.sv2': '샘·강·우물 없음',
    'problem.sv3': '수원',
    'problem.sv4': '강',
    'problem.notes': '사람 이야기로 시작하세요. 누가 물을 나르는지, 얼마나 멀리, 하루에 몇 번 나르는지 이야기하세요.',

    // Context
    'context.h': '동티모르에서 이것이 중요한 이유',
    'context.b1': '동티모르 농촌의 물 접근성은 도시보다 뒤처져 있습니다. 2018년 세계은행(World Bank) 수자원 부문 평가에 따르면 개선된 급수 접근율은 도시 지역이 약 91%, 농촌 지역이 약 60%였습니다. <a class="cite" data-src="1">[1]</a>',
    'context.b2': '농촌에 시설이 지어진 곳에서도 이를 계속 운영하는 것은 역사적으로 어려웠습니다. 2016년 농촌 급수 서비스 사회 감사는 취약한 지속 가능성을 반복되는 문제로 지적합니다. <a class="cite" data-src="2">[2]</a>',
    'context.b3': '산간 지역 농촌 시설 대부분은 중력에 의존하는데, 이는 수원이 마을보다 <strong>위에</strong> 있을 때만 작동합니다. <a class="cite" data-src="3">[3]</a> 우리의 상황은 그 반대입니다.',
    'context.cap': '개선된 급수 접근율, 동티모르, 2018년 <a class="cite" data-src="1">[1]</a>',
    'context.urban': '도시',
    'context.rural': '농촌',
    'context.g1': '수원이 위에 있음: 중력으로 공급 <a class="cite" data-src="3">[3]</a>',
    'context.g2': '우리의 상황: 수원이 아래에 있음',

    // Goal
    'goal.h': '우리의 목표',
    'goal.b1': '모든 가구 가까이까지, 마을<strong>로</strong> 안전하고 안정적인 물을 공급합니다.',
    'goal.b2': '최소 목표는 스피어(Sphere) 인도주의 기준에 따른 것으로, 식수·조리·개인위생을 위해 <strong>1인당 하루 최소 15리터</strong>, 어려운 여건에서는 최대 <strong>20리터</strong>를 목표로 합니다. <a class="cite" data-src="4">[4]</a>',
    'goal.b3': '스피어 기준은 15L를 최대치가 아닌 최저선으로 보므로, 장기 목표는 더 높아야 합니다. <a class="cite" data-src="4">[4]</a>',
    'goal.l1': '<i style="background:#1F77B4"></i>1인당 하루 15L: 최소',
    'goal.l2': '<i style="background:#9CC9EA"></i>+5L: 어려운 여건에서 최대 20L',

    // Solution
    'solution.h': '해결책: 3단계 양수 시스템',
    'solution.lead': '물은 <strong>세 단계</strong>에 걸쳐 산을 오르며, 단계마다 저장 시설이 있습니다:',
    'solution.th1': '단계', 'solution.th2': '위치', 'solution.th3': '설비', 'solution.th4': '역할',
    'solution.r1c1': '<strong>1. 취수</strong>', 'solution.r1c2': '수원 (아랫마을)', 'solution.r1c3': '모터 펌프 1대', 'solution.r1c4': '수원에서 강을 건너 산 중턱 중계소까지 물을 끌어올림',
    'solution.r2c1': '<strong>2. 중계</strong>', 'solution.r2c2': '산 중턱', 'solution.r2c3': '5,000L 탱크 2개 + 모터 펌프 2대', 'solution.r2c4': '물을 저장한 뒤 정상까지 밀어 올림',
    'solution.r3c1': '<strong>3. 마을</strong>', 'solution.r3c2': '정상의 마을', 'solution.r3c3': '15,000L 탱크 1개 + 모터 펌프 3대', 'solution.r3c4': '저장 후 각 가구에 배분',
    'solution.c1h': '1. 취수: 수원 (아랫마을)', 'solution.c1b': '모터 펌프 1대. 수원에서 강을 건너 산 중턱 중계소까지 물을 끌어올림',
    'solution.c2h': '2. 중계: 산 중턱', 'solution.c2b': '5,000L 탱크 2개 + 모터 펌프 2대. 물을 저장한 뒤 정상까지 밀어 올림',
    'solution.c3h': '3. 마을: 정상의 마을', 'solution.c3b': '15,000L 탱크 1개 + 모터 펌프 3대. 저장 후 각 가구에 배분',
    'solution.totals': '<strong>합계:</strong> 모터 펌프 <span class="hero-inline" data-count-to="6">6</span>대 · 저장 용량 <span class="hero-inline" data-count-to="25000">25,000</span>L (5,000L × 2 + 15,000L)',
    'solution.notes': '이 슬라이드가 핵심입니다. 강에서 마을까지 파이프라인을 따라 청중을 안내하세요.',

    // Stages
    'stages.h': '왜 큰 펌프 하나가 아니라 여러 단계인가?',
    'stages.b1': '높은 높이를 여러 단계로 나누면 펌프마다 양정과 배관 압력을 감당할 수 있는 수준으로 유지할 수 있어, 더 작고 저렴하며 수리하기 쉬운 펌프를 쓸 수 있습니다.',
    'stages.b2': '이는 검증된 공학적 방식입니다. 부스터 펌프장은 산간·고지대 지역과 긴 송수관을 따라 흔히 설치됩니다. <a class="cite" data-src="5">[5]</a>',
    'stages.b3': '실제 사례: 아랍에미리트(UAE)의 한 수도 사업자는 주 펌프장보다 약 450m 높은 지역에 물을 공급하기 위해 중간 펌프장 세 곳마다 저수 탱크를 설치했습니다. 우리 산 중턱 중계소와 같은 개념을 더 큰 규모로 적용한 것입니다. <a class="cite" data-src="6">[6]</a>',
    'stages.b4': '단계 사이의 탱크는 <strong>완충</strong> 역할을 합니다. 펌프가 잠시 멈추더라도 마을 공급이 즉시 끊기지 않습니다.',
    'stages.sv1': '큰 펌프 하나',
    'stages.sv2': '저장 시설을 갖춘 3단계',
    'stages.case': 'UAE 사례 연구 <a class="cite" data-src="6">[6]</a>',
    'stages.caseA': '주 펌프장보다 약 <b data-count-to="450" data-suffix=" m">450 m</b> 높음',
    'stages.caseB': '중간 펌프장 <b data-count-to="3">3</b>곳, 각각 저수 탱크 설치',

    // Reliability
    'reliability.h': '안정성을 고려한 설계',
    'reliability.b1': '<strong>중계소: 펌프 2대.</strong> 한 대가 가동하는 동안 다른 한 대는 대기하거나 수리할 수 있습니다. <span data-bind="system.midPumpMode" data-ph="To confirm: will they run together or alternate?"></span>',
    'reliability.b2': '<strong>마을: 펌프 3대.</strong> 같은 원리로, 펌프 한 대가 고장 나도 배분이 계속됩니다.',
    'reliability.b3': '<strong>저장을 통한 예비:</strong> 마을 탱크는 몇 시간이 아니라 며칠 분의 물을 저장합니다 <span class="whitespace-nowrap">(<a class="slide-ref" data-ref="storage"></a> 참고)</span>.',
    'reliability.b4': '<strong>자동 수위 제어:</strong> 플로트 스위치나 수위 센서가 펌프를 켜고 끕니다. 이것이 없으면 펌프가 물을 너무 많이 보내 다음 탱크가 넘치거나, 너무 적게 보내 마지막 탱크가 부족해질 수 있습니다. 앞의 UAE 시스템도 바로 이 이유로 중앙 수위 감시를 사용합니다. <a class="cite" data-src="6">[6]</a>',
    'reliability.hint': '데모: 가동 중인 펌프를 클릭하거나 탭하면 고장 상태가 됩니다.',
    'reliability.mid': '산 중턱 중계소: 펌프 2대',
    'reliability.village': '마을: 펌프 3대',
    'reliability.legend': '<span>● 가동</span><span>◌ 대기</span><span>✕ 고장</span>',
    'reliability.float': '플로트 스위치',
    'reliability.pump': '펌프: <strong data-part="ft-status">가동 중</strong>',

    // Storage
    'storage.h': '물을 얼마나 저장할 수 있을까?',
    'storage.intro': '우리 탱크 용량과 스피어 기준만 사용했습니다:',
    'storage.tank': '마을 탱크: <strong>15,000 L</strong>',
    'storage.pd1': '<span class="s-small">1인당 하루 15L 기준 →</span> <span class="pd-num" data-count-to="1000">1,000</span> <span>인·일 분량의 물</span>',
    'storage.pd2': '<span class="s-small">1인당 하루 20L 기준 →</span> <span class="pd-num" data-count-to="750">750</span> <span>인·일 분량의 물</span>',
    'storage.formula': '<strong>우리 마을 계산식</strong> (<span data-bind="village.population" data-fmt="number" data-ph="N"></span>명, 1인당 하루 20L):',
    'storage.sub1': '하루 필요량 = N × 20 L',
    'storage.sub2': '저장 일수 = 15,000 ÷ (N × 20)',
    'storage.nlabel': 'N = 인구 수',
    'storage.badge': '예시일 뿐',
    'storage.result': '<em data-part="example-label">예시:</em> N = <strong data-out="n">[ ]</strong>명이면 → 하루 <strong data-out="daily">[ ]</strong> L → 가득 찬 탱크로 <strong class="text-water-deep" data-out="days">[ ]</strong>일 사용',
    'storage.notes': '인구가 확정되는 대로 예시를 실제 인구로 바꾸세요.',

    // Energy
    'energy.h': '펌프 에너지: 펌프 용량 산정 방법',
    'energy.lead': '펌프 동력은 표준 수리학 공식으로 구합니다:',
    'energy.d1': '= 1,000 kg/m³ (물의 밀도)',
    'energy.d2': '= 9.81 m/s²',
    'energy.d3': '= 유량',
    'energy.d4': '= 총 양정 + 배관 마찰 손실',
    'energy.d5': '= 펌프 효율',
    'energy.box': '<strong>예시일 뿐, 최종 설계가 아닙니다:</strong> 1 L/s를 효율 50%로 100m 끌어올리려면 1,000 × 9.81 × 0.001 × 100 ÷ 0.5 ≈ <strong>2 kW</strong>가 필요합니다. 1 L/s로 하루치 6,000 L를 양수하는 데 6,000초 = <strong>100분</strong>이 걸립니다.',
    'energy.measure': '<strong>측정 예정:</strong> <span data-calc="stageHeights"></span> · <span data-calc="pipeLengths"></span> · 시설별 전원: <a class="slide-ref" data-ref="power"></a>',

    // Power for the pumps
    'power.h': '펌프 전력: 전력망, 태양, 바람',
    'power.lead': '각 시설은 산에서의 위치에 맞는 전원을 사용합니다:',
    'power.s1': '1. 수원 (아랫마을)',
    'power.s2': '2. 산 중턱 중계소',
    'power.s3': '3. 정상의 마을 (' + V + ')',
    'power.edtl': 'EDTL 전력망',
    'power.solar': '태양광',
    'power.wind': '풍력',
    'power.or': '또는',
    'power.w1': '두 가지 전원: EDTL(동티모르 전력공사) 전력망 공급이 끊겨도 재생에너지로 펌프를 계속 돌릴 수 있습니다.',
    'power.w2': '산 중턱에는 전력망이 없습니다. 낮에는 태양광으로, 바람이 불 때는 풍력으로 펌프를 돌립니다.',
    'power.w3': '전력망과 태양광이 함께 각 가구로의 배분을 맡습니다.',
    'power.b1': '<strong>탱크가 배터리 역할:</strong> 해도 바람도 없으면 중계소는 멈추지만, 5,000L 탱크 2개와 15,000L 마을 탱크가 물 공급을 이어갑니다.',
    'power.b2': '<strong>결정 필요:</strong> 수원의 태양광 또는 풍력 <span data-bind="system.sourceRenewable" data-ph="solar or wind?"></span>. 풍력은 바람이 강하고 꾸준한 곳에서만 효과가 있으므로 먼저 현장에서 측정해야 합니다. 패널과 펌프 규격은 펌프 동력에 따라 정해집니다 <span class="whitespace-nowrap">(<a class="slide-ref" data-ref="energy"></a>)</span>.',
    'power.notes': '전기는 이 시설이 매일 작동하게 하는 핵심입니다. 세 시설을 차례로 설명한 뒤, 탱크가 배터리 역할을 한다는 점을 이야기하세요.',

    // Budget
    'binv.h': '예산 (1): 투자 비용',
    'binv.lead': '수량은 우리 계획에 따른 것입니다. <strong>가격은 일부러 비워 두었습니다:</strong> 실제 공급업체 견적을 받아 채워야 합니다.',
    'binv.notes': '최종 금액을 발표하기 전에 주요 품목(펌프, 탱크, 파이프)마다 견적을 최소 두 곳에서 받으세요.',
    'bop.h': '예산 (2): 월 운영비',
    'bop.lead': '시설을 짓는 것은 비용의 절반일 뿐입니다. 펌프는 매달 계속 가동되어야 합니다.',
    'bop.note': '1행은 <a class="slide-ref" data-ref="energy"></a>와 직접 연결됩니다. 실제 펌프 동력(kW)과 하루 가동 시간이 확정되면 에너지 비용을 추측이 아닌 계산으로 구할 수 있습니다.',

    // Funding
    'funding.h': '기금: 세 가지 재원',
    'funding.b1': '이 사업의 재원은 <strong>세 가지</strong>입니다:',
    'funding.src1': '<strong>한국에서 일하는 동티모르 ' + S + ' 수쿠 출신 사람들:</strong> 고향으로 보내는 그들의 임금이 자신의 가족과 이웃을 위한 물 값이 됩니다.',
    'funding.src2': '<strong>기부자</strong> <span data-bind="funding.donor" data-ph="donor name"></span>',
    'funding.src3': '<strong>동티모르 정부 (BTL)</strong>',
    'funding.q': '<strong>돈을 모으는 데 얼마나 걸릴까요?</strong>',
    'funding.w': 'W = 기부하는 한국 내 ' + S + ' 수쿠 출신 사람 수',
    'funding.c': 'C = 1인당 월 기부액',
    'funding.sub1': '월 모금액 = W × C = <strong data-out="wc">[ ]</strong>',
    'funding.sub2': '필요 개월 수 = 총 투자액 (<a class="slide-ref" data-ref="budget-investment"></a>: <strong data-out="total">[ ]</strong>) ÷ (W × C) = <strong class="text-water-deep" data-out="months">[ ]</strong>',
    'funding.sub3': '이 계산은 한국에서 오는 돈만 셉니다. 기부자와 동티모르 정부(BTL)의 지원금만큼 모아야 할 금액이 줄어 필요 개월 수도 줄어듭니다.',
    'funding.who': '<strong>월 운영비(<a class="slide-ref" data-ref="budget-operating"></a>)는 누가 부담하나요?</strong> <span data-bind="funding.operatingPaidBy" data-ph="people from the suco working in Korea / household fees in the village / both"></span>',
    'funding.phases': '<strong>선택지: 단계별 건설.</strong> 돈이 시간을 두고 모인다면 1단계 → 2단계 → 3단계 순으로, 각 단계 예산이 모였을 때만 시작합니다.',
    'funding.sv1': '대한민국',
    'funding.sv2': '동티모르',
    'funding.sv3': '<tspan data-bind="location.suco" data-ph="Suco"></tspan> 수쿠 출신 사람들',
    'funding.notes': '한국 청중에게 가장 강력한 포인트입니다. 한국에서 일하는 ' + S + ' 수쿠 출신 사람들의 노동이 고향의 물로 바로 이어집니다. 기부자와 동티모르 정부(BTL)가 나머지 재원을 채웁니다.',

    // Community
    'community.h': '공동체 소유와 투명성',
    'community.b1': '펌프는 고장 납니다. 유지보수 계획이 없는 시설은 실패합니다.',
    'community.b2': '동티모르에는 이미 이를 위한 체계가 있습니다. <span class="whitespace-nowrap">국가상수도국(DNSA)이</span> 지방 사무소를 통해, 농촌 시설을 운영·유지하는 지역 물관리 그룹(GMF)을 지원합니다. <a class="cite" data-src="2">[2]</a>',
    'community.b3': '<strong>' + V + '에 GMF 구성 또는 강화:</strong> 자금, 운영자, 수리를 관리합니다.',
    'community.b4': '모든 기부금을 위한 <strong>전용 계좌 하나</strong>, 모든 구매에 영수증 발행.',
    'community.b5': '<strong>한국의 ' + S + ' 수쿠 출신 기부자들에게 정기 보고:</strong> 받은 돈, 쓴 돈, 진행 사진.',
    'community.b6': '기본 펌프 유지보수를 위한 <strong>현지 운영자 교육</strong>.',
    'community.b7': '물이 그들의 땅에서 나오므로 <strong>수원 마을과 서면 합의</strong>.',
    'community.n2': '<i data-icon="building-2" class="icon"></i>지방 사무소',
    'community.l1': '<i data-icon="hand-coins" class="icon"></i>한국의 ' + S + ' 수쿠 출신 기부자',
    'community.l2': '<i data-icon="wallet" class="icon"></i>전용 계좌 하나',
    'community.l3': '<i data-icon="receipt" class="icon"></i>모든 구매 영수증',
    'community.l4': '<i data-icon="file-text" class="icon"></i>기부자에게 보고',

    // Impact
    'impact.h': '기대 효과',
    'impact.i1': '집 가까이에서 물을 얻음 (현재: <span data-bind="village.walkingTimeDistance" data-ph="current walking time / distance"></span>)',
    'impact.i2': '특히 <span data-bind="village.whoCarriesWater" data-ph="who carries the water today"></span>의 시간 절약',
    'impact.i3': '충분한 물로 위생과 건강 개선',
    'impact.i4': '"물은 아래에, 사람은 위에"라는 같은 문제를 가진 동티모르의 다른 산간 마을들이 따라 할 수 있는 모델. 해외에서 일하는 공동체 사람들이 기금을 마련하는 방식까지 포함합니다',
    'impact.notes': '마을의 실제 상황으로 뒷받침할 수 있는 효과만 이야기하세요.',

    // Closing
    'closing.h': '다음 단계와 마무리',
    'closing.s1': '현장 조사: 높이, 거리, 수원 유량 측정',
    'closing.s2': '인구 및 하루 물 수요 확인',
    'closing.s3': '최종 펌프 및 배관 규격 결정',
    'closing.s4': '공급업체 견적을 받아 예산 완성',
    'closing.s5': '한국에서 일하는 ' + S + ' 수쿠 출신 사람들과 기부 방식 합의',
    'closing.s6': '수원 마을과 합의 + GMF 구성 또는 강화',
    'closing.s7': '시공 및 운영자 교육',
    'closing.quote': '“물은 아래로 흐릅니다. 우리의 일은 물이 오르도록 돕는 것입니다.”',
    'closing.thanks': '감사합니다 · Thank you · Obrigadu',

    // Questions
    'questions.h': '확정 전: 남은 질문',
    'questions.q1': '<strong>정상에서의 배분:</strong> 15,000L 탱크를 마을의 가장 높은 곳에 두면 물이 <strong>중력으로</strong> 집까지 갈 수 있고, 펌프 3대는 탱크보다 높은 집에만 필요할 수 있습니다. 펌프 3대를 유지할까요, 아니면 중력 배분을 선택지로 제시할까요?',
    'questions.q2': '<strong>수원의 전원:</strong> EDTL 전력망과 함께 태양광인가요, 풍력인가요? 풍력은 강하고 꾸준한 바람이 필요하므로 먼저 현장에서 측정해야 합니다. 이는 투자비에 영향을 줍니다.',
    'questions.q3': '<strong>수원 용량:</strong> 수원이 아랫마을을 부족하게 만들지 않으면서 매일 충분한 물을 공급할 수 있을까요?',
    'questions.q4': '<strong>수질 처리:</strong> 수원의 물을 그대로 마셔도 안전한가요, 아니면 여과나 염소 소독이 필요한가요?',
    'questions.q5': '<strong>기부금:</strong> 한국의 ' + S + ' 수쿠 출신 사람들이 내는 기부금은 기부인가요, 지분인가요? 마을에서 누가 돈을 받고 관리하나요?',
    'questions.data': '아직 필요한 데이터',

    // Sources
    'sources.h': '출처'
  };

  /* ---------- Slide titles (overview, notes window, aria) ---------- */
  var TITLES = {
    cover: ['Cover', '표지'],
    title: ['Title', '제목'],
    problem: ['The Problem', '문제'],
    context: ['Why This Matters in Timor-Leste', '동티모르에서 이것이 중요한 이유'],
    goal: ['Our Goal', '우리의 목표'],
    solution: ['The Solution: Three-Stage Pumping System', '해결책: 3단계 양수 시스템'],
    stages: ['Why Stages Instead of One Big Pump?', '왜 큰 펌프 하나가 아니라 여러 단계인가?'],
    reliability: ['Built-in Reliability', '안정성을 고려한 설계'],
    storage: ['How Much Water Can We Store?', '물을 얼마나 저장할 수 있을까?'],
    energy: ['Pump Energy: How We Size the Pumps', '펌프 에너지: 펌프 용량 산정 방법'],
    power: ['Power for the Pumps', '펌프 전력: 전력망, 태양, 바람'],
    'budget-investment': ['Budget (1): Investment Cost', '예산 (1): 투자 비용'],
    'budget-operating': ['Budget (2): Monthly Operating Cost', '예산 (2): 월 운영비'],
    funding: ['Funding: Three Sources', '기금: 세 가지 재원'],
    community: ['Community Ownership & Transparency', '공동체 소유와 투명성'],
    impact: ['Expected Impact', '기대 효과'],
    closing: ['Next Steps & Closing', '다음 단계와 마무리'],
    questions: ['Before Finalizing: Open Questions', '확정 전: 남은 질문'],
    sources: ['Sources', '출처']
  };

  /* ---------- Placeholder prompts ---------- */
  var PH = {
    'name': '이름', 'Village name': '마을 이름', 'Village': '마을', 'Suco': '수쿠', 'Municipality': '지방자치단체', 'N': 'N',
    'describe how they get water now: walking down and carrying containers? How long does it take?': '현재 물을 구하는 방법: 걸어 내려가 통에 담아 나르나요? 시간은 얼마나 걸리나요?',
    'To confirm: will they run together or alternate?': '확인 필요: 동시에 가동하나요, 번갈아 가동하나요?',
    'solar or wind?': '태양광 또는 풍력?', 'donor name': '기부자 이름',
    'people from the suco working in Korea / household fees in the village / both': '한국에서 일하는 수쿠 출신 사람들 / 마을 가구 요금 / 둘 다',
    'current walking time / distance': '현재 걸어서 걸리는 시간 / 거리',
    'who carries the water today': '현재 물을 나르는 사람',
    'currency': '통화',
    'height of each stage in metres': '단계별 높이 (m)',
    'pipe length of each stage': '단계별 배관 길이',
    'from supplier / mechanic estimate': '공급업체 / 정비사 견적',
    'agreed by the village': '마을에서 합의',
    'amount set aside each month': '매달 적립할 금액'
  };

  /* ---------- Generated interface text ---------- */
  var UI = {
    en: {
      slide: 'Slide', months: 'months', days: 'days',
      exExample: 'Example only:', exOurs: 'Our village:',
      ftRunning: 'running', ftStopped: 'stopped (tank full)',
      pumpRunning: 'running', pumpStandby: 'on standby', pumpFailed: 'failed', pumpN: 'Pump {n}: {s}',
      status: '{r} running, {s} on standby', statusFailed: ', {f} failed',
      thNo: 'No', thItem: 'Item', thQty: 'Quantity', thUnit: 'Unit price', thSub: 'Subtotal', perUnit: 'per {u}',
      grpA: 'A. Equipment', grpB: 'B. Civil works', grpC: 'C. Other',
      contingency: 'Contingency (unexpected costs)', pctOf: '% of A+B+C', totalInv: 'TOTAL INVESTMENT', totalInvCard: 'Total investment',
      complete: '{n} of {total} complete',
      thHow: 'How to calculate', thMonth: 'Per month', totalMonth: 'TOTAL PER MONTH', totalMonthCard: 'Total per month',
      stageHeights: 'Stage 1: {a} m, Stage 2: {b} m', pipeLengths: 'pipes: Stage 1: {a} m, Stage 2: {b} m',
      chkItem: 'Item', chkSlide: 'Used on slide', chkValue: 'Value', chkUsed: 'Used on slide {s}', entered: '{a} of {b} entered', filled: 'filled',
      prev: 'Previous slide', next: 'Next slide', prevShort: 'Prev', nextShort: 'Next', deckLabel: 'Slide controls', overview: 'Overview of all slides (O)', fsOn: 'Fullscreen (F)', fsOff: 'Exit fullscreen (F)',
      langBtn: 'Language: switch to Korean (L)', ovHead: 'All slides: choose one, or press Esc to close',
      tProjOn: 'Projector mode on', tProjOff: 'Projector mode off',
      tDraftOn: 'Draft mode: missing values highlighted', tDraftOff: 'Final mode: highlights off',
      tNotesPc: 'Speaker notes are available on a PC', tPopup: 'Allow pop-ups to open the speaker notes', tFs: 'Fullscreen is not available here',
      tLang: 'English',
      // diagram
      dgT1: '1. Water source', dgS1: 'Lower village · 1 motor pump', dgS1a: 'Lower village', dgS1b: '1 motor pump',
      dgT2: '2. Mid-mountain station', dgS2: '2 × 5,000 L tanks · 2 motor pumps', dgS2a: '2 × 5,000 L tanks', dgS2b: '2 motor pumps',
      dgT3: '3. Village at the top', dgS3: '15,000 L tank · 3 motor pumps', dgS3a: '15,000 L tank', dgS3b: '3 motor pumps',
      dgSt1: 'Stage 1: pumped uphill, across the river', dgSt1a: 'Stage 1: pumped uphill,', dgSt1b: 'across the river',
      dgSt2: 'Stage 2: pumped uphill', dgSt2a: 'Stage 2:', dgSt2b: 'pumped uphill',
      dgD1: 'distribution', dgD2: 'to households', dgRiver: 'River', dgNote: 'Schematic only, not to scale',
      dgTank: 'Water tank', dgPump: 'Motor pump', dgPipe: 'Pipeline',
      pwEdtl: 'EDTL', pwSolar: 'Solar', pwWind: 'Wind', pwOr: 'or', pwNight: 'Night, no wind',
      pwAria: 'Power for the pumps, on the same mountain: at the water source an EDTL grid line plus solar or wind power; at the mid-mountain station solar plus wind power; at the village at the top an EDTL grid line plus solar power. At night with no wind the mid-mountain station stops and the tanks keep the water flowing. Schematic only, not to scale.',
      dgAria: 'Schematic of the three-stage system: water source in the lower village with 1 motor pump, pumped across the river and uphill to the mid-mountain station with two 5,000 litre tanks and 2 motor pumps, then pumped uphill to the village at the top with a 15,000 litre tank and 3 motor pumps for distribution to households. Schematic only, not to scale.'
    },
    ko: {
      slide: '슬라이드', months: '개월', days: '일',
      exExample: '예시:', exOurs: '우리 마을:',
      ftRunning: '가동 중', ftStopped: '정지 (탱크 가득 참)',
      pumpRunning: '가동 중', pumpStandby: '대기', pumpFailed: '고장', pumpN: '펌프 {n}: {s}',
      status: '가동 {r}대, 대기 {s}대', statusFailed: ', 고장 {f}대',
      thNo: '번호', thItem: '품목', thQty: '수량', thUnit: '단가', thSub: '소계', perUnit: '{u}당',
      grpA: 'A. 설비', grpB: 'B. 토목 공사', grpC: 'C. 기타',
      contingency: '예비비 (예상치 못한 비용)', pctOf: '% (A+B+C 기준)', totalInv: '총 투자액', totalInvCard: '총 투자액',
      complete: '{total}개 중 {n}개 완료',
      thHow: '계산 방법', thMonth: '월 비용', totalMonth: '월 합계', totalMonthCard: '월 합계',
      stageHeights: '1단계: {a} m, 2단계: {b} m', pipeLengths: '배관: 1단계 {a} m, 2단계 {b} m',
      chkItem: '항목', chkSlide: '사용 슬라이드', chkValue: '값', chkUsed: '사용 슬라이드 {s}', entered: '{b}개 중 {a}개 입력', filled: '입력됨',
      prev: '이전 슬라이드', next: '다음 슬라이드', prevShort: '이전', nextShort: '다음', deckLabel: '슬라이드 조작', overview: '전체 슬라이드 보기 (O)', fsOn: '전체 화면 (F)', fsOff: '전체 화면 종료 (F)',
      langBtn: '언어: 영어로 전환 (L)', ovHead: '전체 슬라이드: 하나를 선택하거나 Esc를 눌러 닫으세요',
      tProjOn: '프로젝터 모드 켜짐', tProjOff: '프로젝터 모드 꺼짐',
      tDraftOn: '초안 모드: 빠진 값 강조', tDraftOff: '최종 모드: 강조 끔',
      tNotesPc: '발표자 노트는 PC에서 사용할 수 있습니다', tPopup: '발표자 노트를 열려면 팝업을 허용하세요', tFs: '이 환경에서는 전체 화면을 사용할 수 없습니다',
      tLang: '한국어',
      dgT1: '1. 수원', dgS1: '아랫마을 · 모터 펌프 1대', dgS1a: '아랫마을', dgS1b: '모터 펌프 1대',
      dgT2: '2. 산 중턱 중계소', dgS2: '5,000L 탱크 2개 · 모터 펌프 2대', dgS2a: '5,000L 탱크 2개', dgS2b: '모터 펌프 2대',
      dgT3: '3. 정상의 마을', dgS3: '15,000L 탱크 · 모터 펌프 3대', dgS3a: '15,000L 탱크', dgS3b: '모터 펌프 3대',
      dgSt1: '1단계: 강을 건너 오르막으로 양수', dgSt1a: '1단계: 강을 건너', dgSt1b: '오르막으로 양수',
      dgSt2: '2단계: 오르막으로 양수', dgSt2a: '2단계:', dgSt2b: '오르막으로 양수',
      dgD1: '각 가구로', dgD2: '배분', dgRiver: '강', dgNote: '개략도이며 축척과 다름',
      dgTank: '물탱크', dgPump: '모터 펌프', dgPipe: '파이프라인',
      pwEdtl: 'EDTL', pwSolar: '태양광', pwWind: '풍력', pwOr: '또는', pwNight: '밤, 바람 없음',
      pwAria: '펌프 전력 개략도: 수원에는 EDTL 전력망과 태양광 또는 풍력, 산 중턱 중계소에는 태양광과 풍력, 정상의 마을에는 EDTL 전력망과 태양광을 사용합니다. 바람 없는 밤에는 중계소가 멈추고 탱크가 물 공급을 이어갑니다. 개략도이며 축척과 다릅니다.',
      dgAria: '3단계 시스템 개략도: 아랫마을의 수원(모터 펌프 1대)에서 강을 건너 산 중턱 중계소(5,000리터 탱크 2개, 모터 펌프 2대)로 양수하고, 다시 정상의 마을(15,000리터 탱크, 모터 펌프 3대)로 양수하여 각 가구에 배분합니다. 개략도이며 축척과 다릅니다.'
    }
  };

  /* Korean names for budget rows, by row number (English comes from data.js) */
  var ITEMS_KO = {
    1: '모터 펌프: 1단계 (수원)', 2: '모터 펌프: 2단계 (산 중턱)', 3: '모터 펌프: 마을 배분용',
    4: '물탱크 5,000 L', 5: '물탱크 15,000 L', 6: '파이프: 수원 → 중계소 → 마을',
    7: '밸브, 체크 밸브, 피팅', 8: '플로트 스위치 / 수위 제어', 9: '케이블, 스위치, 제어반',
    10: 'EDTL 전력망 연결 (수원, 마을)', 11: '태양광 발전 설비 (중계소, 마을)', 12: '중계소의 풍력 발전 설비', 13: '수원의 태양광 또는 풍력 발전 설비',
    14: '펌프실 / 보호 시설 (수원, 중계소, 마을)', 15: '탱크 기초 / 받침대', 16: '강 횡단 배관', 17: '마을 배분 배관 및 수도꼭지',
    18: '자재 산 위 운반', 19: '인건비 및 설치'
  };
  var OPERATING_KO = {
    1: ['EDTL 전기 요금 (수원, 마을)', '펌프 동력(kW) × 하루 전력망 사용 시간 × 30 × EDTL kWh당 가격 (태양광·풍력 사용 시간에는 전기 요금이 없음)'],
    2: ['유지보수 및 예비 부품', 'from supplier / mechanic estimate'],
    3: ['운영자 수당', 'agreed by the village'],
    4: ['향후 펌프 교체를 위한 적립금', 'amount set aside each month']
  };
  var CHECKS_KO = [
    '마을 / 수쿠 / 지방자치단체 이름', '인구 (N)', '현재 물을 구하는 방법 + 시간', '단계별 높이 (m)',
    '단계별 배관 길이 (m)', '수원 유량', '수원의 태양광 또는 풍력', '공급업체 가격', '기부하는 한국 내 수쿠 출신 사람 수 (W)와 기부액 (C)'
  ];

  /* ---------- state ---------- */
  function readStored() { try { return global.localStorage.getItem(STORAGE_KEY); } catch (e) { return null; } }
  function store(l) { try { global.localStorage.setItem(STORAGE_KEY, l); } catch (e) { /* storage blocked */ } }
  function initialLang() {
    var p = null;
    try { p = new URLSearchParams(global.location.search).get('lang'); } catch (e) { /* old browser */ }
    if (p === 'ko' || p === 'en') { store(p); return p; }
    var s = readStored();
    return s === 'ko' ? 'ko' : 'en';
  }
  var lang = initialLang();
  root.setAttribute('lang', lang);
  root.setAttribute('data-lang', lang);

  function t(key, vars) {
    var s = (UI[lang] && UI[lang][key] !== undefined) ? UI[lang][key] : (UI.en[key] !== undefined ? UI.en[key] : key);
    if (vars) s = s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] !== undefined ? vars[k] : m; });
    return s;
  }
  function ph(text) { return lang === 'ko' && text && PH[text] ? PH[text] : text; }
  function item(no, en) { return lang === 'ko' && ITEMS_KO[no] ? ITEMS_KO[no] : en; }
  function operating(no, en, how) {
    if (lang !== 'ko' || !OPERATING_KO[no]) return { item: en, how: how };
    return { item: OPERATING_KO[no][0], how: OPERATING_KO[no][1] };
  }
  function check(i, en) { return lang === 'ko' && CHECKS_KO[i] ? CHECKS_KO[i] : en; }
  function title(id) { var p = TITLES[id]; return p ? p[lang === 'ko' ? 1 : 0] : id; }

  function formatDate(d, l) {
    return new Intl.DateTimeFormat((l || lang) === 'ko' ? 'ko-KR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
  }

  /* ---------- DOM swap ---------- */
  var nodes = null;
  function collect() {
    nodes = Array.prototype.slice.call(document.querySelectorAll('[data-i18n]'));
    nodes.forEach(function (el) { if (el._en === undefined) el._en = el.innerHTML; });
  }
  function apply() {
    if (!nodes) collect();
    nodes.forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      el.innerHTML = lang === 'ko' && KO[key] !== undefined ? KO[key] : el._en;
    });
    root.setAttribute('lang', lang);
    root.setAttribute('data-lang', lang);
  }
  /** Keys used in the page that have no Korean text (should be empty). */
  function missing() {
    if (!nodes) collect();
    return nodes.map(function (el) { return el.getAttribute('data-i18n'); }).filter(function (k) { return KO[k] === undefined; });
  }
  /** English text of an element, whatever language is showing. */
  function english(el) { return el && el._en !== undefined ? el._en : (el ? el.innerHTML : ''); }

  function set(l) {
    if (l !== 'en' && l !== 'ko') return;
    lang = l;
    store(l);
    apply();
    global.dispatchEvent(new CustomEvent('langchange', { detail: { lang: l } }));
  }

  global.I18n = {
    init: function () { collect(); if (lang !== 'en') apply(); },
    set: set,
    toggle: function () { set(lang === 'en' ? 'ko' : 'en'); return lang; },
    lang: function () { return lang; },
    t: t, ph: ph, item: item, operating: operating, check: check, title: title,
    formatDate: formatDate, missing: missing, english: english,
    hasKoItem: function (no) { return !!ITEMS_KO[no]; },
    keyCount: function () { return Object.keys(KO).length; }
  };
})(window);
