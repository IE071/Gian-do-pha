// Chuyển các pha tìm được tại điểm M thành đề bài cho don-bay.js: đặt ký hiệu từng điểm và ghi lại cách tìm ra điểm L.
import { tenE, tenPha } from './mo-ta.js';
import { ranCua2, tenBaPha } from './mo-ta-2ct.js';
import { KHOA_NUOC } from './vung.js';

const ran = (ds, goi, mau) => {
  const r = ds.filter((p) => p.loai === 'R');
  return (p) => ({ ky: r.length > 1 ? `S${'₁₂₃'[r.indexOf(p)]}` : 'S', goi: goi(p.khoa), tp: p.tp, mau: mau(p.khoa), khoa: p.khoa, loai: 'R' });
};

/** Hệ 2 cấu tử: th là một trường hợp của phaTai, t là nhiệt độ (PhanSo). */
export function phaDonBay2(lop, th, t, mauNuoc) {
  const doiRan = ran(th.pha, (k) => ranCua2(lop, k), (k) => lop.ran.get(k).mau);
  return th.pha.map((p) => {
    if (p.loai === 'R') return doiRan(p);
    const { tan } = p;
    const bp = tan && tan.p === tan.q && lop.gd.baPha.find((b) => b.e === tan.p);
    const kq = { ky: bp ? tenBaPha(lop.gd, bp) : 'L', goi: 'dung dịch', tp: p.tp, mau: mauNuoc, loai: 'L' };
    if (tan && tan.p !== tan.q) {
      const ben = (d) => ({ t: d.t, x: d.tp.A, ten: lop.tenDong(d) });
      kq.tim = { loai: 'noi-suy', t, p: ben(tan.p), q: ben(tan.q) };
    }
    return kq;
  });
}

/** Hệ 3 cấu tử: th là trường hợp của phaTai3. Mọi pha cùng một nhiệt độ. */
export function phaDonBay3(lop, th, mauNuoc) {
  const doiRan = ran(th.pha, (k) => (k === KHOA_NUOC ? 'nước đá' : `${tenPha(lop, k)} rắn`), (k) => lop.ran.get(k).mau);
  const [dd] = th.pha;
  return th.pha.map((p) => {
    if (p.loai === 'R') return doiRan(p);
    const { tan } = p;
    const e = tan.p && tan.p === tan.q && tan.p.pha.length === 2 ? tan.p : null;
    const kq = { ky: e ? tenE(lop.dn, e) : 'L', goi: 'dung dịch', tp: p.tp, mau: mauNuoc, loai: 'L' };
    if (tan.p && tan.p !== tan.q && p === dd) {
      kq.tim = { loai: 'giao', tu: { ky: 'S', tp: th.pha[1].tp }, p: { tp: tan.p.tp, ten: `dòng ${tan.p.so}` }, q: { tp: tan.q.tp, ten: `dòng ${tan.q.so}` } };
    }
    return kq;
  });
}
