// Trạng thái chung của app: các hệ, giản đồ đã lưu, cài đặt; mọi thay đổi đi qua đây rồi mới xuống kho.
import { kho, xinGiuLau } from './du-lieu/kho.js';
import { capNhatPhaRan } from './du-lieu/he.js';
import { chuyenHe } from './du-lieu/chuyen-doi.js';
import { layBo, MAC_DINH_NTK } from './tinh/nguyen-tu-khoi.js';
import { thongBao } from './giao-dien/hop-thoai.js';
import { sauMotLuc } from './giao-dien/dom.js';

const CAI_DAT = { id: 'chung', ntk: MAC_DINH_NTK, soChuSo: 2, lamTron: 'hien', phien: null };

const baoLoi = (e) => thongBao(`Chưa lưu được: ${e.message}`, { loi: true });
const thay = (ds, vat) => {
  const i = ds.findIndex((x) => x.id === vat.id);
  if (i < 0) ds.push(vat);
  else ds[i] = vat;
};

export const app = {
  he: [],
  gianDo: [],
  caiDat: structuredClone(CAI_DAT),

  async mo() {
    const [he, gianDo, caiDat] = await Promise.all([kho.tatCa('he'), kho.tatCa('gianDo'), kho.lay('caiDat', 'chung')]);
    Object.assign(app, { he, gianDo, caiDat: { ...structuredClone(CAI_DAT), ...caiDat } });
  },

  /**
   * Chuyển các hệ còn ở cấu trúc cũ (bảng 3 cấu tử chưa có bảng pha rắn). Bảng không có dòng đáng ngờ thì chuyển và ghi luôn,
   * không đổi số liệu, không đổi giờ sửa. Trả về các bảng cần hỏi người dùng (chuyen-doi.js).
   */
  async chuyenCu() {
    const hoi = [];
    for (const he of app.he) {
      const kq = chuyenHe(he, app.bo());
      if (kq.doi) await kho.ghi('he', he).catch(baoLoi);
      hoi.push(...kq.hoi);
    }
    return hoi;
  },

  bo: () => layBo(app.caiDat.ntk),
  timHe: (id) => app.he.find((x) => x.id === id) || null,
  timGianDo: (id) => app.gianDo.find((x) => x.id === id) || null,

  async luuHe(he) {
    if (!app.he.length) xinGiuLau();
    capNhatPhaRan(he);
    he.suaLuc = new Date().toISOString();
    thay(app.he, he);
    await kho.ghi('he', he).catch(baoLoi);
  },

  /** Xóa hệ và các giản đồ đã lưu dùng hệ đó. */
  async xoaHe(id) {
    const kem = app.gianDo.filter((g) => g.heId === id);
    app.he = app.he.filter((x) => x.id !== id);
    app.gianDo = app.gianDo.filter((g) => g.heId !== id);
    if (app.caiDat.phien?.heId === id) app.caiDat.phien = null;
    await Promise.all([kho.xoa('he', id), ...kem.map((g) => kho.xoa('gianDo', g.id)), kho.ghi('caiDat', app.caiDat)]).catch(baoLoi);
  },

  async luuGianDo(g) {
    g.suaLuc = new Date().toISOString();
    thay(app.gianDo, g);
    await kho.ghi('gianDo', g).catch(baoLoi);
  },

  async xoaGianDo(id) {
    app.gianDo = app.gianDo.filter((g) => g.id !== id);
    await kho.xoa('gianDo', id).catch(baoLoi);
  },

  async luuCaiDat(doi = {}) {
    Object.assign(app.caiDat, doi);
    await kho.ghi('caiDat', app.caiDat).catch(baoLoi);
  },

  async ghiLoat(theoNgan, xoaCu) {
    await kho.ghiLoat(theoNgan, xoaCu);
    await app.mo();
  },
};

/** Lưu hệ sau khi ngừng gõ một chút; rời trang thì lưu ngay. */
export const luuHeCham = sauMotLuc((he) => app.luuHe(he), 350);
