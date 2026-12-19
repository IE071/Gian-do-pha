// Phần dùng chung cho các dạng bài tập: cách làm tròn khi giải, ký hiệu điểm, tỉ lệ phần trăm.
import { vietGon } from './don-bay.js';

const DUOI = '₀₁₂₃₄₅₆₇₈₉';
/** Chỉ số dưới: 12 → ₁₂. */
export const chiSo = (i) => String(i).replace(/\d/g, (d) => DUOI[d]);
export const hoaDau = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Cách làm tròn của một lời giải. lam: dùng trước khi đem số đi tính tiếp ('buoc' làm tròn luôn, 'hien' giữ nguyên);
 * viet: viết kết quả với n chữ số; gon: viết số đề cho, đủ chữ số của nó; hieu: viết phép trừ, số trừ âm thì có ngoặc.
 */
export function taoSo(n, cach) {
  const buoc = cach === 'buoc';
  const viet = (x) => x.chuoi(n);
  const gon = (x) => vietGon(x, n);
  return {
    n, cach, buoc, viet, gon,
    lam: buoc ? (x) => x.lamTron(n) : (x) => x,
    hieu: (x, y, v = viet) => `${v(x)} − ${y.soVoi(0) < 0 ? `(${v(y)})` : v(y)}`,
  };
}

/** x là bao nhiêu phần trăm của tong. */
export const phanTram = (x, tong) => x.nhan(100).chia(tong);
