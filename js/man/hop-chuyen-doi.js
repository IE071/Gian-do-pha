// Hộp hỏi khi chuyển dữ liệu cũ sang cấu trúc hai bảng: dòng nào của bảng cũ là thành phần pha rắn (sang bảng pha rắn),
// dòng nào là điểm dung dịch. App chỉ đánh dấu sẵn dòng chắc chắn, người dùng quyết định.
import { h, luaChon } from '../giao-dien/dom.js';
import { moHop } from '../giao-dien/hop-thoai.js';
import { tachDong } from '../du-lieu/chuyen-doi.js';
import { tenHe, vietNhietDo } from '../du-lieu/he.js';
import { TRANG_THAI } from '../du-lieu/kiem-tra-bang.js';
import { DON_VI } from '../tinh/don-vi.js';
import { vietNguyen } from '../tinh/lam-tron.js';

/**
 * hoi: [{ he, bang, dong }] lấy từ chuyenHe. "Chuyển": sửa các bảng (dòng có dấu sang bảng pha rắn, còn lại giữ nguyên) và trả về
 * các hệ đã đổi để lưu. "Để sau" hoặc đóng hộp: không đổi gì, trả về null, lần mở app sau hỏi lại.
 */
export async function hopChuyenDoi(hoi, bo) {
  const chon = hoi.map((x) => x.dong.map((d) => ({ ...d, lay: d.chac })));
  const noiDung = [
    h('p', {}, 'Bản này tách mỗi nhiệt độ thành hai bảng: bảng điểm dung dịch bão hòa và bảng pha rắn. Dữ liệu cũ có dòng giống thành phần pha rắn hơn là dung dịch, nên bị vẽ nhầm thành điểm trên đường bão hòa.'),
    h('p', {}, 'Dòng có dấu sẽ sang bảng pha rắn, giữ nguyên số. Dòng bỏ dấu giữ nguyên là điểm dung dịch. Không mất dòng nào.'),
    ...hoi.map((x, k) => {
      const don = x.bang.donVi === 'pt' ? '' : ` (${DON_VI[x.bang.donVi]?.ngan || x.bang.donVi})`;
      return h('section', { class: 'ds' }, h('h3', {}, `${tenHe(x.he)}, bảng ${vietNhietDo(x.bang.nhietDo)}`),
        chon[k].map((d) => {
          const dong = x.bang.dong[d.i];
          return h('div', { class: 'ds' },
            h('label', { class: 'chon' }, h('input', { type: 'checkbox', checked: d.lay, onchange: (e) => { d.lay = e.target.checked; } }),
              `Dòng ${d.i + 1}: ${vietNguyen(dong.a)} ; ${vietNguyen(dong.b)}${don} ; ${dong.pha}. ${d.chac ? 'Chắc là pha rắn' : 'Có thể là pha rắn'}: ${d.lyDo}.`),
            h('label', { class: 'phu' }, 'Trạng thái ở bảng pha rắn: ',
              luaChon(Object.entries(TRANG_THAI), d.trangThai, (v) => { d.trangThai = v; }, { 'aria-label': `Trạng thái của dòng ${d.i + 1}` }),
              ` (app đề nghị vì ${d.lyDoTrangThai})`));
        }));
    }),
  ];
  const ok = await moHop({
    tieuDe: 'Chuyển dữ liệu cũ sang cấu trúc mới', rong: true, noiDung,
    nut: [{ chu: 'Để sau', viec: () => null }, { chu: 'Chuyển', loai: 'chinh', viec: () => true }],
  });
  if (!ok) return null;
  hoi.forEach((x, k) => tachDong(x.he, x.bang, chon[k].filter((d) => d.lay), bo));
  return [...new Set(hoi.map((x) => x.he))];
}
