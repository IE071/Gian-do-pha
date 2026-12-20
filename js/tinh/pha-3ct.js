// Các pha có mặt tại một điểm của giản đồ 3 cấu tử, thành phần dung dịch tính chính xác bằng phân số.
// Trả về cùng dạng với phaTai của hệ 2 cấu tử (vung-2ct.js) để dùng chung phần đòn bẩy.
import { PhanSo } from './phan-so.js';
import { chatRanTai, xacDinh } from './vung.js';

const tich = (u, v) => u.A.nhan(v.B).tru(u.B.nhan(v.A));
const tu = (p, q) => ({ A: q.A.tru(p.A), B: q.B.tru(p.B) });

/** Kéo dài s–m cho tới khi gặp đường gấp khúc ds: { tp, p, q } với p, q là hai dòng số liệu hai bên. null nếu m trùng s. */
export function gapDuong(s, m, ds) {
  let tot = null;
  for (let i = 0; i + 1 < ds.length; i++) {
    const [p, q] = [ds[i], ds[i + 1]];
    const [sm, pq, sp] = [tu(s, m), tu(p.tp, q.tp), tu(s, p.tp)];
    const D = tich(sm, pq);
    if (D.laKhong()) continue;
    const x = tich(sp, pq).chia(D); // 1 là ngay tại m, lớn hơn 1 là ở phía bên kia m
    const u = tich(sp, sm).chia(D); // 0 là tại p, 1 là tại q
    if (x.soVoi(0) <= 0) continue;
    const ho = Math.max(0, -u.so(), u.so() - 1);
    if (!tot || ho < tot.ho) tot = { ho, u, p, q };
  }
  // Điểm nằm sát mép vùng có thể lệch ra ngoài đoạn một chút xíu: lấy đầu đoạn.
  if (!tot || tot.ho > 1e-3) return null;
  const { p, q } = tot;
  const u = tot.u.soVoi(0) < 0 ? PhanSo.KHONG : tot.u.soVoi(1) > 0 ? PhanSo.MOT : tot.u;
  if (u.laKhong()) return { tp: p.tp, p, q: p };
  if (u.soVoi(1) === 0) return { tp: q.tp, p: q, q };
  const A = p.tp.A.cong(q.tp.A.tru(p.tp.A).nhan(u));
  const B = p.tp.B.cong(q.tp.B.tru(p.tp.B).nhan(u));
  return { tp: { A, B, W: PhanSo.TRAM.tru(A).tru(B) }, p, q };
}

/**
 * Các pha khi cả hệ có thành phần M = { A, B, W } (PhanSo). [] nếu bảng chưa đủ số liệu.
 * Có số liệu thì trả về một trường hợp { luc: null, loai, pha, vung, ke?, e? }, loai:
 * 'L' chưa bão hòa, 'bao-hoa', 'L1' dung dịch + một chất rắn, 'L2' dung dịch + hai chất rắn, 'R' một chất rắn, 'ran' chỉ có chất rắn nhưng không rõ chất nào.
 */
export function phaTai3(dn, ran, M, saiSo = 0.005) {
  const L = (tan) => ({ loai: 'L', tp: tan.tp, tan });
  const R = (khoa) => ({ loai: 'R', khoa, tp: ran.get(khoa).tp });
  const p = { a: M.A.so(), b: M.B.so() };
  for (const [khoa, r] of ran) {
    if (Math.abs(r.a - p.a) <= saiSo && Math.abs(r.b - p.b) <= saiSo) return [{ luc: null, loai: 'R', pha: [R(khoa)], vung: null }];
  }
  const { vung, nhanh, e } = xacDinh(dn, p, saiSo);
  const kq = (loai, pha, them = {}) => [{ luc: null, loai, pha, vung, ...them }];
  if (e) return kq('bao-hoa', [L({ tp: e.tp, p: e, q: e })], { ke: e.pha, e });
  if (nhanh) return kq('bao-hoa', [L({ tp: M })], { ke: [nhanh.pha] });
  if (!vung) return [];
  if (vung.loai === 'L') return kq('L', [L({ tp: M })]);
  if (vung.loai === 'R') {
    const ds = chatRanTai(dn, p) || [];
    return kq(ds.length === 1 ? 'R' : 'ran', ds.map((v) => R(v.khoa)));
  }
  if (vung.loai === 'L2') return kq('L2', [L({ tp: vung.e.tp, p: vung.e, q: vung.e }), ...vung.pha.map(R)], { e: vung.e });
  const [khoa] = vung.pha;
  const n = dn.nhanh.find((x) => x.pha === khoa && x.diem[0] === vung.daGiac[0][1]);
  const tan = n && gapDuong(ran.get(khoa).tp, M, n.diem);
  return tan ? kq('L1', [L(tan), R(khoa)]) : [];
}
