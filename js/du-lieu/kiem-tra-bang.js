// Kiểm tra số liệu nhập và dựng giản đồ đẳng nhiệt. Còn lỗi thì không dựng, không bỏ dòng sai rồi vẽ tiếp.
import { PhanSo } from '../tinh/phan-so.js';
import { docSo, vietSo } from '../tinh/lam-tron.js';
import { hienCongThuc, khaiTrien, khoaChat, khoiLuongMol, phanTich } from '../tinh/cong-thuc.js';
import { ionChung, tenChat, tenKhoang } from '../tinh/ten-chat.js';
import { sangPhanTram } from '../tinh/don-vi.js';
import { doanBiLat, dungDangNhiet, KHOA_NUOC, phanB } from '../tinh/vung.js';
import { docPhaRan } from './doc-pha-ran.js';
import { cauTu, khoaMuoi, laHai, mauPha, soNhietDo, vietNhietDo } from './he.js';

export const thu = (fn) => {
  try {
    return { kq: fn() };
  } catch (e) {
    return { loi: e };
  }
};

/** Kiểm tra các muối của hệ: { loi, canhBao, M: { A, B, W } } (M là null nếu bộ nguyên tử khối còn thiếu). */
export function phanTichHe(he, bo) {
  const loi = [];
  const canhBao = [];
  const M = { A: null, B: null, W: khoiLuongMol('H2O', bo) };
  for (const [k, ct] of laHai(he) ? [['A', he.muoiA]] : [['A', he.muoiA], ['B', he.muoiB]]) {
    const ten = laHai(he) ? 'Muối' : `Muối ${k}`;
    const p = thu(() => phanTich(ct));
    if (p.loi) loi.push(`${ten}: ${p.loi.message}`);
    else if (p.kq.phan.some((x) => x.goc === 'H2O')) loi.push(`${ten}: nhập muối khan, vd MgSO4. Hydrat ghi ở cột pha rắn`);
    else M[k] = thu(() => khoiLuongMol(ct, bo)).kq || null;
  }
  if (!loi.length && !laHai(he)) {
    if (khoaChat(he.muoiA) === khoaChat(he.muoiB)) loi.push('Hai muối đang trùng nhau');
    else if (ionChung(he.muoiA, he.muoiB) === null) {
      loi.push(`${hienCongThuc(he.muoiA)} và ${hienCongThuc(he.muoiB)} không có ion chung, cùng với nước là hệ 4 cấu tử nên app không vẽ`);
    }
  }
  return { loi, canhBao, M };
}

/** Thành phần % khối lượng của chất rắn theo A, B, nước (PhanSo). Hệ 2 cấu tử thì B = 0. */
export function thanhPhanRan(congThuc, he, bo) {
  const ds = cauTu(he);
  const mol = khaiTrien(congThuc, ds);
  if (!mol) throw new Error(`${hienCongThuc(congThuc)} không tạo được từ ${ds.slice(0, -1).map(hienCongThuc).join(', ')} và nước`);
  const co = mol.filter((n) => !n.laKhong()).length;
  // Chất nguyên chất thì không cần nguyên tử khối.
  const m = mol.map((n, i) => (n.laKhong() ? n : co === 1 ? PhanSo.MOT : n.nhan(khoiLuongMol(ds[i], bo))));
  const tong = m.reduce((t, x) => t.cong(x));
  const pt = m.map((x) => x.nhan(100).chia(tong));
  return { A: pt[0], B: laHai(he) ? PhanSo.KHONG : pt[1], W: pt[pt.length - 1] };
}

/** kyHieu: chữ ghi trên giản đồ, là tên người dùng đặt cho hydrat và muối kép, không có thì là công thức. */
export function moTaRan(khoa, congThuc, he, bo) {
  const tp = thanhPhanRan(congThuc, he, bo);
  const tenDat = he.phaRan[khoa]?.ten;
  return {
    khoa, congThuc, tp, a: tp.A.so(), b: tp.B.so(),
    ten: tenDat || tenKhoang(congThuc), kyHieu: (!khoaMuoi(he).includes(khoa) && tenDat) || hienCongThuc(congThuc),
    tenHoaHoc: tenChat(congThuc), mau: mauPha(he, khoa),
  };
}

function kiemTraDong(d, so, { he, bang, bo, M, ran, ten }) {
  const kq = { so, loi: [], canhBao: [], trong: false, tp: null, pha: [] };
  const a = docSo(d.a);
  const b = docSo(d.b);
  if (a.trong && b.trong && !String(d.pha ?? '').trim()) return { ...kq, trong: true };
  const don = bang.donVi === 'pt' ? '%' : '';
  for (const [x, k] of [[a, 'A'], [b, 'B']]) {
    if (x.trong) kq.loi.push(`Chưa nhập ${don}${ten[k]}, nếu không có thì gõ 0`);
    else if (x.loi) kq.loi.push(x.loi);
    else if (Number(x.giaTri) < 0) kq.loi.push(`${don}${ten[k]} không thể âm`);
  }
  if (!kq.loi.length) {
    const tong = PhanSo.tao(a.giaTri).cong(b.giaTri);
    if (tong.laKhong()) kq.loi.push('Cả hai muối đều bằng 0, dòng này chỉ là nước');
    else if (bang.donVi === 'pt' && tong.soVoi(100) >= 0) {
      kq.loi.push(`Tổng %${ten.A} + %${ten.B} = ${vietSo(tong, 2)}, ${tong.soVoi(100) ? 'quá 100' : 'không còn nước nên không phải dung dịch'}`);
    } else if (bang.donVi === 'mol1000' && (!M.A || !M.B)) {
      kq.loi.push(`Bộ "${bo.ten}" thiếu nguyên tử khối nên chưa đổi được từ mol sang %`);
    } else kq.tp = sangPhanTram(a.giaTri, b.giaTri, bang.donVi, M);
  }
  const { pha, loi } = docPhaRan(d.pha, he.phaRan);
  kq.loi.push(...loi);
  if (!pha.length && !loi.length) kq.loi.push('Chưa ghi pha rắn nằm cân bằng với dung dịch');
  if (pha.length > 2) kq.loi.push('Ở một nhiệt độ, dung dịch chỉ nằm cân bằng với tối đa 2 pha rắn');
  for (const p of pha) {
    if (!ran.has(p.khoa)) {
      const r = thu(() => moTaRan(p.khoa, p.congThuc, he, bo));
      if (r.loi) {
        kq.loi.push(r.loi.message);
        continue;
      }
      ran.set(p.khoa, r.kq);
    }
    const r = ran.get(p.khoa);
    if (!kq.tp) continue;
    for (const k of ['A', 'B']) {
      if (kq.tp[k].laKhong() && !r.tp[k].laKhong()) {
        kq.loi.push(`Dung dịch không có ${ten[k]} thì không thể nằm cân bằng với ${hienCongThuc(p.congThuc)}`);
      }
    }
  }
  kq.pha = pha.map((p) => p.khoa);
  if (kq.tp) Object.assign(kq, { a: kq.tp.A.so(), b: kq.tp.B.so() });
  return kq;
}

const soDong = (...d) => `dòng ${d.map((x) => x.so).sort((p, q) => p - q).join(' và ')}`;

function canhBaoHinh(dn, ran, ten) {
  const kq = [];
  const viet = (ds) => ds.map((k) => hienCongThuc(ran.get(k).congThuc)).join(' + ');
  const muoi = dn.diem.filter((d) => d.pha.some((k) => k !== KHOA_NUOC));
  if (muoi.length && !dn.chamA) kq.push(`Thiếu dòng %${ten.B} = 0 (độ tan của ${ten.A} trong nước), phần sát cạnh ${ten.A}–H₂O chưa vẽ được`);
  if (muoi.length && !dn.chamB) kq.push(`Thiếu dòng %${ten.A} = 0 (độ tan của ${ten.B} trong nước), phần sát cạnh ${ten.B}–H₂O chưa vẽ được`);
  for (const { truoc, sau, chung } of dn.dut) {
    kq.push(chung.length
      ? `${soDong(truoc, sau)} cùng ghi hai pha rắn giống nhau, không biết nối theo pha nào`
      : `Thiếu điểm hai pha rắn cùng bão hòa giữa ${viet(truoc.pha)} và ${viet(sau.pha)} (${soDong(truoc, sau)}), đoạn này để trống`);
  }
  for (const { nhanh, i } of doanBiLat(dn, ran)) {
    kq.push(`Đường bão hòa ${viet([nhanh.pha])} bị gấp ngược ở ${soDong(nhanh.diem[i], nhanh.diem[i + 1])}, xem lại số`);
  }
  const dem = new Map();
  for (const n of dn.nhanh) dem.set(n.pha, (dem.get(n.pha) || 0) + 1);
  for (const [k, n] of dem) if (n > 1) kq.push(`${viet([k])} nằm ở ${n} đoạn rời nhau, xem lại cột pha rắn`);
  return kq;
}

/**
 * Kiểm tra cả bảng. Trả về { nhietDo, dong: [kết quả từng dòng], loi, canhBao, ran, M, dangNhiet }.
 * loi/canhBao đã gộp cả lỗi từng dòng (kèm số dòng). dangNhiet là null khi còn lỗi.
 */
export function kiemTraBang(he, bang, bo) {
  const { loi, canhBao, M } = phanTichHe(he, bo);
  const ten = { A: hienCongThuc(he.muoiA), B: hienCongThuc(he.muoiB) };
  const ran = new Map();
  const t = docSo(bang.nhietDo);
  if (t.trong) loi.push('Chưa nhập nhiệt độ');
  else if (t.loi) loi.push(`Nhiệt độ: ${t.loi}`);
  else {
    const so = Number(t.giaTri);
    if (so < -273.15) loi.push('Nhiệt độ thấp hơn −273,15 °C');
    else if (so < -60 || so > 350) canhBao.push(`Nhiệt độ ${vietNhietDo(bang.nhietDo)} hơi lạ với dung dịch muối, xem lại`);
    if (he.bang.some((x) => x.id !== bang.id && soNhietDo(x.nhietDo) === so)) loi.push(`Hệ này đã có một bảng khác ở ${vietNhietDo(bang.nhietDo)}`);
  }
  const heHong = loi.some((l) => /^Muối|trùng nhau|ion chung/.test(l));
  const dong = heHong ? [] : bang.dong.map((d, i) => kiemTraDong(d, i + 1, { he, bang, bo, M, ran, ten }));
  for (const d of dong) {
    loi.push(...d.loi.map((l) => `Dòng ${d.so}: ${l}`));
    canhBao.push(...d.canhBao.map((l) => `Dòng ${d.so}: ${l}`));
  }
  const co = dong.filter((d) => !d.trong);
  for (let i = 0; i < co.length; i++) {
    for (let j = i + 1; j < co.length; j++) {
      if (co[i].tp && co[j].tp && co[i].a === co[j].a && co[i].b === co[j].b) canhBao.push(`${soDong(co[i], co[j])} có cùng thành phần`);
      else if (co[i].tp && co[j].tp && phanB(co[i]) === phanB(co[j]) && (co[i].a === 0 || co[i].b === 0)
        && !co[i].pha.includes(KHOA_NUOC) && !co[j].pha.includes(KHOA_NUOC)) {
        canhBao.push(`${soDong(co[i], co[j])} cùng là độ tan của một muối trong nước nhưng số khác nhau`);
      }
    }
  }
  if (!heHong && !co.length) loi.push('Bảng chưa có dòng nào');
  let dangNhiet = null;
  if (!loi.length) {
    dangNhiet = dungDangNhiet(co, ran);
    canhBao.push(...canhBaoHinh(dangNhiet, ran, ten).map((c) => c[0].toUpperCase() + c.slice(1)));
  }
  if (!String(bang.nguon ?? '').trim()) canhBao.push('Chưa ghi nguồn số liệu');
  return { nhietDo: t.giaTri ?? null, dong, loi, canhBao, ran, M, dangNhiet };
}
