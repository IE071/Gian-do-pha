// Danh sách dạng bài tập và ô nhập của từng dạng. Phần giải: bai-2ct.js, bai-2ct-nhiet.js (2 cấu tử), bai-3ct.js (3 cấu tử).
// Dạng 3 cấu tử: bai-3ct.js (một nhiệt độ), bai-3ct-hai.js (cần hai nhiệt độ của giản đồ).
import * as ngang from './bai-2ct.js';
import * as doc from './bai-2ct-nhiet.js';
import * as ba from './bai-3ct.js';
import * as hai from './bai-3ct-hai.js';
import { KHOA_NUOC } from './vung.js';
import { tenPha } from './mo-ta.js';

/**
 * Ô nhập dùng chung. loai: 'luong' (khối lượng, theo đơn vị đang chọn), 'phan' (% khối lượng), 'nhiet' (°C),
 * 'ran' (chọn chất rắn, danh sách lấy từ chon của dạng), 'lop' (chọn một nhiệt độ của giản đồ 3 cấu tử).
 * tuy: được để trống. {muoi} được thay bằng tên muối (muối A), {B} bằng tên muối thứ hai.
 */
export const O = {
  m: { nhan: 'Khối lượng cả hệ', loai: 'luong' },
  a: { nhan: '% {muoi} của cả hệ', loai: 'phan' },
  b: { nhan: '% {B} của cả hệ', loai: 'phan' },
  lop: { nhan: 'Nhiệt độ', loai: 'lop' },
  t: { nhan: 'Nhiệt độ, °C', loai: 'nhiet' },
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
};
const ran2 = (c) => ngang.chatRan2(c.lop);

/** Dạng bài 2 cấu tử: o là các ô cần nhập (theo thứ tự), nhan đổi tên ô riêng cho dạng đó. */
export const DANG_2 = [
  { id: 'bay-hoi-bao-hoa', ten: 'Bay hơi đẳng nhiệt tới khi vừa bão hòa', o: ['m', 'a', 't'], giai: ngang.bayHoiBaoHoa },
  { id: 'bay-hoi-den', ten: 'Bay hơi đẳng nhiệt tới khi cả hệ có % cho trước', o: ['m', 'a', 't', 'x'], giai: ngang.bayHoiDen },
  { id: 'pha-loang-den', ten: 'Pha loãng tới khi cả hệ có % cho trước', o: ['m', 'a', 't', 'x'], giai: ngang.phaLoangDen },
  { id: 'pha-loang-tan-het', ten: 'Pha loãng tới khi tan hết tinh thể', o: ['m', 'a', 't'], giai: ngang.phaLoangTanHet },
  { id: 'doi-nhiet-do', ten: 'Làm lạnh hoặc đun nóng từ T₁ đến T₂', o: ['m', 'a', 't', 't2'], nhan: { t: 'Nhiệt độ đầu T₁, °C', t2: 'Nhiệt độ cuối T₂, °C' }, giai: doc.doiNhietDo },
  { id: 'nhiet-do-ket-tinh', ten: 'Tìm nhiệt độ bắt đầu kết tinh', o: ['a', 't'], nhan: { t: 'Nhiệt độ đang có, °C' }, giai: doc.nhietDoKetTinh },
  { id: 'nhiet-do-thu-luong', ten: 'Tìm nhiệt độ để thu được lượng tinh thể cho trước', o: ['m', 'a', 't', 'mS'], nhan: { t: 'Nhiệt độ đang có, °C' }, giai: doc.nhietDoThuLuong },
  { id: 'ket-tinh-lai', ten: 'Kết tinh lại và tính hiệu suất', o: ['ran', 'm', 'nuoc', 't', 't2'], chon: ran2,
    nhan: { ran: 'Chất rắn đem kết tinh lại', m: 'Lượng chất rắn đó', t: 'Nhiệt độ hòa tan T₁, °C', t2: 'Nhiệt độ kết tinh T₂, °C' }, giai: doc.ketTinhLai },
  { id: 'them-muoi', ten: 'Thêm muối tới khi vừa bão hòa', o: ['m', 'a', 't', 'ran'], chon: ran2, nhan: { ran: 'Chất rắn thêm vào' }, giai: ngang.themMuoi },
  { id: 'tron-hai', ten: 'Trộn hai dung dịch hoặc hỗn hợp', o: ['m1', 'a1', 'm2', 'a2', 't'], nhan: { t: 'Nhiệt độ sau khi trộn, °C' }, giai: ngang.tronHai },
];

const muoiRan = (c) => [...c.ran.keys()].filter((k) => k !== KHOA_NUOC).map((khoa) => ({ khoa, ten: tenPha(c.lop, khoa) }));
const laKep = (r) => !r.tp.A.laKhong() && !r.tp.B.laKhong();
const muoiKep = (c) => muoiRan(c).filter((x) => laKep(c.ran.get(x.khoa)));
/** Muối chỉ chứa một trong hai muối, có ở cả hai nhiệt độ của giản đồ. */
const muoiDon = (c) => {
  const [l1, l2] = c.du.lop;
  return muoiRan(c).filter((x) => !laKep(c.ran.get(x.khoa)) && (!l2 || (l1.ran.has(x.khoa) && l2.ran.has(x.khoa))));
};

/** Dạng bài 3 cấu tử. hai: cần giản đồ có hai nhiệt độ. */
export const DANG_3 = [
  { id: 'mo-ta-3', ten: 'Trạng thái và lượng từng pha của điểm hệ', o: ['lop', 'm', 'a', 'b'], giai: ba.moTa3 },
  { id: 'bay-hoi-3', ten: 'Bay hơi đẳng nhiệt: lúc từng muối kết tinh, lúc cạn', o: ['lop', 'm', 'a', 'b'], giai: ba.bayHoi3 },
  { id: 'them-nuoc-3', ten: 'Thêm nước để hòa tan một muối, giữ lại muối kia', o: ['lop', 'm', 'a', 'b', 'ran'], nhan: { ran: 'Muối cần giữ lại' }, chon: muoiRan, giai: ba.themNuoc3 },
  { id: 'them-muoi-3', ten: 'Thêm muối: chất nào kết tinh, lúc nào', o: ['lop', 'm', 'a', 'b', 'ran'], nhan: { ran: 'Chất rắn thêm vào' }, chon: ba.chatRan3, giai: ba.themMuoi3 },
  { id: 'muoi-kep-3', ten: 'Muối kép gặp nước: bền hay bị phân hủy', o: ['lop', 'ran', 'm'], nhan: { ran: 'Muối kép', m: 'Lượng muối kép' }, chon: muoiKep, giai: ba.muoiKep3 },
  { id: 'tron-3', ten: 'Trộn hai hoặc ba dung dịch, hỗn hợp', o: ['lop', 'm1', 'a1', 'b1', 'm2', 'a2', 'b2', 'm3', 'a3', 'b3'], nhan: { lop: 'Nhiệt độ sau khi trộn' }, giai: ba.tron3 },
  { id: 'doi-nhiet-do-3', ten: 'Đổi nhiệt độ: điểm hệ đứng yên, vùng pha đổi', o: ['lop', 'm', 'a', 'b'], nhan: { lop: 'Nhiệt độ đầu' }, hai: true, giai: hai.doiNhietDo3 },
  { id: 'chu-trinh-3', ten: 'Chu trình tách hai muối bằng hai nhiệt độ', o: ['m', 'a', 'b', 'ran'], hai: true, chon: muoiDon,
    nhan: { m: 'Lượng nguyên liệu', a: '% {muoi} trong nguyên liệu', b: '% {B} trong nguyên liệu', ran: 'Muối cần thu' }, giai: hai.chuTrinh3 },
];

/**
 * Bối cảnh giải. du: kết quả dungLop2 (2 cấu tử, laHai) hoặc dungLop (3 cấu tử); lop: chỉ số nhiệt độ đã chọn (3 cấu tử).
 * tuy: { n, cach, dv }.
 */
export const boiCanh = (du, laHai, tuy = {}, lop = 0) => (laHai ? ngang.boi2(du.lop, du.chat, tuy) : ba.boi3(du, { ...tuy, lop }));
export const dsDang = (laHai) => (laHai ? DANG_2 : DANG_3);
export const chatRan2 = ngang.chatRan2;
export const boi2 = ngang.boi2;
export const boi3 = ba.boi3;
