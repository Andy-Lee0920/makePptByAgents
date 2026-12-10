// 슬라이드 뷰어: data/slides.json → DOM 렌더링, 16:9 스케일링, 내비게이션
// ES 모듈로 로드되므로 전역 스코프를 오염시키지 않는다.

const DATA_URL = 'data/slides.json';
const SLIDE_WIDTH = 1920;
const SLIDE_HEIGHT = 1080;
const SWIPE_THRESHOLD = 50;
const THEMES = ['light', 'dark', 'accent'];
const FALLBACK_TYPE = 'bullets';

const REQUIRED_FIELDS = {
  cover: ['title'],
  section: ['title'],
  bullets: ['title', 'bullets'],
  'two-column': ['title', 'left', 'right'],
  image: ['src', 'alt'],
  stats: ['title', 'items'],
  quote: ['quote'],
  closing: ['title'],
  references: ['title', 'category', 'items'],
  'big-number': ['value', 'label'],
  process: ['title', 'steps'],
  chart: ['title', 'chart'],
  comparison: ['title', 'columns', 'rows'],
  split: ['title'],
  matrix: ['title', 'axes', 'quadrants'],
  cards: ['title', 'cards'],
  band: ['title', 'image'],
  tree: ['title', 'root', 'levels', 'branches'],
  equation: ['title', 'terms', 'result'],
  pillars: ['title', 'pillars', 'base'],
  roc: ['title', 'axes', 'curves'],
  'data-panels': ['title', 'panels'],
  iceberg: ['title', 'alt', 'above', 'below'],
  interview: ['title', 'image', 'quote', 'interviewee'],
  contrast: ['title', 'left', 'right'],
  'dot-groups': ['title', 'alt', 'groups', 'legend', 'summary'],
  'scenario-grid': ['title', 'colHeads', 'rowHeads', 'cells'],
};

const SUPPORTED_VERSIONS = ['1.0', '1.1', '1.2', '1.3', '1.4', '1.5', '1.6', '1.7', '1.8', '1.9', '1.10', '1.11', '1.12', '1.13', '1.14', '1.15', '1.16'];

// iceberg (v1.25): 좌표는 slide-schema.md 3.22 (캔버스 1920×1080 = SVG viewBox)
const ICEBERG_ABOVE_COUNT = 2;
const ICEBERG_LAYER_COUNT = 2;
const ICEBERG_LAYER_ITEMS = 3;
const ICEBERG_TONES = ['default', 'accent'];
const ICEBERG_LIMITS = {
  subtitle: 60, transition: 24,
  above: [['heading', 16], ['text', 26], ['example', 30]],
  layer: [['layer', 10]],
  node: [['heading', 16], ['text', 20]],
};
const ICEBERG_ART = {
  viewBox: '0 0 1920 1080',
  waterY: 620, // 캔버스 좌표 = figure 안의 수면 540 × 0.82 + 177.2
  // 아래 좌표(면·경계·점·선·화살표)는 원본 크기이고, g.iceberg__figure가 한꺼번에 줄여 배치한다.
  figureTransform: 'translate(152 177.2) scale(0.82)',
  // 면(삼각형): 'data-shade x,y x,y x,y'
  above: [
    '8 1500,540 1540,500 1640,540', '8 1452,492 1500,540 1365,540', '7 1540,500 1452,492 1505,424',
    '8 1452,492 1540,500 1500,540', '8 1205,540 1290,480 1365,540', '3 1318,372 1290,480 1248,425',
    '1 1010,470 1120,470 1060,540', '1 1105,417 1120,470 1010,470', '1 1318,372 1212,372 1330,270',
    '1 1212,372 1318,372 1248,425', '1 1120,470 1212,372 1248,425', '2 1212,372 1120,470 1105,417',
    '2 425,494 450,540 330,540', '5 905,540 975,505 1060,540', '5 975,505 1010,470 1060,540',
    '8 1540,500 1566,448 1640,540', '6 1566,448 1540,500 1505,424', '9 1388,338 1318,372 1330,270',
    '8 1402,432 1452,492 1365,540', '7 1290,480 1402,432 1365,540', '6 1402,432 1290,480 1318,372',
    '7 1388,338 1402,432 1318,372', '4 1402,432 1388,338 1446,352', '9 1402,432 1446,352 1505,424',
    '9 1452,492 1402,432 1505,424', '4 1178,505 1205,540 1060,540', '3 1120,470 1178,505 1060,540',
    '3 1178,505 1120,470 1248,425', '3 1290,480 1178,505 1248,425', '4 1178,505 1290,480 1205,540',
    '4 505,503 450,540 425,494', '3 590,540 690,484 745,540', '2 632,449 690,484 590,540',
    '3 690,484 632,449 760,418', '5 975,505 905,446 1010,470', '5 905,446 975,505 905,540',
    '3 450,540 548,512 590,540', '2 505,503 548,512 450,540', '4 548,512 632,449 590,540',
    '2 548,512 505,503 632,449', '4 868,502 905,540 745,540', '4 868,502 905,446 905,540',
    '2 868,502 838,459 905,446', '7 782,476 868,502 745,540', '7 868,502 782,476 838,459',
    '7 838,459 782,476 760,418', '2 782,476 690,484 760,418', '2 690,484 782,476 745,540',
  ],
  below: [
    // 위층(층 경계 위)
    '5 1190,716 1040,692 1170,650', '1 478,622 450,540 590,540', '3 392,632 478,622 418,726',
    '4 450,540 392,632 330,540', '2 392,632 450,540 478,622', '5 478,622 590,716 418,726',
    '4 1530,610 1500,540 1640,540', '6 1622,618 1530,610 1640,540', '7 1530,610 1622,618 1556,706',
    '7 1455,722 1530,610 1556,706', '3 1300,622 1205,540 1365,540', '3 1205,540 1300,622 1170,650',
    '5 1190,716 1300,622 1330,748', '5 1300,622 1190,716 1170,650', '2 1040,692 1085,615 1170,650',
    '2 1205,540 1085,615 1060,540', '2 1085,615 1205,540 1170,650', '1 612,612 478,622 590,540',
    '5 612,612 590,716 478,622', '1 745,540 612,612 590,540', '2 905,540 820,628 745,540',
    '2 740,742 820,628 880,728', '4 1500,540 1420,640 1365,540', '4 1530,610 1420,640 1500,540',
    '6 1420,640 1530,610 1455,722', '3 1420,640 1300,622 1365,540', '6 1420,640 1455,722 1330,748',
    '4 1300,622 1420,640 1330,748', '1 700,655 612,612 745,540', '6 700,655 820,628 740,742',
    '2 820,628 700,655 745,540', '5 590,716 700,655 740,742', '4 612,612 700,655 590,716',
    '2 820,628 940,640 880,728', '1 940,640 820,628 905,540', '4 940,640 1040,692 880,728',
    '2 940,640 905,540 1060,540', '3 1085,615 940,640 1060,540', '3 940,640 1085,615 1040,692',
    // 아래층
    '10 1522,800 1455,722 1556,706', '8 620,812 740,742 745,822', '5 740,742 620,812 590,716',
    '6 860,800 850,900 745,822', '7 740,742 860,800 745,822', '8 532,804 620,812 606,914',
    '8 590,716 532,804 418,726', '6 620,812 532,804 590,716', '8 1000,900 930,975 850,900',
    '9 930,975 838,1012 850,900', '10 838,1012 930,975 938,1066', '12 930,975 1080,1022 938,1066',
    '5 850,900 730,905 745,822', '7 730,905 620,812 745,822', '9 620,812 730,905 606,914',
    '11 1290,890 1300,958 1205,972', '8 1235,815 1290,890 1205,972', '12 1300,958 1290,890 1446,884',
    '12 1120,925 1235,815 1205,972', '12 1080,1022 1120,925 1205,972', '5 880,728 860,800 740,742',
    '9 985,800 1000,900 850,900', '9 860,800 985,800 850,900', '7 880,728 985,800 860,800',
    '8 985,800 880,728 1040,692', '11 838,1012 742,990 850,900', '10 742,990 730,905 850,900',
    '9 730,905 742,990 606,914', '11 1290,890 1375,800 1446,884', '11 1375,800 1522,800 1446,884',
    '10 1522,800 1375,800 1455,722', '7 1375,800 1290,890 1235,815', '10 1120,925 1060,960 1000,900',
    '10 1060,960 1120,925 1080,1022', '10 1060,960 930,975 1000,900', '11 930,975 1060,960 1080,1022',
    '9 1110,810 1190,716 1235,815', '10 1120,925 1110,810 1235,815', '6 1190,716 1110,810 1040,692',
    '6 1110,810 985,800 1040,692', '7 1110,810 1120,925 1000,900', '7 985,800 1110,810 1000,900',
    '7 1375,800 1330,748 1455,722', '8 1190,716 1330,748 1235,815', '6 1330,748 1375,800 1235,815',
  ],
  divider: '1556,706 1455,722 1330,748 1190,716 1040,692 880,728 740,742 590,716 418,726',
  // 항목 점(data-size="m"): 위층 0~2, 아래층 3~5
  items: [
    [640, 640], [960, 585], [1360, 625],
    [775, 815], [1020, 745], [1285, 800],
  ],
  // 장식 점: data-size(s 작은 점 · k 주요 점)별 id → 중심
  points: {
    s: {
      a: [432, 622], b: [512, 690], c: [782, 570], e: [1140, 655], f: [1185, 575], g: [1545, 592], h: [1505, 722],
      i: [565, 811], j: [890, 744], l: [1462, 792], m: [668, 925], p: [1290, 915], r: [1020, 885],
    },
    k: {
      d: [838, 690], k: [1145, 735], n: [880, 935], o: [1142, 898], q: [945, 1005],
    },
  },
  // 연결선: 두 글자 = 양 끝(숫자 = items 번호, 문자 = points id)
  links: '0a 0c ab bi i3 im c1 cd 1f fe f2 2g gh hl dj d3 3j j4 4k ek k5 5l ko mn nr ro op nq rq oq',
  dotRadius: { s: 2.6, k: 4, m: 6 },
  glowRadius: { s: 13, k: 20, m: 30 },
  arrow: 'M880,365 Q960,245 1137,203',
  arrowhead: '1155,199 1139,212 1135,194',
  // 그라데이션 정지점 [data-stop, 위치] (색은 CSS stop-color가 지정)
  stops: {
    sea: [['top', 0], ['middle', 0.5], ['bottom', 1]],
    glow: [['glow-core', 0], ['glow-mid', 0.35], ['glow-edge', 1]],
  },
};

// dot-groups (v1.22): 점 하나 = 항목 하나. 3.25 · 6절
const DOTGROUPS_RANGE = { min: 2, max: 3 };
const DOTGROUPS_FACTS_RANGE = { min: 1, max: 2 };
const DOTGROUPS_MAX_DOTS = 300;
const DOTGROUPS_MAX_CAVEAT_LINES = 2;
const DOTGROUPS_LEGEND_KINDS = ['unit', 'hit', 'miss']; // DOM 순서 = data-kind 값
const DOTGROUPS_DOT = { rows: 10, radius: 9.5, pitch: 25 }; // px, 모든 그룹 공통

// scenario-grid (v1.26): 문장 머리글 2×2 + 결론 띠. 3.26 · 6절
const SGRID_SIZE = 2; // 행·열 수
const SGRID_TONES = ['good', 'bad'];
const SGRID_HEAD_LIMIT = 14;
const SGRID_CELL_LIMITS = [['name', 16], ['text', 30], ['result', 16]]; // 순서 = 칸 안 DOM 순서
const SGRID_CONCLUSION_LIMITS = [['text', 45], ['note', 30]];

// data-panels (v1.9): 좌우 데이터 패널 2개 + 선택적 연결 배지
const DPANEL_COUNT = 2;
const DPANEL_TONES = ['primary', 'secondary']; // 패널 순서대로 기본값
const DPANEL_STATS_RANGE = { min: 0, max: 3 };
const DPANEL_LIMITS = { statValue: 8, statLabel: 16, message: 40, chartTitle: 24, fieldsLabel: 8, fieldsText: 80 };
const DPANEL_LINK_LIMITS = { value: 6, label: 10, note: 30 };
const DPANEL_IMAGE_PATTERN = /^assets\/images\//;

// interview (v1.13): 왼쪽 사진 + 오른쪽 본문. 3.23 · 4절 · 6절
const INTERVIEW_INSIGHTS_RANGE = { min: 0, max: 2 };
const INTERVIEW_LIMITS = {
  title: 40, quote: 90, interviewee: 30, implication: 60,
  insight: [['heading', 16], ['text', 50]],
};
const INTERVIEW_IMAGE_PATTERN = /^assets\/images\//;

// contrast (v1.14): 왼쪽 '떠나는 것' vs 오른쪽 '남는 것'. 3.24 · 4절 · 6절
const CONTRAST_SIDES = ['left', 'right']; // DOM 순서 = data-side 값
const CONTRAST_MAX_LINES = 3;
const CONTRAST_MAX_STATS = 3;
const CONTRAST_HEADLINE_MAX_LINES = 2;
const CONTRAST_MAX_IMAGES = 2; // v1.16: image 배열 최대 길이
const CONTRAST_FITS = ['cover', 'contain']; // v1.16: 첫 값이 기본
const CONTRAST_LIMITS = {
  side: [['label', 10], ['headline', 16]],
  line: 30,
  stat: [['value', 8], ['label', 16]],
};

// roc (v1.8): references/roc_slide_9pg.html 좌표계 그대로
const ROC = {
  viewBox: '0 0 760 730',
  plot: { left: 110, right: 710, top: 40, bottom: 640, size: 600 },
  chanceLabel: { at: 0.8, dy: 27, angle: -45 }, // (590, 187)
  ticks: { xLabelY: 670, yLabelX: 94, yLabelDy: 6 },
  axisTitles: { x: [410, 708], y: [36, 340] },
  markerRadius: { filled: 9, hollow: 7 },
  note: { firstItem: 32, itemGap: 60, lineGap: 26, indent: 96 }, // heading 424 → 456/482, 516/542
  leader: { top: [4, -30], side: [-6, -36] }, // (354,394), (344,480)
};
const ROC_TICKS = [0, 0.2, 0.4, 0.6, 0.8, 1];
const ROC_STYLES = ['alt', 'lead', 'dim']; // 첫 값이 기본
const ROC_DRAW_ORDER = ['dim', 'alt', 'lead'];
const ROC_MARKER_STYLES = ['filled', 'hollow'];
const ROC_CURVES_RANGE = { min: 1, max: 4 };
const ROC_TAKEAWAYS_RANGE = { min: 1, max: 3 };
const ROC_LIMITS = { title: 50, axis: 40, name: 20, desc: 30, line: 20, lines: 2, takeaway: 60 };
// 공통 필드 글자 수 한도의 타입별 예외
const COMMON_LIMIT_OVERRIDES = { roc: { kicker: 60, source: 160 }, 'data-panels': { source: 160 }, 'dot-groups': { source: 180 } };

// process 레이아웃 (v1.7): 허용값. 없으면 기본(가로 흐름)
const PROCESS_LAYOUTS = ['stairs', 'comparison'];
// process comparison (v1.18): sections [AS-IS, TO-BE]
const REDESIGN_SECTIONS = 2;
const REDESIGN_VARIANTS = ['as-is', 'to-be'];
const REDESIGN_STEPS_RANGE = { min: 3, max: 5 };
const REDESIGN_LIMITS = { label: 8, title: 24, step: 12, caption: 40, stepLabel: 12, ai: 28, human: 24 };
const REDESIGN_ROLES = [['ai', 'AI'], ['human', '사람']];
const REDESIGN_FLOW_ARROW = '→';
// 순환 화살표 기하(캔버스 px). 색·굵기는 CSS(.redesign__loop-path, .redesign__loop marker path)가 지정한다.
const REDESIGN_LOOP = { arrowSize: 16, arrowGap: 4, radius: 16, minDrop: 24, bottomPad: 12 };

// equation (v1.7): term (op term)… = result
const EQUATION_TERMS_RANGE = { min: 2, max: 3 };
const EQUATION_DEFAULT_OP = '×';
const EQUATION_EQUALS = '=';
const EQUATION_LIMITS = { label: 12, text: 40, caption: 60, operator: 2 };

// pillars (v1.7): 기둥 2~3개 + 받침대
const PILLARS_RANGE = { min: 2, max: 3 };
const PILLAR_TONES = ['default', 'accent', 'muted'];
const PILLAR_FIELDS = ['label', 'value', 'title', 'text'];
const PILLAR_LIMITS = { label: 16, value: 8, title: 20, text: 50, caption: 60 };

// tree (v1.6): 질문 2단계 × 갈래 2개 → 결과 4개
const TREE_ARITY = 2;
const TREE_TONES = ['default', 'accent', 'muted', 'danger'];
const TREE_LEVEL_KEYS = ['0', '1'];
const TREE_HEAD_ROOT = 'root';
const TREE_HEAD_LEAF = 'leaf';
const TREE_LIMITS = { root: 12, question: 20, signal: 30, label: 10, leaf: 14, caption: 60 };
// 연결선 기하(캔버스 px). 색·굵기는 CSS(.tree__line, .tree__arrow-head)가 지정한다.
const TREE_LINE = { arrowSize: 16, arrowGap: 4 };

// 배경 사진 (v1.5): 허용 타입, overlay 허용값(첫 값이 기본값)
const BACKGROUND_TYPES = ['stats', 'big-number', 'quote', 'cards', 'process', 'bullets', 'pillars'];
const BACKGROUND_OVERLAYS = ['dark', 'light'];
const BACKGROUND_MAX_BULLETS = 4;
const BACKGROUND_ATTRS = ['hasBg', 'overlay'];

// split 이미지 비율 (v1.5): 첫 값이 기본값
const SPLIT_IMAGE_RATIOS = ['1/2', '1/3', '2/3'];
const SPLIT_WIDE_IMAGE_LIMITS = { ratio: '2/3', bullets: 2, body: 80 };

// cards (v1.5)
const CARD_TONES = ['default', 'accent', 'muted', 'danger'];
const CARDS_RANGE = { min: 2, max: 4 };
const CARD_LIMITS = {
  plain: { text: 60, bullets: 3 },
  image: { text: 40, bullets: 2 },
  label: 16,
  title: 24,
  value: 8,
  bullet: 30,
};

// band (v1.5)
const BAND_ITEMS_RANGE = { min: 2, max: 4 };
const BAND_LIMITS = { heading: 16, text: 50, value: 8, bullets: 3, bullet: 50, body: 100, titleRecommended: 32 };

// 단계 진행 표시줄 (v1.4)
const NO_STEPBAR_TYPES = ['cover', 'section', 'closing', 'quote'];
const MAX_META_STEPS = 6;
const META_STEP_MAX_LENGTH = 8;

// matrix (v1.4): DOM 순서 = 2×2 그리드 자연 배치 순서(좌→우, 위→아래)
const MATRIX_POSITIONS = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
const MATRIX_TONES = ['default', 'accent', 'muted', 'danger'];
const MATRIX_MAX_ITEMS = 4;

// two-column 컬럼 tone · comparison 셀 표시 (v1.4)
const COLUMN_TONES = ['default', 'accent', 'danger'];
const COMPARISON_MARKS = ['good', 'bad', 'warn'];
const COMPARISON_WIDE_COLUMNS = 4; // 이 열 수 이상이면 셀 글자 제한이 줄어든다
const COMPARISON_CELL_LIMIT = { normal: 32, wide: 20 };
// comparison 레이아웃 (v1.17): 허용값. 없으면 기본(표)
const COMPARISON_LAYOUTS = ['roadmap'];
const ROADMAP_COLUMNS_RANGE = { min: 3, max: 4 };
const ROADMAP_ROWS_RANGE = { min: 2, max: 5 };
const ROADMAP_CELL_LIMIT = { normal: 40, wide: 26 }; // 열 3개 / 4개

// cover 대표 이미지 (v1.3): 허용값 목록, 첫 값이 기본값
const COVER_IMAGE_STYLES = ['full', 'split'];
const COVER_OVERLAYS = ['dark', 'light', 'none'];
const COVER_FOCUSES = ['center', 'left', 'right', 'top', 'bottom'];
const COVER_IMAGE_TITLE_RECOMMENDED = 24;
const COVER_IMAGE_ATTRS = ['hasImage', 'imageStyle', 'overlay'];

// 공통 필드 kicker를 렌더링하지 않는 타입 (quote의 source는 인용 출처이므로 공통 source에서도 제외)
const NO_KICKER_TYPES = ['cover', 'quote'];
const NO_COMMON_SOURCE_TYPES = ['quote'];
const KICKER_FALLBACK_CONTAINER = '.split__text';
const LOCAL_ASSET_PATTERN = /^assets\//;

// 4절 분량 제한 (개수 범위)
const COUNT_LIMITS = {
  'dot-groups': { field: 'groups', ...DOTGROUPS_RANGE },
  process: { field: 'steps', min: 3, max: 5 },
  comparison: { field: 'columns', min: 2, max: 5 },
  matrix: { field: 'quadrants', min: 1, max: 4 },
};
const CHART_DATA_RANGE = { min: 2, max: 8 };
const COMPARISON_ROWS_RANGE = { min: 2, max: 6 };
const SPLIT_MAX_BULLETS = 4;

// 4절 분량 제한 (글자 수): [필드 경로, 최대 길이]
const TEXT_LIMITS = {
  common: [['kicker', 20], ['source', 80]],
  'big-number': [['value', 10], ['label', 40], ['context', 60]],
  chart: [['caption', 60]],
  split: [['body', 120]],
  matrix: [['caption', 60]],
  process: [['caption', 60]],
  equation: [['caption', EQUATION_LIMITS.caption]],
  pillars: [['caption', PILLAR_LIMITS.caption]],
  iceberg: [['subtitle', ICEBERG_LIMITS.subtitle], ['transition', ICEBERG_LIMITS.transition]],
  interview: [
    ['title', INTERVIEW_LIMITS.title], ['quote', INTERVIEW_LIMITS.quote],
    ['interviewee', INTERVIEW_LIMITS.interviewee], ['implication', INTERVIEW_LIMITS.implication],
  ],
};

// stepbar · 공통 source를 캔버스 기본 위치(첫 자식 / 마지막 자식) 대신 둘 곳 (6절 DOM 순서)
const STEPBAR_AFTER = { interview: ':scope > .interview__media' };
const SOURCE_CONTAINER = { interview: ':scope > .interview__body' };

// 차트 SVG 좌표계 (CSS가 실제 표시 크기를 결정한다)
const CHART = {
  width: 1600,
  height: 640,
  padTop: 80,      // 단위 표기 + 값 레이블 공간
  padBottom: 72,   // 카테고리 레이블 공간
  padX: 40,
  headroom: 1.15,  // 최대값 대비 상단 여유
  barRatio: 0.56,  // 슬롯 대비 막대 폭
  maxBarWidth: 180,
  valueGap: 16,
  labelGap: 44,
  pointRadius: 10,
};
const SVG_NS = 'http://www.w3.org/2000/svg';
const CHART_KINDS = ['bar', 'line'];
const REFERENCE_ITEM_FIELDS = ['publisher', 'title', 'url'];
const MAX_REFERENCE_ITEMS = 6;
const SAFE_URL_PROTOCOLS = ['http:', 'https:'];
const META_SEPARATOR = ' · ';

const REFERENCE_CATEGORY_LABELS = {
  article: '기사',
  official: '공식 자료',
  report: '보고서·PDF',
  paper: '논문',
  other: '기타',
  image: '이미지',
};

const state = {
  slides: [],      // 정규화된 슬라이드 데이터
  elements: [],    // .slide 요소
  steps: [],       // meta.steps (진행 표시줄 단계 이름)
  current: 0,
  printing: false,
  notesWindow: null,
};

const dom = {
  deck: document.querySelector('.deck'),
  prev: document.querySelector('.nav__button--prev'),
  next: document.querySelector('.nav__button--next'),
  progress: document.querySelector('.progress'),
  progressBar: document.querySelector('.progress__bar'),
  pageNumber: document.querySelector('.page-number'),
};

/* ------------------------------------------------------------------ */
/* DOM 헬퍼                                                            */
/* ------------------------------------------------------------------ */

function el(tag, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}

// 줄바꿈(\n)을 <br> 요소로 변환하며 텍스트를 추가한다.
function appendLines(parent, text) {
  text.split('\n').forEach((line, i) => {
    if (i > 0) parent.appendChild(document.createElement('br'));
    if (line) parent.appendChild(document.createTextNode(line));
  });
}

// **굵게** → <strong>, \n → <br>. 그 외 모든 텍스트는 텍스트 노드로만 삽입한다.
function appendRichText(parent, value) {
  const text = value == null ? '' : String(value);
  const pattern = /\*\*(.+?)\*\*/gs;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    appendLines(parent, text.slice(last, match.index));
    const strong = document.createElement('strong');
    appendLines(strong, match[1]);
    parent.appendChild(strong);
    last = match.index + match[0].length;
  }
  appendLines(parent, text.slice(last));
  return parent;
}

function textEl(tag, className, value) {
  return appendRichText(el(tag, className), value);
}

function appendIf(parent, value, factory) {
  if (value != null && value !== '') parent.appendChild(factory(value));
}

/* ------------------------------------------------------------------ */
/* 공통 조각                                                           */
/* ------------------------------------------------------------------ */

function titleEl(value, level = 'h2') {
  return textEl(level, 'slide__title', value);
}

function subtitleEl(value) {
  return textEl('p', 'slide__subtitle', value);
}

function metaEl(value) {
  return textEl('p', 'slide__meta', value);
}

function bodyEl() {
  return el('div', 'slide__body');
}

function bulletItemEl(item) {
  const li = el('li');
  if (item && typeof item === 'object') {
    appendRichText(li, item.text);
    if (Array.isArray(item.sub) && item.sub.length) {
      const sub = el('ul', 'slide__subbullets');
      item.sub.forEach((s) => sub.appendChild(textEl('li', '', s)));
      li.appendChild(sub);
    }
  } else {
    appendRichText(li, item);
  }
  return li;
}

function bulletListEl(items) {
  const ul = el('ul', 'slide__bullets');
  (Array.isArray(items) ? items : []).forEach((item) => ul.appendChild(bulletItemEl(item)));
  return ul;
}

function columnEl(column) {
  const col = el('div', 'slide__column');
  const data = column && typeof column === 'object' ? column : { body: column };
  const tone = pickAllowed(data.tone, COLUMN_TONES);
  if (tone !== 'default') col.dataset.tone = tone;
  appendIf(col, data.heading, (v) => textEl('h3', 'slide__column-heading', v));
  if (Array.isArray(data.bullets)) col.appendChild(bulletListEl(data.bullets));
  appendIf(col, data.body, (v) => textEl('p', '', v));
  return col;
}

/* ------------------------------------------------------------------ */
/* 타입별 렌더러: (slide 데이터, .slide 요소) → 자식 추가                */
/* ------------------------------------------------------------------ */

// 허용값이 아니면 기본값(목록의 첫 값)을 쓴다.
function pickAllowed(value, allowed) {
  return allowed.includes(value) ? value : allowed[0];
}

// src가 있는 image 객체만 유효한 대표 이미지로 본다.
function coverImageData(data) {
  const image = data.image && typeof data.image === 'object' ? data.image : null;
  return image && !isMissing(image.src) ? image : null;
}

// 이미지 로드 실패 시 이미지 관련 속성을 지워 텍스트 표지로 되돌린다.
function fallbackToTextCover(root, media) {
  COVER_IMAGE_ATTRS.forEach((key) => delete root.dataset[key]);
  media.hidden = true;
}

function coverImageEl(image, slideId, onError) {
  warnIfNotLocalAsset(image.src, slideId);
  const img = el('img', 'cover__image');
  img.addEventListener('error', () => {
    console.warn(`[slides] 이미지를 불러오지 못했습니다: ${image.src} (slide: ${slideId})`);
    onError();
  });
  img.alt = image.alt == null ? '' : String(image.alt);
  img.dataset.focus = pickAllowed(image.focus, COVER_FOCUSES);
  img.decoding = 'async';
  img.loading = 'eager';
  img.setAttribute('fetchpriority', 'high');
  img.src = String(image.src);
  return img;
}

function coverMediaEl(image, data, root) {
  const media = el('div', 'cover__media');
  media.appendChild(coverImageEl(image, data.id, () => fallbackToTextCover(root, media)));
  const overlay = el('div', 'cover__overlay');
  overlay.setAttribute('aria-hidden', 'true');
  media.appendChild(overlay);
  appendIf(media, image.credit, creditEl);
  return media;
}

// cover 로고 (v1.10 객체 / v1.11 최대 2개 배열): src가 있는 항목만 표시
const COVER_LOGO_MAX = 2;

function isLogoItem(item) {
  return typeof item === 'object' && item !== null && !Array.isArray(item) && !isMissing(item.src);
}

function coverLogoData(data) {
  const logo = data.logo;
  if (Array.isArray(logo)) {
    const items = logo.slice(0, COVER_LOGO_MAX).filter(isLogoItem);
    return items.length ? items : null;
  }
  return isLogoItem(logo) ? logo : null;
}

function coverLogosEl(logo, slideId) {
  if (!Array.isArray(logo)) return coverLogoEl(logo, slideId);
  const wrap = el('div', 'cover__logos');
  wrap.dataset.count = String(logo.length);
  logo.forEach((item) => wrap.appendChild(coverLogoEl(item, slideId)));
  return wrap;
}

function coverLogoEl(logo, slideId) {
  warnIfNotLocalAsset(logo.src, slideId);
  const img = el('img', 'cover__logo');
  img.addEventListener('error', () => {
    console.warn(`[slides] 로고를 불러오지 못했습니다: ${logo.src} (slide: ${slideId})`);
    img.remove();
  });
  img.alt = logo.alt == null ? '' : String(logo.alt);
  img.decoding = 'async';
  img.src = String(logo.src);
  return img;
}

function renderCover(data, root) {
  const image = coverImageData(data);
  if (image) {
    root.dataset.hasImage = '';
    root.dataset.imageStyle = pickAllowed(data.imageStyle, COVER_IMAGE_STYLES);
    root.dataset.overlay = pickAllowed(data.overlay, COVER_OVERLAYS);
    root.appendChild(coverMediaEl(image, data, root));
  }
  appendIf(root, coverLogoData(data), (logo) => coverLogosEl(logo, data.id));
  root.appendChild(titleEl(data.title, 'h1'));
  appendIf(root, data.subtitle, subtitleEl);
  appendIf(root, data.presenter, metaEl);
}

function renderSection(data, root) {
  appendIf(root, data.number, (v) => textEl('p', 'slide__number', v));
  root.appendChild(titleEl(data.title));
  appendIf(root, data.subtitle, subtitleEl);
}

function renderBullets(data, root) {
  appendIf(root, data.title, titleEl);
  const body = bodyEl();
  if (Array.isArray(data.bullets)) body.appendChild(bulletListEl(data.bullets));
  appendIf(body, data.body, (v) => textEl('p', '', v));
  root.appendChild(body);
}

function renderTwoColumn(data, root) {
  root.appendChild(titleEl(data.title));
  const body = bodyEl();
  const columns = el('div', 'slide__columns');
  columns.appendChild(columnEl(data.left));
  columns.appendChild(columnEl(data.right));
  body.appendChild(columns);
  root.appendChild(body);
}

// 로컬 assets/ 경로가 아니면 경고만 하고 렌더링은 계속한다.
function warnIfNotLocalAsset(src, slideId) {
  const value = src == null ? '' : String(src);
  if (!LOCAL_ASSET_PATTERN.test(value) || value.includes('..')) {
    console.warn(`[slides] (${slideId}): 이미지 src는 assets/ 아래 로컬 상대 경로여야 합니다: "${value}"`);
  }
}

function imageEl(src, alt, slideId, fit) {
  warnIfNotLocalAsset(src, slideId);
  const img = el('img', 'slide__image');
  img.src = src ?? '';
  img.alt = alt ?? '';
  img.decoding = 'async';
  img.dataset.fit = fit;
  img.addEventListener('error', () => {
    console.warn(`[slides] 이미지를 불러오지 못했습니다: ${src} (slide: ${slideId})`);
  });
  return img;
}

function creditEl(value) {
  return textEl('p', 'slide__credit', value);
}

// data-focus를 갖는 사진 요소 (background · cards · band 공용). onError는 선택.
function focusImageEl(image, className, slideId, onError) {
  warnIfNotLocalAsset(image.src, slideId);
  const img = el('img', className);
  img.addEventListener('error', () => {
    console.warn(`[slides] 이미지를 불러오지 못했습니다: ${image.src} (slide: ${slideId})`);
    onError?.();
  });
  img.alt = image.alt == null ? '' : String(image.alt);
  img.dataset.focus = pickAllowed(image.focus, COVER_FOCUSES);
  img.decoding = 'async';
  img.src = String(image.src);
  return img;
}

// 컨테이너 > img + credit
function mediaEl(className, imageClass, image, slideId, onError) {
  const media = el('div', className);
  media.appendChild(focusImageEl(image, imageClass, slideId, onError));
  appendIf(media, image.credit, creditEl);
  return media;
}

// src가 있는 image 객체만 유효한 사진으로 본다.
function validImage(image) {
  return image && typeof image === 'object' && !Array.isArray(image) && !isMissing(image.src) ? image : null;
}

function renderImage(data, root) {
  appendIf(root, data.title, titleEl);
  const body = bodyEl();
  const figure = el('figure', 'slide__figure');
  figure.appendChild(imageEl(data.src, data.alt, data.id, data.fit === 'cover' ? 'cover' : 'contain'));
  appendIf(figure, data.caption, (v) => textEl('figcaption', 'slide__caption', v));
  appendIf(figure, data.credit, creditEl);
  body.appendChild(figure);
  root.appendChild(body);
}

function renderStats(data, root) {
  root.appendChild(titleEl(data.title));
  const body = bodyEl();
  const stats = el('div', 'slide__stats');
  (Array.isArray(data.items) ? data.items : []).forEach((item) => {
    const stat = el('div', 'stat');
    stat.appendChild(textEl('p', 'stat__value', item?.value));
    stat.appendChild(textEl('p', 'stat__label', item?.label));
    stats.appendChild(stat);
  });
  body.appendChild(stats);
  root.appendChild(body);
}

function renderQuote(data, root) {
  const body = bodyEl();
  body.appendChild(textEl('blockquote', 'slide__quote', data.quote));
  appendIf(body, data.source, (v) => textEl('p', 'slide__quote-source', v));
  root.appendChild(body);
}

function renderClosing(data, root) {
  root.appendChild(titleEl(data.title));
  appendIf(root, data.subtitle, subtitleEl);
  appendIf(root, data.contact, metaEl);
}

/* references 전용 조각 ------------------------------------------------ */

function categoryLabel(category) {
  return REFERENCE_CATEGORY_LABELS[category] ?? REFERENCE_CATEGORY_LABELS.other;
}

// http(s) URL만 허용한다. 그 외(javascript:, data:, 상대 경로 등)는 null.
function safeHttpUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value.trim());
    return SAFE_URL_PROTOCOLS.includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function referenceMetaText(item) {
  const parts = [item.publisher, item.date, item.ref];
  if (!isMissing(item.usedIn)) parts.push(`슬라이드 ${item.usedIn}`);
  return parts
    .filter((v) => !isMissing(v))
    .map((v) => String(v).trim())
    .join(META_SEPARATOR);
}

function referenceUrlEl(rawUrl, slideId) {
  const text = rawUrl == null ? '' : String(rawUrl);
  const href = safeHttpUrl(text);
  if (!href) {
    if (text) console.warn(`[slides] (${slideId}): 허용되지 않은 URL — 링크 없이 텍스트로 표시합니다: ${text}`);
    const span = el('span', 'reference__url');
    span.textContent = text;
    return span;
  }
  const a = el('a', 'reference__url');
  a.href = href;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.textContent = text;
  return a;
}

function referenceItemEl(item, slideId) {
  const data = item && typeof item === 'object' ? item : {};
  const li = el('li', 'reference');
  const meta = referenceMetaText(data);
  if (meta) {
    const p = el('p', 'reference__meta');
    p.textContent = meta;
    li.appendChild(p);
  }
  const title = el('p', 'reference__title');
  title.textContent = data.title == null ? '' : String(data.title);
  li.appendChild(title);
  if (!isMissing(data.url)) li.appendChild(referenceUrlEl(data.url, slideId));
  return li;
}

function renderReferences(data, root) {
  root.dataset.category = REFERENCE_CATEGORY_LABELS[data.category] ? data.category : 'other';
  root.appendChild(titleEl(data.title));
  const category = el('p', 'slide__category');
  category.textContent = categoryLabel(data.category);
  root.appendChild(category);
  appendIf(root, data.subtitle, subtitleEl);
  const body = bodyEl();
  const list = el('ol', 'slide__references');
  (Array.isArray(data.items) ? data.items : []).forEach((item) => list.appendChild(referenceItemEl(item, data.id)));
  body.appendChild(list);
  root.appendChild(body);
}

/* big-number · process ------------------------------------------------ */

function renderBigNumber(data, root) {
  appendIf(root, data.title, titleEl);
  const body = bodyEl();
  const wrap = el('div', 'slide__bignumber');
  wrap.appendChild(textEl('p', 'bignumber__value', data.value));
  wrap.appendChild(textEl('p', 'bignumber__label', data.label));
  appendIf(wrap, data.context, (v) => textEl('p', 'bignumber__context', v));
  body.appendChild(wrap);
  root.appendChild(body);
}

function stepEl(step, index) {
  const data = step && typeof step === 'object' ? step : { label: step };
  const li = el('li', 'step');
  const indexEl = el('span', 'step__index');
  indexEl.textContent = String(index + 1).padStart(2, '0');
  li.appendChild(indexEl);
  li.appendChild(textEl('p', 'step__label', data.label));
  appendIf(li, data.text, (v) => textEl('p', 'step__text', v));
  return li;
}

// 관문: 해당 단계 바로 다음 형제 li. 마지막 단계의 gate는 그리지 않는다(검증에서 경고).
function stepGateEl(text) {
  const li = textEl('li', 'step__gate', text);
  li.setAttribute('aria-label', `관문: ${text.replace(/\*\*/g, '')}`);
  return li;
}

function stepGate(step) {
  return step && typeof step === 'object' && !isMissing(step.gate) ? String(step.gate) : null;
}

// layout "stairs"(v1.7): 슬라이드에 data-layout, 각 li.step에 data-level(0부터). 높이 배치는 CSS가 담당.
function processLayout(data) {
  return PROCESS_LAYOUTS.includes(data.layout) ? data.layout : null;
}

function renderProcess(data, root) {
  const layout = processLayout(data);
  if (layout === 'comparison') {
    renderProcessComparison(data, root);
    return;
  }
  const steps = Array.isArray(data.steps) ? data.steps : [];
  root.dataset.count = String(steps.length);
  if (layout) root.dataset.layout = layout;
  root.appendChild(titleEl(data.title));
  const body = bodyEl();
  const list = el('ol', 'slide__process');
  let gates = 0;
  steps.forEach((step, i) => {
    const item = stepEl(step, i);
    if (layout) item.dataset.level = String(i);
    list.appendChild(item);
    const gate = stepGate(step);
    if (gate && i < steps.length - 1) {
      list.appendChild(stepGateEl(gate));
      gates += 1;
    }
  });
  if (gates) root.dataset.gates = String(gates);
  body.appendChild(list);
  appendIf(body, data.caption, (v) => textEl('p', 'slide__caption', v));
  root.appendChild(body);
}

/* process comparison (v1.18): AS-IS 흐름 → 구분선 → TO-BE 카드 + 순환 화살표 ---- */

function redesignArray(value) {
  return Array.isArray(value) ? value : [];
}

function redesignSections(data) {
  const sections = Array.isArray(data.sections) ? data.sections : [];
  return REDESIGN_VARIANTS.map((_, i) => objectOr(sections[i]));
}

function redesignHeadEl(section) {
  const head = el('div', 'redesign__head');
  appendIf(head, section.label, (v) => textEl('span', 'redesign__label', v));
  appendIf(head, section.title, (v) => textEl('h3', 'redesign__title', v));
  return head;
}

function redesignFlowArrowEl() {
  const li = el('li', 'redesign__flow-arrow');
  li.setAttribute('aria-hidden', 'true');
  li.textContent = REDESIGN_FLOW_ARROW;
  return li;
}

// 항목 사이에 화살표 li를 끼운 ol. data-count는 단계 수(화살표 제외).
function redesignStepsEl(items, stepFactory) {
  const list = el('ol', 'redesign__steps');
  list.dataset.count = String(items.length);
  items.forEach((item, i) => {
    if (i > 0) list.appendChild(redesignFlowArrowEl());
    list.appendChild(stepFactory(item, i));
  });
  return list;
}

function redesignAsIsStepEl(step) {
  const li = el('li', 'redesign__step');
  li.appendChild(textEl('span', 'redesign__step-label', step == null ? '' : String(step)));
  return li;
}

function redesignRoleEl(role, tag, text) {
  const node = el('div', 'redesign__role');
  node.dataset.role = role;
  const tagEl = el('span', 'redesign__role-tag');
  tagEl.textContent = tag;
  node.appendChild(tagEl);
  node.appendChild(textEl('p', 'redesign__role-text', text ?? ''));
  return node;
}

function redesignToBeStepEl(step, index) {
  const data = objectOr(step);
  const li = el('li', 'redesign__step');
  li.dataset.index = String(index);
  li.appendChild(textEl('p', 'redesign__step-label', data.label ?? ''));
  REDESIGN_ROLES.forEach(([role, tag]) => li.appendChild(redesignRoleEl(role, tag, data[role])));
  return li;
}

function redesignSectionEl(section, variant) {
  const node = el('section', 'redesign__section');
  node.dataset.variant = variant;
  node.appendChild(redesignHeadEl(section));
  return node;
}

function redesignAsIsEl(section) {
  const node = redesignSectionEl(section, 'as-is');
  node.appendChild(redesignStepsEl(redesignArray(section.steps), redesignAsIsStepEl));
  appendIf(node, section.caption, (v) => textEl('p', 'redesign__caption', v));
  return node;
}

function redesignToBeEl(section, slideId) {
  const node = redesignSectionEl(section, 'to-be');
  node.appendChild(redesignStepsEl(redesignArray(section.steps), redesignToBeStepEl));
  node.appendChild(redesignLoopEl(slideId));
  return node;
}

function renderProcessComparison(data, root) {
  const [asIs, toBe] = redesignSections(data);
  root.dataset.layout = 'comparison';
  root.appendChild(titleEl(data.title));
  const body = bodyEl();
  const wrap = el('div', 'slide__redesign');
  wrap.appendChild(redesignAsIsEl(asIs));
  wrap.appendChild(el('hr', 'redesign__divider'));
  wrap.appendChild(redesignToBeEl(toBe, data.id));
  appendIf(wrap, toBe.caption, (v) => textEl('p', 'redesign__message', v));
  body.appendChild(wrap);
  root.appendChild(body);
}

/* chart (인라인 SVG) ---------------------------------------------------- */

function svgEl(tag, className, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  if (className) node.setAttribute('class', className);
  Object.entries(attrs).forEach(([key, value]) => {
    node.setAttribute(key, typeof value === 'number' ? String(Math.round(value * 10) / 10) : String(value));
  });
  return node;
}

function svgText(className, value, attrs) {
  const node = svgEl('text', className, attrs);
  node.textContent = value == null ? '' : String(value);
  return node;
}

// 숫자가 아닌 value는 경고 후 0으로 처리한다.
function normalizeChartData(data, slideId) {
  return (Array.isArray(data) ? data : []).map((raw, i) => {
    const item = raw && typeof raw === 'object' ? raw : {};
    let value = item.value;
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      console.warn(`[slides] (${slideId}): chart.data[${i}].value가 숫자가 아닙니다 (${JSON.stringify(value)}) — 0으로 처리합니다.`);
      value = 0;
    }
    return {
      label: item.label == null ? '' : String(item.label),
      value,
      display: isMissing(item.display) ? formatNumber(value) : String(item.display),
      highlight: item.highlight === true,
    };
  });
}

function formatNumber(value) {
  return value.toLocaleString('ko-KR', { maximumFractionDigits: 2 });
}

// 플롯 영역 좌우 경계
const CHART_PLOT = { left: CHART.padX, right: CHART.width - CHART.padX };

// 0을 반드시 포함하는 값 범위 → y 좌표 변환 함수
function createYScale(items) {
  const values = items.map((d) => d.value);
  const max = Math.max(0, ...values);
  const min = Math.min(0, ...values);
  const top = max > 0 ? max * CHART.headroom : 0;
  const bottom = min < 0 ? min * CHART.headroom : 0;
  const range = top - bottom || 1;
  const plotTop = CHART.padTop;
  const plotHeight = CHART.height - CHART.padTop - CHART.padBottom;
  return (v) => plotTop + ((top - v) / range) * plotHeight;
}

function chartSlots(count) {
  const slot = (CHART_PLOT.right - CHART_PLOT.left) / Math.max(count, 1);
  return { slot, center: (i) => CHART_PLOT.left + slot * (i + 0.5) };
}

function appendCategoryLabels(svg, items, center) {
  const y = CHART.height - CHART.padBottom + CHART.labelGap;
  items.forEach((d, i) => {
    svg.appendChild(svgText('chart__label', d.label, {
      x: center(i), y, 'text-anchor': 'middle', 'data-highlight': String(d.highlight),
    }));
  });
}

function appendAxis(svg, y) {
  svg.appendChild(svgEl('line', 'chart__axis', { x1: CHART_PLOT.left, x2: CHART_PLOT.right, y1: y, y2: y }));
}

function valueLabelY(y, zero, value) {
  return value < 0 ? Math.max(y, zero) + CHART.valueGap * 2.5 : Math.min(y, zero) - CHART.valueGap;
}

function drawBars(svg, items) {
  const y = createYScale(items);
  const zero = y(0);
  const { slot, center } = chartSlots(items.length);
  const barWidth = Math.min(slot * CHART.barRatio, CHART.maxBarWidth);
  items.forEach((d, i) => {
    const top = Math.min(y(d.value), zero);
    const height = Math.abs(zero - y(d.value));
    const cls = d.highlight ? 'chart__bar chart__bar--highlight' : 'chart__bar';
    svg.appendChild(svgEl('rect', cls, { x: center(i) - barWidth / 2, y: top, width: barWidth, height }));
    svg.appendChild(svgText('chart__value', d.display, {
      x: center(i), y: valueLabelY(y(d.value), zero, d.value), 'text-anchor': 'middle',
    }));
  });
  appendAxis(svg, zero);
  appendCategoryLabels(svg, items, center);
}

function drawLine(svg, items) {
  const y = createYScale(items);
  const { center } = chartSlots(items.length);
  appendAxis(svg, y(0));
  const path = items.map((d, i) => `${i === 0 ? 'M' : 'L'}${center(i).toFixed(1)} ${y(d.value).toFixed(1)}`).join(' ');
  svg.appendChild(svgEl('path', 'chart__line', { d: path }));
  items.forEach((d, i) => {
    const cls = d.highlight ? 'chart__point chart__point--highlight' : 'chart__point';
    svg.appendChild(svgEl('circle', cls, { cx: center(i), cy: y(d.value), r: CHART.pointRadius }));
    svg.appendChild(svgText('chart__value', d.display, {
      x: center(i), y: y(d.value) - CHART.pointRadius - CHART.valueGap, 'text-anchor': 'middle',
    }));
  });
  appendCategoryLabels(svg, items, center);
}

const CHART_DRAWERS = { bar: drawBars, line: drawLine };

function chartKind(chart) {
  return CHART_KINDS.includes(chart.kind) ? chart.kind : 'bar';
}

function chartAriaLabel(title, unit, items) {
  const suffix = unit ? ` (단위: ${unit})` : '';
  const summary = items.map((d) => `${d.label} ${d.display}`).join(', ');
  return `${title ?? '차트'}${suffix}: ${summary}`;
}

function chartSvgEl(data) {
  const chart = data.chart && typeof data.chart === 'object' ? data.chart : {};
  const kind = chartKind(chart);
  const items = normalizeChartData(chart.data, data.id);
  const svg = svgEl('svg', 'chart', {
    viewBox: `0 0 ${CHART.width} ${CHART.height}`,
    preserveAspectRatio: 'xMidYMid meet',
    width: '100%',
    role: 'img',
    'aria-label': chartAriaLabel(data.title, chart.unit, items),
  });
  svg.dataset.kind = kind;
  if (!isMissing(chart.unit)) svg.appendChild(svgText('chart__unit', `단위: ${chart.unit}`, { x: CHART.padX, y: CHART.padTop / 2 }));
  CHART_DRAWERS[kind](svg, items);
  return svg;
}

function renderChart(data, root) {
  root.appendChild(titleEl(data.title));
  const body = bodyEl();
  const figure = el('figure', 'slide__chart');
  figure.dataset.kind = chartKind(objectOr(data.chart));
  figure.appendChild(chartSvgEl(data));
  appendIf(figure, data.caption, (v) => textEl('figcaption', 'slide__caption', v));
  body.appendChild(figure);
  root.appendChild(body);
}

/* comparison ------------------------------------------------------------ */

function highlightClass(base, index, highlight) {
  return index === highlight ? `${base} is-highlight` : base;
}

// "이름 (기간)" → { name, period }. 끝 괄호가 없으면 period는 null.
function splitColumnPeriod(text) {
  const match = /^(.*?)\s*\(([^()]*)\)\s*$/.exec(text);
  return match ? { name: match[1], period: match[2] } : { name: text, period: null };
}

// roadmap 열 머리글: div.colhead__card > step · name · period (v1.19)
function roadmapColheadEl(col, index, highlight) {
  const text = col == null ? '' : String(col);
  const { name, period } = splitColumnPeriod(text);
  const th = el('th', highlightClass('table__colhead', index, highlight));
  th.setAttribute('aria-label', text.replace(/\*\*/g, '').replace(/\n/g, ' '));
  const card = el('div', 'colhead__card');
  card.appendChild(textEl('span', 'colhead__step', `STEP ${index + 1}`));
  card.appendChild(textEl('span', 'colhead__name', name));
  if (!isMissing(period)) card.appendChild(textEl('span', 'colhead__period', period));
  th.appendChild(card);
  return th;
}

function comparisonHeadEl(columns, highlight, isRoadmap) {
  const thead = el('thead');
  const tr = el('tr');
  tr.appendChild(el('th', 'table__corner'));
  columns.forEach((col, i) => {
    const th = isRoadmap
      ? roadmapColheadEl(col, i, highlight)
      : textEl('th', highlightClass('table__colhead', i, highlight), col);
    th.scope = 'col';
    th.dataset.index = String(i);
    tr.appendChild(th);
  });
  thead.appendChild(tr);
  return thead;
}

function comparisonCellEl(value, mark, index, highlight) {
  const td = textEl('td', highlightClass('table__cell', index, highlight), value);
  if (COMPARISON_MARKS.includes(mark)) td.dataset.mark = mark;
  return td;
}

function comparisonRowEl(row, rowIndex, columnCount, highlight, highlightRow) {
  const data = row && typeof row === 'object' ? row : {};
  const values = Array.isArray(data.values) ? data.values : [];
  const marks = Array.isArray(data.marks) ? data.marks : [];
  const tr = el('tr', rowIndex === highlightRow ? 'is-highlight-row' : '');
  const th = textEl('th', 'table__rowhead', data.label);
  th.scope = 'row';
  tr.appendChild(th);
  for (let i = 0; i < columnCount; i += 1) {
    tr.appendChild(comparisonCellEl(values[i], marks[i], i, highlight));
  }
  return tr;
}

function renderComparison(data, root) {
  const columns = Array.isArray(data.columns) ? data.columns : [];
  const rows = Array.isArray(data.rows) ? data.rows : [];
  const highlight = Number.isInteger(data.highlight) ? data.highlight : -1;
  const highlightRow = Number.isInteger(data.highlightRow) ? data.highlightRow : -1;
  root.dataset.cols = String(columns.length);
  root.dataset.rows = String(rows.length);
  if (COMPARISON_LAYOUTS.includes(data.layout)) root.dataset.layout = data.layout;
  root.appendChild(titleEl(data.title));
  const body = bodyEl();
  const table = el('table', 'slide__table');
  table.appendChild(comparisonHeadEl(columns, highlight, data.layout === 'roadmap'));
  const tbody = el('tbody');
  rows.forEach((row, r) => tbody.appendChild(comparisonRowEl(row, r, columns.length, highlight, highlightRow)));
  table.appendChild(tbody);
  body.appendChild(table);
  root.appendChild(body);
}

/* split ------------------------------------------------------------------ */

function splitTextEl(data) {
  const text = el('div', 'split__text');
  text.appendChild(titleEl(data.title));
  appendIf(text, data.subtitle, subtitleEl);
  const hasBullets = Array.isArray(data.bullets) && data.bullets.length > 0;
  if (hasBullets || !isMissing(data.body)) {
    const body = bodyEl();
    if (hasBullets) body.appendChild(bulletListEl(data.bullets));
    appendIf(body, data.body, (v) => textEl('p', '', v));
    text.appendChild(body);
  }
  return text;
}

function splitMediaEl(image, slideId) {
  const media = el('div', 'split__media');
  const img = imageEl(image.src, image.alt, slideId, 'cover');
  img.dataset.focus = pickAllowed(image.focus, COVER_FOCUSES);
  media.appendChild(img);
  appendIf(media, image.credit, creditEl);
  return media;
}

function renderSplit(data, root) {
  const image = data.image && typeof data.image === 'object' ? data.image : null;
  root.dataset.imageSide = data.imageSide === 'left' ? 'left' : 'right';
  root.dataset.imageRatio = pickAllowed(data.imageRatio, SPLIT_IMAGE_RATIOS);
  root.appendChild(splitTextEl(data));
  if (image) {
    root.dataset.hasImage = '';
    root.appendChild(splitMediaEl(image, data.id));
  }
}

/* matrix (2×2) ------------------------------------------------------------ */

function objectOr(value) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

// 축 DOM 순서: x는 왼쪽→오른쪽(low · label · high), y는 위→아래(high · label · low)
function matrixAxisEl(axis, direction) {
  const data = objectOr(axis);
  const node = el('div', `matrix__axis matrix__axis--${direction}`);
  const parts = [
    ['matrix__axis-low', data.low],
    ['matrix__axis-label', data.label],
    ['matrix__axis-high', data.high],
  ];
  if (direction === 'y') parts.reverse();
  parts.forEach(([cls, value]) => appendIf(node, value, (v) => textEl('span', cls, v)));
  return node;
}

function quadrantItemsEl(items) {
  const ul = el('ul', 'quadrant__items');
  items.forEach((item) => ul.appendChild(textEl('li', '', item)));
  return ul;
}

function quadrantEl(position, quadrant) {
  const node = el('div', 'quadrant');
  node.dataset.position = position;
  if (!quadrant) {
    // 빈 사분면도 그리드 자리를 유지한다.
    node.dataset.tone = 'default';
    node.dataset.empty = '';
    node.setAttribute('aria-hidden', 'true');
    return node;
  }
  node.dataset.tone = pickAllowed(quadrant.tone, MATRIX_TONES);
  node.appendChild(textEl('p', 'quadrant__label', quadrant.label));
  appendIf(node, quadrant.text, (v) => textEl('p', 'quadrant__text', v));
  if (Array.isArray(quadrant.items) && quadrant.items.length) node.appendChild(quadrantItemsEl(quadrant.items));
  return node;
}

// position → 사분면 데이터. 중복·잘못된 position은 첫 번째 유효 항목만 쓴다(검증에서 경고).
function quadrantsByPosition(quadrants) {
  const map = new Map();
  (Array.isArray(quadrants) ? quadrants : []).forEach((q) => {
    const data = objectOr(q);
    if (MATRIX_POSITIONS.includes(data.position) && !map.has(data.position)) map.set(data.position, data);
  });
  return map;
}

function matrixGridEl(quadrants) {
  const grid = el('div', 'matrix__grid');
  const byPosition = quadrantsByPosition(quadrants);
  MATRIX_POSITIONS.forEach((pos) => grid.appendChild(quadrantEl(pos, byPosition.get(pos))));
  return grid;
}

function renderMatrix(data, root) {
  const axes = objectOr(data.axes);
  root.appendChild(titleEl(data.title));
  const body = bodyEl();
  const matrix = el('div', 'slide__matrix');
  matrix.appendChild(matrixAxisEl(axes.y, 'y'));
  matrix.appendChild(matrixGridEl(data.quadrants));
  matrix.appendChild(matrixAxisEl(axes.x, 'x'));
  body.appendChild(matrix);
  appendIf(body, data.caption, (v) => textEl('p', 'slide__caption', v));
  root.appendChild(body);
}

/* cards ------------------------------------------------------------------- */

// 카드 DOM 순서: media → label → value → title → text → bullets
function cardEl(card, slideId) {
  const data = objectOr(card);
  const li = el('li', 'card');
  li.dataset.tone = pickAllowed(data.tone, CARD_TONES);
  const image = validImage(data.image);
  if (image) li.appendChild(mediaEl('card__media', 'card__image', image, slideId));
  appendIf(li, data.label, (v) => textEl('p', 'card__label', v));
  appendIf(li, data.value, (v) => textEl('p', 'card__value', v));
  li.appendChild(textEl('h3', 'card__title', data.title));
  appendIf(li, data.text, (v) => textEl('p', 'card__text', v));
  if (Array.isArray(data.bullets) && data.bullets.length) {
    const ul = el('ul', 'card__bullets');
    data.bullets.forEach((b) => ul.appendChild(textEl('li', '', b)));
    li.appendChild(ul);
  }
  return li;
}

// 모두 이미지 → "" / 일부만 → "mixed" / 없음 → 속성 없음
function cardsImageState(cards) {
  const withImage = cards.filter((c) => validImage(objectOr(c).image)).length;
  if (!withImage) return null;
  return withImage === cards.length ? '' : 'mixed';
}

function renderCards(data, root) {
  const cards = Array.isArray(data.cards) ? data.cards : [];
  root.appendChild(titleEl(data.title));
  const body = bodyEl();
  const list = el('ul', 'slide__cards');
  list.dataset.count = String(cards.length);
  const imageState = cardsImageState(cards);
  if (imageState != null) list.dataset.hasImage = imageState;
  cards.forEach((card) => list.appendChild(cardEl(card, data.id)));
  body.appendChild(list);
  root.appendChild(body);
}

/* band -------------------------------------------------------------------- */

function bandItemEl(item) {
  const data = objectOr(item);
  const li = el('li', 'band__item');
  appendIf(li, data.value, (v) => textEl('p', 'band__value', v));
  li.appendChild(textEl('h3', 'band__heading', data.heading));
  appendIf(li, data.text, (v) => textEl('p', 'band__text', v));
  return li;
}

function bandItemsEl(items) {
  const ul = el('ul', 'band__items');
  ul.dataset.count = String(items.length);
  items.forEach((item) => ul.appendChild(bandItemEl(item)));
  return ul;
}

function bandContentEl(data) {
  const content = el('div', 'band__content');
  content.appendChild(titleEl(data.title));
  appendIf(content, data.subtitle, subtitleEl);
  if (Array.isArray(data.items) && data.items.length) content.appendChild(bandItemsEl(data.items));
  const hasBullets = Array.isArray(data.bullets) && data.bullets.length > 0;
  if (hasBullets || !isMissing(data.body)) {
    const body = bodyEl();
    if (hasBullets) body.appendChild(bulletListEl(data.bullets));
    appendIf(body, data.body, (v) => textEl('p', '', v));
    content.appendChild(body);
  }
  return content;
}

// DOM 순서: (stepbar) → .band__media → .band__content. kicker는 .band__content 안 제목 앞.
function renderBand(data, root) {
  const image = validImage(data.image);
  if (image) root.appendChild(mediaEl('band__media', 'band__image', image, data.id));
  root.appendChild(bandContentEl(data));
}

/* tree (갈림길 나무, v1.6) -------------------------------------------------- */

// 질문 단계·갈래 데이터를 정확히 TREE_ARITY개까지만 그린다(초과분은 검증에서 경고).
function treeSlice(list) {
  return (Array.isArray(list) ? list : []).slice(0, TREE_ARITY).map(objectOr);
}

function treeHeadEl(level, levelData) {
  const head = el('div', 'tree__head');
  head.dataset.level = level;
  if (!levelData) {
    // 1열(출발점)·4열(결과)·누락된 질문도 빈 칸으로 열 정렬을 유지한다.
    head.dataset.empty = '';
    head.setAttribute('aria-hidden', 'true');
    return head;
  }
  head.appendChild(textEl('p', 'tree__question', levelData.question));
  appendIf(head, levelData.signal, (v) => textEl('p', 'tree__signal', v));
  return head;
}

// 열 머리글 줄: 1열 빈 칸 | levels[0] | levels[1] | 4열 빈 칸
function treeHeadsEl(levels) {
  const heads = el('div', 'tree__heads');
  heads.appendChild(treeHeadEl(TREE_HEAD_ROOT, null));
  TREE_LEVEL_KEYS.forEach((key, i) => heads.appendChild(treeHeadEl(key, levels[i])));
  heads.appendChild(treeHeadEl(TREE_HEAD_LEAF, null));
  return heads;
}

function treeNodeEl(depth, label, branch, child) {
  const node = el('div', 'tree__node');
  node.dataset.depth = String(depth);
  node.dataset.branch = String(branch);
  if (child != null) node.dataset.child = String(child);
  node.appendChild(textEl('span', 'tree__node-label', label));
  return node;
}

function treeLeafEl(childData, branch, child) {
  const leaf = textEl('div', 'tree__leaf', childData.leaf);
  leaf.dataset.tone = pickAllowed(childData.tone, TREE_TONES);
  leaf.dataset.branch = String(branch);
  leaf.dataset.child = String(child);
  return leaf;
}

// [{ data, branch, child }] — 갈래당 자식 최대 TREE_ARITY개
function treeChildren(branches) {
  return branches.flatMap((b, branch) => treeSlice(b.children).map((data, child) => ({ data, branch, child })));
}

// DOM 순서(열 단위): svg → heads → root → depth1 → depth2 → leaf. 행 배치는 CSS가 data-branch/child로 지정.
function treeEl(data) {
  const branches = treeSlice(data.branches);
  const children = treeChildren(branches);
  const tree = el('div', 'slide__tree');
  tree.appendChild(treeLinesEl(data.id));
  tree.appendChild(treeHeadsEl(treeSlice(data.levels)));
  tree.appendChild(textEl('div', 'tree__root', data.root));
  branches.forEach((b, i) => tree.appendChild(treeNodeEl(1, b.label, i, null)));
  children.forEach(({ data: c, branch, child }) => tree.appendChild(treeNodeEl(2, c.label, branch, child)));
  children.forEach(({ data: c, branch, child }) => tree.appendChild(treeLeafEl(c, branch, child)));
  return tree;
}

function treeLinesEl(slideId) {
  const svg = svgEl('svg', 'tree__lines', { 'aria-hidden': 'true', focusable: 'false' });
  const defs = svgEl('defs');
  const marker = svgEl('marker', 'tree__arrow', {
    id: treeArrowId(slideId),
    viewBox: `0 0 ${TREE_LINE.arrowSize} ${TREE_LINE.arrowSize}`,
    refX: TREE_LINE.arrowSize, refY: TREE_LINE.arrowSize / 2,
    markerWidth: TREE_LINE.arrowSize, markerHeight: TREE_LINE.arrowSize,
    markerUnits: 'userSpaceOnUse', orient: 'auto',
  });
  const s = TREE_LINE.arrowSize;
  marker.appendChild(svgEl('path', 'tree__arrow-head', { d: `M0 0 L${s} ${s / 2} L0 ${s} Z` }));
  defs.appendChild(marker);
  svg.appendChild(defs);
  return svg;
}

function treeArrowId(slideId) {
  return `tree-arrow-${slideId}`;
}

function renderTree(data, root) {
  root.appendChild(titleEl(data.title));
  const body = bodyEl();
  body.appendChild(treeEl(data));
  appendIf(body, data.caption, (v) => textEl('p', 'slide__caption', v));
  root.appendChild(body);
}

/* tree 연결선: 렌더 후 노드 위치를 캔버스(1920) 좌표로 측정해 그린다 ------------ */

// container 기준 좌표. offsetLeft/Top 체인은 transform scale의 영향을 받지 않는다.
function offsetWithin(node, container) {
  let x = 0;
  let y = 0;
  let current = node;
  while (current && current !== container) {
    x += current.offsetLeft;
    y += current.offsetTop;
    current = current.offsetParent;
  }
  if (current === container) return { x, y };
  // container가 offsetParent 체인에 없으면(정적 배치) 공통 조상 기준 차이로 계산한다.
  const base = offsetWithin(container, null);
  return { x: x - base.x - container.clientLeft, y: y - base.y - container.clientTop };
}

function nodeBox(node, container) {
  const { x, y } = offsetWithin(node, container);
  return { left: x, right: x + node.offsetWidth, middle: y + node.offsetHeight / 2 };
}

function curvePath(from, to) {
  const x1 = from.right;
  const x2 = to.left;
  const mid = (x1 + x2) / 2;
  return `M${x1} ${from.middle} C${mid} ${from.middle} ${mid} ${to.middle} ${x2} ${to.middle}`;
}

function straightPath(from, to) {
  return `M${from.right} ${from.middle} L${to.left - TREE_LINE.arrowGap} ${to.middle}`;
}

function treeQuery(tree, selector, branch, child) {
  const childPart = child == null ? '' : `[data-child="${child}"]`;
  return tree.querySelector(`${selector}[data-branch="${branch}"]${childPart}`);
}

// [{ from, to, kind, depth, branch, child }] — 양 끝이 모두 있는 연결만
function treeConnections(tree) {
  const links = [];
  const add = (from, to, kind, depth, branch, child) => {
    if (from && to) links.push({ from, to, kind, depth, branch, child });
  };
  const rootNode = tree.querySelector('.tree__root');
  for (let b = 0; b < TREE_ARITY; b += 1) {
    const d1 = treeQuery(tree, '.tree__node[data-depth="1"]', b);
    add(rootNode, d1, 'curve', 0, b, null);
    for (let c = 0; c < TREE_ARITY; c += 1) {
      const d2 = treeQuery(tree, '.tree__node[data-depth="2"]', b, c);
      add(d1, d2, 'curve', 1, b, c);
      add(d2, treeQuery(tree, '.tree__leaf', b, c), 'arrow', 2, b, c);
    }
  }
  return links;
}

function treeLineEl(link, tree, arrowId) {
  const from = nodeBox(link.from, tree);
  const to = nodeBox(link.to, tree);
  const d = link.kind === 'arrow' ? straightPath(from, to) : curvePath(from, to);
  const path = svgEl('path', 'tree__line', { d });
  path.dataset.from = String(link.depth);
  path.dataset.branch = String(link.branch);
  if (link.child != null) path.dataset.child = String(link.child);
  if (link.kind === 'arrow') {
    path.dataset.kind = 'arrow';
    path.setAttribute('marker-end', `url(#${arrowId})`);
  }
  return path;
}

// 측정 불가(display:none 등으로 크기 0)면 기존 선을 유지하고 false를 돌려준다.
function drawTreeLines(tree) {
  const svg = tree.querySelector('.tree__lines');
  const width = tree.clientWidth;
  const height = tree.clientHeight;
  if (!svg || !width || !height) return false;
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.setAttribute('width', String(width));
  svg.setAttribute('height', String(height));
  svg.querySelectorAll('.tree__line').forEach((line) => line.remove());
  const arrowId = svg.querySelector('.tree__arrow')?.id ?? '';
  treeConnections(tree).forEach((link) => svg.appendChild(treeLineEl(link, tree, arrowId)));
  return true;
}

// 측정 기반 연결선(tree 선, process comparison 순환 화살표)을 함께 다시 그린다.
function drawTreesIn(scope) {
  scope?.querySelectorAll('.slide__tree').forEach(drawTreeLines);
  drawRedesignLoopsIn(scope);
}

let treeFrame = 0;
function scheduleTreeLines() {
  cancelAnimationFrame(treeFrame);
  treeFrame = requestAnimationFrame(() => drawTreesIn(dom.deck));
}

// 폰트 로드·레이아웃 변경으로 노드 크기가 바뀌면 다시 그린다(ResizeObserver는 transform 무관).
function observeTrees() {
  const trees = dom.deck.querySelectorAll('.slide__tree');
  if (!trees.length) return;
  if (typeof ResizeObserver === 'function') {
    const observer = new ResizeObserver(scheduleTreeLines);
    trees.forEach((tree) => {
      observer.observe(tree);
      tree.querySelectorAll('.tree__root, .tree__node, .tree__leaf').forEach((n) => observer.observe(n));
    });
  }
  document.fonts?.ready.then(scheduleTreeLines);
  scheduleTreeLines();
}

/* process comparison 순환 화살표: 마지막 카드 하단 → 아래 → 왼쪽 → 첫 카드 하단 --- */

function redesignArrowId(slideId) {
  return `redesign-arrow-${slideId}`;
}

function redesignLoopEl(slideId) {
  const svg = svgEl('svg', 'redesign__loop', { 'aria-hidden': 'true', focusable: 'false' });
  const defs = svgEl('defs');
  const s = REDESIGN_LOOP.arrowSize;
  const marker = svgEl('marker', null, {
    id: redesignArrowId(slideId),
    viewBox: `0 0 ${s} ${s}`,
    refX: s, refY: s / 2,
    markerWidth: s, markerHeight: s,
    markerUnits: 'userSpaceOnUse', orient: 'auto',
  });
  marker.appendChild(svgEl('path', null, { d: `M0 0 L${s} ${s / 2} L0 ${s} Z` }));
  defs.appendChild(marker);
  svg.appendChild(defs);
  svg.appendChild(svgEl('path', 'redesign__loop-path', { 'marker-end': `url(#${redesignArrowId(slideId)})` }));
  return svg;
}

// svg는 HTMLElement가 아니라 offsetLeft가 없다. section 대비 위치를 rect 차이 ÷ 실효 배율로 구한다.
function svgOffsetWithin(svg, section) {
  const sRect = section.getBoundingClientRect();
  const vRect = svg.getBoundingClientRect();
  const k = section.offsetWidth ? sRect.width / section.offsetWidth : 0;
  if (!k) return null;
  return { x: (vRect.left - sRect.left) / k, y: (vRect.top - sRect.top) / k };
}

// 카드 좌표(section 기준, offset 체인 → 뷰어 scale 무관)를 svg 좌표로 옮긴다.
function redesignCardAnchor(card, section, origin) {
  const { x, y } = offsetWithin(card, section);
  return { x: x + card.offsetWidth / 2 - origin.x, y: y + card.offsetHeight - origin.y };
}

function redesignLoopPath(first, last, height) {
  const { arrowGap, radius, minDrop, bottomPad } = REDESIGN_LOOP;
  const top = Math.max(0, Math.max(first.y, last.y));
  const bottom = Math.max(top + minDrop, height - bottomPad);
  const r = Math.min(radius, (bottom - top) / 2, Math.abs(last.x - first.x) / 2);
  return [
    `M${round1(last.x)} ${round1(Math.max(0, last.y))}`,
    `V${round1(bottom - r)}`,
    `Q${round1(last.x)} ${round1(bottom)} ${round1(last.x - r)} ${round1(bottom)}`,
    `H${round1(first.x + r)}`,
    `Q${round1(first.x)} ${round1(bottom)} ${round1(first.x)} ${round1(bottom - r)}`,
    `V${round1(Math.max(0, first.y) + arrowGap)}`,
  ].join(' ');
}

function round1(n) {
  return Math.round(n * 10) / 10;
}

// 측정 불가(숨김 등 크기 0)면 기존 경로를 유지하고 false.
function drawRedesignLoop(section) {
  const svg = section.querySelector('.redesign__loop');
  const path = svg?.querySelector('.redesign__loop-path');
  const cards = section.querySelectorAll('.redesign__steps > .redesign__step');
  if (!path || cards.length < 2 || !section.offsetWidth) return false;
  const width = svg.clientWidth;
  const height = svg.clientHeight;
  const origin = svgOffsetWithin(svg, section);
  if (!width || !height || !origin) return false;
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  const first = redesignCardAnchor(cards[0], section, origin);
  const last = redesignCardAnchor(cards[cards.length - 1], section, origin);
  path.setAttribute('d', redesignLoopPath(first, last, height));
  return true;
}

function drawRedesignLoopsIn(scope) {
  scope?.querySelectorAll('.redesign__section[data-variant="to-be"]').forEach(drawRedesignLoop);
}

function observeRedesignLoops() {
  const sections = dom.deck.querySelectorAll('.redesign__section[data-variant="to-be"]');
  if (!sections.length) return;
  if (typeof ResizeObserver === 'function') {
    const observer = new ResizeObserver(scheduleTreeLines);
    sections.forEach((section) => {
      observer.observe(section);
      section.querySelectorAll('.redesign__step, .redesign__loop').forEach((n) => observer.observe(n));
    });
  }
  document.fonts?.ready.then(scheduleTreeLines);
  scheduleTreeLines();
}

/* equation (v1.7) ------------------------------------------------------- */

// label → text 순서. term과 result가 같은 하위 구조를 쓴다.
function equationPartEl(className, part) {
  const data = objectOr(part);
  const node = el('div', className);
  node.appendChild(textEl('p', 'equation__label', data.label));
  appendIf(node, data.text, (v) => textEl('p', 'equation__text', v));
  return node;
}

function equationSymbolEl(className, symbol) {
  const node = el('span', className);
  node.textContent = symbol;
  node.setAttribute('aria-hidden', 'true');
  return node;
}

// operators → 길이 = terms − 1. 부족하거나 비어 있으면 "×"로 채운다(경고는 검증에서).
function equationOperators(operators, termCount) {
  const list = Array.isArray(operators) ? operators : [];
  return Array.from({ length: Math.max(termCount - 1, 0) }, (_, i) => (
    isMissing(list[i]) ? EQUATION_DEFAULT_OP : String(list[i])
  ));
}

function equationEl(data) {
  const terms = Array.isArray(data.terms) ? data.terms : [];
  const operators = equationOperators(data.operators, terms.length);
  const wrap = el('div', 'slide__equation');
  wrap.dataset.count = String(terms.length);
  terms.forEach((term, i) => {
    if (i > 0) wrap.appendChild(equationSymbolEl('equation__op', operators[i - 1]));
    wrap.appendChild(equationPartEl('equation__term', term));
  });
  wrap.appendChild(equationSymbolEl('equation__equals', EQUATION_EQUALS));
  wrap.appendChild(equationPartEl('equation__result', data.result));
  return wrap;
}

function renderEquation(data, root) {
  root.appendChild(titleEl(data.title));
  const body = bodyEl();
  body.appendChild(equationEl(data));
  appendIf(body, data.caption, (v) => textEl('p', 'slide__caption', v));
  root.appendChild(body);
}

/* pillars (v1.7) -------------------------------------------------------- */

// 있는 필드만 label → value → title → text 순서로 넣는다. 기둥과 받침대가 같은 하위 클래스를 쓴다.
function pillarContentEl(className, part) {
  const data = objectOr(part);
  const node = el('div', className);
  node.dataset.tone = pickAllowed(data.tone, PILLAR_TONES);
  PILLAR_FIELDS.forEach((field) => {
    appendIf(node, data[field], (v) => textEl(field === 'title' ? 'h3' : 'p', `pillar__${field}`, v));
  });
  return node;
}

function renderPillars(data, root) {
  const pillars = Array.isArray(data.pillars) ? data.pillars : [];
  root.appendChild(titleEl(data.title));
  const body = bodyEl();
  const wrap = el('div', 'slide__pillars');
  const columns = el('div', 'pillars__columns');
  columns.dataset.count = String(pillars.length);
  pillars.forEach((pillar) => columns.appendChild(pillarContentEl('pillar', pillar)));
  wrap.appendChild(columns);
  wrap.appendChild(pillarContentEl('pillars__base', data.base));
  body.appendChild(wrap);
  appendIf(body, data.caption, (v) => textEl('p', 'slide__caption', v));
  root.appendChild(body);
}

/* roc (v1.8) ------------------------------------------------------------- */
// 좌표계는 references/roc_slide_9pg.html과 동일: viewBox 0 0 760 730, 플롯 x 110~710 · y 40~640.

// 데이터 (fx, ty) → SVG 좌표
function rocX(fx) {
  return ROC.plot.left + ROC.plot.size * fx;
}

function rocY(ty) {
  return ROC.plot.bottom - ROC.plot.size * ty;
}

function rocFixed(value) {
  return value.toFixed(1);
}

// [[x, y], …] 중 0~1 숫자 쌍만 남긴다(검증 단계에서 경고).
function rocPoints(points) {
  return (Array.isArray(points) ? points : []).filter(isRocPoint);
}

function isRocPoint(p) {
  return Array.isArray(p) && p.length >= 2
    && [p[0], p[1]].every((v) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1);
}

function rocPathData(points) {
  return points.map(([fx, ty], i) => `${i ? 'L' : 'M'}${rocFixed(rocX(fx))},${rocFixed(rocY(ty))}`).join(' ');
}

function rocCurves(data) {
  return (Array.isArray(data.curves) ? data.curves : []).map((raw) => {
    const curve = objectOr(raw);
    return { ...curve, style: pickAllowed(curve.style, ROC_STYLES), points: rocPoints(curve.points) };
  });
}

// 곡선 아래 · x축 위 닫힌 면
function rocAreaEl(curve) {
  const pts = curve.points;
  const first = rocFixed(rocX(pts[0][0]));
  const last = rocFixed(rocX(pts[pts.length - 1][0]));
  const bottom = rocFixed(ROC.plot.bottom);
  const line = pts.map(([fx, ty]) => `L${rocFixed(rocX(fx))},${rocFixed(rocY(ty))}`).join(' ');
  return svgEl('path', 'roc__area', { d: `M${first},${bottom} ${line} L${last},${bottom} Z` });
}

function appendRocGrid(svg) {
  ROC_TICKS.forEach((t) => {
    svg.appendChild(svgEl('line', 'roc__grid', { x1: rocX(t), y1: ROC.plot.top, x2: rocX(t), y2: ROC.plot.bottom }));
    svg.appendChild(svgEl('line', 'roc__grid', { x1: ROC.plot.left, y1: rocY(t), x2: ROC.plot.right, y2: rocY(t) }));
  });
}

function appendRocChance(svg, chance) {
  svg.appendChild(svgEl('line', 'roc__chance', { x1: rocX(0), y1: rocY(0), x2: rocX(1), y2: rocY(1) }));
  const label = objectOr(chance).label;
  if (isMissing(label)) return;
  const { at, dy, angle } = ROC.chanceLabel;
  const x = rocFixed(rocX(at));
  const y = rocFixed(rocY(at) + dy);
  svg.appendChild(svgText('roc__chance-label', label, {
    transform: `translate(${x},${y}) rotate(${angle})`, 'text-anchor': 'middle',
  }));
}

function appendRocCurves(svg, curves) {
  [...curves]
    .sort((a, b) => ROC_DRAW_ORDER.indexOf(a.style) - ROC_DRAW_ORDER.indexOf(b.style))
    .filter((c) => c.points.length >= 2)
    .forEach((c) => {
      const path = svgEl('path', 'roc__curve', { d: rocPathData(c.points) });
      path.dataset.style = c.style;
      if (!isMissing(c.id)) path.dataset.curve = String(c.id);
      svg.appendChild(path);
    });
}

function appendRocTicks(svg) {
  const { xLabelY, yLabelX, yLabelDy } = ROC.ticks;
  ROC_TICKS.forEach((t) => {
    svg.appendChild(svgText('roc__tick', rocFixed(t), { x: rocX(t), y: xLabelY, 'text-anchor': 'middle' }));
    svg.appendChild(svgText('roc__tick', rocFixed(t), { x: yLabelX, y: rocY(t) + yLabelDy, 'text-anchor': 'end' }));
  });
}

function appendRocAxes(svg, axes) {
  const { x, y } = objectOr(axes);
  const ax = ROC.axisTitles;
  appendIf(svg, x, (v) => svgText('roc__axis', v, { x: ax.x[0], y: ax.x[1], 'text-anchor': 'middle' }));
  appendIf(svg, y, (v) => svgText('roc__axis', v, {
    transform: `translate(${ax.y[0]},${ax.y[1]}) rotate(-90)`, 'text-anchor': 'middle',
  }));
}

function rocNote(data) {
  const note = objectOr(data.note);
  const at = isRocPoint(note.at) ? note.at : null;
  const items = (Array.isArray(note.items) ? note.items : []).map(objectOr);
  return at ? { x: rocX(at[0]), y: rocY(at[1]), heading: note.heading, items } : null;
}

function rocMarkers(data) {
  return (Array.isArray(data.markers) ? data.markers : [])
    .map(objectOr)
    .filter((m) => isRocPoint(m.point))
    .map((m) => ({ x: rocX(m.point[0]), y: rocY(m.point[1]), style: pickAllowed(m.style, ROC_MARKER_STYLES) }));
}

// note item i 첫 줄 기준선 y
function rocItemY(note, i) {
  return note.y + ROC.note.firstItem + ROC.note.itemGap * i;
}

// 지시선 끝점: 첫 item은 노트 블록 위쪽, 이후 item은 블록 왼쪽(레퍼런스 좌표 재현)
function rocLeaderEnd(note, i) {
  const { top, side } = ROC.leader;
  if (i === 0) return [note.x + top[0], note.y + top[1]];
  return [note.x + side[0], rocItemY(note, i) + side[1]];
}

function appendRocLeaders(svg, markers, note) {
  if (!note) return;
  markers.slice(0, note.items.length).forEach((m, i) => {
    const [x2, y2] = rocLeaderEnd(note, i);
    svg.appendChild(svgEl('line', 'roc__lead', { x1: m.x, y1: m.y, x2, y2 }));
  });
}

function appendRocMarkers(svg, markers) {
  markers.forEach((m) => {
    const circle = svgEl('circle', 'roc__marker', { cx: m.x, cy: m.y, r: ROC.markerRadius[m.style] });
    circle.dataset.style = m.style;
    svg.appendChild(circle);
  });
}

function rocNoteFirstLine(item, x, y) {
  const text = svgEl('text', 'roc__note', { x, y });
  if (!isMissing(item.label)) {
    const label = svgEl('tspan', 'roc__note-label');
    label.textContent = String(item.label);
    text.appendChild(label);
  }
  const first = Array.isArray(item.lines) ? item.lines[0] : null;
  if (!isMissing(first)) text.appendChild(document.createTextNode(`${isMissing(item.label) ? '' : '  '}${first}`));
  return text;
}

function appendRocNote(svg, note) {
  if (!note) return;
  appendIf(svg, note.heading, (v) => svgText('roc__note-heading', v, { x: note.x, y: note.y }));
  note.items.forEach((item, i) => {
    const y = rocItemY(note, i);
    svg.appendChild(rocNoteFirstLine(item, note.x, y));
    const second = Array.isArray(item.lines) ? item.lines[1] : null;
    appendIf(svg, second, (v) => svgText('roc__note', v, { x: note.x, y: y + ROC.note.lineGap, dx: ROC.note.indent }));
  });
}

function rocDescription(curves) {
  const parts = curves.map((c) => (isMissing(c.auc) ? String(c.name ?? '') : `${c.name ?? ''} AUC ${c.auc}`));
  return parts.filter(Boolean).join(', ');
}

function rocSvgEl(data, curves) {
  const svg = svgEl('svg', 'roc', { viewBox: ROC.viewBox, role: 'img', 'aria-labelledby': `${data.id}-roc-t ${data.id}-roc-d` });
  svg.appendChild(svgTitleEl('title', 'ROC 곡선', `${data.id}-roc-t`));
  svg.appendChild(svgTitleEl('desc', rocDescription(curves), `${data.id}-roc-d`));
  const note = rocNote(data);
  const markers = rocMarkers(data);
  const lead = curves.find((c) => c.fill === true && c.points.length >= 2);
  if (lead) svg.appendChild(rocAreaEl(lead));
  appendRocGrid(svg);
  appendRocChance(svg, data.chance);
  appendRocCurves(svg, curves);
  svg.appendChild(svgEl('rect', 'roc__frame', { x: ROC.plot.left, y: ROC.plot.top, width: ROC.plot.size, height: ROC.plot.size }));
  appendRocTicks(svg);
  appendRocAxes(svg, data.axes);
  appendRocLeaders(svg, markers, note);
  appendRocMarkers(svg, markers);
  appendRocNote(svg, note);
  return svg;
}

function svgTitleEl(tag, value, id) {
  const node = svgEl(tag, '', { id });
  node.textContent = value;
  return node;
}

function rocSwatchEl() {
  const svg = svgEl('svg', 'roc__swatch', { viewBox: '0 0 64 12', width: 64, height: 12, 'aria-hidden': 'true' });
  svg.appendChild(svgEl('line', 'roc__swatch-line', { x1: 2, y1: 6, x2: 62, y2: 6 }));
  return svg;
}

function rocAucEl(curve) {
  const node = el('div', 'roc__auc');
  if (!isMissing(curve.auc)) node.appendChild(document.createTextNode(String(curve.auc)));
  appendIf(node, curve.ci, (v) => textEl('span', 'roc__ci', v));
  return node;
}

function rocModelEl(curve) {
  const li = el('li', 'roc__model');
  li.dataset.style = curve.style;
  li.appendChild(rocSwatchEl());
  const text = el('div');
  appendIf(text, curve.name, (v) => textEl('p', 'roc__name', v));
  appendIf(text, curve.desc, (v) => textEl('p', 'roc__desc', v));
  li.appendChild(text);
  if (!isMissing(curve.auc) || !isMissing(curve.ci)) li.appendChild(rocAucEl(curve));
  return li;
}

function rocAsideEl(data, curves) {
  const aside = el('div', 'roc__aside');
  const list = el('ul', 'roc__models');
  curves.forEach((c) => list.appendChild(rocModelEl(c)));
  aside.appendChild(list);
  const takeaways = Array.isArray(data.takeaways) ? data.takeaways.filter((t) => !isMissing(t)) : [];
  if (takeaways.length) {
    const wrap = el('div', 'roc__takeaways');
    takeaways.forEach((t) => wrap.appendChild(textEl('p', 'roc__takeaway', t)));
    aside.appendChild(wrap);
  }
  return aside;
}

function renderRoc(data, root) {
  const curves = rocCurves(data);
  root.appendChild(titleEl(data.title));
  const body = bodyEl();
  const wrap = el('div', 'slide__roc');
  const figure = el('figure', 'roc__chart');
  figure.appendChild(rocSvgEl(data, curves));
  wrap.appendChild(figure);
  wrap.appendChild(rocAsideEl(data, curves));
  body.appendChild(wrap);
  root.appendChild(body);
}

/* data-panels (v1.9) ----------------------------------------------------- */
// 구조: .slide__data-panels > .dpanel → (.dpanel__link) → .dpanel. 있는 필드만 생성한다.

function dpanelHeadEl(panel) {
  const head = el('div', 'dpanel__head');
  appendIf(head, panel.heading, (v) => textEl('h3', 'dpanel__heading', v));
  appendIf(head, panel.meta, (v) => textEl('span', 'dpanel__meta', v));
  return head;
}

function dpanelStatsEl(stats) {
  const list = el('ul', 'dpanel__stats');
  stats.forEach((stat) => {
    const data = objectOr(stat);
    const li = el('li', 'dpanel__stat');
    appendIf(li, data.value, (v) => textEl('span', 'dpanel__stat-value', v));
    appendIf(li, data.label, (v) => textEl('span', 'dpanel__stat-label', v));
    if (li.childNodes.length) list.appendChild(li);
  });
  list.dataset.count = String(list.children.length);
  return list;
}

function dpanelFigureEl(figure, slideId) {
  const fig = el('figure', 'dpanel__figure');
  const img = el('img', 'dpanel__image');
  img.addEventListener('error', () => {
    console.warn(`[slides] 이미지를 불러오지 못했습니다: ${figure.src} (slide: ${slideId})`);
  });
  img.alt = figure.alt == null ? '' : String(figure.alt);
  img.decoding = 'async';
  img.src = String(figure.src);
  fig.appendChild(img);
  return fig;
}

function dpanelFieldsEl(fields) {
  const p = el('p', 'dpanel__fields');
  appendIf(p, fields.label, (v) => textEl('span', 'dpanel__fields-label', v));
  if (!isMissing(fields.text)) appendRichText(p, fields.text);
  return p;
}

function dpanelEl(panel, index, slideId) {
  const data = objectOr(panel);
  const node = el('div', 'dpanel');
  node.dataset.tone = DPANEL_TONES.includes(data.tone) ? data.tone : DPANEL_TONES[index % DPANEL_TONES.length];
  node.appendChild(dpanelHeadEl(data));
  const stats = Array.isArray(data.stats) ? data.stats : [];
  if (stats.length) node.appendChild(dpanelStatsEl(stats));
  appendIf(node, data.message, (v) => textEl('p', 'dpanel__message', v));
  appendIf(node, data.chartTitle, (v) => textEl('p', 'dpanel__chart-title', v));
  const figure = validImage(data.figure);
  if (figure) node.appendChild(dpanelFigureEl(figure, slideId));
  const fields = objectOr(data.fields);
  if (!isMissing(fields.label) || !isMissing(fields.text)) node.appendChild(dpanelFieldsEl(fields));
  return node;
}

function dpanelLinkEl(link) {
  const node = el('div', 'dpanel__link');
  const badge = el('div', 'dpanel__link-badge');
  appendIf(badge, link.value, (v) => textEl('span', 'dpanel__link-value', v));
  appendIf(badge, link.label, (v) => textEl('span', 'dpanel__link-label', v));
  node.appendChild(badge);
  appendIf(node, link.note, (v) => textEl('p', 'dpanel__link-note', v));
  return node;
}

function dpanelLink(data) {
  const link = objectOr(data.link);
  return ['value', 'label', 'note'].some((k) => !isMissing(link[k])) ? link : null;
}

function renderDataPanels(data, root) {
  const panels = (Array.isArray(data.panels) ? data.panels : []).slice(0, DPANEL_COUNT);
  const link = dpanelLink(data);
  root.appendChild(titleEl(data.title));
  const body = bodyEl();
  const wrap = el('div', 'slide__data-panels');
  if (link) wrap.dataset.hasLink = '';
  panels.forEach((panel, i) => {
    if (i === 1 && link) wrap.appendChild(dpanelLinkEl(link));
    wrap.appendChild(dpanelEl(panel, i, data.id));
  });
  body.appendChild(wrap);
  root.appendChild(body);
}

/* iceberg (v1.25) -------------------------------------------------------- */
// DOM: title → subtitle → .slide__iceberg(svg → ol.iceberg__above → p.iceberg__transition → ul.iceberg__below).
// SVG는 캔버스 전체 좌표(1920×1080) 그림층(role="img", 대체 텍스트 = alt). 색·음영은 클래스/data 속성으로 CSS가 지정한다.

function icebergList(list, max) {
  return (Array.isArray(list) ? list : []).slice(0, max).map(objectOr);
}

// 정지점은 이름과 위치만 둔다(색은 CSS). offset은 svgEl의 소수 첫째 자리 반올림을 피해 문자열로 넘긴다.
function icebergGradientEl(tag, name, id, attrs = {}) {
  const gradient = svgEl(tag, 'iceberg__gradient', { id, ...attrs });
  gradient.dataset.gradient = name;
  ICEBERG_ART.stops[name].forEach(([stopName, offset]) => {
    const stop = svgEl('stop', 'iceberg__stop', { offset: String(offset) });
    stop.dataset.stop = stopName;
    gradient.appendChild(stop);
  });
  return gradient;
}

function icebergDefsEl(ids) {
  const defs = svgEl('defs');
  defs.appendChild(icebergGradientEl('linearGradient', 'sea', ids.sea, {
    gradientUnits: 'userSpaceOnUse', x1: 0, y1: ICEBERG_ART.waterY, x2: 0, y2: SLIDE_HEIGHT,
  }));
  defs.appendChild(icebergGradientEl('radialGradient', 'glow', ids.glow));
  return defs;
}

// fill에는 그라데이션 참조(url)만 둔다 — 색 값이 아님.
function appendIcebergSea(svg, gradientId) {
  const y = ICEBERG_ART.waterY;
  svg.appendChild(svgEl('rect', 'iceberg__sea', {
    x: 0, y, width: SLIDE_WIDTH, height: SLIDE_HEIGHT - y, fill: `url(#${gradientId})`,
  }));
}

function appendIcebergFacets(svg, part) {
  ICEBERG_ART[part].forEach((entry) => {
    const [shade, ...vertices] = entry.split(' ');
    const facet = svgEl('polygon', 'iceberg__facet', { points: vertices.join(' ') });
    facet.dataset.part = part;
    facet.dataset.shade = shade;
    svg.appendChild(facet);
  });
}

function appendIcebergWaterline(svg) {
  const y = ICEBERG_ART.waterY;
  const line = svgEl('path', 'iceberg__waterline', { d: `M0,${y} L${SLIDE_WIDTH},${y}` });
  line.dataset.kind = 'line';
  svg.appendChild(line);
}

// id → { at, size }. 항목 점은 데이터에 실제 있는 것만(위층 0~2, 아래층 3~5).
function icebergAnchors(layers) {
  const anchors = new Map();
  Object.entries(ICEBERG_ART.points).forEach(([size, group]) => {
    Object.entries(group).forEach(([id, at]) => anchors.set(id, { at, size }));
  });
  layers.forEach(({ items }, layer) => items.forEach((_, i) => {
    const index = layer * ICEBERG_LAYER_ITEMS + i;
    anchors.set(String(index), { at: ICEBERG_ART.items[index], size: 'm' });
  }));
  return anchors;
}

function icebergCircleEl(className, { at: [cx, cy], size }, radii, attrs = {}) {
  const circle = svgEl('circle', className, { cx, cy, r: radii[size], ...attrs });
  circle.dataset.size = size;
  return circle;
}

// 선 → 빛 → 점. 빛과 점은 같은 순서로 하나씩 짝을 이룬다.
function appendIcebergNetwork(svg, layers, glowId) {
  const anchors = icebergAnchors(layers);
  ICEBERG_ART.links.split(' ')
    .filter(([a, b]) => anchors.has(a) && anchors.has(b))
    .forEach(([a, b]) => {
      const [x1, y1] = anchors.get(a).at;
      const [x2, y2] = anchors.get(b).at;
      svg.appendChild(svgEl('line', 'iceberg__link', { x1, y1, x2, y2 }));
    });
  const { glowRadius, dotRadius } = ICEBERG_ART;
  anchors.forEach((pt) => svg.appendChild(icebergCircleEl('iceberg__glow', pt, glowRadius, { fill: `url(#${glowId})` })));
  anchors.forEach((pt) => svg.appendChild(icebergCircleEl('iceberg__dot', pt, dotRadius)));
}

function appendIcebergArrow(svg) {
  svg.appendChild(svgEl('path', 'iceberg__arrow', { d: ICEBERG_ART.arrow, fill: 'none' }));
  svg.appendChild(svgEl('polygon', 'iceberg__arrowhead', { points: ICEBERG_ART.arrowhead }));
}

// 빙산 묶음(뒤→앞): 수면 아래 면 → 수면 위 면 → 층 경계 → 연결선 → 빛 → 점 → 화살표
function icebergFigureEl(data, layers, glowId) {
  const figure = svgEl('g', 'iceberg__figure', { transform: ICEBERG_ART.figureTransform });
  appendIcebergFacets(figure, 'below');
  appendIcebergFacets(figure, 'above');
  figure.appendChild(svgEl('polyline', 'iceberg__divider', { points: ICEBERG_ART.divider, fill: 'none' }));
  appendIcebergNetwork(figure, layers, glowId);
  if (!isMissing(data.transition)) appendIcebergArrow(figure);
  return figure;
}

// 그리는 순서(뒤→앞): 바다 → 빙산 묶음 → 수면선. 바다와 수면선은 묶음 밖에서 캔버스 전체 폭을 쓴다.
function icebergArtEl(data, layers) {
  const prefix = `${String(data.id).replace(/[^\w-]/g, '_')}--iceberg`;
  const ids = { sea: `${prefix}-sea`, glow: `${prefix}-glow` };
  const svg = svgEl('svg', 'iceberg__art', {
    viewBox: ICEBERG_ART.viewBox, role: 'img', 'aria-label': data.alt ?? '', focusable: 'false',
  });
  svg.appendChild(icebergDefsEl(ids));
  appendIcebergSea(svg, ids.sea);
  svg.appendChild(icebergFigureEl(data, layers, ids.glow));
  appendIcebergWaterline(svg);
  return svg;
}

function icebergAboveEl(items) {
  const list = el('ol', 'iceberg__above');
  items.forEach((item, i) => {
    const li = el('li', 'iceberg__item');
    li.dataset.pos = String(i);
    li.dataset.tone = pickAllowed(item.tone, ICEBERG_TONES);
    appendIf(li, item.heading, (v) => textEl('h3', 'iceberg__heading', v));
    appendIf(li, item.text, (v) => textEl('p', 'iceberg__text', v));
    appendIf(li, item.example, (v) => textEl('p', 'iceberg__example', v));
    list.appendChild(li);
  });
  return list;
}

function icebergNodesEl(items) {
  const list = el('ul', 'iceberg__nodes');
  items.forEach((item, i) => {
    const li = el('li', 'iceberg__node');
    li.dataset.pos = String(i);
    appendIf(li, item.heading, (v) => textEl('h4', 'iceberg__node-heading', v));
    appendIf(li, item.text, (v) => textEl('p', 'iceberg__node-text', v));
    list.appendChild(li);
  });
  return list;
}

function icebergBelowEl(layers) {
  const list = el('ul', 'iceberg__below');
  layers.forEach((layer, i) => {
    const li = el('li', 'iceberg__layer');
    li.dataset.layer = String(i);
    appendIf(li, layer.name, (v) => textEl('h3', 'iceberg__layer-name', v));
    li.appendChild(icebergNodesEl(layer.items));
    list.appendChild(li);
  });
  return list;
}

function renderIceberg(data, root) {
  const above = icebergList(data.above, ICEBERG_ABOVE_COUNT);
  const layers = icebergList(data.below, ICEBERG_LAYER_COUNT)
    .map(({ layer, items }) => ({ name: layer, items: icebergList(items, ICEBERG_LAYER_ITEMS) }));
  root.appendChild(titleEl(data.title));
  appendIf(root, data.subtitle, subtitleEl);
  const wrap = el('div', 'slide__iceberg');
  wrap.appendChild(icebergArtEl(data, layers));
  wrap.appendChild(icebergAboveEl(above));
  appendIf(wrap, data.transition, (v) => textEl('p', 'iceberg__transition', v));
  wrap.appendChild(icebergBelowEl(layers));
  root.appendChild(wrap);
}

/* interview (v1.13) ------------------------------------------------------- */
// DOM: .interview__media(img · credit) → (stepbar) → .interview__body(kicker → title → quote →
// interviewee → insights → implication → source). stepbar·kicker·source는 공통 삽입 단계가 배치한다.

function interviewInsights(list) {
  return (Array.isArray(list) ? list : []).slice(0, INTERVIEW_INSIGHTS_RANGE.max).map(objectOr);
}

function interviewInsightEl(item) {
  const li = el('li', 'interview__insight');
  li.appendChild(textEl('h3', 'interview__insight-heading', item.heading));
  appendIf(li, item.text, (v) => textEl('p', 'interview__insight-text', v));
  return li;
}

function interviewInsightsEl(items) {
  const ul = el('ul', 'interview__insights');
  ul.dataset.count = String(items.length);
  items.forEach((item) => ul.appendChild(interviewInsightEl(item)));
  return ul;
}

function interviewBodyEl(data) {
  const body = el('div', 'interview__body');
  body.appendChild(titleEl(data.title));
  body.appendChild(textEl('blockquote', 'interview__quote', data.quote));
  appendIf(body, data.interviewee, (v) => textEl('p', 'interview__interviewee', v));
  const insights = interviewInsights(data.insights);
  if (insights.length) body.appendChild(interviewInsightsEl(insights));
  appendIf(body, data.implication, (v) => textEl('p', 'interview__implication', v));
  return body;
}

function renderInterview(data, root) {
  const image = validImage(data.image);
  if (image) root.appendChild(mediaEl('interview__media', 'interview__image', image, data.id));
  root.appendChild(interviewBodyEl(data));
}

/* contrast (v1.14) ------------------------------------------------------- */
// DOM: (stepbar) → (kicker) → h2.slide__title → .slide__contrast(.contrast__side[left] → [right]) → (source).
// 각 side: label → headline → lines → stats → (v1.15) .contrast__media[data-count=1|2] > img.contrast__image[data-focus][data-fit] ×1~2 (v1.16). stepbar·kicker·source는 공통 삽입 단계가 배치한다.

function contrastList(list, max) {
  return (Array.isArray(list) ? list : []).slice(0, max);
}

function contrastLinesEl(lines) {
  const ul = el('ul', 'contrast__lines');
  lines.forEach((line) => appendIf(ul, line, (v) => textEl('li', 'contrast__line', v)));
  return ul;
}

function contrastStatEl(stat) {
  const data = objectOr(stat);
  const li = el('li', 'contrast__stat');
  appendIf(li, data.value, (v) => textEl('span', 'contrast__stat-value', v));
  appendIf(li, data.label, (v) => textEl('span', 'contrast__stat-label', v));
  return li;
}

function contrastStatsEl(stats) {
  const ul = el('ul', 'contrast__stats');
  stats.map(contrastStatEl).forEach((li) => { if (li.childNodes.length) ul.appendChild(li); });
  ul.dataset.count = String(ul.children.length);
  return ul;
}

function contrastSideEl(side, name, slideId) {
  const data = objectOr(side);
  const div = el('div', 'contrast__side');
  div.dataset.side = name;
  appendIf(div, data.label, (v) => textEl('p', 'contrast__label', v));
  appendIf(div, data.headline, (v) => textEl('p', 'contrast__headline', v));
  const lines = contrastList(data.lines, CONTRAST_MAX_LINES);
  if (lines.length) {
    const ul = contrastLinesEl(lines);
    if (ul.children.length) div.appendChild(ul);
  }
  const stats = contrastList(data.stats, CONTRAST_MAX_STATS);
  if (stats.length) {
    const ul = contrastStatsEl(stats);
    if (ul.children.length) div.appendChild(ul);
  }
  appendContrastImage(div, data.image, slideId);
  return div;
}

// v1.16: side.image(객체 1개 또는 배열)를 유효한 사진 목록(최대 2개)으로 정규화한다.
function contrastImages(image) {
  const list = Array.isArray(image) ? image.slice(0, CONTRAST_MAX_IMAGES) : [image];
  return list.map(validImage).filter(Boolean);
}

function contrastImageEl(image, slideId) {
  const img = focusImageEl(image, 'contrast__image', slideId);
  img.dataset.fit = pickAllowed(image.fit, CONTRAST_FITS);
  return img;
}

// v1.15/v1.16: 유효한 사진이 있으면 side 맨 끝에 .contrast__media[data-count] > img.contrast__image(순서대로)를 붙인다.
function appendContrastImage(div, image, slideId) {
  const images = contrastImages(image);
  if (!images.length) return;
  const media = el('div', 'contrast__media');
  media.dataset.count = String(images.length);
  images.forEach((item) => media.appendChild(contrastImageEl(item, slideId)));
  div.appendChild(media);
  div.dataset.hasImage = '';
}

function renderContrast(data, root) {
  root.appendChild(titleEl(data.title));
  const wrap = el('div', 'slide__contrast');
  CONTRAST_SIDES.forEach((name) => wrap.appendChild(contrastSideEl(data[name], name, data.id)));
  root.appendChild(wrap);
}

/* dot-groups (v1.22) ------------------------------------------------------ */
// DOM: title → .slide__dot-groups(.dotgroups__plot(groups → alt → legend) → .dotgroups__summary).
// 점 svg는 1단위 = 1px(width·height = viewBox). 대체 텍스트는 .dotgroups__alt 하나가 맡는다.

function dotCount(value, max) {
  return Number.isInteger(value) ? Math.min(Math.max(value, 0), max) : 0;
}

// 세로 DOTGROUPS_DOT.rows개씩 위→아래로 채우고 다음 열로 간다. 앞의 hits개가 강조 점.
function dotgroupsDotsEl(total, hits) {
  const { rows, radius, pitch } = DOTGROUPS_DOT;
  const span = (count) => Math.max(count - 1, 0) * pitch + radius * 2;
  const width = span(Math.ceil(total / rows));
  const height = span(rows);
  const svg = svgEl('svg', 'dotgroups__dots', {
    viewBox: `0 0 ${width} ${height}`, width, height, 'aria-hidden': 'true', focusable: 'false',
  });
  for (let i = 0; i < total; i += 1) {
    svg.appendChild(svgEl('circle', 'dotgroups__dot', {
      cx: radius + Math.floor(i / rows) * pitch, cy: radius + (i % rows) * pitch, r: radius, 'data-hit': String(i < hits),
    }));
  }
  return svg;
}

function dotgroupsRatioEl(ratio) {
  const p = el('p', 'dotgroups__ratio');
  p.appendChild(textEl('span', 'dotgroups__ratio-label', '비율'));
  p.appendChild(textEl('span', 'dotgroups__ratio-value', ratio));
  return p;
}

function dotgroupsGroupEl(group, index, flagged) {
  const total = dotCount(group.total, DOTGROUPS_MAX_DOTS);
  const hits = dotCount(group.hits, total);
  const li = el('li', 'dotgroups__group');
  li.dataset.pos = String(index);
  li.dataset.flagged = String(flagged);
  li.appendChild(textEl('h3', 'dotgroups__name', group.name));
  if (flagged) li.appendChild(textEl('p', 'dotgroups__flag', group.flag));
  appendIf(li, group.ratio, dotgroupsRatioEl);
  li.appendChild(textEl('p', 'dotgroups__count', `${total}개 중 ${hits}개`));
  li.appendChild(dotgroupsDotsEl(total, hits));
  return li;
}

// flag는 한 그룹에만 쓴다(여러 개면 첫 번째만, 검증에서 경고).
function dotgroupsGroupsEl(groups) {
  const list = el('ul', 'dotgroups__groups');
  const flaggedIndex = groups.findIndex((g) => !isMissing(g.flag));
  groups.forEach((group, i) => list.appendChild(dotgroupsGroupEl(group, i, i === flaggedIndex)));
  return list;
}

function dotgroupsAltEl(alt) {
  const node = el('span', 'dotgroups__alt');
  node.setAttribute('role', 'img');
  node.setAttribute('aria-label', String(alt ?? ''));
  return node;
}

function dotgroupsLegendEl(legend) {
  const list = el('ul', 'dotgroups__legend');
  DOTGROUPS_LEGEND_KINDS.filter((kind) => !isMissing(legend[kind])).forEach((kind) => {
    const li = el('li', 'dotgroups__legend-item');
    li.dataset.kind = kind;
    if (kind !== 'unit') {
      const swatch = el('span', 'dotgroups__swatch');
      swatch.setAttribute('aria-hidden', 'true');
      li.appendChild(swatch);
    }
    list.appendChild(appendRichText(li, legend[kind]));
  });
  return list;
}

function dotgroupsFactsEl(facts) {
  const list = el('ul', 'dotgroups__facts');
  facts.forEach((fact) => {
    const li = el('li', 'dotgroups__fact');
    appendIf(li, fact.value, (v) => textEl('span', 'dotgroups__fact-value', v));
    appendIf(li, fact.text, (v) => textEl('span', 'dotgroups__fact-text', v));
    list.appendChild(li);
  });
  return list;
}

function dotgroupsCaveatEl(raw) {
  const caveat = objectOr(raw);
  const lines = Array.isArray(caveat.lines) ? caveat.lines.slice(0, DOTGROUPS_MAX_CAVEAT_LINES) : [];
  const box = el('div', 'dotgroups__caveat');
  appendIf(box, caveat.heading, (v) => textEl('p', 'dotgroups__caveat-heading', v));
  lines.forEach((line) => box.appendChild(textEl('p', 'dotgroups__caveat-line', line)));
  return box;
}

function dotgroupsSummaryEl(summary) {
  const facts = Array.isArray(summary.facts) ? summary.facts.slice(0, DOTGROUPS_FACTS_RANGE.max).map(objectOr) : [];
  const aside = el('aside', 'dotgroups__summary');
  appendIf(aside, summary.heading, (v) => textEl('h3', 'dotgroups__summary-heading', v));
  aside.appendChild(dotgroupsFactsEl(facts));
  appendIf(aside, summary.caveat, dotgroupsCaveatEl);
  return aside;
}

function renderDotGroups(data, root) {
  const groups = (Array.isArray(data.groups) ? data.groups : []).slice(0, DOTGROUPS_RANGE.max).map(objectOr);
  root.appendChild(titleEl(data.title));
  const wrap = el('div', 'slide__dot-groups');
  const plot = el('div', 'dotgroups__plot');
  plot.append(dotgroupsGroupsEl(groups), dotgroupsAltEl(data.alt), dotgroupsLegendEl(objectOr(data.legend)));
  wrap.append(plot, dotgroupsSummaryEl(objectOr(data.summary)));
  root.appendChild(wrap);
}

/* scenario-grid (v1.26) --------------------------------------------------- */
// DOM: title → .slide__scenario-grid(table.sgrid__table → .sgrid__conclusion). cells는 행 우선 순서(data-pos 0~3).

function sgridHeadEl(className, value, scope) {
  const th = textEl('th', className, value);
  th.scope = scope;
  return th;
}

function sgridTheadEl(colHeads) {
  const tr = el('tr');
  tr.appendChild(el('td', 'sgrid__corner'));
  colHeads.forEach((head) => tr.appendChild(sgridHeadEl('sgrid__colhead', head, 'col')));
  const thead = el('thead');
  thead.appendChild(tr);
  return thead;
}

function sgridCellEl(raw, pos) {
  const cell = objectOr(raw);
  const td = el('td', 'sgrid__cell');
  td.dataset.tone = pickAllowed(cell.tone, SGRID_TONES);
  td.dataset.pos = String(pos);
  SGRID_CELL_LIMITS.forEach(([field]) => appendIf(td, cell[field], (v) => textEl('p', `sgrid__${field}`, v)));
  return td;
}

function sgridTbodyEl(rowHeads, cells) {
  const tbody = el('tbody');
  rowHeads.forEach((head, row) => {
    const tr = el('tr', 'sgrid__row');
    tr.appendChild(sgridHeadEl('sgrid__rowhead', head, 'row'));
    for (let col = 0; col < SGRID_SIZE; col += 1) {
      const pos = row * SGRID_SIZE + col;
      tr.appendChild(sgridCellEl(cells[pos], pos));
    }
    tbody.appendChild(tr);
  });
  return tbody;
}

function sgridConclusionEl(conclusion) {
  const box = el('div', 'sgrid__conclusion');
  box.appendChild(textEl('p', 'sgrid__conclusion-text', conclusion.text));
  appendIf(box, conclusion.note, (v) => textEl('p', 'sgrid__conclusion-note', v));
  return box;
}

// 머리글이 모자라도 2×2 모양을 유지한다(누락은 검증에서 경고).
function sgridHeads(list) {
  return Array.from({ length: SGRID_SIZE }, (_, i) => (Array.isArray(list) ? list[i] : null));
}

function renderScenarioGrid(data, root) {
  const table = el('table', 'sgrid__table');
  table.append(
    sgridTheadEl(sgridHeads(data.colHeads)),
    sgridTbodyEl(sgridHeads(data.rowHeads), Array.isArray(data.cells) ? data.cells : []),
  );
  const wrap = el('div', 'slide__scenario-grid');
  wrap.appendChild(table);
  const conclusion = objectOr(data.conclusion);
  if (!isMissing(conclusion.text)) wrap.appendChild(sgridConclusionEl(conclusion));
  root.append(titleEl(data.title), wrap);
}

const RENDERERS = {
  cover: renderCover,
  section: renderSection,
  bullets: renderBullets,
  'two-column': renderTwoColumn,
  image: renderImage,
  stats: renderStats,
  quote: renderQuote,
  closing: renderClosing,
  references: renderReferences,
  'big-number': renderBigNumber,
  process: renderProcess,
  chart: renderChart,
  comparison: renderComparison,
  split: renderSplit,
  matrix: renderMatrix,
  cards: renderCards,
  band: renderBand,
  tree: renderTree,
  equation: renderEquation,
  pillars: renderPillars,
  roc: renderRoc,
  'data-panels': renderDataPanels,
  iceberg: renderIceberg,
  interview: renderInterview,
  contrast: renderContrast,
  'dot-groups': renderDotGroups,
  'scenario-grid': renderScenarioGrid,
};

/* 공통 필드 (kicker · source · step) -------------------------------------- */

function hasStepbar(data, steps) {
  return !NO_STEPBAR_TYPES.includes(data.renderType)
    && Number.isInteger(data.step) && data.step >= 0
    && steps.length > 0;
}

function stepbarItemEl(label, index, current) {
  const position = index + 1;
  const li = el('li', 'stepbar__item');
  if (current > 0 && position < current) li.classList.add('is-done');
  if (position === current) {
    li.classList.add('is-current');
    li.setAttribute('aria-current', 'step');
  }
  const num = el('span', 'stepbar__index');
  num.textContent = String(position);
  li.appendChild(num);
  li.appendChild(textEl('span', 'stepbar__label', label));
  return li;
}

// 진행 표시줄은 캔버스 첫 자식으로 둔다(위치는 designer가 안전 영역 상단에 지정).
function insertStepbar(data, root, steps) {
  if (!hasStepbar(data, steps)) return;
  // 범위를 넘는 step은 강조 없이(0과 동일) 그린다.
  const current = data.step <= steps.length ? data.step : 0;
  root.dataset.step = String(current);
  const ol = el('ol', 'stepbar');
  ol.setAttribute('aria-label', '진행 단계');
  steps.forEach((label, i) => ol.appendChild(stepbarItemEl(label, i, current)));
  const anchor = STEPBAR_AFTER[data.renderType] && root.querySelector(STEPBAR_AFTER[data.renderType]);
  if (anchor) anchor.after(ol);
  else root.prepend(ol);
}

// kicker는 첫 .slide__title 바로 앞에 둔다. 제목이 없으면 split__text 또는 슬라이드 맨 앞.
function insertKicker(data, root) {
  if (NO_KICKER_TYPES.includes(data.renderType) || isMissing(data.kicker)) return;
  const kicker = textEl('p', 'slide__kicker', data.kicker);
  const title = root.querySelector('.slide__title');
  if (title) {
    title.before(kicker);
    return;
  }
  const container = root.querySelector(KICKER_FALLBACK_CONTAINER) ?? root;
  container.prepend(kicker);
}

// 배경 사진 로드 실패 시 배경 관련 속성을 지워 일반 슬라이드로 되돌린다.
function fallbackToPlainSlide(root, bg) {
  BACKGROUND_ATTRS.forEach((key) => delete root.dataset[key]);
  bg.hidden = true;
}

function backgroundEl(image, slideId, root) {
  const bg = el('div', 'slide__bg');
  bg.appendChild(focusImageEl(image, 'slide__bg-image', slideId, () => fallbackToPlainSlide(root, bg)));
  const overlay = el('div', 'slide__bg-overlay');
  overlay.setAttribute('aria-hidden', 'true');
  bg.appendChild(overlay);
  appendIf(bg, image.credit, creditEl);
  return bg;
}

// .slide__bg는 진행 표시줄보다 앞인 캔버스 첫 자식. bgImage는 normalizeSlide에서 허용 타입만 남긴다.
function insertBackground(data, root) {
  const image = data.bgImage;
  if (!image) return;
  root.dataset.hasBg = '';
  root.dataset.overlay = pickAllowed(image.overlay, BACKGROUND_OVERLAYS);
  root.prepend(backgroundEl(image, data.id, root));
}

function appendSource(data, root) {
  if (NO_COMMON_SOURCE_TYPES.includes(data.renderType) || isMissing(data.source)) return;
  const selector = SOURCE_CONTAINER[data.renderType];
  const container = (selector && root.querySelector(selector)) ?? root;
  container.appendChild(textEl('p', 'slide__source', data.source));
}

/* ------------------------------------------------------------------ */
/* 검증 · 정규화                                                       */
/* ------------------------------------------------------------------ */

function isMissing(value) {
  return value == null || value === '' || (Array.isArray(value) && value.length === 0);
}

function validateDeck(data) {
  if (!data || typeof data !== 'object') throw new Error('slides.json 최상위 값이 객체가 아닙니다.');
  if (!Array.isArray(data.slides) || data.slides.length === 0) {
    throw new Error('slides 배열이 없거나 비어 있습니다.');
  }
  if (isMissing(data.version)) console.warn('[slides] version 필드가 없습니다.');
  else if (!SUPPORTED_VERSIONS.includes(String(data.version))) {
    console.warn(`[slides] 지원하지 않는 스키마 version "${data.version}" (지원: ${SUPPORTED_VERSIONS.join(', ')})`);
  }
  if (isMissing(data.meta?.title)) console.warn('[slides] meta.title 필드가 없습니다.');
  if (data.meta?.aspectRatio !== '16:9') console.warn('[slides] meta.aspectRatio는 "16:9"여야 합니다.');
}

function validateReferences(slide, label) {
  if (!isMissing(slide.category) && !REFERENCE_CATEGORY_LABELS[slide.category]) {
    console.warn(`[slides] ${label}: 알 수 없는 category "${slide.category}" — 기타로 표시합니다.`);
  }
  if (slide.items != null && !Array.isArray(slide.items)) {
    console.warn(`[slides] ${label}: items는 배열이어야 합니다.`);
    return;
  }
  const items = slide.items ?? [];
  if (items.length > MAX_REFERENCE_ITEMS) {
    console.warn(`[slides] ${label}: items ${items.length}개 — 슬라이드당 최대 ${MAX_REFERENCE_ITEMS}개입니다. 슬라이드를 분할하세요.`);
  }
  items.forEach((item, i) => {
    const data = item && typeof item === 'object' ? item : {};
    REFERENCE_ITEM_FIELDS
      .filter((field) => isMissing(data[field]))
      .forEach((field) => console.warn(`[slides] ${label}: items[${i}] 필수 필드 "${field}" 누락`));
  });
}

function warnRange(label, name, count, { min, max }) {
  if (count < min || count > max) {
    console.warn(`[slides] ${label}: ${name} ${count}개 — ${min}~${max}개여야 합니다.`);
  }
}

function warnTextLimits(slide, label, limits = []) {
  limits.forEach(([field, max]) => {
    const value = slide[field];
    if (typeof value === 'string' && value.length > max) {
      console.warn(`[slides] ${label}: ${field} ${value.length}자 — ${max}자 이내여야 합니다.`);
    }
  });
}

function warnArrayField(slide, label, field) {
  if (slide[field] != null && !Array.isArray(slide[field])) {
    console.warn(`[slides] ${label}: ${field}는 배열이어야 합니다.`);
    return false;
  }
  return Array.isArray(slide[field]);
}

function validateRedesignHead(section, name) {
  const L = REDESIGN_LIMITS;
  if (isMissing(section.label)) console.warn(`[slides] ${name}: 필수 필드 "label" 누락`);
  if (isMissing(section.title)) console.warn(`[slides] ${name}: 필수 필드 "title" 누락`);
  warnTextLimits(section, name, [['label', L.label], ['title', L.title], ['caption', L.caption]]);
}

function validateRedesignAsIs(section, name) {
  const steps = warnArrayField(section, name, 'steps') ? section.steps : [];
  warnRange(name, 'steps', steps.length, REDESIGN_STEPS_RANGE);
  steps.forEach((step, i) => {
    if (typeof step !== 'string' || !step.trim()) {
      console.warn(`[slides] ${name}: steps[${i}] — AS-IS 단계는 비어 있지 않은 문자열이어야 합니다.`);
    } else if (step.length > REDESIGN_LIMITS.step) {
      console.warn(`[slides] ${name}: steps[${i}] ${step.length}자 — ${REDESIGN_LIMITS.step}자 이내여야 합니다.`);
    }
  });
}

function validateRedesignToBe(section, name) {
  const L = REDESIGN_LIMITS;
  const steps = warnArrayField(section, name, 'steps') ? section.steps : [];
  warnRange(name, 'steps', steps.length, REDESIGN_STEPS_RANGE);
  steps.forEach((step, i) => {
    const stepName = `${name} steps[${i}]`;
    if (!step || typeof step !== 'object') {
      console.warn(`[slides] ${stepName}: TO-BE 단계는 { label, ai, human } 객체여야 합니다.`);
      return;
    }
    ['label', 'ai', 'human'].filter((f) => isMissing(step[f]))
      .forEach((f) => console.warn(`[slides] ${stepName}: 필수 필드 "${f}" 누락`));
    warnTextLimits(step, stepName, [['label', L.stepLabel], ['ai', L.ai], ['human', L.human]]);
  });
}

function validateProcessComparison(slide, label) {
  if (!isMissing(slide.steps)) console.warn(`[slides] ${label}: layout "comparison"은 steps 대신 sections를 씁니다 — steps는 무시합니다.`);
  if (!isMissing(slide.caption)) console.warn(`[slides] ${label}: layout "comparison"은 caption 대신 sections[].caption을 씁니다 — 표시하지 않습니다.`);
  const sections = warnArrayField(slide, label, 'sections') ? slide.sections : [];
  if (sections.length !== REDESIGN_SECTIONS) {
    console.warn(`[slides] ${label}: sections ${sections.length}개 — 정확히 ${REDESIGN_SECTIONS}개([AS-IS, TO-BE])여야 합니다.`);
  }
  const [asIs, toBe] = redesignSections(slide);
  validateRedesignHead(asIs, `${label} sections[0]`);
  validateRedesignAsIs(asIs, `${label} sections[0]`);
  validateRedesignHead(toBe, `${label} sections[1]`);
  validateRedesignToBe(toBe, `${label} sections[1]`);
}

function validateProcess(slide, label) {
  if (isProcessComparison(slide)) {
    validateProcessComparison(slide, label);
    return;
  }
  (Array.isArray(slide.steps) ? slide.steps : []).forEach((step, i) => {
    const data = step && typeof step === 'object' ? step : {};
    if (isMissing(data.label)) console.warn(`[slides] ${label}: steps[${i}] 필수 필드 "label" 누락`);
    warnTextLimits(data, `${label} steps[${i}]`, [['label', 12], ['text', 40], ['gate', 20]]);
    if (!isMissing(data.gate) && i === slide.steps.length - 1) {
      console.warn(`[slides] ${label}: steps[${i}].gate — 마지막 단계에는 gate를 쓰지 않습니다. 표시하지 않습니다.`);
    }
  });
  if (slide.layout != null && !PROCESS_LAYOUTS.includes(slide.layout)) {
    console.warn(`[slides] ${label}: layout ${JSON.stringify(slide.layout)} — ${PROCESS_LAYOUTS.join(' | ')}만 허용합니다. 기본 배치로 표시합니다.`);
  }
}

function validateEquationPart(part, name) {
  const data = objectOr(part);
  if (isMissing(data.label)) console.warn(`[slides] ${name}: 필수 필드 "label" 누락`);
  warnTextLimits(data, name, [['label', EQUATION_LIMITS.label], ['text', EQUATION_LIMITS.text]]);
}

function validateEquationOperators(slide, label, termCount) {
  if (slide.operators == null) return;
  const ops = Array.isArray(slide.operators) ? slide.operators : [];
  const expected = Math.max(termCount - 1, 0);
  if (!Array.isArray(slide.operators) || ops.length !== expected) {
    console.warn(`[slides] ${label}: operators 길이 ${ops.length} ≠ terms−1(${expected}) — 부족한 자리는 "${EQUATION_DEFAULT_OP}"로 채우고 남는 값은 무시합니다.`);
  }
  ops.forEach((op, i) => {
    const text = op == null ? '' : String(op);
    if (!text || text.length > EQUATION_LIMITS.operator) {
      console.warn(`[slides] ${label}: operators[${i}] ${JSON.stringify(op)} — 1~${EQUATION_LIMITS.operator}자여야 합니다.`);
    }
  });
}

function validateEquation(slide, label) {
  const terms = warnArrayField(slide, label, 'terms') ? slide.terms : [];
  if (terms.length) warnRange(label, 'terms', terms.length, EQUATION_TERMS_RANGE);
  terms.forEach((term, i) => validateEquationPart(term, `${label} terms[${i}]`));
  if (slide.result != null) validateEquationPart(slide.result, `${label} result`);
  validateEquationOperators(slide, label, terms.length);
}

function validatePillarPart(part, name) {
  const data = objectOr(part);
  if (isMissing(data.value) && isMissing(data.title)) console.warn(`[slides] ${name}: "value" 또는 "title" 중 하나는 필수입니다.`);
  warnTextLimits(data, name, PILLAR_FIELDS.map((field) => [field, PILLAR_LIMITS[field]]));
  warnAllowed(name, 'tone', data.tone, PILLAR_TONES);
}

function validatePillars(slide, label) {
  const pillars = warnArrayField(slide, label, 'pillars') ? slide.pillars : [];
  if (pillars.length) warnRange(label, 'pillars', pillars.length, PILLARS_RANGE);
  pillars.forEach((pillar, i) => validatePillarPart(pillar, `${label} pillars[${i}]`));
  if (slide.base != null) validatePillarPart(slide.base, `${label} base`);
}

function validateRocPoints(points, name) {
  if (!Array.isArray(points)) {
    console.warn(`[slides] ${name}: 필수 필드 "points" 누락 또는 배열 아님 — 곡선을 그리지 않습니다.`);
    return;
  }
  const bad = points.filter((p) => !isRocPoint(p)).length;
  if (bad) console.warn(`[slides] ${name}: points 중 ${bad}개가 [x, y](0~1 숫자) 형식이 아닙니다 — 제외하고 그립니다.`);
  if (points.length - bad < 2) console.warn(`[slides] ${name}: 유효한 points가 2개 미만 — 곡선을 그리지 않습니다.`);
}

function validateRocCurve(curve, i, label) {
  const data = objectOr(curve);
  const name = `${label} curves[${i}]`;
  if (isMissing(data.name)) console.warn(`[slides] ${name}: 필수 필드 "name" 누락`);
  validateRocPoints(data.points, name);
  warnAllowed(name, 'style', data.style, ROC_STYLES);
  warnTextLimits(data, name, [['name', ROC_LIMITS.name], ['desc', ROC_LIMITS.desc]]);
  if (data.auc != null && typeof data.auc !== 'string') console.warn(`[slides] ${name}: auc는 문자열이어야 합니다 (예: "0.78").`);
}

function validateRocCurves(slide, label) {
  const curves = warnArrayField(slide, label, 'curves') ? slide.curves : [];
  if (curves.length) warnRange(label, 'curves', curves.length, ROC_CURVES_RANGE);
  curves.forEach((c, i) => validateRocCurve(c, i, label));
  const fills = curves.filter((c) => objectOr(c).fill === true).length;
  if (fills > 1) console.warn(`[slides] ${label}: fill 곡선 ${fills}개 — 하나만 권장합니다. 첫 번째만 면을 그립니다.`);
  return curves.map((c) => objectOr(c).id).filter((id) => !isMissing(id));
}

function validateRocMarkers(slide, label, curveIds) {
  if (!warnArrayField(slide, label, 'markers')) return 0;
  slide.markers.forEach((raw, i) => {
    const m = objectOr(raw);
    const name = `${label} markers[${i}]`;
    if (!isRocPoint(m.point)) console.warn(`[slides] ${name}: point는 [x, y](0~1 숫자)여야 합니다 — 표시하지 않습니다.`);
    if (!isMissing(m.curve) && !curveIds.includes(m.curve)) console.warn(`[slides] ${name}: curve "${m.curve}"와 같은 id의 곡선이 없습니다.`);
    warnAllowed(name, 'style', m.style, ROC_MARKER_STYLES);
  });
  return slide.markers.length;
}

function validateRocNote(note, label) {
  if (note == null) return 0;
  const data = objectOr(note);
  if (!isRocPoint(data.at)) console.warn(`[slides] ${label}: note.at은 [x, y](0~1 숫자)여야 합니다 — 노트와 지시선을 그리지 않습니다.`);
  const items = Array.isArray(data.items) ? data.items : [];
  items.forEach((raw, i) => {
    const lines = Array.isArray(objectOr(raw).lines) ? objectOr(raw).lines : [];
    warnStringList(lines, `${label} note.items[${i}]`, 'lines', ROC_LIMITS.lines, ROC_LIMITS.line);
  });
  return items.length;
}

function validateRoc(slide, label) {
  warnTextLimits(slide, label, [['title', ROC_LIMITS.title]]);
  const axes = objectOr(slide.axes);
  ['x', 'y'].forEach((key) => {
    if (isMissing(axes[key])) console.warn(`[slides] ${label}: 필수 필드 "axes.${key}" 누락`);
  });
  warnTextLimits(axes, `${label} axes`, [['x', ROC_LIMITS.axis], ['y', ROC_LIMITS.axis]]);
  const curveIds = validateRocCurves(slide, label);
  const markerCount = validateRocMarkers(slide, label, curveIds);
  const itemCount = validateRocNote(slide.note, label);
  if (slide.note != null && markerCount !== itemCount) {
    console.warn(`[slides] ${label}: markers ${markerCount}개 ≠ note.items ${itemCount}개 — 짝이 맞는 앞쪽만 지시선으로 잇습니다.`);
  }
  if (warnArrayField(slide, label, 'takeaways')) {
    warnRange(label, 'takeaways', slide.takeaways.length, ROC_TAKEAWAYS_RANGE);
    warnStringList(slide.takeaways, label, 'takeaways', ROC_TAKEAWAYS_RANGE.max, ROC_LIMITS.takeaway);
  }
}

function validateTwoColumn(slide, label) {
  ['left', 'right'].forEach((side) => {
    const column = slide[side];
    if (column && typeof column === 'object') warnAllowed(label, `${side}.tone`, column.tone, COLUMN_TONES);
  });
}

function validateMatrixAxes(axes, label) {
  ['x', 'y'].forEach((key) => {
    const axis = objectOr(axes[key]);
    if (isMissing(axis.label)) console.warn(`[slides] ${label}: 필수 필드 "axes.${key}.label" 누락`);
    warnTextLimits(axis, `${label} axes.${key}`, [['label', 12], ['low', 12], ['high', 12]]);
  });
}

function validateQuadrant(q, i, label, seen) {
  const data = objectOr(q);
  const name = `${label} quadrants[${i}]`;
  if (!MATRIX_POSITIONS.includes(data.position)) {
    console.warn(`[slides] ${name}: position ${JSON.stringify(data.position)} — ${MATRIX_POSITIONS.join(' | ')} 중 하나여야 합니다. 표시하지 않습니다.`);
  } else if (seen.has(data.position)) {
    console.warn(`[slides] ${name}: position "${data.position}" 중복 — 첫 번째 사분면만 표시합니다.`);
  }
  seen.add(data.position);
  if (isMissing(data.label)) console.warn(`[slides] ${name}: 필수 필드 "label" 누락`);
  warnTextLimits(data, name, [['label', 16], ['text', 50]]);
  warnAllowed(name, 'tone', data.tone, MATRIX_TONES);
  if (data.items == null) return;
  if (!Array.isArray(data.items)) {
    console.warn(`[slides] ${name}: items는 배열이어야 합니다.`);
    return;
  }
  if (data.items.length > MATRIX_MAX_ITEMS) console.warn(`[slides] ${name}: items ${data.items.length}개 — 최대 ${MATRIX_MAX_ITEMS}개입니다.`);
  data.items.forEach((item, j) => {
    if (typeof item === 'string' && item.length > 16) console.warn(`[slides] ${name}: items[${j}] ${item.length}자 — 16자 이내여야 합니다.`);
  });
}

function validateMatrix(slide, label) {
  validateMatrixAxes(objectOr(slide.axes), label);
  const seen = new Set();
  (Array.isArray(slide.quadrants) ? slide.quadrants : []).forEach((q, i) => validateQuadrant(q, i, label, seen));
}

function validateChart(slide, label) {
  const chart = slide.chart;
  if (!chart || typeof chart !== 'object') return;
  if (!CHART_KINDS.includes(chart.kind)) {
    console.warn(`[slides] ${label}: chart.kind "${chart.kind}" — ${CHART_KINDS.map((k) => `"${k}"`).join(' | ')}이어야 합니다. bar로 표시합니다.`);
  }
  if (!Array.isArray(chart.data)) {
    console.warn(`[slides] ${label}: 필수 필드 "chart.data"(배열) 누락`);
    return;
  }
  warnRange(label, 'chart.data', chart.data.length, CHART_DATA_RANGE);
  chart.data.forEach((item, i) => {
    const data = item && typeof item === 'object' ? item : {};
    if (isMissing(data.label)) console.warn(`[slides] ${label}: chart.data[${i}] 필수 필드 "label" 누락`);
    warnTextLimits(data, `${label} chart.data[${i}]`, [['label', 10]]);
  });
}

function validateComparison(slide, label) {
  const columns = Array.isArray(slide.columns) ? slide.columns : [];
  columns.forEach((col, i) => {
    if (typeof col === 'string' && col.length > 20) console.warn(`[slides] ${label}: columns[${i}] ${col.length}자 — 20자 이내여야 합니다.`);
  });
  const isRoadmap = validateComparisonLayout(slide, label);
  if (isRoadmap) warnRange(label, 'columns', columns.length, ROADMAP_COLUMNS_RANGE);
  if (!warnArrayField(slide, label, 'rows')) return;
  warnRange(label, 'rows', slide.rows.length, isRoadmap ? ROADMAP_ROWS_RANGE : COMPARISON_ROWS_RANGE);
  const cellLimit = comparisonCellLimit(columns.length, isRoadmap);
  slide.rows.forEach((row, i) => {
    const data = row && typeof row === 'object' ? row : {};
    if (isMissing(data.label)) console.warn(`[slides] ${label}: rows[${i}] 필수 필드 "label" 누락`);
    warnTextLimits(data, `${label} rows[${i}]`, [['label', 10]]);
    const values = Array.isArray(data.values) ? data.values : [];
    if (values.length !== columns.length) {
      console.warn(`[slides] ${label}: rows[${i}].values 길이 ${values.length} ≠ columns 수 ${columns.length}`);
    }
    values.forEach((v, j) => {
      if (typeof v === 'string' && v.length > cellLimit) console.warn(`[slides] ${label}: rows[${i}].values[${j}] ${v.length}자 — 열 ${columns.length}개일 때 ${cellLimit}자 이내여야 합니다.`);
    });
    validateComparisonMarks(data, values.length, `${label} rows[${i}]`);
  });
  warnIndex(label, 'highlight', slide.highlight, columns.length);
  warnIndex(label, 'highlightRow', slide.highlightRow, slide.rows.length);
}

// layout이 허용값이면 roadmap 여부를 돌려준다. 알 수 없는 값은 경고 후 기본 표로 취급.
function validateComparisonLayout(slide, label) {
  if (slide.layout == null) return false;
  if (!COMPARISON_LAYOUTS.includes(slide.layout)) {
    console.warn(`[slides] ${label}: layout ${JSON.stringify(slide.layout)} — ${COMPARISON_LAYOUTS.join(' | ')}만 허용합니다. 기본 표로 표시합니다.`);
    return false;
  }
  return slide.layout === 'roadmap';
}

function comparisonCellLimit(columnCount, isRoadmap) {
  const limits = isRoadmap ? ROADMAP_CELL_LIMIT : COMPARISON_CELL_LIMIT;
  return columnCount >= COMPARISON_WIDE_COLUMNS ? limits.wide : limits.normal;
}

function warnIndex(label, name, value, length) {
  if (value != null && !(Number.isInteger(value) && value >= 0 && value < length)) {
    console.warn(`[slides] ${label}: ${name} ${JSON.stringify(value)} — 0~${length - 1} 범위의 정수여야 합니다.`);
  }
}

function validateComparisonMarks(row, valueCount, label) {
  if (row.marks == null) return;
  if (!Array.isArray(row.marks)) {
    console.warn(`[slides] ${label}: marks는 배열이어야 합니다.`);
    return;
  }
  if (row.marks.length !== valueCount) console.warn(`[slides] ${label}: marks 길이 ${row.marks.length} ≠ values 길이 ${valueCount}`);
  row.marks.forEach((mark, j) => {
    if (mark != null && !COMPARISON_MARKS.includes(mark)) {
      console.warn(`[slides] ${label}: marks[${j}] ${JSON.stringify(mark)} — null | ${COMPARISON_MARKS.map((m) => `"${m}"`).join(' | ')} 중 하나여야 합니다. 표시하지 않습니다.`);
    }
  });
}

function validateSplit(slide, label) {
  const hasBullets = Array.isArray(slide.bullets) && slide.bullets.length > 0;
  const hasImage = slide.image && typeof slide.image === 'object';
  if (!hasBullets && isMissing(slide.body) && !hasImage) {
    console.warn(`[slides] ${label}: bullets | body | image 중 하나 이상이 필요합니다.`);
  }
  if (hasBullets) {
    if (slide.bullets.length > SPLIT_MAX_BULLETS) console.warn(`[slides] ${label}: bullets ${slide.bullets.length}개 — 최대 ${SPLIT_MAX_BULLETS}개입니다.`);
    slide.bullets.forEach((b, i) => {
      const text = typeof b === 'string' ? b : b?.text;
      if (typeof text === 'string' && text.length > 50) console.warn(`[slides] ${label}: bullets[${i}] ${text.length}자 — 50자 이내여야 합니다.`);
    });
  }
  if (hasImage) {
    ['src', 'alt']
      .filter((field) => isMissing(slide.image[field]))
      .forEach((field) => console.warn(`[slides] ${label}: 필수 필드 "image.${field}" 누락`));
    warnAllowed(label, 'image.focus', slide.image.focus, COVER_FOCUSES);
  }
  if (slide.imageSide != null && !['left', 'right'].includes(slide.imageSide)) {
    console.warn(`[slides] ${label}: imageSide "${slide.imageSide}" — "left" | "right"이어야 합니다. right로 표시합니다.`);
  }
  validateSplitRatio(slide, label, hasBullets);
}

function validateSplitRatio(slide, label, hasBullets) {
  warnAllowed(label, 'imageRatio', slide.imageRatio, SPLIT_IMAGE_RATIOS);
  if (slide.imageRatio !== SPLIT_WIDE_IMAGE_LIMITS.ratio) return;
  const { ratio, bullets, body } = SPLIT_WIDE_IMAGE_LIMITS;
  if (hasBullets && slide.bullets.length > bullets) {
    console.warn(`[slides] ${label}: imageRatio "${ratio}"이면 bullets 최대 ${bullets}개입니다 (현재 ${slide.bullets.length}개).`);
  }
  if (typeof slide.body === 'string' && slide.body.length > body) {
    console.warn(`[slides] ${label}: imageRatio "${ratio}"이면 body ${body}자 이내여야 합니다 (현재 ${slide.body.length}자).`);
  }
}

// 사진 객체 공통 검증 (cards · band · background). 유효하면 true.
function validateImageObject(image, label, name) {
  if (typeof image !== 'object' || image === null || Array.isArray(image)) {
    console.warn(`[slides] ${label}: ${name}은(는) 객체여야 합니다 — 사진 없이 표시합니다.`);
    return false;
  }
  if (isMissing(image.src)) {
    console.warn(`[slides] ${label}: 필수 필드 "${name}.src" 누락 — 사진 없이 표시합니다.`);
    return false;
  }
  if (isMissing(image.alt)) console.warn(`[slides] ${label}: 필수 필드 "${name}.alt" 누락 — 빈 alt로 표시합니다.`);
  warnAllowed(label, `${name}.focus`, image.focus, COVER_FOCUSES);
  return true;
}

function warnStringList(list, label, name, maxCount, maxLength) {
  if (list.length > maxCount) console.warn(`[slides] ${label}: ${name} ${list.length}개 — 최대 ${maxCount}개입니다.`);
  list.forEach((item, i) => {
    const text = typeof item === 'string' ? item : item?.text;
    if (typeof text === 'string' && text.length > maxLength) {
      console.warn(`[slides] ${label}: ${name}[${i}] ${text.length}자 — ${maxLength}자 이내여야 합니다.`);
    }
  });
}

function validateCard(card, i, label) {
  const data = objectOr(card);
  const name = `${label} cards[${i}]`;
  if (isMissing(data.title)) console.warn(`[slides] ${name}: 필수 필드 "title" 누락`);
  const hasImage = data.image != null && validateImageObject(data.image, name, 'image');
  const limits = hasImage ? CARD_LIMITS.image : CARD_LIMITS.plain;
  warnTextLimits(data, name, [['label', CARD_LIMITS.label], ['title', CARD_LIMITS.title], ['value', CARD_LIMITS.value], ['text', limits.text]]);
  warnAllowed(name, 'tone', data.tone, CARD_TONES);
  if (!isMissing(data.text) && !isMissing(data.bullets)) {
    console.warn(`[slides] ${name}: text와 bullets는 둘 중 하나만 씁니다 — 둘 다 표시합니다.`);
  }
  if (warnArrayField(data, name, 'bullets')) warnStringList(data.bullets, name, 'bullets', limits.bullets, CARD_LIMITS.bullet);
  return hasImage;
}

function validateCards(slide, label) {
  if (!warnArrayField(slide, label, 'cards')) return;
  warnRange(label, 'cards', slide.cards.length, CARDS_RANGE);
  const withImage = slide.cards.map((card, i) => validateCard(card, i, label)).filter(Boolean).length;
  if (withImage > 0 && withImage < slide.cards.length) {
    console.warn(`[slides] ${label}: 카드 ${slide.cards.length}개 중 ${withImage}개만 이미지가 있습니다 — 모두 있거나 모두 없게 써야 높이가 맞습니다.`);
  }
}

function validateBandItems(slide, label) {
  if (!warnArrayField(slide, label, 'items')) return;
  warnRange(label, 'items', slide.items.length, BAND_ITEMS_RANGE);
  slide.items.forEach((item, i) => {
    const data = objectOr(item);
    const name = `${label} items[${i}]`;
    if (isMissing(data.heading)) console.warn(`[slides] ${name}: 필수 필드 "heading" 누락`);
    warnTextLimits(data, name, [['heading', BAND_LIMITS.heading], ['text', BAND_LIMITS.text], ['value', BAND_LIMITS.value]]);
  });
}

function validateBand(slide, label) {
  if (slide.image != null) validateImageObject(slide.image, label, 'image');
  if (isMissing(slide.items) && isMissing(slide.bullets) && isMissing(slide.body)) {
    console.warn(`[slides] ${label}: items | bullets | body 중 하나가 필요합니다.`);
  }
  validateBandItems(slide, label);
  if (warnArrayField(slide, label, 'bullets')) warnStringList(slide.bullets, label, 'bullets', BAND_LIMITS.bullets, BAND_LIMITS.bullet);
  warnTextLimits(slide, label, [['body', BAND_LIMITS.body]]);
  if (typeof slide.title === 'string' && slide.title.length > BAND_LIMITS.titleRecommended) {
    console.info(`[slides] ${label}: band의 title ${slide.title.length}자 — 1줄(${BAND_LIMITS.titleRecommended}자) 이내를 권장합니다.`);
  }
}

// 허용 타입 + 유효한 사진이면 배경 데이터를 돌려준다. 그 외는 경고 후 null(무시).
function normalizeBackground(slide, label) {
  if (slide.background == null) return null;
  if (!BACKGROUND_TYPES.includes(slide.type)) {
    console.warn(`[slides] ${label}: ${slide.type} 타입은 background를 쓸 수 없습니다(허용: ${BACKGROUND_TYPES.join(', ')}) — 무시합니다.`);
    return null;
  }
  if (!validateImageObject(slide.background, label, 'background')) return null;
  warnAllowed(label, 'background.overlay', slide.background.overlay, BACKGROUND_OVERLAYS);
  if (Array.isArray(slide.bullets) && slide.bullets.length > BACKGROUND_MAX_BULLETS) {
    console.warn(`[slides] ${label}: background 사용 시 bullets 최대 ${BACKGROUND_MAX_BULLETS}개입니다 (현재 ${slide.bullets.length}개).`);
  }
  return slide.background;
}

function warnAllowed(label, name, value, allowed) {
  if (value != null && !allowed.includes(value)) {
    console.warn(`[slides] ${label}: ${name} ${JSON.stringify(value)} — ${allowed.map((v) => `"${v}"`).join(' | ')} 중 하나여야 합니다. "${allowed[0]}"로 표시합니다.`);
  }
}

function validateCoverLogo(slide, label) {
  if (slide.logo == null) return;
  const { logo } = slide;
  if (Array.isArray(logo)) {
    if (logo.length > COVER_LOGO_MAX) {
      console.warn(`[slides] ${label}: logo 배열은 최대 ${COVER_LOGO_MAX}개입니다(현재 ${logo.length}개) — 앞 ${COVER_LOGO_MAX}개만 표시합니다.`);
    }
    logo.slice(0, COVER_LOGO_MAX).forEach((item, i) => validateLogoItem(item, `${label}: logo[${i}]`));
    return;
  }
  if (typeof logo !== 'object') {
    console.warn(`[slides] ${label}: logo는 객체 또는 배열이어야 합니다 — 로고 없이 표시합니다.`);
    return;
  }
  validateLogoItem(logo, `${label}: logo`);
}

function validateLogoItem(item, prefix) {
  if (typeof item !== 'object' || item === null || Array.isArray(item)) {
    console.warn(`[slides] ${prefix}는 객체여야 합니다 — 해당 로고 없이 표시합니다.`);
    return;
  }
  if (isMissing(item.src)) console.warn(`[slides] ${prefix}: 필수 필드 "src" 누락 — 해당 로고 없이 표시합니다.`);
  if (isMissing(item.alt)) console.warn(`[slides] ${prefix}: 필수 필드 "alt" 누락 — 빈 alt로 표시합니다.`);
}

function validateCover(slide, label) {
  validateCoverLogo(slide, label);
  if (slide.image == null) return;
  if (typeof slide.image !== 'object' || Array.isArray(slide.image)) {
    console.warn(`[slides] ${label}: image는 객체여야 합니다 — 이미지 없이 표시합니다.`);
    return;
  }
  const { src, alt, focus } = slide.image;
  if (isMissing(src)) console.warn(`[slides] ${label}: 필수 필드 "image.src" 누락 — 이미지 없이 표시합니다.`);
  if (isMissing(alt)) console.warn(`[slides] ${label}: 필수 필드 "image.alt" 누락 — 빈 alt로 표시합니다.`);
  warnAllowed(label, 'image.focus', focus, COVER_FOCUSES);
  warnAllowed(label, 'imageStyle', slide.imageStyle, COVER_IMAGE_STYLES);
  warnAllowed(label, 'overlay', slide.overlay, COVER_OVERLAYS);
  if (typeof slide.title === 'string' && slide.title.length > COVER_IMAGE_TITLE_RECOMMENDED) {
    console.info(`[slides] ${label}: 이미지가 있는 cover의 title ${slide.title.length}자 — ${COVER_IMAGE_TITLE_RECOMMENDED}자 이내를 권장합니다.`);
  }
}

// 정확히 TREE_ARITY개여야 하는 배열. 배열이 아니면 null, 개수가 다르면 경고 후 그대로 돌려준다.
function treeExactList(list, label, name) {
  if (!Array.isArray(list)) {
    if (list != null) console.warn(`[slides] ${label}: ${name}는 배열이어야 합니다.`);
    return null;
  }
  if (list.length !== TREE_ARITY) {
    const action = list.length > TREE_ARITY ? `앞의 ${TREE_ARITY}개만 표시합니다` : '있는 만큼만 표시합니다';
    console.warn(`[slides] ${label}: ${name} ${list.length}개 — 정확히 ${TREE_ARITY}개여야 합니다. ${action}.`);
  }
  return list;
}

function validateTreeLevels(slide, label) {
  treeExactList(slide.levels, label, 'levels')?.forEach((level, i) => {
    const data = objectOr(level);
    const name = `${label} levels[${i}]`;
    if (isMissing(data.question)) console.warn(`[slides] ${name}: 필수 필드 "question" 누락`);
    warnTextLimits(data, name, [['question', TREE_LIMITS.question], ['signal', TREE_LIMITS.signal]]);
  });
}

function validateTreeChild(child, name) {
  const data = objectOr(child);
  ['label', 'leaf']
    .filter((field) => isMissing(data[field]))
    .forEach((field) => console.warn(`[slides] ${name}: 필수 필드 "${field}" 누락`));
  warnTextLimits(data, name, [['label', TREE_LIMITS.label], ['leaf', TREE_LIMITS.leaf]]);
  warnAllowed(name, 'tone', data.tone, TREE_TONES);
}

function validateTreeBranches(slide, label) {
  treeExactList(slide.branches, label, 'branches')?.forEach((branch, i) => {
    const data = objectOr(branch);
    const name = `${label} branches[${i}]`;
    if (isMissing(data.label)) console.warn(`[slides] ${name}: 필수 필드 "label" 누락`);
    warnTextLimits(data, name, [['label', TREE_LIMITS.label]]);
    const children = treeExactList(data.children, name, 'children');
    if (!children) console.warn(`[slides] ${name}: 필수 필드 "children" 누락`);
    children?.forEach((child, j) => validateTreeChild(child, `${name} children[${j}]`));
  });
}

function validateTree(slide, label) {
  warnTextLimits(slide, label, [['root', TREE_LIMITS.root], ['caption', TREE_LIMITS.caption]]);
  validateTreeLevels(slide, label);
  validateTreeBranches(slide, label);
  // background는 normalizeBackground가 허용 타입 검사로 경고·무시한다.
  if (slide.image != null) console.warn(`[slides] ${label}: tree 타입은 image를 쓰지 않습니다 — 무시합니다.`);
}

/* data-panels (v1.9) 검증 */

// figure.src는 assets/images/ 아래 로컬 상대 경로만 허용 (경고 후 렌더링은 계속)
function validateDpanelFigure(figure, name) {
  if (figure == null) return;
  if (!validateImageObject(figure, name, 'figure')) return;
  const src = String(figure.src);
  if (!DPANEL_IMAGE_PATTERN.test(src) || src.includes('..')) {
    console.warn(`[slides] ${name}: figure.src는 assets/images/ 아래 로컬 상대 경로여야 합니다: "${src}"`);
  }
}

function validateDpanelStats(stats, name) {
  if (stats == null) return;
  if (!Array.isArray(stats)) {
    console.warn(`[slides] ${name}: stats는 배열이어야 합니다.`);
    return;
  }
  warnRange(name, 'stats', stats.length, DPANEL_STATS_RANGE);
  stats.forEach((stat, i) => {
    warnTextLimits(objectOr(stat), `${name} stats[${i}]`, [['value', DPANEL_LIMITS.statValue], ['label', DPANEL_LIMITS.statLabel]]);
  });
}

function validateDpanel(panel, i, label) {
  const data = objectOr(panel);
  const name = `${label} panels[${i}]`;
  if (isMissing(data.heading)) console.warn(`[slides] ${name}: 필수 필드 "heading" 누락`);
  if (data.tone != null && !DPANEL_TONES.includes(data.tone)) {
    console.warn(`[slides] ${name}: tone ${JSON.stringify(data.tone)} — "primary" | "secondary" 중 하나여야 합니다. 순서 기본값으로 표시합니다.`);
  }
  validateDpanelStats(data.stats, name);
  warnTextLimits(data, name, [['message', DPANEL_LIMITS.message], ['chartTitle', DPANEL_LIMITS.chartTitle]]);
  validateDpanelFigure(data.figure, name);
  warnTextLimits(objectOr(data.fields), `${name} fields`, [['label', DPANEL_LIMITS.fieldsLabel], ['text', DPANEL_LIMITS.fieldsText]]);
}

function validateDpanelLink(link, label) {
  if (link == null) return;
  const data = objectOr(link);
  const name = `${label} link`;
  warnTextLimits(data, name, [['value', DPANEL_LINK_LIMITS.value], ['label', DPANEL_LINK_LIMITS.label]]);
  // note의 \n은 글자 수에서 제외한다.
  const note = typeof data.note === 'string' ? data.note.replace(/\n/g, '') : '';
  if (note.length > DPANEL_LINK_LIMITS.note) {
    console.warn(`[slides] ${name}: note ${note.length}자 — ${DPANEL_LINK_LIMITS.note}자 이내여야 합니다.`);
  }
}

function validateDataPanels(slide, label) {
  const panels = warnArrayField(slide, label, 'panels') ? slide.panels : [];
  if (panels.length && panels.length !== DPANEL_COUNT) {
    console.warn(`[slides] ${label}: panels ${panels.length}개 — 정확히 ${DPANEL_COUNT}개여야 합니다.${panels.length > DPANEL_COUNT ? ' 앞 2개만 표시합니다.' : ''}`);
  }
  panels.forEach((panel, i) => validateDpanel(panel, i, label));
  validateDpanelLink(slide.link, label);
}

/* iceberg (v1.20) 검증 */

// 개수가 정해진 배열 필드를 검사하고, 항목마다 필수 필드와 글자 수를 확인한다.
function validateIcebergList(owner, label, field, { count, required, limits }, validateItem) {
  if (!warnArrayField(owner, label, field)) return;
  const list = owner[field];
  if (list.length !== count) {
    console.warn(`[slides] ${label}: ${field} ${list.length}개 — 정확히 ${count}개여야 합니다.${list.length > count ? ` 앞 ${count}개만 표시합니다.` : ''}`);
  }
  list.forEach((item, i) => {
    const data = objectOr(item);
    const name = `${label} ${field}[${i}]`;
    required.filter((key) => isMissing(data[key]))
      .forEach((key) => console.warn(`[slides] ${name}: 필수 필드 "${key}" 누락`));
    warnTextLimits(data, name, limits);
    validateItem?.(data, name);
  });
}

function validateIcebergLayer(layer, name) {
  validateIcebergList(layer, name, 'items', {
    count: ICEBERG_LAYER_ITEMS, required: ['heading'], limits: ICEBERG_LIMITS.node,
  });
}

function validateIceberg(slide, label) {
  validateIcebergList(slide, label, 'above', {
    count: ICEBERG_ABOVE_COUNT, required: ['heading'], limits: ICEBERG_LIMITS.above,
  }, (item, name) => warnAllowed(name, 'tone', item.tone, ICEBERG_TONES));
  validateIcebergList(slide, label, 'below', {
    count: ICEBERG_LAYER_COUNT, required: ['layer', 'items'], limits: ICEBERG_LIMITS.layer,
  }, validateIcebergLayer);
  // background는 normalizeBackground가 허용 타입 검사로 경고·무시한다.
  if (slide.image != null) console.warn(`[slides] ${label}: iceberg 타입은 image를 쓰지 않습니다 — 무시합니다.`);
}

/* interview (v1.13) 검증 */

function validateInterviewImage(slide, label) {
  if (slide.image == null || !validateImageObject(slide.image, label, 'image')) return;
  const src = String(slide.image.src);
  if (!INTERVIEW_IMAGE_PATTERN.test(src) || src.includes('..')) {
    console.warn(`[slides] ${label}: image.src는 assets/images/ 아래 로컬 상대 경로여야 합니다: "${src}"`);
  }
}

function validateInterviewInsights(slide, label) {
  if (slide.insights == null || !warnArrayField(slide, label, 'insights')) return;
  const { max } = INTERVIEW_INSIGHTS_RANGE;
  warnRange(label, 'insights', slide.insights.length, INTERVIEW_INSIGHTS_RANGE);
  if (slide.insights.length > max) console.warn(`[slides] ${label}: insights는 앞의 ${max}개만 표시합니다.`);
  slide.insights.forEach((item, i) => {
    const data = objectOr(item);
    const name = `${label} insights[${i}]`;
    if (isMissing(data.heading)) console.warn(`[slides] ${name}: 필수 필드 "heading" 누락`);
    warnTextLimits(data, name, INTERVIEW_LIMITS.insight);
  });
}

function validateInterview(slide, label) {
  validateInterviewImage(slide, label);
  validateInterviewInsights(slide, label);
  // background는 normalizeBackground가 허용 타입 검사로 경고·무시한다.
}

/* contrast (v1.14) 검증 */

function validateContrastHeadline(headline, name) {
  if (typeof headline !== 'string') return;
  const lineCount = headline.split('\n').length;
  if (lineCount > CONTRAST_HEADLINE_MAX_LINES) {
    console.warn(`[slides] ${name}: headline ${lineCount}줄 — ${CONTRAST_HEADLINE_MAX_LINES}줄 이내여야 합니다.`);
  }
}

function validateContrastStats(side, name) {
  if (side.stats == null || !warnArrayField(side, name, 'stats')) return;
  if (side.stats.length > CONTRAST_MAX_STATS) {
    console.warn(`[slides] ${name}: stats ${side.stats.length}개 — 최대 ${CONTRAST_MAX_STATS}개입니다. 앞의 ${CONTRAST_MAX_STATS}개만 표시합니다.`);
  }
  side.stats.forEach((stat, i) => {
    const data = objectOr(stat);
    const statName = `${name} stats[${i}]`;
    ['value', 'label'].filter((f) => isMissing(data[f]))
      .forEach((f) => console.warn(`[slides] ${statName}: 필수 필드 "${f}" 누락`));
    warnTextLimits(data, statName, CONTRAST_LIMITS.stat);
  });
}

function validateContrastLines(side, name) {
  if (side.lines == null || !warnArrayField(side, name, 'lines')) return;
  warnStringList(side.lines, name, 'lines', CONTRAST_MAX_LINES, CONTRAST_LIMITS.line);
  if (side.lines.length > CONTRAST_MAX_LINES) console.warn(`[slides] ${name}: lines는 앞의 ${CONTRAST_MAX_LINES}개만 표시합니다.`);
}

function validateContrastSide(side, label, key) {
  const name = `${label} ${key}`;
  if (side == null) return; // 누락은 REQUIRED_FIELDS가 경고한다.
  if (typeof side !== 'object' || Array.isArray(side)) {
    console.warn(`[slides] ${name}: 객체여야 합니다.`);
    return;
  }
  if (isMissing(side.headline)) console.warn(`[slides] ${name}: 필수 필드 "headline" 누락`);
  // headline 글자 수는 줄바꿈·** 표시를 뺀 실제 표시 글자로 센다.
  const visible = typeof side.headline === 'string' ? { ...side, headline: side.headline.replace(/\*\*|\n/g, '') } : side;
  warnTextLimits(visible, name, CONTRAST_LIMITS.side);
  validateContrastHeadline(side.headline, name);
  validateContrastLines(side, name);
  validateContrastStats(side, name);
  validateContrastImage(side, name);
}

// v1.15: side.image — assets/images/ 로컬 경로, alt 필수 (경고 후 렌더링은 계속)
// v1.16: 객체 1개 또는 최대 2개 배열. 각 항목 fit은 "cover" | "contain".
function validateContrastImage(side, name) {
  if (side.image == null) return;
  if (!Array.isArray(side.image)) {
    validateContrastImageItem(side.image, name, 'image');
    return;
  }
  if (side.image.length > CONTRAST_MAX_IMAGES) {
    console.warn(`[slides] ${name}: image ${side.image.length}개 — 최대 ${CONTRAST_MAX_IMAGES}개입니다. 앞의 ${CONTRAST_MAX_IMAGES}개만 표시합니다.`);
  }
  if (!side.image.length) console.warn(`[slides] ${name}: image 배열이 비어 있습니다 — 사진 없이 표시합니다.`);
  side.image.forEach((item, i) => validateContrastImageItem(item, name, `image[${i}]`));
}

function validateContrastImageItem(image, name, field) {
  if (!validateImageObject(image, name, field)) return;
  const src = String(image.src);
  if (!INTERVIEW_IMAGE_PATTERN.test(src) || src.includes('..')) {
    console.warn(`[slides] ${name}: ${field}.src는 assets/images/ 아래 로컬 상대 경로여야 합니다: "${src}"`);
  }
  warnAllowed(name, `${field}.fit`, image.fit, CONTRAST_FITS);
}

// 양쪽 사진은 모두 넣거나 모두 뺀다 (3.24 v1.15). v1.16 배열도 유효 항목이 1개 이상이면 '사진 있음'.
function warnContrastImagePair(slide, label) {
  const withImage = CONTRAST_SIDES.filter((key) => contrastImages(objectOr(slide[key]).image).length > 0);
  if (withImage.length === 1) {
    console.warn(`[slides] ${label}: contrast 사진이 ${withImage[0]} 쪽에만 있습니다 — 양쪽 모두 넣거나 모두 빼야 합니다.`);
  }
}

function validateContrast(slide, label) {
  CONTRAST_SIDES.forEach((key) => validateContrastSide(slide[key], label, key));
  warnContrastImagePair(slide, label);
  // background는 normalizeBackground가 허용 타입 검사로 경고·무시한다.
  if (slide.image != null) console.warn(`[slides] ${label}: contrast 타입은 image를 쓰지 않습니다 — 무시합니다.`);
}

/* dot-groups (v1.22) 검증 */

function warnMissingFields(data, name, fields) {
  fields.filter((field) => isMissing(data[field]))
    .forEach((field) => console.warn(`[slides] ${name}: 필수 필드 "${field}" 누락`));
}

// ratio는 hits/total을 소수 첫째 자리로 반올림한 백분율과 같아야 한다.
function validateDotRatio({ total, hits, ratio }, name) {
  const expected = `${(Math.round((hits * 1000) / total) / 10).toFixed(1)}%`;
  if (!isMissing(ratio) && ratio !== expected) {
    console.warn(`[slides] ${name}: ratio ${JSON.stringify(ratio)} — hits/total 계산값 "${expected}"와 다릅니다.`);
  }
}

function validateDotGroup(group, name) {
  warnMissingFields(group, name, ['name', 'total', 'hits', 'ratio']);
  const { total, hits } = group;
  if (!Number.isInteger(total) || total < 1 || !Number.isInteger(hits) || hits < 0) {
    console.warn(`[slides] ${name}: total은 1 이상, hits는 0 이상의 정수여야 합니다.`);
  } else if (hits > total) {
    console.warn(`[slides] ${name}: hits ${hits} — total ${total}보다 클 수 없습니다.`);
  } else {
    validateDotRatio(group, name);
  }
}

function validateDotGroupList(slide, label) {
  if (!Array.isArray(slide.groups)) return; // 배열 여부·개수는 COUNT_LIMITS 검사가 경고한다.
  const groups = slide.groups.map(objectOr);
  groups.forEach((group, i) => validateDotGroup(group, `${label} groups[${i}]`));
  const sum = groups.reduce((acc, g) => acc + (Number.isInteger(g.total) ? g.total : 0), 0);
  if (sum > DOTGROUPS_MAX_DOTS) console.warn(`[slides] ${label}: groups total 합계 ${sum} — ${DOTGROUPS_MAX_DOTS} 이하여야 합니다.`);
  if (groups.filter((g) => !isMissing(g.flag)).length > 1) {
    console.warn(`[slides] ${label}: flag는 1개 그룹에만 쓸 수 있습니다 — 첫 번째만 표시합니다.`);
  }
}

function validateDotSummary(summary, label) {
  const name = `${label} summary`;
  warnMissingFields(summary, name, ['heading', 'facts']);
  if (warnArrayField(summary, name, 'facts')) {
    warnRange(name, 'facts', summary.facts.length, DOTGROUPS_FACTS_RANGE);
    summary.facts.forEach((fact, i) => warnMissingFields(objectOr(fact), `${name} facts[${i}]`, ['value', 'text']));
  }
  const caveat = objectOr(summary.caveat);
  if (warnArrayField(caveat, `${name} caveat`, 'lines') && caveat.lines.length > DOTGROUPS_MAX_CAVEAT_LINES) {
    console.warn(`[slides] ${name} caveat: lines ${caveat.lines.length}개 — 최대 ${DOTGROUPS_MAX_CAVEAT_LINES}개입니다.`);
  }
}

function validateDotGroups(slide, label) {
  validateDotGroupList(slide, label);
  warnMissingFields(objectOr(slide.legend), `${label} legend`, DOTGROUPS_LEGEND_KINDS);
  validateDotSummary(objectOr(slide.summary), label);
}

/* scenario-grid (v1.26) 검증 */

function warnExactCount(slide, label, field, count) {
  if (!warnArrayField(slide, label, field)) return [];
  const list = slide[field];
  if (list.length !== count) console.warn(`[slides] ${label}: ${field} ${list.length}개 — 정확히 ${count}개여야 합니다.`);
  return list;
}

function validateSgridHeads(slide, label, field) {
  const heads = warnExactCount(slide, label, field, SGRID_SIZE);
  heads.forEach((head, i) => {
    if (isMissing(head)) console.warn(`[slides] ${label}: ${field}[${i}]가 비어 있습니다.`);
    warnTextLimits({ [`${field}[${i}]`]: head }, label, [[`${field}[${i}]`, SGRID_HEAD_LIMIT]]);
  });
}

function validateScenarioGrid(slide, label) {
  validateSgridHeads(slide, label, 'colHeads');
  validateSgridHeads(slide, label, 'rowHeads');
  warnExactCount(slide, label, 'cells', SGRID_SIZE * SGRID_SIZE).forEach((raw, i) => {
    const cell = objectOr(raw);
    const name = `${label} cells[${i}]`;
    warnMissingFields(cell, name, ['name', 'text', 'result', 'tone']);
    warnTextLimits(cell, name, SGRID_CELL_LIMITS);
    warnAllowed(name, 'tone', cell.tone, SGRID_TONES);
  });
  if (slide.conclusion == null) return;
  const conclusion = objectOr(slide.conclusion);
  warnMissingFields(conclusion, `${label} conclusion`, ['text']);
  warnTextLimits(conclusion, `${label} conclusion`, SGRID_CONCLUSION_LIMITS);
}

const TYPE_VALIDATORS = {
  contrast: validateContrast,
  interview: validateInterview,
  iceberg: validateIceberg,
  tree: validateTree,
  cover: validateCover,
  references: validateReferences,
  process: validateProcess,
  chart: validateChart,
  comparison: validateComparison,
  split: validateSplit,
  'two-column': validateTwoColumn,
  matrix: validateMatrix,
  cards: validateCards,
  band: validateBand,
  equation: validateEquation,
  pillars: validatePillars,
  roc: validateRoc,
  'data-panels': validateDataPanels,
  'dot-groups': validateDotGroups,
  'scenario-grid': validateScenarioGrid,
};

// meta.steps → 문자열 배열 (검증 경고 포함)
function normalizeMetaSteps(meta) {
  const raw = meta?.steps;
  if (raw == null) return [];
  if (!Array.isArray(raw)) {
    console.warn('[slides] meta.steps는 문자열 배열이어야 합니다 — 진행 표시줄을 그리지 않습니다.');
    return [];
  }
  if (raw.length > MAX_META_STEPS) console.warn(`[slides] meta.steps ${raw.length}개 — 최대 ${MAX_META_STEPS}개입니다.`);
  return raw.map((s, i) => {
    const text = s == null ? '' : String(s);
    if (text.length > META_STEP_MAX_LENGTH) console.warn(`[slides] meta.steps[${i}] ${text.length}자 — ${META_STEP_MAX_LENGTH}자 이내여야 합니다.`);
    return text;
  });
}

function validateStep(slide, label, steps) {
  if (slide.step == null) return;
  if (!Number.isInteger(slide.step) || slide.step < 0) {
    console.warn(`[slides] ${label}: step ${JSON.stringify(slide.step)} — 0 이상의 정수여야 합니다. 진행 표시줄을 그리지 않습니다.`);
    return;
  }
  if (NO_STEPBAR_TYPES.includes(slide.type)) {
    console.warn(`[slides] ${label}: ${slide.type} 타입은 진행 표시줄(step)을 표시하지 않습니다.`);
    return;
  }
  if (!steps.length) {
    console.warn(`[slides] ${label}: step을 쓰려면 meta.steps가 필요합니다 — 진행 표시줄을 그리지 않습니다.`);
  } else if (slide.step > steps.length) {
    console.warn(`[slides] ${label}: step ${slide.step} — meta.steps(${steps.length}개) 범위를 넘습니다. 강조 없이 표시합니다.`);
  }
}

function commonTextLimits(type) {
  const overrides = COMMON_LIMIT_OVERRIDES[type] ?? {};
  return TEXT_LIMITS.common.map(([field, max]) => [field, overrides[field] ?? max]);
}

// process comparison(v1.18)은 steps 대신 sections를 쓴다(개수·내용은 validateProcessComparison).
function isProcessComparison(slide) {
  return slide.type === 'process' && slide.layout === 'comparison';
}

function requiredFieldsOf(slide) {
  const fields = REQUIRED_FIELDS[slide.type];
  return isProcessComparison(slide) ? fields.filter((f) => f !== 'steps').concat('sections') : fields;
}

function validateTypeFields(slide, label) {
  requiredFieldsOf(slide)
    .filter((field) => isMissing(slide[field]))
    .forEach((field) => console.warn(`[slides] ${label}: 필수 필드 "${field}" 누락`));
  const count = isProcessComparison(slide) ? null : COUNT_LIMITS[slide.type];
  if (count && warnArrayField(slide, label, count.field)) warnRange(label, count.field, slide[count.field].length, count);
  warnTextLimits(slide, label, TEXT_LIMITS[slide.type]);
  TYPE_VALIDATORS[slide.type]?.(slide, label);
}

function uniqueId(raw, index, used) {
  let id = typeof raw === 'string' && raw.trim() ? raw.trim() : `slide-${index + 1}`;
  if (used.has(id)) {
    console.warn(`[slides] 중복된 id "${id}" (슬라이드 ${index + 1}) — 접미사를 붙입니다.`);
    let n = 2;
    while (used.has(`${id}-${n}`)) n += 1;
    id = `${id}-${n}`;
  }
  used.add(id);
  return id;
}

function normalizeSlide(raw, index, used, steps = []) {
  const slide = raw && typeof raw === 'object' ? { ...raw } : {};
  const label = `슬라이드 ${index + 1}`;
  if (isMissing(slide.id)) console.warn(`[slides] ${label}: id 필드가 없습니다.`);
  slide.id = uniqueId(slide.id, index, used);

  slide.renderType = slide.type;
  if (!RENDERERS[slide.type]) {
    console.warn(`[slides] ${label} (${slide.id}): 알 수 없는 type "${slide.type}" — bullets로 폴백합니다.`);
    slide.renderType = FALLBACK_TYPE;
  } else {
    validateTypeFields(slide, `${label} (${slide.id})`);
  }
  if (!isMissing(slide.kicker) && NO_KICKER_TYPES.includes(slide.type)) {
    console.warn(`[slides] ${label} (${slide.id}): ${slide.type} 타입은 kicker를 표시하지 않습니다.`);
  }
  if (slide.type !== 'quote') warnTextLimits(slide, `${label} (${slide.id})`, commonTextLimits(slide.type));
  validateStep(slide, `${label} (${slide.id})`, steps);
  slide.bgImage = normalizeBackground(slide, `${label} (${slide.id})`);

  if (slide.theme != null && !THEMES.includes(slide.theme)) {
    console.warn(`[slides] ${label} (${slide.id}): 알 수 없는 theme "${slide.theme}" — light 사용`);
  }
  slide.theme = THEMES.includes(slide.theme) ? slide.theme : 'light';
  return slide;
}

/* ------------------------------------------------------------------ */
/* 덱 생성                                                             */
/* ------------------------------------------------------------------ */

function createSlideElement(data, index, total) {
  const type = data.renderType;
  const section = el('section', `slide slide--${type}`);
  section.id = data.id;
  section.dataset.type = type;
  section.dataset.theme = data.theme;
  section.setAttribute('aria-roledescription', '슬라이드');
  section.setAttribute('aria-label', `${index + 1} / ${total}`);
  RENDERERS[type](data, section);
  insertKicker(data, section);
  insertStepbar(data, section, state.steps);
  insertBackground(data, section);
  appendSource(data, section);
  return section;
}

function buildDeck(slides) {
  const fragment = document.createDocumentFragment();
  state.elements = slides.map((s, i) => {
    const node = createSlideElement(s, i, slides.length);
    fragment.appendChild(node);
    return node;
  });
  dom.deck.replaceChildren(fragment);
}

function showError(error) {
  console.error('[slides] 로드 실패:', error);
  const section = el('section', 'slide slide--bullets is-active');
  section.dataset.type = 'error';
  section.dataset.theme = 'light';
  section.setAttribute('role', 'alert');
  section.appendChild(textEl('h2', 'slide__title', '슬라이드를 불러오지 못했습니다'));
  const body = bodyEl();
  body.appendChild(textEl('p', '', `원인: ${error?.message ?? String(error)}`));
  body.appendChild(textEl('p', '', `데이터 경로: ${DATA_URL}\n로컬에서는 정적 서버(npx serve . 또는 python -m http.server 8000)로 열어야 합니다.`));
  section.appendChild(body);
  dom.deck.replaceChildren(section);
  state.elements = [section];
  state.slides = [];
  applyScale();
}

/* ------------------------------------------------------------------ */
/* 16:9 스케일링                                                       */
/* ------------------------------------------------------------------ */

// 구조: 모든 .slide는 .deck(뷰포트 전체) 좌상단(0,0)에 absolute로 겹쳐 있고,
// JS가 각 .slide에 인라인 transform(translate + scale, origin 0 0)을 걸어 중앙 정렬한다.
function applyScale() {
  const scale = Math.min(window.innerWidth / SLIDE_WIDTH, window.innerHeight / SLIDE_HEIGHT);
  const x = (window.innerWidth - SLIDE_WIDTH * scale) / 2;
  const y = (window.innerHeight - SLIDE_HEIGHT * scale) / 2;
  const transform = `translate(${x}px, ${y}px) scale(${scale})`;
  state.elements.forEach((node) => {
    node.style.transformOrigin = '0 0';
    node.style.transform = transform;
  });
}

function clearScale() {
  state.elements.forEach((node) => {
    node.style.transform = '';
    node.style.transformOrigin = '';
  });
}

let scaleFrame = 0;
function scheduleScale() {
  if (state.printing) return;
  cancelAnimationFrame(scaleFrame);
  scaleFrame = requestAnimationFrame(applyScale);
}

/* ------------------------------------------------------------------ */
/* 내비게이션 · 상태 표시                                              */
/* ------------------------------------------------------------------ */

function clampIndex(index) {
  return Math.max(0, Math.min(state.elements.length - 1, index));
}

function indexFromHash() {
  const hash = decodeURIComponent(window.location.hash.slice(1));
  if (!hash) return 0;
  if (/^\d+$/.test(hash)) return clampIndex(Number(hash) - 1);
  const byId = state.slides.findIndex((s) => s.id === hash);
  return byId >= 0 ? byId : 0;
}

function syncHash() {
  const hash = `#${state.current + 1}`;
  if (window.location.hash !== hash) history.replaceState(null, '', hash);
}

function updateIndicators() {
  const total = state.elements.length;
  const current = state.current + 1;
  const percent = total ? (current / total) * 100 : 0;
  dom.progressBar.style.width = `${percent}%`;
  dom.progress.setAttribute('aria-valuenow', String(Math.round(percent)));
  dom.pageNumber.textContent = `${current} / ${total}`;
  dom.prev.disabled = state.current <= 0;
  dom.next.disabled = state.current >= total - 1;
}

function goTo(index) {
  if (!state.slides.length) return;
  state.current = clampIndex(index);
  state.elements.forEach((node, i) => {
    const active = i === state.current;
    node.classList.toggle('is-active', active);
    node.setAttribute('aria-hidden', String(!active));
    node.inert = !active; // 숨은 슬라이드의 링크로 Tab 포커스가 가지 않도록
  });
  updateIndicators();
  syncHash();
  updateNotesWindow();
  drawTreesIn(state.elements[state.current]); // 숨김 중 측정하지 못한 선을 활성화 시 다시 그린다
}

const next = () => goTo(state.current + 1);
const prev = () => goTo(state.current - 1);

function isEditableTarget(target) {
  return target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
}

const KEY_ACTIONS = {
  ArrowRight: next,
  ArrowDown: next,
  PageDown: next,
  ArrowLeft: prev,
  ArrowUp: prev,
  PageUp: prev,
  Home: () => goTo(0),
  End: () => goTo(state.elements.length - 1),
};

function onKeyDown(event) {
  if (event.ctrlKey || event.metaKey || event.altKey || isEditableTarget(event.target)) return;
  if (event.key === ' ' || event.key === 'Spacebar') {
    event.preventDefault();
    event.shiftKey ? prev() : next();
    return;
  }
  if (event.key === 'n' || event.key === 'N') {
    showNotes();
    return;
  }
  const action = KEY_ACTIONS[event.key];
  if (action) {
    event.preventDefault();
    action();
  }
}

function onDeckClick(event) {
  if (event.target.closest('a, button, input, textarea, select')) return;
  if (window.getSelection()?.toString()) return;
  event.clientX < window.innerWidth / 3 ? prev() : next();
}

const touch = { x: 0, y: 0, active: false };

function onTouchStart(event) {
  if (event.touches.length !== 1) {
    touch.active = false;
    return;
  }
  touch.x = event.touches[0].clientX;
  touch.y = event.touches[0].clientY;
  touch.active = true;
}

function onTouchEnd(event) {
  if (!touch.active) return;
  touch.active = false;
  const t = event.changedTouches[0];
  const dx = t.clientX - touch.x;
  const dy = t.clientY - touch.y;
  if (Math.abs(dx) < SWIPE_THRESHOLD || Math.abs(dx) < Math.abs(dy)) return;
  dx < 0 ? next() : prev();
}

/* ------------------------------------------------------------------ */
/* 발표자 노트 (N 키)                                                  */
/* ------------------------------------------------------------------ */

function currentNotesText() {
  const slide = state.slides[state.current];
  if (!slide) return '';
  const head = `[${state.current + 1} / ${state.slides.length}] ${slide.title ?? slide.id}`;
  return `${head}\n\n${slide.notes || '(노트 없음)'}`;
}

function updateNotesWindow() {
  const win = state.notesWindow;
  if (!win || win.closed) return;
  win.document.body.textContent = '';
  const pre = win.document.createElement('pre');
  pre.style.whiteSpace = 'pre-wrap';
  pre.textContent = currentNotesText();
  win.document.body.appendChild(pre);
}

function showNotes() {
  if (!state.slides.length) return;
  console.info(`[발표자 노트]\n${currentNotesText()}`);
  if (!state.notesWindow || state.notesWindow.closed) {
    state.notesWindow = window.open('', 'speaker-notes', 'width=640,height=480');
    if (!state.notesWindow) return; // 팝업 차단 시 콘솔 출력만 유지
    state.notesWindow.document.title = '발표자 노트';
  }
  updateNotesWindow();
  state.notesWindow.focus();
}

/* ------------------------------------------------------------------ */
/* 인쇄                                                                */
/* ------------------------------------------------------------------ */

function onBeforePrint() {
  state.printing = true;
  clearScale();
  drawTreesIn(dom.deck); // 인쇄 레이아웃 기준으로 모든 tree 선을 다시 그린다
}

function onAfterPrint() {
  state.printing = false;
  applyScale();
  drawTreesIn(dom.deck);
}

/* ------------------------------------------------------------------ */
/* 초기화                                                              */
/* ------------------------------------------------------------------ */

async function loadDeck() {
  const response = await fetch(DATA_URL, { cache: 'no-cache' });
  if (!response.ok) throw new Error(`HTTP ${response.status} ${response.statusText}`.trim());
  try {
    return await response.json();
  } catch (error) {
    throw new Error(`JSON 파싱 오류: ${error.message}`);
  }
}

function bindEvents() {
  window.addEventListener('resize', scheduleScale);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('hashchange', () => goTo(indexFromHash()));
  window.addEventListener('beforeprint', onBeforePrint);
  window.addEventListener('afterprint', onAfterPrint);
  dom.prev.addEventListener('click', prev);
  dom.next.addEventListener('click', next);
  dom.deck.addEventListener('click', onDeckClick);
  dom.deck.addEventListener('touchstart', onTouchStart, { passive: true });
  dom.deck.addEventListener('touchend', onTouchEnd, { passive: true });
}

async function init() {
  bindEvents();
  try {
    const data = await loadDeck();
    validateDeck(data);
    if (data.meta?.title) document.title = data.meta.title;
    if (data.meta?.language) document.documentElement.lang = data.meta.language;
    const used = new Set();
    state.steps = normalizeMetaSteps(data.meta);
    state.slides = data.slides.map((s, i) => normalizeSlide(s, i, used, state.steps));
    buildDeck(state.slides);
    applyScale();
    goTo(indexFromHash());
    observeTrees();
    observeRedesignLoops();
  } catch (error) {
    showError(error);
  }
}

init();
