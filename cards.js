/* 8 phôi thiệp tâm nguyện — phong cách tranh nét hai tông đỏ đô / kem:
   viền ngoài đỏ có hoa văn sóng, khung kem góc bậc kiểu song cửa, nhãn con dấu ở đỉnh,
   họa tiết vẽ nét (line art) vắt qua mép khung. Khung 400×500 (4:5). */
window.CARDS = (function () {
  const R = '#9E1520', D = '#6E0B12', C = '#F8EADB', C2 = '#EFD9C2';
  const f = (n) => n.toFixed(1);
  const rot = (cx, cy, r, a) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  const X0 = 34, Y0 = 54, X1 = 366, N = 14;
  const notched = (x0, y0, x1, y1, n) => `M${x0 + n} ${y0}H${x1 - n}V${y0 + n}H${x1}V${y1 - n}H${x1 - n}V${y1}H${x0 + n}V${y1 - n}H${x0}V${y0 + n}H${x0 + n}Z`;
  const defs = (Y1) => `<pattern id="nvWave" width="44" height="22" patternUnits="userSpaceOnUse"><g fill="none" stroke="${D}" stroke-width="1.2" opacity=".55"><path d="M0 22a22 22 0 0 1 44 0M7 22a15 15 0 0 1 30 0M14 22a8 8 0 0 1 16 0"/><path d="M-22 11a22 22 0 0 1 44 0M-15 11a15 15 0 0 1 30 0M-8 11a8 8 0 0 1 16 0M22 11a22 22 0 0 1 44 0M29 11a15 15 0 0 1 30 0M36 11a8 8 0 0 1 16 0"/></g></pattern>
    <clipPath id="nvPanel"><path d="${notched(X0, Y0, X1, Y1, N)}"/></clipPath>`;
  function base(bodyUnder, bodyOver, h = 500, cls = 'card-art') {
    const Y1 = h - 22;
    const corner = (x, y, sx, sy) => `<path transform="translate(${x} ${y}) scale(${sx} ${sy})" d="M0 22V8h8V0h22" fill="none" stroke="${C2}" stroke-width="1.4" opacity=".75"/>`;
    return `<svg class="${cls}" viewBox="0 0 400 ${h}" width="400" height="${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${defs(Y1)}</defs>
      <rect width="400" height="${h}" fill="${R}"/><rect width="400" height="${h}" fill="url(#nvWave)"/>
      <rect x="14" y="14" width="372" height="${h - 28}" fill="none" stroke="${C2}" stroke-width="1" opacity=".55"/>
      ${corner(20, 20, 1, 1)}${corner(380, 20, -1, 1)}${corner(20, h - 20, 1, -1)}${corner(380, h - 20, -1, -1)}
      <path d="${notched(X0, Y0, X1, Y1, N)}" fill="${C}"/>
      <g clip-path="url(#nvPanel)">${bodyUnder}</g>
      <path d="${notched(X0 + 8, Y0 + 8, X1 - 8, Y1 - 8, N - 4)}" fill="none" stroke="${R}" stroke-width="1.6"/>
      <path d="${notched(X0 + 12, Y0 + 12, X1 - 12, Y1 - 12, N - 6)}" fill="none" stroke="${R}" stroke-width=".7"/>
      ${bodyOver}
      <path d="M168 30H232V70Q232 86 200 90Q168 86 168 70Z" fill="${C}" stroke="${R}" stroke-width="1.6"/>
      <circle cx="200" cy="60" r="15" fill="none" stroke="${R}" stroke-width="1.6"/><circle cx="200" cy="60" r="11.5" fill="${R}"/>
      <text x="200" y="64.5" text-anchor="middle" font-family="Noto Serif, Georgia, serif" font-size="11" font-weight="700" fill="${C}" letter-spacing=".5">NV</text>
      <text x="200" y="83" text-anchor="middle" font-family="Noto Serif, Georgia, serif" font-size="6.5" font-weight="700" fill="${R}" letter-spacing="1.2">NẾP VIỆT</text>
    </svg>`;
  }
  /* --- họa tiết dùng chung --- */
  function blossom(x, y, r, a0 = 0, notch = true) {
    let p = '';
    for (let i = 0; i < 5; i++) {
      const a = a0 + i * 72;
      const d = notch ? `M0 0C-${f(r * .55)} -${f(r * .35)} -${f(r * .62)} -${f(r * .95)} -${f(r * .2)} -${f(r * 1.05)}L0 -${f(r * .86)}L${f(r * .2)} -${f(r * 1.05)}C${f(r * .62)} -${f(r * .95)} ${f(r * .55)} -${f(r * .35)} 0 0Z`
        : `M0 0C-${f(r * .6)} -${f(r * .3)} -${f(r * .6)} -${f(r)} 0 -${f(r)}C${f(r * .6)} -${f(r)} ${f(r * .6)} -${f(r * .3)} 0 0Z`;
      p += `<path transform="translate(${x} ${y}) rotate(${a})" d="${d}" fill="${C}" stroke="${R}" stroke-width="1.4" stroke-linejoin="round"/>`;
    }
    let st = '';
    for (let i = 0; i < 8; i++) { const [sx, sy] = rot(x, y, r * .42, i * Math.PI / 4 + .2); st += `<line x1="${x}" y1="${y}" x2="${f(sx)}" y2="${f(sy)}"/><circle cx="${f(sx)}" cy="${f(sy)}" r=".9" fill="${R}"/>`; }
    return `<g>${p}<g stroke="${R}" stroke-width=".8">${st}</g><circle cx="${x}" cy="${y}" r="${f(r * .16)}" fill="${R}"/></g>`;
  }
  const petal = (x, y, a, s = 1) => `<path transform="translate(${x} ${y}) rotate(${a}) scale(${s})" d="M0 0C-4 -3 -4 -9 0 -11C4 -9 4 -3 0 0Z" fill="${C}" stroke="${R}" stroke-width="1.1"/>`;
  const branch = (d, w) => `<path d="${d}" fill="none" stroke="${D}" stroke-width="${w}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${R}" stroke-width="${Math.max(1, w - 3)}" stroke-linecap="round" opacity=".55"/>`;
  function cloud(x, y, s, flip, solid) {
    const sh = `<circle cx="34" cy="40" r="17"/><circle cx="62" cy="28" r="24"/><circle cx="92" cy="40" r="16"/><rect x="14" y="38" width="98" height="18" rx="9"/>`;
    const fill = solid ? R : C, line = solid ? C : R;
    return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><g fill="${line}" stroke="${line}" stroke-width="4">${sh}</g><g fill="${fill}">${sh}</g><g fill="none" stroke="${line}" stroke-width="2" stroke-linecap="round"><path d="M62 30a8 8 0 1 1 8-8M62 30a4 4 0 1 0-4-4M34 42a6 6 0 1 1 6-6M92 42a5.5 5.5 0 1 0-5.5-5.5M22 50h22M72 50h30"/></g></g>`;
  }
  function lantern(x, y, s, len = 40) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><line x1="0" y1="-${len}" x2="0" y2="0" stroke="${C2}" stroke-width="1.4"/>
      <rect x="-10" y="0" width="20" height="7" rx="2" fill="${C}" stroke="${R}" stroke-width="1.2"/>
      <ellipse cx="0" cy="30" rx="22" ry="24" fill="${R}" stroke="${C}" stroke-width="1.6"/>
      <g fill="none" stroke="${C}" stroke-width="1.2"><ellipse cx="0" cy="30" rx="14" ry="24"/><ellipse cx="0" cy="30" rx="5.5" ry="24"/></g>
      <rect x="-10" y="53" width="20" height="7" rx="2" fill="${C}" stroke="${R}" stroke-width="1.2"/>
      <path d="M0 60v5M-5 68l5-3 5 3-5 4z" stroke="${R}" stroke-width="1.2" fill="${C}"/>
      <g stroke="${R}" stroke-width="1.2"><line x1="-3" y1="73" x2="-4" y2="92"/><line x1="0" y1="73" x2="0" y2="94"/><line x1="3" y1="73" x2="4" y2="92"/></g></g>`;
  }
  const orange = (x, y, r = 8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${R}"/><path d="M${x} ${y - r}c3-5 8-5 10-2" fill="${C}" stroke="${R}" stroke-width="1"/><circle cx="${x - r * .35}" cy="${y - r * .35}" r="${r * .22}" fill="${C}" opacity=".7"/>`;
  /* --- 1. Hoa sen --- */
  function lotus(x, y, s) {
    const pet = (a, len, w, solid) => `<path transform="rotate(${a})" d="M0 0C-${w} -${len * .35} -${w * .7} -${len * .8} 0 -${len}C${w * .7} -${len * .8} ${w} -${len * .35} 0 0Z" fill="${solid ? R : C}" stroke="${R}" stroke-width="1.5"/><path transform="rotate(${a})" d="M0 -6C-${w * .3} -${len * .4} -${w * .2} -${len * .7} 0 -${len * .85}" fill="none" stroke="${solid ? C : R}" stroke-width=".8"/>`;
    return `<g transform="translate(${x} ${y}) scale(${s})">${pet(-64, 52, 15, true)}${pet(64, 52, 15, true)}${pet(-40, 58, 15)}${pet(40, 58, 15)}${pet(-18, 64, 16)}${pet(18, 64, 16)}${pet(0, 68, 15)}<ellipse cx="0" cy="-5" rx="10" ry="5" fill="${R}"/></g>`;
  }
  function leaf(x, y, r, tilt) { let v = ''; for (let i = 0; i < 12; i++) { const [a, b] = rot(0, 0, r * .95, i * Math.PI / 6); v += `<line x1="0" y1="0" x2="${f(a)}" y2="${f(b)}"/>`; } return `<g transform="translate(${x} ${y}) rotate(${tilt}) scale(1 .42)"><circle r="${r}" fill="${C}" stroke="${R}" stroke-width="3"/><g stroke="${R}" stroke-width="1.6">${v}</g><circle r="${r * .14}" fill="${R}"/></g>`; }
  function sen() {
    const w = [446, 462].map((y) => `<path d="M30 ${y} ${Array.from({ length: 8 }, () => 'q 11 -5 22 0 t 22 0').join(' ')}" fill="none" stroke="${R}" stroke-width="1.3"/>`).join('');
    return base(`${w}${leaf(80, 452, 64, -8)}${leaf(330, 456, 60, 10)}`,
      `<g transform="translate(0 44)"><g stroke="${R}" stroke-width="2.4" fill="none"><path d="M96 470C98 430 90 405 96 378"/><path d="M200 478C198 440 206 412 200 362"/><path d="M314 474C312 445 318 425 314 398"/><path d="M146 474C150 445 140 428 146 414"/></g>
      ${lotus(96, 380, .92)}${lotus(200, 366, 1.16)}${lotus(314, 400, .82)}
      <path d="M146 416C138 402 140 388 146 380C152 388 154 402 146 416Z" fill="${R}"/></g>
      ${blossom(330, 120, 11)}${blossom(352, 150, 8, 30)}`);
  }
  /* --- 2. Cá chép --- */
  function carp(x, y, s, flip) {
    let sc = ''; for (let r = 0; r < 2; r++) for (let k = 0; k < 5; k++) sc += `<path d="M${38 + k * 15} ${-9 + r * 11} q6 5 0 11" fill="none" stroke="${R}" stroke-width="1.3"/>`;
    return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
      <path d="M118 -2C130 -18 146 -26 158 -30C152 -14 152 4 160 22C146 18 130 10 118 4Z" fill="${R}"/><g stroke="${C}" stroke-width="1"><line x1="128" y1="0" x2="154" y2="-22"/><line x1="128" y1="2" x2="156" y2="14"/><line x1="128" y1="1" x2="156" y2="-4"/></g>
      <path d="M0 0C18 -26 80 -30 120 -4C80 26 18 24 0 0Z" fill="${C}" stroke="${R}" stroke-width="2"/>
      <path d="M50 -20C62 -40 92 -40 100 -16Z" fill="${R}"/><path d="M40 12C44 26 56 30 62 22Z" fill="${R}"/>
      ${sc}<circle cx="18" cy="-5" r="4.5" fill="${C}" stroke="${R}" stroke-width="1.4"/><circle cx="18.5" cy="-5" r="2.2" fill="${R}"/>
      <path d="M4 4C-6 12 -10 20 -6 28M6 6C0 16 2 24 8 28" fill="none" stroke="${R}" stroke-width="1.3"/><path d="M28 -18C34 -6 34 6 28 16" fill="none" stroke="${R}" stroke-width="1.2"/></g>`;
  }
  function waves(y0) {
    let o = ''; for (let r = 0; r < 4; r++) { const y = y0 + r * 20, off = r % 2 ? 0 : 22;
      for (let x = -44 + off; x < 420; x += 44) o += `<g transform="translate(${x} ${y})"><path d="M0 20C0 6 9 0 22 0S44 6 44 20Z" fill="${r % 2 ? R : C}" stroke="${R}" stroke-width="1.4"/><path d="M8 20C8 11 14 7 22 7S36 11 36 20M15 20C15 15 18 12 22 12S29 15 29 20" fill="none" stroke="${r % 2 ? C : R}" stroke-width="1.1"/></g>`; }
    return o;
  }
  function caChep() {
    return base(waves(408), `${carp(52, 372, 1.05, false)}${carp(352, 346, .92, true)}
      ${[[94, 300, 5], [106, 280, 3.5], [114, 262, 2.5], [296, 312, 4.5], [286, 292, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${R}" stroke-width="1.3"/>`).join('')}
      ${cloud(300, 96, .5, false, true)}${cloud(100, 96, .5, true, true)}`);
  }
  /* --- 3. Đèn lồng --- */
  function denLong() {
    return base(`${cloud(-26, 420, .9, false, true)}${cloud(426, 432, .8, true, true)}`,
      `<path d="M-10 18Q200 70 410 18" fill="none" stroke="${C2}" stroke-width="1.4"/>
      ${lantern(58, 70, .78, 40)}${lantern(128, 102, .95, 56)}${lantern(272, 102, .95, 56)}${lantern(342, 70, .78, 40)}
      ${blossom(200, 446, 10)}${blossom(176, 452, 7, 30)}${blossom(224, 452, 7, 50)}`);
  }
  /* --- 4. Mai vàng (cành hoa vắt qua khung) --- */
  function maiVang() {
    const bl = [[300, 96, 17], [262, 132, 15], [226, 160, 13], [344, 72, 14], [356, 150, 15], [300, 176, 12], [384, 40, 13], [330, 120, 11], [214, 196, 11]].map(([x, y, r], i) => blossom(x, y, r, i * 23)).join('');
    const bl2 = [[64, 300, 15], [100, 330, 13], [40, 360, 14], [126, 290, 11], [82, 380, 12]].map(([x, y, r], i) => blossom(x, y, r, i * 31)).join('');
    return base('', `${branch('M420 -10C370 40 330 70 290 110C260 140 240 160 206 196', 9)}${branch('M330 74C346 108 346 134 360 160', 5)}${branch('M288 116C302 140 298 160 304 186', 4)}
      ${[[170, 220, 20], [130, 196, 80], [330, 452, 160], [80, 456, 230]].map(([x, y, a]) => petal(x, y, a)).join('')}`);
  }
  /* --- 5. Mâm cơm đoàn viên --- */
  function mamCom() {
    const bowl = (x, y, r = 14) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C}" stroke="${R}" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="${r * .62}" fill="none" stroke="${R}" stroke-width="1"/>`;
    const cup = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="${R}"/><circle cx="${x}" cy="${y}" r="4" fill="${C}"/>`;
    const sticks = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})" stroke="${R}" stroke-width="2.2" stroke-linecap="round"><line x1="0" y1="0" x2="34" y2="0"/><line x1="0" y1="6" x2="34" y2="4"/></g>`;
    const fish = `<g transform="translate(118 404)"><ellipse cx="0" cy="0" rx="40" ry="16" fill="${C}" stroke="${R}" stroke-width="1.6"/><path d="M-26 0C-14 -10 10 -10 22 0C10 10 -14 10 -26 0ZM22 0L32 -8L30 0L32 8Z" fill="${R}"/>${[-12, -4, 4, 12].map((x) => `<path d="M${x} -6q3 6 0 12" stroke="${C}" stroke-width="1" fill="none"/>`).join('')}</g>`;
    const chicken = `<g transform="translate(286 404)"><ellipse cx="0" cy="0" rx="40" ry="17" fill="${C}" stroke="${R}" stroke-width="1.6"/><path d="M-22 4C-24 -10 -6 -16 10 -12C24 -8 28 2 18 8C6 12 -14 12 -22 4Z" fill="${C}" stroke="${R}" stroke-width="1.4"/><path d="M-6 -8c4 4 10 4 14 2M-12 0c6 3 16 3 22 0" fill="none" stroke="${R}" stroke-width="1"/><path d="M18 8l10 6" stroke="${R}" stroke-width="3" stroke-linecap="round"/></g>`;
    const pot = `<g transform="translate(200 440)"><ellipse cx="0" cy="10" rx="54" ry="20" fill="${R}"/><ellipse cx="0" cy="0" rx="50" ry="17" fill="${C}" stroke="${R}" stroke-width="2"/><rect x="-10" y="-34" width="20" height="30" rx="4" fill="${R}"/><ellipse cx="0" cy="-34" rx="12" ry="4" fill="${C}" stroke="${R}" stroke-width="1.4"/>${[[-30, 2], [-18, 8], [22, 6], [34, 0], [-6, 10], [10, -6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${R}"/><circle cx="${x - 1.5}" cy="${y - 1.5}" r="1.4" fill="${C}"/>`).join('')}</g>`;
    return base(`<g transform="translate(0 50)"><circle cx="200" cy="520" r="210" fill="${C}" stroke="${R}" stroke-width="2"/><circle cx="200" cy="520" r="200" fill="none" stroke="${R}" stroke-width=".8"/>
      ${fish}${chicken}${pot}${bowl(64, 452)}${bowl(336, 452)}${bowl(150, 360, 12)}${bowl(250, 360, 12)}${cup(104, 358)}${cup(296, 358)}${cup(200, 340)}
      ${sticks(36, 420, -30)}${sticks(330, 404, 30)}${sticks(156, 334, -12)}${orange(60, 390)}${orange(346, 380)}${orange(240, 470, 7)}</g>`,
      `${[[300, 108], [340, 150], [86, 120]].map(([x, y], i) => blossom(x, y, 12 - i * 2, i * 30)).join('')}${branch('M420 70C380 90 350 110 330 150M370 92C350 96 322 100 300 108', 5)}${branch('M-20 100C20 104 50 110 86 120', 5)}`);
  }
  /* --- 6. Đào & chim én --- */
  function daoEn() {
    const swallow = (x, y, s, a) => `<path transform="translate(${x} ${y}) rotate(${a}) scale(${s})" d="M0 0C10 -4 18 -12 30 -14C22 -8 18 -2 16 2C24 4 34 12 40 22C28 14 18 10 10 8C6 12 0 14 -8 14C-4 10 -2 6 0 0Z" fill="${R}"/>`;
    const bl = [[94, 112, 16], [60, 150, 14], [130, 150, 13], [40, 96, 12], [116, 196, 12], [84, 228, 11], [158, 118, 11]].map(([x, y, r], i) => blossom(x, y, r, i * 19)).join('');
    return base('', `<g transform="translate(14 26) scale(.62)">${branch('M-20 70C30 90 70 120 100 170C112 192 116 210 118 240M60 122C80 108 110 100 158 118M40 140C30 160 50 200 84 228', 9)}${bl}</g>
      ${swallow(262, 150, 1.1, -12)}${swallow(312, 118, .75, -20)}${swallow(226, 186, .6, -4)}
      ${[[130, 196, 30], [330, 440, 110], [120, 452, 200]].map(([x, y, a]) => petal(x, y, a)).join('')}
      ${cloud(262, 424, .66, false, false)}`);
  }
  /* --- 7. Trống đồng --- */
  function trongDong() {
    const cx = 200, cy = 604; let g = '';
    for (const r of [250, 238, 164, 154, 104, 96]) g += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${R}" stroke-width="${r % 2 ? 1 : 1.8}"/>`;
    for (let i = 0; i < 72; i++) { const a = i * Math.PI / 36, [x1, y1] = rot(cx, cy, 240, a), [x2, y2] = rot(cx, cy, 249, a); g += `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${R}"/>`; }
    for (let i = 0; i < 16; i++) { const a = Math.PI + i * Math.PI / 15, [bx, by] = rot(cx, cy, 200, a); g += `<g transform="translate(${f(bx)} ${f(by)}) rotate(${f(a * 180 / Math.PI + 90)})" fill="${R}"><path d="M-16 0C-8 -6 6 -6 18 -2L26 -10L22 0L26 8L18 2C6 6 -8 6 -16 0Z"/><path d="M-4 -2L-14 -18L2 -4Z"/><circle cx="-12" cy="-1" r="1.2" fill="${C}"/></g>`; }
    for (let i = 0; i < 28; i++) { const a = i * Math.PI / 14, [x, y] = rot(cx, cy, 128, a); g += `<circle cx="${f(x)}" cy="${f(y)}" r="6" fill="none" stroke="${R}" stroke-width="1.2"/><circle cx="${f(x)}" cy="${f(y)}" r="1.8" fill="${R}"/>`; }
    for (let i = 0; i < 14; i++) { const a = i * 2 * Math.PI / 14, [x1, y1] = rot(cx, cy, 90, a), [x2, y2] = rot(cx, cy, 32, a - .2), [x3, y3] = rot(cx, cy, 32, a + .2); g += `<path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}L${f(x3)} ${f(y3)}Z" fill="${R}"/>`; }
    return base(g + `<circle cx="${cx}" cy="${cy}" r="32" fill="${R}"/>`, `${cloud(300, 96, .5, false, true)}${cloud(100, 96, .5, true, true)}`);
  }
  /* --- 8. Mây cát tường --- */
  function may() {
    return base(`${cloud(-30, 380, 1.2, false, false)}${cloud(220, 414, .9, false, true)}`,
      `${cloud(262, 70, 1.05, false, false)}${cloud(330, 152, .55, false, true)}${lantern(70, 80, .7, 30)}${lantern(110, 92, .55, 40)}
      ${[[86, 236, 30], [320, 260, 120], [150, 330, 210]].map(([x, y, a]) => petal(x, y, a, 1.2)).join('')}`);
  }

  /* --- Nền ảnh chia sẻ (khung 400 × h, h = 711 cho 9:16, 400 cho 1:1) --- */
  function shareArt(h, motif, small) {
    const sq = small || h < 500, B = h - 22;
    let under = '', over = '';
    if (motif === 'den') {
      over = `<path d="M-10 18Q200 ${sq ? 60 : 70} 410 18" fill="none" stroke="${C2}" stroke-width="1.4"/>${lantern(62, 70, sq ? .6 : .74, 40)}${sq ? '' : lantern(118, 96, .62, 56) + lantern(282, 96, .62, 56)}${lantern(338, 70, sq ? .6 : .74, 40)}`;
      under = `${cloud(-26, B - 70, .9, false, true)}${cloud(426, B - 60, .8, true, true)}`;
      over += `${blossom(200, B - 34, 10)}${blossom(176, B - 28, 7, 30)}${blossom(224, B - 28, 7, 50)}`;
    } else if (motif === 'sen') {
      const s = sq ? .5 : .6, y = B - (sq ? 2 : 4);
      under = [B - 30, B - 14].map((yy) => `<path d="M30 ${yy} ${Array.from({ length: 8 }, () => 'q 11 -5 22 0 t 22 0').join(' ')}" fill="none" stroke="${R}" stroke-width="1.3"/>`).join('') + `${leaf(70, B - 4, 58, -8)}${leaf(334, B, 54, 10)}`;
      over = `<g stroke="${R}" stroke-width="2.2" fill="none"><path d="M100 ${B}V${y - 54 * s * 1.1}"/><path d="M200 ${B}V${y - 70 * s * 1.1}"/><path d="M300 ${B}V${y - 54 * s * 1.1}"/></g>${lotus(100, y - 54 * s * 1.1, s * .9)}${lotus(200, y - 70 * s * 1.1, s * 1.1)}${lotus(300, y - 54 * s * 1.1, s * .9)}${cloud(52, 92, .44, true, true)}${cloud(348, 92, .44, false, true)}`;
    } else {
      const bl = [[300, 96, 15], [262, 126, 13], [344, 72, 13], [356, 140, 13], [384, 40, 12], [330, 112, 10]].map(([x, y, r], i) => blossom(x, y, r, i * 23)).join('');
      const bl2 = (sq ? [[56, B - 40, 11], [92, B - 30, 10], [36, B - 22, 9]] : [[56, B - 70, 13], [96, B - 48, 12], [40, B - 30, 11], [120, B - 80, 10]]).map(([x, y, r], i) => blossom(x, y, r, i * 31)).join('');
      over = `<g transform="${sq ? 'translate(168 0) scale(.58)' : ''}">${branch('M420 -10C370 40 330 70 290 104C266 124 250 132 236 136', 8)}${branch('M330 74C346 104 346 124 356 140', 4)}${bl}</g>
        ${sq ? branch(`M-20 ${B - 10}C20 ${B - 24} 60 ${B - 30} 92 ${B - 30}`, 5) : branch(`M-20 ${B - 20}C20 ${B - 40} 60 ${B - 60} 120 ${B - 80}M40 ${B - 50}C60 ${B - 50} 80 ${B - 48} 96 ${B - 48}`, 6)}${bl2}
        ${(sq ? [[330, B - 40, 200], [290, B - 60, 260]] : [[110, 120, 30], [70, 150, 110], [330, B - 40, 200], [290, B - 60, 260]]).map(([x, y, a]) => petal(x, y, a, 1.1)).join('')}`;
    }
    return base(under, over, h, 'share-art');
  }
  const fns = { sen, 'ca-chep': caChep, 'den-long': denLong, 'mai-vang': maiVang, 'dong-ho': mamCom, 'hang-trong': daoEn, 'trong-dong': trongDong, may };
  const cache = {};
  return { art: (id) => cache[id] || (cache[id] = (fns[id] || sen)()), share: (h, motif, small) => cache['s' + h + motif + !!small] || (cache['s' + h + motif + !!small] = shareArt(h, motif, small)), INK: { R, D, C } };
})();
