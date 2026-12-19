// Vẽ chuỗi công thức của lời giải: {tử|mẫu} là phân số, x_{M} là chữ x với M nhỏ ở dưới.
import { h } from './dom.js';

export function veCongThuc(chuoi) {
  let i = 0;
  /** Đọc tới khi gặp một trong các ký tự dừng. */
  const doc = (dung) => {
    const kq = [];
    let chu = '';
    const xa = () => {
      if (chu) kq.push(chu);
      chu = '';
    };
    while (i < chuoi.length && !dung.includes(chuoi[i])) {
      if (chuoi.startsWith('_{', i)) {
        xa();
        i += 2;
        const con = doc('}');
        i++;
        kq.push(h('sub', {}, con));
      } else if (chuoi[i] === '{') {
        xa();
        i++;
        const tu = doc('|');
        i++;
        const mau = doc('}');
        i++;
        // Dấu gạch chéo ẩn để chép chữ ra vẫn đọc được.
        kq.push(h('span', { class: 'phan-so' }, h('span', {}, tu), h('span', { class: 'an' }, '/'), h('span', {}, mau)));
      } else chu += chuoi[i++];
    }
    xa();
    return kq;
  };
  return doc('');
}
