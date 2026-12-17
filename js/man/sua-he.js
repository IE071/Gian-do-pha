// Sửa một hệ: hai muối, các bảng theo nhiệt độ, danh mục pha rắn.
import { h, thay, oNhap } from '../giao-dien/dom.js';
import { bieuTuong } from '../giao-dien/bieu-tuong.js';
import { hoiLai, thongBao } from '../giao-dien/hop-thoai.js';
import { app, luuHeCham } from '../ung-dung.js';
import { bangTheoNhietDo, soNhietDo, taoBang, tenHe, vietNhietDo, capNhatPhaRan } from '../du-lieu/he.js';
import { kiemTraBang, phanTichHe, thanhPhanRan } from '../du-lieu/kiem-tra-bang.js';
import { hienCongThuc } from '../tinh/cong-thuc.js';
import { ionChung, tenChat, tenKhoang } from '../tinh/ten-chat.js';
import { vietSo } from '../tinh/lam-tron.js';
import { bangNhap, danhMucPha } from './sua-bang.js';
import { hopDanBang } from './dan-bang.js';

export function manSuaHe(heId, bangId) {
  const he = app.timHe(heId);
  if (!he) {
    return h('div', { class: 'trang' }, h('p', {}, 'Không tìm thấy hệ này.'), h('a', { href: '#/so-lieu' }, 'Về danh sách'));
  }
  if (!he.bang.length) he.bang.push(taoBang());
  let dangMo = he.bang.find((b) => b.id === bangId) || bangTheoNhietDo(he)[0] || he.bang[0];
  let bn = null;
  const tieuDe = h('h1', {});
  const ghiMuoi = h('div', {});
  const theNhiet = h('div', { class: 'the-nhiet', role: 'group', 'aria-label': 'Các bảng theo nhiệt độ' });
  const khungBang = h('div', {});
  const khungPha = h('div', {});
  const nutXem = h('a', { class: 'nut chinh' }, bieuTuong('gianDo', 18), 'Xem giản đồ');

  const luu = () => {
    luuHeCham(he);
    veNhan();
  };

  function veNhan() {
    tieuDe.textContent = tenHe(he);
    nutXem.href = `#/gian-do/${he.id}/${dangMo.id}`;
    const ds = [...bangTheoNhietDo(he), ...he.bang.filter((b) => soNhietDo(b.nhietDo) === null)];
    thay(theNhiet, ds.map((b) => {
      const kq = kiemTraBang(he, b, app.bo());
      const loi = b.dong.length > 0 && kq.loi.length > 0;
      return h('button', { type: 'button', class: 'nut nho', 'aria-pressed': String(b === dangMo), onclick: () => moBang(b) },
        soNhietDo(b.nhietDo) === null ? 'Chưa có nhiệt độ' : vietNhietDo(b.nhietDo), loi && h('span', { class: 'dau-loi', title: 'Còn lỗi' }, '!'));
    }),
    h('button', { type: 'button', class: 'nut nho', onclick: () => {
      const trong = he.bang.find((b) => !b.dong.length && soNhietDo(b.nhietDo) === null);
      const b = trong || taoBang('', dangMo.donVi);
      if (!trong) he.bang.push(b);
      moBang(b);
      bn.oNhiet.focus();
    } }, bieuTuong('cong', 16), 'Thêm nhiệt độ'));
  }

  function veMuoi() {
    const { loi, M } = phanTichHe(he, app.bo());
    const ion = loi.length ? null : ionChung(he.muoiA, he.muoiB);
    const moTa = (ct, m) => [hienCongThuc(ct), tenChat(ct), m && `M = ${vietSo(m, app.caiDat.soChuSo)}`].filter(Boolean).join(', ');
    thay(ghiMuoi, loi.length
      ? h('p', { class: 'bao loi' }, loi.join('. '))
      : h('p', { class: 'phu' }, `${moTa(he.muoiA, M.A)}. ${moTa(he.muoiB, M.B)}. `,
        ion ? `Ion chung: ${hienCongThuc(ion)}.` : 'App chưa nhận ra ion chung của hai muối này, bạn tự kiểm lại.'));
  }

  const vePha = () => thay(khungPha, danhMucPha({
    app, he, khiDoi: () => luu(),
    thanhPhan: (khoa, ct) => {
      const thongTin = { tenKhoang: tenKhoang(ct), tenHoaHoc: tenChat(ct) };
      try {
        return { ...thongTin, tp: thanhPhanRan(ct, he, app.bo()) };
      } catch (e) {
        return { ...thongTin, loi: e.message };
      }
    },
  }));

  async function dan(chu = '') {
    const bang = dangMo;
    const kq = await hopDanBang({ he, bang, chu });
    if (!kq) return;
    let dau = null;
    for (const n of kq.nhom) {
      const theoNhiet = n.nhietDo !== '' && he.bang.find((b) => soNhietDo(b.nhietDo) === Number(n.nhietDo));
      let b = n.nhietDo === '' ? bang : theoNhiet;
      if (!b) {
        // Bảng đang mở còn trống nhiệt độ thì dùng luôn, không tạo bảng thừa.
        b = soNhietDo(bang.nhietDo) === null && !bang.dong.length ? bang : taoBang('', kq.donVi);
        b.nhietDo = n.nhietDo;
        b.nguon ||= bang.nguon;
        if (!he.bang.includes(b)) he.bang.push(b);
      }
      if (b.dong.length && !kq.thayCu && b.donVi !== kq.donVi) {
        thongBao(`Bảng ${vietNhietDo(b.nhietDo)} đang dùng đơn vị khác nên chưa thêm. Chọn cùng đơn vị hoặc chọn thay hết dòng cũ.`, { loi: true });
        continue;
      }
      b.donVi = kq.donVi;
      b.dong = kq.thayCu ? n.dong : [...b.dong, ...n.dong];
      dau ||= b;
    }
    capNhatPhaRan(he);
    moBang(dau || bang);
    luu();
  }

  function moBang(b) {
    dangMo = b;
    bn = bangNhap({ app, he, bang: b, khiDan: dan, khiDoiNhiet: veNhan, khiDoi: () => { luu(); vePha(); } });
    thay(khungBang, bn.el);
    veNhan();
    vePha();
  }

  const oMuoi = (khoa, nhan) => oNhap(nhan, h('input', {
    type: 'text', value: he[khoa], autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
    oninput: (e) => { he[khoa] = e.target.value.trim(); veMuoi(); },
    onchange: () => { capNhatPhaRan(he); moBang(dangMo); luu(); },
  }));

  const el = h('div', { class: 'trang' },
    h('a', { class: 'lui', href: '#/so-lieu' }, bieuTuong('lui', 18), 'Tất cả các hệ'),
    h('div', { class: 'dau-trang' }, tieuDe, nutXem),
    h('section', { class: 'the ds' }, h('h2', {}, 'Hệ'),
      h('div', { class: 'luoi-o' }, oMuoi('muoiA', 'Muối A'), oMuoi('muoiB', 'Muối B'),
        oNhap('Tên hệ (không bắt buộc)', h('input', { type: 'text', value: he.ten, oninput: (e) => { he.ten = e.target.value; luu(); } }))),
      ghiMuoi),
    h('section', { class: 'the ds' },
      h('div', { class: 'dau-trang' }, h('h2', { style: 'margin:0' }, 'Bảng độ tan'),
        h('button', { type: 'button', class: 'nut', onclick: () => dan() }, bieuTuong('dan', 18), 'Dán bảng')),
      theNhiet, khungBang,
      h('div', { class: 'hang-nut' }, h('button', {
        type: 'button', class: 'nut nho nguy', onclick: async () => {
          const ten = soNhietDo(dangMo.nhietDo) === null ? 'đang mở' : vietNhietDo(dangMo.nhietDo);
          if (dangMo.dong.length && !(await hoiLai(`Xóa bảng ${ten}?`, `${dangMo.dong.length} dòng số liệu sẽ mất, không lấy lại được.`))) return;
          he.bang = he.bang.filter((b) => b !== dangMo);
          if (!he.bang.length) he.bang.push(taoBang());
          capNhatPhaRan(he);
          moBang(bangTheoNhietDo(he)[0] || he.bang[0]);
          luu();
        },
      }, bieuTuong('xoa', 16), 'Xóa bảng này'))),
    h('section', { class: 'the' }, h('h2', {}, 'Pha rắn trong hệ'), khungPha),
    h('div', {}, h('button', {
      type: 'button', class: 'nut nguy', onclick: async () => {
        const kem = app.gianDo.filter((g) => g.heId === he.id).length;
        if (!(await hoiLai(`Xóa hệ ${tenHe(he)}?`, `Mọi bảng số liệu của hệ${kem ? ` và ${kem} giản đồ đã lưu` : ''} sẽ mất, không lấy lại được.`, 'Xóa hệ'))) return;
        await app.xoaHe(he.id);
        location.hash = '#/so-lieu';
      },
    }, bieuTuong('xoa', 18), 'Xóa hệ này')));

  veMuoi();
  moBang(dangMo);
  return el;
}
