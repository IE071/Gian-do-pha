// Danh mục dạng bài tập, dùng chung một danh sách tên cho hệ 2 và 3 cấu tử. Mỗi dạng là một bộ ba:
// thao tác + điều kiện dừng + đại lượng cần tìm. Dạng chỉ có ở một loại hệ vẫn hiện ở loại kia, kèm lý do.
// Phần giải: bai-2ct.js, bai-2ct-nhiet.js (2 cấu tử), bai-3ct.js, bai-3ct-hai.js (3 cấu tử).
import * as ngang from './bai-2ct.js';
import * as doc from './bai-2ct-nhiet.js';
import * as ba from './bai-3ct.js';
import * as hai from './bai-3ct-hai.js';
import { BAT_DAU, DANG_RA } from './bai-chu-trinh.js';
import * as qd from './bai-quy-doi.js';
import { KHOA_NUOC } from './vung.js';
import { tenDayDu } from './nam-buoc.js';
import { KY_CUOI } from './bai-chung.js';

/**
 * Ô nhập dùng chung. loai: 'luong' (khối lượng, theo đơn vị đang chọn), 'phan' (% khối lượng), 'nhiet' (°C),
 * 'ran' (chọn chất rắn, danh sách lấy từ chon của dạng), 'lop' (chọn một nhiệt độ của giản đồ 3 cấu tử), 'chat' (chọn A, B hoặc nước),
 * 'chon' (chọn một mục trong danh sách chon[k] của dạng), 'chu' (tên điểm, gõ tự do).
 * tuy: được để trống (dạng có thể cho thêm ô để trống được bằng tuy: [ô]). {muoi} được thay bằng tên muối (muối A), {B} bằng tên muối thứ hai.
 */
export const O = {
  m: { nhan: 'Khối lượng cả hệ', loai: 'luong' },
  a: { nhan: '% {muoi} của cả hệ', loai: 'phan' },
  b: { nhan: '% {B} của cả hệ', loai: 'phan' },
  lop: { nhan: 'Nhiệt độ', loai: 'lop' },
  t: { nhan: 'Nhiệt độ, °C', loai: 'nhiet' },
  k: { nhan: 'Tính % theo chất', loai: 'chat' },
  x: { nhan: '% {muoi} cả hệ cần đạt', loai: 'phan' },
  t2: { nhan: 'Nhiệt độ cuối, °C', loai: 'nhiet' },
  mS: { nhan: 'Lượng tinh thể cần thu', loai: 'luong' },
  ran: { nhan: 'Chất rắn', loai: 'ran' },
  nuoc: { nhan: 'Lượng nước (để trống: vừa đủ bão hòa)', loai: 'luong', tuy: true },
  m1: { nhan: 'Lượng phần 1', loai: 'luong' },
  a1: { nhan: '% {muoi} của phần 1', loai: 'phan' },
  m2: { nhan: 'Lượng phần 2', loai: 'luong' },
  a2: { nhan: '% {muoi} của phần 2', loai: 'phan' },
  b1: { nhan: '% {B} của phần 1', loai: 'phan' },
  b2: { nhan: '% {B} của phần 2', loai: 'phan' },
  m3: { nhan: 'Lượng phần 3 (để trống nếu chỉ trộn hai phần)', loai: 'luong', tuy: true },
  a3: { nhan: '% {muoi} của phần 3', loai: 'phan', tuy: true },
  b3: { nhan: '% {B} của phần 3', loai: 'phan', tuy: true },
  tenDe: { nhan: 'Tên chỗ dừng trong đề (để trống được)', loai: 'chu', tuy: true, macDinh: '' },
  aDe: { nhan: '% {muoi} của chỗ dừng đề cho (để trống: app tự tìm)', loai: 'phan', tuy: true },
  bDe: { nhan: '% {B} của chỗ dừng đề cho (để trống: app tự tìm)', loai: 'phan', tuy: true },
  tenP: { nhan: `Tên điểm cuối (để trống: ${KY_CUOI})`, loai: 'chu', tuy: true, macDinh: KY_CUOI },
  aP: { nhan: '% {muoi} của điểm cuối', loai: 'phan' },
  bP: { nhan: '% {B} của điểm cuối', loai: 'phan' },
  cachDung: { nhan: 'Cách cho điểm dừng', loai: 'chon' },
  wP: { nhan: '% H₂O của điểm cuối', loai: 'phan', tuy: true },
  dungSai: { nhan: 'Dung sai, % (để trống: 0,5)', loai: 'phan', tuy: true },
  duong: { nhan: 'Đường cần chạm', loai: 'chon' },
  dangRa: { nhan: 'Dạng muối ngậm nước lấy ra', loai: 'chon' },
  batDau: { nhan: 'Bắt đầu giải từ', loai: 'chon' },
  diemTen: { nhan: 'Điểm cần tới', loai: 'chon' },
  tP: { nhan: 'Nhiệt độ hệ cuối, °C (để trống: như hệ đầu)', loai: 'nhiet', tuy: true },
  ranThu: { nhan: 'Chất rắn cần thu nhiều nhất', loai: 'ran' },
  biet: { nhan: 'Đề cho lượng của', loai: 'chon' },
  cach: { nhan: 'Cách tìm', loai: 'chon' },
  muoi: { nhan: 'Muối', loai: 'chon' },
  xW: { nhan: '% nước trong tinh thể', loai: 'phan' },
  aL: { nhan: '% {muoi} của dung dịch bão hòa L', loai: 'phan' },
  bL: { nhan: '% {B} của dung dịch bão hòa L', loai: 'phan' },
  aR: { nhan: '% {muoi} của bã ướt R', loai: 'phan' },
  bR: { nhan: '% {B} của bã ướt R', loai: 'phan' },
  aL2: { nhan: '% {muoi} của dung dịch L₂ (cặp thứ hai, để trống được)', loai: 'phan', tuy: true },
  bL2: { nhan: '% {B} của dung dịch L₂', loai: 'phan', tuy: true },
  aR2: { nhan: '% {muoi} của bã ướt R₂', loai: 'phan', tuy: true },
  bR2: { nhan: '% {B} của bã ướt R₂', loai: 'phan', tuy: true },
  mBa: { nhan: 'Lượng bã ướt (để trống: 100)', loai: 'luong', tuy: true },
};

/** Tên điểm người dùng gõ: chỉ giữ chữ, số, dấu phẩy trên; số cuối viết thành chỉ số dưới (A4 → A₄). Chỉ có số thì thêm M (4 → M₄). */
export function tenDiem(chu, macDinh = 'P') {
  let s = String(chu ?? '').normalize('NFC').replace(/[^\p{L}\p{N}'’′]/gu, '').slice(0, 6);
  if (/^\d+$/.test(s)) s = `M${s}`;
  s = s.replace(/\d+$/, (d) => d.replace(/\d/g, (x) => '₀₁₂₃₄₅₆₇₈₉'[x])).replace(/['’]/g, '′');
  return s || macDinh;
}

/** Ô nhập của dạng d khi các ô đang có giá trị de (dạng có nhiều cách thì ô tùy theo cách đã chọn). */
export const oCua = (d, de = {}) => (typeof d.o === 'function' ? d.o(de) : d.o || []);

/** Danh sách chọn của ô k ở dạng d, bối cảnh c: [[giá trị, chữ hiện ra]]. */
export function luaChonO(d, k, c) {
  const nguon = typeof d.chon === 'function' ? (k === 'ran' ? d.chon : null) : d.chon?.[k];
  const ds = typeof nguon === 'function' ? nguon(c) : nguon || [];
  return ds.map((x) => (Array.isArray(x) ? x : [x.khoa, x.ten]));
}

/** Thao tác, điều kiện dừng, đại lượng cần tìm: [mã, chữ hiện ra]. */
export const THAO_TAC = [['doc', 'Không thao tác (đọc giản đồ)'], ['bay-hoi', 'Bay hơi đẳng nhiệt'], ['them-nuoc', 'Thêm nước'], ['them-muoi', 'Thêm muối'],
  ['tron', 'Trộn'], ['doi-nhiet', 'Đổi nhiệt độ'], ['dun-chuyen', 'Đun tới điểm chuyển'], ['tim-thao-tac', 'Chưa biết, cần tìm thao tác'],
  ['quy-doi', 'Quy đổi, tìm công thức'], ['quy-trinh', 'Quy trình nhiều bước']];
export const DUNG = [['khong', 'Không có (hệ đứng yên)'], ['bao-hoa', 'Dung dịch vừa bão hòa'], ['phan-tram', 'Cả hệ đạt % cho trước'],
  ['muoi-hai', 'Chất rắn thứ hai bắt đầu kết tinh'], ['diem', 'Tới điểm cho trước'], ['nhiet-do', 'Tới nhiệt độ cho trước'],
  ['luong-ran', 'Thu được lượng tinh thể cho trước'], ['tan-het', 'Tinh thể vừa tan hết'], ['tan-mot', 'Một muối tan hết, giữ muối kia'],
  ['can', 'Cạn (hết dung dịch)'], ['nhieu-nhat', 'Thu được nhiều nhất'], ['chuyen', 'Chất rắn phân hủy (điểm chuyển)'], ['theo-de', 'Làm theo đề cho']];
export const TIM = [['pha', 'Trạng thái và lượng từng pha'], ['nuoc', 'Lượng nước'], ['muoi', 'Lượng muối'], ['nhiet', 'Nhiệt độ'],
  ['thao-tac', 'Thao tác cần dùng'], ['hieu-suat', 'Hiệu suất'], ['cong-thuc', 'Công thức muối ngậm nước'], ['quy-doi', 'Lượng sau khi quy đổi'],
  ['phuong-an', 'Phương án tốt hơn']];
const chu = (ds, v) => ds.find(([k]) => k === v)?.[1] || '';

export const NHOM = ['Đọc giản đồ', 'Bay hơi đẳng nhiệt', 'Thêm nước', 'Thêm muối', 'Trộn', 'Đổi nhiệt độ', 'Thao tác và quy đổi', 'Quy trình'];

const ran2 = (c) => ngang.chatRan2(c.lop);
/** Chất rắn có trong bảng 2 cấu tử (không kể nước đá), để chọn chất cần thu. */
const ranCo2 = (c) => ran2(c).filter((x) => c.ran.has(x.khoa));
const muoiRan = (c) => [...c.ran.keys()].filter((k) => k !== KHOA_NUOC).map((khoa) => ({ khoa, ten: c.goi(khoa) }));
const laKep = (r) => !r.tp.A.laKhong() && !r.tp.B.laKhong();
const muoiKep = (c) => muoiRan(c).filter((x) => laKep(c.ran.get(x.khoa)));
/** Muối chỉ chứa một trong hai muối, có ở cả hai nhiệt độ của giản đồ. */
const muoiDon = (c) => {
  const [l1, l2] = c.du.lop;
  return muoiRan(c).filter((x) => !laKep(c.ran.get(x.khoa)) && (!l2 || (l1.ran.has(x.khoa) && l2.ran.has(x.khoa))));
};

/** Muối chỉ chứa một trong hai muối, có ở nhiệt độ kết tinh (nhiệt độ còn lại, khác nhiệt độ hòa tan đang chọn). */
const muoiKetTinh = (c) => {
  const l2 = c.du.lop.length > 1 ? c.du.lop[1 - c.i] : c.lop;
  return [...l2.ran].filter(([k, r]) => k !== KHOA_NUOC && !laKep(r)).map(([khoa]) => ({ khoa, ten: tenDayDu(l2, khoa) }));
};

const MOT_MUOI = 'Hệ 2 cấu tử chỉ có một muối';
const NHIET_3 = 'Ở hệ 3 cấu tử app chỉ có bảng ở vài nhiệt độ rời nhau, không đọc được giản đồ ở nhiệt độ nằm giữa hai bảng, nên không dò được nhiệt độ cần tìm.';
const o3 = ['lop', 'm', 'a', 'b'];
const o2 = ['m', 'a', 't'];

// ---- Điều kiện dừng của dạng 5, 9, 11: nhập %, chạm một đường hoặc tới một điểm có tên
const DUONG_2 = [['duong', 'Chạm đường bão hòa hoặc điểm eutecti']];
const CACH_3 = [['so', 'Nhập % (một số là đủ)'], ['duong', 'Chạm một đường'], ['diem', 'Tới một điểm']];
const oDung3 = (cach) => (cach === 'duong' ? ['duong', 'tenP'] : cach === 'diem' ? ['diemTen', 'tenP', 'dungSai'] : ['tenP', 'aP', 'bP', 'wP', 'dungSai']);
const DUONG_DIEM = { duong: (c) => ba.dsDuong3(c).map((x) => [x.khoa, x.ten]), diemTen: (c) => ba.dsDiem3(c).map((x) => [x.khoa, x.ten]) };
const NHAN_CUOI = { aP: '% {muoi} của điểm cuối', bP: '% {B} của điểm cuối' };
const TUY_CUOI = ['aP', 'bP', 'tenP'];

/**
 * Danh mục. Mỗi mục: { so, id, ten, nhom, tac, dung: [...], tim: [...], hai, ba }; hai / ba là phần riêng của hệ 2 / 3 cấu tử:
 * { o: ô nhập, nhan: đổi tên ô, chon: danh sách chất rắn, giai(c, de), haiNhiet: cần hai nhiệt độ } nếu đã làm,
 * { khong: lý do } nếu loại hệ này không có dạng đó, { sau: phần } nếu sẽ làm sau. Phần riêng có thể đổi ten, tac, dung, tim.
 */
export const DANH_MUC = [
  { so: 1, id: 'trang-thai', ten: 'Trạng thái và lượng từng pha của điểm hệ', nhom: 0, tac: 'doc', dung: ['khong'], tim: ['pha'],
    hai: { o: o2, giai: ngang.trangThaiDiem2 }, ba: { o: o3, giai: ba.trangThai3 } },
  { so: 2, id: 'bay-hoi-bao-hoa', ten: 'Bay hơi tới khi vừa bão hòa', nhom: 1, tac: 'bay-hoi', dung: ['bao-hoa'], tim: ['nuoc', 'pha'],
    hai: { o: [...o2, 'tenDe', 'aDe'], giai: ngang.bayHoiBaoHoa }, ba: { o: [...o3, 'tenDe', 'aDe', 'bDe'], giai: ba.bayHoiBaoHoa3 } },
  { so: 3, id: 'bay-hoi-phan-tram', ten: 'Bay hơi tới khi cả hệ có % cho trước', nhom: 1, tac: 'bay-hoi', dung: ['phan-tram'], tim: ['nuoc', 'pha'],
    hai: { o: [...o2, 'x'], giai: ngang.bayHoiDen }, ba: { o: [...o3, 'k', 'x'], nhan: { x: '% cả hệ cần đạt' }, giai: ba.bayHoiDen3 } },
  { so: 4, id: 'bay-hoi-muoi-hai', ten: 'Bay hơi tới khi muối thứ hai bắt đầu kết tinh', nhom: 1, tac: 'bay-hoi', dung: ['muoi-hai'], tim: ['nuoc', 'pha'],
    hai: { khong: `${MOT_MUOI}: bay hơi đẳng nhiệt chỉ có một chất rắn kết tinh (muối hoặc muối ngậm nước của nó), không có muối thứ hai.` },
    ba: { o: [...o3, 'tenDe', 'aDe', 'bDe'], giai: ba.bayHoiMuoiHai3 } },
  { so: 5, id: 'bay-hoi-diem', ten: 'Bay hơi tới điểm cho trước', nhom: 1, tac: 'bay-hoi', dung: ['diem'], tim: ['nuoc', 'pha'],
    hai: { o: (de) => [...o2, 'cachDung', ...(de.cachDung === 'duong' ? [] : ['tenP', 'aP'])], tuy: TUY_CUOI, chon: { cachDung: [['so', 'Nhập % của điểm cuối'], ...DUONG_2] }, giai: ngang.bayHoiDiem },
    ba: { o: (de) => [...o3, 'cachDung', ...oDung3(de.cachDung)], tuy: TUY_CUOI, chon: { cachDung: CACH_3, ...DUONG_DIEM }, giai: ba.bayHoiDiem3 } },
  { so: 6, id: 'bay-hoi-can', ten: 'Bay hơi tới khi cạn', nhom: 1, tac: 'bay-hoi', dung: ['can'], tim: ['nuoc', 'pha'],
    hai: { o: o2, giai: ngang.bayHoiCan }, ba: { o: o3, giai: ba.bayHoiCan3 } },
  { so: 7, id: 'bay-hoi-sach', ten: 'Bay hơi để thu nhiều nhất một muối sạch', nhom: 1, tac: 'bay-hoi', dung: ['nhieu-nhat'], tim: ['nuoc', 'muoi'],
    hai: { khong: `${MOT_MUOI} nên tinh thể kết tinh ra luôn sạch; muốn thu nhiều nhất thì bay hơi tới khi cạn (dạng 6).` },
    ba: { o: o3, giai: ba.bayHoiSach3 } },
  { so: 8, id: 'them-nuoc-tan-het', ten: 'Thêm nước tới khi vừa bão hòa (tan hết tinh thể)', nhom: 2, tac: 'them-nuoc', dung: ['tan-het', 'bao-hoa'], tim: ['nuoc', 'pha'],
    hai: { o: o2, giai: ngang.phaLoangTanHet }, ba: { o: o3, giai: ba.themNuocTanHet3 } },
  { so: 9, id: 'them-nuoc-phan-tram', ten: 'Thêm nước tới khi cả hệ có % cho trước', nhom: 2, tac: 'them-nuoc', dung: ['phan-tram', 'diem'], tim: ['nuoc', 'pha'],
    hai: { o: (de) => [...o2, 'cachDung', ...(de.cachDung === 'duong' ? [] : ['x'])], chon: { cachDung: [['pt', 'Một % cho trước'], ['duong', 'Chạm đường bão hòa']] }, giai: ngang.phaLoangDen },
    ba: { o: (de) => [...o3, 'cachDung', ...(de.cachDung === 'duong' || de.cachDung === 'diem' ? oDung3(de.cachDung) : ['k', 'x'])], tuy: TUY_CUOI,
      chon: { cachDung: [['pt', 'Một % cho trước'], ...CACH_3.slice(1)], ...DUONG_DIEM }, nhan: { x: '% cả hệ cần đạt' }, giai: ba.themNuocDen3 } },
  { so: 10, id: 'them-nuoc-giu-mot', ten: 'Thêm nước hòa tan một muối, giữ lại muối kia', nhom: 2, tac: 'them-nuoc', dung: ['tan-mot'], tim: ['nuoc', 'muoi'],
    hai: { khong: `${MOT_MUOI}, không có muối kia để giữ lại.` },
    ba: { o: [...o3, 'ran'], nhan: { ran: 'Muối cần giữ lại' }, chon: muoiRan, giai: ba.themNuocGiuMot3 } },
  { so: 11, id: 'them-muoi-bao-hoa', ten: 'Thêm muối tới khi vừa bão hòa', nhom: 3, tac: 'them-muoi', dung: ['bao-hoa', 'diem'], tim: ['muoi', 'pha'],
    hai: { o: (de) => [...o2, 'ran', 'cachDung', ...(de.cachDung === 'so' ? ['tenP', 'aP'] : [])], tuy: TUY_CUOI, nhan: { ran: 'Chất rắn thêm vào' },
      chon: { ran: ran2, cachDung: [['bao-hoa', 'Vừa bão hòa'], ['so', 'Nhập % của điểm cuối']] }, giai: ngang.themMuoi },
    ba: { o: (de) => [...o3, 'ran', 'cachDung', ...(de.cachDung && de.cachDung !== 'bao-hoa' ? oDung3(de.cachDung) : [])], tuy: TUY_CUOI, nhan: { ran: 'Chất rắn thêm vào' },
      chon: { ran: ba.chatRan3, cachDung: [['bao-hoa', 'Vừa bão hòa'], ...CACH_3], ...DUONG_DIEM }, giai: ba.themMuoi3 } },
  { so: 12, id: 'them-muoi-nhieu-nhat', ten: 'Thêm muối để thu nhiều muối hoặc muối ngậm nước nhất', nhom: 3, tac: 'them-muoi', dung: ['nhieu-nhat', 'can'], tim: ['muoi', 'pha'],
    hai: { o: [...o2, 'ran', 'ranThu'], nhan: { ran: 'Chất rắn thêm vào' }, chon: { ran: ran2, ranThu: ranCo2 }, giai: ngang.themMuoiNhieu },
    ba: { o: [...o3, 'ran', 'ranThu'], nhan: { ran: 'Chất rắn thêm vào' }, chon: { ran: ba.chatRan3, ranThu: muoiRan }, giai: ba.themMuoiNhieu3 } },
  { so: 13, id: 'muoi-hoa', ten: 'Muối hóa: thêm muối này để muối kia kết tinh', nhom: 3, tac: 'them-muoi', dung: ['muoi-hai'], tim: ['muoi', 'pha'],
    hai: { khong: `Muối hóa cần hai muối chung ion: thêm muối này để đẩy muối kia ra khỏi dung dịch. ${MOT_MUOI}.` },
    ba: { o: [...o3, 'ran'], nhan: { ran: 'Muối đem thêm vào' }, chon: ba.chatRan3, giai: ba.muoiHoa3 } },
  { so: 14, id: 'tron', ten: 'Trộn hai hoặc ba phần', nhom: 4, tac: 'tron', dung: ['theo-de'], tim: ['pha'],
    hai: { o: ['m1', 'a1', 'm2', 'a2', 'm3', 'a3', 't'], nhan: { t: 'Nhiệt độ sau khi trộn, °C' }, giai: ngang.tron2 },
    ba: { o: ['lop', 'm1', 'a1', 'b1', 'm2', 'a2', 'b2', 'm3', 'a3', 'b3'], nhan: { lop: 'Nhiệt độ sau khi trộn' }, giai: ba.tron3 } },
  { so: 15, id: 'doi-nhiet-do', ten: 'Đổi nhiệt độ từ T₁ sang T₂', nhom: 5, tac: 'doi-nhiet', dung: ['nhiet-do'], tim: ['pha'],
    hai: { o: ['m', 'a', 't', 't2'], nhan: { t: 'Nhiệt độ đầu T₁, °C', t2: 'Nhiệt độ cuối T₂, °C' }, giai: doc.doiNhietDo },
    ba: { o: o3, nhan: { lop: 'Nhiệt độ đầu' }, haiNhiet: true, giai: hai.doiNhietDo3 } },
  { so: 16, id: 'lam-lanh-eutecti', ten: 'Làm lạnh tới khi chất rắn thứ hai bắt đầu kết tinh (điểm eutecti hoặc điểm chuyển)', nhom: 5, tac: 'doi-nhiet', dung: ['muoi-hai'], tim: ['nhiet', 'pha'],
    hai: { o: o2, nhan: { t: 'Nhiệt độ đầu, °C' }, giai: doc.lamLanhBaPha }, ba: { khong: NHIET_3 } },
  { so: 17, id: 'nhiet-do-ket-tinh', ten: 'Tìm nhiệt độ bắt đầu kết tinh', nhom: 5, tac: 'doi-nhiet', dung: ['bao-hoa', 'tan-het'], tim: ['nhiet'],
    hai: { o: ['a', 't'], nhan: { t: 'Nhiệt độ đang có, °C' }, giai: doc.nhietDoKetTinh }, ba: { khong: NHIET_3 } },
  { so: 18, id: 'nhiet-do-thu-luong', ten: 'Tìm nhiệt độ để thu được lượng tinh thể cho trước', nhom: 5, tac: 'doi-nhiet', dung: ['luong-ran'], tim: ['nhiet'],
    hai: { o: ['m', 'a', 't', 'mS'], nhan: { t: 'Nhiệt độ đang có, °C' }, giai: doc.nhietDoThuLuong }, ba: { khong: NHIET_3 } },
  { so: 19, id: 'diem-chuyen', ten: 'Muối ngậm nước tới điểm chuyển, muối kép gặp nước', nhom: 6, tac: 'dun-chuyen', dung: ['chuyen'], tim: ['pha'],
    hai: { ten: 'Đun muối ngậm nước tới điểm chuyển', o: ['ran', 'm', 't'], tuy: ['t'], chon: doc.hydrat2, giai: doc.dunChuyen2,
      nhan: { ran: 'Muối ngậm nước', m: 'Lượng muối ngậm nước', t: 'Nhiệt độ ban đầu, °C (để trống: chỉ xét ở điểm chuyển)' } },
    ba: { ten: 'Muối kép gặp nước: bền hay bị phân hủy', tac: 'them-nuoc', tim: ['nuoc', 'pha'],
      o: ['lop', 'ran', 'm'], nhan: { ran: 'Muối kép', m: 'Lượng muối kép' }, chon: muoiKep, giai: ba.muoiKep3 } },
  { so: 20, id: 'dau-cuoi', ten: 'Từ hệ đầu tới hệ cuối: cần thao tác nào', nhom: 6, tac: 'tim-thao-tac', dung: ['diem'], tim: ['thao-tac'],
    hai: { o: ['m', 'a', 't', 'tenP', 'aP', 'tP'], nhan: { t: 'Nhiệt độ hệ đầu, °C' }, giai: doc.dauCuoi2 },
    ba: { o: ['lop', 'm', 'a', 'b', 'tenP', 'aP', 'bP'], giai: ba.dauCuoi3 } },
  { so: 21, id: 'quy-doi', ten: 'Quy đổi muối ngậm nước và muối khan', nhom: 6, tac: 'quy-doi', dung: ['khong'], tim: ['quy-doi'],
    hai: { o: ['ran', 'biet', 'm'], nhan: { ran: 'Muối ngậm nước', m: 'Lượng đề cho' }, chon: { ran: qd.ranQuyDoi, biet: qd.bietQuyDoi }, giai: qd.quyDoi },
    ba: { o: ['ran', 'biet', 'm'], nhan: { ran: 'Muối ngậm nước hoặc muối kép', m: 'Lượng đề cho' }, chon: { ran: qd.ranQuyDoi, biet: qd.bietQuyDoi }, giai: qd.quyDoi } },
  { so: 22, id: 'cong-thuc', ten: 'Tìm công thức muối ngậm nước', nhom: 6, tac: 'quy-doi', dung: ['khong'], tim: ['cong-thuc'],
    hai: { o: ['xW'], giai: qd.congThuc2 },
    ba: { o: (de) => (de.cach === 'ba-uot' ? ['cach', 'lop', 'aL', 'bL', 'aR', 'bR', 'aL2', 'bL2', 'aR2', 'bR2', 'muoi', 'mBa'] : ['cach', 'muoi', 'xW']),
      nhan: { muoi: 'Tinh thể là muối ngậm nước của' }, chon: { cach: qd.CACH_CONG_THUC, muoi: qd.muoiChon }, giai: qd.congThuc3 } },
  { so: 23, id: 'ket-tinh-lai', ten: 'Kết tinh lại và tính hiệu suất', nhom: 7, tac: 'quy-trinh', dung: ['theo-de'], tim: ['hieu-suat'],
    hai: { o: ['ran', 'm', 'nuoc', 't', 't2'], chon: ran2, giai: doc.ketTinhLai,
      nhan: { ran: 'Chất rắn đem kết tinh lại', m: 'Lượng chất rắn đó', t: 'Nhiệt độ hòa tan T₁, °C', t2: 'Nhiệt độ kết tinh T₂, °C' } },
    ba: { o: ['lop', 'm', 'a', 'b', 'ran', 'nuoc'], haiNhiet: true, chon: muoiKetTinh, giai: hai.ketTinhLai3,
      nhan: { lop: 'Nhiệt độ hòa tan (kết tinh ở nhiệt độ còn lại)', m: 'Lượng muối thô', a: '% {muoi} trong muối thô', b: '% {B} trong muối thô', ran: 'Muối cần thu',
        nuoc: 'Lượng nước hòa tan (để trống: vừa đủ để tan hết)' } } },
  { so: 24, id: 'so-sanh', ten: 'So sánh các phương án', nhom: 7, tac: 'quy-trinh', dung: ['theo-de'], tim: ['phuong-an'], hai: { sau: 3 }, ba: { sau: 3 } },
  { so: 25, id: 'chu-trinh', ten: 'Chu trình tách hai muối bằng hai nhiệt độ', nhom: 7, tac: 'quy-trinh', dung: ['theo-de'], tim: ['muoi', 'nuoc'],
    hai: { khong: `${MOT_MUOI}, không có hai muối để tách.` },
    ba: { o: ['m', 'a', 'b', 'ran', 'dangRa', 'batDau'], haiNhiet: true, chon: { ran: muoiDon, dangRa: DANG_RA, batDau: BAT_DAU }, giai: hai.chuTrinh3,
      nhan: { m: 'Lượng nguyên liệu', a: '% {muoi} trong nguyên liệu', b: '% {B} trong nguyên liệu', ran: 'Muối cần thu' } } },
];

/** Mã dạng bài của bản trước, để bài đã lưu vẫn mở được. */
export const MA_CU = {
  'bay-hoi-den': 'bay-hoi-phan-tram', 'pha-loang-den': 'them-nuoc-phan-tram', 'pha-loang-tan-het': 'them-nuoc-tan-het', 'them-muoi': 'them-muoi-bao-hoa',
  'tron-hai': 'tron', 'mo-ta-3': 'trang-thai', 'bay-hoi-3': 'bay-hoi-can', 'them-nuoc-3': 'them-nuoc-giu-mot', 'them-muoi-3': 'them-muoi-bao-hoa',
  'muoi-kep-3': 'diem-chuyen', 'tron-3': 'tron', 'doi-nhiet-do-3': 'doi-nhiet-do', 'chu-trinh-3': 'chu-trinh',
};

/** Một mục của danh mục cho loại hệ: phần chung gộp với phần riêng. lam: làm được ở loại hệ này. */
export function mucCua(laHai, muc) {
  const r = (laHai ? muc.hai : muc.ba) || {};
  return { ...muc, ...r, tac: r.tac || muc.tac, dung: r.dung || muc.dung, tim: r.tim || muc.tim, lam: !!r.giai };
}
export const danhMuc = (laHai) => DANH_MUC.map((x) => mucCua(laHai, x));
/** Các dạng làm được ở loại hệ này. */
export const dsDang = (laHai) => danhMuc(laHai).filter((x) => x.lam);
export const timDang = (laHai, id) => danhMuc(laHai).find((x) => x.id === (MA_CU[id] || id)) || null;

/** Vì sao loại hệ này không làm dạng muc: [câu]. */
export function lyDoKhong(laHai, muc) {
  if (muc.lam) return [];
  if (muc.khong) return [`Dạng ${muc.so} (${muc.ten}) ${laHai ? 'chỉ có ở hệ 3 cấu tử' : 'chỉ có ở hệ 2 cấu tử'}.`, muc.khong];
  return [`Dạng ${muc.so} (${muc.ten}) app chưa làm, sẽ làm ở phần ${muc.sau}.`];
}

/** Tổ hợp ba ô không ứng với dạng nào: vì sao. */
function vongNgoai(tac, dung, tim) {
  const giuNhiet = ['bay-hoi', 'them-nuoc', 'them-muoi'].includes(tac);
  if (tac === 'doc' && dung !== 'khong') return 'Không có thao tác thì điểm hệ đứng yên, không có điều kiện dừng nào. Chọn điều kiện dừng "Không có".';
  if (tac === 'tron' && dung !== 'theo-de') return 'Trộn là gộp các phần đề cho lại với nhau, không có điều kiện dừng: chọn "Làm theo đề cho".';
  if (tac === 'bay-hoi' && (dung === 'tan-het' || dung === 'tan-mot')) return 'Bay hơi chỉ làm hệ đặc thêm, tinh thể không tan ra. Muốn hòa tan thì thêm nước.';
  if (tac === 'them-nuoc' && ['muoi-hai', 'can', 'nhieu-nhat'].includes(dung)) return 'Thêm nước làm hệ loãng ra: tinh thể chỉ tan bớt chứ không kết tinh thêm, và hệ không bao giờ cạn. (Riêng muối kép không bền thì thêm nước làm nó phân hủy: chọn điều kiện "Chất rắn phân hủy".)';
  if (tac === 'doi-nhiet' && dung === 'phan-tram') return 'Đổi nhiệt độ không thêm bớt chất nên % của cả hệ không đổi.';
  if (giuNhiet && (dung === 'nhiet-do' || dung === 'luong-ran')) return 'Thao tác này giữ nhiệt độ không đổi. Muốn đổi nhiệt độ thì chọn thao tác "Đổi nhiệt độ".';
  if (tim === 'nhiet' && tac !== 'doi-nhiet') return 'Thao tác này giữ nhiệt độ không đổi, không có nhiệt độ nào để tìm.';
  if (tim === 'nuoc' && ['doc', 'tron', 'doi-nhiet', 'them-muoi'].includes(tac)) return 'Thao tác này không thêm bớt nước nên không có lượng nước để tìm.';
  if (tim === 'muoi' && ['doc', 'tron', 'doi-nhiet'].includes(tac)) return 'Thao tác này không thêm muối. Muốn biết lượng tinh thể thì chọn "Trạng thái và lượng từng pha".';
  if (dung === 'khong' && tac !== 'doc' && tac !== 'quy-doi') return 'Có thao tác thì phải nói làm tới khi nào: chọn một điều kiện dừng.';
  return 'App chưa có dạng bài ứng với tổ hợp này. Nếu đề trên lớp có dạng như vậy, hãy chép đề gửi để thêm vào.';
}

/** Ba ô đang chọn ứng với dạng nào: { muc (mục cho loại hệ này, có thể chưa làm được) , ly: [vì sao chưa giải được] }. */
export function ghep(laHai, tac, dung, tim) {
  const khop = (x) => x.tac === tac && x.dung.includes(dung) && x.tim.includes(tim);
  const muc = danhMuc(laHai).find(khop);
  if (muc) return { muc, ly: lyDoKhong(laHai, muc) };
  const khac = danhMuc(!laHai).find((x) => khop(x) && x.lam);
  if (khac) {
    const cua = timDang(laHai, khac.id);
    return { muc: null, ly: [`Tổ hợp này là dạng ${khac.so} của hệ ${laHai ? 3 : 2} cấu tử (${khac.ten}).`,
      cua ? `Ở hệ ${laHai ? 2 : 3} cấu tử, dạng ${cua.so} là "${cua.ten}": ${chu(THAO_TAC, cua.tac).toLowerCase()}, tới khi ${chu(DUNG, cua.dung[0]).toLowerCase()}.` : ''].filter(Boolean) };
  }
  return { muc: null, ly: [vongNgoai(tac, dung, tim)] };
}

/** Đổi một trong ba ô (doi: 'tac' | 'dung' | 'tim'): các ô sau tự chọn theo dạng hợp nhất, người dùng vẫn đổi lại được. */
export function doiBo(laHai, bo, doi, v) {
  const day = danhMuc(laHai);
  const uuTien = (ds) => ds.find((x) => x.lam) || ds[0];
  const kq = { ...bo, [doi]: v };
  if (doi === 'tac') {
    const m = uuTien(day.filter((x) => x.tac === v));
    if (m) Object.assign(kq, { dung: m.dung[0], tim: m.tim[0] });
  } else if (doi === 'dung') {
    const m = uuTien(day.filter((x) => x.tac === kq.tac && x.dung.includes(v)));
    if (m && !m.tim.includes(kq.tim)) kq.tim = m.tim[0];
  }
  return kq;
}

/**
 * Bối cảnh giải. du: kết quả dungLop2 (2 cấu tử, laHai) hoặc dungLop (3 cấu tử); lop: chỉ số nhiệt độ đã chọn (3 cấu tử).
 * tuy: { n, cach, dv }.
 */
export const boiCanh = (du, laHai, tuy = {}, lop = 0) => Object.assign(laHai ? ngang.boi2(du.lop, du.chat, tuy) : ba.boi3(du, { ...tuy, lop }),
  { tenDiem: tuy.tenDiem || {}, duongPhu: tuy.duongPhu || [] });
export const chatRan2 = ngang.chatRan2;
export const boi2 = ngang.boi2;
export const boi3 = ba.boi3;
