// Cấu trúc một giản đồ (đang xem hoặc đã lưu) và việc dựng các lớp nhiệt độ để vẽ.
// g = { id?, ten?, heId, bangId: [id bảng 1, id bảng 2 | null], tamGiac: { kieu, tiLe, gocVuong }, dinh: { <kiểu>: {trai, phai, tren} },
//       nhin: { tam, phong }, luoi, nhan, nhanKeo, M: { a, b } | null, tongLuong: { so, dv } }
import { dinhMacDinh, taoTamGiac } from '../tinh/toa-do.js';
import { hienCongThuc, khoaChat } from '../tinh/cong-thuc.js';
import { KHOI_LUONG } from '../tinh/don-vi.js';
import { bangTheoNhietDo, mauPha, MAU_NUOC } from './he.js';
import { kiemTraBang } from './kiem-tra-bang.js';

const so = (x, mac, min, max) => (Number.isFinite(x) ? Math.min(max, Math.max(min, x)) : mac);
const laDinh = (d) => d && ['A', 'B', 'W'].every((k) => [d.trai, d.phai, d.tren].includes(k));
export const khoaDinh = (tg) => (tg.kieu === 'vuong' ? `vuong-${tg.gocVuong}` : tg.kieu);

/** Bản sạch của một giản đồ, đọc được cả file cũ hoặc thiếu trường. */
export function chuanGianDo(g = {}) {
  const t = g.tamGiac || {};
  const tamGiac = {
    kieu: ['deu', 'can', 'vuong'].includes(t.kieu) ? t.kieu : 'deu', tiLe: so(t.tiLe, 1, 0.4, 1.6), gocVuong: t.gocVuong === 'phai' ? 'phai' : 'trai',
  };
  const tam = g.nhin?.tam;
  return {
    heId: String(g.heId ?? ''), bangId: [g.bangId?.[0] ?? null, g.bangId?.[1] ?? null], tamGiac,
    dinh: Object.fromEntries(Object.entries(g.dinh || {}).filter(([, d]) => laDinh(d)).map(([k, d]) => [k, { trai: d.trai, phai: d.phai, tren: d.tren }])),
    nhin: { tam: tam && Number.isFinite(tam.x) && Number.isFinite(tam.y) ? { x: tam.x, y: tam.y } : null, phong: so(g.nhin?.phong, 1, 0.5, 400) },
    luoi: g.luoi !== false, nhan: g.nhan !== false,
    nhanKeo: Object.fromEntries(Object.entries(g.nhanKeo || {}).filter(([, d]) => Number.isFinite(d?.dx) && Number.isFinite(d?.dy)).map(([k, d]) => [k, { dx: d.dx, dy: d.dy }])),
    M: g.M && Number.isFinite(Number(g.M.a)) && Number.isFinite(Number(g.M.b)) ? { a: String(g.M.a), b: String(g.M.b) } : null,
    tongLuong: { so: String(g.tongLuong?.so ?? ''), dv: KHOI_LUONG[g.tongLuong?.dv] ? g.tongLuong.dv : 'g' },
  };
}

export const tamGiacCua = (g) => taoTamGiac({ ...g.tamGiac, dinh: g.dinh[khoaDinh(g.tamGiac)] || dinhMacDinh(g.tamGiac.kieu, g.tamGiac.gocVuong) });

/**
 * Dựng dữ liệu vẽ cho giản đồ g của hệ he.
 * { chat, lop: [{ dn, ran, nhietDo, nguon, canhBao }], loi: [{ nhietDo, loi }] }. Bảng còn lỗi thì không có trong lop.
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
    if (kq.dangNhiet) lop.push({ dn: kq.dangNhiet, ran: kq.ran, nhietDo: kq.nhietDo, nguon: b.nguon, bangId: b.id, canhBao: kq.canhBao });
    else loi.push({ bangId: b.id, nhietDo: b.nhietDo, loi: kq.loi });
  }
  return { chat, lop, loi, bang: [b1 || null, b2 || null] };
}
