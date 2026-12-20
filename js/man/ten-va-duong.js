// Phần màn hình của tên điểm và đường phụ: thay tên trong khối đã dựng, khối "Đường phụ" ở cột bên.
import { h, luaChon } from '../giao-dien/dom.js';
import { hienCongThuc } from '../tinh/cong-thuc.js';
import { vietNguyen } from '../tinh/lam-tron.js';
import { khoaDiemSo, khoaDinhDiem, khoaRan } from '../tinh/ten-diem.js';

/** Thay tên trong mọi chữ của một phần trang. */
export function doiTenTrong(el, f) {
  const duyet = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let t = duyet.nextNode(); t; t = duyet.nextNode()) {
    const moi = f(t.nodeValue);
    if (moi !== t.nodeValue) t.nodeValue = moi;
  }
}

/** Các điểm nối được bằng đường phụ: [{ ten, a, b }]. */
export function dsDiemNoi({ lops, chat, ten, M }) {
  const ds = [['W', 0, 0], ['A', 100, 0], ['B', 0, 100]].map(([k, a, b]) => ({ ten: ten[khoaDinhDiem(k)] || `Đỉnh ${chat[k].ten}`, a, b }));
  const them = (x) => { if (!ds.some((y) => Math.abs(y.a - x.a) < 1e-9 && Math.abs(y.b - x.b) < 1e-9)) ds.push(x); };
  for (const lp of lops) {
    for (const [khoa, r] of lp.ran) them({ ten: ten[khoaRan(khoa)] || r.ten || hienCongThuc(r.congThuc), a: r.tp.A.so(), b: r.tp.B.so() });
  }
  for (const lp of lops) {
    for (const d of lp.dn.diem) them({ ten: ten[khoaDiemSo(d)] || `Điểm ${vietNguyen(String(d.a))} ; ${vietNguyen(String(d.b))}`, a: Number(d.a), b: Number(d.b) });
  }
  if (M) ds.push({ ten: ten.M || 'M', a: Number(M.a), b: Number(M.b) });
  return ds;
}

/** khiDoi(đổi): đổi là { duongChia } hoặc { duongPhu }. khiSuaTen(tên cũ) trả về Promise tên mới hoặc null. */
export function khoiDuongPhu({ diem, duongPhu, duongChia, khiDoi, khiSuaTen }) {
  let [tu, den] = [0, Math.min(1, diem.length - 1)];
  const chon = diem.map((d, i) => [String(i), d.ten]);
  const mau = h('input', { type: 'color', value: '#7a3ea8', 'aria-label': 'Màu đường' });
  const ten = h('input', { type: 'text', placeholder: 'Tên (có thể để trống)', 'aria-label': 'Tên đường' });
  const loi = h('p', { class: 'bao loi', hidden: true }, 'Chọn hai điểm khác nhau.');
  return h('div', { class: 'ds' },
    h('label', { class: 'hang-nut' }, h('input', { type: 'checkbox', checked: duongChia, onchange: (e) => khiDoi({ duongChia: e.target.checked }) }), 'Hiện đường chia vùng rắn'),
    duongPhu.map((d, i) => h('div', { class: 'hang-nut' },
      h('span', { class: 'mau', style: `background:${d.mau}` }), h('span', {}, d.ten || `Đường ${i + 1}`),
      h('button', { type: 'button', class: 'nut nho', onclick: async () => {
        const moi = await khiSuaTen(d.ten);
        if (moi) khiDoi({ duongPhu: duongPhu.map((x, j) => (j === i ? { ...x, ten: moi } : x)) });
      } }, 'Đổi tên'),
      h('button', { type: 'button', class: 'nut nho', onclick: () => khiDoi({ duongPhu: duongPhu.filter((_, j) => j !== i) }) }, 'Xóa'))),
    h('h3', { style: 'margin:0' }, 'Thêm đường nét đứt'),
    h('div', { class: 'o' }, h('span', {}, 'Từ điểm'), luaChon(chon, String(tu), (v) => { tu = Number(v); }, { 'aria-label': 'Từ điểm' })),
    h('div', { class: 'o' }, h('span', {}, 'Đến điểm'), luaChon(chon, String(den), (v) => { den = Number(v); }, { 'aria-label': 'Đến điểm' })),
    h('div', { class: 'hang-nut' }, mau, ten,
      h('button', { type: 'button', class: 'nut', onclick: () => {
        const [p, q] = [diem[tu], diem[den]];
        loi.hidden = !(p.a === q.a && p.b === q.b);
        if (!loi.hidden) return;
        khiDoi({ duongPhu: [...duongPhu, { ten: ten.value.trim(), mau: mau.value, tu: { a: p.a, b: p.b }, den: { a: q.a, b: q.b } }] });
      } }, 'Thêm')),
    loi);
}
