// Đi theo một đường trên giản đồ 2 cấu tử: đường ngang (giữ nhiệt độ, đổi % muối) hoặc đường dọc (giữ %, đổi nhiệt độ).
// Tìm đúng các chỗ đường cắt biên vùng bằng phân số rồi chia đường thành từng khúc có cùng các pha.
import { PhanSo } from './phan-so.js';
import { phaTai, tanTai } from './vung-2ct.js';

/** Chữ ký các pha của một kết quả phaTai, để biết hai khúc liền nhau có khác nhau không. */
export const kyHieuPha = (ds) => ds.map((th) => `${th.loai}:${th.pha.map((p) => p.khoa || 'L').join('+')}`).join('|');

/** Chỗ đường ngang ở nhiệt độ t cắt biên vùng: [{ u: % muối, nguon }]. */
function catNgang(gd, t) {
  const ds = [];
  for (const bp of gd.baPha) {
    if (bp.t.soVoi(t) === 0) ds.push(...[bp.tu, bp.e.tp.A, bp.den].map((u) => ({ u, nguon: { loai: 'ba-pha', bp } })));
  }
  for (const c of gd.chat) {
    for (const ben of [c.trai, c.phai]) {
      const tan = ben.length > 1 && tanTai(ben, t);
      if (tan) ds.push({ u: tan.a, nguon: { loai: 'bao-hoa', khoa: c.khoa, tan } });
    }
    const x = c.r.tp.A;
    if (x.soVoi(0) > 0 && x.soVoi(100) < 0 && t.so() <= c.tren + 1e-9) ds.push({ u: x, nguon: { loai: 'vach', khoa: c.khoa } });
  }
  return ds;
}

/** Chỗ đường dọc ở a % muối cắt biên vùng: [{ u: nhiệt độ, nguon }]. Đường bão hòa nội suy thẳng giữa hai dòng liền nhau. */
function catDoc(gd, a) {
  const ds = [];
  for (const bp of gd.baPha) {
    if (a.soVoi(bp.tu) >= 0 && a.soVoi(bp.den) <= 0) ds.push({ u: bp.t, nguon: { loai: 'ba-pha', bp } });
  }
  for (const c of gd.chat) {
    for (const ben of [c.trai, c.phai]) {
      for (let i = 0; i + 1 < ben.length; i++) {
        const [p, q] = [ben[i], ben[i + 1]];
        const [u, v] = [a.tru(p.tp.A), a.tru(q.tp.A)];
        const nguon = { loai: 'bao-hoa', khoa: c.khoa, p, q };
        if (u.laKhong()) ds.push({ u: p.t, nguon: { ...nguon, q: p } });
        else if (v.laKhong()) ds.push({ u: q.t, nguon: { ...nguon, p: q } });
        else if (u.soVoi(0) !== v.soVoi(0)) ds.push({ u: p.t.cong(q.t.tru(p.t).nhan(u).chia(q.tp.A.tru(p.tp.A))), nguon });
      }
    }
  }
  return ds;
}

/**
 * Đi từ tu tới den (PhanSo) trên đường ngang (truc 'a': co là nhiệt độ, u là % muối) hoặc đường dọc (truc 't': co là % muối, u là nhiệt độ).
 * Trả về { khuc: [{ tu, den, ds }], doi: [{ u, nguon, ds, truoc, sau }], dau, cuoi }:
 * khuc là các đoạn liền nhau có cùng các pha (ds là phaTai ở giữa khúc); doi là chỗ đổi pha nằm giữa đường, ds là phaTai tại đúng chỗ đó.
 * saiSo chỉ dùng cho hai đầu đường, vì điểm người dùng gõ có thể đã làm tròn.
 */
export function diTheo(gd, { truc, co, tu, den, saiSo = PhanSo.KHONG }) {
  const tai = (u, ss = PhanSo.KHONG) => (truc === 'a' ? phaTai(gd, u, co, ss) : phaTai(gd, co, u, ss));
  const chieu = den.soVoi(tu);
  const cat = [];
  for (const x of truc === 'a' ? catNgang(gd, co) : catDoc(gd, co)) {
    if (x.u.soVoi(tu) === chieu && den.soVoi(x.u) === chieu && !cat.some((y) => y.u.soVoi(x.u) === 0)) cat.push(x);
  }
  cat.sort((p, q) => p.u.soVoi(q.u) * chieu);
  const moc = [{ u: tu }, ...cat, { u: den }];
  const khuc = [];
  for (let i = 0; i + 1 < moc.length; i++) {
    const ds = tai(moc[i].u.cong(moc[i + 1].u).chia(2));
    const k = kyHieuPha(ds);
    const cuoi = khuc[khuc.length - 1];
    if (cuoi && cuoi.k === k) cuoi.den = moc[i + 1].u;
    else khuc.push({ tu: moc[i].u, den: moc[i + 1].u, ds, k, nguon: moc[i].nguon });
  }
  const doi = khuc.slice(1).map((kh, i) => ({ u: kh.tu, nguon: kh.nguon, ds: tai(kh.tu), truoc: khuc[i], sau: kh }));
  return { khuc, doi, dau: tai(tu, saiSo), cuoi: tai(den, saiSo) };
}
