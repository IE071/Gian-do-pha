// Hộp xuất ảnh PNG: chọn phần hình, độ nét, tải về hoặc chép để dán vào Word.
import { h, taiVe } from '../giao-dien/dom.js';
import { moHop, thongBao } from '../giao-dien/hop-thoai.js';
import { svgSangPng, taoSvgXuat } from '../ve/xuat-png.js';

const tenTep = (s) => s.normalize('NFKC').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);

/**
 * anh: { geo, geoHet?, le, tieuDe, chuThich, nguon } của loại hình đang vẽ; geoHet là hình dùng khi xuất cả giản đồ, nếu khác hình trên màn hình; ve(canh, tuy) vẽ hình; tuy: lưới, nhãn, đòn bẩy...
 * ghiThem: các câu ghi thêm dưới ảnh (vd tóm tắt đòn bẩy).
 */
export function hopXuatAnh({ anh, ve, kn, tuy, ghiThem = [] }) {
  const dangPhong = kn.phong !== 1 || kn.tam;
  let phan = 'het';
  let rong = 3000;

  const tao = () => svgSangPng(taoSvgXuat({
    geo: phan === 'nhin' ? anh.geo : anh.geoHet || anh.geo, le: anh.le, ve, tuy, tieuDe: anh.tieuDe, chuThich: anh.chuThich,
    nhin: phan === 'nhin' ? { tam: kn.tam, phong: kn.phong } : null,
    chanTrang: ['Thành phần tính theo % khối lượng.', ...ghiThem, ...anh.nguon],
  }), rong);

  const chon = (ten, gt, chu, dang, doi) => h('label', { class: 'chon' }, h('input', { type: 'radio', name: ten, checked: dang, onchange: () => doi(gt) }), chu);
  const baoLoi = (e) => { thongBao(`Không xuất được ảnh: ${e.message}`, { loi: true }); return false; };
  const coChep = !!(navigator.clipboard?.write && window.ClipboardItem);
  return moHop({
    tieuDe: 'Xuất ảnh PNG',
    noiDung: [
      dangPhong && h('div', {}, h('h3', {}, 'Phần hình'),
        chon('phan', 'het', 'Cả giản đồ', true, (v) => { phan = v; }), chon('phan', 'nhin', 'Chỉ phần đang phóng', false, (v) => { phan = v; })),
      h('div', {}, h('h3', {}, 'Độ nét'),
        chon('net', 3000, 'Rộng 3000 điểm ảnh, in khổ A4 nét', true, (v) => { rong = v; }), chon('net', 1600, 'Rộng 1600 điểm ảnh, file nhẹ hơn', false, (v) => { rong = v; })),
      h('p', { class: 'phu' }, 'Ảnh nền trắng, có tiêu đề, chú thích và nguồn số liệu.')],
    nut: [
      coChep && { chu: 'Chép ảnh để dán', viec: async () => {
        try {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': tao() })]);
          thongBao('Đã chép ảnh, sang Word bấm Ctrl+V để dán');
          return true;
        } catch (e) { return baoLoi(e); }
      } },
      { chu: 'Tải ảnh về', loai: 'chinh', viec: async () => {
        try {
          taiVe(await tao(), `${tenTep(anh.tieuDe)}.png`);
          return true;
        } catch (e) { return baoLoi(e); }
      } }].filter(Boolean),
  });
}
