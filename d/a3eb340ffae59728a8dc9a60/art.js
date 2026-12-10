/* 예시 장면 일러스트 (인라인 SVG) — 실제 서비스에서는 부모가 올린 사진이 들어가는 자리 */
(function () {
  let seq = 0;
  const bg = (a, b) => `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/>`;
  const sun = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c || '#F6D38A'}"/>`;
  const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s || 1})" fill="#fff" opacity=".9"><ellipse cx="0" cy="0" rx="30" ry="14"/><ellipse cx="22" cy="-8" rx="20" ry="14"/><ellipse cx="-20" cy="-4" rx="16" ry="11"/></g>`;
  const tree = (x, y, c, s) => `<g transform="translate(${x} ${y}) scale(${s || 1})"><rect x="-5" y="0" width="10" height="44" rx="3" fill="#8A6A4F"/><circle cx="0" cy="-10" r="30" fill="${c}"/><circle cx="-18" cy="6" r="20" fill="${c}"/><circle cx="18" cy="6" r="20" fill="${c}"/></g>`;

  const A = {
    park: () => bg('#CFE6F0', '#EAF4F1') + sun(330, 60, 26) + cloud(90, 60) + cloud(250, 90, .8) +
      `<rect y="220" width="400" height="80" fill="#B9D7A8"/>` + tree(60, 180, '#7FB27A') + tree(350, 175, '#6FA36E', 1.1) +
      `<g stroke="#9B5F45" stroke-width="7" stroke-linecap="round"><line x1="150" y1="240" x2="185" y2="110"/><line x1="260" y1="240" x2="225" y2="110"/><line x1="178" y1="112" x2="232" y2="112"/></g>` +
      `<g stroke="#6B6B6B" stroke-width="2.5"><line x1="190" y1="114" x2="176" y2="200"/><line x1="220" y1="114" x2="206" y2="200"/></g><rect x="168" y="198" width="46" height="8" rx="3" fill="#E8896B"/>`,
    snow: () => bg('#C9D6E3', '#EEF2F6') + `<rect y="210" width="400" height="90" fill="#FBFCFE"/>` + tree(70, 170, '#5E8C74', .9) +
      `<circle cx="210" cy="215" r="42" fill="#fff" stroke="#DCE4EC" stroke-width="2"/><circle cx="210" cy="150" r="30" fill="#fff" stroke="#DCE4EC" stroke-width="2"/>` +
      `<circle cx="200" cy="144" r="3.5" fill="#3A3A3A"/><circle cx="220" cy="144" r="3.5" fill="#3A3A3A"/><circle cx="210" cy="157" r="7" fill="#F2A33A"/>` +
      `<path d="M182 172 q28 14 56 0" stroke="#C9584A" stroke-width="9" fill="none" stroke-linecap="round"/>` +
      `<g fill="#fff">${Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 67) % 400}" cy="${(i * 41) % 200}" r="${2 + (i % 3)}"/>`).join('')}</g>` +
      `<g transform="translate(300 230)"><rect x="-18" y="-10" width="36" height="26" rx="10" fill="#E8896B"/><rect x="-18" y="-16" width="14" height="14" rx="6" fill="#E8896B"/></g>`,
    leaves: () => bg('#F3E2C7', '#F8EFE2') + `<rect y="215" width="400" height="85" fill="#E3C79E"/>` + tree(80, 165, '#E0A24E') + tree(320, 160, '#D9774E', 1.15) +
      `<g>${Array.from({ length: 22 }, (_, i) => `<ellipse cx="${20 + (i * 53) % 370}" cy="${228 + (i * 29) % 60}" rx="9" ry="5" transform="rotate(${i * 37} ${20 + (i * 53) % 370} ${228 + (i * 29) % 60})" fill="${['#D9774E', '#E0A24E', '#C9584A', '#E9C46A'][i % 4]}"/>`).join('')}</g>` +
      `<g transform="translate(200 255)"><path d="M-22 0 h20 v-10 h-14 q-6 0 -6 6z M4 0 h20 v-10 h-14 q-6 0 -6 6z" fill="#7A5B8C"/></g>`,
    bath: () => bg('#D7EEF2', '#F1F8F8') + `<rect x="0" y="0" width="400" height="300" fill="url(#g)"/>` +
      `<g fill="#fff" stroke="#BFDDE3">${[[60, 60, 18], [110, 40, 10], [320, 70, 22], [280, 40, 9], [350, 130, 12], [40, 140, 11]].map(b => `<circle cx="${b[0]}" cy="${b[1]}" r="${b[2]}" fill-opacity=".7"/>`).join('')}</g>` +
      `<path d="M40 160 h320 v40 q0 60 -60 60 h-200 q-60 0 -60 -60z" fill="#FFFFFF" stroke="#CFE1E6" stroke-width="3"/>` +
      `<path d="M50 170 h300 q-10 20 -40 20 h-220 q-30 0 -40 -20z" fill="#A9D6E0"/>` +
      `<g transform="translate(190 150)"><ellipse cx="0" cy="12" rx="30" ry="16" fill="#F6CF4E"/><circle cx="20" cy="-6" r="14" fill="#F6CF4E"/><path d="M32 -6 l14 3 -14 4z" fill="#EE8A3C"/><circle cx="23" cy="-9" r="2.5" fill="#333"/></g>` +
      `<g fill="#fff">${[[120, 168, 14], [140, 160, 10], [260, 166, 13], [280, 158, 9], [240, 172, 8]].map(b => `<circle cx="${b[0]}" cy="${b[1]}" r="${b[2]}"/>`).join('')}</g>`,
    book: () => bg('#E9E1F0', '#F6F1EA') + `<rect y="210" width="400" height="90" fill="#D9C3A5"/>` +
      `<rect x="40" y="40" width="80" height="100" rx="8" fill="#FFF8EC" stroke="#E2D6C4" stroke-width="3"/><circle cx="80" cy="80" r="16" fill="#F6D38A"/>` +
      `<g transform="translate(200 200)"><path d="M-110 0 q55 -30 110 -10 v50 q-55 -20 -110 10z" fill="#FFFDF8" stroke="#D7CBB6" stroke-width="2"/><path d="M110 0 q-55 -30 -110 -10 v50 q55 -20 110 10z" fill="#FFFDF8" stroke="#D7CBB6" stroke-width="2"/>` +
      `<circle cx="-55" cy="4" r="14" fill="#B9D7A8"/><ellipse cx="55" cy="6" rx="18" ry="12" fill="#E8B4A0"/><circle cx="48" cy="-6" r="5" fill="#E8B4A0"/><circle cx="62" cy="-6" r="5" fill="#E8B4A0"/></g>` +
      `<g><rect x="300" y="150" width="34" height="34" rx="4" fill="#E8896B"/><rect x="334" y="150" width="34" height="34" rx="4" fill="#7FB2C9"/><rect x="317" y="116" width="34" height="34" rx="4" fill="#F2C14E"/></g>`,
    kitchen: () => bg('#F7EBDD', '#FBF5EC') + `<rect y="190" width="400" height="110" fill="#E9D2B4"/>` +
      `<g><rect x="30" y="40" width="70" height="70" rx="6" fill="#fff" stroke="#E4D3BC" stroke-width="3"/><line x1="65" y1="40" x2="65" y2="110" stroke="#E4D3BC" stroke-width="3"/><line x1="30" y1="75" x2="100" y2="75" stroke="#E4D3BC" stroke-width="3"/></g>` +
      `<ellipse cx="200" cy="215" rx="95" ry="18" fill="#fff" opacity=".7"/>` +
      `<path d="M130 180 h140 q-6 50 -70 50 q-64 0 -70 -50z" fill="#9CC5B5"/><ellipse cx="200" cy="180" rx="70" ry="12" fill="#FFF7E6"/>` +
      `<g transform="rotate(-30 290 150)"><ellipse cx="290" cy="150" rx="14" ry="20" fill="#F2B880"/><rect x="286" y="168" width="8" height="70" rx="4" fill="#F2B880"/></g>` +
      `<g fill="#F2C14E"><circle cx="340" cy="230" r="10"/><circle cx="60" cy="240" r="7"/></g>`,
    rain: () => bg('#B7C7D3', '#DCE5EB') + cloud(100, 50, 1.4) + cloud(290, 70, 1.2) +
      `<g stroke="#8FAAC0" stroke-width="2.5" stroke-linecap="round">${Array.from({ length: 24 }, (_, i) => `<line x1="${(i * 37) % 400}" y1="${90 + (i * 23) % 100}" x2="${(i * 37) % 400 - 6}" y2="${104 + (i * 23) % 100}"/>`).join('')}</g>` +
      `<rect y="225" width="400" height="75" fill="#9CA88F"/><ellipse cx="200" cy="255" rx="110" ry="18" fill="#B8CEDC"/>` +
      `<g transform="translate(200 230)"><path d="M-30 0 v20 h-14 q-6 0 -6 8 h24 v-28z M10 0 v20 h-14 q-6 0 -6 8 h24 v-28z" fill="#D9534A"/></g>` +
      `<g transform="translate(305 150)"><path d="M-45 0 q45 -50 90 0z" fill="#F2C14E"/><line x1="0" y1="-10" x2="0" y2="60" stroke="#555" stroke-width="3"/></g>`,
    beach: () => bg('#CDE5F0', '#F6EBD6') + sun(320, 60, 28) + `<rect y="150" width="400" height="60" fill="#7FB8CF"/><path d="M0 200 q50 -14 100 0 t100 0 t100 0 t100 0 v100 h-400z" fill="#EFD9B0"/>` +
      `<path d="M0 205 q50 -14 100 0 t100 0 t100 0 t100 0" stroke="#fff" stroke-width="4" fill="none" opacity=".8"/>` +
      `<g fill="#D8B983"><rect x="150" y="215" width="90" height="35"/><rect x="160" y="190" width="20" height="25"/><rect x="210" y="190" width="20" height="25"/><rect x="185" y="200" width="20" height="15"/></g>` +
      `<path d="M195 200 v-22 l14 6 -14 6" stroke="#C9584A" stroke-width="2" fill="#E8896B"/>` +
      `<g transform="translate(320 250)"><path d="M-16 -18 h32 l-6 30 h-20z" fill="#E8896B"/><path d="M14 -10 q14 -4 12 10" stroke="#E8896B" stroke-width="3" fill="none"/></g>`,
    night: () => bg('#2E3A59', '#4A5878') + `<circle cx="300" cy="80" r="34" fill="#F7E6A6"/><circle cx="315" cy="72" r="30" fill="#3A4766"/>` +
      `<g fill="#F7E6A6">${[[60, 50], [120, 90], [200, 40], [240, 110], [80, 130], [370, 150], [160, 150]].map(s => `<circle cx="${s[0]}" cy="${s[1]}" r="2.5"/>`).join('')}</g>` +
      `<rect x="40" y="20" width="200" height="160" rx="8" fill="none" stroke="#8D98B5" stroke-width="6"/><line x1="140" y1="20" x2="140" y2="180" stroke="#8D98B5" stroke-width="5"/>` +
      `<rect y="200" width="400" height="100" fill="#5B5872"/><rect x="200" y="190" width="180" height="60" rx="12" fill="#E7DDF0"/><rect x="200" y="175" width="60" height="30" rx="10" fill="#fff"/>` +
      `<path d="M240 200 q60 -16 140 0 v40 h-140z" fill="#B7A6D6"/>`,
    flower: () => bg('#F6E3E3', '#FBF3EE') + `<rect y="230" width="400" height="70" fill="#EED7CC"/>` +
      `<g transform="translate(200 160)"><path d="M-40 20 l40 100 l40 -100z" fill="#F3EEDC" stroke="#DCCFB2" stroke-width="2"/>` +
      `${[[-30, -10, '#E8896B'], [0, -30, '#F2C14E'], [30, -10, '#D9779A'], [-15, 15, '#F4B6C2'], [18, 15, '#E8896B'], [0, 0, '#fff']].map(f => `<g transform="translate(${f[0]} ${f[1]})">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-10" rx="7" ry="11" transform="rotate(${a})" fill="${f[2]}"/>`).join('')}<circle r="5" fill="#F6D38A"/></g>`).join('')}` +
      `<path d="M-14 60 q14 10 28 0 l-6 14 h-16z" fill="#C9584A"/></g>` +
      `<g fill="#F2C14E" opacity=".8">${[[60, 60], [340, 50], [90, 180], [330, 170]].map(s => `<path d="M${s[0]} ${s[1] - 8} l3 6 6 2 -6 2 -3 6 -3 -6 -6 -2 6 -2z"/>`).join('')}</g>`,
    cake: () => bg('#F4E6D8', '#FBF5EE') + `<rect y="230" width="400" height="70" fill="#E3CDB4"/>` +
      `<ellipse cx="200" cy="232" rx="120" ry="14" fill="#fff"/>` +
      `<rect x="120" y="160" width="160" height="70" rx="10" fill="#F7D7DC"/><rect x="120" y="160" width="160" height="18" rx="9" fill="#fff"/>` +
      `<path d="M120 178 q20 14 40 0 t40 0 t40 0 t40 0" stroke="#E8A0AE" stroke-width="5" fill="none"/>` +
      `${[160, 200, 240].map(x => `<rect x="${x - 4}" y="125" width="8" height="35" rx="3" fill="#9CC5B5"/><path d="M${x} 108 q8 10 0 16 q-8 -6 0 -16z" fill="#F2A33A"/>`).join('')}` +
      `<g fill="#E8896B">${[[50, 60], [340, 80], [70, 150], [350, 160]].map(s => `<circle cx="${s[0]}" cy="${s[1]}" r="6"/>`).join('')}</g>` +
      `<path d="M30 40 q30 20 60 0 q30 20 60 0" stroke="#F2C14E" stroke-width="3" fill="none"/>`,
    steps: () => bg('#EFE6DA', '#F8F3EC') + `<rect y="200" width="400" height="100" fill="#D8C2A3"/>` +
      `<rect x="20" y="110" width="150" height="70" rx="16" fill="#9CB8A8"/><rect x="20" y="90" width="150" height="40" rx="14" fill="#AFC8B9"/><rect x="20" y="170" width="16" height="30" fill="#7E9688"/><rect x="154" y="170" width="16" height="30" fill="#7E9688"/>` +
      `<g fill="#B79A78" opacity=".9">${[[210, 250], [250, 232], [290, 252]].map(f => `<ellipse cx="${f[0]}" cy="${f[1]}" rx="10" ry="15"/><circle cx="${f[0] - 6}" cy="${f[1] - 20}" r="3"/><circle cx="${f[0]}" cy="${f[1] - 22}" r="3"/><circle cx="${f[0] + 6}" cy="${f[1] - 20}" r="3"/>`).join('')}</g>` +
      `<g transform="translate(345 225)"><path d="M-20 0 h18 v-10 q-12 -2 -18 6z M2 0 h18 v-10 q-12 -2 -18 6z" fill="#7FB2C9"/></g>` +
      `<path d="M210 60 q30 -30 60 0 q30 -30 60 0 q-30 40 -60 50 q-30 -10 -60 -50z" fill="#F2B8A6" opacity=".7"/>`
  };

  window.sceneArt = function (key) {
    const f = A[key] || A.park;
    const uid = 'g' + (++seq);
    return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="예시 장면">${f().replace(/id="g"/g, `id="${uid}"`).replace(/url\(#g\)/g, `url(#${uid})`)}</svg>`;
  };
})();
