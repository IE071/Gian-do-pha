// Hộp xuất ảnh PNG: chọn phần hình, độ nét, tải về hoặc chép để dán vào Word.
import { h, taiVe } from '../giao-dien/dom.js';
import { moHop, thongBao } from '../giao-dien/hop-thoai.js';
import { tenHe, vietNhietDo } from '../du-lieu/he.js';
import { dongChuThich } from './thong-tin.js';
import { svgSangPng, taoSvgXuat } from '../ve/xuat-png.js';

const tenTep = (s) => s.normalize('NFKC').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);

export function hopXuatAnh({ he, g, tg, du, kn, M }) {
  const dangPhong = kn.phong !== 1 || kn.tam;
  let phan = 'het';
  let rong = 3000;
  const nhiet = du.lop.map((l) => vietNhietDo(l.nhietDo));
  const tieuDe = `${tenHe(he)} ở ${nhiet.join(' và ')}`;

  const tao = () => svgSangPng(taoSvgXuat({
    hinh: { tg, lop: du.lop, chat: du.chat }, tieuDe,
    tuy: { luoi: g.luoi, nhan: g.nhan, nhanKeo: g.nhanKeo, M }, nhin: phan === 'nhin' ? { tam: kn.tam, phong: kn.phong } : null,
    chuThich: dongChuThich(du.lop, du.chat, 'xct'),
    chanTrang: ['Thành phần tính theo % khối lượng.', ...du.lop.map((l) => `Số liệu ${vietNhietDo(l.nhietDo)}: ${l.nguon?.trim() || 'chưa ghi nguồn'}.`)],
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
          taiVe(await tao(), `${tenTep(tieuDe)}.png`);
          return true;
        } catch (e) { return baoLoi(e); }
      } }].filter(Boolean),
  });
}
