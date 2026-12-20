// Phần 4 của đợt 4 phần: chu trình tách K2SO4 và MgSO4 có dòng quay vòng (phương án A).
// Số liệu là của người dùng (test/du-lieu-that.js), bảng 50 °C và 25 °C. F = 100 kg (25 % K2SO4, 75 % MgSO4 khan).
// Bộ nguyên tử khối: IUPAC (trừ test ghi "bộ lớp học"). Dung sai so với tài liệu: 0,5 % tương đối.
import { nhom, test, dung, gan } from './bo-chay.js';
import { THAT3_K2SO4_MGSO4 } from './du-lieu-that.js';
import { BO, het, namBuocKhop } from './tro-giup-bai.js';
import { dungLop } from '../js/du-lieu/gian-do.js';
import { boi3, timDang } from '../js/tinh/dang-bai.js';
import { PhanSo } from '../js/tinh/phan-so.js';
import { chuanGianDo } from '../js/du-lieu/gian-do.js';
import { layBo } from '../js/tinh/nguyen-tu-khoi.js';
import { khoaChat, khoiLuongMol } from '../js/tinh/cong-thuc.js';

const HE = THAT3_K2SO4_MGSO4;
const [B25, B50] = HE.bang.map((b) => b.id);
const G = chuanGianDo({ bangId: [B50, B25] });
const DE = { m: 100, a: 25, b: 75, ran: khoaChat('K2SO4') };
const IUPAC = layBo({ bo: 'iupac', suaLop: {}, suaIupac: {} });
const giai = (de = {}, bo = IUPAC, g = G) => {
  const vao = Object.fromEntries(Object.entries({ ...DE, ...de }).map(([k, v]) => [k, typeof v === 'number' ? PhanSo.tao(v) : v]));
  return timDang(false, 'chu-trinh').giai(boi3(dungLop(HE, g, bo), { lop: 0 }), vao);
};
/** Gần số của tài liệu trong 0,5 %. */
const xap = (x, y) => gan(x, y, Math.abs(y) * 0.005);
const m = (kq, ma) => kq.soDo.m.get(ma).so();

nhom('Phần 4: chu trình có hoàn lưu (bộ IUPAC, dung sai 0,5 %)', () => {
  test('giải được và khớp số mẫu', () => {
    const kq = giai();
    dung(!kq.khongDuoc, het(kq));
    namBuocKhop(kq);
    const z = kq.hinh.diem.find((d) => d.ky === 'Z').tp;
    xap(z.A.so(), 3.78);
    xap(z.B.so(), 27.56);
    xap(m(kq, 'Z'), 2756.12);
    xap(m(kq, 'E₂₅'), 2602.52);
    xap(m(kq, 'H'), 153.59);
    xap(m(kq, 'E₅₀'), 2365.9);
    xap(m(kq, 'W2'), 390);
    gan(m(kq, 'X'), 25, 1e-6);
    gan(m(kq, 'Y'), 75, 1e-6);
  });
  test('sai số mỗi chất dưới 1e-6 tương đối, ở từng thiết bị và cả vòng', () => {
    const kq = giai();
    for (const u of [...kq.soDo.sai, kq.soDo.caVong]) for (const j of ['A', 'B', 'W']) gan(u[j].so() / 100, 0, 1e-6);
    dung(het(kq).includes('Độ tinh khiết'), het(kq));
  });
  test('epsomit quy về MgSO4 khan khớp khối lượng mol', () => {
    const kq = giai({ dangRa: 'hydrat' });
    const tiLe = khoiLuongMol('MgSO4', IUPAC).so() / khoiLuongMol('MgSO4.7H2O', IUPAC).so();
    gan(m(kq, 'H') * tiLe, 75, 1e-3);
    dung(!kq.soDo.m.has('Y'), 'giữ hydrat thì không có dòng nung');
    dung(het(kq).includes('tương đương 75,00'), het(kq));
  });
  test('chỗ bắt đầu giải không đổi đáp số; lượng nguyên liệu gấp 10 thì mọi dòng gấp 10', () => {
    const [u, v] = [giai({ batDau: 'tach' }), giai({ m: 1000, batDau: 'ket-tinh' })];
    for (const ma of ['Z', 'E₅₀', 'X', 'W1']) gan(m(v, ma), 10 * m(u, ma), 1e-6);
  });
  test('bộ lớp học cũng giải được', () => {
    const kq = giai({}, BO);
    dung(!kq.khongDuoc, het(kq));
    gan(m(kq, 'Y'), 75, 1e-6);
  });
  test('chỉ có một nhiệt độ: báo đúng lý do', () => {
    const kq = giai({}, IUPAC, chuanGianDo({ bangId: [B50, null] }));
    dung(kq.khongDuoc?.join(' ').includes('hai nhiệt độ'), het(kq));
  });
});
