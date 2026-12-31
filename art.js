/* Bộ hình giấy cắt (papercut) tự vẽ: mây cát tường, đèn lồng, sao, hoa giấy, cổng tam quan.
   Mọi hình là SVG inline, không dùng ảnh ngoài. */
(function (g) {
  const TEAL = '#1F7A6C', TEAL_D = '#14594F', GOLD = '#E9C27A', GOLD_D = '#B98A3A';
  const RED = '#C2281E', RED_D = '#8E1610', RED_L = '#E0483A';

  /* Mây cát tường: khối mây ghép từ các hình tròn, viền vàng, xoắn ốc bên trong */
  function cloud(cls = '', style = '') {
    const shapes = `<circle cx="34" cy="40" r="17"/><circle cx="62" cy="28" r="24"/><circle cx="92" cy="40" r="16"/><rect x="14" y="38" width="98" height="18" rx="9"/>`;
    return `<svg class="pc-cloud ${cls}" style="${style}" viewBox="0 0 126 64" aria-hidden="true">
      <g fill="${GOLD}" stroke="${GOLD}" stroke-width="5" stroke-linejoin="round">${shapes}</g>
      <g fill="${TEAL}">${shapes}</g>
      <g fill="none" stroke="${GOLD}" stroke-width="2.2" stroke-linecap="round">
        <path d="M62 30a8 8 0 1 1 8-8M62 30a4 4 0 1 0-4-4"/><path d="M34 42a6 6 0 1 1 6-6"/><path d="M92 42a5.5 5.5 0 1 0-5.5-5.5"/>
        <path d="M22 50h22M72 50h30"/>
      </g></svg>`;
  }
  /* Dải mây vàng dẹt nhiều tầng */
  function goldCloud(cls = '', style = '') {
    return `<svg class="pc-gcloud ${cls}" style="${style}" viewBox="0 0 140 40" aria-hidden="true">
      <g fill="${GOLD}"><rect x="40" y="2" width="50" height="9" rx="4.5"/><rect x="18" y="14" width="104" height="9" rx="4.5"/><rect x="0" y="26" width="72" height="9" rx="4.5"/><rect x="84" y="26" width="56" height="9" rx="4.5"/></g>
      <g fill="${GOLD_D}" opacity=".35"><rect x="40" y="8" width="50" height="3" rx="1.5"/><rect x="18" y="20" width="104" height="3" rx="1.5"/><rect x="0" y="32" width="72" height="3" rx="1.5"/></g></svg>`;
  }
  /* Đèn lồng giấy: chóp vàng, thân đỏ có gân, nút thắt và tua */
  function lantern(cls = '', style = '') {
    return `<span class="pc-lantern ${cls}" style="${style}" aria-hidden="true"><svg viewBox="0 0 40 92">
      <line x1="20" y1="0" x2="20" y2="14" stroke="${GOLD}" stroke-width="1.4"/>
      <rect x="12" y="13" width="16" height="5" rx="1.5" fill="${GOLD}"/>
      <ellipse cx="20" cy="38" rx="17" ry="20" fill="${RED}"/>
      <g fill="none" stroke="${RED_D}" stroke-width="1.3" opacity=".75"><ellipse cx="20" cy="38" rx="11" ry="20"/><ellipse cx="20" cy="38" rx="4.5" ry="20"/></g>
      <ellipse cx="13" cy="31" rx="3.5" ry="8" fill="${RED_L}" opacity=".55"/>
      <rect x="12" y="57" width="16" height="5" rx="1.5" fill="${GOLD}"/>
      <path d="M20 62v6m-4 2 4-2 4 2-4 3z" stroke="${GOLD}" stroke-width="1.4" fill="${GOLD}"/>
      <g stroke="${GOLD_D}" stroke-width="1.2"><line x1="17" y1="74" x2="16" y2="90"/><line x1="20" y1="74" x2="20" y2="92"/><line x1="23" y1="74" x2="24" y2="90"/></g>
    </svg></span>`;
  }
  /* Sao lấp lánh 4 cánh */
  function sparkle(style = '') {
    return `<svg class="pc-spark" style="${style}" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0c.8 5.2 4.8 9.2 10 10-5.2.8-9.2 4.8-10 10-.8-5.2-4.8-9.2-10-10C5.2 9.2 9.2 5.2 10 0z" fill="${GOLD}"/></svg>`;
  }
  /* Hoa giấy nhiều lớp cánh */
  function flower(cls = '', style = '', c1 = RED, c2 = '#F4D9C6') {
    let p1 = '', p2 = '';
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, b = a + Math.PI / 8;
      p1 += `<circle cx="${(30 + Math.cos(a) * 15).toFixed(1)}" cy="${(30 + Math.sin(a) * 15).toFixed(1)}" r="11"/>`;
      p2 += `<circle cx="${(30 + Math.cos(b) * 8).toFixed(1)}" cy="${(30 + Math.sin(b) * 8).toFixed(1)}" r="7"/>`; }
    return `<svg class="pc-flower ${cls}" style="${style}" viewBox="0 0 60 60" aria-hidden="true"><g fill="${c1}">${p1}</g><g fill="${c2}">${p2}</g><circle cx="30" cy="30" r="5" fill="${GOLD}"/></svg>`;
  }
  /* Dây treo đèn lồng cong qua đầu khung */
  function lanternString(n, cls = '', scale = 1) {
    let ls = '';
    const pos = [[78, 30, 0], [62, 40, 1], [90, 26, 2], [46, 34, 3], [30, 28, 4]].slice(0, n);
    pos.forEach(([x, size, i]) => {
      const y = 6 + Math.pow((x - 60) / 60, 2) * -10 + 12;
      ls += lantern('', `left:${x}%;top:${y}px;width:${Math.round(size * scale)}px;--d:${(2.6 + i * 0.45).toFixed(2)}s;--delay:${(i * 0.12).toFixed(2)}s`);
    });
    return `<div class="pc-string ${cls}" aria-hidden="true"><svg viewBox="0 0 100 20" preserveAspectRatio="none"><path d="M0 4 Q50 22 100 4" fill="none" stroke="${GOLD}" stroke-width=".5" vector-effect="non-scaling-stroke"/></svg>${ls}</div>`;
  }
  /* Trang trí dải đầu trang */
  function mastDeco() {
    return `<div class="mast-deco" aria-hidden="true">
      ${lanternString(3, 'mast-string')}
      ${cloud('drift-a', 'right:-26px;top:54px;width:112px')}
      ${goldCloud('drift-b', 'right:64px;top:118px;width:78px')}
      ${sparkle('right:132px;top:34px;width:12px;--t:2.4s')}${sparkle('right:22px;top:150px;width:9px;--t:3.1s;--delay:.8s')}${sparkle('right:170px;top:96px;width:8px;--t:2.8s;--delay:1.4s')}
    </div>`;
  }
  /* Cổng tam quan (mái ngói xanh, cột đỏ) — dùng cho màn hình chào */
  function gate() {
    let tiles = '';
    for (let x = 64; x <= 296; x += 8) tiles += `<line x1="${x}" y1="${96 + Math.abs(180 - x) * 0.02}" x2="${x + (x - 180) * 0.06}" y2="${128 - Math.abs(180 - x) * 0.05}"/>`;
    let side = '';
    for (const sx of [0, 1]) { const x0 = sx ? 300 : 14;
      side += `<path d="M${x0 - 4} 168 Q${x0 + 23} 158 ${x0 + 50} 168 L${x0 + 44} 150 Q${x0 + 23} 144 ${x0 + 2} 150Z" fill="${TEAL}" stroke="${GOLD}" stroke-width="2"/>
      <rect x="${x0 + 4}" y="168" width="38" height="104" fill="${RED}"/><rect x="${x0 + 4}" y="168" width="38" height="104" fill="none" stroke="${RED_D}" stroke-width="2"/>
      <rect x="${x0 + 12}" y="186" width="22" height="58" rx="2" fill="${RED_D}"/><rect x="${x0 + 16}" y="190" width="14" height="50" rx="1" fill="${GOLD}" opacity=".85"/>`; }
    return `<svg class="pc-gate-svg" viewBox="0 0 360 300" aria-hidden="true">
      <rect x="6" y="272" width="348" height="14" rx="3" fill="${RED_D}"/><rect x="20" y="284" width="320" height="12" rx="3" fill="#701009"/>
      ${side}
      <rect x="60" y="128" width="240" height="144" fill="${RED}"/>
      <rect x="60" y="128" width="20" height="144" fill="${RED_D}"/><rect x="280" y="128" width="20" height="144" fill="${RED_D}"/>
      <rect x="100" y="146" width="160" height="126" fill="#5E0B06"/>
      <path d="M30 132 Q180 112 330 132 L312 98 Q180 80 48 98Z" fill="${TEAL}" stroke="${GOLD}" stroke-width="2.5" stroke-linejoin="round"/>
      <g stroke="${TEAL_D}" stroke-width="2">${tiles}</g>
      <path d="M30 132 Q180 112 330 132" fill="none" stroke="${GOLD}" stroke-width="4"/>
      <rect x="56" y="78" width="248" height="12" rx="4" fill="${RED_D}" stroke="${GOLD}" stroke-width="2"/>
      <path d="M58 84c-16 0-20-14-10-18 6-2 10 4 6 8" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/>
      <path d="M302 84c16 0 20-14 10-18-6-2-10 4-6 8" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="180" cy="74" r="7" fill="${GOLD}"/>
      <rect x="128" y="104" width="104" height="22" rx="3" fill="${RED_D}" stroke="${GOLD}" stroke-width="2"/>
      <text x="180" y="120" text-anchor="middle" font-family="Noto Serif, Georgia, serif" font-size="13" font-weight="700" fill="${GOLD}" letter-spacing="2">NẾP VIỆT</text>
    </svg>`;
  }
  function doorPanel(side) {
    let studs = '';
    for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) studs += `<circle cx="${14 + c * 16}" cy="${14 + r * 17}" r="3.6"/>`;
    return `<div class="pc-door ${side}"><svg viewBox="0 0 62 112" preserveAspectRatio="none"><rect width="62" height="112" fill="${RED}"/><rect x="3" y="3" width="56" height="106" fill="none" stroke="${GOLD}" stroke-width="2"/><g fill="${GOLD}">${studs}</g><circle cx="${side === 'l' ? 54 : 8}" cy="62" r="4.5" fill="none" stroke="${GOLD}" stroke-width="2"/></svg></div>`;
  }
  /* Màn hình chào: trời đỏ đô → mây trôi → đèn lồng thả xuống → cổng trồi lên → mở cửa */
  function splash() {
    return `<div class="splash" id="splash" role="img" aria-label="Nếp Việt">
      <div class="sp-sky"></div><div class="sp-warm"></div><div class="sp-waves"></div>
      <div class="sp-clouds">
        ${cloud('', 'left:52%;top:5%;width:34%')}${goldCloud('', 'left:12%;top:16%;width:40%')}${cloud('', 'left:-6%;top:27%;width:30%')}${goldCloud('', 'left:58%;top:36%;width:32%')}${cloud('', 'left:30%;top:46%;width:26%')}
      </div>
      <div class="sp-sparks">${sparkle('left:18%;top:22%;width:14px;--t:2s')}${sparkle('left:72%;top:30%;width:11px;--t:2.6s;--delay:.3s')}${sparkle('left:40%;top:14%;width:9px;--t:1.8s;--delay:.6s')}${sparkle('left:86%;top:12%;width:13px;--t:2.2s;--delay:.2s')}</div>
      ${lanternString(5, 'sp-string', 1.7)}
      <div class="sp-stage">
        ${cloud('sp-gc', 'left:56%;top:-26%;width:30%')}
        <div class="pc-gate">${gate()}
          <div class="pc-inside"><b>Nếp Việt</b><span>Giữ nếp nhà,<br>vững nếp Việt</span></div>
          ${doorPanel('l')}${doorPanel('r')}
          ${lantern('gl', 'left:6%;top:42%;width:9%;--d:2.4s')}${lantern('gl', 'right:6%;top:42%;width:9%;--d:2.8s')}
        </div>
      </div>
      <div class="sp-flowers">${flower('', 'left:-4%;bottom:-3%;width:22%')}${flower('', 'left:14%;bottom:1%;width:11%', '#F7E1CF', '#E9B89A')}${flower('', 'left:30%;bottom:-2%;width:9%', GOLD, '#F7E1CF')}${flower('', 'right:22%;bottom:0;width:12%', '#F7E1CF', '#E9B89A')}${flower('', 'right:-5%;bottom:-4%;width:24%')}</div>
      <button class="sp-skip" type="button" data-skip>Bỏ qua</button>
    </div>`;
  }
  g.ARTKIT = { cloud, goldCloud, lantern, sparkle, flower, lanternString, mastDeco, gate, splash };
})(window);
