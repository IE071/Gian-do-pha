// Phần 3 của đợt 4 phần: điều kiện dừng thống nhất (một số %, hai số %, một đường, một điểm).
// Số liệu K2SO4–MgSO4–H2O là của người dùng (test/du-lieu-that.js), 25 °C. Bộ nguyên tử khối: IUPAC. Dung sai so với tài liệu ±0,1.
import { nhom, test, gan, dung } from './bo-chay.js';
import { THAT3_K2SO4_MGSO4 } from './du-lieu-that.js';
import { du3, giai3, het, namBuocKhop } from './tro-giup-bai.js';
import { boi3, chatRan3, dsDiem3, dsDuong3 } from '../js/tinh/bai-3ct.js';
import { chuanGianDo } from '../js/du-lieu/gian-do.js';

const HE = THAT3_K2SO4_MGSO4;
const G = chuanGianDo({ bangId: [HE.bang[0].id, null] });
const DAU = { m: 100, a: 8, b: 2 };
const giai = (id, de) => giai3(HE, id, { ...DAU, ...de }, {}, G);
/** Điểm dừng và lượng nước đã bớt, đọc từ kết quả. */
const dungO = (kq) => {
  namBuocKhop(kq);
  const d = kq.donBay[0];
  return { a: d.M.A.so(), b: d.M.B.so(), con: d.kq.tong.so() };
};
const kiem = (kq, a, b, bot) => {
  const r = dungO(kq);
  gan(r.a, a, 0.1);
  gan(r.b, b, 0.1);
  gan(100 - r.con, bot, 0.1);
};
const c = () => boi3(du3(HE, G), { lop: 0 });
const khoa = (ds, loc) => {
  const x = ds.find((d) => loc(d.ten));
  dung(x, ds.map((d) => d.ten).join(' | '));
  return x.khoa;
};

nhom('Phần 3: điều kiện dừng (25 °C, A1 = 8 % K₂SO₄ + 2 % MgSO₄, 100 kg, bộ IUPAC)', () => {
  test('bay hơi tới bão hòa K₂SO₄: A2 ≈ (10,83; 2,71), bay hơi ≈ 26,1 kg', () => kiem(giai('bay-hoi-bao-hoa', {}), 10.83, 2.71, 26.1));
  test('chạm nhánh K₂SO₄ cho cùng kết quả', () => {
    const duong = khoa(dsDuong3(c()), (t) => t === 'nhánh bão hòa arcanit (K₂SO₄)' || /^nhánh bão hòa .*K₂SO₄\)?$/.test(t));
    kiem(giai('bay-hoi-diem', { cachDung: 'duong', duong }), 10.83, 2.71, 26.1);
  });
  test('tới cạnh K₂SO₄ – P (muối kép bắt đầu kết tinh): ≈ (36,1; 9,0), bay hơi ≈ 77,9 kg', () => {
    const duong = khoa(dsDuong3(c()), (t) => /^đường nối .* – .*K₂SO₄\)?$/.test(t));
    const kq = giai('bay-hoi-diem', { cachDung: 'duong', duong });
    kiem(kq, 36.1, 9.0, 77.9);
  });
  test('chỉ nhập 42 % K₂SO₄: còn 19,05 kg, bay hơi 80,95 kg', () => kiem(giai('bay-hoi-diem', { cachDung: 'so', aP: 42 }), 42, 10.5, 80.95));
  test('nhập 42 % và 10,5 %: khớp, không cảnh báo', () => {
    const kq = giai('bay-hoi-diem', { aP: 42, bP: '10,5' });
    kiem(kq, 42, 10.5, 80.95);
    dung(!/Lưu ý|không nằm trên/.test(het(kq)), het(kq));
  });
  test('nhập 42 % và 20 %: không nằm trên tia bay hơi, có điểm gần nhất', () => {
    const kq = giai('bay-hoi-diem', { aP: 42, bP: 20 });
    dung(kq.khongDuoc?.[0].includes('không nằm trên tia bay hơi') && kq.khongDuoc[0].includes('bay hơi không thể tới đó'), het(kq));
    dung(kq.khongDuoc[1].includes('Điểm gần nhất trên tia bay hơi'), het(kq));
  });
  test('tới một điểm có tên không nằm trên tia: báo, không giải', () => {
    const diemTen = khoa(dsDiem3(c()), (t) => t.startsWith('đỉnh K₂SO₄'));
    const kq = giai('bay-hoi-diem', { cachDung: 'diem', diemTen });
    dung(kq.khongDuoc?.[0].includes('không nằm trên tia bay hơi'), het(kq));
  });
  test('thêm muối cũng dùng được: một số %', () => {
    const kq = giai('them-muoi-bao-hoa', { ran: khoa(chatRan3(c()).map((x) => ({ khoa: x.khoa, ten: x.ten })), (t) => t === 'K₂SO₄'), cachDung: 'so', aP: 10 });
    namBuocKhop(kq);
    gan(kq.donBay[0].kq.tong.so(), 102.22, 0.1);
  });
});
