// Đề mẫu của người dùng, giải trên số liệu người dùng đưa (test/du-lieu-that.js, app không nạp). Số mong đợi tính tay bằng số thực.
import { nhom, test, bang, gan, dung } from './bo-chay.js';
import { CHU_KNO3, CHU_NACL, CHU_NACL_NA2SO4, THAT2_KNO3, THAT2_NACL, THAT3_NACL_NA2SO4 } from './du-lieu-that.js';
import { chuanGianDo } from '../js/du-lieu/gian-do.js';
import { docBang, doanCot, sangDong, gomTheoNhietDo } from '../js/du-lieu/doc-bang.js';
import { giai2, giai3, co, het, luong, luongCua, namBuocKhop } from './tro-giup-bai.js';
import { khoaChat } from '../js/tinh/cong-thuc.js';
import { PhanSo } from '../js/tinh/phan-so.js';

const KG = { dv: 'kg' };
const so = (x) => PhanSo.tao(String(x)).chuoi(2);
const T0 = chuanGianDo({ bangId: ['that-3-t0'] });
const T25 = chuanGianDo({ bangId: ['that-3-t25'] });
const MIRA = khoaChat('Na2SO4·10H2O');
const THEN = khoaChat('Na2SO4');
const HYD2 = khoaChat('NaCl·2H2O');
const X_MIRA = 14200 / 322; // % Na2SO4 trong Na2SO4·10H2O, nguyên tử khối trên lớp
const X_HYD2 = 5850 / 94.5; // % NaCl trong NaCl·2H2O

nhom('đọc bảng người dùng dán', () => {
  test('bảng KNO₃–H₂O ngăn bằng "; ": đủ 17 dòng, ba cột', () => {
    const b = docBang(CHU_KNO3);
    bang(b.hang.length, 17);
    bang(doanCot(b, 'KNO3', ''), ['nhietDo', 'a', 'pha']);
    bang(b.hang[2], ['-2,9', '10,0', 'Nước đá + KNO3']);
  });
  test('dòng thiếu dấu ";" không làm hỏng cả bảng, có cảnh báo đúng dòng đó', () => {
    const b = docBang(CHU_NACL);
    bang(b.hang.length, 12);
    bang(b.hang[0], ['-5', '7,1', 'Nước đá']);
    bang(b.hang[5], ['0,15', '26,3', 'NaCl + NaCl.2H2O']);
    const { canhBao } = sangDong(b, doanCot(b, 'NaCl', ''), {});
    dung(canhBao.some((x) => x.startsWith('Dòng 2:') && x.includes('18,9 Nước đá')), canhBao.join('\n'));
  });
  test('bảng 3 cấu tử có cột nhiệt độ: tách được hai nhiệt độ 0 và 25 °C', () => {
    const b = docBang(CHU_NACL_NA2SO4);
    const vai = doanCot(b, 'NaCl', 'Na2SO4');
    bang(vai, ['nhietDo', 'a', 'b', 'pha']);
    const nhomT = gomTheoNhietDo(sangDong(b, vai, {}).dong);
    bang(nhomT.map((x) => [x.nhietDo, x.dong.length]), [['0', 7], ['25', 9]]);
  });
});

nhom('đề mẫu KNO₃–H₂O', () => {
  test('(1) và (6) bay hơi đẳng nhiệt 90 °C tới vừa bão hòa: 70,24 kg nước', () => {
    const kq = giai2(THAT2_KNO3, 'bay-hoi-bao-hoa', { m: 100, a: 20, t: 90 }, KG);
    namBuocKhop(kq);
    co(kq, 'Cho hệ ban đầu M₀ (90 °C; 20 % KNO₃), khối lượng 100 kg.', `Nước bay hơi: ${so(100 - 2000 / 67.2)} kg.`);
  });
  test('(2) làm lạnh N₀ (80 °C; 50 %) xuống 15 °C', () => {
    const kq = giai2(THAT2_KNO3, 'doi-nhiet-do', { m: 100, a: 50, t: 80, t2: 15 }, KG);
    namBuocKhop(kq);
    const tKt = 50 + 10 * (50 - 46.1) / (52.4 - 46.1);
    const cL = 17.5 + (24 - 17.5) / 2;
    const mS = 100 * (50 - cL) / (100 - cL);
    co(kq, `${so(tKt)} °C`, 'nội suy');
    gan(luongCua(kq.donBay[0], 'S'), mS, 1e-9);
    bang(luong(kq.donBay[0]), [`L: ${so(100 - mS)}`, `S: ${so(mS)}`]);
    co(giai2(THAT2_KNO3, 'nhiet-do-ket-tinh', { a: 50, t: 80 }), `ở ${so(tKt)} °C (M₁)`);
  });
  test('(3) cô đẳng nhiệt 90 °C tới cả hệ 90 % KNO₃', () => {
    const kq = giai2(THAT2_KNO3, 'bay-hoi-phan-tram', { m: 100, a: 20, t: 90, x: 90 }, KG);
    namBuocKhop(kq);
    const m = 2000 / 90;
    const mS = m * (90 - 67.2) / (100 - 67.2);
    co(kq, `Nước bay hơi: ${so(100 - m)} kg.`);
    bang(luong(kq.donBay[0]), [`L: ${so(m - mS)}`, `S: ${so(mS)}`]);
  });
  test('(4) P₀ (40 °C; 70 %) thêm nước tới cả hệ 30 %', () => {
    const kq = giai2(THAT2_KNO3, 'them-nuoc-phan-tram', { m: 100, a: 70, t: 40, x: 30 }, KG);
    namBuocKhop(kq);
    co(kq, `Nước thêm vào: ${so(7000 / 30 - 100)} kg.`, so(100 * 31 / 61));
  });
  test('(5) hệ đã có tinh thể: thêm nước tới vừa bão hòa', () => {
    const kq = giai2(THAT2_KNO3, 'them-nuoc-tan-het', { m: 100, a: 70, t: 40 }, KG);
    namBuocKhop(kq);
    co(kq, `Nước thêm vào: ${so(7000 / 39 - 100)} kg.`);
  });
});

nhom('đề mẫu NaCl–H₂O', () => {
  test('làm lạnh 40 % từ 40 °C xuống −21,2 °C: qua điểm chuyển 0,15 °C, hai trường hợp ở eutecti', () => {
    const kq = giai2(THAT2_NACL, 'doi-nhiet-do', { m: 100, a: 40, t: 40, t2: '-21.2' }, KG);
    namBuocKhop(kq);
    bang(kq.donBay.length, 2);
    gan(luongCua(kq.donBay[0], HYD2), 100 * (40 - 23.3) / (X_HYD2 - 23.3), 1e-9);
    gan(luongCua(kq.donBay[1], HYD2), 100 * 40 / X_HYD2, 1e-9);
    co(kq, '0,15 °C', so(100 * (40 - 26.7) / (100 - 26.7)));
  });
  test('làm lạnh tới khi chất rắn thứ hai bắt đầu kết tinh: gặp điểm chuyển 0,15 °C trước', () => {
    const kq = giai2(THAT2_NACL, 'lam-lanh-eutecti', { m: 100, a: 40, t: 40 }, KG);
    namBuocKhop(kq);
    co(kq, 'Chất rắn thứ hai bắt đầu kết tinh ở 0,15 °C (điểm chuyển pha P).');
    gan(luongCua(kq.donBay[1], HYD2), 100 * (40 - 26.3) / (X_HYD2 - 26.3), 1e-9);
  });
  test('bảng không có dòng 0 °C, 0 %: vẫn đọc được phía nước đá từ −5 °C', () => {
    const kq = giai2(THAT2_NACL, 'trang-thai', { m: 100, a: 10, t: -10 }, KG);
    namBuocKhop(kq);
    co(kq, 'nước đá');
  });
});

nhom('đề mẫu NaCl–Na₂SO₄–H₂O', () => {
  test('hệ 1 (5 % NaCl, 10 % Na₂SO₄) ở 0 °C: dung dịch và mirabilit', () => {
    const kq = giai3(THAT3_NACL_NA2SO4, 'trang-thai', { m: 100, a: 5, b: 10 }, KG, T0);
    namBuocKhop(kq);
    const u = 7.2 / (X_MIRA - 10 - 1.2);
    gan(luongCua(kq.donBay[0], MIRA), 100 - 100 / (1 + u), 1e-9);
    co(kq, 'mirabilit (Na₂SO₄·10H₂O)');
  });
  test('hệ 1 ở 0 °C: thêm nước tới khi mirabilit tan hết', () => {
    const kq = giai3(THAT3_NACL_NA2SO4, 'them-nuoc-tan-het', { m: 100, a: 5, b: 10 }, KG, T0);
    namBuocKhop(kq);
    const aL = 4.6 / (2 + 1.8 / 5);
    co(kq, `Nước thêm vào: ${so(500 / aL - 100)} kg.`);
  });
  test('hệ 1 ở 25 °C chưa bão hòa; bay hơi tới vừa bão hòa: 39 kg nước, mirabilit kết tinh', () => {
    const tt = giai3(THAT3_NACL_NA2SO4, 'trang-thai', { m: 100, a: 5, b: 10 }, KG, T25);
    namBuocKhop(tt);
    co(tt, 'chưa bão hòa');
    const kq = giai3(THAT3_NACL_NA2SO4, 'bay-hoi-bao-hoa', { m: 100, a: 5, b: 10 }, KG, T25);
    namBuocKhop(kq);
    co(kq, 'Nước bay hơi: 39,00 kg.', 'mirabilit (Na₂SO₄·10H₂O)');
  });
  test('hệ 1 ở 25 °C: bay hơi tiếp thì thenardit kết tinh khi chạm đường nối E với điểm mirabilit', () => {
    const kq = giai3(THAT3_NACL_NA2SO4, 'bay-hoi-muoi-hai', { m: 100, a: 5, b: 10 }, KG, T25);
    namBuocKhop(kq);
    const aP = X_MIRA / (2 + (X_MIRA - 15) / 14);
    co(kq, `Nước bay hơi: ${so(100 - 500 / aP)} kg.`, 'thenardit (Na₂SO₄)');
  });
  test('hệ 1 ở 25 °C: thêm Na₂SO₄ khan tới vừa bão hòa, chất kết tinh là mirabilit', () => {
    const kq = giai3(THAT3_NACL_NA2SO4, 'them-muoi-bao-hoa', { m: 100, a: 5, b: 10, ran: THEN }, KG, T25);
    namBuocKhop(kq);
    co(kq, `thêm vào: ${so(100 * 86 / 78.2 - 100)} kg.`, 'chất kết tinh là mirabilit (Na₂SO₄·10H₂O) chứ không phải thenardit (Na₂SO₄)');
  });
  test('(2) hệ 1 ở 0 °C: thêm Na₂SO₄ khan để thu nhiều mirabilit nhất (mẹo: NaCl không đổi)', () => {
    const kq = giai3(THAT3_NACL_NA2SO4, 'them-muoi-nhieu-nhat', { m: 100, a: 5, b: 10, ran: 'khan-B', ranThu: MIRA }, KG, T0);
    namBuocKhop(kq);
    // Giao của đường M₀ → đỉnh Na₂SO₄ với đường nối E (25,65; 1,2) và điểm mirabilit: M₁ = E + u(S − E).
    const k = 25.65 / 5;
    const u = (90 * (k - 1) - 8.8) / (90 * k - X_MIRA + 1.2);
    const mM1 = 500 / (25.65 * (1 - u));
    co(kq, `Na₂SO₄ khan thêm vào: ${so(mM1 - 100)} kg.`, `Thu được nhiều nhất ${so(u * mM1)} kg mirabilit (Na₂SO₄·10H₂O) còn sạch.`,
      'Cách nhanh: Na₂SO₄ khan không chứa NaCl nên lượng NaCl của cả hệ giữ nguyên, 5,00 kg.');
  });
});
