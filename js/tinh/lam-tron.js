// Làm tròn và viết số. Nhận PhanSo, chuỗi hoặc số thực.
import { PhanSo } from './phan-so.js';

// Số thực có thể dính nhiễu (2.5 * 0.094 = 0.23499999999999999), nên bỏ phần đuôi
// sau 13 chữ số có nghĩa trước khi làm tròn. PhanSo và chuỗi thì đã chính xác sẵn.
const sach = (x) => PhanSo.tao(typeof x === 'number' ? Number(x.toPrecision(13)) : x);

export const lamTron = (x, n) => sach(x).lamTron(n).so();

export const vietSo = (x, n) => sach(x).chuoi(n);

/** Viết lại đúng số người dùng đã nhập, chỉ đổi dấu chấm thành dấu phẩy. */
export const vietNguyen = (chuoi) => String(chuoi).replace('.', ',').replace(/^-/, '−');

/**
 * Đọc số người dùng gõ hoặc dán: "26,4", "26.4", "26,40 %", "−5".
 * Trả về { giaTri: '26.4' } | { trong: true } | { loi: '...' }.
 */
export function docSo(chuoi) {
  let s = String(chuoi ?? '')
    .normalize('NFKC')
    .replace(/[−‒-―]/g, '-')
    .replace(/[\s  ]/g, '')
    .replace(/%$/, '');
  if (s === '' || /^-+$/.test(s)) return { trong: true };
  const cham = s.split('.').length - 1;
  const phay = s.split(',').length - 1;
  if (cham && phay) {
    // Có cả hai dấu: dấu đứng sau là dấu thập phân.
    s = s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replaceAll('.', '') : s.replaceAll(',', '');
  } else if (cham > 1 || phay > 1) {
    s = s.replace(/[.,]/g, '');
  }
  s = s.replace(',', '.');
  if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(s)) return { loi: `"${String(chuoi).trim()}" không phải là số` };
  return { giaTri: s.replace(/^\+/, '').replace(/^(-?)\./, (_, dau) => `${dau}0.`).replace(/\.$/, '') };
}
