// Đóng gói toàn bộ dữ liệu thành một file JSON và đọc lại. Không tin nội dung file: ép kiểu từng trường.
export const DINH_DANG = 'gian-do-pha';
// 2: thêm hệ 2 cấu tử (nhiệt độ ghi ở từng dòng) và cách làm tròn.
// 3: bảng 3 cấu tử có bảng pha rắn riêng (ran, giaBen). Đọc được cả file bản 1, 2: bảng 3 cấu tử của các bản này chưa có ran,
//    app hỏi người dùng rồi chuyển (chuyen-doi.js), không tự đoán.
export const PHIEN_BAN = 3;

export const dongGoi = ({ he = [], gianDo = [], caiDat = null }) => ({
  dinhDang: DINH_DANG, phienBan: PHIEN_BAN, xuatLuc: new Date().toISOString(), he, gianDo, caiDat,
});

const chu = (x) => (typeof x === 'string' ? x : typeof x === 'number' ? String(x) : '');
const mang = (x) => (Array.isArray(x) ? x : []);
const vat = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});

function docHe(h) {
  if (!chu(h?.id) || typeof h.muoiA !== 'string' || typeof h.muoiB !== 'string') return null;
  const hai = h.soCauTu === 2;
  return {
    id: chu(h.id), soCauTu: hai ? 2 : 3, ten: chu(h.ten), muoiA: chu(h.muoiA), muoiB: hai ? '' : chu(h.muoiB),
    phaRan: Object.fromEntries(
      Object.entries(vat(h.phaRan)).map(([k, p]) => [k, { congThuc: chu(p?.congThuc), ten: chu(p?.ten), mau: chu(p?.mau), ...(p?.giuMau ? { giuMau: true } : {}) }]),
    ),
    bang: mang(h.bang).map((b) => ({
      id: chu(b?.id) || crypto.randomUUID(),
      nhietDo: chu(b?.nhietDo),
      donVi: ['pt', 'g100', 'mol1000'].includes(b?.donVi) ? b.donVi : 'pt',
      nguon: chu(b?.nguon),
      dong: mang(b?.dong).map((d) => ({ ...(hai ? { t: chu(d?.t), a: chu(d?.a) } : { a: chu(d?.a), b: chu(d?.b) }), pha: chu(d?.pha) })),
      ...(!hai && Array.isArray(b?.ran) ? { ran: b.ran.map((r) => ({ pha: chu(r?.pha), a: chu(r?.a), b: chu(r?.b), trangThai: r?.trangThai === 'thamChieu' ? 'thamChieu' : 'ben' })) } : {}),
      ...(!hai && b?.giaBen === true ? { giaBen: true } : {}),
    })),
    taoLuc: chu(h.taoLuc), suaLuc: chu(h.suaLuc),
  };
}

const docGianDo = (g) => (chu(g?.id) && chu(g.heId) && chu(g.ten) ? { ...structuredClone(g), id: chu(g.id), ten: chu(g.ten) } : null);

/** Phần cài đặt đi theo file: bộ nguyên tử khối đã sửa, số chữ số và cách làm tròn. null nếu file không có. */
function docCaiDat(c) {
  if (!c || typeof c !== 'object') return null;
  const ntk = vat(c.ntk);
  const loc = (o) => Object.fromEntries(Object.entries(vat(o)).filter(([k, v]) => /^[A-Z][a-z]?$/.test(k) && Number(v) > 0).map(([k, v]) => [k, chu(v)]));
  return {
    ntk: { bo: ntk.bo === 'iupac' ? 'iupac' : 'lop', suaLop: loc(ntk.suaLop), suaIupac: loc(ntk.suaIupac) },
    soChuSo: Number.isInteger(c.soChuSo) && c.soChuSo >= 0 && c.soChuSo <= 6 ? c.soChuSo : 2,
    lamTron: c.lamTron === 'buoc' ? 'buoc' : 'hien',
  };
}

/** Đọc nội dung file sao lưu. Lỗi thì ném Error có lời giải thích. */
export function docGoi(noiDung) {
  let goi;
  try {
    goi = JSON.parse(String(noiDung).replace(/^﻿/, ''));
  } catch {
    throw new Error('File này không phải file sao lưu của app (không đọc được JSON)');
  }
  if (goi?.dinhDang !== DINH_DANG) throw new Error('File này không phải file sao lưu của app');
  if (goi.phienBan > PHIEN_BAN) throw new Error('File được tạo bởi bản app mới hơn. Cập nhật app rồi nhập lại');
  const he = mang(goi.he).map(docHe);
  const gianDo = mang(goi.gianDo).map(docGianDo);
  return {
    he: he.filter(Boolean), gianDo: gianDo.filter(Boolean), caiDat: docCaiDat(goi.caiDat),
    boQua: [...he, ...gianDo].filter((x) => !x).length,
  };
}

/** Những mục trong gói trùng id với mục đang có nhưng nội dung khác. */
export function timTrung(hienCo, goi) {
  const khac = (cu, moi) => cu && JSON.stringify(docHeHoac(cu)) !== JSON.stringify(docHeHoac(moi));
  const loc = (ngan) => goi[ngan].filter((m) => khac(hienCo[ngan].find((c) => c.id === m.id), m));
  return { he: loc('he'), gianDo: loc('gianDo') };
}
const docHeHoac = (x) => (x.bang ? docHe(x) : x);
