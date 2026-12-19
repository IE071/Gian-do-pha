// Màn hình giản đồ: chọn hệ, vẽ, chạm để xem, đặt điểm M để giải đòn bẩy, lưu, xuất ảnh.
// Phần riêng của từng loại hệ nằm ở hinh-2ct.js (nhiệt độ theo % muối) và hinh-3ct.js (tam giác).
import { h, s, thay, luaChon, oNhap, sauMotLuc } from '../giao-dien/dom.js';
import { bieuTuong } from '../giao-dien/bieu-tuong.js';
import { hoiChu, thongBao } from '../giao-dien/hop-thoai.js';
import { app } from '../ung-dung.js';
import { laHai, taoId, tenHe } from '../du-lieu/he.js';
import { chuanGianDo } from '../du-lieu/gian-do.js';
import { giaiDonBay } from '../tinh/don-bay.js';
import { KHOI_LUONG } from '../tinh/don-vi.js';
import { docSo, vietNguyen } from '../tinh/lam-tron.js';
import { PhanSo } from '../tinh/phan-so.js';
import { KhungNhin } from '../ve/khung-nhin.js';
import { ganCuChi } from '../ve/cu-chi.js';
import { khoiChuThich, khoiThongTin, tongHopLe } from './thong-tin.js';
import { hinhDonBay, khoiLoiGiai, tomTatDonBay } from './loi-giai.js';
import { giaiBai, hinhBai, khoiBaiTap, tenDang } from './bai-tap.js';
import { hopXuatAnh } from './xuat-anh.js';
import { themHe } from './so-lieu.js';
import { taoHinh2 } from './hinh-2ct.js';
import { taoHinh3 } from './hinh-3ct.js';

/** Đang xem hệ nào, bảng nào: lấy từ đường dẫn, phiên trước, hoặc hệ đầu tiên. */
function layPhien(heId, bangId) {
  const cu = chuanGianDo(app.caiDat.phien || {});
  const he = app.timHe(heId) || app.timHe(cu.heId) || app.he[0] || null;
  const giu = he && he.id === cu.heId;
  const g = { ...cu, gianDoId: giu ? app.caiDat.phien?.gianDoId || null : null, heId: he?.id || '' };
  if (!giu) Object.assign(g, { bangId: [null, null], M: null, nhanKeo: {}, nhin: { tam: null, phong: 1 }, bai: null });
  if (bangId) g.bangId = [bangId, g.bangId[1] === bangId ? null : g.bangId[1]];
  return { he, g };
}

export function manGianDo(heId, bangId) {
  const { he, g } = layPhien(heId, bangId);
  if (!he) {
    return h('div', { class: 'trang' }, h('div', { class: 'the trong-rong' }, h('h2', {}, 'Chưa có số liệu để vẽ'),
      h('p', {}, 'Thêm một hệ và nhập bảng độ tan trước, giản đồ sẽ vẽ từ bảng đó.'),
      h('button', { type: 'button', class: 'nut chinh', onclick: themHe }, bieuTuong('cong', 18), 'Thêm hệ mới')));
  }
  const hinh = (laHai(he) ? taoHinh2 : taoHinh3)({ he, g });
  const n = () => app.caiDat.soChuSo;
  const kn = new KhungNhin();
  let chon = null;
  let nhanDat = new Map();
  let khung = null;
  let giai = null; // lời giải đòn bẩy tại M, mỗi trường hợp một mục
  let tab = null; // trường hợp đang xem
  const mo = { giai: true, viSao: false, toaDo: false };
  let bai = null; // lời giải bài tập đang hiện: { kq } hoặc { loi }
  let chonDB = 0; // đòn bẩy nào của bài đang vẽ lên giản đồ
  const moBai = {};

  const svg = s('svg', { class: 'hinh', tabindex: 0, role: 'img', 'aria-label': `Giản đồ ${tenHe(he)}` });
  const re = h('div', { class: 'gd-re', hidden: true });
  const bao = h('div', { class: 'gd-bao', hidden: true });
  const thanh = h('div', { class: 'gd-thanh' });
  const cot = { tt: h('section', {}), lg: h('section', { class: 'lg', hidden: true }), td: h('section', {}), bt: h('section', { class: 'lg bt' }), ct: h('section', {}), kh: h('details', {}), sl: h('section', {}) };
  const khungVe = h('div', { class: `gd-ve${hinh.hai ? ' hai' : ''}` }, svg, h('div', { class: 'gd-phong' },
    [['cong', 'Phóng to', () => phong(1.35)], ['tru', 'Thu nhỏ', () => phong(1 / 1.35)], ['vua', 'Vừa khung', () => { kn.vua(); ve(); luuPhien(); }]]
      .map(([b, t, f]) => h('button', { type: 'button', class: 'nut tron', title: t, 'aria-label': t, onclick: f }, bieuTuong(b, 20)))), re, bao);

  const luuPhien = sauMotLuc(() => {
    g.nhin = { tam: hinh.tamLuu(kn), phong: kn.phong };
    app.luuCaiDat({ phien: structuredClone(g) });
  }, 400);

  // ---- Đòn bẩy tại M
  const chatGiai = () => Object.entries(hinh.du.chat).map(([k, c]) => ({ k, ten: c.ten }));
  function tinhGiai() {
    const ds = hinh.truongHop();
    if (!ds.length) {
      giai = null;
      return;
    }
    const tl = tongHopLe(g.tongLuong);
    const dv = KHOI_LUONG[tl ? tl.dv : 'g'].ten;
    giai = ds.map((th) => {
      if (!th.pha.length) return { ...th, kq: null, dung: null, ve: null };
      const de = { M: th.M, chat: chatGiai(), pha: th.pha, tong: tl ? tl.so : '100', dv, n: n(), theo: g.theo };
      const kq = giaiDonBay({ ...de, cach: app.caiDat.lamTron });
      // Hình luôn vẽ bằng số đầy đủ, để điểm nằm đúng trên đường dù làm tròn kiểu gì.
      const dung = app.caiDat.lamTron === 'hien' ? kq : giaiDonBay({ ...de, cach: 'hien' });
      return { ...th, kq, dung: dung.loi ? null : dung, ve: dung.loi ? null : hinhDonBay(dung, hinh.viTri) };
    });
    Object.assign(giai, { dv, coTong: !!tl });
    if (!giai.some((x) => x.khoa === tab)) tab = giai[0].khoa;
  }
  const dangXem = () => giai?.find((x) => x.khoa === tab) || null;
  /** Các % cần ghi đậm trên trục ngang của hệ 2 cấu tử: M và hai đầu đòn bẩy. */
  function mocA() {
    if (!g.M || !hinh.hai) return [];
    const th = dangXem();
    const ds = th?.dung ? [th.dung.M.tp.A, ...th.dung.pha.map((p) => p.tp.A)] : [PhanSo.tao(g.M.a)];
    return ds.filter((x, i) => ds.findIndex((y) => y.soVoi(x) === 0) === i);
  }
  // ---- Bài tập: khi đang hiện lời giải thì vẽ đường đi và đòn bẩy của bài thay cho điểm M
  function tinhBai() {
    bai = null;
    if (!g.bai?.mo || !hinh.coHinh) return;
    try {
      bai = giaiBai({ du: hinh.du, laHai: hinh.hai }, g.bai, { n: n(), cach: app.caiDat.lamTron });
    } catch (e) {
      console.error(e);
      bai = { loi: [`App gặp lỗi khi giải bài này: ${e.message}`] };
    }
  }
  const dangBai = () => !!bai?.kq && !bai.kq.khongDuoc;
  const tuyVe = () => {
    const chung = { luoi: g.luoi, nhan: g.nhan, nhanKeo: g.nhanKeo };
    const hb = dangBai() ? hinhBai(bai, hinh.hai, chonDB, n()) : null;
    return hb ? { ...chung, donBay: hb.donBay, duong: hb.duong, mocA: hb.mocA, mocT: hb.mocT } : { ...chung, donBay: dangXem()?.ve || null, mocA: mocA() };
  };

  // ---- Vẽ
  function ve(nhanh = false) {
    const r = svg.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const { nut } = hinh.datKhung(kn, r.width, r.height);
    khung = { x0: 4, y0: 4, x1: r.width - 4, y1: r.height - 4 };
    svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
    const kq = hinh.ve({ kn, khung, tranh: [nut] }, { ...tuyVe(), coChu: r.width < 560 ? 12 : 14, chon, nhanCu: nhanh ? nhanDat : null });
    svg.replaceChildren(...kq.cacLop);
    // Chưa phóng thì vuốt dọc vẫn cuộn trang, đã phóng thì một ngón để kéo hình.
    svg.style.touchAction = kn.tam || kn.phong !== 1 ? 'none' : 'pan-y';
    nhanDat = kq.nhan;
  }
  let cho = 0;
  const veSom = (nhanh) => {
    cancelAnimationFrame(cho);
    cho = requestAnimationFrame(() => ve(nhanh));
  };
  function phong(heSo) {
    kn.phongTai({ x: khung.x1 / 2, y: khung.y1 / 2 }, heSo);
    ve();
    luuPhien();
  }
  /** M vừa đổi: giải lại, vẽ lại phần liên quan. */
  function doiM() {
    tinhGiai();
    ve();
    veThongTin();
    veLoiGiai();
    veFormM();
    luuPhien();
  }

  ganCuChi(svg, {
    nhanTai: (q) => {
      for (const x of nhanDat.values()) if (q.x >= x.hop.x0 - 5 && q.x <= x.hop.x1 + 5 && q.y >= x.hop.y0 - 5 && q.y <= x.hop.y1 + 5) return x.khoa;
      return null;
    },
    keo: (dx, dy) => { kn.keo(dx, dy); re.hidden = true; veSom(true); },
    phong: (q, heSo) => { kn.phongTai(q, heSo); re.hidden = true; veSom(true); },
    keoNhan: (khoa, dx, dy) => {
      const x = nhanDat.get(khoa);
      if (!x) return;
      if (khoa.startsWith('vung-') && !g.nhanKeo[khoa]) {
        // Lần đầu kéo nhãn vùng: neo chuyển về giữa cả vùng, giữ nhãn đứng yên tại chỗ.
        g.nhanKeo[khoa] = { dx: 0, dy: 0 };
        ve();
        const moi = nhanDat.get(khoa);
        g.nhanKeo[khoa] = { dx: (x.x - moi.x) / kn.k0, dy: (x.y - moi.y) / kn.k0 };
      }
      const k = g.nhanKeo[khoa] || { dx: (x.x - x.neo.x) / kn.k0, dy: (x.y - x.neo.y) / kn.k0 };
      g.nhanKeo[khoa] = { dx: k.dx + dx / kn.k0, dy: k.dy + dy / kn.k0 };
      ve();
    },
    xong: () => { ve(); luuPhien(); veKieuHinh(); },
    vua: () => kn.vua(),
    cham: (q, camUng) => {
      const d = hinh.tim(q, kn, camUng);
      chon = d;
      if (d?.loai === 'vung') {
        hinh.datM(d);
        chon = hinh.chonM();
        doiM();
        return;
      }
      ve();
      veThongTin();
      luuPhien();
    },
    re: (q) => {
      const d = hinh.tim(q, kn, false);
      if (!d) {
        re.hidden = true;
        return;
      }
      const mt = hinh.giaiThich(d);
      thay(re, h('strong', {}, mt.tieuDe), h('div', { class: 'so' }, hinh.chuRe(d, mt)));
      re.hidden = false;
      re.style.left = `${Math.min(q.x + 14, khung.x1 - re.offsetWidth - 4)}px`;
      re.style.top = `${q.y + 16 + re.offsetHeight > khung.y1 ? q.y - re.offsetHeight - 10 : q.y + 16}px`;
    },
    roi: () => { re.hidden = true; },
  });

  // ---- Thanh chọn
  function veThanh() {
    thay(thanh,
      h('div', { class: 'o he' }, h('span', {}, 'Hệ'), luaChon(app.he.map((x) => [x.id, tenHe(x)]), he.id, (id) => { location.hash = `#/gian-do/${id}`; }, { 'aria-label': 'Hệ' })),
      hinh.thanhChon({ doiSoLieu, doiHinh }),
      h('div', { class: 'hang-nut' },
        h('button', { type: 'button', class: 'nut', 'aria-label': 'Lưu giản đồ', onclick: luuGianDo }, bieuTuong('daLuu', 18), h('span', {}, 'Lưu')),
        h('button', { type: 'button', class: 'nut', 'aria-label': 'Xuất ảnh PNG', disabled: !hinh.coHinh, onclick: xuatAnh }, bieuTuong('anh', 18), h('span', {}, 'Ảnh PNG'))));
  }

  function doiHinh(doi, giuO = false) {
    hinh.doiHinh(doi, kn);
    for (const k of ['luoi', 'nhan', 'nhanKeo']) if (doi[k] !== undefined) g[k] = doi[k];
    ve();
    if (!giuO) {
      veThanh();
      veKieuHinh();
    }
    luuPhien();
  }

  function doiSoLieu() {
    hinh.dung();
    if (chon && chon.loai !== 'vung') chon = null;
    tinhGiai();
    tinhBai();
    veTatCa();
    luuPhien();
  }

  // ---- Cột thông tin
  function veThongTin() {
    thay(cot.tt, chon && hinh.coLop(chon)
      ? khoiThongTin({ mt: hinh.giaiThich(chon), chat: hinh.du.chat, n: n(), tongLuong: g.tongLuong,
        khiDoiTong: (tl) => { g.tongLuong = tl; tinhGiai(); veThongTin(); veLoiGiai(); ve(); luuPhien(); },
        khiDatM: () => { hinh.datM(chon); chon = hinh.chonM(); doiM(); } })
      : h('div', {}, h('h2', {}, 'Đọc giản đồ'), h('p', { class: 'phu', style: 'margin:0' },
        'Chạm vào một điểm, một đường hoặc một vùng để xem đó là gì, thành phần bao nhiêu, gồm những pha nào. Chạm vào vùng thì đặt điểm M ở đó và giải đòn bẩy.')));
  }

  function veLoiGiai() {
    cot.lg.hidden = !giai || dangBai();
    if (cot.lg.hidden) return;
    thay(cot.lg, khoiLoiGiai({
      giai, tab, n: n(), cach: app.caiDat.lamTron, theo: g.theo, hai: hinh.hai, chat: chatGiai(), mo, giangToaDo: hinh.giangToaDo,
      khiDoiTab: (k) => { tab = k; veLoiGiai(); ve(); },
      khiDoiLamTron: async (doi) => { await app.luuCaiDat(doi); tinhGiai(); tinhBai(); veTatCa(); },
      khiDoiTheo: (k) => { g.theo = k; tinhGiai(); veLoiGiai(); ve(); luuPhien(); },
    }));
  }

  function veFormM() {
    const o = hinh.oM().map((x) => ({ ...x, el: h('input', { type: 'text', inputmode: 'decimal', value: x.gt ? vietNguyen(x.gt) : '', 'aria-label': x.nhan }) }));
    const loi = h('p', { class: 'bao loi', hidden: true });
    thay(cot.td, h('form', { class: 'ds', onsubmit: (e) => {
      e.preventDefault();
      const d = o.map((x) => docSo(x.el.value));
      const sai = d.find((x) => x.loi)?.loi || (d.some((x) => x.trong) ? (hinh.hai ? 'Nhập đủ % muối và nhiệt độ' : 'Nhập đủ hai số, chất nào không có thì gõ 0') : '')
        || hinh.saiM(Object.fromEntries(o.map((x, i) => [x.khoa, Number(d[i].giaTri)])));
      loi.hidden = !sai;
      loi.textContent = sai;
      if (sai) return;
      g.M = Object.fromEntries(o.map((x, i) => [x.khoa, d[i].giaTri]));
      chon = hinh.chonM();
      doiM();
    } }, h('h2', { style: 'margin:0' }, 'Đặt điểm M theo số'),
    h('div', { class: 'toa-do' }, o.map((x) => oNhap(x.nhan, x.el)), h('button', { class: 'nut' }, 'Đặt')), loi,
    g.M && h('button', { type: 'button', class: 'nut nho', style: 'justify-self:start', onclick: () => {
      g.M = null;
      if (chon?.loai === 'vung') chon = null;
      doiM();
    } }, 'Bỏ điểm M')));
  }

  function veBaiTap() {
    cot.bt.hidden = !hinh.coHinh;
    if (!hinh.coHinh) return;
    const veLai = () => { veBaiTap(); veLoiGiai(); ve(); };
    thay(cot.bt, khoiBaiTap({ du: hinh.du, laHai: hinh.hai, g, bai: g.bai, ketQua: bai, chonDB, n: n(), cach: app.caiDat.lamTron, mo: moBai,
      khiNhap: () => luuPhien(),
      khiDoi: (moi, giaiNgay) => {
        g.bai = moi;
        if (giaiNgay) chonDB = 0;
        tinhBai();
        veLai();
        luuPhien();
      },
      khiBo: () => {
        g.bai.mo = false;
        bai = null;
        veLai();
        luuPhien();
      },
      khiChonDB: (i) => { chonDB = i; veBaiTap(); ve(); },
      khiDoiLamTron: async (doi) => { await app.luuCaiDat(doi); tinhGiai(); tinhBai(); veTatCa(); },
    }));
  }

  function veKieuHinh() {
    const dangMo = cot.kh.open;
    thay(cot.kh, h('summary', {}, hinh.tenKieuHinh), hinh.kieuHinh(doiHinh));
    cot.kh.open = dangMo;
  }

  function veSoLieu() {
    const boNguon = (ds) => (ds || []).filter((c) => !/nguồn/.test(c));
    thay(cot.sl, h('h2', {}, 'Số liệu đang dùng'), h('div', { class: 'ds' },
      hinh.soLieu().map((x) => h('div', { class: 'ds' }, h('p', { style: 'margin:0' }, x.chu),
        boNguon(x.canhBao).length > 0 && h('div', { class: 'bao canh-bao' }, h('ul', {}, boNguon(x.canhBao).map((c) => h('li', {}, c)))),
        x.loi?.length > 0 && h('div', { class: 'bao loi' }, h('ul', {}, x.loi.slice(0, 5).map((c) => h('li', {}, c)))))),
      h('a', { class: 'nut nho', href: hinh.duongSua(), style: 'justify-self:start' }, bieuTuong('sua', 16), 'Sửa số liệu')));
  }

  function veTatCa() {
    const cv = hinh.chuaVe();
    bao.hidden = !cv;
    if (cv) {
      thay(bao, h('h2', {}, cv.tieuDe), cv.loi.length > 0 && h('ul', {}, cv.loi.slice(0, 4).map((l) => h('li', {}, l))),
        h('a', { class: 'nut chinh', href: hinh.duongSua() }, cv.nut));
    }
    cot.ct.hidden = !hinh.coHinh;
    cot.td.hidden = !hinh.coHinh;
    cot.bt.hidden = !hinh.coHinh;
    if (hinh.coHinh) thay(cot.ct, h('h2', {}, 'Chú thích'), khoiChuThich(hinh.chuThich()));
    veThanh();
    veThongTin();
    veLoiGiai();
    veFormM();
    veBaiTap();
    veKieuHinh();
    veSoLieu();
    ve();
  }

  function xuatAnh() {
    const th = dangXem();
    const tomTat = th && g.M ? tomTatDonBay(th, { tenM: hinh.tenM(), dv: giai.dv, n: n() }) : '';
    const ghiThem = dangBai() ? [`${tenDang(hinh.hai, g.bai.dang)}.`, `Đề bài: ${bai.kq.de}`, ...bai.kq.ketQua.slice(0, 4)] : tomTat ? [tomTat] : [];
    hopXuatAnh({ anh: hinh.anh(), ve: hinh.ve, kn, tuy: tuyVe(), ghiThem });
  }

  async function luuGianDo() {
    const cu = app.timGianDo(g.gianDoId);
    const ten = await hoiChu(cu ? 'Lưu giản đồ' : 'Lưu giản đồ mới', cu ? 'Giữ nguyên tên để lưu đè, đổi tên để lưu thành bản mới' : 'Tên giản đồ', cu?.ten || hinh.tenMacDinh());
    if (!ten) return;
    g.nhin = { tam: hinh.tamLuu(kn), phong: kn.phong };
    const deLen = cu && cu.ten === ten;
    const moi = { ...chuanGianDo(g), id: deLen ? cu.id : taoId(), ten, taoLuc: deLen ? cu.taoLuc : new Date().toISOString() };
    g.gianDoId = moi.id;
    await app.luuGianDo(moi);
    luuPhien();
    thongBao(`Đã lưu "${ten}"`, { nut: { chu: 'Xem danh sách', viec: () => { location.hash = '#/da-luu'; } } });
  }

  Object.assign(kn, { tam: g.nhin.tam, phong: g.nhin.phong });
  chon = hinh.chonM();
  tinhGiai();
  tinhBai();
  const el = h('div', { class: 'gd' }, thanh, khungVe, h('div', { class: 'gd-cot' }, cot.tt, cot.lg, cot.td, cot.bt, cot.ct, cot.kh, cot.sl));
  const theoDoi = new ResizeObserver(() => ve());
  theoDoi.observe(khungVe);
  el.luuNgay = () => luuPhien.ngay();
  el.don = () => theoDoi.disconnect();
  veTatCa();
  return el;
}
