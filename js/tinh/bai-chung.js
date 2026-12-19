// Phần dùng chung cho các dạng bài tập: cách làm tròn khi giải, ký hiệu điểm, tỉ lệ phần trăm.
import { vietGon } from './don-bay.js';
import { khoaChat } from './cong-thuc.js';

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

// ---- Đọc nhanh một trường hợp pha (kết quả phaTai, phaTai3): th.pha = [{ loai: 'L' | 'R', khoa }]
const NUOC_DA = khoaChat('H2O');
export const ranCuaTh = (th) => th.pha.filter((p) => p.loai === 'R').map((p) => p.khoa);
export const coLong = (th) => th.pha.some((p) => p.loai === 'L');
/** Số chất rắn chứa muối (không kể nước đá). */
export const soMuoi = (th) => ranCuaTh(th).filter((k) => k !== NUOC_DA).length;
export const coMuoiRan = (th) => soMuoi(th) > 0;
export const kyM = (i) => `M${chiSo(i)}`;
/** Tên mặc định của điểm cuối khi đề không đặt tên (không dùng P, E, K vì giản đồ đã dùng cho điểm chuyển, điểm eutecti, điểm gộp hai chất rắn). */
export const KY_CUOI = 'M′';
/** Bài không làm được: { khongDuoc: [lý do] }, không ép ra số. */
export const sai = (...ly) => ({ khongDuoc: ly.filter(Boolean) });
