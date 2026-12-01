/* 카페 사진 장면 — 외부 이미지 없이 인라인 SVG 로 그린 '예시 사진'.
   scene(장면) × tone(색조 0~3) 조합으로 시드 사진과 업로드용 예시 사진을 만든다. */
(function () {
  const WOOD = [['#a87a52', '#7f5636'], ['#cfa983', '#a7805a'], ['#6e4b33', '#4b3021'], ['#dcc8aa', '#bba381']];
  const WALL = ['#efe5d6', '#e2ebe4', '#f2e1d9', '#e5e1ee'];
  const PASTEL = [['#f4d9c6', '#e9bfa3'], ['#dfeadf', '#c3d8c6'], ['#e8e0f0', '#cdc2e0'], ['#f6e6b8', '#e9cf8a']];
  const STRAW = ['#2f5d50', '#c95b3f', '#3b4a7a', '#7a4b2b'];

  const grainLines = (n, op) => Array.from({ length: n }, (_, i) =>
    `<path d="M-10 ${18 + i * 42} C 120 ${6 + i * 42}, 260 ${38 + i * 42}, 410 ${16 + i * 42}" stroke="#000" stroke-opacity="${op}" stroke-width="${1.5 + (i % 3)}" fill="none"/>`).join('');

  const S = {
    latte(t, v) {
      const [w1, w2] = WOOD[t];
      const art = v === 1
        ? `<ellipse cx="200" cy="240" rx="46" ry="20" fill="#f5e6d0"/><ellipse cx="200" cy="212" rx="38" ry="17" fill="#f5e6d0"/><ellipse cx="200" cy="187" rx="29" ry="14" fill="#f5e6d0"/>
           <path d="M200 260 L200 160" stroke="#a96f43" stroke-width="3" stroke-linecap="round"/>`
        : v === 2
        ? `${Array.from({ length: 7 }, (_, i) => { const y = 168 + i * 13, w = 56 - i * 5; return `<path d="M${200 - w} ${y + 4} Q200 ${y + 26} ${200 + w} ${y + 4}" stroke="#f5e6d0" stroke-width="7" fill="none" stroke-linecap="round"/>`; }).join('')}
           <path d="M200 150 L200 268" stroke="#f5e6d0" stroke-width="3" stroke-linecap="round"/><circle cx="200" cy="160" r="9" fill="#f5e6d0"/>`
        : `<path d="M200 256 C 146 220, 146 168, 181 166 C 193 165, 200 176, 200 186 C 200 176, 207 165, 219 166 C 254 168, 254 220, 200 256 Z" fill="#f5e6d0"/>
      <path d="M200 238 C 168 214, 168 186, 188 184 C 195 184, 200 190, 200 196 C 200 190, 205 184, 212 184 C 232 186, 232 214, 200 238 Z" fill="none" stroke="#b9875c" stroke-opacity=".55" stroke-width="3"/>
      <path d="M200 140 L200 262" stroke="#f5e6d0" stroke-width="3" stroke-linecap="round"/>`;
      return `<defs><linearGradient id="wd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${w1}"/><stop offset="1" stop-color="${w2}"/></linearGradient>
      <radialGradient id="sc" cx=".45" cy=".4"><stop offset="0" stop-color="#fdfcf9"/><stop offset="1" stop-color="#e2dbd1"/></radialGradient>
      <radialGradient id="cf" cx=".45" cy=".42"><stop offset="0" stop-color="#cf9a6a"/><stop offset=".7" stop-color="#9a5f35"/><stop offset="1" stop-color="#5a3218"/></radialGradient></defs>
      <rect width="400" height="400" fill="url(#wd)"/>${grainLines(10, .07)}
      <ellipse cx="216" cy="228" rx="140" ry="136" fill="#000" opacity=".22" filter="url(#b)"/>
      <circle cx="200" cy="210" r="135" fill="url(#sc)"/><circle cx="200" cy="210" r="108" fill="none" stroke="#000" stroke-opacity=".06" stroke-width="2"/>
      <rect x="292" y="195" width="62" height="30" rx="15" fill="#f3efe9" stroke="#000" stroke-opacity=".08"/>
      <circle cx="204" cy="216" r="98" fill="#000" opacity=".12" filter="url(#b)"/>
      <circle cx="200" cy="210" r="96" fill="#f8f5f0"/><circle cx="200" cy="210" r="95" fill="none" stroke="#fff" stroke-width="3"/>
      <circle cx="200" cy="210" r="80" fill="url(#cf)"/><circle cx="200" cy="210" r="79" fill="none" stroke="#3b200e" stroke-opacity=".45" stroke-width="3"/>
      <clipPath id="cup"><circle cx="200" cy="210" r="77"/></clipPath><g clip-path="url(#cup)">${art}</g>
      <g transform="rotate(-38 110 300)"><ellipse cx="110" cy="300" rx="15" ry="10" fill="#d4cfc8"/><rect x="124" y="297" width="64" height="6" rx="3" fill="#cfcac3"/></g>
      <g opacity=".1" filter="url(#b)"><ellipse cx="40" cy="40" rx="70" ry="22" transform="rotate(35 40 40)"/><ellipse cx="90" cy="10" rx="60" ry="18" transform="rotate(-20 90 10)"/><ellipse cx="10" cy="110" rx="55" ry="16" transform="rotate(60 10 110)"/></g>`;
    },
    dessert(t) {
      const cup = WOOD[t][0];
      return `<defs><linearGradient id="mb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f2ee"/><stop offset="1" stop-color="#dedad3"/></linearGradient>
      <radialGradient id="pl" cx=".45" cy=".4"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#e6e1da"/></radialGradient>
      <linearGradient id="sp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efcf98"/><stop offset="1" stop-color="#d9ac6c"/></linearGradient></defs>
      <rect width="400" height="400" fill="url(#mb)"/>
      <g stroke="#8d8a85" stroke-opacity=".28" fill="none"><path d="M-10 80 C 80 120, 120 60, 220 130 S 360 140, 420 220" stroke-width="2"/><path d="M40 420 C 90 330, 180 360, 230 300" stroke-width="1.2"/><path d="M300 -10 C 320 60, 380 70, 410 120" stroke-width="1.5"/></g>
      <circle cx="360" cy="40" r="78" fill="#000" opacity=".15" filter="url(#b)"/><circle cx="355" cy="35" r="74" fill="#f7f4ef"/><circle cx="355" cy="35" r="58" fill="${cup}"/><circle cx="355" cy="35" r="58" fill="#3a1f0d" opacity=".55"/>
      <ellipse cx="205" cy="270" rx="165" ry="112" fill="#000" opacity=".18" filter="url(#b)"/>
      <ellipse cx="200" cy="255" rx="165" ry="112" fill="url(#pl)"/><ellipse cx="200" cy="255" rx="128" ry="86" fill="none" stroke="#000" stroke-opacity=".06" stroke-width="2"/>
      <ellipse cx="208" cy="292" rx="70" ry="16" fill="#000" opacity=".16" filter="url(#b)"/>
      <polygon points="145,200 262,222 262,296 145,274" fill="url(#sp)"/>
      <polygon points="145,224 262,246 262,254 145,232" fill="#fff8ee"/><polygon points="145,250 262,272 262,280 145,258" fill="#fff8ee"/>
      <g fill="#d6413b"><ellipse cx="170" cy="230" rx="7" ry="4"/><ellipse cx="205" cy="236" rx="7" ry="4"/><ellipse cx="240" cy="243" rx="7" ry="4"/><ellipse cx="185" cy="259" rx="7" ry="4"/><ellipse cx="228" cy="266" rx="7" ry="4"/></g>
      <polygon points="145,200 262,222 214,142" fill="#fbf5ec"/><polyline points="145,200 262,222" stroke="#e7dccb" stroke-width="2" fill="none"/>
      <g><circle cx="205" cy="182" r="13" fill="#d6413b"/><circle cx="201" cy="178" r="4" fill="#fff" opacity=".5"/><path d="M205 169 l-4 -6 M205 169 l4 -6" stroke="#4f7a3a" stroke-width="3"/>
      <circle cx="228" cy="198" r="11" fill="#c9332e"/><circle cx="225" cy="195" r="3" fill="#fff" opacity=".5"/>
      <circle cx="186" cy="196" r="9" fill="#fff"/><circle cx="214" cy="162" r="8" fill="#fff"/></g>
      <g transform="rotate(18 320 290)"><rect x="312" y="230" width="9" height="120" rx="4" fill="#c9c4bc"/><path d="M306 200 h21 v34 h-21z M310 200 v-22 M316.5 200 v-22 M323 200 v-22" stroke="#c9c4bc" stroke-width="4" fill="#c9c4bc"/></g>`;
    },
    window(t) {
      const [w1, w2] = WOOD[t];
      return `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bcd8e8"/><stop offset="1" stop-color="#f6e4c8"/></linearGradient>
      <linearGradient id="tb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${w1}"/><stop offset="1" stop-color="${w2}"/></linearGradient></defs>
      <rect width="400" height="400" fill="${WALL[t]}"/>
      <rect x="56" y="26" width="288" height="230" fill="url(#sky)"/>
      <g opacity=".55"><rect x="70" y="150" width="60" height="106" fill="#cfd6d8"/><rect x="250" y="130" width="80" height="126" fill="#d6d2cc"/></g>
      <g fill="#7fa07a" opacity=".75"><circle cx="150" cy="215" r="36"/><circle cx="190" cy="230" r="30"/><circle cx="120" cy="240" r="28"/><circle cx="300" cy="235" r="26"/></g>
      <rect x="56" y="26" width="288" height="230" fill="none" stroke="#fbf8f3" stroke-width="12"/><path d="M200 26 V256 M56 140 H344" stroke="#fbf8f3" stroke-width="8"/>
      <polygon points="70,262 330,262 400,400 0,400" fill="#fff" opacity=".0"/>
      <rect x="0" y="262" width="400" height="138" fill="url(#tb)"/><g stroke="#000" stroke-opacity=".07" fill="none"><path d="M-10 290 C 120 284, 260 298, 410 288" stroke-width="2"/><path d="M-10 332 C 140 326, 250 342, 410 330" stroke-width="3"/><path d="M-10 372 C 110 366, 270 380, 410 368" stroke-width="2"/></g>
      <polygon points="90,262 310,262 380,400 40,400" fill="#fff" opacity=".18" filter="url(#b)"/>
      <ellipse cx="190" cy="336" rx="62" ry="13" fill="#000" opacity=".22" filter="url(#b)"/>
      <ellipse cx="185" cy="326" rx="60" ry="12" fill="#f4f0ea"/>
      <path d="M150 268 h70 v38 a22 22 0 0 1 -22 22 h-26 a22 22 0 0 1 -22 -22z" fill="#f8f5f0"/><ellipse cx="185" cy="268" rx="35" ry="7" fill="#7a4a28"/>
      <path d="M220 280 a14 14 0 0 1 0 28" stroke="#f8f5f0" stroke-width="7" fill="none"/>
      <g transform="rotate(-8 300 330)"><rect x="252" y="300" width="96" height="62" rx="3" fill="#3f5b6b"/><rect x="256" y="300" width="90" height="56" fill="#f3ede2"/></g>
      <path d="M300 256 l6 -32 h40 l6 32z" fill="#c4744a"/>
      <g fill="#4f7a5a"><ellipse cx="318" cy="208" rx="9" ry="24" transform="rotate(-25 318 208)"/><ellipse cx="334" cy="200" rx="9" ry="28" transform="rotate(10 334 200)"/><ellipse cx="348" cy="212" rx="8" ry="22" transform="rotate(35 348 212)"/></g>
      <path d="M210 250 q-6 -12 0 -22 q6 -10 0 -20" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none" filter="url(#b2)"/>`;
    },
    pourover(t) {
      const [w1, w2] = WOOD[(t + 2) % 4];
      return `<defs><linearGradient id="wl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a322d"/><stop offset="1" stop-color="#55473d"/></linearGradient>
      <radialGradient id="lt" cx=".2" cy=".15" r=".8"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".45"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></radialGradient>
      <linearGradient id="ct" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${w1}"/><stop offset="1" stop-color="${w2}"/></linearGradient>
      <linearGradient id="kt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1d1d1f"/><stop offset=".45" stop-color="#5a5a5e"/><stop offset="1" stop-color="#1d1d1f"/></linearGradient></defs>
      <rect width="400" height="400" fill="url(#wl)"/>
      <g stroke="#fff" stroke-opacity=".05">${Array.from({ length: 9 }, (_, i) => `<path d="M0 ${i * 34} H400"/>`).join('')}</g>
      <rect width="400" height="400" fill="url(#lt)"/>
      <rect x="0" y="318" width="400" height="82" fill="url(#ct)"/>
      <ellipse cx="200" cy="330" rx="70" ry="10" fill="#000" opacity=".35" filter="url(#b)"/>
      <path d="M148 210 h104 l-6 100 a14 14 0 0 1 -14 12 h-64 a14 14 0 0 1 -14 -12z" fill="#fff" fill-opacity=".14" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>
      <path d="M152 262 h96 l-3 48 a12 12 0 0 1 -12 10 h-66 a12 12 0 0 1 -12 -10z" fill="#4a2a14"/>
      <path d="M156 268 h88" stroke="#c98a55" stroke-opacity=".6" stroke-width="3"/>
      <rect x="160" y="218" width="6" height="90" rx="3" fill="#fff" opacity=".22"/>
      <path d="M130 130 h140 l-38 74 h-64z" fill="#f2eee8"/><path d="M130 130 h140" stroke="#fff" stroke-width="4"/>
      <path d="M138 134 l8 6 l8 -6 l8 6 l8 -6 l8 6 l8 -6 l8 6 l8 -6 l8 6 l8 -6 l8 6 l8 -6 l8 6 l8 -6 l8 6 l6 -5" stroke="#e7dcc8" stroke-width="3" fill="none"/>
      <path d="M150 140 l30 60 M200 140 v62 M250 140 l-30 60" stroke="#000" stroke-opacity=".07" stroke-width="3"/>
      <rect x="166" y="202" width="68" height="10" rx="3" fill="#e5e0d8"/>
      <path d="M290 40 c40 0 70 30 70 70 v20 h-130 v-20 c0 -40 30 -70 60 -70z" fill="url(#kt)"/><rect x="226" y="126" width="138" height="10" rx="5" fill="#111"/>
      <path d="M234 92 C 205 86, 205 70, 214 92" fill="none" stroke="#2a2a2c" stroke-width="9" stroke-linecap="round"/>
      <path d="M232 98 C 200 96, 196 80, 210 96" fill="none" stroke="#3a3a3e" stroke-width="7" stroke-linecap="round"/>
      <path d="M209 100 C 207 112, 204 124, 202 140" stroke="#c9b18a" stroke-opacity=".8" stroke-width="2.5" fill="none"/>
      <g stroke="#fff" stroke-opacity=".28" stroke-width="4" fill="none" filter="url(#b2)"><path d="M180 120 q-10 -16 0 -30 q10 -14 0 -30"/><path d="M215 118 q10 -14 0 -28 q-10 -14 0 -28"/></g>`;
    },
    interior(t) {
      const [w1, w2] = WOOD[t];
      return `<defs><radialGradient id="gl" cx=".5" cy=".5"><stop offset="0" stop-color="#ffe2a6" stop-opacity=".85"/><stop offset="1" stop-color="#ffe2a6" stop-opacity="0"/></radialGradient>
      <linearGradient id="cn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${w1}"/><stop offset="1" stop-color="${w2}"/></linearGradient>
      <linearGradient id="mt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8d8f93"/><stop offset=".5" stop-color="#d8dadd"/><stop offset="1" stop-color="#8d8f93"/></linearGradient></defs>
      <rect width="400" height="400" fill="${WALL[t]}"/><rect width="400" height="400" fill="#3a2a1f" opacity=".18"/>
      ${[70, 290].map(x => `<line x1="${x}" y1="0" x2="${x}" y2="88" stroke="#2b2b2b" stroke-width="2"/><circle cx="${x}" cy="110" r="80" fill="url(#gl)"/><path d="M${x - 28} 112 a28 26 0 0 1 56 0z" fill="#2f3a34"/><ellipse cx="${x}" cy="113" rx="16" ry="5" fill="#fff3d0"/>`).join('')}
      <rect x="120" y="70" width="150" height="8" fill="${w2}"/><rect x="120" y="140" width="150" height="8" fill="${w2}"/>
      <g><rect x="132" y="44" width="18" height="26" rx="3" fill="#d9cbb5"/><rect x="156" y="38" width="22" height="32" rx="3" fill="#b89a74"/><rect x="186" y="48" width="16" height="22" rx="3" fill="#f2ede4"/><rect x="214" y="40" width="40" height="30" rx="4" fill="#6b4a33" opacity=".8"/>
      <path d="M134 140 v-22 h22 v22z M164 140 v-22 h22 v22z M194 140 v-22 h22 v22z" fill="#f6f2ea" stroke="#000" stroke-opacity=".08"/><circle cx="242" cy="124" r="14" fill="#4f7a5a"/><rect x="234" y="124" width="16" height="16" fill="#c4744a"/></g>
      <path d="M340 0 v60" stroke="#6b5a48" stroke-width="2"/><g fill="#557f5c"><ellipse cx="330" cy="80" rx="8" ry="20" transform="rotate(-30 330 80)"/><ellipse cx="350" cy="84" rx="8" ry="22" transform="rotate(25 350 84)"/><ellipse cx="340" cy="100" rx="7" ry="20"/></g><path d="M326 62 h28 l-4 16 h-20z" fill="#e9e2d6"/>
      <rect x="0" y="250" width="400" height="18" fill="#efe9df"/><rect x="0" y="268" width="400" height="132" fill="url(#cn)"/>
      ${Array.from({ length: 9 }, (_, i) => `<line x1="${i * 50}" y1="268" x2="${i * 50}" y2="400" stroke="#000" stroke-opacity=".12" stroke-width="2"/>`).join('')}
      <rect x="150" y="176" width="120" height="74" rx="8" fill="url(#mt)"/><rect x="160" y="186" width="100" height="18" rx="4" fill="#2b2b2d"/><circle cx="178" cy="225" r="7" fill="#2b2b2d"/><circle cx="242" cy="225" r="7" fill="#2b2b2d"/><rect x="200" y="210" width="20" height="26" fill="#3b3b3d"/>
      <path d="M50 250 h26 v-22 h-26z" fill="#f8f5f0"/><path d="M84 250 h22 v-30 h-22z" fill="#d8c3a5"/><path d="M300 250 h40 l-4 -28 h-32z" fill="#c4744a"/><g fill="#4f7a5a"><circle cx="312" cy="210" r="14"/><circle cx="328" cy="204" r="12"/></g>`;
    },
    iced(t) {
      const [p1, p2] = PASTEL[t];
      return `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p1}"/><stop offset="1" stop-color="${p2}"/></linearGradient>
      <linearGradient id="lq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b3018"/><stop offset=".35" stop-color="#8e5a35"/><stop offset=".6" stop-color="#d9bf9d"/><stop offset="1" stop-color="#f1e6d4"/></linearGradient></defs>
      <rect width="400" height="400" fill="url(#bg)"/><rect y="300" width="400" height="100" fill="#fff" opacity=".35"/>
      <ellipse cx="225" cy="336" rx="80" ry="14" fill="#000" opacity=".18" filter="url(#b)"/>
      <rect x="196" y="20" width="12" height="170" rx="6" fill="${STRAW[t]}" transform="rotate(12 202 100)"/>
      <rect x="140" y="88" width="122" height="246" rx="16" fill="#fff" fill-opacity=".28" stroke="#fff" stroke-opacity=".75" stroke-width="3"/>
      <rect x="146" y="140" width="110" height="188" rx="12" fill="url(#lq)"/>
      <g fill="#fff" fill-opacity=".38" stroke="#fff" stroke-opacity=".75" stroke-width="2"><rect x="154" y="120" width="40" height="38" rx="8" transform="rotate(-12 174 139)"/><rect x="200" y="112" width="42" height="40" rx="8" transform="rotate(14 221 132)"/><rect x="172" y="160" width="38" height="36" rx="8" transform="rotate(6 191 178)"/></g>
      <rect x="150" y="100" width="12" height="220" rx="6" fill="#fff" opacity=".45"/>
      <g fill="#fff" opacity=".6"><circle cx="240" cy="210" r="2.5"/><circle cx="232" cy="240" r="2"/><circle cx="246" cy="262" r="3"/><circle cx="236" cy="290" r="2"/><circle cx="244" cy="170" r="2"/></g>
      <g opacity=".12" filter="url(#b)"><ellipse cx="360" cy="40" rx="80" ry="24" transform="rotate(30 360 40)"/><ellipse cx="380" cy="110" rx="60" ry="18" transform="rotate(-15 380 110)"/></g>`;
    },
    croissant(t) {
      const lin = ['#efe7da', '#e6e9e4', '#efe3e0', '#ece8e1'][t];
      const segs = [[-62, 30, 20, -50], [-34, 12, 26, -22], [0, 4, 32, 0], [34, 12, 26, 22], [62, 30, 20, 50]];
      return `<defs><linearGradient id="cr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0bc6c"/><stop offset=".6" stop-color="#d58a3c"/><stop offset="1" stop-color="#a95f22"/></linearGradient></defs>
      <rect width="400" height="400" fill="${lin}"/>
      <g stroke="#000" stroke-opacity=".035">${Array.from({ length: 40 }, (_, i) => `<path d="M0 ${i * 10} H400 M${i * 10} 0 V400"/>`).join('')}</g>
      <circle cx="198" cy="232" r="142" fill="#000" opacity=".16" filter="url(#b)"/><circle cx="190" cy="222" r="140" fill="#fbfaf7"/><circle cx="190" cy="222" r="112" fill="none" stroke="#000" stroke-opacity=".05" stroke-width="2"/>
      <ellipse cx="196" cy="246" rx="98" ry="30" fill="#000" opacity=".16" filter="url(#b)"/>
      <g transform="translate(190 222)">${segs.map(([x, y, r, a]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.35}" transform="rotate(${a} ${x} ${y})" fill="url(#cr)" stroke="#8a4b17" stroke-opacity=".35" stroke-width="2"/>`).join('')}
      <path d="M-8 -20 q8 20 0 46 M12 -18 q-4 20 4 44" stroke="#8a4b17" stroke-opacity=".3" stroke-width="2" fill="none"/></g>
      <circle cx="336" cy="66" r="78" fill="#000" opacity=".16" filter="url(#b)"/><circle cx="332" cy="62" r="72" fill="#f7f4ef"/><circle cx="332" cy="62" r="52" fill="#fdfbf8"/><circle cx="332" cy="62" r="42" fill="#2a170c"/><ellipse cx="320" cy="52" rx="14" ry="6" fill="#fff" opacity=".18"/>
      <circle cx="64" cy="352" r="38" fill="#f7f4ef"/><circle cx="64" cy="352" r="26" fill="#b52f2c"/><circle cx="58" cy="346" r="6" fill="#fff" opacity=".3"/>`;
    },
    storefront(t) {
      const wall = ['#e9dccb', '#dfe6df', '#33423b', '#efe9e1'][t];
      const aw = [['#5f7f6a', '#f4efe6'], ['#b5643f', '#f4efe6'], ['#c9a46a', '#2c2a28'], ['#3b4a7a', '#f4efe6']][t];
      return `<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9c9df"/><stop offset="1" stop-color="#e9eef0"/></linearGradient>
      <linearGradient id="in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffdca0"/><stop offset="1" stop-color="#c98448"/></linearGradient>
      <radialGradient id="lp"><stop offset="0" stop-color="#fff4cf"/><stop offset="1" stop-color="#fff4cf" stop-opacity="0"/></radialGradient></defs>
      <rect width="400" height="400" fill="url(#sk)"/><rect x="20" y="40" width="360" height="300" fill="${wall}"/>
      <rect x="150" y="62" width="100" height="26" rx="4" fill="#fff" opacity=".85"/><path d="M190 75 h16 v5 a7 7 0 0 1 -7 7 h-2 a7 7 0 0 1 -7 -7z M206 76 a3 3 0 0 1 0 6" stroke="#3b2a1f" stroke-width="2" fill="none"/>
      <rect x="44" y="130" width="200" height="190" fill="url(#in)"/>
      ${[80, 140, 200].map(x => `<line x1="${x}" y1="130" x2="${x}" y2="160" stroke="#3b2a1f"/><circle cx="${x}" cy="170" r="22" fill="url(#lp)"/><circle cx="${x}" cy="164" r="6" fill="#fff5d6"/>`).join('')}
      <path d="M44 236 h200 M44 270 h200" stroke="#6b4a33" stroke-opacity=".5" stroke-width="4"/>
      <g fill="#6b4a33" opacity=".45"><rect x="60" y="222" width="14" height="14"/><rect x="82" y="218" width="12" height="18"/><rect x="160" y="256" width="18" height="14"/><circle cx="110" cy="290" r="12"/><rect x="96" y="294" width="28" height="26"/></g>
      <rect x="44" y="130" width="200" height="190" fill="none" stroke="#2c2a28" stroke-width="6"/><line x1="144" y1="130" x2="144" y2="320" stroke="#2c2a28" stroke-width="4"/>
      <polygon points="36,104 252,104 262,132 26,132" fill="${aw[0]}"/>${Array.from({ length: 6 }, (_, i) => `<polygon points="${36 + i * 36 + 18},104 ${36 + i * 36 + 36},104 ${26 + i * 39.3 + 39.3},132 ${26 + i * 39.3 + 19.6},132" fill="${aw[1]}"/>`).join('')}
      <rect x="276" y="150" width="78" height="170" fill="#5a3b26"/><rect x="288" y="164" width="54" height="80" fill="url(#in)" opacity=".85"/><circle cx="342" cy="252" r="4" fill="#d7b77a"/>
      <rect x="0" y="320" width="400" height="80" fill="#c9c3b9"/>${Array.from({ length: 9 }, (_, i) => `<line x1="${i * 50}" y1="320" x2="${i * 50 - 30}" y2="400" stroke="#000" stroke-opacity=".08"/>`).join('')}
      <path d="M250 320 l6 -40 h28 l6 40z" fill="#c4744a"/><g fill="#4f7a5a"><ellipse cx="262" cy="262" rx="10" ry="26" transform="rotate(-20 262 262)"/><ellipse cx="278" cy="256" rx="10" ry="30" transform="rotate(15 278 256)"/></g>
      <rect x="60" y="300" width="110" height="10" rx="3" fill="#7a5a40"/><rect x="68" y="310" width="6" height="24" fill="#5a3b26"/><rect x="156" y="310" width="6" height="24" fill="#5a3b26"/>
      <ellipse cx="200" cy="346" rx="190" ry="10" fill="#000" opacity=".08" filter="url(#b)"/>`;
    }
  };

  const NAMES = { latte: '라떼', dessert: '디저트', window: '창가 자리', pourover: '핸드드립', interior: '실내 분위기', iced: '아이스 음료', croissant: '빵과 커피', storefront: '가게 외관' };
  const cache = {};
  /* v(구도 0~2): 같은 장면이라도 다른 사진처럼 — 좌우 반전·기울기·확대를 달리한다 */
  const FRAME = ['', 'translate(400 0) scale(-1 1) translate(200 200) scale(1.12) translate(-200 -200)', 'translate(200 200) rotate(-11) scale(1.3) translate(-200 -200)'];
  function svg(scene, tone, v) {
    v = (v || 0) % 3;
    const raw = (S[scene] || S.latte)(tone % 4, v);
    const body = FRAME[v] ? `<g transform="${FRAME[v]}">${raw}</g>` : raw;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400"><defs>
<filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="8"/></filter>
<filter id="b2"><feGaussianBlur stdDeviation="2.5"/></filter>
<filter id="gr"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
<radialGradient id="vg" cx="50%" cy="50%" r="72%"><stop offset="62%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".32"/></radialGradient></defs>
${body}<rect width="400" height="400" filter="url(#gr)" opacity=".09"/><rect width="400" height="400" fill="url(#vg)"/></svg>`;
  }
  window.Scenes = {
    list: Object.keys(S),
    names: NAMES,
    url(scene, tone, v = 0) {
      const k = scene + tone + '/' + v;
      if (!cache[k]) cache[k] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(scene, tone, v));
      return cache[k];
    }
  };
})();
