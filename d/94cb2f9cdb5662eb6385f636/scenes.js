/* 업종·공간 장면 일러스트 — 실제 SVG 렌더(외부 이미지 없음). 로고·인물·실존 장소 없음.
   실제 구축 시 같은 자리(사례 대표 이미지·갤러리)에 고객사 제공 사진이나 실사 이미지를 넣습니다. */
(function () {
  "use strict";
  function R(seed) { var h = 7; for (var i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0; return function () { h = (h * 1103515245 + 12345) >>> 0; return (h % 10000) / 10000; }; }
  function r(x, y, w, h, f, o) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '"' + (o ? " " + o : "") + "/>"; }
  function lg(id, stops, v) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (v ? 0 : 1) + '" y2="' + (v ? 1 : 0) + '">' + stops.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : "") + "/>"; }).join("") + "</linearGradient>"; }
  function rg(id, c, o) { return '<radialGradient id="' + id + '"><stop offset="0" stop-color="' + c + '" stop-opacity="' + o + '"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient>'; }
  function tree(x, y, s, c) { return r(x - 2 * s, y, 4 * s, 18 * s, "#5b4636") + '<circle cx="' + x + '" cy="' + (y - 4 * s) + '" r="' + 14 * s + '" fill="' + c + '"/><circle cx="' + (x - 9 * s) + '" cy="' + (y + 2 * s) + '" r="' + 10 * s + '" fill="' + c + '" opacity=".85"/><circle cx="' + (x + 10 * s) + '" cy="' + (y + 1 * s) + '" r="' + 10 * s + '" fill="' + c + '" opacity=".9"/>'; }
  function windows(x, y, cols, rows, w, h, gx, gy, rnd, on, off) {
    var s = ""; for (var i = 0; i < cols; i++) for (var j = 0; j < rows; j++) s += r(x + i * (w + gx), y + j * (h + gy), w, h, rnd() < 0.55 ? on : off); return s;
  }
  function screen(x, y, w, h, k, rnd) {
    var s = r(x - 2, y - 2, w + 4, h + 4, "#02060d") + r(x, y, w, h, "#0c2a4a"), i, pts = [];
    if (k === 0) { for (i = 0; i <= 10; i++) pts.push((x + 4 + i * (w - 8) / 10).toFixed(1) + "," + (y + h - 8 - rnd() * (h - 20)).toFixed(1)); s += '<polyline points="' + pts.join(" ") + '" fill="none" stroke="#38bdf8" stroke-width="1.6"/>' + r(x + 4, y + 4, w * 0.35, 3, "#7dd3fc", 'opacity=".6"'); }
    else if (k === 1) { for (i = 0; i < 9; i++) { var bh = 6 + rnd() * (h - 18); s += r(x + 6 + i * (w - 12) / 9, y + h - 5 - bh, (w - 12) / 9 - 3, bh, i % 3 ? "#22d3ee" : "#f59e0b", 'opacity=".85"'); } }
    else if (k === 2) { s += '<path d="M' + (x + w * 0.2) + " " + (y + h * 0.3) + " q" + w * 0.2 + " -" + h * 0.2 + " " + w * 0.35 + " 0 t" + w * 0.3 + " " + h * 0.2 + " l-" + w * 0.1 + " " + h * 0.35 + " q-" + w * 0.3 + " " + h * 0.15 + " -" + w * 0.5 + ' 0z" fill="#134e7a"/>'; for (i = 0; i < 9; i++) s += '<circle cx="' + (x + 8 + rnd() * (w - 16)).toFixed(1) + '" cy="' + (y + 8 + rnd() * (h - 16)).toFixed(1) + '" r="' + (1.4 + rnd() * 2).toFixed(1) + '" fill="' + (rnd() < 0.3 ? "#f87171" : "#38bdf8") + '"/>'; }
    else { s += '<circle cx="' + (x + h * 0.5) + '" cy="' + (y + h * 0.5) + '" r="' + h * 0.3 + '" fill="none" stroke="#1e3a5f" stroke-width="5"/><circle cx="' + (x + h * 0.5) + '" cy="' + (y + h * 0.5) + '" r="' + h * 0.3 + '" fill="none" stroke="#2dd4bf" stroke-width="5" stroke-dasharray="' + (h * 1.3).toFixed(0) + ' 200" transform="rotate(-90 ' + (x + h * 0.5) + " " + (y + h * 0.5) + ')"/>'; for (i = 0; i < 4; i++) s += r(x + h + 4, y + 8 + i * (h - 14) / 4, (w - h - 12) * (0.5 + rnd() * 0.5), 4, "#7dd3fc", 'opacity=".5"'); }
    return s;
  }

  var S = {};
  /* 보안 관제실 */
  S.soc = function () {
    var rnd = R("soc"), b = "<defs>" + lg("socbg", [[0, "#0c1d35"], [1, "#04080f"]], 1) + rg("socgl", "#2563eb", 0.5) + "</defs>";
    b += r(0, 0, 640, 360, "url(#socbg)") + '<ellipse cx="320" cy="120" rx="340" ry="160" fill="url(#socgl)"/>';
    for (var i = 0; i < 8; i++) b += r(i * 80 + 1, 0, 78, 250, "#0f2340", 'opacity=".45"');
    for (var row = 0; row < 2; row++) for (var col = 0; col < 4; col++) b += screen(102 + col * 110, 34 + row * 70, 106, 64, (row * 4 + col) % 4, rnd);
    b += r(92, 178, 456, 3, "#38bdf8", 'opacity=".35"');
    b += '<path d="M20 292 Q320 236 620 292 L620 316 Q320 262 20 316Z" fill="#0f1c2e"/><path d="M20 292 Q320 236 620 292" fill="none" stroke="#1e3a5f" stroke-width="2"/>';
    for (i = 0; i < 11; i++) { var x = 46 + i * 52, t = (x + 15 - 320) / 300, y = 262 + t * t * 30; b += r(x + 13, y + 4, 4, 8, "#0a1322") + r(x, y - 18, 30, 22, "#0a1322", 'rx="2"') + r(x + 2, y - 16, 26, 17, i % 3 ? "#13406b" : "#1d4d7a"); }
    for (i = 0; i < 7; i++) { var cx = 90 + i * 76, ty = (cx - 320) / 300, cy = 300 + ty * ty * 26; b += r(cx, cy, 26, 34, "#050a14", 'rx="7"') + r(cx + 11, cy + 34, 4, 12, "#050a14"); }
    return b + r(0, 330, 640, 30, "#03070d");
  };
  /* 금융 — 업무 지구 야경 */
  S.finance = function () {
    var rnd = R("fin"), b = "<defs>" + lg("fisky", [[0, "#1e2b52"], [0.6, "#3b4a7a"], [1, "#c98b6b"]], 1) + "</defs>" + r(0, 0, 640, 360, "url(#fisky)");
    var bl = [[0, 150, 70, "#1b2440"], [60, 110, 80, "#222d4f"], [130, 60, 90, "#1a2340"], [210, 130, 60, "#26315a"], [262, 30, 110, "#141c35"], [365, 90, 80, "#1f2a4c"], [440, 50, 90, "#18213d"], [525, 120, 70, "#232e55"], [590, 80, 60, "#1a2342"]];
    bl.forEach(function (q) { b += r(q[0], q[1], q[2], 360 - q[1], q[3]) + windows(q[0] + 6, q[1] + 10, Math.floor((q[2] - 8) / 11), Math.floor((290 - q[1]) / 14), 7, 8, 4, 6, rnd, "#fcd34d", "#2b3760"); });
    b += r(262, 30, 110, 4, "#94a3b8") + r(310, 8, 3, 22, "#94a3b8");
    b += r(0, 300, 640, 60, "#0c1226") + r(0, 300, 640, 2, "#334155");
    for (var i = 0; i < 16; i++) b += r(i * 42, 326, 22, 3, i % 2 ? "#f87171" : "#fde68a", 'opacity=".7"');
    return b;
  };
  /* 제조 — 생산 라인 */
  S.factory = function () {
    var b = "<defs>" + lg("fabg", [[0, "#cfd8e3"], [1, "#9aa7b8"]], 1) + lg("fafl", [[0, "#7b8796"], [1, "#4b5563"]], 1) + "</defs>" + r(0, 0, 640, 360, "url(#fabg)");
    for (var i = 0; i < 7; i++) b += r(20 + i * 92, 18, 70, 46, "#eef4fb") + r(54 + i * 92, 18, 2, 46, "#9aa7b8");
    for (i = 0; i < 5; i++) b += r(40 + i * 130, 84, 90, 5, "#fffbeb") + '<polygon points="' + (40 + i * 130) + ",89 " + (130 + i * 130) + ",89 " + (150 + i * 130) + ",170 " + (20 + i * 130) + ',170" fill="#fffbeb" opacity=".18"/>';
    b += r(0, 190, 640, 170, "url(#fafl)");
    b += '<polygon points="0,258 640,232 640,254 0,290" fill="#374151"/><polygon points="0,250 640,226 640,234 0,260" fill="#1f2937"/>';
    for (i = 0; i < 9; i++) { var x = 30 + i * 70, y = 250 - x * 0.04; b += r(x, y - 22, 34, 22, i % 2 ? "#b45309" : "#d97706", 'rx="2"') + r(x + 4, y - 18, 26, 3, "#fde68a", 'opacity=".5"'); }
    [[150, "#0f766e"], [400, "#0f766e"]].forEach(function (a) { var x = a[0]; b += r(x - 18, 190, 36, 34, "#334155", 'rx="4"') + '<polyline points="' + x + ",196 " + (x + 20) + ",130 " + (x + 76) + ",118 " + (x + 92) + ',168" fill="none" stroke="' + a[1] + '" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>' + '<circle cx="' + x + '" cy="196" r="10" fill="#134e4a"/><circle cx="' + (x + 20) + '" cy="130" r="8" fill="#134e4a"/><circle cx="' + (x + 76) + '" cy="118" r="7" fill="#134e4a"/>' + r(x + 86, 166, 12, 16, "#1f2937"); });
    b += '<polygon points="0,320 640,292 640,300 0,330" fill="#facc15" opacity=".85"/>';
    for (i = 0; i < 16; i++) b += '<polygon points="' + (i * 44) + "," + (322 - i * 2) + " " + (i * 44 + 18) + "," + (321 - i * 2) + " " + (i * 44 + 10) + "," + (330 - i * 2) + " " + (i * 44 - 8) + "," + (331 - i * 2) + '" fill="#111827" opacity=".8"/>';
    return b;
  };
  /* 공공 — 청사 */
  S.public = function () {
    var b = "<defs>" + lg("pusky", [[0, "#8fb8de"], [1, "#dcebf7"]], 1) + "</defs>" + r(0, 0, 640, 360, "url(#pusky)");
    b += '<ellipse cx="130" cy="60" rx="60" ry="14" fill="#fff" opacity=".7"/><ellipse cx="500" cy="44" rx="80" ry="16" fill="#fff" opacity=".6"/>';
    b += r(110, 120, 420, 150, "#e7e2d6") + '<polygon points="100,122 320,62 540,122" fill="#d6cfbf"/><polygon points="130,116 320,74 510,116" fill="#e9e4d8"/>';
    for (var i = 0; i < 8; i++) b += r(140 + i * 50, 128, 16, 130, "#f5f2ea") + r(138 + i * 50, 126, 20, 6, "#cfc7b5") + r(160 + i * 50, 150, 24, 100, "#5b6b80", 'opacity=".55"');
    for (i = 0; i < 5; i++) b += r(96 - i * 8, 270 + i * 7, 448 + i * 16, 7, i % 2 ? "#cbc4b4" : "#d9d3c5");
    b += r(0, 305, 640, 55, "#b9b4a6") + r(0, 302, 640, 4, "#9ca3af");
    b += r(48, 90, 3, 215, "#6b7280") + r(590, 90, 3, 215, "#6b7280");
    b += tree(30, 262, 1.6, "#3f7d4e") + tree(610, 262, 1.6, "#3f7d4e") + tree(80, 280, 1.1, "#4d8f5c") + tree(565, 280, 1.1, "#4d8f5c");
    return b;
  };
  /* 교육 — 캠퍼스 */
  S.campus = function () {
    var rnd = R("cam"), b = "<defs>" + lg("casky", [[0, "#a7cbe8"], [1, "#eaf3fb"]], 1) + "</defs>" + r(0, 0, 640, 360, "url(#casky)");
    b += r(60, 120, 520, 160, "#9b5b45") + r(60, 116, 520, 8, "#7c4434");
    b += windows(78, 138, 22, 4, 14, 22, 9, 10, rnd, "#dbeafe", "#bfd3ea");
    b += r(280, 40, 80, 100, "#a3634c") + '<polygon points="272,42 320,8 368,42" fill="#5b6b80"/><circle cx="320" cy="78" r="18" fill="#f8fafc"/><path d="M320 66v12l9 5" stroke="#334155" stroke-width="2.4" fill="none"/>';
    b += r(296, 210, 48, 70, "#3f2a22") + r(0, 280, 640, 80, "#6fa86a") + '<path d="M296 280 L344 280 L420 360 L220 360Z" fill="#d6cdb8"/>';
    b += tree(30, 248, 1.8, "#2f6b3d") + tree(610, 248, 1.8, "#2f6b3d") + tree(130, 286, 1.2, "#3f7d4e") + tree(510, 286, 1.2, "#3f7d4e");
    return b;
  };
  /* 유통·물류 — 창고 */
  S.warehouse = function () {
    var rnd = R("wh"), b = "<defs>" + lg("whbg", [[0, "#3c4656"], [1, "#a1a9b5"]], 1) + "</defs>" + r(0, 0, 640, 360, "url(#whbg)");
    for (var i = 0; i < 6; i++) b += r(30 + i * 110, 22, 70, 4, "#fef9c3") + '<polygon points="' + (30 + i * 110) + ",26 " + (100 + i * 110) + ",26 " + (120 + i * 110) + ",120 " + (10 + i * 110) + ',120" fill="#fef9c3" opacity=".12"/>';
    [[20, 210], [430, 620]].forEach(function (s) {
      for (var lv = 0; lv < 4; lv++) {
        var y = 90 + lv * 52; b += r(s[0], y + 44, s[1] - s[0], 5, "#ea580c");
        for (var k = 0; k < 5; k++) { var bw = (s[1] - s[0]) / 5 - 6, x = s[0] + 3 + k * ((s[1] - s[0]) / 5); if (rnd() < 0.85) b += r(x, y + 44 - (28 + rnd() * 12), bw, 28 + rnd() * 12, rnd() < 0.5 ? "#c08a57" : "#a9763f") + r(x, y + 26, bw, 3, "#e8c9a0", 'opacity=".6"'); }
      }
      b += r(s[0], 86, 5, 216, "#1d4ed8") + r(s[1] - 5, 86, 5, 216, "#1d4ed8");
    });
    b += r(0, 300, 640, 60, "#8b939e") + '<polygon points="250,300 390,300 470,360 170,360" fill="#9aa2ad"/>' + r(318, 300, 4, 60, "#facc15");
    b += r(270, 232, 70, 44, "#f59e0b", 'rx="5"') + r(276, 210, 40, 26, "#1f2937", 'opacity=".75"') + r(340, 200, 5, 96, "#374151") + r(345, 262, 40, 5, "#374151") + '<circle cx="286" cy="282" r="12" fill="#111827"/><circle cx="328" cy="282" r="12" fill="#111827"/>';
    return b;
  };
  /* IT·게임 — 개발실 */
  S.studio = function () {
    var rnd = R("st"), b = "<defs>" + lg("stbg", [[0, "#111827"], [1, "#1f2937"]], 1) + "</defs>" + r(0, 0, 640, 360, "url(#stbg)");
    b += r(40, 30, 560, 130, "#0b1220");
    for (var i = 0; i < 40; i++) { var h = 20 + rnd() * 70; b += r(44 + i * 14, 160 - h, 12, h, "#162033") + windows(46 + i * 14, 166 - h, 2, Math.floor(h / 10), 3, 3, 2, 7, rnd, "#fbbf24", "#1f2a40"); }
    for (i = 0; i < 4; i++) b += r(40 + i * 140, 30, 4, 130, "#334155");
    b += r(0, 230, 640, 16, "#4b3a2f") + r(0, 246, 640, 114, "#1a202c");
    for (i = 0; i < 4; i++) {
      var x = 30 + i * 154;
      for (var m = 0; m < 2; m++) { var mx = x + m * 64; b += r(mx, 168, 60, 40, "#0a0f1a", 'rx="2"') + r(mx + 3, 171, 54, 34, "#0f1f33"); for (var l = 0; l < 6; l++) b += r(mx + 6 + (l % 3) * 4, 175 + l * 5, 14 + rnd() * 30, 2.4, ["#60a5fa", "#34d399", "#f472b6", "#fbbf24"][l % 4], 'opacity=".85"'); b += r(mx + 27, 208, 6, 22, "#0a0f1a"); }
      b += r(x + 20, 250, 84, 60, "#0b0f18", 'rx="10"') + r(x + 56, 310, 10, 30, "#0b0f18");
    }
    return b;
  };
  /* 건설 — 현장 */
  S.construction = function () {
    var b = "<defs>" + lg("cosky", [[0, "#3b5b8a"], [0.65, "#f0a868"], [1, "#f6d2a3"]], 1) + "</defs>" + r(0, 0, 640, 360, "url(#cosky)");
    b += r(150, 110, 230, 190, "#7b7f86");
    for (var f = 0; f < 6; f++) { b += r(146, 110 + f * 32, 238, 6, "#9ca3af"); for (var c = 0; c < 6; c++) b += r(150 + c * 44, 116 + f * 32, 8, 26, "#6b7280"); }
    b += r(380, 40, 8, 262, "#f59e0b");
    for (var i = 0; i < 13; i++) b += '<path d="M380 ' + (40 + i * 20) + " L388 " + (60 + i * 20) + '" stroke="#b45309" stroke-width="2"/>';
    b += r(160, 32, 330, 8, "#f59e0b") + r(370, 18, 26, 14, "#d97706") + r(160, 40, 2, 70, "#374151") + r(150, 110, 22, 10, "#475569");
    for (i = 0; i < 14; i++) b += '<path d="M' + (170 + i * 22) + " 32 L" + (180 + i * 22) + ' 40" stroke="#b45309" stroke-width="1.5"/>';
    b += r(440, 252, 90, 50, "#e5e7eb") + r(440, 252, 90, 6, "#1d4ed8") + r(452, 266, 20, 14, "#93c5fd") + r(492, 266, 20, 14, "#93c5fd") + r(540, 262, 80, 40, "#d1d5db") + r(552, 274, 18, 12, "#93c5fd");
    b += r(0, 300, 640, 60, "#8a6f52") + r(0, 296, 640, 6, "#6b5642");
    for (i = 0; i < 18; i++) b += r(i * 36, 282, 3, 20, "#e5e7eb") + r(i * 36, 286, 36, 2, "#e5e7eb");
    return b;
  };
  /* 서버실 */
  S.server = function () {
    var rnd = R("sv"), b = "<defs>" + lg("svbg", [[0, "#06101f"], [1, "#0b1d35"]], 1) + rg("svgl", "#38bdf8", 0.35) + "</defs>" + r(0, 0, 640, 360, "url(#svbg)");
    b += '<ellipse cx="320" cy="180" rx="90" ry="120" fill="url(#svgl)"/>';
    for (var side = 0; side < 2; side++) for (var k = 0; k < 5; k++) {
      var x1 = side ? 640 - k * 56 : k * 56, x2 = side ? 640 - (k + 1) * 56 : (k + 1) * 56, t1 = k / 5.6, t2 = (k + 1) / 5.6;
      var y1a = 20 + t1 * 130, y1b = 340 - t1 * 130, y2a = 20 + t2 * 130, y2b = 340 - t2 * 130;
      b += '<polygon points="' + x1 + "," + y1a + " " + x2 + "," + y2a + " " + x2 + "," + y2b + " " + x1 + "," + y1b + '" fill="' + (k % 2 ? "#0f1f36" : "#132743") + '" stroke="#05101f" stroke-width="2"/>';
      for (var l = 0; l < 14; l++) { var tt = 0.15 + l * 0.055, lx = x1 + (x2 - x1) * (0.2 + rnd() * 0.6), ly = y1a + (y1b - y1a) * tt * (1 - (k / 12)); b += '<circle cx="' + lx.toFixed(1) + '" cy="' + ly.toFixed(1) + '" r="' + (1.6 - k * 0.2).toFixed(1) + '" fill="' + (rnd() < 0.2 ? "#4ade80" : "#38bdf8") + '"/>'; }
    }
    b += '<polygon points="0,340 280,198 360,198 640,340 640,360 0,360" fill="#0a1628"/>';
    for (var i = 1; i < 8; i++) { var yy = 198 + i * i * 2.6; b += r(0, yy, 640, 1, "#1e3a5f", 'opacity=".5"'); }
    return b;
  };
  /* 사무실 */
  S.office = function () {
    var rnd = R("of"), b = "<defs>" + lg("ofbg", [[0, "#dfe7ef"], [1, "#f4f6f8"]], 1) + "</defs>" + r(0, 0, 640, 360, "url(#ofbg)");
    b += r(30, 30, 580, 150, "#bcd3e8");
    for (var i = 0; i < 18; i++) { var h = 30 + rnd() * 80; b += r(34 + i * 32, 180 - h, 26, h, "#9fb7cf", 'opacity=".8"'); }
    for (i = 0; i < 6; i++) b += r(30 + i * 116, 30, 4, 150, "#e5e7eb");
    b += r(0, 180, 640, 6, "#cbd5e1") + r(0, 230, 640, 130, "#c9b79c");
    for (i = 0; i < 4; i++) b += r(120 + i * 110, 50, 2, 40, "#64748b") + '<path d="M' + (106 + i * 110) + " 100 h30 l-6 -10 h-18z\" fill=\"#334155\"/>";
    for (i = 0; i < 3; i++) {
      var x = 40 + i * 205;
      b += r(x, 236, 180, 10, "#f8fafc") + r(x + 6, 246, 6, 50, "#94a3b8") + r(x + 168, 246, 6, 50, "#94a3b8");
      b += r(x + 20, 204, 44, 30, "#1f2937", 'rx="2"') + r(x + 22, 206, 40, 25, "#bfdbfe") + r(x + 110, 204, 44, 30, "#1f2937", 'rx="2"') + r(x + 112, 206, 40, 25, "#c7d2fe");
      b += r(x + 30, 262, 40, 50, "#475569", 'rx="8"') + r(x + 120, 262, 40, 50, "#475569", 'rx="8"');
    }
    b += r(600, 200, 26, 40, "#a16207", 'rx="3"') + tree(613, 188, 1.1, "#3f7d4e");
    return b;
  };
  /* 회의실 */
  S.meeting = function () {
    var b = "<defs>" + lg("mebg", [[0, "#e8edf3"], [1, "#d5dde7"]], 1) + "</defs>" + r(0, 0, 640, 360, "url(#mebg)");
    b += r(410, 30, 210, 190, "#bcd3e8") + r(514, 30, 3, 190, "#e5e7eb") + r(410, 124, 210, 3, "#e5e7eb");
    b += r(60, 46, 250, 140, "#0f172a", 'rx="4"') + r(68, 54, 234, 124, "#f8fafc");
    var bars = [40, 62, 54, 80, 96, 88];
    bars.forEach(function (v, i) { b += r(88 + i * 34, 166 - v, 20, v, i === 5 ? "#2563eb" : "#93c5fd"); });
    b += r(84, 64, 90, 6, "#334155") + r(84, 74, 60, 4, "#94a3b8");
    b += '<polygon points="140,250 500,250 600,340 40,340" fill="#5b4636"/><polygon points="140,250 500,250 506,256 134,256" fill="#7a5f4a"/>';
    for (var i = 0; i < 5; i++) { b += r(120 + i * 90, 214, 40, 40, "#1f2937", 'rx="8"'); }
    b += r(0, 340, 640, 20, "#9ca3af");
    return b;
  };

  var LABEL = { soc: "보안 관제실", finance: "금융 업무 지구", factory: "생산 라인", public: "공공기관 청사", campus: "대학 캠퍼스", warehouse: "물류 창고", studio: "개발실", construction: "건설 현장", server: "서버실", office: "사무 공간", meeting: "회의실" };
  window.SCENE = function (name, label) {
    var f = S[name] || S.office;
    return '<svg class="scene" viewBox="0 0 640 360" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + (label || LABEL[name] || "") + ' (예시 이미지)">' + f() +
      '<rect width="640" height="360" fill="none" stroke="rgba(0,0,0,.04)"/></svg>';
  };
  window.SCENE_LABEL = LABEL;
})();
