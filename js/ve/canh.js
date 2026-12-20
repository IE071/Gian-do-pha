// Vị trí các đối tượng trên màn hình và việc tìm đối tượng dưới con trỏ.
import { kepVaoTamGiac, sangThanhPhan, sangXY, toaDoDinh } from '../tinh/toa-do.js';
import { chieuLenDoan } from '../tinh/hinh-hoc.js';
import { khoaChat } from '../tinh/cong-thuc.js';
import { KHOA_NUOC } from '../tinh/vung.js';

export const tpCua = (p) => ({ A: p.a, B: p.b, W: 100 - p.a - p.b });

/** Hàm đổi { a, b } sang điểm ảnh. */
export const taoDoi = (tg, kn) => (p) => kn.toi(sangXY(tg, tpCua(p)));

/** Các đỉnh tam giác kèm vật nằm ở đó: chất rắn khan nếu bảng có, không thì chỉ là đỉnh. */
export function dsDinh(tg, kn, lop, chat) {
  const td = toaDoDinh(tg);
  return ['trai', 'phai', 'tren'].map((vt) => {
    const k = tg.dinh[vt];
    const khoa = k === 'W' ? KHOA_NUOC : khoaChat(chat[k].congThuc);
    const iLop = lop.findIndex((l) => l.ran.has(khoa));
    const loai = k === 'W' ? 'nuoc' : iLop >= 0 ? 'ran' : 'dinh';
    return { vt, k, khoa, q: kn.toi(td[vt]), loai, vat: loai === 'ran' ? khoa : k, lop: Math.max(0, iLop) };
  });
}

/** Chất rắn không nằm ở đỉnh (hydrat, muối kép), gộp của mọi nhiệt độ đang vẽ. */
export function dsRanTrong(lop, chat) {
  const dinh = new Set([KHOA_NUOC, khoaChat(chat.A.congThuc), khoaChat(chat.B.congThuc)]);
  const kq = new Map();
  lop.forEach((l, i) => {
    for (const [khoa, r] of l.ran) if (!dinh.has(khoa) && !kq.has(khoa)) kq.set(khoa, { khoa, r, lop: i });
  });
  return [...kq.values()];
}

/** Pha "chỉ tham chiếu" của các nhiệt độ đang vẽ: [{ khoa, r, lop }], bỏ pha đã được dùng ở một nhiệt độ khác (đã vẽ như chất rắn thường). */
export function dsThamChieu(lop) {
  const kq = new Map();
  lop.forEach((l, i) => {
    for (const r of l.thamChieu || []) if (!lop.some((x) => x.ran.has(r.khoa)) && !kq.has(r.khoa)) kq.set(r.khoa, { khoa: r.khoa, r, lop: i });
  });
  return [...kq.values()];
}

/** Tìm đối tượng gần điểm ảnh q nhất: { loai, lop, vat, tp }. tp là thành phần tại chỗ chạm (đã kéo về đúng đường nếu là đường). */
export function timDoiTuong(q, { tg, kn, lop, chat, camUng }) {
  const doi = taoDoi(tg, kn);
  const rDiem = camUng ? 20 : 10;
  const rDuong = camUng ? 12 : 6;
  let tot = null;
  const xetDiem = (p, vat, uuTien) => {
    const d = Math.hypot(p.x - q.x, p.y - q.y) - uuTien;
    if (d <= rDiem && (!tot || d < tot.d)) tot = { d, ...vat };
  };
  for (const d of dsDinh(tg, kn, lop, chat)) {
    xetDiem(d.q, { loai: d.loai, lop: d.lop, vat: d.vat, tp: { A: 0, B: 0, W: 0, [d.k]: 100 } }, 0);
  }
  for (const { khoa, r, lop: i } of dsRanTrong(lop, chat)) xetDiem(doi(r), { loai: 'ran', lop: i, vat: khoa, tp: tpCua(r) }, 0);
  for (const { khoa, r, lop: i } of dsThamChieu(lop)) xetDiem(doi(r), { loai: 'thamChieu', lop: i, vat: khoa, tp: tpCua(r) }, -1);
  lop.forEach((l, i) => {
    for (const d of l.dn.diem) xetDiem(doi(d), { loai: 'diem', lop: i, vat: d, tp: tpCua(d) }, d.pha.length === 2 ? 2 : 0);
  });
  if (tot) return tot;

  const tpTai = (c) => kepVaoTamGiac(sangThanhPhan(tg, kn.ve(c)));
  const xetDoan = (p, r, vat, phat) => {
    const c = chieuLenDoan(q, p, r);
    if (c.d <= rDuong && (!tot || c.d + phat < tot.d)) tot = { d: c.d + phat, ...vat, tp: tpTai(c) };
  };
  lop.forEach((l, i) => {
    for (const nhanh of l.dn.nhanh) {
      for (let j = 0; j + 1 < nhanh.diem.length; j++) {
        const [p, r] = [nhanh.diem[j], nhanh.diem[j + 1]];
        xetDoan(doi(p), doi(r), { loai: 'nhanh', lop: i, vat: { nhanh, i: j } }, i);
      }
    }
    for (const n of l.dn.noi) xetDoan(doi(n.tu), doi(n.den), { loai: 'noi', lop: i, vat: n }, 2 + i);
  });
  const td = toaDoDinh(tg);
  for (const [x, y] of [['trai', 'phai'], ['phai', 'tren'], ['trai', 'tren']]) {
    const cap = [tg.dinh[x], tg.dinh[y]].sort((a, b) => 'ABW'.indexOf(a) - 'ABW'.indexOf(b));
    xetDoan(kn.toi(td[x]), kn.toi(td[y]), { loai: 'canh', lop: 0, vat: cap }, 3);
  }
  if (tot) return tot;
  const tp = sangThanhPhan(tg, kn.ve(q));
  return tp.A >= 0 && tp.B >= 0 && tp.W >= 0 ? { loai: 'vung', lop: 0, vat: null, tp } : null;
}
