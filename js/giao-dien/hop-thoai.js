// Hộp thoại, hỏi lại trước khi xóa, và thông báo nổi.
import { h } from './dom.js';
import { bieuTuong } from './bieu-tuong.js';

/**
 * Mở hộp thoại. nut: [{ chu, loai, viec }]; viec trả về giá trị để đóng hộp, trả về false để giữ hộp mở.
 * Kết quả là giá trị của nút đã bấm, hoặc null nếu đóng ngang.
 */
export function moHop({ tieuDe, noiDung, nut = [], rong = false }) {
  return new Promise((xong) => {
    let kq = null;
    const dong = () => hop.close();
    const chay = async (n) => {
      const r = await n.viec?.();
      if (r === false) return;
      kq = r === undefined ? true : r;
      dong();
    };
    const chinh = nut.find((n) => n.loai === 'chinh');
    const hop = h('dialog', { class: `hop${rong ? ' rong' : ''}`, 'aria-label': tieuDe, onclose: () => { hop.remove(); xong(kq); } },
      h('form', { class: 'hop-trong', method: 'dialog', onsubmit: (e) => { e.preventDefault(); if (chinh && !chinh.tat) chay(chinh); } },
        h('div', { class: 'hop-dau' }, h('h2', {}, tieuDe),
          h('button', { type: 'button', class: 'nut tron nho', 'aria-label': 'Đóng', onclick: dong }, bieuTuong('dong', 18))),
        h('div', { class: 'hop-than' }, noiDung),
        nut.length > 0 && h('div', { class: 'hop-chan' }, nut.map((n) => h('button', {
          type: n === chinh ? 'submit' : 'button', class: `nut ${n.loai || ''}`, disabled: !!n.tat, onclick: n === chinh ? null : () => chay(n),
        }, n.chu)))));
    document.body.append(hop);
    hop.showModal();
    // Mặc định trình duyệt chọn nút Đóng; đưa về ô nhập đầu tiên hoặc nút ở chân hộp để bấm Enter đúng ý.
    const dau = ['.hop-than :is(input, select, textarea):not([hidden])', '.hop-chan .chinh', '.hop-chan .nut'].map((c) => hop.querySelector(c)).find(Boolean);
    dau?.focus();
  });
}

export const hoiLai = (tieuDe, loiNhac, chuNut = 'Xóa') =>
  moHop({ tieuDe, noiDung: h('p', {}, loiNhac), nut: [{ chu: 'Thôi', viec: () => null }, { chu: chuNut, loai: 'nguy', viec: () => true }] });

/** Hỏi một dòng chữ, trả về null nếu thôi. */
export function hoiChu(tieuDe, nhan, giaTri = '', chuNut = 'Lưu') {
  const o = h('input', { type: 'text', value: giaTri, 'aria-label': nhan });
  const kq = moHop({
    tieuDe, noiDung: h('label', { class: 'o' }, h('span', {}, nhan), o),
    nut: [{ chu: 'Thôi', viec: () => null }, { chu: chuNut, loai: 'chinh', viec: () => o.value.trim() || (o.focus(), false) }],
  });
  o.focus();
  o.select();
  return kq;
}

/** Thông báo nổi, tự tắt. nut: { chu, viec }. giu: không tự tắt. */
export function thongBao(chu, { loi = false, nut = null, giu = false } = {}) {
  let vung = document.getElementById('thong-bao');
  if (!vung) document.body.append((vung = h('div', { id: 'thong-bao', popover: 'manual', role: 'status', 'aria-live': 'polite' })));
  // Chỉ giữ thông báo mới nhất, trừ loại phải bấm mới tắt.
  for (const cu of vung.querySelectorAll('.tb:not(.giu)')) cu.remove();
  const tb = h('div', { class: `tb${loi ? ' loi' : ''}${giu ? ' giu' : ''}` }, h('span', {}, chu),
    nut && h('button', { type: 'button', onclick: () => { tb.remove(); nut.viec(); } }, nut.chu));
  vung.append(tb);
  // Đưa lên lớp trên cùng để không bị hộp thoại đang mở che mất.
  if (vung.showPopover) {
    if (vung.matches(':popover-open')) vung.hidePopover();
    vung.showPopover();
  }
  if (!giu) setTimeout(() => tb.remove(), loi || nut ? 7000 : 3000);
  return tb;
}
