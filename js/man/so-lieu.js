// Danh sách các hệ đã nhập và nút thêm hệ mới.
import { h, oNhap } from '../giao-dien/dom.js';
import { bieuTuong } from '../giao-dien/bieu-tuong.js';
import { moHop } from '../giao-dien/hop-thoai.js';
import { app } from '../ung-dung.js';
import { bangTheoNhietDo, taoBang, taoHe, tenHe, vietNhietDo } from '../du-lieu/he.js';
import { phanTichHe } from '../du-lieu/kiem-tra-bang.js';
import { phanTich } from '../tinh/cong-thuc.js';

/** Hỏi hai muối, tạo hệ và mở màn hình nhập bảng. */
export async function themHe() {
  const oA = h('input', { type: 'text', placeholder: 'vd NaCl', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
  const oB = h('input', { type: 'text', placeholder: 'vd KCl', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
  const bao = h('p', { class: 'bao loi', hidden: true });
  const hop = moHop({
    tieuDe: 'Thêm hệ mới',
    noiDung: [
      h('p', {}, 'Hệ 3 cấu tử gồm hai muối chung ion và nước. Gõ công thức muối khan, hydrat sẽ ghi sau ở cột pha rắn.'),
      h('div', { class: 'luoi-o' }, oNhap('Muối A', oA), oNhap('Muối B', oB)), bao],
    nut: [{ chu: 'Thôi', viec: () => null }, {
      chu: 'Tạo hệ', loai: 'chinh',
      viec: () => {
        const he = taoHe(oA.value.trim(), oB.value.trim());
        const { loi } = phanTichHe(he, app.bo());
        bao.hidden = !loi.length;
        bao.textContent = loi.join('. ');
        if (loi.length) return false;
        he.muoiA = phanTich(he.muoiA).chuan;
        he.muoiB = phanTich(he.muoiB).chuan;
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
      const bang = bangTheoNhietDo(he);
      const link = `#/so-lieu/${he.id}`;
      return h('li', { class: 'the' },
        h('div', {}, h('div', { class: 'ten' }, h('a', { href: link }, tenHe(he))),
          h('div', { class: 'phu' }, bang.length ? `Có số liệu ở ${bang.map((b) => vietNhietDo(b.nhietDo)).join(', ')}` : 'Chưa có bảng nào')),
        h('div', { class: 'hang-nut' },
          bang.length > 0 && h('a', { class: 'nut nho', href: `#/gian-do/${he.id}` }, 'Xem giản đồ'),
          h('a', { class: 'nut nho', href: link }, bieuTuong('sua', 16), 'Sửa')));
    })));
}
