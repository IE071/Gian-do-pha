// Chạy offline: cất sẵn mọi file của app, mở từ bộ nhớ trước, chỉ ra mạng khi cần.
// Đoạn giữa hai dấu do cong-cu/dong-goi.ps1 tự ghi, đừng sửa tay.
/* TEP-BAT-DAU */
const PHIEN_BAN = '2dcede0275';
const TEP = [
  './',
  './css/gian-do.css',
  './css/khung.css',
  './css/nen.css',
  './css/so-lieu.css',
  './icon/apple-touch-icon.png',
  './icon/icon-192.png',
  './icon/icon-512.png',
  './icon/icon-maskable-512.png',
  './icon/icon.svg',
  './index.html',
  './js/app.js',
  './js/du-lieu/chuyen-doi.js',
  './js/du-lieu/doc-bang.js',
  './js/du-lieu/doc-pha-ran.js',
  './js/du-lieu/gian-do.js',
  './js/du-lieu/he.js',
  './js/du-lieu/kho.js',
  './js/du-lieu/kiem-tra-2ct.js',
  './js/du-lieu/kiem-tra-bang.js',
  './js/du-lieu/sao-luu.js',
  './js/giao-dien/bieu-thuc.js',
  './js/giao-dien/bieu-tuong.js',
  './js/giao-dien/dom.js',
  './js/giao-dien/hop-thoai.js',
  './js/man/bai-tap.js',
  './js/man/bang-ran.js',
  './js/man/cong-cu.js',
  './js/man/da-luu.js',
  './js/man/dan-bang.js',
  './js/man/gian-do.js',
  './js/man/giang-giai.js',
  './js/man/hinh-2ct.js',
  './js/man/hinh-3ct.js',
  './js/man/hop-chuyen-doi.js',
  './js/man/loi-giai.js',
  './js/man/so-lieu.js',
  './js/man/sua-bang.js',
  './js/man/sua-he.js',
  './js/man/ten-va-duong.js',
  './js/man/thong-tin.js',
  './js/man/xuat-anh.js',
  './js/tinh/bai-2ct-nhiet.js',
  './js/tinh/bai-2ct.js',
  './js/tinh/bai-3ct-hai.js',
  './js/tinh/bai-3ct.js',
  './js/tinh/bai-chu-trinh.js',
  './js/tinh/bai-chung.js',
  './js/tinh/bai-giu-nhiet.js',
  './js/tinh/bai-quy-doi.js',
  './js/tinh/cong-thuc.js',
  './js/tinh/dang-bai.js',
  './js/tinh/don-bay.js',
  './js/tinh/don-vi.js',
  './js/tinh/duong-2ct.js',
  './js/tinh/duong-3ct.js',
  './js/tinh/hinh-hoc.js',
  './js/tinh/kiem-cheo.js',
  './js/tinh/lam-tron.js',
  './js/tinh/mo-ta-2ct.js',
  './js/tinh/mo-ta.js',
  './js/tinh/nam-buoc.js',
  './js/tinh/nguyen-tu-khoi.js',
  './js/tinh/pha-3ct.js',
  './js/tinh/pha-don-bay.js',
  './js/tinh/phan-so.js',
  './js/tinh/so-do.js',
  './js/tinh/ten-chat.js',
  './js/tinh/ten-diem.js',
  './js/tinh/toa-do.js',
  './js/tinh/truc-2ct.js',
  './js/tinh/vung-2ct.js',
  './js/tinh/vung.js',
  './js/ung-dung.js',
  './js/ve/canh-2ct.js',
  './js/ve/canh.js',
  './js/ve/cu-chi.js',
  './js/ve/khung-nhin.js',
  './js/ve/luoi.js',
  './js/ve/nen-ve.js',
  './js/ve/nhan.js',
  './js/ve/truc.js',
  './js/ve/ve-2ct.js',
  './js/ve/ve-gian-do.js',
  './js/ve/xuat-png.js',
  './manifest.webmanifest',
];
/* TEP-KET-THUC */

const KHO = `gian-do-${PHIEN_BAN}`;
// Trên máy đang làm app thì luôn lấy file mới nhất, mất máy chủ mới dùng bản đã cất.
const MAY_NHA = ['localhost', '127.0.0.1'].includes(self.location.hostname);

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(KHO);
    await c.addAll(TEP.map((t) => new Request(t, { cache: 'reload' })));
    if (MAY_NHA) await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('gian-do-') && k !== KHO) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('message', (e) => {
  if (e.data === 'cap-nhat') self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(tra(e.request));
});

async function tra(yeuCau) {
  if (MAY_NHA) {
    try {
      return await fetch(yeuCau);
    } catch {
      // máy chủ đã tắt, dùng bản đã cất ở dưới
    }
  }
  const c = await caches.open(KHO);
  const daCat = await c.match(yeuCau.mode === 'navigate' ? './index.html' : yeuCau, { ignoreSearch: true });
  return daCat || fetch(yeuCau);
}
