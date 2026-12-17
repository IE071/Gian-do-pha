// Chuột, cảm ứng và bàn phím trên vùng vẽ: kéo, phóng bằng hai ngón hoặc con lăn, chạm, kéo nhãn.
const NGUONG = 5; // di chuyển quá ngần này điểm ảnh mới tính là kéo

/**
 * xl: { nhanTai(q) → khóa nhãn | null, keo(dx, dy), phong(q, heSo), keoNhan(khoa, dx, dy), cham(q, laCamUng), re(q), roi(), xong(), vua() }
 */
export function ganCuChi(el, xl) {
  const ngon = new Map();
  let keo = null; // { khoa, daDi }
  let haiNgon = null;
  const viTri = (e) => {
    const r = el.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const doHaiNgon = () => {
    const [p, q] = [...ngon.values()];
    return { tam: { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }, d: Math.hypot(p.x - q.x, p.y - q.y) || 1 };
  };

  el.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    el.setPointerCapture(e.pointerId);
    const q = viTri(e);
    ngon.set(e.pointerId, q);
    if (ngon.size === 1) keo = { dau: q, khoa: xl.nhanTai(q), daDi: false };
    if (ngon.size === 2) {
      haiNgon = doHaiNgon();
      if (keo) keo.daDi = true;
    }
  });

  el.addEventListener('pointermove', (e) => {
    const q = viTri(e);
    if (!ngon.has(e.pointerId)) {
      if (e.pointerType === 'mouse') xl.re(q);
      return;
    }
    const cu = ngon.get(e.pointerId);
    ngon.set(e.pointerId, q);
    if (ngon.size === 2 && haiNgon) {
      const moi = doHaiNgon();
      xl.keo(moi.tam.x - haiNgon.tam.x, moi.tam.y - haiNgon.tam.y);
      xl.phong(moi.tam, moi.d / haiNgon.d);
      haiNgon = moi;
      return;
    }
    if (!keo || ngon.size > 1) return;
    if (!keo.daDi) {
      if (Math.hypot(q.x - keo.dau.x, q.y - keo.dau.y) < NGUONG) return;
      keo.daDi = true;
      el.classList.add('dang-keo');
      if (keo.khoa) xl.keoNhan(keo.khoa, q.x - keo.dau.x, q.y - keo.dau.y);
      else xl.keo(q.x - keo.dau.x, q.y - keo.dau.y);
      return;
    }
    if (keo.khoa) xl.keoNhan(keo.khoa, q.x - cu.x, q.y - cu.y);
    else xl.keo(q.x - cu.x, q.y - cu.y);
  });

  const nha = (e) => {
    if (!ngon.delete(e.pointerId)) return;
    if (ngon.size < 2) haiNgon = null;
    if (ngon.size) return;
    el.classList.remove('dang-keo');
    const { daDi, dau } = keo || {};
    keo = null;
    if (daDi) xl.xong();
    else if (e.type === 'pointerup' && dau) xl.cham(dau, e.pointerType !== 'mouse');
  };
  el.addEventListener('pointerup', nha);
  el.addEventListener('pointercancel', nha);
  el.addEventListener('pointerleave', () => ngon.size || xl.roi());

  // Chạm trúng nhãn thì để kéo nhãn, không cho trang cuộn theo.
  el.addEventListener('touchstart', (e) => {
    if (e.touches.length > 1 || xl.nhanTai(viTri(e.touches[0]))) e.preventDefault();
  }, { passive: false });

  let henLan = null;
  el.addEventListener('wheel', (e) => {
    e.preventDefault();
    const buoc = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    xl.phong(viTri(e), Math.exp(-buoc * (e.ctrlKey ? 0.01 : 0.0016)));
    clearTimeout(henLan);
    henLan = setTimeout(() => xl.xong(), 160);
  }, { passive: false });

  el.addEventListener('keydown', (e) => {
    const giua = { x: el.clientWidth / 2, y: el.clientHeight / 2 };
    const viec = {
      '+': () => xl.phong(giua, 1.25), '=': () => xl.phong(giua, 1.25), '-': () => xl.phong(giua, 0.8), 0: () => xl.vua(),
      ArrowLeft: () => xl.keo(40, 0), ArrowRight: () => xl.keo(-40, 0), ArrowUp: () => xl.keo(0, 40), ArrowDown: () => xl.keo(0, -40),
    }[e.key];
    if (!viec || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    viec();
    xl.xong();
  });
}
