// Đọc ô "pha rắn": "NaCl + KCl", "Cacnalit và KCl", "MgSO4.7H2O", "nước đá".
import { khoaChat, phanTich } from '../tinh/cong-thuc.js';
import { congThucTheoTen } from '../tinh/ten-chat.js';

const TACH = /\s*(?:\+|;|&|,(?!\d)|\/(?!\d)|\s(?:và|and)\s)\s*/i;
const gon = (s) => s.trim().toLowerCase();

/** Trả về { pha: [{ khoa, congThuc }], loi: [...] }. phaRan là danh mục của hệ, để nhận tên do người dùng đặt. */
export function docPhaRan(chuoi, phaRan = {}) {
  const pha = [];
  const loi = [];
  const s = String(chuoi ?? '').replace(/\((?:r|rắn|s|tt)\)/gi, '');
  for (const muc of s.split(TACH).filter((x) => x.trim())) {
    const tuDat = Object.values(phaRan).find((p) => p.ten && gon(p.ten) === gon(muc));
    const ct = tuDat?.congThuc || (/^(nước )?đá$|^băng$/i.test(muc.trim()) ? 'H2O' : congThucTheoTen(muc)) || muc;
    try {
      const khoa = khoaChat(ct);
      if (!pha.some((p) => p.khoa === khoa)) pha.push({ khoa, congThuc: phanTich(ct).chuan });
    } catch (e) {
      loi.push(`Không hiểu pha rắn "${muc.trim()}": ${e.message}`);
    }
  }
  return { pha, loi };
}
