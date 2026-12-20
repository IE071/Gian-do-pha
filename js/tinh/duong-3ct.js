// Đi theo một đoạn thẳng trên giản đồ 3 cấu tử (một nhiệt độ): bay hơi, thêm nước, thêm muối, trộn.
// Chỗ đoạn cắt biên vùng tính đúng bằng phân số, rồi chia đoạn thành từng khúc nằm trong cùng một vùng.
import { PhanSo } from './phan-so.js';
import { gapDuong, phaTai3 } from './pha-3ct.js';

export const tp3 = (A, B) => ({ A, B, W: PhanSo.TRAM.tru(A).tru(B) });
/** Thành phần của một đỉnh đa giác: điểm số liệu và chất rắn có sẵn tp, đỉnh tam giác chỉ có a, b. */
export const tpCua = (v) => v.tp || tp3(PhanSo.tao(String(v.a)), PhanSo.tao(String(v.b)));
const cheo = (u, v) => u.A.nhan(v.B).tru(u.B.nhan(v.A));
const toi = (p, q) => ({ A: q.A.tru(p.A), B: q.B.tru(p.B) });
const tai = (P0, d, s) => tp3(P0.A.cong(d.A.nhan(s)), P0.B.cong(d.B.nhan(s)));

/** Chỗ đoạn P0→Q cắt đoạn UV, tính đúng: s trong (0, 1] (0 ở P0, 1 ở Q), null nếu không cắt hoặc hai đoạn song song. */
export function catDoanThang(P0, Q, U, V) {
  const d = toi(P0, Q);
  const e = toi(U, V);
  const D = cheo(d, e);
  if (D.laKhong()) return null;
  const w = toi(P0, U);
  const s = cheo(w, e).chia(D);
  const r = cheo(w, d).chia(D);
  return s.soVoi(0) <= 0 || s.soVoi(1) > 0 || r.soVoi(0) < 0 || r.soVoi(1) > 0 ? null : s;
}

/**
 * Đi từ P0 tới Q (thành phần { A, B, W }). Trả về { khuc: [{ tu, den, th, k }], doi: [{ s, tp, canh, truoc, sau }] }:
 * s từ 0 (ở P0) tới 1 (ở Q); th là trạng thái giữa khúc (phaTai3), k là khóa vùng; canh là cạnh đa giác bị cắt [U, V].
 */
export function diTheo3(dn, ran, P0, Q) {
  const d = toi(P0, Q);
  const cat = [];
  for (const v of dn.vung) {
    for (const dg of v.daGiac) {
      for (let i = 0; i < dg.length; i++) {
        const canh = [dg[i], dg[(i + 1) % dg.length]];
        const [U, V] = canh.map(tpCua);
        const e = toi(U, V);
        const D = cheo(d, e);
        if (D.laKhong()) continue;
        const w = toi(P0, U);
        const s = cheo(w, e).chia(D);
        const r = cheo(w, d).chia(D);
        if (s.soVoi(0) <= 0 || s.soVoi(1) >= 0 || r.soVoi(0) < 0 || r.soVoi(1) > 0) continue;
        if (!cat.some((x) => x.s.soVoi(s) === 0)) cat.push({ s, canh });
      }
    }
  }
  cat.sort((x, y) => x.s.soVoi(y.s));
  const moc = [{ s: PhanSo.KHONG }, ...cat, { s: PhanSo.MOT }];
  const khuc = [];
  for (let i = 0; i + 1 < moc.length; i++) {
    const [th] = phaTai3(dn, ran, tai(P0, d, moc[i].s.cong(moc[i + 1].s).chia(2)), 1e-9);
    const k = th ? th.vung?.khoa || th.loai : '';
    const cuoi = khuc[khuc.length - 1];
    if (cuoi && cuoi.k === k) cuoi.den = moc[i + 1].s;
    else khuc.push({ tu: moc[i].s, den: moc[i + 1].s, th: th || null, k, canh: moc[i].canh });
  }
  return { khuc, doi: khuc.slice(1).map((kh, i) => ({ s: kh.tu, tp: tai(P0, d, kh.tu), canh: kh.canh, truoc: khuc[i], sau: kh })) };
}

/** Các pha tại M khi biết M thuộc vùng của trạng thái th (dùng cho điểm nằm đúng trên biên). null nếu không tính được. */
export function phaVung3(dn, ran, th, M) {
  const v = th?.vung;
  if (!v) return null;
  const L = (tan) => ({ loai: 'L', tp: tan.tp, tan });
  const R = (khoa) => ({ loai: 'R', khoa, tp: ran.get(khoa).tp });
  const kq = (loai, pha, them = {}) => ({ luc: null, loai, pha, vung: v, ...them });
  if (v.loai === 'L') return kq('L', [L({ tp: M })]);
  if (v.loai === 'R') return kq('ran', []);
  if (v.loai === 'L2') return kq('L2', [L({ tp: v.e.tp, p: v.e, q: v.e }), ...v.pha.map(R)], { e: v.e });
  const [khoa] = v.pha;
  const S = ran.get(khoa).tp;
  if (S.A.soVoi(M.A) === 0 && S.B.soVoi(M.B) === 0) return kq('R', [R(khoa)]);
  const n = dn.nhanh.find((x) => x.pha === khoa && x.diem[0] === v.daGiac[0][1]);
  const tan = n && gapDuong(S, M, n.diem);
  return tan ? kq('L1', [L(tan), R(khoa)]) : null;
}
