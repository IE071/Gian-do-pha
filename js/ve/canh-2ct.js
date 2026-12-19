// Vị trí các đối tượng của giản đồ 2 cấu tử trên màn hình và việc tìm đối tượng dưới con trỏ.
import { sangHinh, tuHinh } from '../tinh/truc-2ct.js';
import { chieuLenDoan } from '../tinh/hinh-hoc.js';
import { khoaChat } from '../tinh/cong-thuc.js';
import { KHOA_NUOC } from '../tinh/vung.js';

const kep = (x, a, b) => Math.min(b, Math.max(a, x));
const tpSo = (a) => ({ A: a, B: 0, W: 100 - a });

/** Hàm đổi { a, T } sang điểm ảnh. */
export const taoDoi2 = (tr, kn) => (p) => kn.toi(sangHinh(tr, p));

/** Các chất rắn là vạch thẳng đứng, kể cả hai trục: [{ khoa, loai: 'ran' | 'dinh', a, tu, den, mau }]. Trục nước luôn có. */
export function dsVach(lop, chat) {
  const { day, dinh } = lop.gd.khoang;
  const muoi = khoaChat(chat.A.congThuc);
  const kq = lop.gd.chat.filter((c) => c.khoa !== KHOA_NUOC && c.tren > day)
    .map((c) => ({ khoa: c.khoa, loai: 'ran', a: c.r.a, tu: day, den: c.tren, mau: c.r.mau }));
  kq.push({ khoa: KHOA_NUOC, loai: 'ran', a: 0, tu: day, den: dinh, mau: null });
  if (!kq.some((v) => v.khoa === muoi)) kq.push({ khoa: 'A', loai: 'dinh', a: 100, tu: day, den: dinh, mau: null });
  return kq;
}

/**
 * Tìm đối tượng gần điểm ảnh q nhất: { loai, vat, tp, t }, t là nhiệt độ (số thực) tại chỗ chạm. null nếu chạm ngoài ô vẽ.
 * loai: 'diem' (dòng số liệu), 'nhanh' (đường bão hòa), 'ngang' (đoạn ba pha), 'ran' | 'dinh' (vạch chất rắn, trục), 'vung'.
 */
export function timDoiTuong2(q, { tr, kn, lop, chat, camUng }) {
  const { o } = kn;
  const le = camUng ? 22 : 14;
  if (q.x < o.x0 - le || q.x > o.x1 + le || q.y < o.y0 - le || q.y > o.y1 + le) return null;
  const doi = taoDoi2(tr, kn);
  const trongO = (p) => p.x >= o.x0 - 8 && p.x <= o.x1 + 8 && p.y >= o.y0 - 8 && p.y <= o.y1 + 8;
  const rDiem = camUng ? 20 : 10;
  const rDuong = camUng ? 12 : 6;
  let tot = null;
  for (const d of lop.gd.diem) {
    const p = doi(d);
    const xa = Math.hypot(p.x - q.x, p.y - q.y) - (d.pha.length === 2 ? 3 : 0);
    if (trongO(p) && xa <= rDiem && (!tot || xa < tot.d)) tot = { d: xa, loai: 'diem', vat: d, tp: tpSo(d.a), t: d.T };
  }
  if (tot) return tot;
  const xet = (p, r, vat, phat) => {
    const c = chieuLenDoan(q, p, r);
    if (c.d > rDuong || (tot && c.d + phat >= tot.d)) return;
    const { a, T } = tuHinh(tr, kn.ve(c));
    tot = { d: c.d + phat, tp: tpSo(kep(a, 0, 100)), t: T, ...vat };
  };
  for (const nhanh of lop.gd.nhanh) {
    for (let i = 0; i + 1 < nhanh.diem.length; i++) xet(doi(nhanh.diem[i]), doi(nhanh.diem[i + 1]), { loai: 'nhanh', vat: { nhanh, i } }, 0);
  }
  for (const bp of lop.gd.baPha) {
    xet(doi({ a: bp.tu.so(), T: bp.T }), doi({ a: bp.den.so(), T: bp.T }), { loai: 'ngang', vat: bp, t: bp.T }, 1);
  }
  for (const v of dsVach(lop, chat)) {
    const [p, r] = [doi({ a: v.a, T: v.tu }), doi({ a: v.a, T: v.den })];
    // Chạm vào dải số ngoài trục cũng tính là chạm trục.
    const ngoai = (Math.abs(p.x - o.x0) < 1 && q.x < o.x0) || (Math.abs(p.x - o.x1) < 1 && q.x > o.x1);
    const x = ngoai ? q.x : p.x;
    xet({ x, y: p.y }, { x, y: r.y }, { loai: v.loai, vat: v.khoa }, 2);
  }
  if (tot) return tot;
  if (q.x < o.x0 || q.x > o.x1 || q.y < o.y0 || q.y > o.y1) return null;
  const { a, T } = tuHinh(tr, kn.ve(q));
  return { loai: 'vung', vat: null, tp: tpSo(kep(a, 0, 100)), t: T };
}
