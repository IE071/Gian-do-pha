// Xuất giản đồ ra ảnh PNG nét cao, nền trắng, kèm tiêu đề, chú thích và nguồn số liệu.
import { s } from '../giao-dien/dom.js';
import { KhungNhin } from './khung-nhin.js';
import { veGianDo } from './ve-gian-do.js';
import { CHU, doChu } from './nhan.js';

const RONG = 1000; // kích thước vẽ, nhân với độ phóng khi ra ảnh
const LE = 30;

/** Ngắt chữ thành các dòng không quá rong. */
function ngatDong(chu, co, rong) {
  const kq = [''];
  for (const tu of chu.split(' ')) {
    const thu = kq[kq.length - 1] ? `${kq[kq.length - 1]} ${tu}` : tu;
    if (doChu(thu, co) > rong && kq[kq.length - 1]) kq.push(tu);
    else kq[kq.length - 1] = thu;
  }
  return kq;
}

/** hinh: như tham số của veGianDo; nhin: { tam, phong } nếu chỉ lấy phần đang xem, null là toàn bộ. */
export function taoSvgXuat({ hinh, tuy, nhin, tieuDe, chuThich, chanTrang }) {
  const { tg } = hinh;
  const kn = new KhungNhin();
  kn.le = { trai: 70, phai: 70, tren: 50, duoi: 64 };
  const caoHinh = nhin ? 820 : Math.round(((RONG - 140) * tg.cao) / 100) + 114;
  kn.dat(RONG, caoHinh, tg);
  if (nhin) Object.assign(kn, { tam: nhin.tam, phong: nhin.phong });
  const khung = { x0: 4, y0: 4, x1: RONG - 4, y1: caoHinh - 4 };
  const ve = veGianDo({ ...hinh, kn, khung }, { ...tuy, coChu: 17, ma: 'xuat', chon: null });

  const dau = 64;
  const con = [s('rect', { width: RONG, height: 10000, fill: '#fff' }),
    s('text', { x: RONG / 2, y: 40, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 650, fill: '#17211f' }, tieuDe),
    s('clipPath', { id: 'xuat-khung' }, s('rect', { width: RONG, height: caoHinh })),
    s('g', { transform: `translate(0 ${dau})`, 'clip-path': 'url(#xuat-khung)' }, ve.cacLop)];
  let y = dau + caoHinh + 12;
  // Chú thích xếp hai cột
  const rongCot = (RONG - LE * 2) / 2;
  const nua = Math.ceil(chuThich.length / 2);
  let yMax = y;
  chuThich.forEach((d, i) => {
    if (i === nua) [yMax, y] = [y, dau + caoHinh + 12];
    const x = LE + (i < nua ? 0 : rongCot);
    const dong = ngatDong(d.chu, 16, rongCot - 60);
    con.push(s('g', { transform: `translate(${x} ${y})` }, d.ve()),
      dong.map((t, j) => s('text', { x: x + 42, y: y + 14 + j * 21, 'font-size': 16, fill: '#17211f' }, t)));
    y += dong.length * 21 + 8;
  });
  y = Math.max(y, yMax) + 6;
  for (const c of chanTrang) {
    for (const t of ngatDong(c, 14, RONG - LE * 2)) {
      con.push(s('text', { x: LE, y: y + 12, 'font-size': 14, fill: '#4f5b58' }, t));
      y += 20;
    }
  }
  const cao = Math.ceil(y + 14);
  return s('svg', { xmlns: 'http://www.w3.org/2000/svg', width: RONG, height: cao, viewBox: `0 0 ${RONG} ${cao}`, 'font-family': CHU }, con);
}

/** SVG → Blob PNG rộng `rong` điểm ảnh. */
export async function svgSangPng(svg, rong) {
  const tiLe = rong / Number(svg.getAttribute('width'));
  const cao = Math.round(Number(svg.getAttribute('height')) * tiLe);
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const anh = new Image(rong, cao);
    anh.src = url;
    await anh.decode();
    const c = document.createElement('canvas');
    c.width = rong;
    c.height = cao;
    c.getContext('2d').drawImage(anh, 0, 0, rong, cao);
    const blob = await new Promise((ok) => c.toBlob(ok, 'image/png'));
    if (!blob) throw new Error('trình duyệt không tạo được ảnh lớn như vậy');
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}
