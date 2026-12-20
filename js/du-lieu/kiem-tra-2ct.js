// Kiểm tra số liệu hệ 2 cấu tử: gộp mọi bảng của hệ rồi dựng giản đồ nhiệt độ theo % muối.
// Còn lỗi thì không dựng, không bỏ dòng sai rồi vẽ tiếp.
import { PhanSo } from '../tinh/phan-so.js';
import { docSo, vietNguyen, vietSo } from '../tinh/lam-tron.js';
import { hienCongThuc } from '../tinh/cong-thuc.js';
import { sangPhanTram } from '../tinh/don-vi.js';
import { KHOA_NUOC } from '../tinh/vung.js';
import { dungGianDo2, mauThuan } from '../tinh/vung-2ct.js';
import { docPhaRan } from './doc-pha-ran.js';
import { vietNhietDo } from './he.js';
import { moTaRan, phanTichHe, thu } from './kiem-tra-bang.js';

const hoa = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function kiemTraDong(d, so, { he, bang, bo, M, ran, ten }) {
  const kq = { so, bangId: bang.id, loi: [], canhBao: [], trong: false, tp: null, t: null, pha: [] };
  const t = docSo(d.t);
  const a = docSo(d.a);
  if (t.trong && a.trong && !String(d.pha ?? '').trim()) return { ...kq, trong: true };
  if (t.trong) kq.loi.push('Chưa nhập nhiệt độ');
  else if (t.loi) kq.loi.push(`Nhiệt độ: ${t.loi}`);
  else {
    const T = Number(t.giaTri);
    if (T < -273.15) kq.loi.push('Nhiệt độ thấp hơn −273,15 °C');
    else {
      if (T < -90 || T > 900) kq.canhBao.push(`nhiệt độ ${vietNhietDo(d.t)} hơi lạ với dung dịch muối, xem lại`);
      Object.assign(kq, { t: PhanSo.tao(t.giaTri), T, chuT: t.giaTri });
    }
  }
  if (a.trong) kq.loi.push(`Chưa nhập độ tan của ${ten}, nước nguyên chất thì gõ 0`);
  else if (a.loi) kq.loi.push(a.loi);
  else if (Number(a.giaTri) < 0) kq.loi.push(`Độ tan của ${ten} không thể âm`);
  else if (bang.donVi === 'pt' && Number(a.giaTri) > 100) kq.loi.push(`%${ten} = ${vietNguyen(a.giaTri)}, quá 100`);
  else if (bang.donVi === 'mol1000' && !M.A) kq.loi.push(`Bộ "${bo.ten}" thiếu nguyên tử khối nên chưa đổi được từ mol sang %`);
  else kq.tp = sangPhanTram(a.giaTri, '0', bang.donVi, M);

  const { pha, loi } = docPhaRan(d.pha, he.phaRan);
  kq.loi.push(...loi);
  if (!pha.length && !loi.length) kq.loi.push('Chưa ghi pha rắn nằm cân bằng với dung dịch');
  if (pha.length > 2) kq.loi.push('Một dung dịch chỉ nằm cân bằng với tối đa 2 pha rắn');
  for (const p of pha) {
    if (ran.has(p.khoa)) continue;
    const r = thu(() => moTaRan(p.khoa, p.congThuc, he, bo));
    if (r.loi) kq.loi.push(r.loi.message);
    else ran.set(p.khoa, r.kq);
  }
  kq.pha = pha.map((p) => p.khoa);
  if (kq.tp && kq.pha.every((k) => ran.has(k))) {
    const coDa = kq.pha.includes(KHOA_NUOC);
    const khan = kq.pha.length === 1 && ran.get(kq.pha[0]).tp.W.laKhong();
    if (kq.tp.A.laKhong() && kq.pha.some((k) => k !== KHOA_NUOC)) kq.loi.push(`Nước nguyên chất không có ${ten} thì không thể nằm cân bằng với ${kq.pha.filter((k) => k !== KHOA_NUOC).map((k) => hienCongThuc(ran.get(k).congThuc)).join(', ')}`);
    else if (kq.tp.W.laKhong() && !khan) kq.loi.push('Không còn nước nên không phải dung dịch');
    if (coDa && kq.t && kq.T > 0) kq.loi.push('Trên 0 °C không có nước đá nằm cân bằng với dung dịch');
    if (coDa && kq.t && kq.tp.A.laKhong() && kq.T < 0) kq.loi.push(`Nước nguyên chất đông đặc ở 0 °C, dòng này lại ghi ${vietNhietDo(d.t)}`);
  }
  if (kq.tp) Object.assign(kq, { a: kq.tp.A.so(), b: 0 });
  return kq;
}

/**
 * Điểm nóng chảy của hydrat có đúng thành phần của hydrat đó. Số trong bảng đã làm tròn nên lệch vài phần trăm của 1 % vẫn là nó:
 * dòng nóng nhất nằm sát thành phần ấy được đặt về đúng thành phần.
 */
function datDiemNongChay(dong, ran) {
  for (const [k, r] of ran) {
    if (k === KHOA_NUOC || r.tp.W.laKhong()) continue;
    const sat = dong.filter((d) => d.pha.length === 1 && d.pha[0] === k && d.tp.A.tru(r.tp.A).triTuyetDoi().soVoi('0.05') <= 0);
    sat.sort((p, q) => q.t.soVoi(p.t)).slice(0, 1).forEach((d) => Object.assign(d, { tp: r.tp, a: r.a }));
  }
}

/** Gộp các dòng cùng nhiệt độ, cùng thành phần thành một điểm (bảng in hay tách điểm chuyển pha làm hai dòng). */
function gopDiem(dong) {
  const kq = new Map();
  for (const d of dong) {
    const khoa = `${d.t}|${d.tp.A}`;
    const co = kq.get(khoa);
    if (!co) kq.set(khoa, { t: d.t, T: d.T, chuT: d.chuT, tp: d.tp, a: d.a, b: 0, pha: [...d.pha], dong: [d] });
    else {
      co.dong.push(d);
      for (const k of d.pha) if (!co.pha.includes(k)) co.pha.push(k);
    }
  }
  return [...kq.values()];
}

/** Cách gọi một dòng, hoặc một điểm gộp từ nhiều dòng: "dòng 3"; hệ có nhiều bảng thì "dòng 3 bảng 2". */
export function cachGoiDong(he) {
  const nhieuBang = he.bang.filter((b) => b.dong.length).length > 1;
  const so = new Map(he.bang.map((b, i) => [b.id, i + 1]));
  return (d) => (d.dong || [d]).map((x) => (nhieuBang ? `dòng ${x.so} bảng ${so.get(x.bangId)}` : `dòng ${x.so}`)).join(', ');
}

/**
 * Kiểm tra cả hệ. Trả về { theoBang: Map(id bảng → { dong, loi, canhBao }), loi, canhBao (của cả hệ), ran, M, gd }.
 * gd là null khi còn lỗi ở bất cứ bảng nào, vì mọi bảng của hệ gộp chung một giản đồ.
 */
export function kiemTraHe2(he, bo) {
  const { loi, M } = phanTichHe(he, bo);
  const canhBao = [];
  const ran = new Map();
  const ten = hienCongThuc(he.muoiA);
  const heHong = loi.length > 0;
  const theoBang = new Map();
  for (const bang of he.bang) {
    const dong = heHong ? [] : bang.dong.map((d, i) => kiemTraDong(d, i + 1, { he, bang, bo, M, ran, ten }));
    theoBang.set(bang.id, {
      dong, loi: dong.flatMap((d) => d.loi.map((l) => `Dòng ${d.so}: ${l}`)), canhBao: dong.flatMap((d) => d.canhBao.map((l) => `Dòng ${d.so}: ${l}`)),
    });
  }
  const kq = { theoBang, loi, canhBao, ran, M, gd: null };
  const coLoi = [...theoBang.values()].some((b) => b.loi.length);
  const dong = [...theoBang.values()].flatMap((b) => b.dong.filter((d) => !d.trong));
  if (heHong || coLoi) return kq;
  if (!dong.length) {
    loi.push('Hệ chưa có dòng số liệu nào');
    return kq;
  }

  // ---- Từ đây mọi dòng đều đúng riêng lẻ, xét xem chúng có khớp nhau không.
  const noi = cachGoiDong(he);
  const pha = (k) => (k === KHOA_NUOC ? 'nước đá' : hienCongThuc(ran.get(k).congThuc));
  const nhiet = (d) => vietNhietDo(d.chuT);
  datDiemNongChay(dong, ran);
  const diem = gopDiem(dong);
  for (const d of diem) {
    if (d.pha.length > 2) loi.push(`${hoa(noi(d))}: cùng một dung dịch mà ghi tới ${d.pha.length} pha rắn, tối đa là 2`);
  }
  const cacPha = [...new Set(diem.flatMap((d) => d.pha))];
  for (const k of cacPha) {
    const x = ran.get(k).tp.A;
    const ds = diem.filter((d) => d.pha.includes(k));
    ds.forEach((p, i) => ds.slice(i + 1).forEach((q) => {
      const [bp, bq] = [p, q].map((d) => d.tp.A.soVoi(x));
      if (p.t.soVoi(q.t) === 0 && bp === bq) loi.push(`${hoa(noi(p))} và ${noi(q)} cùng là dung dịch bão hòa ${pha(k)} ở ${nhiet(p)} nhưng độ tan khác nhau, giữ lại một dòng`);
      else if (!bp && !bq) loi.push(`${hoa(noi(p))} và ${noi(q)} ghi hai nhiệt độ nóng chảy khác nhau cho ${pha(k)}, giữ lại một dòng`);
    }));
  }
  const hai = diem.filter((d) => d.pha.length === 2);
  hai.forEach((p, i) => hai.slice(i + 1).forEach((q) => {
    if (p.pha.every((k) => q.pha.includes(k))) loi.push(`${hoa(noi(p))} và ${noi(q)} cùng ghi ${p.pha.map(pha).join(' + ')} nhưng số khác nhau. Mỗi cặp chất rắn chỉ có một điểm như vậy, giữ lại một dòng`);
  }));
  if (new Set(diem.map((d) => d.T)).size < 2) loi.push('Cần số liệu ở ít nhất hai nhiệt độ mới vẽ được');
  if (loi.length) return kq;

  const gd = dungGianDo2(diem, ran);
  const goiY = 'Xem lại cột pha rắn và nhiệt độ. Nếu đây là số liệu của pha kém bền thì bỏ dòng này';
  for (const m of mauThuan(gd)) {
    const dau = `${hoa(noi(m.d))}: ở ${nhiet(m.d)}`;
    const p = m.d.pha.map(pha).join(' + ');
    if (m.loai === 'sau-chuyen') loi.push(`${dau} ghi ${pha(m.khoa)}, nhưng theo ${noi(m.bp.e)} thì ở ${nhiet(m.bp.e)} chất này đã đổi chỗ cho ${pha(m.kia)}. ${goiY}`);
    else if (m.loai === 'duoi-day') loi.push(`${dau} vẫn ghi có dung dịch, nhưng theo ${noi(m.bp.e)} thì từ ${nhiet(m.bp.e)} trở xuống chỉ còn ${m.bp.pha.map(pha).join(' và ')}. ${goiY}`);
    else loi.push(`${dau} dung dịch ${vietSo(m.d.tp.A, 2)} % nằm cân bằng với ${p} lại rơi vào vùng đã kết tinh ${pha(m.khoa)} theo các dòng khác. ${goiY}`);
  }
  if (loi.length) return kq;

  kq.gd = gd;
  for (const d of gd.dut) {
    const [i, j] = [d.khoaTruoc, d.khoaSau].map(pha);
    const cho = `(giữa ${noi(d.truoc)} và ${noi(d.sau)})`;
    canhBao.push(d.loai === 'nong-chay'
      ? `Thiếu điểm nóng chảy của ${i}, là dòng có đúng ${vietSo(ran.get(d.khoaTruoc).tp.A, 2)} % ${ten} ${cho}. Đoạn này để trống`
      : `Thiếu điểm ${d.loai === 'eutecti' ? 'eutecti' : 'chuyển pha'} giữa ${i} và ${j}, là dòng ghi cả hai pha rắn ${cho}. Đoạn này để trống`);
  }
  const da = gd.chat.find((c) => c.khoa === KHOA_NUOC);
  if (da && !da.nong) canhBao.push('Thiếu dòng nước nguyên chất (0 °C, 0 % muối, pha rắn nước đá) nên đoạn đầu đường nước đá để trống');
  if (!da && gd.khoang.day < 0) canhBao.push('Có số liệu dưới 0 °C nhưng chưa có đường nước đá, nên vùng dung dịch dưới 0 °C để trống');
  for (const c of gd.chat) {
    if (c.trai.length + c.phai.length === 1 && !gd.baPha.some((b) => b.pha.includes(c.khoa) && b.T === gd.khoang.dinh)) {
      canhBao.push(`${hoa(pha(c.khoa))} mới có một dòng nên chưa vẽ được đường bão hòa của nó`);
    }
    // Giữa hai dòng liền nhau độ tan thường đi một chiều; vọt hẳn ra ngoài thì dễ là gõ nhầm.
    for (const ds of [c.trai, c.phai]) {
      for (let i = 1; i + 1 < ds.length; i++) {
        const [p, d, q] = [ds[i - 1].a, ds[i].a, ds[i + 1].a];
        if (d > Math.max(p, q) + 3 || d < Math.min(p, q) - 3) canhBao.push(`${hoa(noi(ds[i]))}: độ tan vọt hẳn ra ngoài hai dòng bên cạnh, xem lại số`);
      }
    }
  }
  return kq;
}

/** Kết quả cho một bảng đang sửa, cùng dạng với kiemTraBang của hệ 3 cấu tử. */
export function kiemTraBang2(he, bang, bo) {
  const kq = kiemTraHe2(he, bo);
  const cua = kq.theoBang.get(bang.id) || { dong: [], loi: [], canhBao: [] };
  const khac = he.bang.flatMap((b, i) => (b !== bang && kq.theoBang.get(b.id)?.loi.length ? [`Bảng ${i + 1} còn ${kq.theoBang.get(b.id).loi.length} lỗi`] : []));
  const canhBao = [...cua.canhBao, ...kq.canhBao];
  // Thiếu nguồn không phải số liệu sai nên chỉ nhắc, không tính là cảnh báo.
  const nhac = String(bang.nguon ?? '').trim() ? [] : ['Chưa ghi nguồn số liệu'];
  return { dong: cua.dong, loi: [...kq.loi, ...cua.loi, ...khac], canhBao, nhac, ran: kq.ran, M: kq.M, gd: kq.gd };
}
