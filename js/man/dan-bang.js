// Hộp dán bảng: đọc chữ dán vào, đoán cột, cho xem trước và sửa vai trò cột rồi mới đưa vào bảng.
import { h, thay, luaChon, oNhap } from '../giao-dien/dom.js';
import { moHop } from '../giao-dien/hop-thoai.js';
import { COT, docBang, doanCot, gomTheoNhietDo, sangDong } from '../du-lieu/doc-bang.js';
import { DON_VI } from '../tinh/don-vi.js';
import { hienCongThuc } from '../tinh/cong-thuc.js';
import { soNhietDo, vietNhietDo } from '../du-lieu/he.js';

const XEM_TOI_DA = 40;

/**
 * Trả về null nếu thôi, hoặc { nhom: [{ nhietDo, dong }], donVi, thayCu }.
 * nhietDo = '' nghĩa là bảng dán không có cột nhiệt độ, đưa vào bảng đang mở.
 */
export function hopDanBang({ he, bang, chu = '' }) {
  let tho = null;
  let vai = [];
  let donVi = bang.donVi;
  let phaTheoDongTren = false;
  let thayCu = false;
  let kq = null;
  const ten = { ...COT, a: hienCongThuc(he.muoiA), b: hienCongThuc(he.muoiB) };
  const oChu = h('textarea', {
    rows: 6, value: chu, spellcheck: 'false', 'aria-label': 'Bảng cần dán',
    placeholder: 'Chép bảng trong Excel, Word hoặc PDF rồi dán vào đây.\nMỗi dòng một điểm: nhiệt độ, % từng muối, pha rắn.',
    oninput: () => doc(),
  });
  const xem = h('div', { class: 'ds' });

  function doc() {
    tho = docBang(oChu.value);
    vai = doanCot(tho, he.muoiA, he.muoiB);
    ve();
  }

  function ve() {
    kq = null;
    if (!tho.hang.length) {
      thay(xem, oChu.value.trim() && h('p', { class: 'bao canh-bao' }, 'Chưa thấy dòng số nào trong phần vừa dán.'));
      return;
    }
    const { dong, canhBao } = sangDong(tho, vai, { phaTheoDongTren, donVi });
    const thieu = ['a', 'b', 'pha'].filter((v) => !vai.includes(v));
    const nhom = gomTheoNhietDo(dong);
    kq = thieu.length ? null : { nhom, donVi, get thayCu() { return thayCu; } };
    const coSan = nhom.some((n) => n.nhietDo === '' ? bang.dong.length : he.bang.some((b) => soNhietDo(b.nhietDo) === Number(n.nhietDo) && b.dong.length));
    thay(xem,
      h('p', { class: 'phu' }, 'Xem trước. Cột nào app đoán sai thì chọn lại ở dòng đầu.'),
      h('div', { class: 'cuon-ngang' }, h('table', { class: 'bang-gon xem-truoc' },
        h('thead', {}, h('tr', {}, vai.map((v, c) => h('th', {},
          luaChon(Object.entries(ten), v, (moi) => {
            if (moi !== 'bo') vai = vai.map((x) => (x === moi ? 'bo' : x));
            vai[c] = moi;
            ve();
          }, { 'aria-label': `Cột ${c + 1}` }),
          tho.tieuDe?.[c])))),
        h('tbody', {}, tho.hang.slice(0, XEM_TOI_DA).map((d) => h('tr', {}, d.map((o, c) => h('td', { class: vai[c] === 'bo' ? 'mo' : null }, o))))))),
      tho.hang.length > XEM_TOI_DA && h('p', { class: 'phu' }, `Còn ${tho.hang.length - XEM_TOI_DA} dòng nữa không hiện ở đây.`),
      thieu.length > 0 && h('p', { class: 'bao loi' }, `Chưa biết cột nào là ${thieu.map((v) => (v === 'pha' ? 'pha rắn' : ten[v])).join(', ')}.`),
      canhBao.length > 0 && h('div', { class: 'bao canh-bao' }, h('ul', {}, canhBao.map((c) => h('li', {}, c)))),
      h('div', { class: 'luoi-o' },
        oNhap('Đơn vị của số liệu', luaChon(Object.entries(DON_VI).map(([k, v]) => [k, v.ten]), donVi, (v) => { donVi = v; ve(); }))),
      h('label', { class: 'chon' }, h('input', { type: 'checkbox', checked: phaTheoDongTren, onchange: (e) => { phaTheoDongTren = e.target.checked; ve(); } }),
        'Ô pha rắn trống thì lấy theo dòng trên (bảng in có ô gộp)'),
      coSan && h('label', { class: 'chon' }, h('input', { type: 'checkbox', checked: thayCu, onchange: (e) => { thayCu = e.target.checked; } }),
        'Thay hết các dòng đang có ở cùng nhiệt độ'),
      !thieu.length && h('p', {}, `Sẽ đưa vào ${dong.length} dòng: ${nhom.map((n) => `${n.nhietDo === '' ? 'bảng đang mở' : vietNhietDo(n.nhietDo)} (${n.dong.length})`).join(', ')}.`));
  }

  if (chu) doc();
  const hop = moHop({
    tieuDe: 'Dán bảng độ tan', rong: true, noiDung: [oChu, xem],
    nut: [{ chu: 'Thôi', viec: () => null }, { chu: 'Đưa vào bảng', loai: 'chinh', viec: () => kq || (oChu.focus(), false) }],
  });
  if (!chu) oChu.focus();
  return hop;
}
