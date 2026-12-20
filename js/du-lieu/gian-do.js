// Cấu trúc một giản đồ (đang xem hoặc đã lưu) và việc dựng các lớp nhiệt độ để vẽ.
// g = { id?, ten?, heId, bangId: [id bảng 1, id bảng 2 | null], tamGiac: { kieu, gocVuong }, dinh: { <kiểu>: {trai, phai, tren} },
//       nhin: { tam, phong }, luoi, nhan, nhanKeo, M: { a, b } | null, tongLuong: { so, dv }, theo: chất dùng để đo đoạn đòn bẩy }
// Hệ 2 cấu tử không dùng bangId, tamGiac, dinh; thêm truc: { nuocPhai }, M là { a, t }, nhin.tam là { x: % muối, y: nhiệt độ }.
import { dinhMacDinh, taoTamGiac } from '../tinh/toa-do.js';
import { hienCongThuc, khoaChat } from '../tinh/cong-thuc.js';
import { KHOI_LUONG } from '../tinh/don-vi.js';
import { bangTheoNhietDo, mauPha, MAU_NUOC } from './he.js';
import { kiemTraBang } from './kiem-tra-bang.js';
import { cachGoiDong, kiemTraHe2 } from './kiem-tra-2ct.js';

const so = (x, mac, min, max) => (Number.isFinite(x) ? Math.min(max, Math.max(min, x)) : mac);
const laDinh = (d) => d && ['A', 'B', 'W'].every((k) => [d.trai, d.phai, d.tren].includes(k));
const laSo = (x) => x !== null && x !== '' && Number.isFinite(Number(x));
const laDiem = (p) => Number.isFinite(p?.a) && Number.isFinite(p?.b);
export const khoaDinh = (tg) => (tg.kieu === 'vuong' ? `vuong-${tg.gocVuong}` : tg.kieu);

/** Bản sạch của một giản đồ, đọc được cả file cũ hoặc thiếu trường. */
/** Bài tập đang làm: { dang, de: { ô: chuỗi }, dv, mo }, null nếu chưa chọn. */
function chuanBai(b) {
  const chuoi = (v) => (typeof v === 'string' && v ? v : null);
  if (!b || typeof b !== 'object' || (!chuoi(b.dang) && !chuoi(b.tac))) return null;
  const de = Object.fromEntries(Object.entries(b.de && typeof b.de === 'object' ? b.de : {})
    .filter(([, v]) => typeof v === 'string' || Number.isFinite(v)).map(([k, v]) => [k, String(v)]));
  return { dang: chuoi(b.dang), tac: chuoi(b.tac), dung: chuoi(b.dung), tim: chuoi(b.tim), de, dv: KHOI_LUONG[b.dv] ? b.dv : 'g', mo: b.mo === true };
}

export function chuanGianDo(g = {}) {

  const t = g.tamGiac || {};
  const tamGiac = {
    // Loại "cân" đã bỏ: giản đồ lưu kiểu đó mở bằng vuông cân, số liệu theo % không đổi.
    kieu: t.kieu === 'can' ? 'vuong' : ['deu', 'vuong'].includes(t.kieu) ? t.kieu : 'deu', gocVuong: t.gocVuong === 'phai' ? 'phai' : 'trai',
  };
  const tam = g.nhin?.tam;
  return {
    heId: String(g.heId ?? ''), bangId: [g.bangId?.[0] ?? null, g.bangId?.[1] ?? null], tamGiac,
    dinh: Object.fromEntries(Object.entries(g.dinh || {}).filter(([, d]) => laDinh(d)).map(([k, d]) => [k, { trai: d.trai, phai: d.phai, tren: d.tren }])),
    nhin: { tam: tam && Number.isFinite(tam.x) && Number.isFinite(tam.y) ? { x: tam.x, y: tam.y } : null, phong: so(g.nhin?.phong, 1, 0.5, 400) },
    luoi: g.luoi !== false, nhan: g.nhan !== false,
    nhanKeo: Object.fromEntries(Object.entries(g.nhanKeo || {}).filter(([, d]) => Number.isFinite(d?.dx) && Number.isFinite(d?.dy)).map(([k, d]) => [k, { dx: d.dx, dy: d.dy }])),
    M: ['t', 'b'].filter((k) => laSo(g.M?.a ?? null) && laSo(g.M?.[k] ?? null)).map((k) => ({ a: String(g.M.a), [k]: String(g.M[k]) }))[0] || null,
    tongLuong: { so: String(g.tongLuong?.so ?? ''), dv: KHOI_LUONG[g.tongLuong?.dv] ? g.tongLuong.dv : 'g' },
    truc: { nuocPhai: g.truc?.nuocPhai === true }, theo: ['A', 'B', 'W'].includes(g.theo) ? g.theo : null,
    bai: chuanBai(g.bai),
    duongChia: g.duongChia !== false,
    duongPhu: (Array.isArray(g.duongPhu) ? g.duongPhu : []).filter((d) => laDiem(d?.tu) && laDiem(d?.den)).map((d) => ({
      ten: String(d.ten ?? ''), mau: /^#[0-9a-f]{6}$/i.test(d.mau) ? d.mau : '#7a3ea8', tu: { a: d.tu.a, b: d.tu.b }, den: { a: d.den.a, b: d.den.b } })),
    tenDiem: Object.fromEntries(Object.entries(g.tenDiem && typeof g.tenDiem === 'object' ? g.tenDiem : {}).filter(([, t]) => typeof t === 'string' && t.trim()).map(([k, t]) => [k, t.trim()])),
  };
}

export const tamGiacCua = (g) => taoTamGiac({ ...g.tamGiac, dinh: g.dinh[khoaDinh(g.tamGiac)] || dinhMacDinh(g.tamGiac.kieu, g.tamGiac.gocVuong) });

/** Dữ liệu vẽ của hệ 2 cấu tử: { chat, lop: { gd, ran, muoi, tenDong, canhBao, bang, bo } | null, loi: [...] }. Mọi bảng của hệ gộp chung một hình; bo là bộ nguyên tử khối đã dùng. */
export function dungLop2(he, bo) {
  const kq = kiemTraHe2(he, bo);
  const khoa = (() => {
    try {
      return khoaChat(he.muoiA);
    } catch {
      return null;
    }
  })();
  const chat = { A: { congThuc: he.muoiA, ten: hienCongThuc(he.muoiA), mau: mauPha(he, khoa) }, W: { congThuc: 'H2O', ten: 'H₂O', mau: MAU_NUOC } };
  const coDong = he.bang.filter((b) => b.dong.length);
  const tungBang = coDong.map((b) => ({ bang: b, so: he.bang.indexOf(b) + 1, ...kq.theoBang.get(b.id) }));
  return {
    chat, coDong: coDong.length > 0,
    lop: kq.gd && { gd: kq.gd, ran: kq.ran, muoi: he.muoiA, tenDong: cachGoiDong(he), bang: tungBang, canhBao: [...tungBang.flatMap((b) => b.canhBao), ...kq.canhBao], bo },
    loi: kq.gd ? [] : [...kq.loi, ...tungBang.flatMap((b) => b.loi.map((l) => (coDong.length > 1 ? `Bảng ${b.so}, ${l.charAt(0).toLowerCase()}${l.slice(1)}` : l)))],
  };
}

/**
 * Dựng dữ liệu vẽ cho giản đồ g của hệ 3 cấu tử he.
 * { chat, lop: [{ dn, ran, thamChieu, nhietDo, nguon, canhBao, bo }], loi: [{ nhietDo, loi }] }. Bảng còn lỗi thì không có trong lop; bo là bộ nguyên tử khối đã dùng.
 * thamChieu: các pha "chỉ tham chiếu" của bảng, chỉ vẽ mờ, không dùng để tính.
 */
export function dungLop(he, g, bo) {
  const mau = (ct) => {
    try {
      return mauPha(he, khoaChat(ct));
    } catch {
      return '#7a7a7a';
    }
  };
  const chat = {
    A: { congThuc: he.muoiA, ten: hienCongThuc(he.muoiA), mau: mau(he.muoiA) },
    B: { congThuc: he.muoiB, ten: hienCongThuc(he.muoiB), mau: mau(he.muoiB) },
    W: { congThuc: 'H2O', ten: 'H₂O', mau: MAU_NUOC },
  };
  const lop = [];
  const loi = [];
  const ds = bangTheoNhietDo(he);
  const b1 = ds.find((b) => b.id === g.bangId[0]) || ds[0];
  const b2 = ds.find((b) => b.id === g.bangId[1] && b !== b1);
  for (const b of [b1, b2]) {
    if (!b) continue;
    const kq = kiemTraBang(he, b, bo);
    if (kq.dangNhiet) lop.push({ dn: kq.dangNhiet, ran: kq.ran, thamChieu: kq.thamChieu, nhietDo: kq.nhietDo, nguon: b.nguon, bangId: b.id, canhBao: kq.canhBao, bo });
    else loi.push({ bangId: b.id, nhietDo: b.nhietDo, loi: kq.loi });
  }
  return { chat, lop, loi, bang: [b1 || null, b2 || null] };
}
