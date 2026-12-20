// Khởi động app, điều hướng giữa các màn hình theo phần # của địa chỉ, và đăng ký chạy offline.
import { h, thay } from './giao-dien/dom.js';
import { bieuTuong } from './giao-dien/bieu-tuong.js';
import { thongBao } from './giao-dien/hop-thoai.js';
import { app, luuHeCham } from './ung-dung.js';
import { manGianDo } from './man/gian-do.js';
import { manSoLieu } from './man/so-lieu.js';
import { manSuaHe } from './man/sua-he.js';
import { manDaLuu } from './man/da-luu.js';
import { manCongCu } from './man/cong-cu.js';
import { hopChuyenDoi } from './man/hop-chuyen-doi.js';

const THE = [['gian-do', 'Giản đồ', 'gianDo'], ['so-lieu', 'Số liệu', 'soLieu'], ['da-luu', 'Đã lưu', 'daLuu'], ['cong-cu', 'Công cụ', 'them']];
const MAN = {
  'gian-do': (heId, bangId) => manGianDo(heId, bangId),
  'so-lieu': (heId, bangId) => (heId ? manSuaHe(heId, bangId) : manSoLieu()),
  'da-luu': () => manDaLuu(),
  'cong-cu': () => manCongCu(),
};

const goc = document.getElementById('app');
const khungMan = h('main', { class: 'man' });
const nav = h('nav', { class: 'dieu-huong', 'aria-label': 'Các màn hình' });
let dangMo = null; // phần tử của màn hình đang mở; có thể có luuNgay() và don()

/** Ghi ngay những gì đang chờ lưu, gọi khi đổi màn hình hoặc rời app. */
function luuNgay() {
  luuHeCham.ngay();
  dangMo?.luuNgay?.();
}

function ve() {
  const [ten, ...ts] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  const man = MAN[ten] ? ten : 'gian-do';
  luuNgay();
  dangMo?.don?.();
  const el = MAN[man](...ts.filter(Boolean));
  dangMo = el;
  thay(khungMan, el);
  khungMan.scrollTop = 0;
  thay(nav, THE.map(([k, chu, bt]) => h('a', { href: `#/${k}`, 'aria-current': k === man ? 'page' : null }, bieuTuong(bt), chu)));
}

async function chayOffline() {
  if (!('serviceWorker' in navigator)) return;
  const dk = await navigator.serviceWorker.register('./sw.js');
  let daBao = false;
  const baoMoi = (sw) => {
    if (daBao || !sw || !navigator.serviceWorker.controller) return;
    daBao = true;
    thongBao('Có bản app mới', { giu: true, nut: { chu: 'Cập nhật', viec: () => sw.postMessage('cap-nhat') } });
  };
  baoMoi(dk.waiting);
  dk.addEventListener('updatefound', () => {
    const sw = dk.installing;
    sw?.addEventListener('statechange', () => sw.state === 'installed' && dk.waiting === sw && baoMoi(sw));
  });
  const coSan = !!navigator.serviceWorker.controller;
  let dangTai = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // Lần cài đầu tiên không cần tải lại; chỉ tải lại khi người dùng bấm Cập nhật.
    if (!coSan || dangTai || !daBao) return;
    dangTai = true;
    location.reload();
  });
}

window.addEventListener('unhandledrejection', (e) => thongBao(`Có lỗi: ${e.reason?.message || e.reason}`, { loi: true }));
window.addEventListener('error', (e) => e.message && thongBao(`Có lỗi: ${e.message}`, { loi: true }));

try {
  await app.mo();
} catch (e) {
  thongBao(`Không mở được dữ liệu đã lưu: ${e.message}`, { loi: true, giu: true });
}
thay(goc, khungMan, nav);
window.addEventListener('hashchange', ve);
window.addEventListener('pagehide', luuNgay);
document.addEventListener('visibilitychange', () => document.hidden && luuNgay());
ve();
chayOffline().catch((e) => console.warn('Không cài được phần chạy offline:', e));

// Dữ liệu lưu ở cấu trúc cũ: chuyển sang hai bảng (điểm dung dịch, pha rắn); dòng nghi là pha rắn thì hỏi người dùng.
(async () => {
  const hoi = await app.chuyenCu();
  if (!hoi.length) return;
  const doi = await hopChuyenDoi(hoi, app.bo());
  if (!doi) return;
  for (const he of doi) await app.luuHe(he);
  thongBao('Đã chuyển dữ liệu cũ sang bảng điểm dung dịch và bảng pha rắn');
  ve();
})().catch((e) => thongBao(`Chưa chuyển được dữ liệu cũ: ${e.message}`, { loi: true }));
