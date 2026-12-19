// Lời giải thích cho điểm, đường, vùng trên giản đồ 2 cấu tử. Không chứa số liệu, chỉ diễn giải hình đã dựng.
// lop = { gd, ran, tenDong(điểm số liệu) → "dòng 3" }; chat = { A, W: { congThuc, ten, mau } }.
import { hienCongThuc } from './cong-thuc.js';
import { vietNguyen, vietSo } from './lam-tron.js';
import { PhanSo } from './phan-so.js';
import { KHOA_NUOC } from './vung.js';
import { baoHoaKe, doBen, phaTai } from './vung-2ct.js';

const hoa = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const DUOI = '₀₁₂₃₄₅₆₇₈₉';
const chiSo = (i) => String(i).replace(/\d/g, (d) => DUOI[d]);

export const tenPha2 = (lop, khoa) => (khoa === KHOA_NUOC ? 'nước đá' : hienCongThuc(lop.ran.get(khoa).congThuc));
export const ranCua2 = (lop, khoa) => (khoa === KHOA_NUOC ? 'nước đá' : `${tenPha2(lop, khoa)} rắn`);
/** Nhiệt độ của một dòng số liệu, viết đúng như đã nhập. */
export const doCua = (d) => `${vietNguyen(d.chuT)} °C`;

/** E, P; có nhiều điểm cùng loại thì đánh số từ phía nước sang phía muối. */
export function tenBaPha(gd, bp) {
  const cung = gd.baPha.filter((b) => b.loai === bp.loai).sort((p, q) => p.e.a - q.e.a);
  return (bp.loai === 'eutecti' ? 'E' : 'P') + (cung.length > 1 ? chiSo(cung.indexOf(bp) + 1) : '');
}
export const loaiBaPha = (bp) => (bp.loai === 'eutecti' ? 'điểm eutecti' : 'điểm chuyển pha');

/** Nhãn ghi trong vùng. */
export function tenVung2(lop, v) {
  const ten = v.pha.map((k) => (k === KHOA_NUOC ? 'nước đá' : lop.ran.get(k).kyHieu));
  return (v.loai === 'L' ? ['L'] : v.loai === 'L1' ? ['L', ...ten] : ten).join(' + ');
}

const baPhaCua = (lop, d) => lop.gd.baPha.find((b) => b.e === d) || null;
const tenL = (lop, p) => {
  const bp = p.tan && p.tan.p === p.tan.q && baPhaCua(lop, p.tan.p);
  return bp ? `dung dịch ${tenBaPha(lop.gd, bp)}` : 'dung dịch';
};
/** Tên các pha của một trường hợp, vd ["dung dịch E", "KNO₃ rắn"]. */
export const dsPha2 = (lop, th) => th.pha.map((p) => (p.loai === 'L' ? tenL(lop, p) : ranCua2(lop, p.khoa)));

export const TT = { L: 'Chưa bão hòa', 'bao-hoa': 'Bão hòa', L1: 'Đã kết tinh', RR: 'Không còn dung dịch', R: 'Chỉ có chất rắn' };

/**
 * Trạng thái của hệ có a % muối ở t độ (PhanSo):
 * { trangThai, pha, yNghia: [...], truong: [{ luc, ten, pha }] (chỉ khi đúng nhiệt độ eutecti hoặc chuyển pha), ds: kết quả phaTai }.
 */
export function trangThai2(lop, a, t, saiSo, n) {
  const ds = phaTai(lop.gd, a, t, saiSo);
  const muoi = hienCongThuc(lop.muoi);
  if (!ds.length) {
    const { day, dinh } = lop.gd.khoang;
    const ngoai = t.so() > dinh || t.so() < day;
    return { trangThai: 'Không có số liệu', pha: [], ds, yNghia: [ngoai
      ? `Giản đồ chỉ vẽ từ ${vietNguyen(day)} °C đến ${vietNguyen(dinh)} °C theo bảng, ngoài khoảng đó app không đoán.`
      : 'Phần này để trống vì bảng chưa có số liệu cho nó.'] };
  }
  const [th] = ds;
  const pha = dsPha2(lop, th);
  const kq = { trangThai: TT[th.loai], pha, ds, yNghia: [] };
  const doT = `${vietNguyen(vietSo(t, 6).replace(/,?0+$/, ''))} °C`;
  if (ds.length > 1) {
    const { bp } = th;
    const ten = tenBaPha(lop.gd, bp);
    kq.trangThai = `Đang ở ${loaiBaPha(bp).replace('điểm ', 'nhiệt độ ')}`;
    kq.truong = ds.map((x) => ({ luc: x.luc, ten: x.luc === 'truoc' ? `Làm lạnh vừa chạm ${doCua(bp.e)}` : 'Đã chuyển pha xong', pha: dsPha2(lop, x), trangThai: TT[x.loai] }));
    kq.pha = [];
    kq.yNghia.push(bp.loai === 'eutecti'
      ? `Ở đúng ${doCua(bp.e)} dung dịch ${ten} đông đặc dần thành ${bp.pha.map((k) => tenPha2(lop, k)).join(' và ')}, nhiệt độ đứng yên cho tới khi hết dung dịch.`
      : `Ở đúng ${doCua(bp.e)} dung dịch ${ten} phản ứng với ${tenPha2(lop, bp.xa)} để tạo thành ${tenPha2(lop, bp.giua)}, nhiệt độ đứng yên cho tới khi hết một trong hai.`,
    'Đun nóng thì đi ngược lại: từ trạng thái "đã chuyển pha xong" về trạng thái "vừa chạm".');
    return kq;
  }
  if (th.loai === 'L') {
    const ke = baoHoaKe(lop.gd, a, t);
    if (a.laKhong()) kq.yNghia.push('Nước nguyên chất ở thể lỏng.');
    kq.yNghia.push(ke ? `Muối tan hết. Ở ${doT} phải tới ${vietSo(ke.tan.a, n)} % ${muoi} mới bão hòa ${tenPha2(lop, ke.khoa)}.` : 'Muối tan hết, vẫn hòa tan thêm được.');
  } else if (th.loai === 'bao-hoa') {
    kq.yNghia.push(`Vừa đủ bão hòa ${th.ke.map((k) => tenPha2(lop, k)).join(' và ')}, chưa có tinh thể.`);
  } else if (th.loai === 'L1') {
    const ran = th.pha.find((p) => p.loai === 'R');
    const dd = th.pha.find((p) => p.loai === 'L');
    kq.yNghia.push(`Kẻ đường nằm ngang qua điểm này: một đầu chạm đường bão hòa ở ${vietSo(dd.tp.A, n)} % ${muoi}, đó là dung dịch; đầu kia chạm vạch ${tenPha2(lop, ran.khoa)}, đó là ${ran.khoa === KHOA_NUOC ? 'nước đá' : 'tinh thể'}.`);
  } else if (th.loai === 'RR') {
    kq.yNghia.push(`Không còn dung dịch, chỉ có ${pha.join(' và ')} nằm cạnh nhau, không trộn vào nhau.`);
  } else kq.yNghia.push(`Cả hệ có đúng thành phần của ${tenPha2(lop, th.pha[0].khoa)} nên chỉ là một chất rắn.`);
  return kq;
}

function moTaVung2(lop, v) {
  const [r1, r2] = v.pha.map((k) => tenPha2(lop, k));
  if (v.loai === 'L') {
    return { tieuDe: 'Vùng dung dịch chưa bão hòa', yNghia: ['Muốn có tinh thể thì làm lạnh (đi thẳng xuống) hoặc bay hơi nước (đi ngang, ra xa trục nước) cho tới khi chạm một đường.'] };
  }
  if (v.loai === 'L1') {
    return { tieuDe: v.pha[0] === KHOA_NUOC ? 'Vùng dung dịch và nước đá' : `Vùng kết tinh ${r1}`, yNghia: v.pha[0] === KHOA_NUOC
      ? ['Nước đóng băng trước, muối dồn lại nên phần dung dịch còn lại đặc dần khi lạnh thêm.'] : [] };
  }
  return { tieuDe: `Vùng ${r1} và ${r2}`, yNghia: [v.bp.loai === 'eutecti'
    ? `Dưới ${doCua(v.bp.e)} dung dịch đã đông đặc hết.` : `Dưới ${doCua(v.bp.e)} nước nằm hết trong tinh thể ngậm nước, phần còn dư là ${tenPha2(lop, v.bp.xa)}.`] };
}

function moTaBaPha(lop, bp, n) {
  const ten = tenBaPha(lop.gd, bp);
  const [i, j] = bp.pha.map((k) => tenPha2(lop, k));
  const t = doCua(bp.e);
  const dau = { tieuDe: `${hoa(loaiBaPha(bp))} ${ten}: ${t}, ${vietSo(bp.e.tp.A, n)} % ${hienCongThuc(lop.muoi)}`, trangThai: 'Bão hòa', pha: [`dung dịch ${ten}`], tp: bp.e.tp };
  const coDinh = `Ba pha (dung dịch ${ten}, ${i}, ${j}) cùng có mặt nên nhiệt độ và thành phần dung dịch đều cố định.`;
  if (bp.loai === 'eutecti') {
    return { ...dau, phu: bp.pha[0] === KHOA_NUOC ? 'còn gọi là điểm cryohydrat' : '', yNghia: [
      `Chỗ đường bão hòa ${i} gặp đường bão hòa ${j}. Quanh đây không còn dung dịch nào ở nhiệt độ thấp hơn.`,
      `Làm lạnh tiếp: dung dịch ${ten} đông đặc hết thành ${i} và ${j} ngay tại ${t}. ${coDinh}`] };
  }
  const [giua, xa] = [tenPha2(lop, bp.giua), tenPha2(lop, bp.xa)];
  return { ...dau, yNghia: [
    `Đun nóng qua ${t}: ${giua} phân hủy thành dung dịch ${ten} và ${xa}. Làm lạnh qua ${t} thì ngược lại, ${xa} nhận nước của dung dịch để thành ${giua}.`,
    `${coDinh} Khác với eutecti: ở đây dung dịch nằm ngoài khoảng giữa hai chất rắn, không nằm giữa.`] };
}

function moTaRan2(lop, khoa, chat, n) {
  if (khoa === KHOA_NUOC) {
    return { tieuDe: 'H₂O', phu: 'nước', mau: chat.W.mau, tp: { A: PhanSo.KHONG, B: PhanSo.KHONG, W: PhanSo.TRAM },
      yNghia: ['Trục 100 % nước. Thêm nước thì điểm hỗn hợp chạy ngang về phía trục này, bay hơi nước thì chạy ngang ra xa. Đun nóng thì đi thẳng lên, làm lạnh thì đi thẳng xuống.'] };
  }
  const r = lop.ran.get(khoa);
  const kq = { tieuDe: hienCongThuc(r.congThuc), phu: [r.tenHoaHoc, r.ten].filter(Boolean).join(', '), mau: r.mau, tp: r.tp, yNghia: [] };
  const ten = hienCongThuc(r.congThuc);
  if (r.tp.W.laKhong()) {
    kq.yNghia.push(`Trục 100 % ${ten}: tinh thể khan nằm ở đây, nhiệt độ nào cũng vậy.`);
    return kq;
  }
  kq.yNghia.push(`Chất ngậm nước có thành phần cố định ${vietSo(r.tp.A, n)} % ${hienCongThuc(lop.muoi)} nên là một vạch thẳng đứng.`);
  const b = doBen(lop.gd, khoa);
  if (b.loai === 'ben') {
    kq.yNghia.push(b.nong
      ? `Hydrat bền (nóng chảy tương hợp): ở ${doCua(b.nong)} nó chảy ra thành dung dịch có đúng thành phần của nó. Dấu hiệu nhận biết: đường bão hòa có đỉnh nằm ngay trên vạch.`
      : 'Hydrat bền (nóng chảy tương hợp): dung dịch bão hòa nó có ở cả hai phía của vạch. Bảng chưa có điểm nóng chảy nên phần đỉnh để trống.');
  } else if (b.loai === 'khong-ben') {
    const p = tenBaPha(lop.gd, b.bp);
    kq.yNghia.push(`Hydrat không bền (nóng chảy không tương hợp): đun tới ${doCua(b.bp.e)} thì phân hủy thành dung dịch ${p} và ${tenPha2(lop, b.bp.xa)} trước khi kịp nóng chảy. Dấu hiệu nhận biết: vạch dừng ở đoạn ngang đi qua ${p}, không chạm đường bão hòa.`);
  } else kq.yNghia.push('Bảng chưa có điểm nóng chảy hay điểm chuyển pha của chất này nên chưa biết nó bền hay không bền khi đun nóng.');
  return kq;
}

/** Độ tan tăng hay giảm khi đun nóng, trên đoạn p–q của đường bão hòa. */
function chieuTan(p, q) {
  const [lanh, nong] = p.T < q.T ? [p, q] : [q, p];
  if (Math.abs(nong.a - lanh.a) < 1e-9) return 'Ở đoạn này độ tan gần như không đổi theo nhiệt độ.';
  return nong.a > lanh.a ? 'Ở đoạn này càng nóng càng tan nhiều, nên làm lạnh thì kết tinh.' : 'Ở đoạn này càng nóng lại càng tan ít, nên đun nóng mới kết tinh, làm lạnh thì tan ra.';
}

function moTaNhanh(lop, { nhanh, i }) {
  const r = tenPha2(lop, nhanh.pha);
  const [p, q] = [nhanh.diem[i], nhanh.diem[i + 1]];
  const kq = { trangThai: 'Bão hòa', pha: ['dung dịch'], mau: lop.ran.get(nhanh.pha).mau,
    ghiChu: [`Nội suy: chỗ này nằm giữa ${lop.tenDong(p)} và ${lop.tenDong(q)} của bảng, app nối thẳng hai điểm. Không phải số có trong bảng.`] };
  if (nhanh.pha === KHOA_NUOC) {
    return { ...kq, tieuDe: 'Đường nước đá', yNghia: ['Dung dịch trên đường này bắt đầu đóng băng. Càng nhiều muối thì phải càng lạnh mới đóng băng, nên đường đi xuống.', 'Phía trên là dung dịch, phía dưới đã có nước đá.'] };
  }
  return { ...kq, tieuDe: `Đường bão hòa ${r}`, yNghia: [
    nhanh.ben === 'trai' ? `Dung dịch trên đường này vừa đủ bão hòa ${r}. Ít muối hơn là chưa bão hòa, nhiều muối hơn là đã có tinh thể.`
      : `Dung dịch trên đường này vừa đủ bão hòa ${r} nhưng lại đặc muối hơn chính ${r}. Ít muối hơn là đã có tinh thể, nhiều muối hơn là chưa bão hòa.`,
    nhanh.ben === 'trai' ? chieuTan(p, q) : ''].filter(Boolean) };
}

function moTaDong(lop, d, n) {
  const bp = baPhaCua(lop, d);
  const ghiChu = [`Có trong bảng số liệu, ${lop.tenDong(d)}.`];
  if (bp) return { ...moTaBaPha(lop, bp, n), ghiChu };
  const [k] = d.pha;
  const r = tenPha2(lop, k);
  const muoi = hienCongThuc(lop.muoi);
  const dau = { trangThai: 'Bão hòa', pha: ['dung dịch'], tp: d.tp, ghiChu };
  if (d.tp.A.laKhong()) return { ...dau, tieuDe: `Nước nguyên chất đông đặc ở ${doCua(d)}`, yNghia: ['Đây là chỗ bắt đầu của đường nước đá. Có thêm muối thì nhiệt độ đóng băng thấp hơn 0 °C.'] };
  if (d.tp.A.tru(lop.ran.get(k).tp.A).laKhong()) {
    return { ...dau, tieuDe: `Điểm nóng chảy của ${r}: ${doCua(d)}`, yNghia: [`Tới đây ${r} chảy ra thành chất lỏng có đúng thành phần của nó.`] };
  }
  if (k === KHOA_NUOC) return { ...dau, tieuDe: `Dung dịch bắt đầu đóng băng ở ${doCua(d)}`, yNghia: [`Dung dịch ${vietSo(d.tp.A, n)} % ${muoi} để lạnh tới ${doCua(d)} thì có tinh thể nước đá đầu tiên.`] };
  return { ...dau, tieuDe: `Độ tan của ${muoi} ở ${doCua(d)}`,
    yNghia: [`Dung dịch bão hòa, nằm cân bằng với ${r}. Quy ra ${vietSo(d.tp.A.nhan(100).chia(d.tp.W), n)} g ${muoi} trong 100 g nước.`] };
}

/**
 * Giải thích đối tượng đã chọn. chon = { loai, vat, tp, t }:
 * ran (vat: khóa, kể cả nước), dinh (trục muối khan mà bảng không có), diem (vat: dòng số liệu), nhanh (vat: { nhanh, i }), ngang (vat: điểm ba pha), vung.
 * Trả về cùng dạng với moTa của hệ 3 cấu tử, thêm truong khi đúng nhiệt độ eutecti hoặc chuyển pha.
 */
export function moTa2(chon, lop, chat, n, saiSo, vung) {
  const { loai, vat, tp, t } = chon;
  if (loai === 'ran') return moTaRan2(lop, vat, chat, n);
  if (loai === 'dinh') return { tieuDe: chat.A.ten, tp, yNghia: [`Trục 100 % ${chat.A.ten} khan. Trong bảng không có ${chat.A.ten} khan nằm cân bằng với dung dịch.`] };
  if (loai === 'diem') return moTaDong(lop, vat, n);
  if (loai === 'nhanh') return { ...moTaNhanh(lop, vat), tp };
  if (loai === 'ngang') {
    const ten = tenBaPha(lop.gd, vat);
    const mt = moTaBaPha(lop, vat, n);
    return { tieuDe: `Đoạn ngang ${doCua(vat.e)}, qua ${loaiBaPha(vat)} ${ten}`, tp, yNghia: ['Chỉ trên đoạn này mới có ba pha cùng lúc. Dung dịch luôn là điểm ' + `${ten}, dù điểm hỗn hợp nằm ở đâu trên đoạn.`, ...mt.yNghia.slice(0, 1)] };
  }
  const tt = trangThai2(lop, tp.A, t, saiSo, n);
  const v = vung && moTaVung2(lop, vung);
  const ran = vung && vung.loai !== 'L' && vung.pha.length === 1 ? lop.ran.get(vung.pha[0]) : null;
  return { tieuDe: tt.truong ? tt.trangThai : v ? v.tieuDe : tt.trangThai, trangThai: tt.truong ? null : tt.trangThai, pha: tt.pha, truong: tt.truong, tp,
    yNghia: [...tt.yNghia, ...(v && !tt.truong ? v.yNghia : [])], mau: vung?.loai === 'L' ? chat.W.mau : ran?.mau ?? null };
}
