/* Nếp Việt — bản web MVP1. Không framework: render theo route (hash), uỷ quyền sự kiện qua data-act. */
(function () {
'use strict';
const L = window.Lunar, S = window.SEED;
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u0111\u0110]/g, 'd').toLowerCase();
const EX = window.EXPLORE;
const H = (id) => S.holidays.find((h) => h.id === id);
const MM = (id) => S.memorials.find((m) => m.id === id);
const P = (id) => S.prayers.find((p) => p.id === id);

/* ---------- Lưu trữ cục bộ (localStorage, có fallback bộ nhớ) ---------- */
const mem = {};
const store = {
  get(k, d) {
    if (k in mem) return mem[k];
    try { const v = localStorage.getItem('nepviet:' + k); if (v != null) return (mem[k] = JSON.parse(v)); } catch (e) {}
    return (mem[k] = typeof d === 'object' && d ? JSON.parse(JSON.stringify(d)) : d);
  },
  set(k, v) { mem[k] = v; try { localStorage.setItem('nepviet:' + k, JSON.stringify(v)); } catch (e) {} },
  wipe() { for (const k in mem) delete mem[k]; try { Object.keys(localStorage).filter((k) => k.startsWith('nepviet:')).forEach((k) => localStorage.removeItem(k)); } catch (e) {} }
};
const DEF_PROFILE = { full_name: '', birth_year: null, before_tet: false, address: '', province: '', address_detail: '', region: null };
const DEF_SETTINGS = { onboarded: false, font: 22, speed: 1, sound: 'off', notif_monthly: true, notif_holiday: true };
const profile = () => Object.assign({}, DEF_PROFILE, store.get('profile', DEF_PROFILE));
const settings = () => Object.assign({}, DEF_SETTINGS, store.get('settings', DEF_SETTINGS));
const saveProfile = (patch) => store.set('profile', Object.assign(profile(), patch));
const saveSettings = (patch) => store.set('settings', Object.assign(settings(), patch));

/* ---------- Ngày tháng ---------- */
const WD = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const now = new Date();
const TODAY = L.jdFromDate(now.getDate(), now.getMonth() + 1, now.getFullYear());
const fromJd = (jd) => { const [d, m, y] = L.jdToDate(jd); return { d, m, y, jd }; };
const lunarOf = (jd) => { const s = fromJd(jd); return L.solar2lunar(s.d, s.m, s.y); };
const pad = (n) => String(n).padStart(2, '0');
const fmtSolar = (jd) => { const s = fromJd(jd); return `${pad(s.d)}/${pad(s.m)}/${s.y}`; };
const weekday = (jd) => WD[(jd + 1) % 7];
const monthName = (m) => L.MONTH_NAMES[m - 1];
const lunarDayWord = (d) => (d === 15 ? 'Rằm' : d <= 10 ? 'mồng ' + d : String(d));
const lunarText = (l) => `ngày ${lunarDayWord(l.day)} tháng ${monthName(l.month)}${l.leap ? ' (nhuận)' : ''}`;
const lunarShort = (l) => `${l.day}/${l.month}${l.leap ? 'N' : ''}`;
const daysWord = (n) => (n === 0 ? 'Hôm nay' : n === 1 ? 'Ngày mai' : `Còn ${n} ngày`);

const occCache = {};
function holidayInLunarYear(h, ly) {
  const key = h.id + ':' + ly;
  if (occCache[key]) return occCache[key];
  let s;
  if (h.term) s = L.solarTermDate(h.term, ly, 4);
  else if (h.special === 'giaothua') s = L.lunar2solar(L.lunarMonthLength(12, ly, false), 12, ly, false);
  else s = L.lunar2solar(h.lunar[0], h.lunar[1], ly, false);
  const jd = L.jdFromDate(s.d, s.m, s.y);
  return (occCache[key] = { jd, lunar: lunarOf(jd) });
}
function nextOcc(h, from = TODAY) {
  const ly = lunarOf(from).year;
  for (let y = ly - 1; y <= ly + 2; y++) { const o = holidayInLunarYear(h, y); if (o.jd >= from) return o; }
}
function nextMonthly(from = TODAY) {
  for (let i = 0; i < 32; i++) { const l = lunarOf(from + i); if (l.day === 1 || l.day === 15) return { jd: from + i, lunar: l }; }
}
function memoNext(m, from = TODAY) {
  const y = fromJd(from).y;
  for (let k = 0; k < 2; k++) { const jd = L.jdFromDate(m.solar[0], m.solar[1], y + k); if (jd >= from) return jd; }
}
function memosOnJd(jd) { const s = fromJd(jd); return S.memorials.filter((m) => m.solar[0] === s.d && m.solar[1] === s.m); }
function nearestHoliday() {
  return S.holidays.map((h) => ({ h, o: nextOcc(h) })).sort((a, b) => a.o.jd - b.o.jd)[0];
}
function holidaysOnJd(jd) {
  return S.holidays.filter((h) => { const o = nextOcc(h, jd); return o && o.jd === jd; });
}

/* ---------- Hồ sơ → biến Auto-fill ---------- */
function canChiOf(p) { return p.birth_year ? L.yearCanChi(p.birth_year - (p.before_tet ? 1 : 0)) : null; }
function varValues(p, dateCtx, wish) {
  const cc = canChiOf(p), ly = dateCtx.lunar.year, name = p.full_name.trim();
  return {
    'HỌ': name ? name.split(/\s+/)[0] : null,
    'NĂM_MỚI': L.yearCanChi(ly + 1),
    'HÀNH_KHIỂN_CŨ': S.HANH_KHIEN[(ly + 8) % 12],
    'HÀNH_KHIỂN_MỚI': S.HANH_KHIEN[(ly + 9) % 12],
    'HỌ_TÊN': p.full_name.trim() || null,
    'TUỔI_CAN_CHI': cc ? `${cc}, sinh năm ${p.birth_year}` : null,
    'ĐỊA_CHỈ': p.address.trim() || null,
    'NGÀY_ÂM_LỊCH': lunarText(dateCtx.lunar),
    'NĂM_ÂM_LỊCH': L.yearCanChi(dateCtx.lunar.year),
    'TÂM_NGUYỆN': (wish || '').trim() || null
  };
}
const FILL_LABEL = { 'HỌ': 'Chạm để điền tên', 'HỌ_TÊN': 'Chạm để điền tên', 'TUỔI_CAN_CHI': 'Chạm để điền năm sinh', 'ĐỊA_CHỈ': 'Chạm để điền địa chỉ' };
const FOCUS_PH = { 'HỌ': '(họ)', 'HỌ_TÊN': '(họ tên)', 'TUỔI_CAN_CHI': '(tuổi)', 'ĐỊA_CHỈ': '(địa chỉ)' };

function renderPrayerText(text, vals, interactive) {
  let h = esc(text);
  h = h.replace(/\{\{(\w+)(?:\|([^}]*))?\}\}/g, (m, k, disp) => {
    const g = S.glossary[k]; const w = disp || (g ? g[0] : k);
    return interactive && g ? `<button type="button" class="gl" data-act="gloss" data-k="${k}">${w}</button>` : w;
  });
  h = h.replace(/\[([^\]\n]+)\]/g, (m, key) => {
    if (!(key in vals)) return m;
    const v = vals[key];
    if (key === 'TÂM_NGUYỆN') {
      if (v) return `<span class="wish">${esc(v)}</span>`;
      return interactive ? `<span class="wish-ph">Phần tâm nguyện của bạn. Viết ở ô bên dưới, hoặc nói tự nhiên theo gợi ý.</span>` : `<span class="ph">(Nói tâm nguyện của bạn)</span>`;
    }
    if (v) return interactive ? `<span class="var">${esc(v)}</span>` : esc(v);
    return interactive ? `<button type="button" class="fill" data-act="fill">${FILL_LABEL[key]}</button>` : `<span class="ph">${FOCUS_PH[key]}</span>`;
  });
  return h.split(/\n\n+/).map((para) => `<p>${para.replace(/\n/g, '<br>')}</p>`).join('');
}

/* ---------- Icon ---------- */
const I = {
  back: '<path d="M15 18l-6-6 6-6"/>',
  today: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="12" cy="15" r="1.6"/>',
  book: '<path d="M12 6.5c-2-1.6-4.8-2-8-1.7v13.4c3.2-.3 6 .1 8 1.7 2-1.6 4.8-2 8-1.7V4.8c-3.2-.3-6 .1-8 1.7z"/><path d="M12 6.5v13.4"/>',
  lantern: '<path d="M12 2v2.5M9 4.5h6M12 19.5V22"/><path d="M8 7c-2.5 2.6-2.5 7.4 0 10M16 7c2.5 2.6 2.5 7.4 0 10"/><path d="M7.5 7h9M7.5 17h9"/><path d="M12 7c-1 2.6-1 7.4 0 10"/>',
  user: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.3-3.6 4.2-5.3 7.5-5.3s6.2 1.7 7.5 5.3"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
  incense: '<path d="M8 21h8M9.5 21l.5-4h4l.5 4"/><path d="M12 17V8"/><path d="M12 6c-1.2-1.2-1.2-2.4 0-3.5 1.2 1.1 1.2 2.3 0 3.5z"/>',
  temple: '<path d="M3 10.5L12 4l9 6.5"/><path d="M5 10v9.5h14V10"/><path d="M2.5 10.5h19"/><path d="M10 19.5V15h4v4.5"/>',
  list: '<path d="M9 7h11M9 12h11M9 17h11"/><path d="M4 7l1 1 2-2M4 12l1 1 2-2M4 17l1 1 2-2"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z"/>',
  pause: '<path d="M7.5 5h3v14h-3zM13.5 5h3v14h-3z"/>',
  replay: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4 4.5v4h4"/>',
  chevL: '<path d="M14.5 6l-6 6 6 6"/>', chevR: '<path d="M9.5 6l6 6-6 6"/>',
  compass: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  bookmark: '<path d="M7 4h10v16l-5-3.5L7 20z"/>',
  timer: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.5 1.5M10 2.5h4"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><rect x="9.6" y="9.6" width="4.8" height="4.8" rx=".6"/>',
  gate: '<path d="M3 7.5h18M4.5 4.5h15M6.5 7.5V20M17.5 7.5V20M6.5 11.5h11M10 20v-4.5h4V20"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
  bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>'
};
const ic = (n, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

/* ---------- Dải đầu trang (masthead) với hoa văn pháo hoa ---------- */
function burst(cx, cy, r, n) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const t = i * 2 * Math.PI / n, c = Math.cos(t), si = Math.sin(t);
    s += `<line x1="${(cx + c * r * 0.3).toFixed(1)}" y1="${(cy + si * r * 0.3).toFixed(1)}" x2="${(cx + c * r).toFixed(1)}" y2="${(cy + si * r).toFixed(1)}"/>`;
    s += `<circle cx="${(cx + c * r * 1.1).toFixed(1)}" cy="${(cy + si * r * 1.1).toFixed(1)}" r="1.3" fill="currentColor" stroke="none"/>`;
  }
  return s + `<circle cx="${cx}" cy="${cy}" r="${(r * 0.18).toFixed(1)}"/><circle cx="${cx}" cy="${cy}" r="${(r * 1.28).toFixed(1)}" stroke-dasharray="2 4"/>`;
}
const ART = window.ARTKIT.mastDeco();
const MINI = `<svg class="thumb-art" viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width=".8">${burst(54, 10, 18, 18)}${burst(6, 60, 14, 16)}</g></svg>`;
function mast({ eyebrow = '', title = '', back = '', action = '', extra = '' }) {
  return `<header class="mast">${ART}
    <div class="mast-row">${back ? `<button class="mast-btn" data-act="go" data-to="${back}" aria-label="Quay lại">${ic('back')}</button>` : ''}<span class="mast-eyebrow">${eyebrow}</span>${action}</div>
    ${title ? `<h1 class="mast-title">${title}</h1>` : ''}${extra}</header>`;
}
const himg = (id, cls = '') => `<img class="${cls}" src="img/${id}.jpg" alt="" width="720" height="540" loading="lazy" decoding="async">`;
const LOC_ICON = { gia_tien: 'incense', than_tai: 'coin', chua: 'temple', den_phu: 'gate' };

/* ---------- Trạng thái UI ---------- */
const ui = { calMode: 'month', selJd: TODAY, calY: null, calM: null, q: '', loc: 'all', pur: 'all', favOnly: false, mode: {}, hTab: {}, openInfo: {}, resetAsk: null, useToday: {}, wipeAsk: false };

/* ---------- Router ---------- */
const TABS = ['today', 'prayers', 'explore', 'holidays', 'profile'];
function parseRoute() {
  const h = (location.hash || '').replace(/^#/, '');
  let m;
  if ((m = h.match(/^(prayer|focus)-(p\d+)(?:-at-([a-z-]+))?$/)) && P(m[2])) return { name: m[1], id: m[2], ctx: m[3] && H(m[3]) ? m[3] : null };
  if ((m = h.match(/^holiday-([a-z-]+)$/)) && H(m[1])) return { name: 'holiday', id: m[1] };
  if ((m = h.match(/^day-([a-z-]+)$/)) && MM(m[1])) return { name: 'memo', id: m[1] };
  if ((m = h.match(/^article-([a-z-]+)$/)) && EX.articles.find((x) => x.id === m[1])) return { name: 'article', id: m[1] };
  if (h === 'quiz') return { name: 'quiz' };
  if (h === 'gieo-que') return { name: 'fortune' };
  if ((m = h.match(/^ket-qua-(f[a-z0-9]+)$/))) return { name: 'fresult', id: m[1] };
  if (h === 'hop-thoi-gian') return { name: 'capsule' };
  if (h === 'tam-nguyen-moi') return { name: 'wishnew' };
  if ((m = h.match(/^tam-nguyen-(w[a-z0-9]+)$/))) return { name: 'wish', id: m[1] };
  if (TABS.includes(h)) return { name: h };
  return { name: 'today' };
}
function go(hash) { if (location.hash.replace('#', '') === hash) render(); else location.hash = hash; }
/* Các khối nội dung trồi lên lần lượt như lớp giấy được đặt xuống */
function stagger() {
  if (REDUCED) return;
  const v = document.querySelector('.view'); if (!v) return;
  v.classList.remove('stagger'); void v.offsetWidth; v.classList.add('stagger');
  setTimeout(() => v.classList.remove('stagger'), 1100);
}
/* Màn hình chào: chạy một lần mỗi phiên */
function playSplash() {
  let seen = false; try { seen = sessionStorage.getItem('nepviet:splash') === '1'; sessionStorage.setItem('nepviet:splash', '1'); } catch (e) {}
  if (REDUCED || seen) return;
  const wrap = document.createElement('div'); wrap.innerHTML = window.ARTKIT.splash();
  const sp = wrap.firstElementChild; document.body.appendChild(sp);
  let done = false;
  const end = () => { if (done) return; done = true; sp.classList.add('out'); setTimeout(() => sp.remove(), 520); stagger(); };
  sp.querySelector('[data-skip]').addEventListener('click', end);
  setTimeout(end, 5200);
}
/* Chuyển trang mượt: đi sâu → trượt sang trái, quay lại → trượt sang phải, đổi tab → mờ dần */
const REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const depthOf = (r) => (r.name === 'focus' ? 2 : r.name === 'prayer' || r.name === 'holiday' || r.name === 'memo' || r.name === 'article' || r.name === 'quiz' || r.name === 'fortune' || r.name === 'capsule' ? 1 : r.name === 'fresult' || r.name === 'wishnew' || r.name === 'wish' ? 2 : 0);
let prevDepth = depthOf(parseRoute());
function navigate() {
  const r = parseRoute(), d = settings().onboarded ? depthOf(r) : 0;
  const dir = d > prevDepth ? 'fwd' : d < prevDepth ? 'back' : 'tab';
  prevDepth = d;
  const run = () => { render(); window.scrollTo(0, 0); stagger(); };
  if (REDUCED) return run();
  document.documentElement.dataset.nav = dir;
  if (document.startViewTransition) {
    const t = document.startViewTransition(run);
    t.finished.finally(() => { delete document.documentElement.dataset.nav; });
  } else {
    run();
    const v = document.querySelector('.view, .focus');
    if (v) { v.classList.add('enter-' + dir); v.addEventListener('animationend', () => v.classList.remove('enter-' + dir), { once: true }); }
  }
}
window.addEventListener('hashchange', navigate);

function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
}

/* ---------- Bố cục chung ---------- */
function navHtml(active) {
  const items = [['today', 'today', 'Hôm nay'], ['prayers', 'book', 'Văn khấn'], ['explore', 'compass', 'Khám phá'], ['holidays', 'lantern', 'Lễ Tết'], ['profile', 'user', 'Cá nhân']];
  return `<nav class="nav" aria-label="Điều hướng chính">${items.map(([r, i, t]) => `<button type="button" data-act="go" data-to="${r}" ${active === r ? 'aria-current="page"' : ''}>${ic(i)}${t}</button>`).join('')}</nav>`;
}
function topbar(title, back, extra = '') {
  return `<header class="top">${back ? `<button class="icon-btn" data-act="go" data-to="${back}" aria-label="Quay lại">${ic('back')}</button>` : ''}<h1>${title}</h1>${extra}</header>`;
}

/* ================= SCR-01 Onboarding ================= */
const YEARS = []; for (let y = 1940; y <= 2015; y++) YEARS.push(y);
/* Tỉnh/thành (34 đơn vị sau sắp xếp 2025), nhóm theo vùng văn hóa để tự gợi ý vùng miền */
const PROVINCES = {
  N: ['Hà Nội', 'Hải Phòng', 'Quảng Ninh', 'Bắc Ninh', 'Hưng Yên', 'Ninh Bình', 'Phú Thọ', 'Thái Nguyên', 'Tuyên Quang', 'Lào Cai', 'Lạng Sơn', 'Cao Bằng', 'Sơn La', 'Điện Biên', 'Lai Châu'],
  C: ['Thanh Hóa', 'Nghệ An', 'Hà Tĩnh', 'Quảng Trị', 'Huế', 'Đà Nẵng', 'Quảng Ngãi', 'Gia Lai', 'Khánh Hòa', 'Đắk Lắk', 'Lâm Đồng'],
  S: ['TP. Hồ Chí Minh', 'Đồng Nai', 'Tây Ninh', 'Cần Thơ', 'Vĩnh Long', 'Đồng Tháp', 'An Giang', 'Cà Mau']
};
const PROV_REGION = {}; for (const r in PROVINCES) PROVINCES[r].forEach((p) => (PROV_REGION[p] = r));
const YEAR_MIN = 1940, YEAR_MAX = 2015;
const drafts = {};
function draftFrom(p) {
  const split = p.province || p.address_detail;
  return { full_name: p.full_name || '', birth_year: p.birth_year || null, year_text: p.birth_year ? String(p.birth_year) : '', before_tet: !!p.before_tet,
    province: p.province || '', address_detail: split ? (p.address_detail || '') : (p.address || ''), region: p.region || 'N', autoRegion: false };
}
const composeAddr = (d) => [d.address_detail.trim(), d.province].filter(Boolean).join(', ');
const yearValid = (y) => y >= YEAR_MIN && y <= YEAR_MAX;
function draftToProfile(d) {
  return { full_name: d.full_name.trim().replace(/\s+/g, ' '), birth_year: yearValid(d.birth_year) ? d.birth_year : null, before_tet: d.before_tet,
    province: d.province, address_detail: d.address_detail.trim(), address: composeAddr(d), region: d.region };
}
function titleCase(s) { return s.replace(/\s+/g, ' ').trim().split(' ').map((w) => w ? w.charAt(0).toLocaleUpperCase('vi') + w.slice(1).toLocaleLowerCase('vi') : w).join(' '); }
function tetOf(y) { const s = L.lunar2solar(1, 1, y, false); return `${pad(s.d)}/${pad(s.m)}/${s.y}`; }

function pfFields(ns, d, opts = {}) {
  const yv = d.year_text;
  return `<div class="pf" data-pf="${ns}">
    <div class="field"><label for="${ns}-name">Họ và tên</label>
      <input class="input" id="${ns}-name" data-ns="${ns}" maxlength="50" autocomplete="name" autocapitalize="words" enterkeyhint="next" placeholder="Ví dụ: Nguyễn Minh Anh" value="${esc(d.full_name)}">
      <p class="field-note" id="${ns}-name-note"></p></div>
    <div class="field"><label for="${ns}-year">Năm sinh (dương lịch)</label>
      <div class="year-field">
        <button type="button" class="step" data-act="yr" data-ns="${ns}" data-d="-1" aria-label="Giảm 1 năm">−</button>
        <input class="input" id="${ns}-year" data-ns="${ns}" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="bday-year" enterkeyhint="next" placeholder="1998" value="${esc(yv)}" aria-describedby="${ns}-year-note">
        <button type="button" class="step" data-act="yr" data-ns="${ns}" data-d="1" aria-label="Tăng 1 năm">+</button>
        <span class="cc-badge" id="${ns}-cc" aria-live="polite"></span>
      </div>
      <p class="field-note" id="${ns}-year-note"></p>
      <label class="switch-row" for="${ns}-btet"><span><b>Sinh trước Tết năm đó</b><small id="${ns}-tet-note">Người sinh trước mùng 1 Tết thuộc năm Can Chi trước.</small></span>
        <span class="switch"><input type="checkbox" role="switch" id="${ns}-btet" data-ns="${ns}" ${d.before_tet ? 'checked' : ''}><i></i></span></label>
    </div>
    <div class="field"><label for="${ns}-prov">Tỉnh / Thành phố</label>
      <div class="select-wrap"><select class="input" id="${ns}-prov" data-ns="${ns}" autocomplete="address-level1"><option value="">Chọn tỉnh/thành</option>
        ${Object.entries(PROVINCES).map(([r, list]) => `<optgroup label="${S.REGIONS[r]}">${list.map((p) => `<option ${d.province === p ? 'selected' : ''}>${p}</option>`).join('')}</optgroup>`).join('')}
      </select>${ic('chevR', 'sel-chev')}</div></div>
    <div class="field"><label for="${ns}-detail">Địa chỉ cụ thể</label>
      <input class="input" id="${ns}-detail" data-ns="${ns}" maxlength="120" autocomplete="street-address" enterkeyhint="done" placeholder="Số nhà, đường, phường/xã" value="${esc(d.address_detail)}"></div>
    ${opts.region ? `<div class="field"><span class="lbl">Vùng miền văn hóa</span>${regionCards(d.region, 'rg', ns)}<p class="field-note" id="${ns}-rg-note"></p></div>` : ''}
    <div class="pf-preview"><span class="eyebrow red">Bài khấn sẽ đọc</span><p id="${ns}-preview"></p><span class="pf-progress" id="${ns}-progress"></span></div>
  </div>`;
}
function readPf(ns) {
  const d = drafts[ns]; if (!d) return;
  d.full_name = $(`#${ns}-name`).value;
  d.year_text = $(`#${ns}-year`).value.replace(/\D/g, '').slice(0, 4);
  if ($(`#${ns}-year`).value !== d.year_text) $(`#${ns}-year`).value = d.year_text;
  d.birth_year = d.year_text.length === 4 ? +d.year_text : null;
  d.before_tet = $(`#${ns}-btet`).checked;
  const prov = $(`#${ns}-prov`).value;
  if (prov !== d.province) { d.province = prov; if (PROV_REGION[prov] && $(`#${ns}-rg-note`)) { d.region = PROV_REGION[prov]; d.autoRegion = true; } }
  d.address_detail = $(`#${ns}-detail`).value;
}
function refreshPf(ns) {
  const d = drafts[ns]; if (!d) return;
  const y = d.birth_year, ok = yearValid(y);
  const cc = ok ? L.yearCanChi(y - (d.before_tet ? 1 : 0)) : '';
  $(`#${ns}-cc`).textContent = cc ? 'Tuổi ' + cc : '';
  $(`#${ns}-cc`).hidden = !cc;
  const yInput = $(`#${ns}-year`), note = $(`#${ns}-year-note`);
  const bad = d.year_text.length === 4 && !ok;
  yInput.setAttribute('aria-invalid', bad);
  note.className = 'field-note' + (bad ? ' err' : '');
  note.textContent = bad ? `Năm sinh cần trong khoảng ${YEAR_MIN}–${YEAR_MAX}.` : d.year_text && d.year_text.length < 4 ? 'Nhập đủ 4 chữ số.' : '';
  $(`#${ns}-tet-note`).textContent = ok ? `Tết năm ${y} là ngày ${tetOf(y)}. Sinh trước ngày này thì bật, tuổi sẽ là ${L.yearCanChi(y - 1)}.` : 'Người sinh trước mùng 1 Tết thuộc năm Can Chi trước.';
  const ho = d.full_name.trim().split(/\s+/)[0];
  $(`#${ns}-name-note`).textContent = d.full_name.trim().split(/\s+/).length > 1 ? `Họ “${ho}” dùng cho câu “Tiên linh nội ngoại họ ${ho}”.` : '';
  const rg = $(`#${ns}-rg-note`);
  if (rg) {
    document.querySelectorAll(`[data-act="rg"][data-ns="${ns}"]`).forEach((b) => b.setAttribute('aria-checked', b.dataset.r === d.region));
    rg.textContent = d.autoRegion && d.province ? `Đã tự chọn ${S.REGIONS[d.region]} theo ${d.province}. Bạn vẫn đổi được.` : 'Dùng để lọc phong tục và lễ vật theo vùng.';
  }
  const v = (x) => x ? `<b>${esc(x)}</b>` : '<span class="ph">……</span>';
  const addr = composeAddr(d);
  $(`#${ns}-preview`).innerHTML = `Tín chủ con là: ${v(titleCase(d.full_name))}, tuổi ${v(cc ? `${cc}, sinh năm ${y}` : '')}.<br>Ngụ tại: ${v(addr)}.`;
  const n = [d.full_name.trim(), cc, addr].filter(Boolean).length;
  $(`#${ns}-progress`).textContent = n === 3 ? 'Đã đủ thông tin để tự điền' : `Đã có ${n}/3 thông tin`;
  $(`#${ns}-progress`).classList.toggle('done', n === 3);
}
function initPf(ns, p) { drafts[ns] = draftFrom(p); refreshPf(ns); }

function viewOnboarding() {
  drafts.ob = draftFrom(profile());
  return `<div class="view no-nav">
    ${mast({ eyebrow: 'Nếp Việt · Bước đầu', title: 'Thiết lập<br>hồ sơ tín chủ', action: '<button class="mast-chip" data-act="ob-skip">Bỏ qua</button>', extra: '<p class="mast-sub">Điền một lần, app tự điền vào mọi bài khấn. Thông tin chỉ lưu trên thiết bị của bạn.</p>' })}
    <form id="ob-form" novalidate>
      ${pfFields('ob', drafts.ob, { region: true })}
      <button class="btn primary wide" type="submit">Hoàn tất</button>
      <p class="hint" style="text-align:center">Bạn có thể bỏ trống và điền sau trong mục Cá nhân.</p>
    </form></div>`;
}
function regionCards(cur, act, ns = '') {
  const sub = { N: 'Hà Nội, Bắc Bộ', C: 'Huế, Đà Nẵng…', S: 'TP.HCM, Nam Bộ' };
  return `<div class="regions" role="radiogroup">${Object.entries(S.REGIONS).map(([k, v]) => `<button type="button" role="radio" aria-checked="${cur === k}" data-act="${act}" data-ns="${ns}" data-r="${k}">${v}<small>${sub[k]}</small></button>`).join('')}</div>`;
}
function brandMark() {
  return `<svg class="brand-mark" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="var(--son)"/><circle cx="20" cy="20" r="12.5" fill="none" stroke="var(--nghe)" stroke-width="1.5"/><path d="M20 30V17" stroke="var(--on-son)" stroke-width="1.8" stroke-linecap="round"/><path d="M20 14.5c-1.4-1.4-1.4-2.9 0-4.3 1.4 1.4 1.4 2.9 0 4.3z" fill="var(--nghe)"/></svg>`;
}

/* ================= SCR-02 Hôm nay ================= */
function reminderEvents(fromJd, days) {
  const st = settings(), out = [];
  for (let i = 0; i <= days; i++) {
    const jd = fromJd + i, l = lunarOf(jd);
    if (st.notif_monthly && (l.day === 1 || l.day === 15)) out.push({ jd, remindJd: jd - 1, title: l.day === 15 ? `Rằm tháng ${monthName(l.month)}` : `Mùng 1 tháng ${monthName(l.month)}`, to: 'prayer-p01', kind: 'monthly' });
    if (st.notif_holiday) holidaysOnJd(jd).forEach((h) => out.push({ jd, remindJd: jd - 3, title: h.name, to: 'holiday-' + h.id, kind: 'holiday' }));
  }
  return out;
}
function dueReminder() {
  const hr = now.getHours();
  const ev = reminderEvents(TODAY, 3).filter((e) => (e.remindJd < TODAY || (e.remindJd === TODAY && hr >= 8)) && e.jd >= TODAY);
  return ev.sort((a, b) => a.jd - b.jd)[0];
}
/* ---------- Lịch bloc (lịch xé) ---------- */
const NEN = ['Gọi điện hỏi thăm ông bà', 'Ăn bữa cơm đủ mặt cả nhà', 'Lau dọn bàn thờ cho gọn gàng', 'Đọc vài trang sách', 'Đi bộ ba mươi phút', 'Viết ra ba điều biết ơn', 'Cắm một bình hoa tươi', 'Trả lại món đồ đã mượn', 'Rủ bạn cũ đi uống trà', 'Dạy trẻ nhỏ một câu ca dao', 'Nấu một món ăn quê nhà', 'Ngủ sớm hơn thường lệ', 'Sắp xếp lại góc làm việc', 'Nói lời cảm ơn với người bên cạnh', 'Ghé thăm hàng xóm lớn tuổi', 'Tiết kiệm một khoản nhỏ'];
const KY = ['Nói lời nặng nề khi nóng giận', 'Thức quá khuya', 'Mua sắm theo cảm hứng', 'Hứa điều không làm được', 'Bỏ bữa sáng', 'Lướt điện thoại trong bữa cơm', 'Xả rác nơi công cộng', 'Vay mượn để chạy theo may rủi', 'Cãi nhau với người thân', 'Để dành việc hôm nay sang mai', 'Nói xấu sau lưng người khác', 'Đốt vàng mã quá nhiều'];
const PROVERBS = [['Uống nước nhớ nguồn.', 'Tục ngữ'], ['Ăn quả nhớ kẻ trồng cây.', 'Tục ngữ'], ['Công cha như núi Thái Sơn,\nNghĩa mẹ như nước trong nguồn chảy ra.', 'Ca dao'], ['Một cây làm chẳng nên non,\nBa cây chụm lại nên hòn núi cao.', 'Ca dao'], ['Lá lành đùm lá rách.', 'Tục ngữ'], ['Bầu ơi thương lấy bí cùng,\nTuy rằng khác giống nhưng chung một giàn.', 'Ca dao'], ['Có công mài sắt, có ngày nên kim.', 'Tục ngữ'], ['Tốt gỗ hơn tốt nước sơn.', 'Tục ngữ'], ['Học ăn, học nói, học gói, học mở.', 'Tục ngữ'], ['Một con ngựa đau, cả tàu bỏ cỏ.', 'Tục ngữ'], ['Gần mực thì đen, gần đèn thì sáng.', 'Tục ngữ'], ['Không thầy đố mày làm nên.', 'Tục ngữ'], ['Chim có tổ, người có tông.', 'Tục ngữ'], ['Anh em như thể chân tay,\nRách lành đùm bọc, dở hay đỡ đần.', 'Ca dao'], ['Lời nói chẳng mất tiền mua,\nLựa lời mà nói cho vừa lòng nhau.', 'Ca dao'], ['Ăn cây nào rào cây ấy.', 'Tục ngữ'], ['Thương người như thể thương thân.', 'Tục ngữ'], ['Đói cho sạch, rách cho thơm.', 'Tục ngữ'], ['Một miếng khi đói bằng một gói khi no.', 'Tục ngữ'], ['Nước chảy đá mòn.', 'Tục ngữ'], ['Ai ơi bưng bát cơm đầy,\nDẻo thơm một hạt đắng cay muôn phần.', 'Ca dao'], ['Đi một ngày đàng, học một sàng khôn.', 'Tục ngữ'], ['Kính lão đắc thọ.', 'Tục ngữ'], ['Con có cha như nhà có nóc.', 'Tục ngữ']];
const pickBy = (arr, jd, salt) => arr[((jd * 2654435761 + salt * 97) >>> 0) % arr.length];
function blocAdvice(jd, l) {
  const h = holidaysOnJd(jd)[0], m = memosOnJd(jd)[0];
  if (h) return { nen: `Chuẩn bị ${h.name}, xem checklist sắm lễ`, ky: h.taboos[0][0], to: 'holiday-' + h.id };
  if (l.day === 1 || l.day === 15) return { nen: 'Thắp hương gia tiên, dâng hoa quả', ky: 'Nói lời không hay, nóng giận trong ngày ' + (l.day === 1 ? 'mùng Một' : 'Rằm'), to: 'prayer-p01' };
  if (m) return { nen: m.tip || m.activities[0], ky: pickBy(KY, jd, 2), to: 'day-' + m.id };
  return { nen: pickBy(NEN, jd, 1), ky: pickBy(KY, jd, 2) };
}
function blocQuote(jd) {
  const h = holidaysOnJd(jd)[0];
  if (h && h.verses) return h.verses[0];
  return pickBy(PROVERBS, jd, 3);
}
const ORN = `<svg class="orn" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 22V8a6 6 0 0 1 6-6h14M6 22V10a4 4 0 0 1 4-4h12M10 14a2 2 0 1 1 2 2" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>`;
const SCROLL = `<svg class="scroll" viewBox="0 0 40 16" aria-hidden="true"><path d="M38 8H16c-4 0-6-6-10-3s0 7 3 5-1-4-3-2" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`;
const BRANCH = `<svg class="branch" viewBox="0 0 80 90" aria-hidden="true"><path d="M0 70c20-6 34-18 42-36M24 60c8-2 16-8 20-16M30 54c-2-10 0-18 6-24" fill="none" stroke="#C99B6D" stroke-width="3" stroke-linecap="round"/><g fill="#EBC9A0" stroke="#C99B6D" stroke-width="1.2">${[[42, 32, 8], [36, 28, 5], [46, 42, 6], [24, 58, 6], [32, 52, 5], [16, 64, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g><g fill="#C8281E">${[[42, 32], [24, 58], [46, 42]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8"/>`).join('')}</g><path d="M8 84h34M14 78h22" stroke="#E6CFAE" stroke-width="3" stroke-linecap="round"/></svg>`;
function blocSheet(jd) {
  const s = fromJd(jd), l = lunarOf(jd), god = L.dayGod(jd, l.month), q = blocQuote(jd);
  const chi = L.CHI[(l.year + 8) % 12];
  return `<article class="bloc-sheet" data-act="cal-open" role="button" tabindex="0" aria-label="Tờ lịch ${weekday(jd)} ${fmtSolar(jd)}">
    <div class="bloc-frame">${ORN}${ORN}${ORN}${ORN}
      <div class="bloc-top"><span class="plq">Tháng ${s.m}</span><span class="bloc-year">${SCROLL}<b>${s.y}</b>${SCROLL}</span><span class="plq">Năm ${L.yearCanChi(l.year)}</span></div>
      <div class="bloc-main">
        ${BRANCH}
        <span class="bloc-num${(jd + 1) % 7 === 0 ? ' sun' : ''}">${s.d}</span>
        <div class="bloc-lunar"><span class="lb">Âm lịch</span><b>${l.day}</b><span>tháng ${monthName(l.month)}${l.leap ? ' nhuận' : ''}</span><span class="seal" title="Năm con ${L.ANIMALS[(l.year + 8) % 12]}">${chi}</span><small>năm ${L.ANIMALS[(l.year + 8) % 12]}</small></div>
      </div>
      <div class="bloc-mid"><span class="plq">Tiết ${L.solarTerm(jd)}</span><span class="bloc-cc">Ngày ${L.dayCanChi(jd)}<br><small>Tháng ${L.monthCanChi(l.month, l.year)}</small></span><span class="plq">${weekday(jd)}</span></div>
      <span class="bloc-open">${ic('today')} Chạm để xem lịch tháng</span>
      <p class="bloc-god"><b class="${god.good ? 'good' : ''}">${god.good ? 'Ngày Hoàng đạo' : 'Ngày Hắc đạo'}</b> · ${god.name} <span>(quan niệm dân gian)</span></p>
      <details class="bloc-quote" ${ui.quoteOpen ? 'open' : ''}><summary><span>〔 ${esc(q[1])} hôm nay 〕</span><span class="q-hint">${ui.quoteOpen ? 'Thu gọn' : 'Chạm để đọc'}</span></summary><blockquote>${esc(q[0]).replace(/\n/g, '<br>')}</blockquote></details>
    </div>
  </article>`;
}
/* Đổi ngày trên lịch bloc: tờ cũ xé rơi (đi tới) hoặc tờ mới hạ xuống (lùi lại) */
function blocGo(newJd, extra) {
  const oldSheet = document.querySelector('.bloc-sheet'), oldJd = ui.selJd;
  ui.selJd = newJd; if (extra) extra();
  const clone = oldSheet && !REDUCED && newJd !== oldJd ? oldSheet.cloneNode(true) : null;
  rerenderKeepScroll();
  if (!clone) return;
  const bloc = $('#bloc'), fresh = bloc && bloc.querySelector('.bloc-sheet'); if (!bloc || !fresh) return;
  if (newJd > oldJd) {
    clone.classList.add('tearing'); bloc.appendChild(clone);
    clone.addEventListener('animationend', () => clone.remove(), { once: true });
  } else {
    fresh.classList.add('dropping'); fresh.addEventListener('animationend', () => fresh.classList.remove('dropping'), { once: true });
  }
}
document.addEventListener('toggle', (e) => {
  if (!e.target.classList || !e.target.classList.contains('bloc-quote')) return;
  ui.quoteOpen = e.target.open; const h = e.target.querySelector('.q-hint'); if (h) h.textContent = ui.quoteOpen ? 'Thu gọn' : 'Chạm để đọc';
}, true);
let swipeX = null, lastSwipe = 0;
document.addEventListener('pointerdown', (e) => { if (e.target.closest('.bloc-sheet') && !e.target.closest('button')) swipeX = [e.clientX, e.clientY]; });
document.addEventListener('pointerup', (e) => {
  if (!swipeX) return; const dx = e.clientX - swipeX[0], dy = e.clientY - swipeX[1]; swipeX = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) lastSwipe = Date.now();
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) blocGo(ui.selJd + (dx < 0 ? 1 : -1), () => { ui.calY = ui.calM = null; });
});
function viewToday() {
  const p = profile(), sel = ui.selJd, s = fromJd(sel), l = lunarOf(sel);
  const near = nearestHoliday(), dn = near.o.jd - TODAY;
  const rem = dueReminder();
  const greet = p.full_name ? `Chào ${esc(p.full_name.trim().split(/\s+/).pop())}` : 'Lịch vạn niên';
  const hols = holidaysOnJd(sel);
  return `<header class="mast">${ART}
    <div class="mast-row"><span class="mast-eyebrow">${greet} · ${weekday(TODAY)}, ${fmtSolar(TODAY)}</span></div>
    <h1 class="mast-title home-title">Giữ nếp nhà, vững nếp Việt.</h1>
  <div class="bloc" id="bloc"><span class="bloc-ring l"></span><span class="bloc-ring r"></span>${blocSheet(sel)}</div></header>
  ${rem ? `<button class="banner remind" data-act="go" data-to="${rem.to}"><span class="bi">${ic('bell')}</span><span class="txt"><strong>${rem.jd === TODAY ? 'Hôm nay' : rem.jd === TODAY + 1 ? 'Ngày mai' : weekday(rem.jd) + ' này'} là ${esc(rem.title)}</strong><span>${fmtSolar(rem.jd)} · Chạm để chuẩn bị</span></span></button>` : ''}
  <section class="hfeat-wrap"><div class="section-title"><h2>Dịp lễ sắp tới</h2><button class="linkbtn" data-act="go" data-to="holidays">Xem tất cả</button></div>
  <button class="card hfeat" data-act="go" data-to="holiday-${near.h.id}">${himg(near.h.id)}
    <span class="hf-body"><span class="eyebrow red">${lunarText(near.o.lunar).replace(/^ngày /, '')} · ${weekday(near.o.jd)}, ${fmtSolar(near.o.jd)}</span>
    <strong>${esc(near.h.name)}</strong>
    <span class="hf-row"><span>${esc(near.h.tagline)}</span><b>${daysWord(dn)}</b></span></span>
  </button></section>
  ${homeEngage()}
  <section class="card quick" aria-label="Truy cập nhanh">
    <button data-act="go" data-to="prayer-p01"><span class="qi">${ic('incense')}</span><span>Rằm, Mùng 1</span></button>
    <button data-act="go" data-to="prayer-p04"><span class="qi">${ic('temple')}</span><span>Đi chùa</span></button>
    <button data-act="tet-checklist"><span class="qi">${ic('list')}</span><span>Checklist Tết</span></button>
  </section>
`;
}
function calCell(jd, m) {
  const s = fromJd(jd), l = lunarOf(jd), hol = holidaysOnJd(jd).length;
  const cls = ['cday', m && s.m !== m && 'out', (jd + 1) % 7 === 0 && 'sun', (l.day === 15 || l.day === 1) && 'moon', hol && 'hol', !hol && memosOnJd(jd).length && 'memo', jd === TODAY && 'today', jd === ui.selJd && 'sel'].filter(Boolean).join(' ');
  const lt = l.day === 1 ? `1/${l.month}` : l.day === 15 ? 'Rằm' : l.day;
  return `<button class="${cls}" data-act="cal-day" data-jd="${jd}" aria-label="${weekday(jd)} ${s.d}/${s.m}, âm ${l.day}/${l.month}" ${jd === ui.selJd ? 'aria-pressed="true"' : ''}>${m ? '' : `<span class="w">${['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][(jd + 1) % 7]}</span>`}<span class="s">${s.d}</span><span class="l">${lt}</span></button>`;
}
function calendar() {
  const selJ = ui.selJd, sel = fromJd(selJ), l = lunarOf(selJ), month = ui.calMode === 'month';
  const y = ui.calY ?? sel.y, m = ui.calM ?? sel.m;
  let grid = '', title;
  if (month) {
    const first = L.jdFromDate(1, m, y), start = first - (((first + 1) % 7 + 6) % 7);
    const cells = [];
    for (let i = 0; i < 42; i++) { const jd = start + i; if (i >= 35 && fromJd(jd).m !== m) break; cells.push(calCell(jd, m)); }
    grid = `<div class="cal-grid">${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d, i) => `<span class="wd ${i === 6 ? 'sun' : ''}">${d}</span>`).join('')}${cells.join('')}</div>`;
    title = `Tháng ${m}, ${y}`;
  } else {
    const start = selJ - (((selJ + 1) % 7 + 6) % 7), cells = [];
    for (let i = 0; i < 7; i++) cells.push(calCell(start + i, 0));
    grid = `<div class="cal-week">${cells.join('')}</div>`;
    title = `Tháng ${sel.m}, ${sel.y}`;
  }
  const good = L.gioHoangDao(selJ), nowIdx = selJ === TODAY ? Math.floor(((now.getHours() + 1) % 24) / 2) : -1;
  const hols = holidaysOnJd(selJ), memos = memosOnJd(selJ);
  const note = (hols.length ? hols.map((h) => `<button class="cal-note" data-act="go" data-to="holiday-${h.id}">${esc(h.name)} ${ic('chevR')}</button>`).join('') : l.day === 15 || l.day === 1 ? `<button class="cal-note" data-act="go" data-to="prayer-p01">${l.day === 15 ? 'Ngày Rằm' : 'Mùng 1'} · Xem văn khấn ${ic('chevR')}</button>` : '')
    + memos.map((m) => `<button class="cal-note memo" data-act="go" data-to="day-${m.id}">${esc(m.name)} ${ic('chevR')}</button>`).join('');
  return `<section class="card cal" aria-label="Lịch vạn niên">
    <div class="cal-head">
      <div class="cal-title"><strong>${title}</strong><span>Tháng ${monthName(l.month)}${l.leap ? ' nhuận' : ''} âm lịch · ${L.yearCanChi(l.year)}</span></div>
      <div class="cal-ctl"><button class="icon-btn sm" data-act="cal-nav" data-d="-1" aria-label="${month ? 'Tháng trước' : 'Tuần trước'}">${ic('chevL')}</button><button class="icon-btn sm" data-act="cal-nav" data-d="1" aria-label="${month ? 'Tháng sau' : 'Tuần sau'}">${ic('chevR')}</button></div>
    </div>
    ${grid}
    <div class="cal-foot">
      <button class="linkbtn" data-act="cal-mode">${month ? 'Thu gọn theo tuần' : 'Xem cả tháng'}</button>
      ${selJ !== TODAY ? `<button class="linkbtn" data-act="cal-today">Về hôm nay</button>` : ''}
    </div>
    ${note ? `<div class="cal-notes">${note}</div>` : ''}
    <div class="hd-row"><span class="hd-lbl">Giờ Hoàng đạo</span><div class="hd-chips">${good.map((g) => { const now_ = L.CHI.indexOf(g.chi) === nowIdx; return `<span class="hd-chip${now_ ? ' now' : ''}" ${now_ ? 'title="Giờ hiện tại"' : ''}><b>${g.chi}</b>${pad(g.from)}–${pad(g.to)}h</span>`; }).join('')}</div></div>
  </section>`;
}

/* ================= SCR-03 Danh sách văn khấn ================= */
function viewPrayers() {
  const chip = (act, val, label, cur) => `<button class="chip" data-act="${act}" data-v="${val}" aria-pressed="${cur === val}">${label}</button>`;
  return `${mast({ eyebrow: 'Lời khấn cho mọi dịp', title: 'Văn khấn', extra: `<div class="search">${ic('search')}<input class="input" id="q" type="search" placeholder="Tìm bài khấn, ví dụ: than tai, ram" value="${esc(ui.q)}" aria-label="Tìm bài khấn" autocomplete="off"></div>` })}
  <div class="filter-label">Địa điểm</div>
  <div class="chips">${chip('loc', 'all', 'Tất cả', ui.loc)}${Object.entries(S.LOCATIONS).map(([k, v]) => chip('loc', k, v, ui.loc)).join('')}</div>
  <div class="filter-label">Mong cầu</div>
  <div class="chips"><button class="chip" data-act="favonly" aria-pressed="${ui.favOnly}">${ic('heart')}Yêu thích</button>${chip('pur', 'all', 'Tất cả', ui.pur)}${Object.entries(S.PURPOSES).map(([k, v]) => chip('pur', k, v, ui.pur)).join('')}</div>
  <div class="plist" id="plist" aria-live="polite">${prayerListHtml()}</div>`;
}
function prayerListHtml() {
  const favs = store.get('favs', []), q = norm(ui.q.trim());
  const list = S.prayers.filter((p) => (ui.loc === 'all' || p.loc === ui.loc) && (ui.pur === 'all' || p.purposes.includes(ui.pur)) && (!ui.favOnly || favs.includes(p.id))
    && (!q || norm(p.title + ' ' + p.trad.replace(/\{\{\w+(?:\|([^}]*))?\}\}/g, '$1 ') + ' ' + p.modern).includes(q)));
  if (!list.length) return `<div class="empty">Không có bài khấn phù hợp.<br><button class="linkbtn" data-act="clear-filter">Xóa bộ lọc</button></div>`;
  return list.map((p) => prayerCard(p, favs)).join('');
}
function prayerCard(p, favs = store.get('favs', []), ctx) {
  const on = favs.includes(p.id);
  return `<div class="card pitem"><button class="body" data-act="go" data-to="prayer-${p.id}${ctx ? '-at-' + ctx : ''}"><span class="thumb">${p.holiday ? himg(p.holiday, 'thumb-img') : MINI + ic(LOC_ICON[p.loc])}</span><span class="ptxt"><span class="eyebrow red">${S.LOCATIONS[p.loc]}</span><h3>${esc(p.title)}</h3><span class="purp">${p.purposes.map((u) => S.PURPOSES[u]).join(' · ')}</span></span></button>
  <button class="icon-btn fav" data-act="fav" data-id="${p.id}" aria-pressed="${on}" aria-label="${on ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}">${ic('heart')}</button></div>`;
}

/* ================= SCR-04 Chi tiết bài khấn ================= */
function prayerDate(p, ctx) {
  if (ui.useToday[p.id]) return { jd: TODAY, lunar: lunarOf(TODAY), label: 'Hôm nay', isToday: true };
  if (p.at) { const o = nextOcc({ id: 'at-' + p.id, lunar: p.at }); return { jd: o.jd, lunar: o.lunar, label: 'Ngày làm lễ', isToday: o.jd === TODAY }; }
  const hid = ctx || p.holiday;
  if (hid) { const o = nextOcc(H(hid)); return { jd: o.jd, lunar: o.lunar, label: H(hid).name, isToday: o.jd === TODAY }; }
  if (p.monthly) { const o = nextMonthly(); return { jd: o.jd, lunar: o.lunar, label: o.lunar.day === 15 ? 'Ngày Rằm gần nhất' : 'Mùng 1 gần nhất', isToday: o.jd === TODAY }; }
  return { jd: TODAY, lunar: lunarOf(TODAY), label: 'Hôm nay', isToday: true };
}
function viewPrayer(r) {
  const p = P(r.id), mode = ui.mode[p.id] || 'trad', favs = store.get('favs', []), on = favs.includes(p.id);
  const dc = prayerDate(p, r.ctx), wish = store.get('wishes', {})[p.id] || '';
  const vals = varValues(profile(), dc, wish);
  const back = r.ctx ? 'holiday-' + r.ctx : 'prayers';
  return `${mast({ eyebrow: 'Văn khấn · ' + S.LOCATIONS[p.loc], back, action: `<button class="mast-btn fav" data-act="fav" data-id="${p.id}" aria-pressed="${on}" aria-label="${on ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}">${ic('heart')}</button>` })}
  <h2 class="page-title">${esc(p.title)}</h2>
  <aside class="tips" aria-label="Lưu ý nhanh"><span class="eyebrow">Lưu ý nhanh</span><ul>${p.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></aside>
  <div class="seg" role="group" aria-label="Chế độ đọc"><button data-act="mode" data-m="trad" aria-pressed="${mode === 'trad'}">Văn khấn chuẩn</button><button data-act="mode" data-m="modern" aria-pressed="${mode === 'modern'}">Lời khấn tâm thành</button></div>
  <div class="dateline"><span>${ic('moon')} Điền theo: <b>${esc(dc.label)}</b>, ${lunarText(dc.lunar)} (${fmtSolar(dc.jd)})</span>${!dc.isToday ? `<button class="linkbtn" data-act="use-today" data-id="${p.id}">Dùng ngày hôm nay</button>` : ui.useToday[p.id] ? `<button class="linkbtn" data-act="use-today" data-id="${p.id}">Dùng ngày của dịp lễ</button>` : ''}</div>
  <article class="card prayer" lang="vi">${renderPrayerText(mode === 'trad' ? p.trad : p.modern, vals, true)}${p.src && mode === 'trad' ? `<p class="src">Tham khảo: sách “${esc(p.src)}”, có biên tập lại cho dễ đọc.</p>` : ''}</article>
  ${mode === 'modern' ? `<section class="card wishbox"><label class="lbl" for="wish" style="font-weight:600">Tâm nguyện của bạn</label><textarea class="input" id="wish" maxlength="400" placeholder="Viết bằng lời của bạn. Phần này sẽ hiện trong lời khấn và ở chế độ hành lễ.">${esc(wish)}</textarea><span class="eyebrow">Gợi ý</span><ul>${p.hints.map((h) => `<li>${esc(h)}</li>`).join('')}</ul></section>` : `<p class="hint">Chạm vào chữ gạch chân nét đứt để xem giải nghĩa.</p>`}
  <div class="sticky-cta"><button class="btn primary wide" data-act="go" data-to="focus-${p.id}${r.ctx ? '-at-' + r.ctx : ''}">${ic('incense')}Bắt đầu hành lễ</button></div>`;
}

/* ================= SCR-05 Focus mode ================= */
const F = { playing: false, raf: 0, last: 0, acc: 0, lock: null, finished: false, wl: null };
const SPEEDS = [0.5, 1, 1.5, 2];
function viewFocus(r) {
  const p = P(r.id), mode = ui.mode[p.id] || 'trad', st = settings();
  const vals = varValues(profile(), prayerDate(p, r.ctx), store.get('wishes', {})[p.id]);
  return `<div class="focus" id="focus" role="dialog" aria-label="Chế độ đang hành lễ">
    <div class="fbar"><button class="exit" data-act="f-exit">Thoát</button><span class="t">${esc(p.title)}</span><span class="wl" id="wl"></span></div>
    <div class="fscroll" id="fscroll"><div class="ftext" id="ftext" style="font-size:${st.font}px">${renderPrayerText(mode === 'trad' ? p.trad : p.modern, vals, false)}<div class="end">Lễ tất</div></div></div>
    <div class="fctl">
      <div class="row">
        <div class="grp" aria-label="Cỡ chữ"><button class="fbtn" data-act="f-font" data-d="-2" aria-label="Giảm cỡ chữ">A−</button><span class="fsize" id="fsize">${st.font}pt</span><button class="fbtn" data-act="f-font" data-d="2" aria-label="Tăng cỡ chữ">A+</button></div>
        <button class="fplay" data-act="f-play" id="fplay" aria-label="Phát">${ic('play')}</button>
      </div>
      <div class="row"><span class="lbl">Tốc độ</span><div class="grp">${SPEEDS.map((s) => `<button class="fbtn" data-act="f-speed" data-s="${s}" aria-pressed="${st.speed === s}">${s}x</button>`).join('')}</div></div>
      <div class="row"><span class="lbl">Âm thanh</span><div class="grp">${[['off', 'Tắt'], ['bell', 'Chuông'], ['mo', 'Mõ']].map(([k, t]) => `<button class="fbtn" data-act="f-sound" data-k="${k}" aria-pressed="${st.sound === k}">${t}</button>`).join('')}</div></div>
    </div></div>`;
}
function setPlayIcon() {
  const b = $('#fplay'); if (!b) return;
  b.innerHTML = F.finished ? ic('replay', 'st') : F.playing ? ic('pause') : ic('play');
  b.setAttribute('aria-label', F.finished ? 'Đọc lại' : F.playing ? 'Tạm dừng' : 'Phát');
}
function tick(ts) {
  if (!F.playing) return;
  const el = $('#fscroll'); if (!el) return stopScroll();
  const dt = F.last ? Math.min(0.1, (ts - F.last) / 1000) : 0; F.last = ts;
  const st = settings();
  F.acc += (st.font * 1.75 / 3) * st.speed * dt; // 1.0x ≈ 1 dòng / 3 giây
  if (F.acc >= 1) { const step = Math.floor(F.acc); el.scrollTop += step; F.acc -= step; }
  if (el.scrollTop + el.clientHeight >= el.scrollHeight - 2) { F.playing = false; F.finished = true; setPlayIcon(); return; }
  F.raf = requestAnimationFrame(tick);
}
function playScroll() {
  const el = $('#fscroll');
  if (F.finished) { el.scrollTop = 0; F.finished = false; }
  F.playing = true; F.last = 0; F.acc = 0; setPlayIcon(); F.raf = requestAnimationFrame(tick);
}
function stopScroll() { F.playing = false; cancelAnimationFrame(F.raf); setPlayIcon(); }
async function wakeOn() {
  const set = (t) => { const e = $('#wl'); if (e) e.textContent = t; };
  try {
    if (!('wakeLock' in navigator)) return set('');
    F.lock = await navigator.wakeLock.request('screen'); set('Giữ sáng màn hình');
    F.lock.addEventListener('release', () => set(''));
  } catch (e) { set(''); }
}
function wakeOff() { try { F.lock && F.lock.release(); } catch (e) {} F.lock = null; }
function initFocus() {
  F.finished = false; F.playing = false;
  const el = $('#fscroll');
  el.addEventListener('click', () => { F.playing ? stopScroll() : playScroll(); });
  ['wheel', 'touchmove'].forEach((ev) => el.addEventListener(ev, () => { if (F.playing) stopScroll(); }, { passive: true }));
  wakeOn();
  const s = settings().sound; if (s !== 'off') Sound.start(s);
}
function leaveFocus() { stopScroll(); wakeOff(); Sound.stop(); }
document.addEventListener('visibilitychange', () => {
  if (!$('#focus')) return;
  if (document.hidden) { stopScroll(); Sound.stop(); } else { wakeOn(); }
});

/* Âm thanh tổng hợp bằng Web Audio — không cần tệp, chạy offline */
const Sound = {
  ctx: null, timer: null,
  ac() {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
    if (!this.ctx) this.ctx = new C();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },
  bell() {
    const c = this.ac(); if (!c) return; const t = c.currentTime + 0.02;
    const out = c.createGain(); out.gain.value = 0.18; out.connect(c.destination);
    [[1, 1, 7], [2.0, 0.45, 5], [2.76, 0.32, 3.5], [5.4, 0.16, 2], [8.93, 0.08, 1.2]].forEach(([r, g, d]) => {
      const o = c.createOscillator(), a = c.createGain(); o.type = 'sine'; o.frequency.value = 174 * r;
      a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(g, t + 0.008); a.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(a).connect(out); o.start(t); o.stop(t + d + 0.05);
    });
  },
  mo() {
    const c = this.ac(); if (!c) return; const t = c.currentTime + 0.01;
    const o = c.createOscillator(), a = c.createGain(); o.type = 'triangle';
    o.frequency.setValueAtTime(760, t); o.frequency.exponentialRampToValueAtTime(480, t + 0.09);
    a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(0.3, t + 0.003); a.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    o.connect(a).connect(c.destination); o.start(t); o.stop(t + 0.2);
  },
  start(kind) { this.stop(); if (kind === 'bell') { this.bell(); this.timer = setInterval(() => this.bell(), 12000); } else if (kind === 'mo') { this.mo(); this.timer = setInterval(() => this.mo(), 1500); } },
  stop() { clearInterval(this.timer); this.timer = null; }
};

/* ================= SCR-06 Danh sách ngày lễ ================= */
function viewHolidays() {
  const rows = S.holidays.map((h) => ({ h, o: nextOcc(h) }));
  const near = rows.slice().sort((a, b) => a.o.jd - b.o.jd)[0];
  const ordered = rows.slice().sort((a, b) => (a.o.lunar.month - b.o.lunar.month) || (a.o.lunar.day - b.o.lunar.day));
  const dn = near.o.jd - TODAY;
  return `<header class="mast">${ART}<div class="mast-row"><span class="mast-eyebrow">Cẩm nang Lễ Tết</span></div><h1 class="mast-title">Lễ Tết quanh năm</h1>
  <button class="feature" data-act="go" data-to="holiday-${near.h.id}">${himg(near.h.id, 'feature-img')}
    <span class="eyebrow">Sắp tới</span><h2>${esc(near.h.name)}</h2><p>${esc(near.h.tagline)}</p>
    <div class="row"><span class="cd">${dn === 0 ? 'Hôm nay' : dn}<small>${dn === 0 ? '' : 'ngày nữa'}</small></span><span class="fdate"><b>${lunarText(near.o.lunar).replace(/^n/, 'N')}</b><br>${weekday(near.o.jd)}, ${fmtSolar(near.o.jd)}</span></div>
  </button></header>
  <div class="seg" role="group" aria-label="Loại ngày lễ"><button data-act="hkind" data-k="trad" aria-pressed="${ui.hKind !== 'memo'}">Lễ Tết truyền thống</button><button data-act="hkind" data-k="memo" aria-pressed="${ui.hKind === 'memo'}">Ngày kỷ niệm</button></div>
  ${ui.hKind === 'memo' ? memoList() : `<div class="section-title"><h2>Các dịp lễ trong năm</h2><span class="hint">Giêng → Chạp</span></div>
  <div class="card timeline" style="padding:0 12px">${ordered.map(({ h, o }) => { const n = o.jd - TODAY; return `<button class="trow ${h.id === near.h.id ? 'next' : ''}" data-act="go" data-to="holiday-${h.id}">
      <span class="tthumb">${himg(h.id)}</span>
      <span class="nm"><span class="eyebrow red">${h.special ? 'Cuối tháng Chạp' : h.term ? 'Tiết khí · ' + o.lunar.day + '/' + o.lunar.month + ' âm' : lunarDayWord(h.lunar[0]) + ' tháng ' + monthName(h.lunar[1])}</span><strong>${esc(h.name)}</strong><span>${esc(h.tagline)}</span></span>
      <span class="when"><b>${n === 0 ? 'Hôm nay' : n + ' ngày'}</b>${fmtSolar(o.jd)}</span></button>`; }).join('')}</div>
  <p class="hint">Tết Thanh Minh tính theo tiết khí nên ngày âm thay đổi mỗi năm. Đêm Giao thừa rơi vào ngày cuối tháng Chạp (29 hoặc 30).</p>`}`;
}
function memoThumb(m) { return `<span class="tthumb dthumb">${MINI}<b>${m.solar[0]}</b><span>Th. ${m.solar[1]}</span></span>`; }
function memoList() {
  const rows = S.memorials.map((m) => ({ m, jd: memoNext(m) })).sort((a, b) => (a.m.solar[1] - b.m.solar[1]) || (a.m.solar[0] - b.m.solar[0]));
  const nextId = rows.slice().sort((a, b) => a.jd - b.jd)[0].m.id;
  return `<div class="section-title"><h2>Ngày kỷ niệm trong năm</h2><span class="hint">Theo dương lịch</span></div>
  <div class="card timeline" style="padding:0 12px">${rows.map(({ m, jd }) => { const n = jd - TODAY; return `<button class="trow ${m.id === nextId ? 'next' : ''}" data-act="go" data-to="day-${m.id}">
      ${memoThumb(m)}
      <span class="nm"><span class="eyebrow red">${S.MEMO_KINDS[m.kind]}${m.off ? ' · ' + m.off : ''}</span><strong>${esc(m.name)}</strong><span>${esc(m.tagline)}</span></span>
      <span class="when"><b>${n === 0 ? 'Hôm nay' : n + ' ngày'}</b>${pad(m.solar[0])}/${pad(m.solar[1])}</span></button>`; }).join('')}</div>
  <p class="hint">Nguồn tham khảo: sách “Tìm hiểu các ngày lễ Tết trong năm”. Số ngày nghỉ theo Bộ luật Lao động hiện hành.</p>`;
}
function viewMemo(r) {
  const m = MM(r.id), jd = memoNext(m), n = jd - TODAY, l = lunarOf(jd);
  const list = (arr) => `<ul class="custom-list">${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  return `${mast({ eyebrow: S.MEMO_KINDS[m.kind], back: 'holidays' })}
  <div class="memo-hero">${MINI}<b>${m.solar[0]}</b><span>Tháng ${m.solar[1]}</span></div>
  <div class="hintro"><span class="pill">${m.off ? 'Quốc lễ · ' + m.off : S.MEMO_KINDS[m.kind]}</span><h1 class="page-title">${esc(m.name)}</h1><p class="muted">${esc(m.tagline)}</p></div>
  <div class="infobox"><div>${ic('today')}<span>${weekday(jd)}, ${fmtSolar(jd)}</span></div><div>${ic('moon')}<span>Âm lịch: ${lunarText(l)} năm ${L.yearCanChi(l.year)}</span></div><div>${ic('clock')}<span><b>${daysWord(n)}</b></span></div></div>
  <section class="prose"><span class="eyebrow">Nguồn gốc</span><p>${esc(m.origin)}</p></section>
  <section class="card block"><h3>Ý nghĩa</h3>${list(m.meaning)}</section>
  <section class="card block"><h3>Hoạt động thường thấy</h3>${list(m.activities)}</section>
  ${m.tip ? `<section class="tipbox"><span class="eyebrow red">Gợi ý cho bạn</span><p>${esc(m.tip)}</p></section>` : ''}
  <p class="hint">Nguồn tham khảo: sách “Tìm hiểu các ngày lễ Tết trong năm”.</p>`;
}

/* ================= SCR-07 Holiday Hub ================= */
function curRegion() { return profile().region || 'N'; }
function viewHoliday(r) {
  const h = H(r.id), o = nextOcc(h), n = o.jd - TODAY, tab = ui.hTab[h.id] || 'meaning', reg = curRegion();
  const tabs = [['meaning', 'Ý nghĩa & Phong tục'], ['checklist', 'Checklist'], ['prayers', 'Văn khấn']];
  let body = '';
  if (tab === 'meaning') body = holidayMeaning(h, reg);
  else if (tab === 'checklist') body = holidayChecklist(h, reg);
  else body = `<div class="related">${h.prayers.map((id) => prayerCard(P(id), undefined, h.id)).join('')}</div>`;
  return `${mast({ eyebrow: 'Cẩm nang ngày lễ', back: 'holidays' })}
  <div class="hero-img">${himg(h.id)}</div>
  <div class="hintro"><span class="pill">${h.term ? 'Theo tiết khí' : 'Lễ truyền thống'}</span><h1 class="page-title">${esc(h.name)}</h1><p class="muted">${esc(h.tagline)}</p></div>
  <div class="infobox"><div>${ic('moon')}<span>${lunarText(o.lunar).replace(/^n/, 'N')} · năm ${L.yearCanChi(o.lunar.year)}</span></div><div>${ic('today')}<span>${weekday(o.jd)}, ${fmtSolar(o.jd)}</span></div><div>${ic('clock')}<span><b>${daysWord(n)}</b></span></div></div>
  <div class="hhead">
    <div class="seg" role="group" aria-label="Vùng miền">${Object.entries(S.REGIONS).map(([k, v]) => `<button data-act="h-region" data-r="${k}" aria-pressed="${reg === k}">${v}</button>`).join('')}</div>
    <div class="tabs" role="tablist">${tabs.map(([k, t]) => `<button role="tab" aria-selected="${tab === k}" data-act="htab" data-h="${h.id}" data-t="${k}">${t}</button>`).join('')}</div>
  </div>
  ${body}`;
}
function holidayMeaning(h, reg) {
  const others = Object.keys(S.REGIONS).filter((k) => k !== reg);
  return `<section class="prose"><span class="eyebrow">Nguồn gốc & ý nghĩa</span><p>${esc(h.origin)}</p>${h.more ? `<p>${esc(h.more)}</p>` : ''}</section>
  ${h.facts ? `<section class="tipbox"><span class="eyebrow red">Bạn có biết?</span><ul class="custom-list">${h.facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></section>` : ''}
  <section class="card block"><h3>Hoạt động truyền thống · ${S.REGIONS[reg]}</h3><ul class="custom-list">${h.customs[reg].map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
    <details class="other-regions"><summary>Xem phong tục ${others.map((k) => S.REGIONS[k]).join(' và ')}</summary><div class="orr">${others.map((k) => `<div><b>${S.REGIONS[k]}</b><ul class="custom-list">${h.customs[k].map((c) => `<li>${esc(c)}</li>`).join('')}</ul></div>`).join('')}</div></details></section>
  <section class="card block"><h3>Góc giải mã “Tại sao?”</h3>${h.why.map(([q, a], i) => `<details class="qa" ${i === 0 ? 'open' : ''}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>
  <section class="card block"><h3>Lưu ý kiêng kỵ văn minh</h3>${h.taboos.map(([t, w]) => `<div class="taboo"><b>${esc(t)}</b><span>${esc(w)}</span></div>`).join('')}</section>
  ${h.verses ? `<section class="card block verses"><h3>Ca dao, thơ ca</h3>${h.verses.map(([v, by]) => `<figure><blockquote>${esc(v).replace(/\n/g, '<br>')}</blockquote><figcaption>${esc(by)}</figcaption></figure>`).join('')}</section>` : ''}
  ${h.src ? `<p class="hint">Tham khảo thêm: sách “${esc(h.src)}”.</p>` : ''}`;
}
function checklistItems(h, reg) {
  const base = S.checklist.filter((c) => c.holiday === h.id && (c.region === 'ALL' || c.region === reg));
  const custom = (store.get('custom', {})[h.id] || []).map((c) => Object.assign({ custom: true }, c));
  return base.concat(custom);
}
function holidayChecklist(h, reg) {
  const items = checklistItems(h, reg), checks = store.get('checks', {})[h.id] || {};
  const done = items.filter((i) => checks[i.id]).length, pct = items.length ? Math.round(done / items.length * 100) : 0;
  const groups = Object.entries(S.CATS).map(([k, label]) => {
    const list = items.filter((i) => i.cat === k); if (!list.length) return '';
    return `<div class="cgroup"><h3>${label}</h3><div class="card">${list.map((i) => {
      const on = !!checks[i.id], open = ui.openInfo[i.id];
      return `<div class="citem ${on ? 'done' : ''}"><div class="r"><label><input type="checkbox" data-ck="${h.id}" data-id="${i.id}" ${on ? 'checked' : ''}><span>${esc(i.name)}${i.region !== 'ALL' && !i.custom ? ` <span class="who">· ${S.REGIONS[i.region]}</span>` : ''}${i.custom ? ' <span class="who">· Tự thêm</span>' : ''}</span></label>
      ${i.custom ? `<button class="icon-btn" data-act="del-custom" data-h="${h.id}" data-id="${i.id}" aria-label="Xóa ${esc(i.name)}">${ic('x')}</button>` : `<button class="icon-btn" data-act="info" data-id="${i.id}" aria-expanded="${!!open}" aria-label="Ý nghĩa của ${esc(i.name)}">${ic('info')}</button>`}</div>
      ${open && i.note ? `<p class="note">${esc(i.note)}</p>` : ''}</div>`;
    }).join('')}</div></div>`;
  }).join('');
  return `<section class="card progress"><div class="row"><span>Đã chuẩn bị <b>${done}/${items.length}</b> món</span><b>${pct}%</b></div><div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
    ${ui.resetAsk === h.id ? `<div class="confirm"><span>Bỏ tích tất cả món của dịp này? Các món bạn tự thêm vẫn được giữ.</span><div class="acts"><button class="btn small primary" data-act="reset-do" data-h="${h.id}">Đặt lại</button><button class="btn small ghost" data-act="reset-cancel">Hủy</button></div></div>` : done ? `<button class="linkbtn" style="align-self:flex-start" data-act="reset-ask" data-h="${h.id}">Đặt lại checklist</button>` : ''}</section>
  ${groups}
  <form class="card block" id="add-form" data-h="${h.id}"><h3>${ic('plus')}Thêm món của riêng bạn</h3>
    <div class="addrow"><input class="input" id="add-name" maxlength="60" placeholder="Ví dụ: Bánh phu thê" aria-label="Tên món"><button class="btn primary" type="submit">Thêm</button>
    <select class="input" id="add-cat" aria-label="Nhóm lễ vật">${Object.entries(S.CATS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div></form>`;
}

/* ================= SCR-13 Khám phá văn hóa ================= */
const quizStats = () => Object.assign({ correct: 0, played: 0, perfect: 0, answered: 0 }, store.get('quiz', {}));
function quizTitle(correct) { let t = EX.TITLES[0]; for (const x of EX.TITLES) if (correct >= x[0]) t = x; return t; }
function nextTitle(correct) { return EX.TITLES.find((x) => x[0] > correct); }
function coverHtml(a, cls = '') {
  return a.cover ? himg(a.cover, cls) : `<span class="papercover ${cls}">${window.ARTKIT.cloud('', 'left:8%;top:18%;width:42%')}${window.ARTKIT.lantern('', 'right:12%;top:0;width:16%;--d:2.8s')}${window.ARTKIT.flower('', 'right:-8%;bottom:-14%;width:40%')}</span>`;
}
function viewExplore() {
  const st = quizStats(), t = quizTitle(st.correct), nx = nextTitle(st.correct), marks = store.get('bookmarks', []);
  const cat = ui.exCat || 'all';
  const list = EX.articles.filter((x) => cat === 'all' || (cat === 'saved' ? marks.includes(x.id) : x.category === cat));
  const chip = (v, label) => `<button class="chip" data-act="excat" data-v="${v}" aria-pressed="${cat === v}">${label}</button>`;
  return `${mast({ eyebrow: 'Khám phá văn hóa', title: 'Giải mã phong tục' })}
  <button class="quiz-banner" data-act="go" data-to="quiz">
    ${window.ARTKIT.cloud('', 'right:-18px;top:-10px;width:96px')}${window.ARTKIT.sparkle('right:96px;top:14px;width:10px')}
    <span class="eyebrow">Đố vui văn hóa · 5 câu · 15 giây/câu</span>
    <strong>Bạn hiểu phong tục Việt đến đâu?</strong>
    <span class="qb-row"><span class="qb-title">${ic('check')} ${t[1]}</span><span>${nx ? `Còn ${nx[0] - st.correct} câu đúng để thành “${nx[1]}”` : 'Đã đạt danh hiệu cao nhất'}</span></span>
    <span class="btn primary qb-btn">Chơi ngay</span>
  </button>
  <div class="section-title"><h2>Bộ sưu tập giải mã</h2><span class="hint">${EX.articles.length} bài</span></div>
  <div class="chips">${chip('all', 'Tất cả')}${Object.entries(EX.CATEGORIES).map(([k, v]) => chip(k, v)).join('')}${chip('saved', 'Đã lưu')}</div>
  <div class="art-list">${list.length ? list.map((x) => `<button class="card art-card" data-act="go" data-to="article-${x.id}">
      <span class="art-cover">${coverHtml(x)}</span>
      <span class="art-body"><span class="eyebrow red">${EX.CATEGORIES[x.category]}${marks.includes(x.id) ? ' · Đã lưu' : ''}</span><strong>${esc(x.title)}</strong><span>${esc(x.lead)}</span><span class="art-meta">${ic('compass')} So sánh Bắc · Trung · Nam</span></span>
    </button>`).join('') : `<div class="empty">Chưa có bài nào được lưu. Bấm biểu tượng dấu trang trong bài viết để lưu.</div>`}</div>`;
}
/* ================= SCR-14 Chi tiết & so sánh 3 miền ================= */
function viewArticle(r) {
  const x = EX.articles.find((a) => a.id === r.id), marks = store.get('bookmarks', []), on = marks.includes(x.id);
  const mode = ui.cmpMode || 'swipe', pair = ui.cmpPair || ['N', 'S'];
  const R = S.REGIONS, keys = ['N', 'C', 'S'];
  const card = (k) => `<div class="rcard r-${k}"><div class="rc-head"><span class="rc-dot"></span>${R[k]}</div><ul>${x.compare[k].map((i) => `<li>${esc(i)}</li>`).join('')}</ul></div>`;
  let cmp;
  if (mode === 'swipe') {
    cmp = `<div class="rc-track" id="rc-track">${keys.map(card).join('')}</div>
      <div class="rc-dots">${keys.map((k, i) => `<button data-act="rc-go" data-i="${i}" aria-label="${R[k]}">${R[k]}</button>`).join('')}</div>`;
  } else {
    const sel = (side) => `<div class="seg mini" role="group" aria-label="Chọn vùng ${side + 1}">${keys.map((k) => `<button data-act="cmp-pick" data-side="${side}" data-r="${k}" aria-pressed="${pair[side] === k}" ${pair[1 - side] === k ? 'disabled' : ''}>${R[k].replace('Miền ', '')}</button>`).join('')}</div>`;
    const rows = Math.max(x.compare[pair[0]].length, x.compare[pair[1]].length);
    let grid = `<div class="pv-head r-${pair[0]}">${R[pair[0]]}</div><div class="pv-head r-${pair[1]}">${R[pair[1]]}</div>`;
    for (let i = 0; i < rows; i++) grid += `<div class="pv-cell">${esc(x.compare[pair[0]][i] || '')}</div><div class="pv-cell">${esc(x.compare[pair[1]][i] || '')}</div>`;
    cmp = `<div class="pv-pick">${sel(0)}<span>đối chiếu với</span>${sel(1)}</div><div class="pv-grid">${grid}</div>`;
  }
  return `${mast({ eyebrow: EX.CATEGORIES[x.category], back: 'explore', action: `<button class="mast-btn fav" data-act="bookmark" data-id="${x.id}" aria-pressed="${on}" aria-label="${on ? 'Bỏ lưu' : 'Lưu bài'}">${ic('bookmark')}</button>` })}
  <div class="hero-img">${coverHtml(x)}</div>
  <div class="hintro"><span class="pill">${EX.CATEGORIES[x.category]}</span><h1 class="page-title">${esc(x.title)}</h1><p class="muted">${esc(x.lead)}</p></div>
  <section class="prose">${x.body.map((p) => `<p>${esc(p)}</p>`).join('')}</section>
  <section class="card block cmp"><div class="cmp-head"><h3>So sánh ba miền</h3>
    <div class="seg mini" role="group" aria-label="Kiểu xem"><button data-act="cmp-mode" data-m="swipe" aria-pressed="${mode === 'swipe'}">Lướt từng miền</button><button data-act="cmp-mode" data-m="pair" aria-pressed="${mode === 'pair'}">Song song</button></div></div>
    ${cmp}</section>
  ${x.facts ? `<section class="tipbox"><span class="eyebrow red">Bạn có biết?</span><ul class="custom-list">${x.facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></section>` : ''}
  <button class="card quiz-mini" data-act="go" data-to="quiz">${ic('compass')}<span><b>Thử kiến thức của bạn</b><br>5 câu đố vui về phong tục Việt</span>${ic('chevR')}</button>`;
}
/* ================= SCR-15 Đố vui văn hóa ================= */
let qzTimer = null;
const QZ_LEN = 5, QZ_SEC = 15;
function shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function quizStart() {
  const topic = ui.qzTopic || 'all';
  const pool = EX.questions.filter((q) => topic === 'all' || q.topic === topic);
  const items = shuffle(pool).slice(0, QZ_LEN).map((q) => { const order = shuffle([0, 1, 2, 3]); return { id: q.id, opts: order.map((i) => q.opts[i]), correct: order.indexOf(0) }; });
  ui.qz = { topic, items, i: 0, score: 0, picked: null, deadline: null, done: false, timed: ui.qzTimed !== false };
}
function quizAnswer(idx) {
  const qz = ui.qz; if (!qz || qz.picked !== null) return;
  clearInterval(qzTimer);
  const it = qz.items[qz.i]; qz.picked = idx; if (idx === it.correct) qz.score++;
}
function quizFinish() {
  const qz = ui.qz, st = quizStats(), before = quizTitle(st.correct);
  st.correct += qz.score; st.played += 1; st.answered += QZ_LEN; if (qz.score === QZ_LEN) st.perfect += 1;
  store.set('quiz', st); qz.done = true; qz.newTitle = quizTitle(st.correct)[1] !== before[1] ? quizTitle(st.correct)[1] : null;
}
function startQuizTimer() {
  const qz = ui.qz; if (!qz || qz.done || qz.picked !== null || !qz.timed) return;
  if (!qz.deadline) qz.deadline = Date.now() + QZ_SEC * 1000;
  const tick = () => {
    const left = Math.max(0, qz.deadline - Date.now()), bar = $('#qz-bar'), sec = $('#qz-sec');
    if (bar) bar.style.width = (left / (QZ_SEC * 10)) + '%';
    if (sec) sec.textContent = Math.ceil(left / 1000) + 's';
    if (left <= 0) { quizAnswer(-1); rerenderKeepScroll(); }
  };
  tick(); qzTimer = setInterval(tick, 100);
}
function viewQuiz() {
  const qz = ui.qz, st = quizStats();
  const head = mast({ eyebrow: 'Đố vui văn hóa', back: 'explore' });
  if (!qz) {
    const t = quizTitle(st.correct);
    return `${head}
    <div class="hintro"><span class="pill">${t[1]}</span><h1 class="page-title">Bạn hiểu phong tục Việt đến đâu?</h1><p class="muted">Mỗi lượt ${QZ_LEN} câu hỏi, 4 đáp án. Sau mỗi câu có thẻ giải thích ngắn.</p></div>
    <section class="card block"><h3>Chọn chủ đề</h3><div class="topic-grid">${Object.entries(EX.TOPICS).map(([k, v]) => `<button class="topic ${(ui.qzTopic || 'all') === k ? 'on' : ''}" data-act="qz-topic" data-v="${k}"><b>${v}</b><span>${k === 'all' ? EX.questions.length : EX.questions.filter((q) => q.topic === k).length} câu</span></button>`).join('')}</div></section>
    <section class="card"><div class="toggle"><div><b>Tính giờ ${QZ_SEC} giây mỗi câu</b><span>Tắt để chơi thong thả, không áp lực</span></div><span class="switch"><input type="checkbox" role="switch" id="qz-timed" data-act-change="qz-timed" ${ui.qzTimed !== false ? 'checked' : ''} aria-label="Tính giờ"><i></i></span></div></section>
    <div class="stat-row"><div><b>${st.played}</b><span>lượt đã chơi</span></div><div><b>${st.correct}</b><span>câu trả lời đúng</span></div><div><b>${st.perfect}</b><span>lượt tuyệt đối</span></div></div>
    <button class="btn primary wide" data-act="qz-start">Bắt đầu</button>
    <div class="titles">${EX.TITLES.slice(1).map(([n, name]) => `<div class="title-badge ${st.correct >= n ? 'got' : ''}">${window.ARTKIT.flower('', '', st.correct >= n ? '#C2281E' : '#D8C8B8', st.correct >= n ? '#F4D9C6' : '#EFE6DC')}<b>${name}</b><span>${n} câu đúng</span></div>`).join('')}</div>`;
  }
  if (qz.done) {
    const t = quizTitle(st.correct), nx = nextTitle(st.correct);
    const msg = qz.score === QZ_LEN ? 'Tuyệt đối! Bạn là người giữ nếp thật sự.' : qz.score >= 3 ? 'Rất tốt! Bạn hiểu khá sâu phong tục Việt.' : 'Mỗi lượt chơi là một điều mới. Thử lại nhé!';
    return `${head}
    <section class="share-card" id="share-card">
      ${window.ARTKIT.lanternString(3, 'sc-string')}${window.ARTKIT.cloud('', 'left:-20px;bottom:30px;width:110px')}
      <span class="eyebrow">Đố vui văn hóa · ${EX.TOPICS[qz.topic]}</span>
      <div class="sc-score"><b>${qz.score}</b><span>/${QZ_LEN}</span></div>
      <p class="sc-msg">${msg}</p>
      <div class="sc-title">${qz.newTitle ? 'Danh hiệu mới: ' : 'Danh hiệu: '}<b>${t[1]}</b></div>
      <span class="sc-mark">Nếp Việt</span>
    </section>
    ${qz.newTitle ? `<div class="tipbox"><span class="eyebrow red">Chúc mừng</span><p>Bạn vừa đạt danh hiệu “${qz.newTitle}”.</p></div>` : ''}
    <p class="hint" style="text-align:center">${nx ? `Còn ${nx[0] - st.correct} câu đúng nữa để đạt “${nx[1]}”.` : 'Bạn đã đạt danh hiệu cao nhất.'}</p>
    <section class="card block share-gen"><h3>Chia sẻ thành tích</h3><div class="sg-row"><span class="lbl">Tỷ lệ</span><div class="seg mini"><button data-act="sg" data-k="ratio" data-v="story" aria-pressed="${(ui.share || {}).ratio !== 'square'}">9:16 Story</button><button data-act="sg" data-k="ratio" data-v="square" aria-pressed="${(ui.share || {}).ratio === 'square'}">1:1 Bài đăng</button></div></div>
    <button class="btn primary wide" data-act="sg-make" data-quiz="1">Tạo ảnh chia sẻ</button><div id="sg-out"></div></section>
    <div class="sheet-acts" style="position:static"><button class="btn primary" data-act="qz-again">Chơi lượt mới</button><button class="btn ghost" data-act="qz-exit">Về Khám phá</button></div>`;
  }
  const it = qz.items[qz.i], q = EX.questions.find((x) => x.id === it.id), answered = qz.picked !== null;
  return `${head}
  <div class="qz-top"><span>Câu ${qz.i + 1}/${QZ_LEN}</span><span class="qz-dots">${qz.items.map((_, i) => `<i class="${i < qz.i ? 'past' : i === qz.i ? 'cur' : ''}"></i>`).join('')}</span><span>${qz.score} điểm</span></div>
  ${qz.timed && !answered ? `<div class="qz-timer"><div class="qz-bar"><i id="qz-bar"></i></div><span id="qz-sec">${QZ_SEC}s</span></div>` : ''}
  <h2 class="qz-q">${esc(q.q)}</h2>
  <div class="qz-opts">${it.opts.map((o, i) => { const cls = !answered ? '' : i === it.correct ? 'right' : i === qz.picked ? 'wrong' : 'dim'; return `<button class="qz-opt ${cls}" data-act="qz-pick" data-i="${i}" ${answered ? 'disabled' : ''}><span class="qz-key">${'ABCD'[i]}</span><span>${esc(o)}</span>${answered && i === it.correct ? ic('check') : ''}</button>`; }).join('')}</div>
  ${answered ? `<section class="fact-card ${qz.picked === it.correct ? 'ok' : 'no'}"><span class="eyebrow">${qz.picked === it.correct ? 'Chính xác!' : qz.picked === -1 ? 'Hết giờ' : 'Chưa đúng'}</span><p>${esc(q.fact)}</p></section>
  <button class="btn primary wide" data-act="qz-next">${qz.i + 1 < QZ_LEN ? 'Câu tiếp theo' : 'Xem kết quả'}</button>` : ''}`;
}

/* ================= MVP2 · SCR-09/10 Xin chữ & Gieo quẻ ================= */
const FT = window.FORTUNE;
const dateKey = (jd) => { const s = fromJd(jd); return `${s.y}-${pad(s.m)}-${pad(s.d)}`; };
const fortuneLogs = () => store.get('fortune_logs', []);
const todayLog = (type) => fortuneLogs().find((l) => l.date_key === dateKey(TODAY) && l.type === type);
const fortuneItem = (log) => (log.type === 'CALLIGRAPHY' ? FT.words : FT.ques).find((x) => x.id === log.result_id);
function drawFortune(type) {
  if (todayLog(type)) return todayLog(type);
  const pool = type === 'CALLIGRAPHY' ? FT.words : FT.ques;
  const recent = fortuneLogs().filter((l) => l.type === type).slice(-10).map((l) => l.result_id);
  const cand = pool.filter((x) => !recent.includes(x.id));
  const pick = (cand.length ? cand : pool)[Math.floor(Math.random() * (cand.length ? cand.length : pool.length))];
  const log = { id: 'f' + Date.now().toString(36), date_key: dateKey(TODAY), type, result_id: pick.id, result_title: pick.word || pick.name,
    poem_text: pick.poem.join('\n'), advice_text: pick.advice, created_at: new Date().toISOString() };
  store.set('fortune_logs', fortuneLogs().concat(log));
  return log;
}
/* Ống xăm tre và nghiên mực — vẽ SVG */
const TUBE = `<svg class="tube-svg" viewBox="0 0 160 260" aria-hidden="true">
  <defs><linearGradient id="bam" x1="0" x2="1"><stop offset="0" stop-color="#8A5A2B"/><stop offset=".35" stop-color="#C9954F"/><stop offset=".65" stop-color="#B07A3A"/><stop offset="1" stop-color="#6E4520"/></linearGradient></defs>
  <g class="sticks">${[22, 34, 46, 58, 70, 82, 94, 106].map((x, i) => `<rect x="${x + 6}" y="${10 + (i % 3) * 10}" width="7" height="120" rx="2" fill="#E9C9A0" stroke="#B98A5A"/><rect x="${x + 6}" y="${10 + (i % 3) * 10}" width="7" height="14" rx="2" fill="#C2281E"/>`).join('')}</g>
  <rect x="24" y="80" width="112" height="170" rx="14" fill="url(#bam)"/>
  <ellipse cx="80" cy="82" rx="56" ry="12" fill="#5A3818"/>
  <g stroke="#6E4520" stroke-width="3" opacity=".7"><line x1="24" y1="120" x2="136" y2="120"/><line x1="24" y1="210" x2="136" y2="210"/></g>
  <rect x="52" y="140" width="56" height="54" rx="6" fill="#C2281E" stroke="#E9C27A" stroke-width="2"/>
  <text x="80" y="174" text-anchor="middle" font-family="Noto Serif, Georgia, serif" font-size="18" font-weight="700" fill="#E9C27A">QUẺ</text>
</svg>`;
const INK = `<svg class="ink-svg" viewBox="0 0 220 200" aria-hidden="true">
  <rect x="20" y="120" width="120" height="58" rx="10" fill="#2B2B2B"/><ellipse cx="80" cy="140" rx="44" ry="12" fill="#111"/><ellipse cx="72" cy="138" rx="18" ry="4" fill="#3A3A3A"/>
  <g transform="rotate(-38 160 90)"><rect x="150" y="10" width="12" height="130" rx="5" fill="#A0522D"/><rect x="150" y="10" width="12" height="18" rx="4" fill="#C2281E"/><path d="M150 140 q6 40 6 44 q0-4 6-44z" fill="#1A1A1A"/></g>
  <path class="stroke" d="M40 60 C70 20, 120 30, 110 70 S60 110, 100 100" fill="none" stroke="#1A1A1A" stroke-width="7" stroke-linecap="round"/>
</svg>`;
let shake = null;
function startShakeListener() {
  stopShakeListener();
  if (!('DeviceMotionEvent' in window)) return;
  let last = null, lastT = 0;
  shake = (e) => {
    const a = e.accelerationIncludingGravity; if (!a || a.x == null) return;
    const m = Math.hypot(a.x, a.y, a.z);
    if (last !== null && Math.abs(m - last) > 14 && Date.now() - lastT > 1500) { lastT = Date.now(); const b = $('[data-act="fr-draw"]'); if (b && !b.disabled) b.click(); }
    last = m;
  };
  try { window.addEventListener('devicemotion', shake); } catch (e) {}
}
function stopShakeListener() { if (shake) { window.removeEventListener('devicemotion', shake); shake = null; } }
function viewFortune() {
  const mode = ui.frMode || 'que', type = mode === 'chu' ? 'CALLIGRAPHY' : 'FORTUNE', done = todayLog(type);
  const month = dateKey(TODAY).slice(0, 7), hist = fortuneLogs().filter((l) => l.date_key.startsWith(month)).slice().reverse();
  const stage = mode === 'que'
    ? `<div class="fr-stage que ${ui.frAnim ? 'shaking' : ''}">${window.ARTKIT.cloud('', 'left:-10px;top:10px;width:96px')}${window.ARTKIT.sparkle('right:22%;top:18%;width:12px')}<div class="tube">${TUBE}<span class="falling-stick"></span></div></div>`
    : `<div class="fr-stage chu ${ui.frAnim ? 'writing' : ''}">${window.ARTKIT.flower('', 'right:-14px;bottom:-18px;width:90px')}<div class="paper-red"><span class="paper-word">${done ? esc(fortuneItem(done).word) : '?'}</span></div>${INK}</div>`;
  return `${mast({ eyebrow: 'Xin chữ · Gieo quẻ đầu ngày', title: 'Thông điệp hôm nay', back: 'today' })}
  <div class="seg" role="group" aria-label="Chế độ"><button data-act="fr-mode" data-m="que" aria-pressed="${mode === 'que'}">Gieo quẻ</button><button data-act="fr-mode" data-m="chu" aria-pressed="${mode === 'chu'}">Xin chữ</button></div>
  ${stage}
  <p class="fr-lead">${mode === 'que' ? 'Thành tâm nghĩ về điều bạn mong, rồi lắc điện thoại hoặc bấm nút để rút một quẻ thông điệp.' : 'Tĩnh tâm một chút, rồi chạm để ông Đồ cho bạn một chữ thư pháp làm điểm tựa trong ngày.'}</p>
  ${done ? `<button class="btn primary wide" data-act="go" data-to="ket-qua-${done.id}">Xem ${mode === 'que' ? 'quẻ' : 'chữ'} hôm nay: ${esc(done.result_title)}</button><p class="hint" style="text-align:center">Mỗi ngày một lượt để giữ sự trân trọng. Hẹn bạn ngày mai.</p>`
    : `<button class="btn primary wide" data-act="fr-draw" ${ui.frAnim ? 'disabled' : ''}>${mode === 'que' ? 'Rút quẻ ngay' : 'Xin chữ'}</button>${'DeviceMotionEvent' in window && typeof DeviceMotionEvent.requestPermission === 'function' ? `<button class="linkbtn" style="align-self:center" data-act="fr-motion">Bật lắc điện thoại</button>` : ''}`}
  <p class="hint fr-note">Thông điệp mang tính khích lệ, không phải lời tiên đoán.</p>
  <section class="card block"><h3>Lịch sử tháng này</h3>${hist.length ? `<ul class="fr-hist">${hist.map((l) => `<li><button data-act="go" data-to="ket-qua-${l.id}"><span class="tag ${l.type === 'FORTUNE' ? 'son' : 'nghe'}">${l.type === 'FORTUNE' ? 'Quẻ' : 'Chữ'}</span><b>${esc(l.result_title)}</b><span>${l.date_key.split('-').reverse().join('/')}</span>${ic('chevR')}</button></li>`).join('')}</ul>` : '<p class="hint">Bạn chưa xin chữ hay gieo quẻ trong tháng này.</p>'}</section>`;
}
function viewFortuneResult(r) {
  const log = fortuneLogs().find((l) => l.id === r.id); if (!log) return viewFortune();
  const it = fortuneItem(log), isQ = log.type === 'FORTUNE', p = profile();
  const sh = ui.share || (ui.share = { ratio: 'story', theme: 'son', name: false });
  return `${mast({ eyebrow: isQ ? 'Quẻ thông điệp' : 'Chữ thư pháp', back: 'gieo-que' })}
  <section class="fr-result ${isQ ? 'q' : 'c'} m-${{ son: 'dao', giay: 'den', ngoc: 'sen' }[sh.theme] || 'dao'}" data-motif="${{ son: 'dao', giay: 'den', ngoc: 'sen' }[sh.theme] || 'dao'}">
    <div class="fr-bg" aria-hidden="true"></div>
    <span class="eyebrow">${log.date_key.split('-').reverse().join('/')} · ${isQ ? 'Gieo quẻ' : 'Xin chữ'}</span>
    ${isQ ? `<h1 class="fr-name">Quẻ ${esc(it.name)}</h1><p class="fr-sub">${esc(it.sub)}</p>` : `<div class="fr-callig">${esc(it.word)}</div><p class="fr-sub">${esc(it.meaning)}</p>`}
    <div class="fr-poem">${it.poem.map((l) => `<p>${esc(l)}</p>`).join('')}</div>
  </section>
  <section class="tipbox"><span class="eyebrow red">Việc nên làm hôm nay</span><p>${esc(it.advice)}</p></section>
  <section class="card block share-gen"><h3>Tạo ảnh chia sẻ</h3>
    <div class="sg-row"><span class="lbl">Tỷ lệ</span><div class="seg mini"><button data-act="sg" data-k="ratio" data-v="story" aria-pressed="${sh.ratio === 'story'}">9:16 Story</button><button data-act="sg" data-k="ratio" data-v="square" aria-pressed="${sh.ratio === 'square'}">1:1 Bài đăng</button></div></div>
    <div class="sg-row"><span class="lbl">Họa tiết</span><div class="seg mini"><button data-act="sg" data-k="theme" data-v="son" aria-pressed="${sh.theme === 'son'}">Cành đào</button><button data-act="sg" data-k="theme" data-v="giay" aria-pressed="${sh.theme === 'giay'}">Đèn lồng</button><button data-act="sg" data-k="theme" data-v="ngoc" aria-pressed="${sh.theme === 'ngoc'}">Hoa sen</button></div></div>
    <label class="check"><input type="checkbox" id="sg-name" ${sh.name ? 'checked' : ''} ${p.full_name ? '' : 'disabled'}><span>Hiện tên ${p.full_name ? `“${esc(p.full_name)}”` : '(chưa có trong hồ sơ)'} trên ảnh</span></label>
    <button class="btn primary wide" data-act="sg-make" data-id="${log.id}">Tạo ảnh ${sh.ratio === 'story' ? '1080 × 1920' : '1080 × 1080'}</button>
    <div id="sg-out"></div>
  </section>
  <p class="hint fr-note">Thông điệp mang tính khích lệ, không phải lời tiên đoán.</p>`;
}
/* Trình tạo ảnh chia sẻ bằng canvas (dùng chung cho quẻ, chữ và kết quả đố vui) */
const svgImg = (markup) => new Promise((res) => {
  const m = markup.match(/<svg[\s\S]*<\/svg>/); if (!m) return res(null);
  const src = m[0].replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"').replace(/var\(--[^)]+\)/g, '#C2281E');
  const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null);
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
});
function wrapText(ctx, text, maxW) {
  const out = []; let line = '';
  for (const w of text.split(' ')) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }
  if (line) out.push(line); return out;
}
async function renderShareCard(o) {
  const t0 = performance.now(), W = 1080, Hh = o.ratio === 'story' ? 1920 : 1080, sq = Hh === 1080;
  const sample = [o.eyebrow, o.big, o.sub || '', ...(o.lines || []), o.advice || '', o.name || '', 'ĐđạẠ'].join(' ');
  try { await Promise.all(['700 200px "Dancing Script"', '700 60px "Noto Serif"', '400 40px "Noto Serif"', 'italic 400 40px "Noto Serif"', '600 30px "Be Vietnam Pro"', '500 30px "Be Vietnam Pro"'].map((f) => document.fonts.load(f, sample))); } catch (e) {}
  const K = window.CARDS.INK, motif = { son: 'dao', giay: 'den', ngoc: 'sen' }[o.theme || 'son'] || 'dao';
  const TH = [K.C, K.C, K.D, K.R, K.R]; /* [nền, nền, chữ thân, tiêu đề, phụ] */
  const c = document.createElement('canvas'); c.width = W; c.height = Hh; const x = c.getContext('2d');
  const bg = await svgImg(window.CARDS.share(sq ? 400 : 711, motif));
  if (bg) x.drawImage(bg, 0, 0, W, Hh); else { x.fillStyle = K.C; x.fillRect(0, 0, W, Hh); }
  x.textAlign = 'center'; x.fillStyle = TH[4]; x.font = '600 30px "Be Vietnam Pro", sans-serif';
  let y = sq ? 292 : (o.advice ? 560 : 760); x.fillText(o.eyebrow.toUpperCase(), W / 2, y);
  if (o.bigScript) { x.fillStyle = TH[3]; x.font = `700 ${sq ? 230 : 320}px "Dancing Script", cursive`; y += sq ? 200 : 330; x.font = `700 ${sq ? 190 : 320}px "Dancing Script", cursive`; x.fillText(o.big, W / 2, y); y += sq ? 20 : 40; }
  else { x.fillStyle = TH[3]; x.font = `700 ${sq ? 66 : 100}px "Noto Serif", serif`; y += sq ? 84 : 150; for (const l of wrapText(x, o.big.toUpperCase(), W - 260)) { x.fillText(l, W / 2, y); y += sq ? 76 : 118; } y -= sq ? 34 : 50; }
  if (o.sub) { x.fillStyle = TH[2]; x.font = `400 ${sq ? 32 : 44}px "Noto Serif", serif`; y += sq ? 58 : 90; x.fillText(o.sub, W / 2, y); }
  /* thơ tự co cỡ chữ để không tràn khung kem */
  const maxW = sq ? 700 : 760; let fs = sq ? 34 : 46;
  const fit = () => { x.font = `italic 400 ${fs}px "Noto Serif", serif`; return Math.max(...o.lines.map((l) => x.measureText(l).width)); };
  while (fs > 24 && fit() > maxW) fs -= 1;
  x.fillStyle = TH[2]; y += sq ? 34 : 100;
  for (const l of o.lines) { y += Math.round(fs * 1.5); x.fillText(l, W / 2, y); }
  let lastBoxEnd = y;
  if (o.advice && !sq) {
    y += 100; x.font = '600 34px "Be Vietnam Pro", sans-serif'; const lines = wrapText(x, o.advice, W - 380);
    const bh = 90 + lines.length * 48; x.fillStyle = 'rgba(158,21,32,.06)'; x.strokeStyle = TH[3]; x.lineWidth = 2;
    x.beginPath(); x.rect(150, y - 60, W - 300, bh); x.fill(); x.stroke(); x.lineWidth = 1; x.strokeRect(160, y - 50, W - 320, bh - 20);
    x.fillStyle = TH[4]; x.font = '600 26px "Be Vietnam Pro", sans-serif'; x.fillText('VIỆC NÊN LÀM HÔM NAY', W / 2, y);
    x.fillStyle = TH[2]; x.font = '500 34px "Be Vietnam Pro", sans-serif'; lines.forEach((l, i) => x.fillText(l, W / 2, y + 56 + i * 48));
    lastBoxEnd = y - 60 + bh;
  }
  if (o.name) { x.fillStyle = TH[4]; x.font = `italic 400 ${sq ? 30 : 38}px "Noto Serif", serif`; x.fillText('— ' + o.name + ' —', W / 2, sq ? y + 62 : (o.advice ? lastBoxEnd + 80 : y + 110)); }
  const url = c.toDataURL('image/png');
  return { url, canvas: c, ms: Math.round(performance.now() - t0), w: W, h: Hh };
}
let lastCard = null;
async function makeShare(opts) {
  const out = $('#sg-out'); if (!out) return;
  out.innerHTML = '<p class="hint">Đang tạo ảnh…</p>';
  const r = await renderShareCard(opts); lastCard = r;
  out.innerHTML = `<figure class="sg-preview ${opts.ratio}"><img src="${r.url}" alt="Ảnh chia sẻ ${r.w} × ${r.h}"></figure>
    <p class="hint">Đã tạo ảnh ${r.w} × ${r.h} px trong ${r.ms} ms. Nhấn giữ (trên điện thoại) hoặc chuột phải vào ảnh để lưu.</p>
    <div class="sheet-acts" style="position:static"><button class="btn primary" data-act="sg-share">Chia sẻ</button><button class="btn ghost" data-act="sg-copy">Sao chép ảnh</button></div>`;
}
async function shareCard() {
  if (!lastCard) return;
  try {
    const blob = await new Promise((res) => lastCard.canvas.toBlob(res, 'image/png'));
    const file = new File([blob], 'nep-viet.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Nếp Việt' }); return; }
    throw new Error('no-share');
  } catch (e) { if (e && e.name === 'AbortError') return; toast('Trình duyệt này chặn chia sẻ trực tiếp. Hãy nhấn giữ ảnh để lưu, rồi đăng lên mạng xã hội.'); }
}
async function copyCard() {
  try { const blob = await new Promise((res) => lastCard.canvas.toBlob(res, 'image/png')); await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); toast('Đã sao chép ảnh'); }
  catch (e) { toast('Không sao chép được trong trình duyệt này. Hãy nhấn giữ ảnh để lưu.'); }
}

/* ================= MVP2 · SCR-11/12 Hộp thời gian & Thẻ tâm nguyện ================= */
const TEMPLATES = [
  /* pad: [trên, dưới] tính theo % chiều cao thẻ — vùng chữ nằm trong khung kem, tránh họa tiết */
  { id: 'sen', name: 'Hoa sen', bg: '#F8EADB', ink: '#6E0B12', pad: [20, 46] },
  { id: 'ca-chep', name: 'Cá chép vượt sóng', bg: '#F8EADB', ink: '#6E0B12', pad: [24, 36] },
  { id: 'den-long', name: 'Đèn lồng', bg: '#F8EADB', ink: '#6E0B12', pad: [36, 18] },
  { id: 'mai-vang', name: 'Cành mai', bg: '#F8EADB', ink: '#6E0B12', pad: [40, 16] },
  { id: 'dong-ho', name: 'Mâm cơm đoàn viên', bg: '#F8EADB', ink: '#6E0B12', pad: [27, 42] },
  { id: 'hang-trong', name: 'Đào & chim én', bg: '#F8EADB', ink: '#6E0B12', pad: [40, 20] },
  { id: 'trong-dong', name: 'Trống đồng', bg: '#F8EADB', ink: '#6E0B12', pad: [22, 45] },
  { id: 'may', name: 'Mây cát tường', bg: '#F8EADB', ink: '#6E0B12', pad: [40, 22] }
].map((t) => Object.assign(t, { deco: () => window.CARDS.art(t.id) }));
const TPL = (id) => TEMPLATES.find((t) => t.id === id) || TEMPLATES[0];
const FONTS = { 'thu-phap': ['Thư pháp', "'Dancing Script', cursive"], 'viet-tay': ['Viết tay', "'Patrick Hand', 'Be Vietnam Pro', sans-serif"], 'co-chan': ['Có chân', "'Noto Serif', serif"] };
function lotusSvg() { let p = ''; for (let i = -3; i <= 3; i++) p += `<path d="M60 92 C${48 + i * 9} 70, ${52 + i * 12} 40, ${60 + i * 14} 30 C${66 + i * 10} 44, ${68 + i * 6} 70, 60 92Z" fill="${Math.abs(i) % 2 ? '#F2A7B5' : '#E77E93'}" stroke="#C25570" stroke-width="1"/>`; return `<svg class="tpl-deco br" viewBox="0 0 120 110" aria-hidden="true">${p}<ellipse cx="60" cy="96" rx="44" ry="8" fill="#5F9E7E"/></svg>`; }
function carpSvg() { return `<svg class="tpl-deco br" viewBox="0 0 160 100" aria-hidden="true"><path d="M20 50 C40 20, 100 18, 128 46 L150 30 L146 52 L152 72 L128 58 C100 84, 40 82, 20 50Z" fill="#E0483A" stroke="#8E1610" stroke-width="2"/><circle cx="40" cy="46" r="4" fill="#2B1B15"/>${[60, 76, 92, 108].map((x) => `<path d="M${x} 38 q8 12 0 24" fill="none" stroke="#FAD27A" stroke-width="2"/>`).join('')}<path d="M70 28 q14-18 30-6" fill="#C2281E"/><path d="M0 92 q20-10 40 0 t40 0 t40 0 t40 0" fill="none" stroke="#1F7A6C" stroke-width="3"/></svg>`; }
function maiSvg() { return `<svg class="tpl-deco tr" viewBox="0 0 140 120" aria-hidden="true"><path d="M140 6 C100 20, 70 40, 40 90 M96 26 C90 46, 92 60, 100 74 M70 52 C56 56, 44 54, 30 46" fill="none" stroke="#6E4520" stroke-width="4" stroke-linecap="round"/>${[[100, 22], [80, 40], [58, 62], [42, 86], [98, 60], [34, 48]].map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<circle cx="${(Math.cos(a * Math.PI / 180) * 6).toFixed(1)}" cy="${(Math.sin(a * Math.PI / 180) * 6).toFixed(1)}" r="5" fill="#F6C02E"/>`).join('')}<circle r="2.5" fill="#C2281E"/></g>`).join('')}</svg>`; }
function borderSvg(col) { return `<svg class="tpl-deco frame" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><rect x="4" y="4" width="92" height="132" fill="none" stroke="${col}" stroke-width="1.6"/><rect x="8" y="8" width="84" height="124" fill="none" stroke="${col}" stroke-width=".6" stroke-dasharray="3 2"/>${[[4, 4], [96, 4], [4, 136], [96, 136]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${col}"/>`).join('')}</svg>`; }
function drumSvg() { let s = ''; for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7; s += `<path d="M60 60 L${(60 + Math.cos(a) * 26).toFixed(1)} ${(60 + Math.sin(a) * 26).toFixed(1)} L${(60 + Math.cos(a + .2) * 12).toFixed(1)} ${(60 + Math.sin(a + .2) * 12).toFixed(1)}Z" fill="#E9C27A"/>`; } return `<svg class="tpl-deco center" viewBox="0 0 120 120" aria-hidden="true">${[56, 46, 36, 30].map((r) => `<circle cx="60" cy="60" r="${r}" fill="none" stroke="#E9C27A" stroke-width="${r === 56 ? 2 : 1}" stroke-dasharray="${r === 46 ? '2 3' : ''}"/>`).join('')}${s}</svg>`; }
const WAX = `<svg class="wax" viewBox="0 0 80 80" aria-hidden="true"><defs><radialGradient id="wx" cx=".4" cy=".35"><stop offset="0" stop-color="#E0483A"/><stop offset=".7" stop-color="#A41C14"/><stop offset="1" stop-color="#7A0F0A"/></radialGradient></defs><path d="M40 4 C52 6 60 2 66 12 C76 18 74 28 78 38 C76 50 80 58 70 66 C62 76 52 72 40 78 C28 74 18 78 12 68 C2 60 6 50 3 40 C2 28 6 20 14 12 C22 4 30 6 40 4Z" fill="url(#wx)"/><circle cx="40" cy="40" r="22" fill="none" stroke="#7A0F0A" stroke-width="2" opacity=".6"/><text x="40" y="48" text-anchor="middle" font-family="Noto Serif, serif" font-size="22" font-weight="700" fill="#F7C4B0" opacity=".9">NV</text></svg>`;
const wishes = () => store.get('wish_cards', []);
const saveWishes = (w) => store.set('wish_cards', w);
const jdOfIso = (iso) => { const [y, m, d] = iso.split('-').map(Number); return L.jdFromDate(d, m, y); };
function unlockOptions() {
  const min = TODAY + 7, out = [];
  const add = (key, label, hid) => { const h = H(hid); let o = nextOcc(h); if (o.jd < min) o = nextOcc(h, o.jd + 1); out.push({ key, label, jd: o.jd, sub: `${lunarText(o.lunar).replace(/^ngày /, '')} năm ${L.yearCanChi(o.lunar.year)}` }); };
  add('ram-gieng', 'Rằm tháng Giêng', 'ram-thang-gieng'); add('ram-bay', 'Rằm tháng Bảy', 'vu-lan'); add('tat-nien', 'Tất niên cuối năm', 'giao-thua');
  return out.sort((a, b) => a.jd - b.jd);
}
function wishCardFace(w, extra = '') {
  const t = TPL(w.template_id), f = FONTS[w.font_id || 'thu-phap'];
  return `<div class="wcard t-${t.id} ${extra}" style="background:${t.bg};color:${t.ink};padding:${(t.pad[0] * 1.25).toFixed(1)}% 15% ${(t.pad[1] * 1.25).toFixed(1)}%">${t.deco()}
    ${w.image_uri ? `<img class="wc-img" src="${w.image_uri}" alt="Ảnh kỷ niệm">` : ''}
    ${w.title ? `<b class="wc-title">${esc(w.title)}</b>` : ''}
    <p class="wc-text f-${w.font_id || 'thu-phap'}" style="font-family:${f[1]}">${esc(w.content || 'Lời tâm nguyện của bạn sẽ hiện ở đây…').replace(/\n/g, '<br>')}</p>
    <span class="wc-date">Viết ngày ${fmtSolar(w.created_jd || TODAY)}</span></div>`;
}
function envelope(w) { return `<div class="env t-${w.template_id}"><div class="env-flap"></div><div class="env-body"></div>${WAX}</div>`; }
function viewCapsule() {
  const all = wishes(), tab = ui.capTab || 'sealed';
  const sealed = all.filter((w) => w.status === 'SEALED').sort((a, b) => a.unlock_jd - b.unlock_jd), opened = all.filter((w) => w.status === 'UNLOCKED').reverse();
  const list = tab === 'sealed' ? sealed : opened;
  return `${mast({ eyebrow: 'Hộp thời gian', title: 'Tâm nguyện niêm phong', back: 'today', extra: '<p class="mast-sub">Viết điều ước hôm nay, niêm phong lại, và mở ra vào một dịp lễ để chiêm nghiệm.</p>' })}
  <a class="btn primary wide" href="#tam-nguyen-moi">${ic('plus')} Viết tâm nguyện mới</a>
  <div class="seg" role="group"><button data-act="cap-tab" data-t="sealed" aria-pressed="${tab === 'sealed'}">Đang niêm phong (${sealed.length})</button><button data-act="cap-tab" data-t="opened" aria-pressed="${tab === 'opened'}">Đã mở (${opened.length})</button></div>
  <div class="cap-list">${list.length ? list.map((w) => {
    const left = w.unlock_jd - TODAY, ready = left <= 0;
    return tab === 'sealed'
      ? `<button class="card cap-item ${ready ? 'ready' : ''}" data-act="go" data-to="tam-nguyen-${w.id}">${envelope(w)}<span class="ci-body"><span class="eyebrow red">${ready ? 'Đã đến ngày mở' : 'Đang niêm phong'}</span><strong>${esc(w.title || 'Tâm nguyện không tên')}</strong><span>Mở khóa vào ${esc(w.unlock_label)} · ${fmtSolar(w.unlock_jd)}</span><b class="ci-count">${ready ? 'Chạm để mở niêm phong' : `Còn ${left} ngày`}</b></span></button>`
      : `<button class="card cap-item opened" data-act="go" data-to="tam-nguyen-${w.id}"><span class="ci-mini">${TPL(w.template_id).deco()}</span><span class="ci-body"><span class="eyebrow red">${w.reflection_state === 'DONE' ? 'Đã thành hiện thực' : w.reflection_state === 'TRYING' ? 'Đang tiếp tục nỗ lực' : 'Chưa chiêm nghiệm'}</span><strong>${esc(w.title || 'Tâm nguyện không tên')}</strong><span>${esc((w.content || '').slice(0, 70))}${(w.content || '').length > 70 ? '…' : ''}</span></span></button>`;
  }).join('') : `<div class="empty cap-empty">${envelope({ template_id: 'may' })}<p>${tab === 'sealed' ? 'Chưa có tâm nguyện nào đang niêm phong.' : 'Chưa có tâm nguyện nào được mở.'}</p>${tab === 'sealed' ? '<button class="linkbtn" data-act="cap-demo">Thử với một thẻ mẫu đã đến ngày mở</button>' : ''}</div>`}</div>`;
}
function viewWishNew() {
  const d = ui.wd || (ui.wd = { step: 1, template_id: 'sen', font_id: 'thu-phap', title: '', content: '', image_uri: '', unlock_key: null, custom: '' });
  const opts = unlockOptions(), minIso = dateKey(TODAY + 7);
  const steps = ['Chọn phôi thiệp', 'Viết tâm nguyện', 'Chọn ngày mở'];
  let body = '';
  if (d.step === 1) body = `<div class="tpl-grid">${TEMPLATES.map((t) => `<button class="tpl ${d.template_id === t.id ? 'on' : ''}" data-act="wd-tpl" data-v="${t.id}" aria-pressed="${d.template_id === t.id}"><span class="tpl-face t-${t.id}" style="background:${t.bg}">${t.deco()}</span><b>${t.name}</b></button>`).join('')}</div>`;
  if (d.step === 2) body = `<div class="field"><label for="wd-title">Tiêu đề (tùy chọn)</label><input class="input" id="wd-title" maxlength="40" placeholder="Ví dụ: Gửi mình của Tết năm sau" value="${esc(d.title)}"></div>
    <div class="field"><label for="wd-content">Tâm nguyện của bạn</label><textarea class="input" id="wd-content" maxlength="300" rows="5" placeholder="Viết cho chính mình: điều bạn mong, điều bạn hứa sẽ cố gắng…">${esc(d.content)}</textarea><p class="field-note" id="wd-count">${d.content.length}/300 ký tự</p></div>
    <div class="field"><span class="lbl">Kiểu chữ</span><div class="seg mini">${Object.entries(FONTS).map(([k, v]) => `<button data-act="wd-font" data-v="${k}" aria-pressed="${d.font_id === k}" style="font-family:${v[1]}">${v[0]}</button>`).join('')}</div></div>
    <div class="field"><span class="lbl">Ảnh kỷ niệm (tùy chọn)</span>${d.image_uri ? `<div class="wd-img"><img src="${d.image_uri}" alt="Ảnh đã chọn"><button class="btn small ghost" data-act="wd-img-del">Bỏ ảnh</button></div>` : `<label class="btn ghost wd-file">${ic('plus')} Chọn 1 ảnh từ thư viện<input type="file" id="wd-file" accept="image/*" hidden></label>`}</div>
    <div class="wd-preview">${wishCardFace(Object.assign({}, d, { created_jd: TODAY }))}</div>`;
  if (d.step === 3) body = `<div class="unlock-list">${opts.map((o) => `<button class="unlock ${d.unlock_key === o.key ? 'on' : ''}" data-act="wd-unlock" data-v="${o.key}"><b>${o.label}</b><span>${o.sub} · ${weekday(o.jd)}, ${fmtSolar(o.jd)}</span><em>Còn ${o.jd - TODAY} ngày</em></button>`).join('')}
    <div class="unlock ${d.unlock_key === 'custom' ? 'on' : ''}"><b>Tự chọn ngày</b><span>Tối thiểu sau 7 ngày kể từ hôm nay</span><input class="input" type="date" id="wd-date" min="${minIso}" value="${esc(d.custom)}"></div></div>
    <p class="hint">Đến ngày mở, ứng dụng sẽ nhắc bạn quay lại. Ở bản web, lời nhắc hiện trên màn hình Hôm nay.</p>`;
  const canNext = d.step === 1 || (d.step === 2 && d.content.trim().length > 0) || (d.step === 3 && (d.unlock_key && (d.unlock_key !== 'custom' || (d.custom && jdOfIso(d.custom) >= TODAY + 7))));
  return `${mast({ eyebrow: 'Thẻ tâm nguyện', title: 'Viết cho tương lai', back: 'hop-thoi-gian' })}
  <ol class="stepper">${steps.map((s, i) => `<li class="${d.step === i + 1 ? 'cur' : d.step > i + 1 ? 'done' : ''}"><span>${i + 1}</span>${s}</li>`).join('')}</ol>
  ${body}
  <div class="sheet-acts" style="position:static">${d.step > 1 ? '<button class="btn ghost" data-act="wd-back">Quay lại</button>' : ''}<button class="btn primary" data-act="${d.step < 3 ? 'wd-next' : 'wd-seal'}" ${canNext ? '' : 'disabled'}>${d.step < 3 ? 'Tiếp tục' : 'Niêm phong tâm nguyện'}</button></div>`;
}
function viewWish(r) {
  const w = wishes().find((x) => x.id === r.id); if (!w) return viewCapsule();
  const left = w.unlock_jd - TODAY;
  if (w.status === 'SEALED') return `${mast({ eyebrow: 'Hộp thời gian', back: 'hop-thoi-gian' })}
    <div class="seal-stage" id="seal-stage">${envelope(w)}</div>
    <div class="hintro" style="text-align:center;align-items:center"><span class="pill">${left <= 0 ? 'Đã đến ngày mở' : 'Đang niêm phong'}</span><h1 class="page-title">${esc(w.title || 'Tâm nguyện không tên')}</h1><p class="muted">Niêm phong ngày ${fmtSolar(w.created_jd)} · Mở vào ${esc(w.unlock_label)} (${fmtSolar(w.unlock_jd)})</p></div>
    ${left <= 0 ? '<button class="btn primary wide" data-act="wish-open" data-id="' + w.id + '">Mở niêm phong</button>' : `<div class="count-big"><b>${left}</b><span>ngày nữa</span></div><p class="hint" style="text-align:center">Nội dung được giữ kín đến ngày mở. Hãy kiên nhẫn: điều tốt cần thời gian.</p>`}
    <button class="linkbtn" style="align-self:center" data-act="wish-del-ask" data-id="${w.id}">Xóa thẻ này</button>${ui.wishDelAsk === w.id ? `<div class="confirm"><span>Xóa vĩnh viễn tâm nguyện này? Không thể khôi phục.</span><div class="acts"><button class="btn small primary" data-act="wish-del" data-id="${w.id}">Xóa</button><button class="btn small ghost" data-act="wish-del-cancel">Hủy</button></div></div>` : ''}`;
  return `${mast({ eyebrow: 'Tâm nguyện đã mở', back: 'hop-thoi-gian' })}
    <div class="wish-open">${wishCardFace(w, 'big')}</div>
    <p class="hint" style="text-align:center">Viết ngày ${fmtSolar(w.created_jd)} · Mở ngày ${fmtSolar(w.opened_jd || w.unlock_jd)}</p>
    <section class="card block"><h3>Chiêm nghiệm</h3><p class="hint">Nhìn lại tâm nguyện này, bạn thấy thế nào?</p>
      <div class="reflect"><button class="${w.reflection_state === 'DONE' ? 'on' : ''}" data-act="wish-reflect" data-id="${w.id}" data-v="DONE">${ic('check')} Đã thành hiện thực</button><button class="${w.reflection_state === 'TRYING' ? 'on' : ''}" data-act="wish-reflect" data-id="${w.id}" data-v="TRYING">${ic('chevR')} Đang tiếp tục nỗ lực</button></div></section>`;
}
async function readImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const k = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement('canvas');
    c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', .78);
  } finally { URL.revokeObjectURL(url); }
}
function sealWish() {
  const d = ui.wd, opts = unlockOptions();
  let jd, label;
  if (d.unlock_key === 'custom') { jd = jdOfIso(d.custom); const l = lunarOf(jd); label = `ngày ${fmtSolar(jd)} (${lunarText(l).replace(/^ngày /, '')})`; }
  else { const o = opts.find((x) => x.key === d.unlock_key); jd = o.jd; label = `${o.label} ${L.yearCanChi(lunarOf(jd).year)}`; }
  const w = { id: 'w' + Date.now().toString(36), title: d.title.trim(), content: d.content.trim(), template_id: d.template_id, font_id: d.font_id, image_uri: d.image_uri || '',
    created_at: new Date().toISOString(), created_jd: TODAY, unlock_date: dateKey(jd), unlock_jd: jd, unlock_label: label, status: 'SEALED', reflection_state: null, notified: false };
  try { saveWishes(wishes().concat(w)); } catch (e) { toast('Bộ nhớ trình duyệt đã đầy. Hãy bỏ ảnh đính kèm rồi thử lại.'); return; }
  ui.wd = null;
  const ov = document.createElement('div'); ov.className = 'seal-overlay'; ov.innerHTML = `<div class="so-card">${envelope(w)}<p>Đã niêm phong</p><span>Hẹn mở vào ${esc(label)}</span></div>`;
  document.body.appendChild(ov);
  setTimeout(() => { ov.classList.add('out'); setTimeout(() => ov.remove(), 400); ui.capTab = 'sealed'; go('hop-thoi-gian'); }, REDUCED ? 300 : 2100);
}
function readyWishes() { return wishes().filter((w) => w.status === 'SEALED' && w.unlock_jd <= TODAY); }
function homeEngage() {
  const lq = todayLog('FORTUNE'), lc = todayLog('CALLIGRAPHY'), all = wishes(), sealed = all.filter((w) => w.status === 'SEALED'), ready = readyWishes();
  const next = sealed.slice().sort((a, b) => a.unlock_jd - b.unlock_jd)[0];
  return `<section class="engage">
    <button class="eg eg-que" data-act="go" data-to="gieo-que">${window.ARTKIT.sparkle('right:14px;top:12px;width:10px')}<span class="eg-ic">${TUBE}</span><span class="eg-tx"><span class="eyebrow">Thông điệp hôm nay</span><strong>${lq ? 'Quẻ ' + esc(lq.result_title) : lc ? 'Chữ “' + esc(lc.result_title) + '”' : 'Xin chữ, gieo quẻ'}</strong><span>${lq || lc ? 'Xem lại thông điệp' : 'Lắc nhẹ để nhận lời khích lệ'}</span></span></button>
    <button class="eg eg-cap ${ready.length ? 'ready' : ''}" data-act="go" data-to="hop-thoi-gian"><span class="eg-ic">${WAX}</span><span class="eg-tx"><span class="eyebrow">Hộp thời gian</span><strong>${ready.length ? ready.length + ' tâm nguyện đến ngày mở' : sealed.length ? sealed.length + ' đang niêm phong' : 'Viết tâm nguyện'}</strong><span>${ready.length ? 'Chạm để mở niêm phong' : next ? `Gần nhất còn ${next.unlock_jd - TODAY} ngày` : 'Gửi lời cho mình của tương lai'}</span></span></button>
  </section>`;
}

/* ================= SCR-08 Hồ sơ & cài đặt ================= */
function viewProfile() {
  const p = profile(), st = settings();
  const upcoming = reminderEvents(TODAY, 60).filter((e) => e.remindJd >= TODAY).slice(0, 6);
  return `${mast({ eyebrow: 'Hồ sơ tín chủ', title: 'Cá nhân' })}
  <section class="card"><form class="form" id="pf-form" novalidate>
    <div class="form-head"><span class="eyebrow">Thông tin tín chủ</span><span class="save-state" id="pf-status" aria-live="polite">Tự động lưu</span></div>
    ${pfFields('pf', drafts.pf = draftFrom(p), { region: true })}
  </form></section>
  <section class="card">
    <div class="toggle"><div><b>Nhắc Rằm & Mùng 1</b><span>Trước 1 ngày, lúc 08:00</span></div><span class="switch"><input type="checkbox" role="switch" id="nt-m" data-nt="notif_monthly" ${st.notif_monthly ? 'checked' : ''} aria-label="Nhắc Rằm và Mùng 1"><i></i></span></div>
    <div class="toggle"><div><b>Nhắc ngày Lễ Tết lớn</b><span>Trước 3 ngày, lúc 08:00</span></div><span class="switch"><input type="checkbox" role="switch" id="nt-h" data-nt="notif_holiday" ${st.notif_holiday ? 'checked' : ''} aria-label="Nhắc ngày Lễ Tết"><i></i></span></div>
    ${upcoming.length ? `<div style="padding:12px 16px 4px" class="eyebrow">Lịch nhắc sắp tới</div><ul class="rlist">${upcoming.map((e) => `<li><span>${esc(e.title)}</span><span>08:00 · ${fmtSolar(e.remindJd)}</span></li>`).join('')}</ul>` : ''}
    <p class="hint" style="padding:12px 16px 16px">Bản web hiện lời nhắc ngay trên màn hình Hôm nay khi bạn mở ứng dụng. Thông báo đẩy cục bộ sẽ có ở bản iOS/Android.</p>
  </section>
  <section class="card block"><h3>Dữ liệu trên thiết bị</h3><p class="hint">Hồ sơ, checklist, bài yêu thích và tâm nguyện chỉ lưu trong trình duyệt này, không gửi đi đâu.</p>
    ${ui.wipeAsk ? `<div class="confirm"><span>Xóa toàn bộ dữ liệu và quay lại màn hình thiết lập?</span><div class="acts"><button class="btn small primary" data-act="wipe-do">Xóa dữ liệu</button><button class="btn small ghost" data-act="wipe-cancel">Hủy</button></div></div>` : `<button class="btn small ghost" style="align-self:flex-start" data-act="wipe-ask">Xóa dữ liệu của tôi</button>`}</section>`;
}

/* ---------- Bảng điền nhanh (BR-01) & popover từ điển (BR-02) ---------- */
function openFillSheet() {
  const p = profile();
  drafts.sh = draftFrom(p);
  $('#layer').innerHTML = `<div class="scrim" data-act="sheet-close"><form class="sheet" id="sheet-form" role="dialog" aria-label="Điền thông tin tín chủ" novalidate>
    <div class="sheet-grip" aria-hidden="true"></div>
    <h2>Điền thông tin tín chủ</h2><p class="hint">Lưu vào hồ sơ và dùng cho mọi bài khấn.</p>
    ${pfFields('sh', drafts.sh)}
    <div class="sheet-acts"><button class="btn primary" type="submit">Lưu và điền</button><button class="btn ghost" type="button" data-act="sheet-close">Để sau</button></div>
  </form></div>`;
  refreshPf('sh');
  const first = !p.full_name ? '#sh-name' : !p.birth_year ? '#sh-year' : '#sh-prov';
  setTimeout(() => $(first)?.focus(), 30);
}
function closeLayer() { $('#layer').innerHTML = ''; }
/* Lịch tháng dạng bottom sheet, mở khi chạm tờ lịch bloc */
function closeSheetAnim() {
  const sc = document.querySelector('.cal-scrim'); if (!sc || REDUCED) return closeLayer();
  sc.classList.add('closing'); setTimeout(closeLayer, 260);
}
function openCalSheet(instant) {
  ui.calSheet = true;
  $('#layer').innerHTML = `<div class="scrim cal-scrim ${instant ? 'instant' : ''}" data-act="cal-close"><div class="sheet cal-sheet" role="dialog" aria-label="Lịch vạn niên">
    <div class="sheet-grip" aria-hidden="true"></div>
    <div class="cal-sheet-head"><h2>Lịch vạn niên</h2><button class="icon-btn" data-act="cal-close" aria-label="Đóng">${ic('x')}</button></div>
    ${calendar()}
  </div></div>`;
}
function showGloss(btn) {
  const g = S.glossary[btn.dataset.k]; if (!g) return;
  closeLayer();
  const pop = document.createElement('div'); pop.className = 'pop'; pop.setAttribute('role', 'tooltip');
  pop.innerHTML = `<b>${esc(g[0])}</b>${esc(g[1])}`;
  $('#layer').appendChild(pop);
  const r = btn.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
  let left = Math.min(Math.max(16, r.left + r.width / 2 - pw / 2), window.innerWidth - pw - 16);
  let top = r.bottom + 8; if (top + ph > window.innerHeight - 90) top = r.top - ph - 8;
  pop.style.left = left + 'px'; pop.style.top = Math.max(8, top) + 'px';
}
window.addEventListener('scroll', () => { const p = $('.pop'); if (p) p.remove(); }, { passive: true });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if ($('#focus')) go(lastPrayerHash()); else closeLayer(); } });

/* ---------- Render ---------- */
let cur = null;
function lastPrayerHash() { const r = parseRoute(); return r.name === 'focus' ? `prayer-${r.id}${r.ctx ? '-at-' + r.ctx : ''}` : 'today'; }
function render() {
  clearInterval(qzTimer);
  const app = $('#app');
  if (cur === 'focus') leaveFocus();
  closeLayer();
  if (!settings().onboarded) { cur = 'onboarding'; app.innerHTML = viewOnboarding(); refreshPf('ob'); return; }
  const r = parseRoute(); cur = r.name;
  const navFor = { today: 'today', prayers: 'prayers', prayer: 'prayers', holidays: 'holidays', holiday: 'holidays', memo: 'holidays', profile: 'profile', explore: 'explore', article: 'explore', quiz: 'explore', fortune: 'today', fresult: 'today', capsule: 'today', wishnew: 'today', wish: 'today' };
  let html;
  switch (r.name) {
    case 'prayers': html = viewPrayers(); break;
    case 'prayer': html = viewPrayer(r); break;
    case 'focus': app.innerHTML = viewFocus(r); initFocus(); return;
    case 'holidays': html = viewHolidays(); break;
    case 'holiday': html = viewHoliday(r); break;
    case 'memo': html = viewMemo(r); break;
    case 'profile': html = viewProfile(); break;
    case 'explore': html = viewExplore(); break;
    case 'article': html = viewArticle(r); break;
    case 'quiz': html = viewQuiz(); break;
    case 'fortune': html = viewFortune(); break;
    case 'fresult': html = viewFortuneResult(r); break;
    case 'capsule': html = viewCapsule(); break;
    case 'wishnew': html = viewWishNew(); break;
    case 'wish': html = viewWish(r); break;
    default: html = viewToday();
  }
  app.innerHTML = `<main class="view">${html}</main>${navHtml(navFor[r.name])}`;
  if (r.name === 'profile') refreshPf('pf');
  if (r.name === 'quiz') startQuizTimer();
  if (r.name === 'fortune') startShakeListener(); else stopShakeListener();
  fitResultFrame();
  if (ui.calSheet && r.name === 'today') openCalSheet(true); else ui.calSheet = false;
}
/* Khung đỏ – kem của màn kết quả quẻ/chữ: vẽ SVG đúng tỷ lệ khối nội dung để khung không bị méo hay cắt */
function fitResultFrame() {
  const s = document.querySelector('.fr-result[data-motif]'); if (!s || !window.CARDS) return;
  const bg = s.querySelector('.fr-bg'), w = s.clientWidth, h = s.clientHeight; if (!w) return;
  const vh = Math.round(400 * h / w), key = vh + s.dataset.motif;
  if (bg.dataset.key !== key) { bg.innerHTML = window.CARDS.share(vh, s.dataset.motif, true); bg.dataset.key = key; }
}
window.addEventListener('resize', () => fitResultFrame());
if (document.fonts) document.fonts.ready.then(() => fitResultFrame());
function rerenderKeepScroll() { const y = window.scrollY; render(); window.scrollTo(0, y); }

/* ---------- Sự kiện ---------- */
document.addEventListener('click', (e) => {
  if (!e.target.closest('.gl') && $('.pop')) $('.pop').remove();
  const el = e.target.closest('[data-act]'); if (!el) return;
  const a = el.dataset.act;
  if (a === 'sheet-close' && el.classList.contains('scrim') && e.target !== el) return;
  switch (a) {
    case 'go': if (el.dataset.to === 'quiz' && ui.qz && ui.qz.done) ui.qz = null; go(el.dataset.to); break;
    case 'ob-skip': saveSettings({ onboarded: true }); go('today'); render(); break;
    case 'rg': { const d = drafts[el.dataset.ns]; d.region = el.dataset.r; d.autoRegion = false; refreshPf(el.dataset.ns); if (el.dataset.ns === 'pf') autosave(); break; }
    case 'yr': {
      const ns = el.dataset.ns, inp = $(`#${ns}-year`), d = drafts[ns];
      const base = yearValid(d.birth_year) ? d.birth_year : 1998;
      inp.value = Math.max(YEAR_MIN, Math.min(YEAR_MAX, base + +el.dataset.d));
      readPf(ns); refreshPf(ns); if (ns === 'pf') autosave(); break;
    }
    case 'tet-checklist': ui.hTab.tet = 'checklist'; go('holiday-tet'); break;
    case 'cal-open': if (e.target.closest('summary, button') || Date.now() - lastSwipe < 500) break; openCalSheet(); break;
    case 'cal-close': if (el.classList.contains('scrim') && e.target !== el) break; ui.calSheet = false; closeSheetAnim(); break;
    case 'cal-day': ui.calSheet = false; closeLayer(); blocGo(+el.dataset.jd, () => { ui.calY = ui.calM = null; }); break;
    case 'cal-today': ui.calSheet = false; closeLayer(); blocGo(TODAY, () => { ui.calY = ui.calM = null; }); break;
    case 'cal-mode': ui.calMode = ui.calMode === 'month' ? 'week' : 'month'; ui.calY = ui.calM = null; rerenderKeepScroll(); break;
    case 'cal-nav': {
      if (ui.calMode !== 'month') { blocGo(ui.selJd + 7 * +el.dataset.d); break; }
      const s = fromJd(ui.selJd); let y = ui.calY ?? s.y, m = (ui.calM ?? s.m) + +el.dataset.d;
      if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; }
      ui.calY = y; ui.calM = m; rerenderKeepScroll(); break;
    }
    case 'loc': ui.loc = el.dataset.v; rerenderKeepScroll(); break;
    case 'pur': ui.pur = el.dataset.v; rerenderKeepScroll(); break;
    case 'favonly': ui.favOnly = !ui.favOnly; rerenderKeepScroll(); break;
    case 'clear-filter': ui.loc = ui.pur = 'all'; ui.favOnly = false; ui.q = ''; rerenderKeepScroll(); break;
    case 'fav': {
      const favs = store.get('favs', []).slice(), i = favs.indexOf(el.dataset.id);
      if (i >= 0) favs.splice(i, 1); else favs.push(el.dataset.id);
      store.set('favs', favs); rerenderKeepScroll(); toast(i >= 0 ? 'Đã bỏ khỏi Yêu thích' : 'Đã thêm vào Yêu thích'); break;
    }
    case 'mode': ui.mode[parseRoute().id] = el.dataset.m; rerenderKeepScroll(); break;
    case 'use-today': ui.useToday[el.dataset.id] = !ui.useToday[el.dataset.id]; rerenderKeepScroll(); break;
    case 'gloss': e.stopPropagation(); showGloss(el); break;
    case 'fill': openFillSheet(); break;
    case 'sheet-close': closeLayer(); break;
    case 'hkind': ui.hKind = el.dataset.k; rerenderKeepScroll(); break;
    case 'excat': ui.exCat = el.dataset.v; rerenderKeepScroll(); break;
    case 'bookmark': {
      const b = store.get('bookmarks', []).slice(), i = b.indexOf(el.dataset.id);
      if (i >= 0) b.splice(i, 1); else b.push(el.dataset.id); store.set('bookmarks', b);
      rerenderKeepScroll(); toast(i >= 0 ? 'Đã bỏ lưu bài viết' : 'Đã lưu vào mục Đã lưu'); break;
    }
    case 'cmp-mode': ui.cmpMode = el.dataset.m; rerenderKeepScroll(); break;
    case 'cmp-pick': { const p = (ui.cmpPair || ['N', 'S']).slice(); p[+el.dataset.side] = el.dataset.r; ui.cmpPair = p; rerenderKeepScroll(); break; }
    case 'rc-go': { const tr = $('#rc-track'); if (tr) tr.scrollTo({ left: tr.children[+el.dataset.i].offsetLeft - tr.offsetLeft, behavior: 'smooth' }); break; }
    case 'qz-topic': ui.qzTopic = el.dataset.v; rerenderKeepScroll(); break;
    case 'qz-start': quizStart(); render(); window.scrollTo(0, 0); break;
    case 'qz-pick': quizAnswer(+el.dataset.i); rerenderKeepScroll(); break;
    case 'qz-next': { const qz = ui.qz; if (qz.i + 1 < QZ_LEN) { qz.i++; qz.picked = null; qz.deadline = null; } else quizFinish(); render(); window.scrollTo(0, 0); break; }
    case 'qz-again': quizStart(); render(); window.scrollTo(0, 0); break;
    case 'qz-exit': ui.qz = null; go('explore'); break;
    case 'fr-mode': ui.frMode = el.dataset.m; rerenderKeepScroll(); break;
    case 'fr-motion': try { DeviceMotionEvent.requestPermission().then((s) => toast(s === 'granted' ? 'Đã bật. Hãy lắc nhẹ điện thoại.' : 'Chưa được cấp quyền cảm biến.')).catch(() => toast('Trình duyệt này chặn cảm biến chuyển động. Hãy dùng nút bấm.')); } catch (err) { toast('Trình duyệt này chặn cảm biến chuyển động. Hãy dùng nút bấm.'); } break;
    case 'fr-draw': {
      if (ui.frAnim) break; const type = (ui.frMode || 'que') === 'chu' ? 'CALLIGRAPHY' : 'FORTUNE';
      ui.frAnim = true; rerenderKeepScroll(); try { navigator.vibrate && navigator.vibrate(40); } catch (err) {}
      setTimeout(() => { const log = drawFortune(type); ui.frAnim = false; try { navigator.vibrate && navigator.vibrate([30, 40, 30]); } catch (err) {} go('ket-qua-' + log.id); }, REDUCED ? 200 : 1700);
      break;
    }
    case 'sg': { ui.share = ui.share || { ratio: 'story', theme: 'son', name: false }; ui.share[el.dataset.k] = el.dataset.v; rerenderKeepScroll(); break; }
    case 'sg-make': {
      const sh = ui.share || (ui.share = { ratio: 'story', theme: 'son', name: false }), p = profile();
      if (el.dataset.quiz) { const qz = ui.qz, st = quizStats(); makeShare({ ratio: sh.ratio, theme: 'son', eyebrow: 'Đố vui văn hóa · ' + EX.TOPICS[qz.topic], big: qz.score + ' / ' + QZ_LEN, sub: 'Danh hiệu: ' + quizTitle(st.correct)[1], lines: [qz.score === QZ_LEN ? 'Tuyệt đối! Người giữ nếp thật sự.' : 'Bạn hiểu phong tục Việt đến đâu?', 'Thử sức cùng mình nhé!'] }); break; }
      const log = fortuneLogs().find((l) => l.id === el.dataset.id), it = fortuneItem(log), isQ = log.type === 'FORTUNE';
      makeShare({ ratio: sh.ratio, theme: sh.theme, eyebrow: (isQ ? 'Quẻ thông điệp · ' : 'Chữ đầu ngày · ') + log.date_key.split('-').reverse().join('/'), big: isQ ? 'Quẻ ' + it.name : it.word, bigScript: !isQ, sub: isQ ? it.sub : it.meaning, lines: it.poem, advice: it.advice, name: sh.name && p.full_name ? p.full_name : '' });
      break;
    }
    case 'sg-share': shareCard(); break;
    case 'sg-copy': copyCard(); break;
    case 'cap-tab': ui.capTab = el.dataset.t; rerenderKeepScroll(); break;
    case 'cap-demo': {
      const w = { id: 'w' + Date.now().toString(36), title: 'Thẻ mẫu: gửi mình của tháng trước', content: 'Mong mình giữ được thói quen đọc sách mỗi tối, gọi cho bố mẹ mỗi tuần và bớt cáu gắt khi mệt. Hy vọng khi mở thẻ này, mình đã làm được ít nhất một điều.', template_id: 'mai-vang', font_id: 'thu-phap', image_uri: '', created_at: new Date().toISOString(), created_jd: TODAY - 30, unlock_date: dateKey(TODAY), unlock_jd: TODAY, unlock_label: 'hôm nay (thẻ mẫu)', status: 'SEALED', reflection_state: null, notified: false, demo: true };
      saveWishes(wishes().concat(w)); rerenderKeepScroll(); break;
    }
    case 'wd-tpl': ui.wd.template_id = el.dataset.v; rerenderKeepScroll(); break;
    case 'wd-font': ui.wd.font_id = el.dataset.v; rerenderKeepScroll(); break;
    case 'wd-next': ui.wd.step++; render(); window.scrollTo(0, 0); break;
    case 'wd-back': ui.wd.step--; render(); window.scrollTo(0, 0); break;
    case 'wd-unlock': ui.wd.unlock_key = el.dataset.v; rerenderKeepScroll(); break;
    case 'wd-img-del': ui.wd.image_uri = ''; rerenderKeepScroll(); break;
    case 'wd-seal': sealWish(); break;
    case 'wish-open': {
      const st = $('#seal-stage'); if (st) st.classList.add('opening');
      setTimeout(() => { const all = wishes(), w = all.find((x) => x.id === el.dataset.id); if (w) { w.status = 'UNLOCKED'; w.opened_jd = TODAY; saveWishes(all); } render(); window.scrollTo(0, 0); }, REDUCED ? 100 : 1400);
      break;
    }
    case 'wish-reflect': { const all = wishes(), w = all.find((x) => x.id === el.dataset.id); w.reflection_state = el.dataset.v; saveWishes(all); rerenderKeepScroll(); toast(el.dataset.v === 'DONE' ? 'Chúc mừng bạn!' : 'Cố lên, bạn đang đi đúng hướng.'); break; }
    case 'wish-del-ask': ui.wishDelAsk = el.dataset.id; rerenderKeepScroll(); break;
    case 'wish-del-cancel': ui.wishDelAsk = null; rerenderKeepScroll(); break;
    case 'wish-del': saveWishes(wishes().filter((x) => x.id !== el.dataset.id)); ui.wishDelAsk = null; go('hop-thoi-gian'); toast('Đã xóa tâm nguyện'); break;
    case 'htab': ui.hTab[el.dataset.h] = el.dataset.t; rerenderKeepScroll(); break;
    case 'h-region': {
      saveProfile({ region: el.dataset.r }); rerenderKeepScroll(); toast(`Đã đặt ${S.REGIONS[el.dataset.r]} làm vùng mặc định`); break;
    }
    case 'info': ui.openInfo[el.dataset.id] = !ui.openInfo[el.dataset.id]; rerenderKeepScroll(); break;
    case 'del-custom': {
      const all = store.get('custom', {}), hid = el.dataset.h;
      all[hid] = (all[hid] || []).filter((c) => c.id !== el.dataset.id); store.set('custom', all);
      const ch = store.get('checks', {}); if (ch[hid]) delete ch[hid][el.dataset.id]; store.set('checks', ch);
      rerenderKeepScroll(); break;
    }
    case 'reset-ask': ui.resetAsk = el.dataset.h; rerenderKeepScroll(); break;
    case 'reset-cancel': ui.resetAsk = null; rerenderKeepScroll(); break;
    case 'reset-do': { const ch = store.get('checks', {}); ch[el.dataset.h] = {}; store.set('checks', ch); ui.resetAsk = null; rerenderKeepScroll(); toast('Đã đặt lại checklist'); break; }
    case 'wipe-ask': ui.wipeAsk = true; rerenderKeepScroll(); break;
    case 'wipe-cancel': ui.wipeAsk = false; rerenderKeepScroll(); break;
    case 'wipe-do': store.wipe(); ui.wipeAsk = false; location.hash = ''; render(); break;
    /* Focus */
    case 'f-exit': go(lastPrayerHash()); break;
    case 'f-play': F.playing ? stopScroll() : playScroll(); break;
    case 'f-speed': saveSettings({ speed: +el.dataset.s }); document.querySelectorAll('[data-act="f-speed"]').forEach((b) => b.setAttribute('aria-pressed', b === el)); break;
    case 'f-font': {
      const sc = $('#fscroll'), ratio = sc.scrollTop / Math.max(1, sc.scrollHeight);
      const f = Math.max(18, Math.min(30, settings().font + +el.dataset.d)); saveSettings({ font: f });
      $('#ftext').style.fontSize = f + 'px'; $('#fsize').textContent = f + 'pt'; sc.scrollTop = ratio * sc.scrollHeight; break;
    }
    case 'f-sound': saveSettings({ sound: el.dataset.k }); document.querySelectorAll('[data-act="f-sound"]').forEach((b) => b.setAttribute('aria-pressed', b === el)); Sound.start(el.dataset.k); break;
  }
});
let saveT;
function autosave() {
  const st = $('#pf-status'); if (st) { st.textContent = 'Đang lưu…'; st.classList.remove('ok'); }
  clearTimeout(saveT);
  saveT = setTimeout(() => { saveProfile(draftToProfile(drafts.pf)); const s2 = $('#pf-status'); if (s2) { s2.textContent = 'Đã lưu'; s2.classList.add('ok'); } }, 450);
}
document.addEventListener('focusout', (e) => {
  const t = e.target; if (!t.dataset || !t.dataset.ns || !/-name$/.test(t.id)) return;
  const v = titleCase(t.value); if (v !== t.value) { t.value = v; readPf(t.dataset.ns); refreshPf(t.dataset.ns); if (t.dataset.ns === 'pf') autosave(); }
});
document.addEventListener('keydown', (e) => {
  const t = e.target; if (e.key !== 'Enter' || !t.dataset || !t.dataset.ns || t.tagName !== 'INPUT' || t.type === 'checkbox') return;
  const order = ['name', 'year', 'prov', 'detail'], i = order.findIndex((k) => t.id.endsWith('-' + k));
  if (i >= 0 && i < order.length - 1) { e.preventDefault(); $(`#${t.dataset.ns}-${order[i + 1]}`).focus(); }
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'wd-title' && ui.wd) { ui.wd.title = e.target.value; const t = $('.wd-preview .wc-title'); if (t) t.textContent = e.target.value; else if (e.target.value) rerenderKeepScroll(); return; }
  if (e.target.id === 'wd-content' && ui.wd) {
    const had = ui.wd.content.trim().length > 0; ui.wd.content = e.target.value; $('#wd-count').textContent = e.target.value.length + '/300 ký tự';
    const p = $('.wd-preview .wc-text'); if (p) p.textContent = e.target.value || 'Lời tâm nguyện của bạn sẽ hiện ở đây…';
    const nb = $('[data-act="wd-next"]'); if (nb) nb.disabled = !e.target.value.trim(); return;
  }
  if (e.target.dataset && e.target.dataset.ns) { const ns = e.target.dataset.ns; readPf(ns); refreshPf(ns); if (ns === 'pf') autosave(); return; }
  if (e.target.id === 'q') { ui.q = e.target.value; $('#plist').innerHTML = prayerListHtml(); }
  if (e.target.id === 'wish') {
    const w = store.get('wishes', {}); w[parseRoute().id] = e.target.value; store.set('wishes', w);
    const ph = $('.prayer .wish, .prayer .wish-ph');
    if (ph) { const v = e.target.value.trim(); ph.className = v ? 'wish' : 'wish-ph'; ph.textContent = v || 'Phần tâm nguyện của bạn. Viết ở ô bên dưới, hoặc nói tự nhiên theo gợi ý.'; }
  }
});
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.dataset.ck) {
    const ch = store.get('checks', {}); ch[t.dataset.ck] = ch[t.dataset.ck] || {};
    if (t.checked) ch[t.dataset.ck][t.dataset.id] = true; else delete ch[t.dataset.ck][t.dataset.id];
    store.set('checks', ch); rerenderKeepScroll();
  }
  if (t.dataset.nt) { saveSettings({ [t.dataset.nt]: t.checked }); rerenderKeepScroll(); }
  if (t.id === 'qz-timed') ui.qzTimed = t.checked;
  if (t.id === 'sg-name') { ui.share = ui.share || { ratio: 'story', theme: 'son', name: false }; ui.share.name = t.checked; }
  if (t.id === 'wd-date' && ui.wd) { ui.wd.custom = t.value; ui.wd.unlock_key = 'custom'; rerenderKeepScroll(); }
  if (t.id === 'wd-file' && ui.wd && t.files && t.files[0]) { readImage(t.files[0]).then((u) => { ui.wd.image_uri = u; rerenderKeepScroll(); }).catch(() => toast('Không đọc được ảnh này.')); }
  if (t.dataset && t.dataset.ns) { readPf(t.dataset.ns); refreshPf(t.dataset.ns); if (t.dataset.ns === 'pf') autosave(); }
});
document.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  const pfOk = (ns) => { const d = drafts[ns]; d.full_name = titleCase(d.full_name); if (d.year_text && !yearValid(d.birth_year)) { $(`#${ns}-year`).focus(); refreshPf(ns); return false; } return true; };
  if (f.id === 'ob-form') {
    readPf('ob'); if (!pfOk('ob')) return;
    saveProfile(draftToProfile(drafts.ob));
    saveSettings({ onboarded: true }); location.hash = 'today'; render(); toast('Đã lưu hồ sơ');
  } else if (f.id === 'pf-form') {
    readPf('pf'); if (pfOk('pf')) { saveProfile(draftToProfile(drafts.pf)); toast('Đã lưu thông tin'); }
  } else if (f.id === 'sheet-form') {
    readPf('sh'); if (!pfOk('sh')) return;
    saveProfile(Object.assign(draftToProfile(drafts.sh), { region: profile().region || drafts.sh.region }));
    closeLayer(); rerenderKeepScroll(); toast('Đã điền vào bài khấn');
  } else if (f.id === 'add-form') {
    const name = $('#add-name').value.trim(); if (!name) { $('#add-name').focus(); return; }
    const hid = f.dataset.h, all = store.get('custom', {});
    (all[hid] = all[hid] || []).push({ id: 'c' + Date.now().toString(36), holiday: hid, region: 'ALL', cat: $('#add-cat').value, name });
    store.set('custom', all); rerenderKeepScroll(); toast('Đã thêm vào checklist');
  }
});

render();
playSplash();
})();
