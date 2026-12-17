// Màn hình giản đồ: chọn hệ, nhiệt độ, kiểu tam giác; vẽ; chạm để xem; lưu; xuất ảnh.
import { h, s, thay, luaChon, nhomChon, oNhap, sauMotLuc } from '../giao-dien/dom.js';
import { bieuTuong } from '../giao-dien/bieu-tuong.js';
import { hoiChu, thongBao } from '../giao-dien/hop-thoai.js';
import { app } from '../ung-dung.js';
import { bangTheoNhietDo, soNhietDo, taoId, tenHe, vietNhietDo } from '../du-lieu/he.js';
import { chuanGianDo, dungLop, khoaDinh, tamGiacCua } from '../du-lieu/gian-do.js';
import { docSo, lamTron, vietNguyen, vietSo } from '../tinh/lam-tron.js';
import { sangThanhPhan, sangXY, TEN_KIEU } from '../tinh/toa-do.js';
import { moTa, nhietDo } from '../tinh/mo-ta.js';
import { xacDinh } from '../tinh/vung.js';
import { KhungNhin } from '../ve/khung-nhin.js';
import { ganCuChi } from '../ve/cu-chi.js';
import { veGianDo } from '../ve/ve-gian-do.js';
import { timDoiTuong, tpCua } from '../ve/canh.js';
import { khoiChuThich, khoiKieuHinh, khoiThongTin } from './thong-tin.js';
import { hopXuatAnh } from './xuat-anh.js';
import { themHe } from './so-lieu.js';

/** Đang xem hệ nào, bảng nào: lấy từ đường dẫn, phiên trước, hoặc hệ đầu tiên. */
function layPhien(heId, bangId) {
  const cu = chuanGianDo(app.caiDat.phien || {});
  const he = app.timHe(heId) || app.timHe(cu.heId) || app.he[0] || null;
  const giu = he && he.id === cu.heId;
  const g = { ...cu, gianDoId: giu ? app.caiDat.phien?.gianDoId || null : null, heId: he?.id || '' };
  if (!giu) Object.assign(g, { bangId: [null, null], M: null, nhanKeo: {}, nhin: { tam: null, phong: 1 } });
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
  const n = app.caiDat.soChuSo;
  const saiSo = 0.5 * 10 ** -n;
  const kn = new KhungNhin();
  let tg = tamGiacCua(g);
  let du = dungLop(he, g, app.bo());
  let chon = null;
  let nhanDat = new Map();
  let khung = null;

  const svg = s('svg', { class: 'hinh', tabindex: 0, role: 'img', 'aria-label': `Giản đồ ${tenHe(he)}` });
  const re = h('div', { class: 'gd-re', hidden: true });
  const bao = h('div', { class: 'gd-bao', hidden: true });
  const thanh = h('div', { class: 'gd-thanh' });
  const cot = { tt: h('section', {}), td: h('section', {}), ct: h('section', {}), kh: h('details', {}), sl: h('section', {}) };
  const khungVe = h('div', { class: 'gd-ve' }, svg, h('div', { class: 'gd-phong' },
    [['cong', 'Phóng to', () => phong(1.35)], ['tru', 'Thu nhỏ', () => phong(1 / 1.35)], ['vua', 'Vừa khung', () => { kn.vua(); ve(); luuPhien(); }]]
      .map(([b, t, f]) => h('button', { type: 'button', class: 'nut tron', title: t, 'aria-label': t, onclick: f }, bieuTuong(b, 20)))), re, bao);

  const luuPhien = sauMotLuc(() => {
    g.nhin = { tam: kn.tam, phong: kn.phong };
    app.luuCaiDat({ phien: structuredClone(g) });
  }, 400);

  // ---- Vẽ
  function ve(nhanh = false) {
    const r = svg.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const hep = r.width < 560;
    kn.le = hep ? { trai: 44, phai: 44, tren: 38, duoi: 48 } : { trai: 64, phai: 64, tren: 48, duoi: 58 };
    kn.dat(r.width, r.height, tg);
    khung = { x0: 4, y0: 4, x1: r.width - 4, y1: r.height - 4 };
    svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
    const nutPhong = { x0: r.width - 56, x1: r.width, y0: 0, y1: 148 };
    const kq = veGianDo({ tg, kn, khung, lop: du.lop, chat: du.chat, tranh: [nutPhong] },
      { luoi: g.luoi, nhan: g.nhan, coChu: hep ? 12 : 14, nhanKeo: g.nhanKeo, chon: chonVe(), M: diemM(), nhanCu: nhanh ? nhanDat : null });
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
  const diemM = () => (g.M ? { a: Number(g.M.a), b: Number(g.M.b) } : null);
  function chonVe() {
    if (!chon || !du.lop[chon.lop]) return null;
    return chon.loai === 'vung' ? { ...chon, vungChon: xacDinh(du.lop[chon.lop].dn, { a: chon.tp.A, b: chon.tp.B }, saiSo).vung } : chon;
  }
  function phong(heSo) {
    kn.phongTai({ x: khung.x1 / 2, y: khung.y1 / 2 }, heSo);
    ve();
    luuPhien();
  }

  /** Lời giải thích của đối tượng d; đang chồng hai nhiệt độ thì ghi rõ là của nhiệt độ nào. */
  function giaiThich(d) {
    const lop = du.lop[d.lop];
    const mt = moTa(d, lop, du.chat, n, saiSo);
    if (du.lop.length > 1 && ['diem', 'nhanh', 'noi', 'vung'].includes(d.loai) && !mt.tieuDe.includes('°C')) mt.tieuDe += ` (${nhietDo(lop)})`;
    return mt;
  }
  const doiTuongTai = (q, camUng) => (du.lop.length ? timDoiTuong(q, { tg, kn, lop: du.lop, chat: du.chat, camUng }) : null);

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
      const neoVung = khoa.startsWith('vung-') && !g.nhanKeo[khoa];
      if (neoVung) {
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
      const d = doiTuongTai(q, camUng);
      chon = d;
      if (d?.loai === 'vung') {
        g.M = { a: String(lamTron(d.tp.A, n)), b: String(lamTron(d.tp.B, n)) };
        chon = { ...d, tp: tpCua(diemM()) };
      }
      ve();
      veThongTin();
      luuPhien();
    },
    re: (q) => {
      const d = doiTuongTai(q, false);
      if (!d) {
        re.hidden = true;
        return;
      }
      const mt = giaiThich(d);
      const tp = ['A', 'B', 'W'].map((k) => `${vietSo(mt.tp?.[k] ?? d.tp[k], n)} % ${du.chat[k].ten}`).join(', ');
      thay(re, h('strong', {}, mt.tieuDe), h('div', { class: 'so' }, tp));
      re.hidden = false;
      re.style.left = `${Math.min(q.x + 14, khung.x1 - re.offsetWidth - 4)}px`;
      re.style.top = `${q.y + 16 + re.offsetHeight > khung.y1 ? q.y - re.offsetHeight - 10 : q.y + 16}px`;
    },
    roi: () => { re.hidden = true; },
  });

  // ---- Thanh chọn
  function veThanh() {
    const ds = bangTheoNhietDo(he);
    const [b1, b2] = du.bang;
    const muc = ds.map((b) => [b.id, vietNhietDo(b.nhietDo)]);
    const chonNhiet = (i) => async (v) => {
      let id = v;
      if (v === 'khac') {
        const t = await hoiChu('Xem ở nhiệt độ khác', 'Nhiệt độ, °C', '', 'Xem');
        const so = t === null ? null : soNhietDo(t);
        const b = so !== null && ds.find((x) => soNhietDo(x.nhietDo) === so);
        if (t !== null && !b) {
          thongBao(so === null ? `"${t}" không phải là nhiệt độ`
            : `Hệ này không có số liệu ở ${vietNhietDo(t)} nên không vẽ được. Có số liệu ở ${muc.map((m) => m[1]).join(', ')}.`, { loi: true });
        }
        id = b ? b.id : g.bangId[i];
      }
      g.bangId[i] = id || null;
      if (g.bangId[0] === null) g.bangId[0] = b1?.id || null;
      if (g.bangId[0] === g.bangId[1]) g.bangId[1 - i] = i ? muc.find((m) => m[0] !== id)?.[0] ?? null : null;
      doiSoLieu();
    };
    const nhiet = (nhan, el) => h('label', { class: 'o nhiet' }, h('span', {}, nhan), el);
    thay(thanh,
      h('div', { class: 'o he' }, h('span', {}, 'Hệ'), luaChon(app.he.map((x) => [x.id, tenHe(x)]), he.id, (id) => { location.hash = `#/gian-do/${id}`; }, { 'aria-label': 'Hệ' })),
      nhiet('Nhiệt độ (nét liền)', luaChon([...muc, ['khac', 'Nhiệt độ khác…']], b1?.id, chonNhiet(0))),
      nhiet('Chồng thêm (nét đứt)', luaChon([['', 'Không chồng'], ...muc.filter((m) => m[0] !== b1?.id), ['khac', 'Nhiệt độ khác…']], b2?.id || '', chonNhiet(1))),
      h('div', { class: 'loai' }, nhomChon(Object.entries(TEN_KIEU), g.tamGiac.kieu, (kieu) => doiHinh({ kieu }), 'Loại tam giác')),
      h('div', { class: 'hang-nut' },
        h('button', { type: 'button', class: 'nut', 'aria-label': 'Lưu giản đồ', onclick: luuGianDo }, bieuTuong('daLuu', 18), h('span', {}, 'Lưu')),
        h('button', { type: 'button', class: 'nut', 'aria-label': 'Xuất ảnh PNG', disabled: !du.lop.length, onclick: () => hopXuatAnh({ he, g, tg, du, kn, M: diemM(), n }) }, bieuTuong('anh', 18), h('span', {}, 'Ảnh PNG'))));
  }

  function doiHinh(doi, giuO = false) {
    const giua = sangThanhPhan(tg, kn.tamThat);
    for (const k of ['kieu', 'tiLe', 'gocVuong']) if (doi[k] !== undefined) g.tamGiac[k] = doi[k];
    if (doi.dinh) g.dinh[khoaDinh(g.tamGiac)] = doi.dinh;
    for (const k of ['luoi', 'nhan', 'nhanKeo']) if (doi[k] !== undefined) g[k] = doi[k];
    tg = tamGiacCua(g);
    // Đổi hình mà vẫn nhìn đúng chỗ đang phóng.
    if (kn.tam) kn.tam = sangXY(tg, giua);
    if (doi.kieu || doi.gocVuong || doi.dinh) g.nhanKeo = {};
    ve();
    if (!giuO) {
      veThanh();
      veKieuHinh();
    }
    luuPhien();
  }

  function doiSoLieu() {
    du = dungLop(he, g, app.bo());
    if (chon && chon.loai !== 'vung') chon = null;
    veTatCa();
    luuPhien();
  }

  // ---- Cột thông tin
  function veThongTin() {
    const lop = chon && du.lop[chon.lop];
    thay(cot.tt, lop
      ? khoiThongTin({ mt: giaiThich(chon), chat: du.chat, n, tongLuong: g.tongLuong, lop: du.lop, tp: chon.loai === 'vung' ? chon.tp : null, saiSo,
        khiDoiTong: (tl) => { g.tongLuong = tl; veThongTin(); luuPhien(); } })
      : h('div', {}, h('h2', {}, 'Đọc giản đồ'), h('p', { class: 'phu', style: 'margin:0' }, 'Chạm vào một điểm, một đường hoặc một vùng để xem đó là gì, thành phần bao nhiêu, gồm những pha nào.')));
    const o = (k) => h('input', { type: 'text', inputmode: 'decimal', value: g.M ? vietNguyen(g.M[k]) : '', 'aria-label': `% ${du.chat[k.toUpperCase()].ten}` });
    const oA = o('a');
    const oB = o('b');
    const loi = h('p', { class: 'bao loi', hidden: true });
    thay(cot.td, h('form', { class: 'ds', onsubmit: (e) => {
      e.preventDefault();
      const [a, b] = [oA, oB].map((x) => docSo(x.value));
      const sai = a.loi || b.loi || (a.trong || b.trong ? 'Nhập đủ hai số, chất nào không có thì gõ 0' : '')
        || (Number(a.giaTri) < 0 || Number(b.giaTri) < 0 ? 'Phần trăm không thể âm' : '')
        || (Number(a.giaTri) + Number(b.giaTri) > 100 ? `Tổng hai muối là ${vietSo(Number(a.giaTri) + Number(b.giaTri), n)} %, quá 100` : '');
      loi.hidden = !sai;
      loi.textContent = sai;
      if (sai) return;
      g.M = { a: a.giaTri, b: b.giaTri };
      chon = { loai: 'vung', lop: 0, vat: null, tp: tpCua(diemM()) };
      ve();
      veThongTin();
      luuPhien();
    } }, h('h2', { style: 'margin:0' }, 'Đặt điểm M theo số'),
    h('div', { class: 'toa-do' }, oNhap(`% ${du.chat.A.ten}`, oA), oNhap(`% ${du.chat.B.ten}`, oB), h('button', { class: 'nut' }, 'Đặt')), loi));
  }

  function veKieuHinh() {
    const mo = cot.kh.open;
    thay(cot.kh, h('summary', {}, 'Vị trí đỉnh, lưới, nhãn'), khoiKieuHinh({
      tamGiac: g.tamGiac, dinh: tg.dinh, luoi: g.luoi, nhan: g.nhan, coNhanKeo: Object.keys(g.nhanKeo).length > 0, chat: du.chat, khiDoi: doiHinh }));
    cot.kh.open = mo;
  }

  function veSoLieu() {
    const { lop, loi } = du;
    thay(cot.sl, h('h2', {}, 'Số liệu đang dùng'), h('div', { class: 'ds' },
      lop.map((l) => h('div', {}, h('p', { style: 'margin:0' }, `${vietNhietDo(l.nhietDo)}: ${l.nguon?.trim() ? `nguồn ${l.nguon.trim()}` : 'chưa ghi nguồn'}`),
        l.canhBao.filter((c) => !/nguồn/.test(c)).length > 0 && h('div', { class: 'bao canh-bao' }, h('ul', {}, l.canhBao.filter((c) => !/nguồn/.test(c)).map((c) => h('li', {}, c)))))),
      loi.map((l) => h('div', { class: 'bao loi' }, h('p', {}, `Bảng ${vietNhietDo(l.nhietDo)} còn lỗi nên không vẽ`), h('ul', {}, l.loi.slice(0, 5).map((c) => h('li', {}, c))))),
      h('a', { class: 'nut nho', href: `#/so-lieu/${he.id}/${du.bang[0]?.id || ''}`, style: 'justify-self:start' }, bieuTuong('sua', 16), 'Sửa số liệu')));
  }

  function veTatCa() {
    const loiChinh = du.loi.find((l) => l.bangId === du.bang[0]?.id);
    const khongBang = !du.bang[0];
    bao.hidden = !(khongBang || loiChinh);
    if (!bao.hidden) {
      thay(bao, h('h2', {}, khongBang ? 'Hệ này chưa có bảng số liệu nào' : `Chưa vẽ được ở ${vietNhietDo(loiChinh.nhietDo)}`),
        loiChinh && h('ul', {}, loiChinh.loi.slice(0, 4).map((l) => h('li', {}, l))),
        h('a', { class: 'nut chinh', href: `#/so-lieu/${he.id}/${du.bang[0]?.id || ''}` }, khongBang ? 'Nhập bảng' : 'Sửa số liệu'));
    }
    cot.ct.hidden = !du.lop.length;
    if (du.lop.length) thay(cot.ct, h('h2', {}, 'Chú thích'), khoiChuThich(du.lop, du.chat));
    veThanh();
    veThongTin();
    veKieuHinh();
    veSoLieu();
    ve();
  }

  async function luuGianDo() {
    const cu = app.timGianDo(g.gianDoId);
    const macDinh = `${tenHe(he)}, ${du.bang.filter(Boolean).map((b) => vietNhietDo(b.nhietDo)).join(' và ')}`;
    const ten = await hoiChu(cu ? 'Lưu giản đồ' : 'Lưu giản đồ mới', cu ? 'Giữ nguyên tên để lưu đè, đổi tên để lưu thành bản mới' : 'Tên giản đồ', cu?.ten || macDinh);
    if (!ten) return;
    g.nhin = { tam: kn.tam, phong: kn.phong };
    const deLen = cu && cu.ten === ten;
    const moi = { ...chuanGianDo(g), id: deLen ? cu.id : taoId(), ten, taoLuc: deLen ? cu.taoLuc : new Date().toISOString() };
    g.gianDoId = moi.id;
    await app.luuGianDo(moi);
    luuPhien();
    thongBao(`Đã lưu "${ten}"`, { nut: { chu: 'Xem danh sách', viec: () => { location.hash = '#/da-luu'; } } });
  }

  Object.assign(kn, { tam: g.nhin.tam, phong: g.nhin.phong });
  if (g.M) chon = { loai: 'vung', lop: 0, vat: null, tp: tpCua(diemM()) };
  const el = h('div', { class: 'gd' }, thanh, khungVe, h('div', { class: 'gd-cot' }, cot.tt, cot.td, cot.ct, cot.kh, cot.sl));
  const theoDoi = new ResizeObserver(() => ve());
  theoDoi.observe(khungVe);
  el.luuNgay = () => luuPhien.ngay();
  el.don = () => theoDoi.disconnect();
  veTatCa();
  return el;
}
