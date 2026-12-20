// Kiểm tra số liệu nhập và dựng giản đồ đẳng nhiệt. Còn lỗi thì không dựng, không bỏ dòng sai rồi vẽ tiếp.
import { PhanSo } from '../tinh/phan-so.js';
import { docSo, vietSo } from '../tinh/lam-tron.js';
import { hienCongThuc, khaiTrien, khoaChat, khoiLuongMol, phanTich } from '../tinh/cong-thuc.js';
import { ionChung, tenChat, tenKhoang } from '../tinh/ten-chat.js';
import { sangPhanTram } from '../tinh/don-vi.js';
import { doanBiLat, dungDangNhiet, KHOA_NUOC, phanB } from '../tinh/vung.js';
import { docPhaRan } from './doc-pha-ran.js';
import { cauTu, khoaMuoi, laHai, mauPha, soNhietDo, vietNhietDo } from './he.js';
import { doanDongRan, tachDong } from './chuyen-doi.js';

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

/**
 * kyHieu: chữ ghi trên giản đồ, là tên người dùng đặt cho hydrat và muối kép, không có thì là công thức.
 * ghiDe: thành phần { A, B, W } người dùng ghi ở bảng pha rắn, null thì tính từ công thức.
 */
export function moTaRan(khoa, congThuc, he, bo, ghiDe = null) {
  const tp = ghiDe || thanhPhanRan(congThuc, he, bo);
  const tenDat = he.phaRan[khoa]?.ten;
  return {
    khoa, congThuc, tp, a: tp.A.so(), b: tp.B.so(),
    ten: tenDat || tenKhoang(congThuc), kyHieu: (!khoaMuoi(he).includes(khoa) && tenDat) || hienCongThuc(congThuc),
    tenHoaHoc: tenChat(congThuc), mau: mauPha(he, khoa),
  };
}

/** Thành phần ghi tay lệch quá chừng này (theo %) so với thành phần tính từ công thức thì cảnh báo. */
export const LECH_CONG_THUC = 0.5;
export const TRANG_THAI = { ben: 'bền', thamChieu: 'chỉ tham chiếu' };
const lechTp = (p, q) => Math.max(Math.abs(p.A.so() - q.A.so()), Math.abs(p.B.so() - q.B.so()));

/**
 * Bảng pha rắn của một nhiệt độ (hệ 3 cấu tử): các dòng bang.ran người dùng ghi, rồi các pha có ở cột pha rắn của bảng điểm
 * dung dịch mà bang.ran chưa có (tính % từ công thức, trạng thái bền). phaDong: [{ khoa, congThuc }] đọc từ bảng điểm dung dịch.
 * Mỗi mục { so (số dòng trong bang.ran, 0 nếu tự có), ghi (dòng đã lưu | null), khoa, congThuc, tp, tpCongThuc, ghiDe, trangThai, loi, canhBao, trong? }.
 */
export function bangPhaRan(he, bang, bo, phaDong = []) {
  const ten = { A: hienCongThuc(he.muoiA), B: hienCongThuc(he.muoiB) };
  const ds = (bang.ran || []).map((r, i) => {
    const muc = { so: i + 1, ghi: r, khoa: null, congThuc: '', tp: null, tpCongThuc: null, ghiDe: false,
      trangThai: r.trangThai === 'thamChieu' ? 'thamChieu' : 'ben', loi: [], canhBao: [] };
    const a = docSo(r.a);
    const b = docSo(r.b);
    if (!String(r.pha ?? '').trim()) {
      if (a.trong && b.trong) muc.trong = true;
      else muc.loi.push('Chưa ghi pha rắn (công thức hoặc tên)');
      return muc;
    }
    const { pha, loi } = docPhaRan(r.pha, he.phaRan);
    muc.loi.push(...loi);
    if (pha.length > 1) muc.loi.push('Mỗi dòng của bảng pha rắn chỉ ghi một pha');
    if (loi.length || pha.length !== 1) return muc;
    Object.assign(muc, { khoa: pha[0].khoa, congThuc: pha[0].congThuc });
    const tinh = thu(() => thanhPhanRan(muc.congThuc, he, bo));
    if (tinh.loi) {
      muc.loi.push(tinh.loi.message);
      return muc;
    }
    muc.tp = muc.tpCongThuc = tinh.kq;
    if ((a.trong && b.trong) || muc.khoa === KHOA_NUOC) return muc;
    for (const [x, k] of [[a, 'A'], [b, 'B']]) {
      if (x.trong) muc.loi.push(`Chưa ghi %${ten[k]}: ghi cả hai số, hoặc để trống cả hai để app tính từ công thức`);
      else if (x.loi) muc.loi.push(x.loi);
      else if (Number(x.giaTri) < 0) muc.loi.push(`%${ten[k]} không thể âm`);
    }
    if (muc.loi.length) return muc;
    const [A, B] = [PhanSo.tao(a.giaTri), PhanSo.tao(b.giaTri)];
    if (A.cong(B).soVoi(100) > 0) {
      muc.loi.push(`Tổng %${ten.A} + %${ten.B} = ${vietSo(A.cong(B), 2)}, quá 100`);
      return muc;
    }
    Object.assign(muc, { tp: { A, B, W: PhanSo.TRAM.tru(A).tru(B) }, ghiDe: true });
    const lech = lechTp(muc.tp, muc.tpCongThuc);
    if (lech > LECH_CONG_THUC) {
      muc.canhBao.push(`Thành phần ghi tay lệch ${vietSo(lech, 2)} % so với thành phần tính từ công thức (${vietSo(muc.tpCongThuc.A, 2)} % ${ten.A}; ${vietSo(muc.tpCongThuc.B, 2)} % ${ten.B}), xem lại`);
    }
    return muc;
  });
  ds.forEach((m, i) => {
    if (m.khoa && ds.findIndex((x) => x.khoa === m.khoa) < i) m.loi.push(`${hienCongThuc(m.congThuc)} đã có ở dòng ${ds.findIndex((x) => x.khoa === m.khoa) + 1}`);
  });
  for (const p of phaDong) {
    if (ds.some((m) => m.khoa === p.khoa)) continue;
    const tinh = thu(() => thanhPhanRan(p.congThuc, he, bo));
    // Pha không tạo được từ các cấu tử thì lỗi đã báo ở dòng dung dịch ghi pha đó.
    if (!tinh.loi) ds.push({ so: 0, ghi: null, khoa: p.khoa, congThuc: p.congThuc, tp: tinh.kq, tpCongThuc: tinh.kq, ghiDe: false, trangThai: 'ben', loi: [], canhBao: [] });
  }
  return ds;
}

/** tatCa: Map khóa → chất rắn của bảng pha rắn (kể cả pha chỉ tham chiếu); ran: các pha được dùng để vẽ và tính. */
function kiemTraDong(d, so, { he, bang, bo, M, tatCa, ran, ten, dongRan }) {
  const kq = { so, loi: [], canhBao: [], trong: false, boQua: false, laRan: false, tp: null, pha: [] };
  // Dòng thật ra là thành phần pha rắn: đã đưa vào bảng pha rắn khi tính, không phải điểm dung dịch.
  if (dongRan.has(so - 1)) {
    const tp = sangPhanTram(docSo(d.a).giaTri, docSo(d.b).giaTri, bang.donVi, M);
    return { ...kq, boQua: true, laRan: true, tp };
  }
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
    if (!tatCa.has(p.khoa)) {
      const r = thu(() => moTaRan(p.khoa, p.congThuc, he, bo));
      kq.loi.push(r.loi ? r.loi.message : `${hienCongThuc(p.congThuc)}: bảng pha rắn còn lỗi ở pha này`);
      continue;
    }
    const r = tatCa.get(p.khoa);
    if (!ran.has(p.khoa) && !kq.boQua) {
      kq.boQua = true;
      kq.canhBao.push(`Cân bằng với ${r.ten || hienCongThuc(r.congThuc)}, pha đang để “${TRANG_THAI.thamChieu}”, nên dòng này không dùng để vẽ. Muốn dùng thì bật “Cho phép dùng pha giả bền” ở bảng pha rắn`);
    }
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
 * Kiểm tra cả bảng. Trả về { nhietDo, dong: [kết quả từng dòng], loi, canhBao, nhac, ran, thamChieu, dsRan, M, dangNhiet }.
 * loi/canhBao đã gộp cả lỗi từng dòng (kèm số dòng). nhac: điều nên ghi thêm nhưng không phải số liệu sai. dangNhiet là null khi còn lỗi.
 * ran: Map các pha dùng để vẽ và tính; thamChieu: pha "chỉ tham chiếu" chưa được phép dùng; dsRan: bảng pha rắn đầy đủ (bangPhaRan).
 */
export function kiemTraBang(he, bang, bo) {
  const { loi, canhBao, M } = phanTichHe(he, bo);
  const nhac = [];
  const ten = { A: hienCongThuc(he.muoiA), B: hienCongThuc(he.muoiB) };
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
  // Dòng gõ vào bảng điểm dung dịch mà số trùng công thức của chính pha rắn đó: một dung dịch bão hòa không thể có đúng thành phần này.
  // Khi tính thì coi là dòng pha rắn (không sửa dữ liệu), màn nhập báo cho người dùng và cho chuyển hẳn.
  const tuRan = heHong || laHai(he) ? [] : doanDongRan(he, bang, bo).filter((x) => x.chac);
  const dongRan = new Set(tuRan.map((x) => x.i));
  const xem = tuRan.length ? tachDong(he, { ...bang }, tuRan, bo) : bang;
  const dsRan = heHong ? [] : bangPhaRan(he, xem, bo, xem.dong.flatMap((d) => docPhaRan(d.pha, he.phaRan).pha));
  // Mục lấy từ dòng vừa nhận không nằm trong bang.ran đã lưu.
  for (const m of dsRan) if (m.ghi && !(bang.ran || []).includes(m.ghi)) Object.assign(m, { ghi: null, so: 0, tuDong: true });
  const tatCa = new Map();
  const ran = new Map();
  const thamChieu = [];
  for (const m of dsRan) {
    loi.push(...m.loi.map((l) => `Bảng pha rắn, dòng ${m.so}: ${l}`));
    canhBao.push(...m.canhBao.map((l) => `Bảng pha rắn, dòng ${m.so}: ${l}`));
    if (m.trong || m.loi.length || !m.tp) continue;
    const r = { ...moTaRan(m.khoa, m.congThuc, he, bo, m.tp), tpCongThuc: m.tpCongThuc, ghiDe: m.ghiDe, trangThai: m.trangThai };
    tatCa.set(m.khoa, r);
    if (m.trangThai === 'ben' || bang.giaBen) ran.set(m.khoa, r);
    else thamChieu.push(r);
  }
  const dong = heHong ? [] : bang.dong.map((d, i) => kiemTraDong(d, i + 1, { he, bang, bo, M, tatCa, ran, ten, dongRan }));
  for (const d of dong) {
    loi.push(...d.loi.map((l) => `Dòng ${d.so}: ${l}`));
    canhBao.push(...d.canhBao.map((l) => `Dòng ${d.so}: ${l}`));
  }
  const coGhi = dong.filter((d) => !d.trong);
  const co = coGhi.filter((d) => !d.boQua);
  for (let i = 0; i < co.length; i++) {
    for (let j = i + 1; j < co.length; j++) {
      if (co[i].tp && co[j].tp && co[i].a === co[j].a && co[i].b === co[j].b) canhBao.push(`${soDong(co[i], co[j])} có cùng thành phần`);
      else if (co[i].tp && co[j].tp && phanB(co[i]) === phanB(co[j]) && (co[i].a === 0 || co[i].b === 0)
        && !co[i].pha.includes(KHOA_NUOC) && !co[j].pha.includes(KHOA_NUOC)) {
        canhBao.push(`${soDong(co[i], co[j])} cùng là độ tan của một muối trong nước nhưng số khác nhau`);
      }
    }
  }
  if (!heHong && !coGhi.length) loi.push('Bảng chưa có dòng nào');
  else if (!heHong && !co.length) loi.push(`Mọi điểm dung dịch đều cân bằng với pha “${TRANG_THAI.thamChieu}”, chưa có gì để vẽ`);
  let dangNhiet = null;
  if (!loi.length) {
    dangNhiet = dungDangNhiet(co, ran);
    themDinhHinhThuc(dangNhiet, ran, he, bo);
    canhBao.push(...canhBaoHinh(dangNhiet, ran, ten).map((c) => c[0].toUpperCase() + c.slice(1)));
  }
  if (!String(bang.nguon ?? '').trim()) nhac.push('Chưa ghi nguồn số liệu');
  return { nhietDo: t.giaTri ?? null, dong, loi, canhBao, nhac, ran, thamChieu, dsRan, M, dangNhiet, tuRan };
}

/**
 * Đỉnh muối khan không có trong bảng nhưng cần để chia vùng toàn rắn: đỉnh hình thức. ran.get trả được thông tin của nó,
 * nhưng ran.has và duyệt ran không thấy, để nó không thành pha chọn được trong bài tập hay giản đồ.
 */
function themDinhHinhThuc(dn, ran, he, bo) {
  if (!dn.ranKho) return;
  const khoa = khoaMuoi(he);
  const hinhThuc = new Map();
  for (const v of dn.ranKho.tamGiac.flat()) {
    if (v.khoa) continue;
    v.khoa = khoa[v.ben === 'A' ? 0 : 1];
    if (!ran.has(v.khoa)) {
      hinhThuc.set(v.khoa, { ...moTaRan(v.khoa, v.ben === 'A' ? he.muoiA : he.muoiB, he, bo), hinhThuc: true });
    }
  }
  const lay = ran.get.bind(ran);
  ran.get = (k) => lay(k) ?? hinhThuc.get(k);
}
