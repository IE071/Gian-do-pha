// In nguyên văn lời giải vài đề để soát câu chữ: chạy cong-cu/chay-test.ps1 -Trang test/xem-loi-giai.html (luôn báo "hỏng" vì không phải trang test).
import { THAT2_KNO3, THAT2_NACL, THAT3_NACL_NA2SO4 } from './du-lieu-that.js';
import { GIA_DON_GIAN, GIA2_KHAN } from './du-lieu-gia.js';
import { chuanGianDo } from '../js/du-lieu/gian-do.js';
import { khoaChat } from '../js/tinh/cong-thuc.js';
import { giai2, giai3, het } from './tro-giup-bai.js';

const KG = { dv: 'kg' };
const T0 = chuanGianDo({ bangId: ['that-3-t0'] });
const T25 = chuanGianDo({ bangId: ['that-3-t25'] });
const ds = [
  ['KNO3 (2) làm lạnh 80 → 15', () => giai2(THAT2_KNO3, 'doi-nhiet-do', { m: 100, a: 50, t: 80, t2: 15 }, KG)],
  ['KNO3 (4) thêm nước tới 30 %', () => giai2(THAT2_KNO3, 'them-nuoc-phan-tram', { m: 100, a: 70, t: 40, x: 30 }, KG)],
  ['NaCl 40 % làm lạnh tới −21,2', () => giai2(THAT2_NACL, 'doi-nhiet-do', { m: 100, a: 40, t: 40, t2: '-21.2' }, KG)],
  ['3ct hệ 1 ở 0 °C', () => giai3(THAT3_NACL_NA2SO4, 'trang-thai', { m: 100, a: 5, b: 10 }, KG, T0)],
  ['3ct hệ 1 ở 25 °C bay hơi tới muối thứ hai', () => giai3(THAT3_NACL_NA2SO4, 'bay-hoi-muoi-hai', { m: 100, a: 5, b: 10 }, KG, T25)],
  ['3ct hệ 1 ở 25 °C thêm Na2SO4 khan', () => giai3(THAT3_NACL_NA2SO4, 'them-muoi-bao-hoa', { m: 100, a: 5, b: 10, ran: khoaChat('Na2SO4') }, KG, T25)],
  ['giả: bay hơi thu NaCl sạch', () => giai3(GIA_DON_GIAN, 'bay-hoi-sach', { m: 100, a: 10, b: 5 })],
  ['giả: trộn ba phần 2ct', () => giai2(GIA2_KHAN, 'tron', { m1: 100, a1: 10, m2: 100, a2: 50, m3: 50, a3: 0, t: 10 })],
];
const ra = [];
for (const [ten, f] of ds) {
  try {
    const kq = f();
    ra.push(`######## ${ten}`, het(kq), '-- Diễn biến:', ...(kq.dienBien?.hang || []).map((r) => r.join(' | ')), '');
  } catch (e) {
    ra.push(`######## ${ten}`, `LỖI: ${e.message}\n${e.stack}`);
  }
}
document.getElementById('ket-qua').textContent = ra.join('\n');
