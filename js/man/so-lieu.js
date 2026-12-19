// Danh sách các hệ đã nhập và nút thêm hệ mới.
import { h, nhomChon, oNhap, thay } from '../giao-dien/dom.js';
import { bieuTuong } from '../giao-dien/bieu-tuong.js';
import { moHop } from '../giao-dien/hop-thoai.js';
import { app } from '../ung-dung.js';
import { bangTheoNhietDo, khoangNhietDo, laHai, taoBang, taoHe, tenHe, vietNhietDo } from '../du-lieu/he.js';
import { phanTichHe } from '../du-lieu/kiem-tra-bang.js';
import { phanTich } from '../tinh/cong-thuc.js';

let soCu = 3; // loại hệ chọn lần trước

/** Hỏi loại hệ và công thức muối, tạo hệ rồi mở màn hình nhập bảng. */
export async function themHe() {
  let so = soCu;
  const o = (vd) => h('input', { type: 'text', placeholder: vd, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
  const oA = o('vd NaCl');
  const oB = o('vd KCl');
  const bao = h('p', { class: 'bao loi', hidden: true });
  const than = h('div', { class: 'ds' });
  const ve = () => thay(than,
    nhomChon([[2, 'Một muối và nước'], [3, 'Hai muối và nước']], so, (v) => { so = v; ve(); oA.focus(); }, 'Hệ gồm những gì'),
    h('p', { style: 'margin:0' }, so === 2 ? 'Hệ 2 cấu tử: giản đồ nhiệt độ theo % muối.' : 'Hệ 3 cấu tử: hai muối phải chung ion, giản đồ tam giác ở từng nhiệt độ.',
      ' Gõ công thức muối khan, hydrat sẽ ghi sau ở cột pha rắn.'),
    h('div', { class: 'luoi-o' }, oNhap(so === 2 ? 'Muối' : 'Muối A', oA), so === 3 && oNhap('Muối B', oB)));
  ve();
  const hop = moHop({
    tieuDe: 'Thêm hệ mới', noiDung: [than, bao],
    nut: [{ chu: 'Thôi', viec: () => null }, {
      chu: 'Tạo hệ', loai: 'chinh',
      viec: () => {
        // Đặt rõ số cấu tử, để bỏ trống muối B thì báo thiếu chứ không lẳng lặng thành hệ 2 cấu tử.
        const he = { ...taoHe(oA.value.trim(), so === 3 ? oB.value.trim() : ''), soCauTu: so };
        const { loi } = phanTichHe(he, app.bo());
        bao.hidden = !loi.length;
        bao.textContent = loi.join('. ');
        if (loi.length) return false;
        soCu = so;
        he.muoiA = phanTich(he.muoiA).chuan;
        if (so === 3) he.muoiB = phanTich(he.muoiB).chuan;
        he.bang.push(taoBang());
        return he;
      },
    }],
  });
  oA.focus();
  const he = await hop;
  if (!he) return;
  await app.luuHe(he);
  location.hash = `#/so-lieu/${he.id}`;
}

export function manSoLieu() {
  const ds = [...app.he].sort((p, q) => tenHe(p).localeCompare(tenHe(q), 'vi'));
  const nutThem = h('button', { type: 'button', class: 'nut chinh', onclick: themHe }, bieuTuong('cong', 18), 'Thêm hệ mới');
  return h('div', { class: 'trang' },
    h('div', { class: 'dau-trang' }, h('h1', {}, 'Số liệu độ tan'), ds.length > 0 && nutThem),
    ds.length === 0 && h('div', { class: 'the trong-rong' }, h('h2', {}, 'Chưa có số liệu'),
      h('p', {}, 'App không có sẵn số liệu nào. Thêm một hệ rồi gõ hoặc dán bảng độ tan trong giáo trình của bạn.'), nutThem),
    h('ul', { class: 'ds' }, ds.map((he) => {
      const co = laHai(he) ? khoangNhietDo(he.bang) : bangTheoNhietDo(he).map((b) => vietNhietDo(b.nhietDo)).join(', ');
      const link = `#/so-lieu/${he.id}`;
      return h('li', { class: 'the' },
        h('div', {}, h('div', { class: 'ten' }, h('a', { href: link }, tenHe(he))),
          h('div', { class: 'phu' }, `${laHai(he) ? 2 : 3} cấu tử · ${!co ? 'chưa có số liệu' : `có số liệu ${laHai(he) ? '' : 'ở '}${co}`}`)),
        h('div', { class: 'hang-nut' },
          co && h('a', { class: 'nut nho', href: `#/gian-do/${he.id}` }, 'Xem giản đồ'),
          h('a', { class: 'nut nho', href: link }, bieuTuong('sua', 16), 'Sửa')));
    })));
}
