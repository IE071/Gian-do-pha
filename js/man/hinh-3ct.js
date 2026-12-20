// Phần riêng của hệ 3 cấu tử trên màn hình giản đồ: tam giác, chọn nhiệt độ, chồng hai nhiệt độ, đặt M theo hai %.
// hinh-2ct.js có cùng các hàm, để gian-do.js dùng chung một cách.
import { h, luaChon, nhomChon } from '../giao-dien/dom.js';
import { hoiChu, thongBao } from '../giao-dien/hop-thoai.js';
import { app } from '../ung-dung.js';
import { bangTheoNhietDo, soNhietDo, tenHe, vietNhietDo } from '../du-lieu/he.js';
import { dungLop, khoaDinh, tamGiacCua } from '../du-lieu/gian-do.js';
import { KHOI_LUONG } from '../tinh/don-vi.js';
import { lamTron, vietNguyen, vietSo } from '../tinh/lam-tron.js';
import { moTa, nhietDo, trangThai } from '../tinh/mo-ta.js';
import { PhanSo } from '../tinh/phan-so.js';
import { phaDonBay3 } from '../tinh/pha-don-bay.js';
import { phaTai3 } from '../tinh/pha-3ct.js';
import { giaiDonBay } from '../tinh/don-bay.js';
import { sangThanhPhan, sangXY, TEN_KIEU } from '../tinh/toa-do.js';
import { xacDinh } from '../tinh/vung.js';
import { timDoiTuong, tpCua } from '../ve/canh.js';
import { veGianDo } from '../ve/ve-gian-do.js';
import { giangToaDo3 } from './giang-giai.js';
import { dongChuThich, khoiKieuHinh } from './thong-tin.js';

export function taoHinh3({ he, g }) {
  if (g.M && g.M.b === undefined) g.M = null;
  let tg = tamGiacCua(g);
  let du = dungLop(he, g, app.bo());
  const n = () => app.caiDat.soChuSo;
  const saiSo = () => 0.5 * 10 ** -n();
  const diemM = () => (g.M ? { a: Number(g.M.a), b: Number(g.M.b) } : null);
  const tpM = () => {
    const [A, B] = [g.M.a, g.M.b].map(PhanSo.tao);
    return { A, B, W: PhanSo.TRAM.tru(A).tru(B) };
  };
  const chonVe = (chon) => {
    if (!chon || !du.lop[chon.lop]) return null;
    return chon.loai === 'vung' ? { ...chon, vungChon: xacDinh(du.lop[chon.lop].dn, { a: chon.tp.A, b: chon.tp.B }, saiSo()).vung } : chon;
  };

  return {
    hai: false,
    get du() { return du; },
    get coHinh() { return du.lop.length > 0; },
    dung() { du = dungLop(he, g, app.bo()); },

    // ---- Vẽ
    /** Cập nhật cỡ khung. nut: ô chữ nhật các nút phóng to chiếm. */
    datKhung(kn, rong, cao) {
      kn.le = rong < 560 ? { trai: 44, phai: 44, tren: 38, duoi: 48 } : { trai: 64, phai: 64, tren: 48, duoi: 58 };
      kn.dat(rong, cao, tg);
      return { nut: { x0: rong - 56, x1: rong, y0: 0, y1: 148 } };
    },
    /** tuy.donBay: vị trí là thành phần (PhanSo) đã đổi qua viTri. */
    ve: (canh, { chon, ...tuy }) => veGianDo({ ...canh, tg, lop: du.lop, chat: du.chat }, { ...tuy, chon: chonVe(chon), M: tuy.duong ? null : diemM() }),
    viTri: (tp) => ({ a: tp.A.so(), b: tp.B.so() }),
    /** Chỗ trên màn hình của điểm có thành phần % (a, b). */
    manHinh: (kn, { a, b }) => kn.toi(sangXY(tg, { A: a, B: b, W: 100 - a - b })),
    tim: (q, kn, camUng) => (du.lop.length ? timDoiTuong(q, { tg, kn, lop: du.lop, chat: du.chat, camUng }) : null),
    /** Tâm nhìn để lưu: ở tam giác thì lưu thẳng tọa độ hình. */
    tamLuu: (kn) => kn.tam,
    anh: () => ({
      geo: tg, le: { trai: 70, phai: 70, tren: 50, duoi: 64 },
      tieuDe: `${tenHe(he)} ở ${du.lop.map((l) => vietNhietDo(l.nhietDo)).join(' và ')}`,
      chuThich: dongChuThich(du.lop, du.chat, 'xct'),
      nguon: du.lop.map((l) => `Số liệu ${vietNhietDo(l.nhietDo)}: ${l.nguon?.trim() || 'chưa ghi nguồn'}.`),
    }),

    // ---- Điểm M và lời giải thích
    chonM: () => (g.M ? { loai: 'vung', lop: 0, vat: null, tp: tpCua(diemM()) } : null),
    datM(d) { g.M = { a: String(lamTron(d.tp.A, n())), b: String(lamTron(d.tp.B, n())) }; },
    /** Lời giải thích của đối tượng d; đang chồng hai nhiệt độ thì ghi rõ là của nhiệt độ nào. */
    giaiThich(d) {
      const lop = du.lop[d.lop];
      const mt = moTa(d, lop, du.chat, n(), saiSo());
      if (du.lop.length > 1 && ['diem', 'nhanh', 'noi', 'vung'].includes(d.loai) && !mt.tieuDe.includes('°C')) mt.tieuDe += ` (${nhietDo(lop)})`;
      if (du.lop.length > 1 && d.loai === 'vung') {
        mt.khac = du.lop.map((l) => ({ ten: nhietDo(l), ...trangThai(l, { a: d.tp.A, b: d.tp.B }, saiSo()) }));
        mt.tieuDeKhac = 'Cùng thành phần này ở từng nhiệt độ';
      }
      return mt;
    },
    chuRe: (d, mt) => ['A', 'B', 'W'].map((k) => `${vietSo(mt.tp?.[k] ?? d.tp[k], n())} % ${du.chat[k].ten}`).join(', '),
    coLop: (chon) => !!du.lop[chon.lop],
    /** Lượng từng pha tại chỗ đang rê trong một vùng, mỗi pha một dòng. tl = { so, dv } hoặc null (tính cho 100 g). */
    reThem(d, tl) {
      if (d.loai !== 'vung') return [];
      const lop = du.lop[d.lop];
      const P = (x) => PhanSo.tao(lamTron(x, 6));
      const M = { A: P(d.tp.A), B: P(d.tp.B), W: PhanSo.TRAM.tru(P(d.tp.A)).tru(P(d.tp.B)) };
      const [th] = phaTai3(lop.dn, lop.ran, M, saiSo());
      if (!th?.pha.length) return [];
      const dv = tl ? tl.dv : 'g';
      const kq = giaiDonBay({ M, chat: Object.entries(du.chat).map(([k, c]) => ({ k, ten: c.ten })), pha: phaDonBay3(lop, th, du.chat.W.mau), tong: tl ? tl.so : '100', dv: KHOI_LUONG[dv].ten, n: n(), cach: 'hien' });
      return kq.loi ? [] : kq.pha.map((p) => `${p.goi}: ${p.m.chuoi(n())} ${KHOI_LUONG[dv].ten}`);
    },

    /** Các trường hợp cần chia lượng tại M: mỗi nhiệt độ đang vẽ một trường hợp. */
    truongHop() {
      if (!g.M) return [];
      return du.lop.map((l, i) => {
        const [th] = phaTai3(l.dn, l.ran, tpM(), saiSo());
        const khongRo = !th ? `Bảng ${nhietDo(l)} chưa đủ số liệu cho chỗ này nên không chia lượng được.`
          : !th.pha.length ? 'Ở đây chỉ còn chất rắn. Bảng độ tan không cho biết là những chất rắn nào nên app không chia lượng.' : '';
        return { khoa: String(i), ten: nhietDo(l), M: tpM(), pha: khongRo ? [] : phaDonBay3(l, th, du.chat.W.mau), khongRo };
      });
    },
    giangToaDo: (kq) => giangToaDo3(kq, tg, du.chat, n()),
    oM: () => [
      { khoa: 'a', nhan: `% ${du.chat.A.ten}`, gt: g.M?.a }, { khoa: 'b', nhan: `% ${du.chat.B.ten}`, gt: g.M?.b }],
    /** Kiểm tra số gõ cho M, trả về câu báo lỗi hoặc ''. */
    saiM({ a, b }) {
      if (a < 0 || b < 0) return 'Phần trăm không thể âm';
      return a + b > 100 ? `Tổng hai muối là ${vietSo(a + b, n())} %, quá 100` : '';
    },

    // ---- Thanh chọn và cột bên
    thanhChon({ doiSoLieu, doiHinh }) {
      const ds = bangTheoNhietDo(he);
      const [b1, b2] = du.bang;
      const muc = ds.map((b) => [b.id, vietNhietDo(b.nhietDo)]);
      const chonNhiet = (i) => async (v) => {
        let id = v;
        if (v === 'khac') {
          const t = await hoiChu('Xem ở nhiệt độ khác', 'Nhiệt độ, °C', '', 'Xem');
          const so = t === null ? null : soNhietDo(t);
          const b = so !== null && ds.find((x) => soNhietDo(x.nhietDo) === so);
          if (t !== null && !b) {
            thongBao(so === null ? `"${t}" không phải là nhiệt độ`
              : `Hệ này không có số liệu ở ${vietNhietDo(t)} nên không vẽ được. Có số liệu ở ${muc.map((m) => m[1]).join(', ')}.`, { loi: true });
          }
          id = b ? b.id : g.bangId[i];
        }
        g.bangId[i] = id || null;
        if (g.bangId[0] === null) g.bangId[0] = b1?.id || null;
        if (g.bangId[0] === g.bangId[1]) g.bangId[1 - i] = i ? muc.find((m) => m[0] !== id)?.[0] ?? null : null;
        doiSoLieu();
      };
      const nhiet = (nhan, el) => h('label', { class: 'o nhiet' }, h('span', {}, nhan), el);
      return [
        nhiet('Nhiệt độ (nét liền)', luaChon([...muc, ['khac', 'Nhiệt độ khác…']], b1?.id, chonNhiet(0))),
        nhiet('Chồng thêm (nét đứt)', luaChon([['', 'Không chồng'], ...muc.filter((m) => m[0] !== b1?.id), ['khac', 'Nhiệt độ khác…']], b2?.id || '', chonNhiet(1))),
        h('div', { class: 'loai' }, nhomChon(Object.entries(TEN_KIEU), g.tamGiac.kieu, (kieu) => doiHinh({ kieu }), 'Loại tam giác'))];
    },
    /** Đổi loại tam giác, tỉ lệ, góc vuông, vị trí đỉnh mà vẫn nhìn đúng chỗ đang phóng. */
    doiHinh(doi, kn) {
      const giua = sangThanhPhan(tg, kn.tamThat);
      for (const k of ['kieu', 'gocVuong']) if (doi[k] !== undefined) g.tamGiac[k] = doi[k];
      if (doi.dinh) g.dinh[khoaDinh(g.tamGiac)] = doi.dinh;
      tg = tamGiacCua(g);
      if (kn.tam) kn.tam = sangXY(tg, giua);
      if (doi.kieu || doi.gocVuong || doi.dinh) g.nhanKeo = {};
    },
    tenKieuHinh: 'Vị trí đỉnh, lưới, nhãn',
    kieuHinh: (khiDoi) => khoiKieuHinh({
      tamGiac: g.tamGiac, dinh: tg.dinh, luoi: g.luoi, nhan: g.nhan, coNhanKeo: Object.keys(g.nhanKeo).length > 0, chat: du.chat, khiDoi }),
    chuThich: () => dongChuThich(du.lop, du.chat, 'ct'),
    /** [{ chu, canhBao, loi }] các bảng đang dùng. */
    soLieu: () => [
      ...du.lop.map((l) => ({ chu: `${vietNhietDo(l.nhietDo)}: ${l.nguon?.trim() ? `nguồn ${l.nguon.trim()}` : 'chưa ghi nguồn'}`, canhBao: l.canhBao })),
      ...du.loi.map((l) => ({ chu: `Bảng ${vietNhietDo(l.nhietDo)} còn lỗi nên không vẽ`, loi: l.loi }))],
    duongSua: () => `#/so-lieu/${he.id}/${du.bang[0]?.id || ''}`,
    /** Lý do chưa vẽ được: { tieuDe, loi, nut } hoặc null. */
    chuaVe() {
      const loi = du.loi.find((l) => l.bangId === du.bang[0]?.id);
      if (!du.bang[0]) return { tieuDe: 'Hệ này chưa có bảng số liệu nào', loi: [], nut: 'Nhập bảng' };
      return loi ? { tieuDe: `Chưa vẽ được ở ${vietNhietDo(loi.nhietDo)}`, loi: loi.loi, nut: 'Sửa số liệu' } : null;
    },
    tenM: () => `${vietNguyen(g.M.a)} % ${du.chat.A.ten}, ${vietNguyen(g.M.b)} % ${du.chat.B.ten}`,
    tenMacDinh: () => `${tenHe(he)}, ${du.bang.filter(Boolean).map((b) => vietNhietDo(b.nhietDo)).join(' và ')}`,
  };
}
