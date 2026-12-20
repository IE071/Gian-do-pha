// In nguyên văn lời giải vài đề để soát câu chữ: chạy cong-cu/chay-test.ps1 -Trang test/xem-loi-giai.html (luôn báo "hỏng" vì không phải trang test).
import { THAT2_KNO3, THAT2_NACL, THAT3_NACL_NA2SO4 } from './du-lieu-that.js';
import { GIA_DON_GIAN, GIA_MUOI_KEP, GIA2_HYDRAT, GIA2_KHAN } from './du-lieu-gia.js';
import { chuanGianDo } from '../js/du-lieu/gian-do.js';
import { khoaChat } from '../js/tinh/cong-thuc.js';
import { giai2, giai3, het } from './tro-giup-bai.js';

const KG = { dv: 'kg' };
const T0 = chuanGianDo({ bangId: ['that-3-t0'] });
const T25 = chuanGianDo({ bangId: ['that-3-t25'] });
const T25_0 = chuanGianDo({ bangId: ['that-3-t25', 'that-3-t0'] });
const ds = [
  ['3ct đầu cuối: hệ 1 bay hơi tới (7,5; 15) ở 0 °C', () => giai3(THAT3_NACL_NA2SO4, 'dau-cuoi', { m: 100, a: 5, b: 10, tenP: '4', aP: '7,5', bP: 15 }, KG, T0)],
  ['3ct đầu cuối: hệ 1 tới (10; 30) ở 0 °C', () => giai3(THAT3_NACL_NA2SO4, 'dau-cuoi', { m: 100, a: 5, b: 10, tenP: '4', aP: 10, bP: 30 }, KG, T0)],
  ['2ct đầu cuối: KNO3 20 % 90 °C tới 50 % 15 °C', () => giai2(THAT2_KNO3, 'dau-cuoi', { m: 100, a: 20, t: 90, aP: 50, tP: 15 }, KG)],
  ['3ct kết tinh lại: muối thô ở 25 °C, kết tinh ở 0 °C', () => giai3(THAT3_NACL_NA2SO4, 'ket-tinh-lai', { m: 100, a: 10, b: 80, ran: khoaChat('Na2SO4·10H2O') }, KG, T25_0)],
  ['3ct đầu cuối: thêm mirabilit tới (4; 16,82)', () => giai3(THAT3_NACL_NA2SO4, 'dau-cuoi', { m: 100, a: 5, b: 10, aP: 4, bP: '16,82' }, KG, T0)],
  ['3ct đầu cuối: thêm nước tới (2,5; 5)', () => giai3(THAT3_NACL_NA2SO4, 'dau-cuoi', { m: 100, a: 5, b: 10, aP: '2,5', bP: 5 }, KG, T0)],
  ['2ct đầu cuối: KNO3 50 % 90 °C thêm nước tới 30 %', () => giai2(THAT2_KNO3, 'dau-cuoi', { m: 100, a: 50, t: 90, aP: 30 }, KG)],
  ['2ct đầu cuối: cùng %, chỉ làm lạnh', () => giai2(THAT2_KNO3, 'dau-cuoi', { m: 100, a: 50, t: 80, aP: 50, tP: 15 }, KG)],
  ['3ct kết tinh lại: ít nước quá', () => giai3(THAT3_NACL_NA2SO4, 'ket-tinh-lai', { m: 100, a: 10, b: 80, ran: khoaChat('Na2SO4·10H2O'), nuoc: 100 }, KG, T25_0)],
  ['3ct kết tinh lại: muối thô nhiều NaCl', () => giai3(THAT3_NACL_NA2SO4, 'ket-tinh-lai', { m: 100, a: 30, b: 60, ran: khoaChat('Na2SO4·10H2O') }, KG, T25_0)],
  ['3ct kết tinh lại: 45; 45', () => giai3(THAT3_NACL_NA2SO4, 'ket-tinh-lai', { m: 100, a: 45, b: 45, ran: khoaChat('Na2SO4·10H2O') }, KG, T25_0)],
  ['3ct kết tinh lại: 60; 30', () => giai3(THAT3_NACL_NA2SO4, 'ket-tinh-lai', { m: 100, a: 60, b: 30, ran: khoaChat('Na2SO4·10H2O') }, KG, T25_0)],
  ['3ct kết tinh lại: hòa tan 0 °C, kết tinh 25 °C', () => giai3(THAT3_NACL_NA2SO4, 'ket-tinh-lai', { m: 100, a: 10, b: 80, ran: khoaChat('Na2SO4') }, KG, chuanGianDo({ bangId: ['that-3-t0', 'that-3-t25'] }))],
  ['2ct giả hydrat: đun Glauber tới điểm chuyển', () => giai2(GIA2_HYDRAT, 'diem-chuyen', { ran: khoaChat('Na2SO4·10H2O'), m: 100 }, KG)],
  ['2ct giả hydrat: đun Glauber từ 20 °C', () => giai2(GIA2_HYDRAT, 'diem-chuyen', { ran: khoaChat('Na2SO4·10H2O'), m: 100, t: 20 }, KG)],
  ['2ct quy đổi: cần bao nhiêu Glauber để có 100 kg Na2SO4', () => giai2(GIA2_HYDRAT, 'quy-doi', { ran: khoaChat('Na2SO4·10H2O'), biet: 'A', m: 100 }, KG)],
  ['3ct quy đổi cacnalit', () => giai3(GIA_MUOI_KEP, 'quy-doi', { ran: khoaChat('KCl·MgCl2·6H2O'), biet: 'ran', m: 100 })],
  ['2ct công thức từ 55,9 % nước', () => giai2(GIA2_HYDRAT, 'cong-thuc', { xW: '55,9' })],
  ['3ct công thức bã ướt một cặp', () => giai3(THAT3_NACL_NA2SO4, 'cong-thuc', { cach: 'ba-uot', aL: 10, bL: '1,6', aR: 4, bR: '27,1', muoi: 'B' }, {}, T0)],
  ['3ct công thức bã ướt hai cặp (giả)', () => giai3(GIA_MUOI_KEP, 'cong-thuc', { cach: 'ba-uot', aL: 4, bL: 26, aR: '15,42', bR: '30,12', aL2: 1, bL2: 34, aR2: '13,92', bR2: '34,12' })],
  ['giả muối kép: bay hơi tới A4 trong tam giác ba pha', () => giai3(GIA_MUOI_KEP, 'bay-hoi-diem', { m: 100, a: 5, b: 10, tenP: 'A4', aP: '13.5', bP: 27 })],
  ['giả muối kép: bay hơi tới A4 gần cạnh KCl–muối kép', () => giai3(GIA_MUOI_KEP, 'bay-hoi-diem', { m: 100, a: 10, b: 5, tenP: 'A4', aP: '48.3', bP: '24.2' })],
  ['giả muối kép: A4 lệch đường bay hơi', () => giai3(GIA_MUOI_KEP, 'bay-hoi-diem', { m: 100, a: 5, b: 10, tenP: 'A4', aP: 15, bP: 26 })],
  ['3ct hệ 1 ở 0 °C thêm Na2SO4 thu nhiều mirabilit nhất', () => giai3(THAT3_NACL_NA2SO4, 'them-muoi-nhieu-nhat', { m: 100, a: 5, b: 10, ran: 'khan-B', ranThu: khoaChat('Na2SO4·10H2O') }, KG, T0)],
  ['3ct hệ 1 ở 0 °C muối hóa bằng NaCl', () => giai3(THAT3_NACL_NA2SO4, 'muoi-hoa', { m: 100, a: 5, b: 10, ran: khoaChat('NaCl') }, KG, T0)],
  ['3ct hệ 1 ở 25 °C bay hơi tới bão hòa, đề cho A2', () => giai3(THAT3_NACL_NA2SO4, 'bay-hoi-bao-hoa', { m: 100, a: 5, b: 10, tenDe: 'A2', aDe: '7.2', bDe: '14.4' }, KG, T25)],
  ['2ct giả hydrat: thêm Na2SO4 khan thu nhiều mirabilit nhất', () => giai2(GIA2_HYDRAT, 'them-muoi-nhieu-nhat', { m: 100, a: 10, t: 20, ran: khoaChat('Na2SO4'), ranThu: khoaChat('Na2SO4·10H2O') }, KG)],
  ['2ct KNO3 bay hơi tới điểm 80 %', () => giai2(THAT2_KNO3, 'bay-hoi-diem', { m: 100, a: 20, t: 90, tenP: 'B', aP: 80 }, KG)],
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
fetch('/__ket-qua', { method: 'POST', body: ra.join('\n') });
