// Biểu tượng nét 24×24, tự vẽ để dùng offline.
import { s } from './dom.js';

const NET = {
  gianDo: 'M12 3 2.5 20h19L12 3Z M12 3v9 M12 12 2.5 20 M12 12l9.5 8',
  soLieu: 'M4 4h16v16H4z M4 9.5h16 M4 15h16 M10 4v16',
  daLuu: 'M6 3h12v18l-6-4.5L6 21z',
  them: 'M4 7h9 M19 7h1 M4 17h1 M11 17h9 M16 4.5v5 M8 14.5v5',
  cong: 'M12 5v14 M5 12h14',
  tru: 'M5 12h14',
  vua: 'M4 9V4h5 M20 9V4h-5 M4 15v5h5 M20 15v5h-5',
  xoa: 'M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13 M10 11v5 M14 11v5',
  sua: 'M4 20l1-4L16 5l3 3L8 19z',
  dan: 'M8 5H5v16h14V5h-3 M9 3h6v4H9z M8 12h8 M8 16h5',
  anh: 'M4 5h16v14H4z M4 16l5-5 4 4 3-3 4 4 M15.5 9h.01',
  luu: 'M12 4v11 M7 10.5l5 5 5-5 M5 20h14',
  dong: 'M6 6l12 12 M18 6 6 18',
  lui: 'M15 5l-7 7 7 7',
};

export const bieuTuong = (ten, co = 22) =>
  s('svg', { viewBox: '0 0 24 24', width: co, height: co, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8,
    'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, s('path', { d: NET[ten] }));
