/* 오프라인 지도 컴포넌트 — 시안용. 실제 구축 시 이 자리에 지도 API 가 들어가고,
   카페 데이터·핀·묶음 표시·선택 흐름은 그대로 재사용한다.
   지도 API 와 같은 방식으로 확대 단계(LOD)에 따라 보여 주는 정보가 달라진다:
   전국(해안선·고속도로·도시) → 도시(큰길·하천·공원·구) → 동네(골목·건물·역·동 이름·도로명) */
(function () {
  const proj = (lat, lng) => [(lng - 125.8) * 81, (38.65 - lat) * 100];
  const KM_PER_UNIT = 1.11;
  /* 남한 본토 해안선(위도, 경도) — 주요 곶·만을 따라 찍은 간이 윤곽 */
  const KOREA = [
    [37.75, 126.52], [37.86, 126.68], [37.97, 126.85], [38.1, 127.05], [38.24, 127.2], [38.3, 127.45], [38.32, 127.75], [38.3, 128.03], [38.36, 128.2], [38.62, 128.35],
    [38.47, 128.43], [38.33, 128.52], [38.2, 128.6], [38.07, 128.67], [37.92, 128.8], [37.8, 128.92], [37.68, 129.04], [37.53, 129.12], [37.38, 129.25],
    [37.2, 129.35], [37.0, 129.41], [36.8, 129.46], [36.6, 129.42], [36.4, 129.39], [36.2, 129.37], [36.03, 129.39], [36.08, 129.57], [35.95, 129.52],
    [35.8, 129.47], [35.62, 129.44], [35.48, 129.39], [35.35, 129.32], [35.2, 129.23], [35.15, 129.15], [35.08, 129.08], [35.05, 128.97], [35.1, 128.85],
    [35.07, 128.72], [34.98, 128.6], [34.87, 128.5], [34.82, 128.4], [34.9, 128.3], [34.92, 128.15], [34.95, 128.0], [34.9, 127.85], [34.82, 127.75],
    [34.75, 127.7], [34.72, 127.58], [34.6, 127.5], [34.52, 127.38], [34.62, 127.25], [34.6, 127.1], [34.52, 126.95], [34.45, 126.82], [34.4, 126.66],
    [34.3, 126.53], [34.42, 126.45], [34.58, 126.38], [34.7, 126.38], [34.8, 126.36], [34.95, 126.32], [35.08, 126.35], [35.2, 126.36], [35.32, 126.4],
    [35.45, 126.45], [35.58, 126.5], [35.68, 126.58], [35.75, 126.52], [35.85, 126.63], [35.98, 126.68], [36.08, 126.6], [36.2, 126.55], [36.35, 126.52],
    [36.45, 126.47], [36.55, 126.33], [36.7, 126.15], [36.85, 126.2], [36.95, 126.33], [36.88, 126.5], [36.95, 126.68], [37.02, 126.82], [37.08, 126.72],
    [37.2, 126.68], [37.32, 126.63], [37.42, 126.6], [37.5, 126.58], [37.6, 126.6], [37.68, 126.55]
  ];
  const ISLANDS = [
    [[33.52, 126.52], [33.55, 126.7], [33.54, 126.85], [33.47, 126.94], [33.39, 126.93], [33.3, 126.83], [33.24, 126.65], [33.23, 126.47], [33.22, 126.3], [33.28, 126.16], [33.37, 126.2], [33.45, 126.3], [33.49, 126.42]],
    [[34.98, 128.6], [34.92, 128.72], [34.8, 128.73], [34.72, 128.65], [34.78, 128.56], [34.9, 128.55]],
    [[34.92, 127.95], [34.85, 128.05], [34.72, 127.98], [34.75, 127.86], [34.85, 127.85]],
    [[34.53, 126.2], [34.48, 126.35], [34.38, 126.32], [34.37, 126.15], [34.45, 126.1]],
    [[37.78, 126.4], [37.72, 126.52], [37.6, 126.5], [37.6, 126.37], [37.7, 126.33]],
    [[34.72, 127.8], [34.68, 127.85], [34.62, 127.78], [34.66, 127.72]]
  ];
  const HIGHWAYS = [
    [[37.5, 127.03], [36.8, 127.15], [36.35, 127.4], [35.87, 128.6], [35.5, 129.0], [35.18, 129.07]],
    [[37.5, 127.03], [37.3, 127.6], [37.55, 128.2], [37.75, 128.9]],
    [[37.45, 126.7], [36.8, 126.9], [35.95, 126.95], [35.15, 126.9], [34.8, 126.4]],
    [[36.35, 127.4], [35.82, 127.15], [35.15, 126.9]]
  ];
  const HAN = [[37.585, 126.82], [37.565, 126.875], [37.548, 126.9], [37.535, 126.925], [37.523, 126.95], [37.517, 126.975], [37.512, 127.0], [37.515, 127.015], [37.527, 127.03], [37.534, 127.05], [37.536, 127.07], [37.533, 127.09], [37.527, 127.105], [37.54, 127.125], [37.555, 127.15], [37.565, 127.18]];
  const CITIES = [['서울', 37.6, 126.98], ['인천', 37.45, 126.7], ['수원', 37.27, 127.01], ['춘천', 37.88, 127.73], ['강릉', 37.75, 128.88], ['속초', 38.2, 128.59], ['대전', 36.35, 127.38], ['청주', 36.64, 127.49], ['전주', 35.82, 127.11], ['광주', 35.16, 126.85], ['대구', 35.87, 128.6], ['경주', 35.85, 129.22], ['울산', 35.54, 129.31], ['부산', 35.18, 129.07], ['제주', 33.45, 126.56]];

  /* 도시 단계 상세 — 큰길·하천·공원·역·동 이름 (시안용 근사 좌표) */
  const ROADS = [
    ['강변북로', HAN.filter(p => p[1] > 126.86 && p[1] < 127.13).map(p => [p[0] + .0058, p[1]]), 'exp'],
    ['올림픽대로', HAN.filter(p => p[1] > 126.86 && p[1] < 127.13).map(p => [p[0] - .0058, p[1]]), 'exp'],
    ['왕십리로', [[37.5615, 127.0375], [37.5555, 127.0405], [37.5485, 127.0445], [37.5445, 127.047]]],
    ['아차산로', [[37.5474, 127.0473], [37.5446, 127.056], [37.5425, 127.064], [37.5404, 127.0692], [37.5385, 127.078]]],
    ['성수이로', [[37.553, 127.0566], [37.5446, 127.056], [37.5395, 127.0556]]],
    ['동일로', [[37.561, 127.0655], [37.549, 127.0665], [37.5405, 127.0682]]],
    ['고산자로', [[37.57, 127.04], [37.56, 127.037], [37.55, 127.0335], [37.542, 127.031]]],
    ['양화로', [[37.549, 126.914], [37.553, 126.919], [37.5572, 126.9245], [37.558, 126.933]]],
    ['월드컵로', [[37.549, 126.914], [37.556, 126.9101], [37.564, 126.904], [37.572, 126.897]]],
    ['동교로', [[37.552, 126.918], [37.56, 126.9235], [37.568, 126.927]]],
    ['연희로', [[37.56, 126.932], [37.568, 126.933], [37.576, 126.935]]],
    ['성산로', [[37.566, 126.905], [37.565, 126.925], [37.565, 126.942], [37.564, 126.96]]],
    ['신촌로', [[37.555, 126.933], [37.556, 126.945], [37.559, 126.96]]],
    ['세종대로', [[37.576, 126.977], [37.5665, 126.978], [37.559, 126.975], [37.5547, 126.973]]],
    ['종로', [[37.5705, 126.9785], [37.5705, 126.985], [37.5715, 126.9918], [37.571, 127.005], [37.5715, 127.015]]],
    ['을지로', [[37.566, 126.98], [37.5663, 126.9925], [37.5665, 127.005], [37.566, 127.015]]],
    ['퇴계로', [[37.557, 126.975], [37.561, 126.985], [37.563, 126.995], [37.565, 127.01]]],
    ['율곡로', [[37.5758, 126.977], [37.5765, 126.9854], [37.5745, 126.995], [37.5735, 127.005]]],
    ['돈화문로', [[37.579, 126.991], [37.5715, 126.9918]]],
    ['자하문로', [[37.5758, 126.9735], [37.582, 126.9705], [37.59, 126.968]]],
    ['사직로', [[37.5755, 126.962], [37.5758, 126.9735]]],
    ['삼일대로', [[37.577, 126.987], [37.569, 126.988], [37.561, 126.987]]],
    ['한강대로', [[37.5547, 126.973], [37.544, 126.972], [37.533, 126.966]]],
    ['소월로', [[37.554, 126.979], [37.548, 126.985], [37.542, 126.996]]],
    ['중앙대로', [[35.18, 129.059], [35.1578, 129.0592], [35.14, 129.056]]],
    ['전포대로', [[35.168, 129.0655], [35.157, 129.0662], [35.147, 129.0668]]],
    ['포석로', [[35.842, 129.208], [35.833, 129.21]]]
  ];
  const WATERS = [['청계천', [[37.5695, 126.978], [37.569, 126.99], [37.57, 127.005], [37.5705, 127.02]]]];
  const PARKS = [ // [이름, 중심 위도, 경도, 반경(위도), 반경(경도)]
    ['서울숲', 37.544, 127.039, .0045, .0075], ['남산공원', 37.551, 126.989, .006, .0085], ['경복궁', 37.5795, 126.977, .0035, .003],
    ['창덕궁', 37.5802, 126.9925, .0032, .0035], ['종묘', 37.5745, 126.994, .0022, .002], ['사직공원', 37.576, 126.967, .0014, .0018],
    ['어린이대공원', 37.548, 127.081, .005, .006], ['대릉원', 35.838, 129.2125, .002, .0025], ['화성행궁', 37.282, 127.0135, .0012, .0016]
  ];
  const TRAILS = [['경의선숲길', [[37.5505, 126.912], [37.556, 126.919], [37.56, 126.924], [37.5665, 126.929]]]];
  const STATIONS = [['성수역', 37.5446, 127.056], ['뚝섬역', 37.5474, 127.0473], ['서울숲역', 37.5436, 127.0446], ['건대입구역', 37.5404, 127.0692], ['망원역', 37.556, 126.9101],
    ['합정역', 37.5495, 126.9139], ['홍대입구역', 37.5572, 126.9245], ['을지로3가역', 37.5663, 126.9925], ['을지로입구역', 37.566, 126.9822], ['종로3가역', 37.5715, 126.9918],
    ['안국역', 37.5765, 126.9854], ['경복궁역', 37.5758, 126.9735], ['시청역', 37.5657, 126.9769], ['서울역', 37.5547, 126.9707], ['숙대입구역', 37.5446, 126.9721],
    ['신촌역', 37.5552, 126.9369], ['왕십리역', 37.5612, 127.0371], ['서면역', 35.1578, 129.0592]];
  const DONGS = [['성수동1가', 37.5492, 127.043], ['성수동2가', 37.5395, 127.0595], ['송정동', 37.552, 127.068], ['화양동', 37.546, 127.072], ['행당동', 37.558, 127.03],
    ['망원동', 37.5598, 126.903], ['합정동', 37.5468, 126.9095], ['서교동', 37.553, 126.92], ['연남동', 37.563, 126.9215], ['연희동', 37.5705, 126.934], ['동교동', 37.5585, 126.927],
    ['성산동', 37.568, 126.912], ['을지로동', 37.5648, 126.9965], ['인사동', 37.5736, 126.9852], ['명동', 37.563, 126.985], ['체부동', 37.5781, 126.9717], ['통인동', 37.581, 126.9685],
    ['사직동', 37.5735, 126.967], ['후암동', 37.5475, 126.9775], ['용산동2가', 37.5435, 126.987], ['회현동', 37.557, 126.98], ['필동', 37.5605, 126.996], ['광희동', 37.565, 127.008], ['부전동', 35.161, 129.0575]];
  const DISTRICTS = [['성동구', 37.556, 127.041], ['광진구', 37.545, 127.085], ['마포구', 37.562, 126.908], ['서대문구', 37.578, 126.937], ['종로구', 37.586, 126.985], ['중구', 37.561, 126.997],
    ['용산구', 37.533, 126.98], ['영등포구', 37.522, 126.91], ['강남구', 37.515, 127.045], ['송파구', 37.508, 127.1], ['동대문구', 37.577, 127.042], ['서초구', 37.49, 127.01]];
  const PLACES = [['안목해변', 37.7735, 128.952], ['객사', 35.8183, 127.1452]];

  const line = pts => pts.map((p, i) => (i ? 'L' : 'M') + proj(p[0], p[1]).map(n => n.toFixed(3)).join(' ')).join(' ');
  const ellipse = (la, lo, rla, rlo) => line(Array.from({ length: 28 }, (_, i) => { const a = i / 28 * Math.PI * 2; return [la + Math.sin(a) * rla * (1 + .08 * Math.sin(a * 3)), lo + Math.cos(a) * rlo]; })) + 'Z';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const f3 = n => n.toFixed(3);
  const dongOf = addr => { const m = String(addr || '').match(/[가-힣]+\d*(?:동\d*가|동|가|읍|면)(?=\s|$)/g); return m ? m[m.length - 1] : ''; };
  const inSeoul = (la, lo) => la > 37.45 && la < 37.66 && lo > 126.84 && lo < 127.16;

  /* 동네 블록 — 카페가 있는 곳마다 골목·건물 블록을 만든다(같은 좌표면 항상 같은 모양).
     실제 서비스에서는 지도 API 타일이 이 역할을 한다. */
  const ZONES = [], ZR = 1.7;
  function ensureZone(c) {
    const [x, y] = proj(c.lat, c.lng);
    if (ZONES.some(z => Math.hypot(z.x - x, z.y - y) < ZR * .75)) return;
    const r = rng(Math.round(c.lat * 1e4) * 31 + Math.round(c.lng * 1e4)), th = (r() - .5) * 44;
    const su = .2 + r() * .07, sv = .15 + r() * .05, ou = (r() - .5) * su, ov = (r() - .5) * sv;
    const n = Math.ceil(ZR / Math.min(su, sv)) + 1, keep = new Set();
    let fill = '', bld = '', park = '';
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
      const u0 = i * su + ou - su / 2, v0 = j * sv + ov - sv / 2;
      if (Math.hypot(u0 + su / 2, v0 + sv / 2) > ZR * (.72 + r() * .28)) continue;
      keep.add(i + ',' + j);
      fill += `M${f3(u0)} ${f3(v0)}h${f3(su)}v${f3(sv)}h${f3(-su)}z`;
      const g = .02, w = su - g * 2, h = sv - g * 2;
      if (r() < .045 && Math.hypot(u0, v0) > .3) { park += `M${f3(u0 + g)} ${f3(v0 + g)}h${f3(w)}v${f3(h)}h${f3(-w)}z`; continue; }
      const kx = r() < .5 ? 2 : 3, ky = 2, gap = .012, lw = (w - gap * (kx - 1)) / kx, lh = (h - gap * (ky - 1)) / ky;
      for (let a = 0; a < kx; a++) for (let b = 0; b < ky; b++) {
        if (r() < .1) continue;
        const sh = r() * .3;
        bld += `M${f3(u0 + g + a * (lw + gap))} ${f3(v0 + g + b * (lh + gap) + lh * sh * (b ? 0 : 1) * .3)}h${f3(lw)}v${f3(lh * (1 - sh * .3))}h${f3(-lw)}z`;
      }
    }
    /* 큰길 두 개(서울은 실제 도로명 데이터가 따로 있어 생략) */
    let art = '';
    if (!inSeoul(c.lat, c.lng)) {
      const v0 = ov - sv / 2, u0 = ou + su / 2, L = ZR * .92;
      art = `M${f3(-L)} ${f3(v0)}H${f3(L)}M${f3(u0)} ${f3(-L)}V${f3(L)}`;
    }
    const dong = dongOf(c.addr);
    ZONES.push({ x, y, th, fill, bld, park, art, dong, dongAt: [x + .32, y - .42], el: null });
  }
  function zoneSvg(z) {
    return `<g class="zone" transform="translate(${f3(z.x)} ${f3(z.y)}) rotate(${z.th.toFixed(1)})">
      <path class="z-fill" d="${z.fill}"/><path class="z-park" d="${z.park}"/><path class="z-bld" d="${z.bld}"/>
      ${z.art ? `<path class="z-art-c" d="${z.art}" vector-effect="non-scaling-stroke"/><path class="z-art" d="${z.art}" vector-effect="non-scaling-stroke"/>` : ''}</g>`;
  }

  let uidN = 0;
  const ICON = { plus: 'M12 5v14M5 12h14', minus: 'M5 12h14' };
  class CafeMap {
    constructor(el, opt) {
      this.el = el; this.opt = Object.assign({ cafes: [], counts: {}, stamps: null, selectedId: null, onSelect: () => {}, compact: false }, opt);
      this.vb = { x: 0, y: 0, w: 324, h: 560 };
      const id = 'lc' + (++uidN);
      el.innerHTML = `<div class="map-wrap${this.opt.compact ? ' compact' : ''}">
        <svg class="map-svg" role="img" aria-label="카페 지도">
          <defs><clipPath id="${id}"><path d="${line(KOREA)}Z"/>${ISLANDS.map(p => `<path d="${line(p)}Z"/>`).join('')}</clipPath></defs>
          <rect x="-2000" y="-2000" width="5000" height="5000" fill="var(--sea)"/>
          <path d="${line([[37.75, 126.52], [37.9, 126.1], [38.2, 125.3], [38.7, 125.0], [39.6, 124.8], [40.6, 124.6], [40.6, 130.5], [39.8, 128.4], [39.3, 127.5], [39.0, 127.75], [38.62, 128.35], [38.36, 128.2], [38.3, 128.03], [38.32, 127.75], [38.3, 127.45], [38.24, 127.2], [38.1, 127.05], [37.97, 126.85], [37.86, 126.68]])}Z" fill="#efe9df"/>
          <path d="${line(KOREA)}Z" fill="var(--land)" stroke-linejoin="round" stroke="var(--land-line)" stroke-width="1.2" vector-effect="non-scaling-stroke"/>
          ${ISLANDS.map(p => `<path d="${line(p)}Z" fill="var(--land)" stroke="var(--land-line)" stroke-width="1.2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`).join('')}
          <path d="${line([[37.75, 126.52], [37.86, 126.68], [37.97, 126.85], [38.1, 127.05], [38.24, 127.2], [38.3, 127.45], [38.32, 127.75], [38.3, 128.03], [38.36, 128.2], [38.62, 128.35]])}" fill="none" stroke="#c4b6a2" stroke-width="1" stroke-dasharray="4 3" vector-effect="non-scaling-stroke"/>
          <g class="lod-zfill" clip-path="url(#${id})"></g>
          <g class="lod-street" clip-path="url(#${id})"></g>
          <g class="lod-city">
            ${PARKS.map(p => `<path class="m-park" d="${ellipse(p[1], p[2], p[3], p[4])}"/>`).join('')}
            ${TRAILS.map(t => `<path class="m-trail" d="${line(t[1])}" vector-effect="non-scaling-stroke"/>`).join('')}
          </g>
          <path class="m-river" d="${line(HAN)}"/>
          <g class="lod-city">
            ${WATERS.map(w => `<path class="m-stream" d="${line(w[1])}" vector-effect="non-scaling-stroke"/>`).join('')}
            ${ROADS.map(r => `<path class="m-road-c ${r[2] || ''}" d="${line(r[1])}" vector-effect="non-scaling-stroke"/>`).join('')}
            ${ROADS.map(r => `<path class="m-road ${r[2] || ''}" d="${line(r[1])}" vector-effect="non-scaling-stroke"/>`).join('')}
          </g>
          <g class="lod-nation">${HIGHWAYS.map(r => `<path d="${line(r)}" fill="none" stroke="var(--road)" stroke-width="2" vector-effect="non-scaling-stroke"/>`).join('')}</g>
          <g class="labels"></g><g class="pins"></g>
        </svg>
        <div class="map-ctrl">
          <button type="button" data-z="in" aria-label="확대"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON.plus}"/></svg></button>
          <button type="button" data-z="out" aria-label="축소"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON.minus}"/></svg></button>
          <button type="button" data-z="all" aria-label="전국 보기" class="txt">전국</button>
        </div>
        <div class="map-scale" aria-hidden="true"><i></i><span></span></div>
        <div class="map-note">지도 시안 · 실제 서비스는 지도 API로 교체</div>
      </div>`;
      this.svg = el.querySelector('svg'); this.pins = el.querySelector('.pins'); this.labels = el.querySelector('.labels');
      this.gStreet = el.querySelector('.lod-street'); this.gFill = el.querySelector('.lod-zfill'); this.gCity = [...el.querySelectorAll('.lod-city')]; this.gNation = el.querySelector('.lod-nation');
      this.scale = el.querySelector('.map-scale'); this.zEls = new Map();
      this.syncZones();
      this.bind();
      this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(this.svg);
      this.resize(true);
    }
    get s() { return this.vb.w / (this.pxW || 1); }
    syncZones() {
      this.opt.cafes.forEach(c => c.lat && ensureZone(c));
      ZONES.forEach(z => {
        if (this.zEls.has(z)) return;
        this.gFill.insertAdjacentHTML('beforeend', `<path class="z-fill-far" transform="translate(${f3(z.x)} ${f3(z.y)}) rotate(${z.th.toFixed(1)})" d="${z.fill}"/>`);
        this.zEls.set(z, null);
      });
    }
    resize(first) {
      const r = this.svg.getBoundingClientRect(); if (!r.width) return;
      const cx = this.vb.x + this.vb.w / 2, cy = this.vb.y + this.vb.h / 2;
      this.pxW = r.width; this.pxH = r.height;
      this.vb.h = this.vb.w * this.pxH / this.pxW; this.vb.x = cx - this.vb.w / 2; this.vb.y = cy - this.vb.h / 2;
      if (first || !this.fitted) { this.fitted = true; this.fitCafes(this.opt.cafes, this.opt.selectedId); return; }
      this.apply();
    }
    apply() {
      const v = this.vb; this.svg.setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${v.h}`); this.draw();
    }
    fitPoints(pts, minW = 18) {
      if (!this.pxW) return;
      if (!pts.length) pts = [[0, 0], [324, 560]];
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      pts.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
      let w = Math.max((x1 - x0) * 1.35, minW), h = Math.max((y1 - y0) * 1.35, minW);
      const a = this.pxH / this.pxW;
      if (h / w > a) w = h / a; else h = w * a;
      this.vb = { x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - h / 2 + h * 0.04, w, h };
      this.apply();
    }
    fitCafes(cafes, focusId) {
      const f = focusId && cafes.find(c => c.id === focusId);
      if (f) return this.focus(f.id);
      this.fitPoints(cafes.map(c => proj(c.lat, c.lng)), cafes.length > 1 ? 18 : 3);
    }
    /* padBottom: 아래를 덮는 카드 높이(px). 핀이 카드에 가리지 않게 남은 영역 가운데에 둔다 */
    focus(id, w, padBottom = 0) {
      const c = this.opt.cafes.find(x => x.id === id); if (!c || !this.pxW) return;
      w = w || Math.min(this.vb.w, Math.min(Math.max(this.pxW * .0034, 1.6), 3.2));
      const [x, y] = proj(c.lat, c.lng), h = w * this.pxH / this.pxW, s = w / this.pxW;
      const cy = y + (Math.min(padBottom, this.pxH * .7) / 2) * s + 10 * s;
      this.vb = { x: x - w / 2, y: cy - h / 2, w, h }; this.apply();
    }
    all() { this.fitPoints([proj(38.4, 125.9), proj(33.1, 129.7)]); }
    zoomAt(f, px, py) {
      const s = this.s, wx = this.vb.x + px * s, wy = this.vb.y + py * s;
      const nw = Math.min(700, Math.max(.5, this.vb.w * f)), k = nw / this.vb.w;
      this.vb = { x: wx - (wx - this.vb.x) * k, y: wy - (wy - this.vb.y) * k, w: nw, h: this.vb.h * k }; this.apply();
    }
    set(opt) { Object.assign(this.opt, opt); if (opt.cafes) this.syncZones(); this.draw(); }
    bind() {
      const svg = this.svg, ptrs = new Map(); let start = null, moved = false, pinch = null;
      svg.addEventListener('wheel', e => { e.preventDefault(); const r = svg.getBoundingClientRect(); this.zoomAt(e.deltaY > 0 ? 1.18 : 1 / 1.18, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
      svg.addEventListener('pointerdown', e => {
        ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); svg.setPointerCapture(e.pointerId);
        if (ptrs.size === 1) { start = { x: e.clientX, y: e.clientY, vx: this.vb.x, vy: this.vb.y, target: e.target }; moved = false; }
        if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); moved = true; }
      });
      svg.addEventListener('pointermove', e => {
        if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (ptrs.size === 2 && pinch) {
          const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y), r = svg.getBoundingClientRect();
          this.zoomAt(pinch / d, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top); pinch = d; return;
        }
        if (!start) return;
        const dx = e.clientX - start.x, dy = e.clientY - start.y;
        if (Math.abs(dx) + Math.abs(dy) > 5) moved = true;
        if (moved) { this.vb.x = start.vx - dx * this.s; this.vb.y = start.vy - dy * this.s; this.apply(); svg.classList.add('dragging'); }
      });
      const end = e => {
        ptrs.delete(e.pointerId); svg.classList.remove('dragging');
        if (ptrs.size < 2) pinch = null;
        if (start && !moved && e.type === 'pointerup') this.tap(start.target);
        start = null;
      };
      svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
      this.el.querySelector('.map-ctrl').addEventListener('click', e => {
        const z = e.target.closest('button')?.dataset.z; if (!z) return;
        if (z === 'all') return this.all();
        this.zoomAt(z === 'in' ? 1 / 1.6 : 1.6, this.pxW / 2, this.pxH / 2);
      });
    }
    tap(t) {
      const pin = t.closest && t.closest('.pin'); const cl = t.closest && t.closest('.cluster');
      if (pin) { this.opt.selectedId = pin.dataset.id; this.draw(); this.opt.onSelect(pin.dataset.id); }
      else if (cl) {
        const ids = cl.dataset.ids.split(','); const pts = this.opt.cafes.filter(c => ids.includes(c.id)).map(c => proj(c.lat, c.lng));
        this.fitPoints(pts, Math.max(1.5, this.vb.w / 6));
      } else if (this.opt.selectedId) { this.opt.selectedId = null; this.draw(); this.opt.onSelect(null); }
    }
    layers(s) {
      const v = this.vb, street = s < .0085, city = s < .045;
      this.gCity.forEach(g => g.style.display = city ? '' : 'none');
      this.gNation.style.display = city ? 'none' : '';
      this.gFill.style.display = city && !street ? '' : 'none';
      this.gStreet.style.display = street ? '' : 'none';
      this.svg.classList.toggle('z-street', street);
      if (street) ZONES.forEach(z => {
        const vis = z.x + ZR > v.x && z.x - ZR < v.x + v.w && z.y + ZR > v.y && z.y - ZR < v.y + v.h;
        let el = this.zEls.get(z);
        if (vis && !el) { this.gStreet.insertAdjacentHTML('beforeend', zoneSvg(z)); el = this.gStreet.lastElementChild; this.zEls.set(z, el); }
        if (el) el.style.display = vis ? '' : 'none';
      });
      /* 축척 막대 */
      const mpp = s * KM_PER_UNIT * 1000, nice = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000];
      const m = nice.find(n => n / mpp >= 56) || 100000;
      this.scale.querySelector('i').style.width = Math.round(m / mpp) + 'px';
      this.scale.querySelector('span').textContent = m >= 1000 ? m / 1000 + ' km' : m + ' m';
    }
    draw() {
      if (!this.pxW) return;
      const s = this.s, v = this.vb, { cafes, counts, stamps, selectedId } = this.opt;
      this.layers(s);
      const pts = cafes.map(c => { const [x, y] = proj(c.lat, c.lng); return { c, x, y, px: (x - v.x) / s, py: (y - v.y) / s }; })
        .sort((a, b) => (b.c.id === selectedId) - (a.c.id === selectedId) || (counts[b.c.id] || 0) - (counts[a.c.id] || 0));
      const groups = [];
      pts.forEach(p => {
        const g = groups.find(g => g[0].c.id !== selectedId && p.c.id !== selectedId && Math.hypot(g[0].px - p.px, g[0].py - p.py) < 34);
        g ? g.push(p) : groups.push([p]);
      });
      const showName = s < 0.06;
      this.pins.innerHTML = groups.map(g => {
        if (g.length > 1) {
          const x = g.reduce((a, p) => a + p.x, 0) / g.length, y = g.reduce((a, p) => a + p.y, 0) / g.length, n = g.length;
          return `<g class="cluster" data-ids="${g.map(p => p.c.id).join(',')}" transform="translate(${x} ${y}) scale(${s})"><circle r="${15 + Math.min(n, 10)}"/><text dy="5">${n}</text></g>`;
        }
        const { c, x, y } = g[0], n = counts[c.id] || 0, st = stamps && stamps[c.id], sel = c.id === selectedId;
        return `<g class="pin${sel ? ' sel' : ''}${st ? ' stamp' : ''}${n ? '' : ' empty'}" data-id="${c.id}" transform="translate(${x} ${y}) scale(${s * (sel ? 1.2 : 1)})">
          <ellipse cx="0" cy="0" rx="6" ry="2.5" class="pin-sh"/>
          <path class="pin-body" d="M0 0 C -4 -8 -13 -12 -13 -22 A13 13 0 1 1 13 -22 C 13 -12 4 -8 0 0Z"/>
          ${st ? `<text class="pin-num" y="-17.5">${st}</text>` : `<circle cy="-22" r="5" class="pin-dot"/>`}
          ${n && !st ? `<g class="pin-badge" transform="translate(11 -34)"><circle r="8"/><text dy="3.5">${n}</text></g>` : ''}
          ${showName || sel ? `<text class="pin-name" y="16">${esc(c.name)}</text>` : ''}
        </g>`;
      }).join('');
      /* 이름표: 핀·묶음·다른 이름표와 겹치면 숨긴다(핀이 우선) */
      const placed = groups.map(g => g.length > 1
        ? { x: g.reduce((a, p) => a + p.px, 0) / g.length, y: g.reduce((a, p) => a + p.py, 0) / g.length, rx: 30, ry: 30 }
        : { x: g[0].px, y: g[0].py - 12, rx: 18 + (showName ? g[0].c.name.length * 6 : 0), ry: 34 });
      const out = [], inView = (px, py) => px > -40 && py > -20 && px < this.pxW + 40 && py < this.pxH + 20;
      const put = (cls, la, lo, text, opt = {}) => {
        const [x, y] = proj(la, lo), px = (x - v.x) / s, py = (y - v.y) / s;
        if (!inView(px, py)) return;
        const hw = text.length * (opt.w || 6.5) + 6, hh = 10;
        if (placed.some(m => Math.abs(m.x - px) < m.rx + hw && Math.abs(m.y - py) < m.ry + hh)) return;
        placed.push({ x: px, y: py, rx: hw, ry: hh });
        out.push(`<g class="${cls}" transform="translate(${x} ${y}) scale(${s})${opt.rot ? ` rotate(${opt.rot.toFixed(1)})` : ''}">${opt.dot ? '<circle class="st-dot" r="4.5"/>' : ''}<text${opt.dot ? ' x="8" dy="4"' : ' dy="4"'}>${esc(text)}</text></g>`);
      };
      const street = s < .0085, city = s < .045;
      if (street) {
        STATIONS.forEach(([n, la, lo]) => put('m-station', la, lo, n, { dot: 1, w: 6 }));
        ROADS.forEach(([n, p]) => {
          const k = Math.floor((p.length - 1) / 2), a = proj(...p[k]), b = proj(...p[k + 1]);
          let rot = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; if (rot > 90) rot -= 180; if (rot < -90) rot += 180;
          const [mx, my] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
          put('m-roadname', 38.65 - my / 100, mx / 81 + 125.8, n, { rot, w: 5.5 });
        });
        PARKS.forEach(([n, la, lo]) => put('m-parkname', la, lo, n, { w: 6 }));
        WATERS.concat(TRAILS).forEach(([n, p]) => put('m-parkname', ...p[1], n, { w: 6 }));
        const seen = new Set(DONGS.map(d => d[0]));
        DONGS.forEach(([n, la, lo]) => put('m-dong', la, lo, n, { w: 7 }));
        ZONES.forEach(z => { if (z.dong && !seen.has(z.dong)) { seen.add(z.dong); put('m-dong', 38.65 - z.dongAt[1] / 100, z.dongAt[0] / 81 + 125.8, z.dong, { w: 7 }); } });
        PLACES.forEach(([n, la, lo]) => put('m-parkname', la, lo, n, { w: 6 }));
        put('m-water', 37.5205, 126.962, '한강', { w: 8 });
      } else if (city) {
        DISTRICTS.forEach(([n, la, lo]) => put('m-district', la, lo, n, { w: 7 }));
        CITIES.forEach(([n, la, lo]) => put('city', la, lo, n, { w: 7 }));
      } else {
        CITIES.forEach(([n, la, lo]) => put('city', la, lo, n, { w: 7 }));
      }
      this.labels.innerHTML = out.join('');
    }
    destroy() { this.ro.disconnect(); }
  }
  window.CafeMap = CafeMap;
})();
