// Tạo phần tử HTML/SVG. Chữ luôn đi qua text node, không dùng innerHTML với dữ liệu người dùng.
const SVG_NS = 'http://www.w3.org/2000/svg';
const THUOC_TINH_DOM = new Set(['value', 'checked', 'disabled', 'selected', 'hidden', 'indeterminate']);

function dung(el, tt, con) {
  for (const c of con.flat(Infinity)) if (c != null && c !== false) el.append(c instanceof Node ? c : String(c));
  for (const [k, v] of Object.entries(tt || {})) {
    if (v == null || (v === false && !THUOC_TINH_DOM.has(k))) continue;
    if (typeof v === 'function') el.addEventListener(k.replace(/^on/, ''), v);
    else if (THUOC_TINH_DOM.has(k)) el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  return el;
}

/** h('button', { class: 'nut', onclick: fn }, 'Chữ') */
export const h = (the, tt, ...con) => dung(document.createElement(the), tt, con);

/** Như h nhưng cho SVG. */
export const s = (the, tt, ...con) => dung(document.createElementNS(SVG_NS, the), tt, con);

export const thay = (el, ...con) => {
  el.replaceChildren(...con.flat(Infinity).filter((c) => c != null && c !== false));
  return el;
};

/** Ô nhập có nhãn. */
export const oNhap = (nhan, el, ghiChu) => h('label', { class: 'o' }, h('span', {}, nhan), el, ghiChu);

export const luaChon = (ds, dangChon, khiDoi, tt = {}) =>
  h('select', { ...tt, onchange: (e) => khiDoi(e.target.value) },
    ds.map(([v, ten]) => h('option', { value: v, selected: v === dangChon }, ten)));

/** Nhóm nút chọn một trong nhiều. */
export function nhomChon(ds, dangChon, khiDoi, nhan) {
  return h('div', { class: 'nhom-chon', role: 'group', 'aria-label': nhan },
    ds.map(([v, ten]) => h('button', { type: 'button', 'aria-pressed': String(v === dangChon), onclick: () => khiDoi(v) }, ten)));
}

/** Gọi fn sau khi ngừng gọi dồn dập được ms mili giây. */
export function sauMotLuc(fn, ms) {
  let hen = null;
  let ts = [];
  const chay = () => {
    hen = null;
    fn(...ts);
  };
  const goi = (...a) => {
    ts = a;
    clearTimeout(hen);
    hen = setTimeout(chay, ms);
  };
  /** Làm ngay việc đang chờ, không có gì chờ thì thôi. */
  goi.ngay = () => {
    if (hen === null) return;
    clearTimeout(hen);
    chay();
  };
  return goi;
}

/** Tải một Blob về máy. */
export function taiVe(blob, ten) {
  const url = URL.createObjectURL(blob);
  h('a', { href: url, download: ten }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
