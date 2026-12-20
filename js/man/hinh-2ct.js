// Phần riêng của hệ 2 cấu tử trên màn hình giản đồ: trục nhiệt độ – % muối, đặt M theo % và nhiệt độ.
// Cùng các hàm với hinh-3ct.js, để gian-do.js dùng chung một cách.
import { app } from '../ung-dung.js';
import { tenHe } from '../du-lieu/he.js';
import { dungLop2 } from '../du-lieu/gian-do.js';
import { lamTron, vietNguyen, vietSo } from '../tinh/lam-tron.js';
import { moTa2, trangThai2 } from '../tinh/mo-ta-2ct.js';
import { PhanSo } from '../tinh/phan-so.js';
import { giaiDonBay } from '../tinh/don-bay.js';
import { KHOI_LUONG } from '../tinh/don-vi.js';
import { phaDonBay2 } from '../tinh/pha-don-bay.js';
import { caoVua, sangHinh, taoTruc, tuHinh } from '../tinh/truc-2ct.js';
import { phaTai, vungCua } from '../tinh/vung-2ct.js';
import { timDoiTuong2 } from '../ve/canh-2ct.js';
import { veGianDo2 } from '../ve/ve-2ct.js';
import { giangToaDo2 } from './giang-giai.js';
import { dongChuThich2, khoiKieuHinh2 } from './thong-tin.js';

const LE = { hep: { trai: 50, phai: 20, tren: 56, duoi: 58 }, rong: { trai: 70, phai: 30, tren: 58, duoi: 66 } };

export function taoHinh2({ he, g }) {
  if (g.M && g.M.t === undefined) g.M = null;
  let du = dungLop2(he, app.bo());
  let tr = null;
  const n = () => app.caiDat.soChuSo;
  const saiSo = () => PhanSo.tao(`5e-${n() + 1}`);
  const P = (x) => (x instanceof PhanSo ? x : PhanSo.tao(typeof x === 'number' ? lamTron(x, 6) : x));
  const tpTu = (a) => ({ A: P(a), B: PhanSo.KHONG, W: PhanSo.TRAM.tru(P(a)) });
  /** Chỗ chạm trong vùng là số thực, đổi sang số chính xác để xét pha. */
  const chinhXac = (d) => (d.loai === 'vung' ? { ...d, tp: tpTu(d.tp.A), t: P(d.t) } : d);
  const vungTai = (d) => vungCua(du.lop.gd, phaTai(du.lop.gd, d.tp.A, d.t, saiSo())[0]);
  const kepT = (T) => Math.min(du.lop.gd.khoang.dinh, Math.max(du.lop.gd.khoang.day, T));
  const khoang = () => `từ ${vietNguyen(du.lop.gd.khoang.day)} °C đến ${vietNguyen(du.lop.gd.khoang.dinh)} °C`;

  return {
    hai: true,
    get du() { return du; },
    get coHinh() { return !!du.lop; },
    dung() { du = dungLop2(he, app.bo()); },

    // ---- Vẽ
    datKhung(kn, rong, cao) {
      // Tâm nhìn giữ theo % và nhiệt độ, vì đổi cỡ khung thì tỉ lệ của hình cũng đổi. Lần đầu nó còn ở dạng đã lưu.
      const tam = kn.tam && (tr ? tuHinh(tr, kn.tam) : { a: kn.tam.x, T: kn.tam.y });
      kn.le = rong < 560 ? LE.hep : LE.rong;
      const l = kn.le;
      tr = taoTruc({ khoang: du.lop?.gd.khoang || { day: 0, dinh: 100 }, cao: caoVua(rong - l.trai - l.phai, cao - l.tren - l.duoi), nuocPhai: g.truc.nuocPhai });
      kn.dat(rong, cao, tr);
      // Hình phải luôn phủ kín ô vẽ, không thu nhỏ hơn vừa khung.
      if (kn.phong < 1) kn.vua();
      if (tam && kn.tam) {
        kn.tam = sangHinh(tr, tam);
        kn.giuLai();
      }
      return { nut: { x0: rong - 150, x1: rong, y0: 0, y1: 54 } };
    },
    ve(canh, { chon, mocA = [], mocT = [], ...tuy }) {
      if (!du.lop) return { cacLop: [], nhan: new Map() };
      const c = chon && chinhXac(chon);
      const M = !tuy.duong && g.M && { a: Number(g.M.a), T: Number(g.M.t) };
      // Ảnh xuất cả giản đồ có trục riêng (canh.geo), tỉ lệ cố định chứ không theo khung trên màn hình.
      return veGianDo2({ ...canh, tr: canh.geo || tr, lop: du.lop, chat: du.chat }, {
        ...tuy, chon: c && (c.loai === 'vung' ? { ...c, vungChon: vungTai(c) } : c), M,
        moc: [...(M ? [{ T: M.T, chu: vietNguyen(g.M.t) }] : []), ...mocT], mocA: mocA.map((a) => ({ a: a.so(), chu: vietSo(a, n()) })) });
    },
    viTri: (tp) => ({ a: tp.A.so(), T: Number(g.M.t) }),
    manHinh: (kn, { a, t }) => kn.toi(sangHinh(tr, { a, T: t })),
    tim: (q, kn, camUng) => (du.lop && tr ? timDoiTuong2(q, { tr, kn, lop: du.lop, chat: du.chat, camUng }) : null),
    tamLuu(kn) {
      if (!kn.tam || !tr) return kn.tam;
      const { a, T } = tuHinh(tr, kn.tam);
      return { x: a, y: T };
    },
    anh: () => ({
      geo: tr, geoHet: taoTruc({ khoang: du.lop.gd.khoang, cao: 80, nuocPhai: g.truc.nuocPhai }), le: { trai: 84, phai: 40, tren: 44, duoi: 84 }, tieuDe: `${tenHe(he)}, nhiệt độ theo % khối lượng`,
      chuThich: dongChuThich2(du.lop, du.chat, 'xct'),
      nguon: du.lop.bang.map((b) => `Số liệu${du.lop.bang.length > 1 ? ` bảng ${b.so}` : ''}: ${b.bang.nguon?.trim() || 'chưa ghi nguồn'}.`),
    }),

    // ---- Điểm M và lời giải thích
    chonM: () => (g.M ? { loai: 'vung', vat: null, tp: tpTu(g.M.a), t: P(g.M.t) } : null),
    datM(d) {
      // Chạm trên hình không chính xác tới từng phần trăm độ, nên nhiệt độ chỉ lấy tới một chữ số. Chạm đúng điểm ba pha thì lấy đúng nhiệt độ của nó.
      const bp = d.loai === 'ngang' ? d.vat : du.lop.gd.baPha.find((b) => b.e === d.vat);
      g.M = { a: String(lamTron(d.tp.A, n())), t: bp ? bp.e.chuT : String(kepT(lamTron(d.t, Math.min(1, n())))) };
    },
    giaiThich(d) {
      const c = chinhXac(d);
      const mt = moTa2(c, du.lop, du.chat, n(), saiSo(), c.loai === 'vung' ? vungTai(c) : null);
      const baPha = c.loai === 'ngang' || (c.loai === 'diem' && c.vat.pha.length === 2);
      return baPha ? { ...mt, nutM: 'Đặt điểm M tại đây để tính lượng' } : mt;
    },
    chuRe: (d, mt) => `${vietSo(mt.tp?.A ?? d.tp.A, n())} % ${du.chat.A.ten}${d.loai === 'ran' || d.loai === 'dinh' ? '' : `, ${vietSo(d.t, 1)} °C`}`,
    coLop: () => !!du.lop,
    /** Như hình 3 cấu tử: lượng từng pha tại chỗ đang rê trong một vùng. */
    reThem(d, tl) {
      if (d.loai !== 'vung' || !du.lop) return [];
      const c = chinhXac(d);
      const { ds } = trangThai2(du.lop, c.tp.A, c.t, saiSo(), n());
      if (ds.length !== 1) return [];
      const dv = KHOI_LUONG[tl ? tl.dv : 'g'].ten;
      const kq = giaiDonBay({ M: c.tp, chat: Object.entries(du.chat).map(([k, x]) => ({ k, ten: x.ten })), pha: phaDonBay2(du.lop, ds[0], c.t, du.chat.W.mau), tong: tl ? tl.so : '100', dv, n: n(), cach: 'hien' });
      return kq.loi ? [] : kq.pha.map((p) => `${p.goi}: ${p.m.chuoi(n())} ${dv}`);
    },

    /** Tại M chỉ có một trường hợp, trừ khi M nằm đúng nhiệt độ eutecti hoặc chuyển pha. */
    truongHop() {
      if (!g.M || !du.lop) return [];
      const [M, t] = [tpTu(g.M.a), P(g.M.t)];
      const { ds, truong, yNghia } = trangThai2(du.lop, M.A, t, saiSo(), n());
      if (!ds.length) return [{ khoa: 'khong', ten: '', M, pha: [], khongRo: yNghia[0] }];
      return ds.map((th, i) => ({ khoa: th.luc || 'mot', ten: truong?.[i].ten || '', M, pha: phaDonBay2(du.lop, th, t, du.chat.W.mau), khongRo: '' }));
    },
    giangToaDo: (kq) => giangToaDo2(kq, du.chat, n(), g.M.t),
    oM: () => [{ khoa: 'a', nhan: `% ${du.chat.A.ten}`, gt: g.M?.a }, { khoa: 't', nhan: 'Nhiệt độ, °C', gt: g.M?.t }],
    saiM({ a, t }) {
      if (a < 0 || a > 100) return `% ${du.chat.A.ten} phải từ 0 đến 100`;
      const { day, dinh } = du.lop.gd.khoang;
      return t < day || t > dinh ? `Giản đồ chỉ có số liệu ${khoang()}, ngoài khoảng đó app không đoán` : '';
    },

    // ---- Thanh chọn và cột bên
    thanhChon: () => [],
    doiHinh(doi) {
      if (doi.nuocPhai === undefined) return;
      g.truc.nuocPhai = doi.nuocPhai;
      g.nhanKeo = {};
    },
    tenKieuHinh: 'Bên của trục nước, lưới, nhãn',
    kieuHinh: (khiDoi) => khoiKieuHinh2({ nuocPhai: g.truc.nuocPhai, luoi: g.luoi, nhan: g.nhan, coNhanKeo: Object.keys(g.nhanKeo).length > 0, khiDoi }),
    chuThich: () => dongChuThich2(du.lop, du.chat, 'ct'),
    soLieu: () => (du.lop ? du.lop.bang.map((b, i) => ({
      chu: `${du.lop.bang.length > 1 ? `Bảng ${b.so}: ` : ''}${b.bang.nguon?.trim() ? `nguồn ${b.bang.nguon.trim()}` : 'chưa ghi nguồn'}`,
      canhBao: i === du.lop.bang.length - 1 ? du.lop.canhBao : [] })) : [{ chu: 'Số liệu còn lỗi nên chưa vẽ', loi: du.loi }]),
    duongSua: () => `#/so-lieu/${he.id}`,
    chuaVe() {
      if (du.lop) return null;
      return du.coDong ? { tieuDe: 'Chưa vẽ được vì số liệu còn lỗi', loi: du.loi, nut: 'Sửa số liệu' } : { tieuDe: 'Hệ này chưa có số liệu', loi: [], nut: 'Nhập bảng' };
    },
    tenMacDinh: () => tenHe(he),
    tenM: () => `${vietNguyen(g.M.a)} % ${du.chat.A.ten}, ${vietNguyen(g.M.t)} °C`,
  };
}
