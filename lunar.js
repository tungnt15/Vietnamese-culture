/* Âm lịch Việt Nam – thuật toán Hồ Ngọc Đức, múi giờ UTC+7 */
(function (g) {
  const TZ = 7;
  const INT = Math.floor;
  function jdFromDate(dd, mm, yy) {
    const a = INT((14 - mm) / 12), y = yy + 4800 - a, m = mm + 12 * a - 3;
    let jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
    if (jd < 2299161) jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
    return jd;
  }
  function jdToDate(jd) {
    let a, b, c;
    if (jd > 2299160) { a = jd + 32044; b = INT((4 * a + 3) / 146097); c = a - INT((b * 146097) / 4); }
    else { b = 0; c = jd + 32082; }
    const d = INT((4 * c + 3) / 1461), e = c - INT((1461 * d) / 4), m = INT((5 * e + 2) / 153);
    return [e - INT((153 * m + 2) / 5) + 1, m + 3 - 12 * INT(m / 10), b * 100 + d - 4800 + INT(m / 10)];
  }
  function newMoon(k) {
    const T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = Math.PI / 180;
    let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
    C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
    C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
    C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
    C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
    C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
    C1 = C1 + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
    const deltat = T < -11
      ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
      : -0.000278 + 0.000265 * T + 0.000262 * T2;
    return Jd1 + C1 - deltat;
  }
  function sunLongitudeRad(jdn) {
    const T = (jdn - 2451545.0) / 36525, T2 = T * T, dr = Math.PI / 180;
    const M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    let DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
    DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
    let L = (L0 + DL) * dr;
    return L - Math.PI * 2 * INT(L / (Math.PI * 2));
  }
  const sunSector = (dn) => INT(sunLongitudeRad(dn - 0.5 - TZ / 24) / Math.PI * 6);
  const newMoonDay = (k) => INT(newMoon(k) + 0.5 + TZ / 24);
  function lunarMonth11(yy) {
    const k = INT((jdFromDate(31, 12, yy) - 2415021) / 29.530588853);
    let nm = newMoonDay(k);
    if (sunSector(nm) >= 9) nm = newMoonDay(k - 1);
    return nm;
  }
  function leapMonthOffset(a11) {
    const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
    let last, i = 1, arc = sunSector(newMoonDay(k + i));
    do { last = arc; i++; arc = sunSector(newMoonDay(k + i)); } while (arc !== last && i < 14);
    return i - 1;
  }
  function solar2lunar(dd, mm, yy) {
    const dn = jdFromDate(dd, mm, yy);
    const k = INT((dn - 2415021.076998695) / 29.530588853);
    let ms = newMoonDay(k + 1);
    if (ms > dn) ms = newMoonDay(k);
    let a11 = lunarMonth11(yy), b11 = a11, ly;
    if (a11 >= ms) { ly = yy; a11 = lunarMonth11(yy - 1); }
    else { ly = yy + 1; b11 = lunarMonth11(yy + 1); }
    const day = dn - ms + 1, diff = INT((ms - a11) / 29);
    let leap = 0, month = diff + 11;
    if (b11 - a11 > 365) {
      const lo = leapMonthOffset(a11);
      if (diff >= lo) { month = diff + 10; if (diff === lo) leap = 1; }
    }
    if (month > 12) month -= 12;
    if (month >= 11 && diff < 4) ly -= 1;
    return { day, month, year: ly, leap: !!leap, jd: dn };
  }
  function lunar2solar(ld, lm, ly, leap) {
    let a11, b11;
    if (lm < 11) { a11 = lunarMonth11(ly - 1); b11 = lunarMonth11(ly); }
    else { a11 = lunarMonth11(ly); b11 = lunarMonth11(ly + 1); }
    const k = INT(0.5 + (a11 - 2415021.076998695) / 29.530588853);
    let off = lm - 11; if (off < 0) off += 12;
    if (b11 - a11 > 365) {
      const lo = leapMonthOffset(a11);
      let lmn = lo - 2; if (lmn < 0) lmn += 12;
      if (leap && lm !== lmn) return null;
      if (leap || off >= lo) off += 1;
    }
    const [d, m, y] = jdToDate(newMoonDay(k + off) + ld - 1);
    return { d, m, y };
  }
  /* Số ngày của tháng âm (29/30) — dùng cho Giao thừa */
  function lunarMonthLength(lm, ly, leap) {
    const s = lunar2solar(1, lm, ly, leap); if (!s) return 0;
    const jd = jdFromDate(s.d, s.m, s.y);
    for (let L = 30; L >= 29; L--) {
      const t = jdToDate(jd + L - 1), l = solar2lunar(t[0], t[1], t[2]);
      if (l.month === lm && l.day === L) return L;
    }
    return 29;
  }
  /* Ngày (dương) bắt đầu tiết khí có kinh độ mặt trời = deg, trong năm yy */
  function solarTermDate(deg, yy, approxMonth) {
    const target = deg * Math.PI / 180;
    let jd = jdFromDate(1, approxMonth, yy) - 10;
    for (let i = 0; i < 60; i++, jd++) {
      const end = sunLongitudeRad(jd + 0.5 - TZ / 24), start = sunLongitudeRad(jd - 0.5 - TZ / 24);
      const crossed = deg === 0 ? end < start : start < target && end >= target;
      if (crossed) { const [d, m, y] = jdToDate(jd); return { d, m, y }; }
    }
    return null;
  }
  const CAN = ['Giáp','Ất','Bính','Đinh','Mậu','Kỷ','Canh','Tân','Nhâm','Quý'];
  const CHI = ['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
  const yearCanChi = (y) => CAN[(y + 6) % 10] + ' ' + CHI[(y + 8) % 12];
  const monthCanChi = (m, y) => CAN[(y * 12 + m + 3) % 10] + ' ' + CHI[(m + 1) % 12];
  const dayCanChi = (jd) => CAN[(jd + 9) % 10] + ' ' + CHI[(jd + 1) % 12];
  const GIO_HD = ['110100101100','001101001011','110011010010','101100110100','001011001101','010010110011'];
  function gioHoangDao(jd) {
    const pat = GIO_HD[((jd + 1) % 12) % 6], out = [];
    for (let i = 0; i < 12; i++) if (pat[i] === '1') {
      const s = (i * 2 + 23) % 24, e = (i * 2 + 1) % 24;
      out.push({ chi: CHI[i], from: s, to: e });
    }
    return out;
  }
  const TERMS = ['Xuân phân','Thanh minh','Cốc vũ','Lập hạ','Tiểu mãn','Mang chủng','Hạ chí','Tiểu thử','Đại thử','Lập thu','Xử thử','Bạch lộ','Thu phân','Hàn lộ','Sương giáng','Lập đông','Tiểu tuyết','Đại tuyết','Đông chí','Tiểu hàn','Đại hàn','Lập xuân','Vũ thủy','Kinh trập'];
  /* Tiết khí của ngày (theo kinh độ Mặt Trời cuối ngày, giờ VN) */
  const solarTerm = (jd) => TERMS[INT(sunLongitudeRad(jd + 0.5 - TZ / 24) / (Math.PI / 12)) % 24];
  /* 12 thần trực nhật: Hoàng đạo/Hắc đạo theo tháng âm và Chi của ngày */
  const THAN = [['Thanh Long', 1], ['Minh Đường', 1], ['Thiên Hình', 0], ['Chu Tước', 0], ['Kim Quỹ', 1], ['Kim Đường', 1], ['Bạch Hổ', 0], ['Ngọc Đường', 1], ['Thiên Lao', 0], ['Huyền Vũ', 0], ['Tư Mệnh', 1], ['Câu Trận', 0]];
  function dayGod(jd, lunarMonth) {
    const start = [0, 2, 4, 6, 8, 10][(lunarMonth - 1) % 6];
    const t = THAN[((jd + 1) % 12 - start + 12) % 12];
    return { name: t[0], good: !!t[1] };
  }
  const ANIMALS = ['Chuột', 'Trâu', 'Hổ', 'Mèo', 'Rồng', 'Rắn', 'Ngựa', 'Dê', 'Khỉ', 'Gà', 'Chó', 'Lợn'];
  const MONTH_NAMES = ['Giêng','Hai','Ba','Tư','Năm','Sáu','Bảy','Tám','Chín','Mười','Mười Một','Chạp'];
  g.Lunar = { jdFromDate, jdToDate, solar2lunar, lunar2solar, lunarMonthLength, solarTermDate,
    yearCanChi, monthCanChi, dayCanChi, gioHoangDao, solarTerm, dayGod, ANIMALS, CAN, CHI, MONTH_NAMES };
})(typeof window !== 'undefined' ? window : globalThis);
