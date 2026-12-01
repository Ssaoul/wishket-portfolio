/* 사진 아카이브 시안 — 가상 시드 데이터 + 예시 사진 장면.
   외부 이미지 없이 인라인 SVG 로 그린 '예시 사진'을 쓴다. 실제 구축 시 이 자리에 원본 사진이 들어간다. */
(function () {
  /* ---------- 예시 사진 장면 (SVG) ---------- */
  let uidN = 0;
  const SKY = [['#77acd9', '#dceaf4'], ['#e07f58', '#f8d6ab'], ['#ae9ccc', '#f3ddd2'], ['#97a3ad', '#d9dee2']];

  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, t) => {
    const A = hex(a), B = hex(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
  };
  const rng = (seed) => { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); };

  function ridge(base, amp, seed, fill, op = 1) {
    const f = (x) => base - amp * (Math.sin(x * 0.013 + seed) * 0.55 + Math.sin(x * 0.031 + seed * 1.7) * 0.3 + Math.sin(x * 0.07 + seed * 0.3) * 0.15);
    let d = `M0 300 L0 ${f(0).toFixed(1)}`;
    for (let x = 10; x <= 400; x += 10) d += ` L${x} ${f(x).toFixed(1)}`;
    return `<path d="${d} L400 300Z" fill="${fill}" opacity="${op}"/>`;
  }

  const skyDef = (u, t, top, bot) => {
    const [a, b] = top ? [top, bot] : SKY[t];
    return `<linearGradient id="sky${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  };
  const glow = (u, cx, cy, r, c, op = 0.9) =>
    `<radialGradient id="sun${u}"><stop offset="0" stop-color="${c}" stop-opacity="${op}"/><stop offset=".35" stop-color="${c}" stop-opacity="${op * 0.5}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>
     <circle cx="${cx}" cy="${cy}" r="${r * 4}" fill="url(#sun${u})"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}" opacity="${op}"/>`;

  const S = {
    mountain(t, u) {
      const dark = ['#2f4458', '#4a2e3c', '#3b375c', '#394147'][t];
      const low = SKY[t][1];
      return `<defs>${skyDef(u, t)}<linearGradient id="mist${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
      <rect width="400" height="300" fill="url(#sky${u})"/>${glow(u, 285, 105, 18, '#fff4dc')}
      ${ridge(165, 45, 1.2, mix(low, dark, 0.3))}<rect y="170" width="400" height="50" fill="url(#mist${u})"/>
      ${ridge(200, 35, 2.6, mix(low, dark, 0.5))}<rect y="205" width="400" height="40" fill="url(#mist${u})"/>
      ${ridge(235, 28, 4.1, mix(low, dark, 0.72))}${ridge(272, 16, 5.3, mix(low, dark, 0.92))}`;
    },
    sea(t, u) {
      const sea = [['#3d7fae', '#1d4767'], ['#c66d50', '#4a2a33'], ['#8a7bb0', '#3d3560'], ['#7d8a94', '#3c464d']][t];
      const sun = ['#fffbe8', '#ffe2a8', '#ffe9dc', '#f0f0f0'][t];
      let refl = '';
      for (let i = 0; i < 14; i++) { const w = 60 - i * 3.6 + (i % 3) * 6; refl += `<rect x="${200 - w / 2}" y="${158 + i * 9}" width="${w}" height="2.5" rx="1" fill="${sun}" opacity="${0.55 - i * 0.03}"/>`; }
      let waves = '';
      const r = rng(7 + t);
      for (let i = 0; i < 26; i++) { const y = 165 + r() * 130, x = r() * 400; waves += `<path d="M${x} ${y} q12 -3 24 0" stroke="#fff" stroke-opacity=".18" fill="none"/>`; }
      return `<defs>${skyDef(u, t)}<linearGradient id="sea${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sea[0]}"/><stop offset="1" stop-color="${sea[1]}"/></linearGradient></defs>
      <rect width="400" height="300" fill="url(#sky${u})"/>${glow(u, 200, 150, 20, sun)}
      <rect y="154" width="400" height="146" fill="url(#sea${u})"/>${refl}${waves}
      <path d="M0 210 C 40 205, 70 230, 95 245 C 120 262, 140 280, 160 300 L0 300Z" fill="${mix(sea[1], '#000', 0.45)}"/>
      <path d="M0 236 C 30 236, 60 254, 80 270 L 90 300 L0 300Z" fill="${mix(sea[1], '#000', 0.65)}"/>`;
    },
    lake(t, u) {
      const dark = ['#2c4a3e', '#4b2d34', '#3c3760', '#3a4247'][t];
      const low = SKY[t][1];
      const m = ridge(120, 40, 3.3, mix(low, dark, 0.4)) + ridge(150, 22, 0.7, mix(low, dark, 0.7));
      let rip = '';
      for (let i = 0; i < 12; i++) rip += `<rect x="${(i * 53) % 340}" y="${170 + i * 9}" width="${40 + (i % 4) * 15}" height="1.2" fill="#fff" opacity=".22"/>`;
      return `<defs>${skyDef(u, t)}<clipPath id="up${u}"><rect width="400" height="160"/></clipPath><clipPath id="dn${u}"><rect y="160" width="400" height="140"/></clipPath></defs>
      <rect width="400" height="300" fill="url(#sky${u})"/>${glow(u, 110, 70, 14, '#fff6e2', 0.8)}
      <g clip-path="url(#up${u})">${m}</g>
      <rect y="160" width="400" height="140" fill="${mix(low, dark, 0.25)}"/>
      <g clip-path="url(#dn${u})" opacity=".55"><g transform="translate(0 320) scale(1 -1)">${m}</g></g>${rip}
      ${ridge(290, 7, 2.2, mix(dark, '#000', 0.4))}`;
    },
    city(t, u) {
      const dark = ['#3a4a5c', '#4a3440', '#433f5e', '#4a5157'][t];
      const low = SKY[t][1];
      const r = rng(11 + t);
      const layer = (minH, maxH, col, win) => {
        let s = '', x = -5;
        while (x < 400) {
          const w = 22 + r() * 30, h = minH + r() * (maxH - minH), y = 270 - h;
          s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${col}"/>`;
          if (win) for (let wy = y + 8; wy < 262; wy += 10) for (let wx = x + 4; wx < x + w - 5; wx += 7) s += `<rect x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="3.5" height="5" fill="#fff" opacity="${0.12 + r() * 0.18}"/>`;
          x += w + 1;
        }
        return s;
      };
      let dash = '';
      for (let i = 0; i < 9; i++) dash += `<rect x="${i * 48}" y="285" width="24" height="2.5" fill="#f2f2f2" opacity=".6"/>`;
      return `<defs>${skyDef(u, t)}</defs><rect width="400" height="300" fill="url(#sky${u})"/>
      ${t !== 3 ? glow(u, 320, 80, 16, '#fff4dc', 0.7) : ''}
      ${layer(60, 150, mix(low, dark, 0.45), false)}${layer(40, 120, mix(low, dark, 0.8), true)}
      <rect y="270" width="400" height="30" fill="${mix(dark, '#000', 0.35)}"/>${dash}`;
    },
    night(t, u) {
      const r = rng(21 + t);
      let stars = '';
      for (let i = 0; i < 40; i++) stars += `<circle cx="${(r() * 400).toFixed(1)}" cy="${(r() * 110).toFixed(1)}" r="${(r() * 1.1 + 0.3).toFixed(2)}" fill="#fff" opacity="${0.3 + r() * 0.6}"/>`;
      let city = '', refl = '', x = -5;
      while (x < 400) {
        const w = 18 + r() * 28, h = 40 + r() * 110, y = 215 - h;
        city += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="#141b33"/>`;
        for (let wy = y + 6; wy < 210; wy += 8) for (let wx = x + 3; wx < x + w - 4; wx += 6) if (r() > 0.55) city += `<rect x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="3" height="4" fill="${r() > 0.3 ? '#ffd88a' : '#cfe3ff'}" opacity="${0.5 + r() * 0.5}"/>`;
        if (r() > 0.4) refl += `<rect x="${(x + w / 2 - 1.5).toFixed(1)}" y="232" width="3" height="${(20 + r() * 50).toFixed(1)}" fill="#ffd88a" opacity=".25"/>`;
        x += w + 2;
      }
      let lamps = '';
      for (let i = 0; i <= 20; i++) { const lx = i * 20, ly = 222 - Math.sin((i / 20) * Math.PI) * 26; lamps += `<circle cx="${lx}" cy="${ly.toFixed(1)}" r="1.8" fill="#fff1c4"/>`; }
      return `<defs>${skyDef(u, t, '#0b1330', '#33406e')}<linearGradient id="rv${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2650"/><stop offset="1" stop-color="#070b1c"/></linearGradient></defs>
      <rect width="400" height="300" fill="url(#sky${u})"/>${stars}<circle cx="330" cy="50" r="12" fill="#f4f1e4" opacity=".9"/>
      ${city}<rect y="215" width="400" height="85" fill="url(#rv${u})"/>${refl}
      <path d="M0 222 Q200 170 400 222" stroke="#c9d2ea" stroke-opacity=".55" stroke-width="2.5" fill="none"/>
      <rect y="222" width="400" height="5" fill="#0f1530"/>${lamps}`;
    },
    building(t, u) {
      const glassA = ['#9cc4e6', '#f0b18e', '#c3b4dd', '#b3bcc4'][t], glassB = ['#2f5576', '#5a3646', '#3f3a67', '#4b545b'][t];
      let g = '';
      for (let i = 0; i <= 8; i++) { const x = 200 + i * 25; g += `<line x1="${x}" y1="${30 + (x - 200) * 0.2}" x2="${x}" y2="300" stroke="#e8edf2" stroke-opacity=".55" stroke-width="1.5"/>`; }
      for (let j = 0; j <= 11; j++) g += `<line x1="200" y1="${30 + j * 25}" x2="400" y2="${70 + j * 21}" stroke="#e8edf2" stroke-opacity=".45"/>`;
      for (let i = 0; i <= 8; i++) { const x = i * 25; g += `<line x1="${x}" y1="${110 - x * 0.4}" x2="${x}" y2="300" stroke="#dfe5ea" stroke-opacity=".4" stroke-width="1.5"/>`; }
      for (let j = 0; j <= 10; j++) g += `<line x1="0" y1="${110 + j * 20}" x2="200" y2="${30 + j * 27}" stroke="#dfe5ea" stroke-opacity=".35"/>`;
      return `<defs>${skyDef(u, t)}<linearGradient id="ga${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${glassA}"/><stop offset=".55" stop-color="${mix(glassA, glassB, 0.5)}"/><stop offset="1" stop-color="${glassB}"/></linearGradient>
      <linearGradient id="gb${u}" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(glassA, '#fff', 0.2)}"/><stop offset="1" stop-color="${mix(glassB, '#000', 0.2)}"/></linearGradient></defs>
      <rect width="400" height="300" fill="url(#sky${u})"/>
      <polygon points="0,110 200,30 200,300 0,300" fill="url(#gb${u})"/><polygon points="200,30 400,70 400,300 200,300" fill="url(#ga${u})"/>
      <polygon points="250,40 300,50 210,300 160,300" fill="#fff" opacity=".12"/>${g}
      <line x1="200" y1="30" x2="200" y2="300" stroke="#f4f6f8" stroke-width="3" opacity=".8"/>`;
    },
    event(t, u) {
      const lc = [['#7fb8ff', '#b28cff'], ['#ffb46b', '#ff7aa8'], ['#9ef0d4', '#7fb8ff'], ['#f5f5f5', '#d0d6dc']][t];
      let cones = '';
      [[60, lc[0]], [150, lc[1]], [250, lc[0]], [340, lc[1]]].forEach(([x, c]) => {
        cones += `<polygon points="${x - 4},0 ${x + 4},0 ${x + 60},200 ${x - 60},200" fill="${c}" opacity=".16"/><circle cx="${x}" cy="4" r="5" fill="${c}"/>`;
      });
      const r = rng(31 + t);
      let crowd = '';
      for (let row = 0; row < 3; row++) for (let i = 0; i < 16; i++) {
        const cx = i * 26 + (row % 2) * 13 + r() * 6, cy = 232 + row * 26;
        const c = mix('#0b0912', '#1c1830', row / 3);
        crowd += `<ellipse cx="${cx.toFixed(1)}" cy="${(cy + 22).toFixed(1)}" rx="15" ry="14" fill="${c}"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="8.5" fill="${c}"/>`;
      }
      return `<defs><linearGradient id="scr${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${lc[0]}"/><stop offset="1" stop-color="${lc[1]}"/></linearGradient>
      <radialGradient id="hall${u}" cx=".5" cy=".4"><stop offset="0" stop-color="#2a2340"/><stop offset="1" stop-color="#0c0a14"/></radialGradient></defs>
      <rect width="400" height="300" fill="url(#hall${u})"/>
      <rect x="110" y="40" width="180" height="96" rx="3" fill="url(#scr${u})" opacity=".85"/><rect x="110" y="40" width="180" height="96" rx="3" fill="none" stroke="#fff" stroke-opacity=".25"/>
      <rect x="150" y="76" width="100" height="6" rx="3" fill="#fff" opacity=".7"/><rect x="170" y="90" width="60" height="4" rx="2" fill="#fff" opacity=".45"/>
      <rect x="20" y="168" width="360" height="30" fill="#2b2540"/><rect x="20" y="166" width="360" height="3" fill="${lc[0]}" opacity=".6"/>
      <rect x="190" y="140" width="20" height="28" rx="2" fill="#3a3354"/>${cones}${crowd}`;
    },
    product(t, u) {
      const bg = [['#efe9e1', '#d8cfc3'], ['#e9dfd6', '#cdbfb2'], ['#e3e7e4', '#c6cec9'], ['#ece6dc', '#d4cabb']][t];
      const body = [['#e9f0ea', '#a9bfb1'], ['#f3e2cf', '#c79d78'], ['#f7f5f1', '#b9b2a8'], ['#dfe6ee', '#8ea2b6']][t];
      const vase = `<path d="M178 110 C 176 128, 150 150, 150 190 C 150 228, 170 246, 200 246 C 230 246, 250 228, 250 190 C 250 150, 224 128, 222 110 Z" fill="url(#bd${u})"/>
        <ellipse cx="200" cy="110" rx="22" ry="5" fill="${mix(body[1], '#000', 0.25)}"/>
        <path d="M200 108 C 196 80, 185 60, 168 46 M200 108 C 206 84, 222 66, 238 58" stroke="#5d7a55" stroke-width="2.2" fill="none"/>
        <ellipse cx="166" cy="48" rx="9" ry="4" transform="rotate(-35 166 48)" fill="#7d9a6e"/><ellipse cx="184" cy="66" rx="9" ry="4" transform="rotate(-60 184 66)" fill="#6b8a5f"/>
        <ellipse cx="238" cy="58" rx="9" ry="4" transform="rotate(25 238 58)" fill="#7d9a6e"/><ellipse cx="218" cy="72" rx="8" ry="3.6" transform="rotate(50 218 72)" fill="#6b8a5f"/>`;
      const mug = `<path d="M252 160 C 290 160, 290 220, 250 218" stroke="${body[1]}" stroke-width="11" fill="none"/>
        <path d="M145 140 L255 140 L250 236 C 250 244, 245 248, 236 248 L164 248 C 155 248, 150 244, 150 236 Z" fill="url(#bd${u})"/>
        <ellipse cx="200" cy="140" rx="55" ry="10" fill="${mix(body[1], '#fff', 0.3)}"/><ellipse cx="200" cy="141" rx="48" ry="7.5" fill="#6b4a33"/>`;
      return `<defs><linearGradient id="bg${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></linearGradient>
      <linearGradient id="bd${u}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${body[1]}"/><stop offset=".35" stop-color="${body[0]}"/><stop offset="1" stop-color="${mix(body[1], '#000', 0.15)}"/></linearGradient>
      <filter id="bl${u}"><feGaussianBlur stdDeviation="8"/></filter></defs>
      <rect width="400" height="300" fill="url(#bg${u})"/><path d="M0 215 Q200 200 400 215 L400 300 L0 300Z" fill="${mix(bg[1], '#fff', 0.25)}"/>
      <ellipse cx="215" cy="248" rx="80" ry="12" fill="#000" opacity=".22" filter="url(#bl${u})"/>
      ${t % 2 ? mug : vase}`;
    },
    aerial(t, u) {
      const r = rng(41 + t);
      const cols = ['#6f9a4e', '#87ad55', '#b9b35c', '#5f8a47', '#a08a55', '#7fa865', '#c9b86a'];
      let p = '';
      for (let gy = -1; gy < 6; gy++) for (let gx = -1; gx < 7; gx++) {
        const c = cols[Math.floor(r() * cols.length)];
        p += `<rect x="${gx * 64 + r() * 6}" y="${gy * 58 + r() * 6}" width="${58 + r() * 8}" height="${52 + r() * 6}" fill="${c}"/>`;
        for (let k = 1; k < 6; k++) p += `<line x1="${gx * 64}" y1="${gy * 58 + k * 9}" x2="${gx * 64 + 60}" y2="${gy * 58 + k * 9}" stroke="#000" stroke-opacity=".06"/>`;
      }
      let trees = '';
      for (let i = 0; i < 40; i++) trees += `<circle cx="${(r() * 400).toFixed(1)}" cy="${(r() * 300).toFixed(1)}" r="${(3 + r() * 4).toFixed(1)}" fill="#3e6230" opacity=".9"/>`;
      const water = t === 1
        ? `<path d="M-10 40 C 90 60, 140 150, 220 150 C 300 150, 330 230, 410 260" stroke="#4f86a8" stroke-width="30" fill="none"/><path d="M-10 40 C 90 60, 140 150, 220 150 C 300 150, 330 230, 410 260" stroke="#8fc0d8" stroke-width="4" fill="none" opacity=".5"/>`
        : `<path d="M-10 230 C 120 200, 240 120, 410 90" stroke="#e7e2d6" stroke-width="9" fill="none"/>`;
      return `<g transform="rotate(-12 200 150) scale(1.25) translate(-40 -30)">${p}${trees}</g>${water}`;
    },
    snow(t, u) {
      const r = rng(51 + t);
      let trees = '';
      const tree = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-2" y="0" width="4" height="10" fill="#3a2e28"/>
        <polygon points="0,-60 -16,-28 16,-28" fill="${c}"/><polygon points="0,-44 -20,-8 20,-8" fill="${c}"/><polygon points="0,-28 -24,6 24,6" fill="${c}"/>
        <polygon points="0,-60 -8,-44 8,-44" fill="#fff" opacity=".9"/><path d="M-14 -10 L14 -10 L10 -6 L-10 -6Z" fill="#fff" opacity=".85"/></g>`;
      for (let i = 0; i < 9; i++) trees += tree(30 + i * 45 + r() * 15, 215 + r() * 20, 0.6 + r() * 0.3, mix('#1f3a30', '#4d6b60', r() * 0.5));
      for (let i = 0; i < 6; i++) trees += tree(20 + i * 70 + r() * 20, 280, 1 + r() * 0.3, '#1b3329');
      let flakes = '';
      for (let i = 0; i < 70; i++) flakes += `<circle cx="${(r() * 400).toFixed(1)}" cy="${(r() * 300).toFixed(1)}" r="${(r() * 1.8 + 0.5).toFixed(2)}" fill="#fff" opacity="${0.5 + r() * 0.5}"/>`;
      return `<defs>${skyDef(u, t, ['#b9cfe2', '#d9c6d6', '#c7cfe0', '#c9cfd4'][t], '#f1f3f6')}</defs><rect width="400" height="300" fill="url(#sky${u})"/>
      ${ridge(150, 30, 1.9, '#dfe6ee')}${ridge(200, 25, 3.7, '#eef2f6')}${trees}${ridge(285, 10, 0.4, '#fbfcfd')}${flakes}`;
    },
    field(t, u) {
      const r = rng(61 + t);
      let fl = '';
      for (let i = 0; i < 90; i++) fl += `<circle cx="${(r() * 400).toFixed(1)}" cy="${(240 + r() * 60).toFixed(1)}" r="${(1 + r() * 2).toFixed(1)}" fill="${r() > 0.5 ? '#f5d65a' : '#fff6d8'}"/>`;
      return `<defs>${skyDef(u, t)}</defs><rect width="400" height="300" fill="url(#sky${u})"/>
      <ellipse cx="90" cy="60" rx="50" ry="12" fill="#fff" opacity=".6"/><ellipse cx="300" cy="45" rx="60" ry="10" fill="#fff" opacity=".5"/>
      ${ridge(190, 18, 2.4, '#8fb27a')}${ridge(222, 22, 4.6, '#78a35c')}
      <rect x="268" y="150" width="7" height="60" fill="#4b3a2a"/><circle cx="272" cy="140" r="30" fill="#4f7a3e"/><circle cx="252" cy="152" r="20" fill="#5b8848"/><circle cx="292" cy="154" r="22" fill="#476f37"/>
      ${ridge(255, 14, 1.1, '#6a9a4c')}${fl}`;
    },
    forest(t, u) {
      const pal = t === 1
        ? { bg: ['#f2c88f', '#b9763f'], can: ['#d9682f', '#e9a03a', '#b5432a', '#f0c050'], ground: '#a8743f' }
        : { bg: ['#d9ecd0', '#5f8f55'], can: ['#3f7a3a', '#5c9a48', '#2f6430', '#76ab5b'], ground: '#6f8f4f' };
      const r = rng(71 + t);
      let trunks = '', can = '';
      for (let i = 0; i < 14; i++) { const x = r() * 400, w = 6 + r() * 14; trunks += `<rect x="${x.toFixed(1)}" y="40" width="${w.toFixed(1)}" height="260" fill="${mix('#3b2c22', pal.bg[0], 0.35 + r() * 0.35)}"/>`; }
      for (let i = 0; i < 45; i++) can += `<circle cx="${(r() * 420 - 10).toFixed(1)}" cy="${(r() * 90).toFixed(1)}" r="${(18 + r() * 26).toFixed(1)}" fill="${pal.can[i % 4]}" opacity="${0.75 + r() * 0.25}"/>`;
      let leaves = '';
      for (let i = 0; i < 40; i++) leaves += `<ellipse cx="${(r() * 400).toFixed(1)}" cy="${(230 + r() * 70).toFixed(1)}" rx="3" ry="1.6" fill="${pal.can[i % 4]}"/>`;
      return `<defs>${skyDef(u, t, pal.bg[0], pal.bg[1])}</defs><rect width="400" height="300" fill="url(#sky${u})"/>
      ${trunks}${can}<polygon points="120,0 170,0 300,300 190,300" fill="#fff" opacity=".13"/><polygon points="230,0 255,0 360,300 320,300" fill="#fff" opacity=".09"/>
      <path d="M0 240 Q200 220 400 240 L400 300 L0 300Z" fill="${pal.ground}"/><path d="M170 300 C 190 270, 200 250, 205 232 L 215 232 C 225 250, 250 275, 290 300Z" fill="${mix(pal.ground, '#f3e6c8', 0.5)}"/>${leaves}`;
    },
  };

  /* 실사 사진 자리 — assets/photos/<장면>-<톤>.jpg (폭 800~900px, 150~250KB)를 넣고 여기에 키를 적으면
     그 장면은 SVG 대신 실제 사진으로 그려진다. 키가 없는 장면만 SVG 예시로 남는다. */
  const FILES = [];
  const file = (kind, tone) => (FILES.includes(`${kind}-${tone}`) ? `assets/photos/${kind}-${tone}.jpg` : null);

  function render(kind, tone = 0, cls = '') {
    const f = file(kind, tone);
    if (f) return `<img class="ph ${cls}" src="${f}" alt="" loading="lazy" decoding="async" style="object-fit:cover">`;
    const u = 'u' + (++uidN);
    const body = (S[kind] || S.mountain)(tone, u);
    return `<svg class="ph ${cls}" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img">
      <defs><radialGradient id="vg${u}" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient></defs>
      ${body}<rect width="400" height="300" fill="url(#vg${u})"/></svg>`;
  }

  window.Scene = {
    render,
    file,
    kinds: [
      { k: 'mountain', name: '산 능선' }, { k: 'sea', name: '바다' }, { k: 'lake', name: '호수' }, { k: 'city', name: '도심' },
      { k: 'night', name: '야경' }, { k: 'building', name: '건축' }, { k: 'event', name: '행사' }, { k: 'product', name: '정물' },
      { k: 'aerial', name: '항공' }, { k: 'snow', name: '설경' }, { k: 'field', name: '들판' }, { k: 'forest', name: '숲' },
    ],
  };

  /* ---------- 시드 데이터 (가상) ---------- */
  const categories = [
    { id: 'nature', name: '자연·풍경' },
    { id: 'city', name: '도시·건축' },
    { id: 'event', name: '행사·현장' },
    { id: 'product', name: '제품·정물' },
    { id: 'aerial', name: '항공·드론' },
    { id: 'season', name: '계절' },
  ];

  const P = (id, title, cat, scene, tone, kw, date, place, by, w, h, mb, dl) =>
    ({ id, title, cat, scene, tone, keywords: kw, date, place, by, w, h, mb, downloads: dl, img: null });

  const photos = [
    P('P-0118', '새벽 안개 낀 능선', 'nature', 'mountain', 2, ['산', '능선', '안개', '새벽', '일출'], '2026-10-12', '강원 산간 지역', '이도현', 8256, 5504, 58.4, 142),
    P('P-0117', '해안 절벽 너머 일몰', 'nature', 'sea', 1, ['바다', '일몰', '해안', '수평선', '노을'], '2026-09-28', '남해안 일대', '서지우', 7952, 5304, 49.1, 118),
    P('P-0116', '잔잔한 호수에 비친 산', 'nature', 'lake', 0, ['호수', '반영', '산', '맑은날', '물'], '2026-09-14', '충북 내륙 호수', '이도현', 8256, 5504, 61.2, 96),
    P('P-0115', '맑은 날 도심 스카이라인', 'city', 'city', 0, ['도시', '빌딩', '스카이라인', '낮', '하늘'], '2026-10-03', '서울 도심', '김하준', 6720, 4480, 38.7, 87),
    P('P-0114', '강 위 다리 야경', 'city', 'night', 0, ['야경', '다리', '강', '조명', '도시', '밤'], '2026-10-20', '서울 한강 일대', '김하준', 6720, 4480, 41.0, 203),
    P('P-0113', '유리 외벽 오피스 빌딩', 'city', 'building', 0, ['건축', '유리', '빌딩', '외관', '사옥'], '2026-08-30', '서울 업무지구', '박서윤', 6000, 4000, 27.9, 64),
    P('P-0112', '연말 행사 무대 전경', 'event', 'event', 1, ['행사', '무대', '조명', '공연', '연말'], '2026-11-21', '실내 공연장', '박서윤', 6000, 4000, 31.5, 71),
    P('P-0111', '세미나 발표 현장', 'event', 'event', 0, ['행사', '세미나', '발표', '청중', '컨퍼런스'], '2026-11-07', '컨벤션 홀', '최윤호', 6000, 4000, 29.8, 55),
    P('P-0110', '도자기 화병 정물', 'product', 'product', 0, ['제품', '정물', '도자기', '화병', '스튜디오'], '2026-07-19', '촬영 스튜디오', '최윤호', 5472, 3648, 22.4, 48),
    P('P-0109', '머그컵 연출 컷', 'product', 'product', 1, ['제품', '머그컵', '커피', '스튜디오', '연출'], '2026-07-19', '촬영 스튜디오', '최윤호', 5472, 3648, 21.1, 77),
    P('P-0108', '드론으로 본 들녘', 'aerial', 'aerial', 0, ['항공', '드론', '논밭', '패턴', '농촌'], '2026-06-08', '전북 평야 지대', '한지민', 5280, 3956, 34.6, 59),
    P('P-0107', '굽이치는 강 항공 촬영', 'aerial', 'aerial', 1, ['항공', '드론', '강', '곡선', '하천'], '2026-06-08', '전북 평야 지대', '한지민', 5280, 3956, 36.2, 83),
    P('P-0106', '눈 덮인 소나무 숲', 'season', 'snow', 0, ['겨울', '눈', '소나무', '숲', '설경'], '2026-01-17', '강원 고원 지대', '이도현', 8256, 5504, 55.0, 131),
    P('P-0105', '봄 들판과 나무 한 그루', 'season', 'field', 0, ['봄', '들판', '나무', '초록', '꽃'], '2026-04-11', '경기 외곽 들판', '서지우', 7952, 5304, 47.3, 92),
    P('P-0104', '가을 단풍 숲길', 'season', 'forest', 1, ['가을', '단풍', '숲', '산책로', '낙엽'], '2025-11-02', '경북 국립공원 인근', '서지우', 7952, 5304, 52.8, 156),
    P('P-0103', '여름 숲 사이 햇살', 'nature', 'forest', 0, ['숲', '햇살', '여름', '나무', '초록'], '2026-07-05', '제주 숲길', '한지민', 5280, 3956, 33.9, 74),
    P('P-0102', '흐린 날 도심 거리', 'city', 'city', 3, ['도시', '흐림', '거리', '빌딩'], '2026-03-22', '서울 도심', '김하준', 6720, 4480, 36.1, 23),
    P('P-0101', '노을 진 호수', 'nature', 'lake', 1, ['호수', '노을', '저녁', '반영', '물'], '2026-08-16', '충북 내륙 호수', '이도현', 8256, 5504, 60.3, 109),
  ];

  // 사진 등록 화면의 '예시 사진' = 시드 18장의 장면 (assets/photos/<장면>-<톤>.jpg 18개와 1:1)
  window.Scene.samples = photos.map((p) => [p.scene, p.tone]).sort((a, b) => a.join().localeCompare(b.join()));

  const R = (id, name, dept, purpose, cat, wantDate, place, cuts, uses, detail, status, createdAt, memo = '') =>
    ({ id, name, dept, purpose, cat, wantDate, place, cuts, uses, detail, status, createdAt, memo, mine: false });

  const requests = [
    R('REQ-261201-10', '임수아', '디자인팀', '연하장 이미지', 'season', '2026-12-15', '강원 고원 지대', 6, ['인쇄물', 'SNS'], '눈 덮인 숲, 차분한 톤. 가로·세로 모두.', '접수', '2026-12-01'),
    R('REQ-261130-01', '김지현', '홍보팀', '홈페이지 메인 배너', 'city', '2026-12-10', '서울 도심 업무지구', 12, ['홈페이지', 'SNS'], '겨울 분위기가 나는 도심 낮 풍경. 가로형 위주, 하늘 여백이 넉넉하면 좋겠습니다.', '접수', '2026-11-30'),
    R('REQ-261129-02', '박준호', '마케팅팀', '신제품 소개 자료', 'product', '2026-12-05', '사내 촬영 스튜디오', 20, ['인쇄물', '홈페이지'], '흰 배경 누끼용 컷과 연출 컷을 절반씩. 각 제품 정면·측면·45도.', '접수', '2026-11-29'),
    R('REQ-261128-03', '이서연', '기획팀', '연간 보고서 표지', 'nature', '2026-12-18', '강원 산간 지역', 8, ['인쇄물'], '세로형 표지용. 상단에 제목이 들어갈 여백 필요.', '검토중', '2026-11-28', '세로 구도 가능한 작가 배정 검토'),
    R('REQ-261127-04', '최민수', '대외협력팀', '연말 시상식 기록', 'event', '2026-12-19', '실내 행사장', 150, ['기록 보관', 'SNS'], '행사 전 과정 기록. 단체 사진 2회 포함.', '촬영예정', '2026-11-27', '12/19 오후 2시 작가 2명 배정'),
    R('REQ-261126-05', '임수아', '디자인팀', '브로슈어 배경 이미지', 'season', '2026-12-12', '경기 외곽 들판', 15, ['인쇄물', '홈페이지'], '눈이 오면 설경, 아니면 겨울 들판. 따뜻한 색감 보정 희망.', '검토중', '2026-11-26', '설경 가능 여부를 12/10 일기예보 보고 확정 예정'),
    R('REQ-261125-06', '윤가람', '교육팀', '교육 프로그램 안내 페이지', 'event', '2026-12-08', '교육장 강의실', 30, ['홈페이지'], '강의 진행 장면. 참가자 얼굴이 식별되지 않는 각도로.', '검토중', '2026-11-25', '초상권 동의서 양식 함께 전달 필요'),
    R('REQ-261121-07', '임수아', '디자인팀', 'SNS 계절 콘텐츠', 'aerial', '2026-12-03', '한강 일대', 10, ['SNS'], '드론 촬영. 비행 허가 구역 확인 부탁드립니다.', '촬영예정', '2026-11-21', '비행 승인 신청 완료'),
    R('REQ-261118-08', '오세린', '마케팅팀', '온라인 광고 소재', 'product', '2026-11-26', '사내 촬영 스튜디오', 24, ['홈페이지', 'SNS'], '컬러 배경 연출 컷. 정사각형 크롭 고려.', '완료', '2026-11-18', '보정본 24컷 아카이브 등록 완료'),
    R('REQ-261112-09', '장우진', '기획팀', '사옥 외관 리뉴얼 기록', 'city', '2026-11-20', '서울 업무지구', 18, ['기록 보관', '인쇄물'], '외관 전경·출입구·로비. 맑은 날 오전.', '완료', '2026-11-12', '18컷 등록, P-0113 대표컷 지정'),
  ];
  // '내 요청 내역' 첫 화면에서 접수→검토중→촬영예정 흐름이 보이도록 이 브라우저 사용자(임수아)의 요청 3건을 시드로 둔다.
  ['REQ-261201-10', 'REQ-261126-05', 'REQ-261121-07'].forEach((id) => { requests.find((r) => r.id === id).mine = true; });

  const downloads = [
    { photoId: 'P-0114', size: '웹용', at: '2026-12-01 09:12', who: '홍보팀' },
    { photoId: 'P-0104', size: '원본', at: '2026-11-30 17:40', who: '디자인팀' },
    { photoId: 'P-0118', size: '웹용', at: '2026-11-30 15:02', who: '마케팅팀' },
    { photoId: 'P-0106', size: '원본', at: '2026-11-30 11:25', who: '기획팀' },
    { photoId: 'P-0117', size: '미리보기', at: '2026-11-29 16:48', who: '홍보팀' },
    { photoId: 'P-0109', size: '웹용', at: '2026-11-29 10:03', who: '마케팅팀' },
  ];

  const storage = {
    capacityTB: 50,
    usedTB: { nature: 4.2, city: 3.1, event: 2.6, product: 0.9, aerial: 1.8, season: 1.1 },
    calc: { totalTB: 50, recentPct: 30, egressTB: 2, priceStd: 30000, priceIA: 16000, priceArc: 5000, priceEgress: 90000 },
    rules: { webCopy: true, toIA: true, toArchive: true, dedupe: true },
  };

  window.SEED = { categories, photos, requests, downloads, storage };
})();
