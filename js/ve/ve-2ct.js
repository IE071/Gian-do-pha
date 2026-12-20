// Vẽ giản đồ 2 cấu tử (nhiệt độ theo % muối) thành các phần tử SVG. Trục đứng yên ở mép, phần hình bên trong cắt theo ô vẽ.
import { s } from '../giao-dien/dom.js';
import { choRongNhat, catDaGiac, dienTich } from '../tinh/hinh-hoc.js';
import { vietNguyen } from '../tinh/lam-tron.js';
import { sangHinh } from '../tinh/truc-2ct.js';
import { tenBaPha, tenVung2 } from '../tinh/mo-ta-2ct.js';
import { KHOA_NUOC } from '../tinh/vung.js';
import { dsVach, taoDoi2 } from './canh-2ct.js';
import { khoaDiemSo, khoaRan } from '../tinh/ten-diem.js';
import { datNhan, duongDi, gomNhan, MUC, NHAN, nhat, SO, toMau, veDonBay, veDuong, veM, veSoc, veTron } from './nen-ve.js';
import { veTruc } from './truc.js';

/** Màu tô của một vùng: { fill, soc? }. */
export const toVung2 = (v, lop, chat, ma) =>
  (v.loai === 'L' ? { fill: nhat(chat.W.mau, 0.12) } : toMau(v.pha.map((k) => lop.ran.get(k).mau), ma));

/**
 * canh: { tr, kn, khung, lop: { gd, ran }, chat: { A, W }, tranh: [hộp không được ghi chữ đè lên] }
 * tuy: như veGianDo của hệ 3 cấu tử; M là { a, T }, donBay và duong có vị trí { a, T }; moc, mocA: số cần ghi đậm trên trục nhiệt độ và trục %.
 * Trả về { cacLop: [SVG], nhan: Map khóa → nhãn đã đặt }.
 */
export function veGianDo2({ tr, kn, khung, lop, chat, tranh = [] }, { luoi = true, nhan = true, coChu = 13, nhanKeo = {}, chon = null, M = null, donBay = null, duong: duongBai = null, moc = [], mocA = [], ma = 'soc', nhanCu = null, tenDiem: dat = {}, doiTen, tia = null }) {
  const doi = taoDoi2(tr, kn);
  const { gd, ran } = lop;
  const { o } = kn;
  const trongO = (q, le = 1) => q.x >= o.x0 - le && q.x <= o.x1 + le && q.y >= o.y0 - le && q.y <= o.y1 + le;
  const net = (p, q, tt) => s('path', { d: duongDi([doi(p), doi(q)]), fill: 'none', ...tt });

  // Vùng
  const soc = new Map();
  const vung = gd.vung.map((v) => {
    const { fill, soc: sc } = toVung2(v, lop, chat, ma);
    if (sc) soc.set(sc.id, sc);
    return s('path', { d: v.daGiac.map((dg) => duongDi(dg.map(doi), true)).join(''), fill });
  });

  // Trục
  const truc = veTruc({ tr, kn, ten: { A: chat.A.ten, W: chat.W.ten }, coChu: coChu - 1, keLuoi: luoi, tranh, mocA,
    moc: [...gd.baPha.map((b) => ({ T: b.T, chu: vietNguyen(b.e.chuT) })), ...moc] });

  // Đường
  const duong = [
    ...gd.baPha.map((b) => net({ a: b.tu.so(), T: b.T }, { a: b.den.so(), T: b.T }, { stroke: '#4b5a57', 'stroke-width': 1.4 })),
    ...dsVach(lop, chat).filter((v) => v.loai === 'ran' && v.khoa !== KHOA_NUOC)
      .map((v) => net({ a: v.a, T: v.tu }, { a: v.a, T: v.den }, { stroke: v.mau, 'stroke-width': v.a < 100 ? 2.8 : 4 })),
    ...gd.nhanh.map((n) => s('path', { d: duongDi(n.diem.map(doi)), fill: 'none', stroke: ran.get(n.pha).mau, 'stroke-width': 2.8, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' })),
  ];

  // Tia của bài đang chọn điều kiện dừng: bấm lên đó để chọn điểm dừng.
  if (tia) duong.push(net({ a: tia.dau.a, T: tia.dau.t }, { a: tia.cuoi.a, T: tia.cuoi.t }, { stroke: '#0d5c63', 'stroke-width': 2.4, 'stroke-dasharray': '2 4', 'stroke-linecap': 'round' }));

  // Điểm số liệu
  const diem = [];
  const cham = [];
  for (const d of gd.diem) {
    const q = doi(d);
    if (!trongO(q)) continue;
    const hai = d.pha.length === 2;
    diem.push(veTron(q, hai ? 4.8 : 3.2, hai ? { fill: MUC, stroke: '#fff', 'stroke-width': 1.6 } : { fill: '#fff', stroke: ran.get(d.pha[0]).mau, 'stroke-width': 2 }));
    cham.push({ ...q, r: hai ? 6 : 4 });
  }

  // Phần đang chọn
  const noiBat = [];
  const tt = { fill: 'none', stroke: NHAN, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
  if (chon?.loai === 'vung' && chon.vungChon) {
    noiBat.push(s('path', { ...tt, d: chon.vungChon.daGiac.map((dg) => duongDi(dg.map(doi), true)).join(''), 'stroke-width': 3, 'stroke-opacity': 0.8 }));
  } else if (chon?.loai === 'nhanh') {
    noiBat.push(s('path', { ...tt, d: duongDi(chon.vat.nhanh.diem.map(doi)), 'stroke-width': 9, 'stroke-opacity': 0.28 }));
  } else if (chon?.loai === 'ngang') {
    noiBat.push(net({ a: chon.vat.tu.so(), T: chon.vat.T }, { a: chon.vat.den.so(), T: chon.vat.T }, { ...tt, 'stroke-width': 9, 'stroke-opacity': 0.28 }));
  } else if (chon?.loai === 'ran' || chon?.loai === 'dinh') {
    const v = dsVach(lop, chat).find((x) => x.khoa === chon.vat);
    if (v) noiBat.push(net({ a: v.a, T: v.tu }, { a: v.a, T: v.den }, { ...tt, 'stroke-width': 9, 'stroke-opacity': 0.28 }));
  }
  const vongChon = [];
  if (['diem', 'nhanh', 'ngang'].includes(chon?.loai)) {
    const q = doi({ a: chon.tp.A, T: chon.t });
    if (trongO(q)) vongChon.push(veTron(q, 10, { fill: 'none', stroke: NHAN, 'stroke-width': 2.5 }));
  }

  // Đường gióng từ các điểm của đòn bẩy (hoặc từ M) xuống trục % và từ M sang trục nhiệt độ
  const db = veDonBay(donBay, doi);
  const dd = veDuong(duongBai, doi);
  const qM = M && doi(M);
  const giongNet = { fill: 'none', stroke: MUC, 'stroke-width': 1, 'stroke-opacity': 0.55, 'stroke-dasharray': '3 4' };
  const duongGiong = [];
  if (qM) {
    for (const q of [qM, ...db.diem.map((d) => d.q)]) duongGiong.push(s('path', { d: duongDi([q, { x: q.x, y: o.y1 }]), ...giongNet }));
    duongGiong.push(s('path', { d: duongDi([{ x: o.x0, y: qM.y }, qM]), ...giongNet }));
  }

  // Nhãn
  const { ds, them } = gomNhan({ kn, coChu, nhanKeo, doiTen });
  if (qM && trongO(qM)) {
    cham.push({ ...qM, r: 8 });
    them('M', 'M', qM, { dam: true, co: coChu + 1, uuTien: 95 });
  }
  for (const d of gd.diem) {
    const t = d.pha.length === 2 ? null : dat[khoaDiemSo(d)];
    if (t && trongO(doi(d))) them(`diem-${d.a}-${d.T}`, t, doi(d), { dam: true, uuTien: 88 });
  }
  for (const d of dd.diem) {
    if (!trongO(d.q)) continue;
    cham.push({ ...d.q, r: 7 });
    them(`dd-${d.ky}`, d.ky, d.q, { dam: true, uuTien: 93 });
  }
  for (const d of db.diem) {
    if (!trongO(d.q)) continue;
    cham.push({ ...d.q, r: 7 });
    if (!(nhan && gd.baPha.some((b) => tenBaPha(gd, b) === d.ky))) them(`db-${d.ky}`, d.ky, d.q, { dam: true, uuTien: 94 });
  }
  if (nhan) {
    for (const b of gd.baPha) {
      const q = doi(b.e);
      if (trongO(q)) them(`ba-${b.pha.join('+')}`, tenBaPha(gd, b), q, { dam: true, uuTien: 90 });
    }
    for (const v of gd.vach) {
      // Nhãn của vạch hydrat đặt gần đầu trên của đoạn đang thấy.
      const q = doi({ a: v.a, T: v.den });
      const chan = doi({ a: v.a, T: v.tu });
      const y = Math.max(q.y, o.y0 + coChu);
      if (trongO({ x: q.x, y }) && chan.y > y) them(`ran-${v.pha}`, dat[khoaRan(v.pha)] || ran.get(v.pha).kyHieu, { x: q.x, y: Math.min(y + 14, chan.y) }, { uuTien: 80, huong: [0, 180, 22, 157, -22, -157, -67, -112, -90] });
    }
    for (const v of gd.vung) {
      const khoa = `vung-${v.khoa}`;
      const chu = tenVung2(lop, v);
      if (nhanKeo[khoa]) {
        const to = v.daGiac.map((dg) => dg.map((p) => sangHinh(tr, p))).sort((p, q) => dienTich(q) - dienTich(p))[0];
        them(khoa, chu, kn.toi(choRongNhat(to)), { uuTien: 50 });
        continue;
      }
      const manh = v.daGiac.map((dg) => catDaGiac(dg.map(doi), o)).filter((dg) => dg.length > 2).sort((p, q) => dienTich(q) - dienTich(p))[0];
      if (manh && dienTich(manh) > 60) them(khoa, chu, manh[0], { daGiac: manh, uuTien: 50 + Math.min(20, dienTich(manh) / 4000) });
    }
  }
  const doan = [...db.doan, ...dd.doan];
  const themDoan = (p, q) => doan.push([doi(p), doi(q)]);
  for (const n of gd.nhanh) for (let i = 0; i + 1 < n.diem.length; i++) themDoan(n.diem[i], n.diem[i + 1]);
  for (const b of gd.baPha) themDoan({ a: b.tu.so(), T: b.T }, { a: b.den.so(), T: b.T });
  for (const v of gd.vach) themDoan({ a: v.a, T: v.tu }, { a: v.a, T: v.den });
  // Nhãn nằm trong ô vẽ, không tràn ra dải số của trục.
  const chu = datNhan(ds, { kn, nhanCu, khung: { x0: o.x0 + 2, y0: Math.max(khung.y0, o.y0 - coChu), x1: o.x1 - 2, y1: o.y1 - 2 }, hopCam: [...truc.hop, ...tranh], cham, doan });

  const idO = `${ma}-o`;
  const trong = (...con) => s('g', { 'clip-path': `url(#${idO})` }, con);
  const khungO = { x: SO(o.x0), y: SO(o.y0), width: SO(o.x1 - o.x0), height: SO(o.y1 - o.y0) };
  return {
    cacLop: [s('defs', {}, [...soc.values()].map(veSoc), s('clipPath', { id: idO }, s('rect', khungO))),
      trong(vung, truc.duong, duong, noiBat, duongGiong), s('rect', { ...khungO, fill: 'none', stroke: MUC, 'stroke-width': 1.6 }),
      s('g', {}, diem, vongChon), trong(dd.ve), trong(db.ve), s('g', {}, qM && trongO(qM) ? veM(qM) : []), ...truc.so, chu.ve],
    nhan: chu.nhan,
  };
}
