// Dạng 25 cho hệ có muối kép chen giữa (không dựng được khuôn hai muối đơn): tách hai muối bằng hai nhiệt độ.
// Ở nhiệt độ cao: muối X kết tinh riêng được cạnh muối kép D; muối kép D nằm giữa X và hydrat của muối Y.
// Sơ đồ: (1) trộn nguyên liệu với hai nước cái quay về, bay hơi nóng, lọc muối kép D;
// (2) pha loãng nước lọc; (3) làm lạnh, hydrat của Y kết tinh; (4) thêm nước vào D, muối X ở lại; (5) nung hydrat.
import { PhanSo } from './phan-so.js';
import { vietNguyen } from './lam-tron.js';
import { KHOA_NUOC } from './vung.js';
import { chiSo } from './bai-chung.js';
import { kiemLuong } from './bai-2ct.js';
import { kiemCheo } from './kiem-cheo.js';
import { gop, namBuoc, phanDonBay } from './nam-buoc.js';
import { tp3 } from './duong-3ct.js';
import { donBay3, giao3, kiemTp3, NUOC3, taoBoi3, viTri3, vietTp } from './bai-3ct.js';
import { CAU_TU, giaiSoDo } from './so-do.js';

const KHONG = PhanSo.KHONG;
const TRAM = PhanSo.TRAM;

export const DANG_RA = [['khan', 'Nung hoặc sấy về muối khan'], ['hydrat', 'Giữ tinh thể ngậm nước']];
export const BAT_DAU = [['ca-vong', 'Cân bằng cả vòng'], ['bay-hoi', 'Bay hơi và lọc nóng'], ['pha-loang', 'Pha loãng nước lọc'],
  ['ket-tinh', 'Làm lạnh kết tinh'], ['tach', 'Thêm nước vào muối kép']];

const chiCo = (tp, k) => !tp[k].laKhong() && tp[k === 'A' ? 'B' : 'A'].laKhong();
const kep = (tp) => !tp.A.laKhong() && !tp.B.laKhong();
/** Điểm bão hòa cùng lúc hai chất rắn thỏa dk1, dk2: { e, k1, k2 }. */
function diemCua(x, dk1, dk2) {
  for (const e of x.dn.haiPha) {
    const ds = e.pha.filter((p) => p !== KHOA_NUOC && x.ran.has(p));
    if (ds.length !== 2) continue;
    for (const [k1, k2] of [ds, [...ds].reverse()]) if (dk1(x.ran.get(k1).tp) && dk2(x.ran.get(k2).tp)) return { e, k1, k2 };
  }
  return null;
}
const truongHai = (e, khoa, ran) => ({ luc: null, loai: 'L1', vung: null, pha: [
  { loai: 'L', tp: e.tp, tan: { tp: e.tp, p: e, q: e } }, { loai: 'R', khoa, tp: ran.get(khoa).tp }] });
/** Điểm chia đoạn UV ở đâu: 0 tại U, 1 tại V. */
function viTriDoan(P, U, V) {
  const j = CAU_TU.reduce((a, b) => (V[b].tru(U[b]).triTuyetDoi().soVoi(V[a].tru(U[a]).triTuyetDoi()) > 0 ? b : a));
  return P[j].tru(U[j]).chia(V[j].tru(U[j]));
}
const trong = (u) => u.soVoi(0) > 0 && u.soVoi(1) < 0;

/** Dựng các điểm của sơ đồ với muối kết tinh riêng ở nhiệt độ cao là muối k. Trả về { diem } hoặc { ly }. */
function dungDiem(cN, cL, k) {
  const j = k === 'A' ? 'B' : 'A';
  const ten = cL.ten;
  const hP = diemCua(cN, (t) => chiCo(t, k), kep);
  if (!hP) return { bo: true };
  const D = hP.k2;
  const hE = diemCua(cN, (t) => chiCo(t, j), (t) => kep(t));
  if (!hE || hE.k2 !== D) return { ly: `Bảng ${cN.T} không có điểm bão hòa cùng lúc ${cN.goi(D)} và một chất chỉ chứa ${ten[j]}, nên không lọc riêng được muối kép.` };
  const lE = diemCua(cL, (t) => chiCo(t, j), () => true);
  if (!lE) return { ly: `Bảng ${cL.T} không có điểm bất biến nào có chất kết tinh chỉ chứa ${ten[j]}, nên không thu được ${ten[j]} khi làm lạnh.` };
  const X = cN.ran.get(hP.k1).tp;
  const H = cL.ran.get(lE.k1).tp;
  const [Ph, Eh, El, Dtp] = [hP.e.tp, hE.e.tp, lE.e.tp, cN.ran.get(D).tp];
  const kyEh = `E${chiSo(vietNguyen(cN.lop.nhietDo))}`;
  const kyEl = `E${chiSo(vietNguyen(cL.lop.nhietDo))}`;
  const kyP = `P${chiSo(vietNguyen(cN.lop.nhietDo))}`;
  const gZ = giao3(cL, [`Đường từ đỉnh H₂O qua ${kyEh}`, NUOC3, Eh], [`Đường nối ${cL.goi(lE.k1)} với ${kyEl}`, H, El], 'Z');
  if (!gZ || !trong(viTriDoan(gZ.tp, H, El)) || gZ.tp.W.soVoi(Eh.W) <= 0) {
    return { ly: `Ở ${cL.T}, pha loãng nước lọc ${kyEh} (${vietTp(cN, Eh, true)}) không tới được đoạn nối ${cL.goi(lE.k1)} với ${kyEl}: làm lạnh không cho riêng chất chứa ${ten[j]}.` };
  }
  const gN = giao3(cN, [`Đường từ đỉnh H₂O tới ${cN.goi(D)}`, NUOC3, Dtp], [`Đường nối ${cN.goi(hP.k1)} với ${kyP}`, X, Ph], 'N₃');
  if (!gN || !trong(viTriDoan(gN.tp, X, Ph)) || gN.tp.W.soVoi(Dtp.W) <= 0) {
    return { ly: `Ở ${cN.T}, thêm nước vào ${cN.goi(D)} không tới được đoạn nối ${cN.goi(hP.k1)} với ${kyP}: không tách được ${ten[k]} từ muối kép bằng nước.` };
  }
  return { diem: { k, j, khoaX: hP.k1, khoaD: D, khoaH: lE.k1, X, D: Dtp, H, Ph, Eh, El, Z: gZ.tp, N3: gN.tp, gZ, gN, hP, hE, lE, kyEh, kyEl, kyP } };
}

/** Trả về kết quả bài, hoặc null nếu hệ này không có muối kép để dựng sơ đồ (khi đó dùng lý do của khuôn hai muối đơn). */
export function chuTrinhKep(c0, { m, a, b, ran, dangRa = 'khan', batDau = 'ca-vong' }, deBai) {
  if (c0.du.lop.length < 2) return null;
  const [cN, cL] = c0.du.lop.map((_, i) => taoBoi3(c0.du, i, c0.tuy)).sort((x, y) => Number(y.lop.nhietDo) - Number(x.lop.nhietDo));
  const F = tp3(a, b);
  const chon = cN.ran.get(ran) || cL.ran.get(ran);
  const thuTu = chon && chiCo(chon.tp, 'B') ? ['B', 'A'] : ['A', 'B'];
  const thu = thuTu.map((k) => dungDiem(cN, cL, k));
  const kd = (...ly) => ({ de: deBai, khongDuoc: ly });
  const p = thu.find((x) => x.diem)?.diem;
  if (!p) {
    const ly = thu.find((x) => x.ly)?.ly;
    return ly ? kd('Hệ này có muối kép nằm giữa hai muối.', ly) : null;
  }
  const loi = [kiemLuong(m, 'Lượng nguyên liệu'), kiemTp3(c0, a, b, 'Nguyên liệu')].filter(Boolean);
  if (loi.length) return kd(...loi);
  const { so, dv, ten } = cL;
  const { viet, gon, lam } = so;
  const { k, j, kyEh, kyEl, kyP } = p;
  if (F.A.laKhong() || F.B.laKhong()) return kd('Nguyên liệu phải có cả hai muối.');
  const tenX = cN.goi(p.khoaX);
  const tenD = cN.goi(p.khoaD);
  const tenH = cL.goi(p.khoaH);
  const Ykhan = j === 'A' ? tp3(TRAM, KHONG) : tp3(KHONG, TRAM);
  const nung = dangRa !== 'hydrat' && !p.H.W.laKhong();
  const tenKhan = `${ten[j]} khan`;

  const dong = {
    F: { tp: F, ten: 'Nguyên liệu F' }, [kyEl]: { tp: p.El, ten: `Nước cái ${kyEl} quay về` }, [kyP]: { tp: p.Ph, ten: `Nước cái ${kyP} quay về` },
    W1: { tp: NUOC3, ten: 'Nước bay hơi' }, D: { tp: p.D, ten: tenD }, [kyEh]: { tp: p.Eh, ten: `Nước lọc nóng ${kyEh}` },
    W2: { tp: NUOC3, ten: 'Nước pha loãng' }, Z: { tp: p.Z, ten: 'Dung dịch Z' }, H: { tp: p.H, ten: tenH },
    W3: { tp: NUOC3, ten: 'Nước thêm vào muối kép' }, 'N₃': { tp: p.N3, ten: 'Hỗn hợp N₃' }, X: { tp: p.X, ten: tenX },
    ...(nung ? { Y: { tp: Ykhan, ten: tenKhan }, W4: { tp: NUOC3, ten: 'Nước thoát khi nung' } } : {}),
  };
  const KHOI = {
    'bay-hoi': { ten: `Bay hơi và lọc nóng ở ${cN.T}`, vao: ['F', kyEl, kyP], ra: ['W1', 'D', kyEh] },
    'pha-loang': { ten: 'Pha loãng nước lọc', vao: [kyEh, 'W2'], ra: ['Z'] },
    'ket-tinh': { ten: `Làm lạnh kết tinh ở ${cL.T}`, vao: ['Z'], ra: ['H', kyEl] },
    tach: { ten: `Thêm nước vào muối kép ở ${cN.T}, lọc, sấy`, vao: ['D', 'W3'], ra: ['N₃'] },
    'tach-loc': { ten: `Chia N₃ thành ${tenX} và nước cái`, vao: ['N₃'], ra: ['X', kyP] },
    ...(nung ? { nung: { ten: 'Nung về muối khan', vao: ['H'], ra: ['Y', 'W4'] } } : {}),
  };
  const vong = ['bay-hoi', 'pha-loang', 'ket-tinh', 'tach', 'tach-loc', ...(nung ? ['nung'] : [])];
  const i0 = Math.max(0, vong.indexOf(batDau));
  const thuTuKhoi = [...vong.slice(i0), ...vong.slice(0, i0)];
  const khoi = thuTuKhoi.map((x) => KHOI[x]);
  const giai = giaiSoDo({ dong, khoi, biet: { F: m }, lam });
  if (giai.thieu) return kd('Các phương trình cân bằng của sơ đồ không đủ để tìm hết các dòng.');
  const v = (ma) => giai.m.get(ma);
  // Nước bay hơi hay nước thêm mà âm thì đổi chiều; dòng chất khác âm thì sơ đồ không chạy được.
  const am = Object.keys(dong).filter((ma) => !/^W/.test(ma) && v(ma).soVoi(0) < 0);
  if (am.length) return kd(`Giải cân bằng ra lượng âm ở ${am.map((ma) => dong[ma].ten).join(', ')}: với nguyên liệu này sơ đồ không chạy được (tỉ lệ ${ten.A} : ${ten.B} không phù hợp).`);
  const abs = (x) => x.triTuyetDoi();

  const mX = v('X');
  const mH = v('H');
  const mYk = lam(mH.nhan(p.H[j]).chia(100));
  const nuocKT = lam(mH.tru(mYk));
  const thuHoi = (tp, mm, x) => lam(mm.nhan(tp[x]).nhan(100).chia(m.nhan(F[x])));
  const [Hk, Hj] = [thuHoi(p.X, mX, k), thuHoi(p.H, mH, j)];
  const W1 = v('W1');
  const ketQua = [
    `Mỗi lượt ${gon(m)} ${dv} nguyên liệu: thu ${viet(mX)} ${dv} ${tenX} (đã sấy) và ${nung ? `${viet(v('Y'))} ${dv} ${tenKhan}` : `${viet(mH)} ${dv} ${tenH}`}.`,
    p.H.W.laKhong() ? `${tenH} không ngậm nước.`
      : `${tenH}: ${viet(mH)} ${dv}, tương đương ${viet(mYk)} ${dv} ${tenKhan} và ${viet(nuocKT)} ${dv} nước kết tinh (quy đổi theo khối lượng mol của bộ nguyên tử khối đang chọn).`,
    `Độ tinh khiết: ${tenX} và ${nung ? tenKhan : tenH} đều 100 % (giả thiết tinh thể sạch, khô). Thu hồi ${viet(Hk)} % ${ten[k]}, ${viet(Hj)} % ${ten[j]}.`,
    `Dòng quay vòng: nước cái ${kyEl} ${viet(v(kyEl))} ${dv}, nước cái ${kyP} ${viet(v(kyP))} ${dv}. Lọc nóng được ${viet(v('D'))} ${dv} ${tenD} và ${viet(v(kyEh))} ${dv} ${kyEh}.`,
    `${W1.soVoi(0) < 0 ? `Thêm ${viet(abs(W1))}` : `Bay hơi ${viet(W1)}`} ${dv} nước ở ${cN.T}; thêm ${viet(v('W2'))} ${dv} nước vào ${kyEh} (tới Z) và ${viet(v('W3'))} ${dv} nước vào muối kép.`,
  ];

  // Lời giải: cân bằng từng thiết bị theo thứ tự bắt đầu từ chỗ người dùng chọn.
  const soHang = (ma, x) => {
    const q = dong[ma].tp[x];
    return q.laKhong() ? null : q.soVoi(100) === 0 ? `m_{${ma}}` : `${viet(q)} % × m_{${ma}}`;
  };
  const chat = { A: ten.A, B: ten.B, W: 'H₂O' };
  const veKhoi = (u) => CAU_TU.map((x) => {
    const [vao, ra] = [u.vao, u.ra].map((ds) => ds.map((ma) => soHang(ma, x)).filter(Boolean).join(' + ') || '0');
    return `${chat[x]}: ${vao} = ${ra}`;
  });
  const caVong = `Cả vòng: ${tenX} mang toàn bộ ${ten[k]} ra, ${tenH} mang toàn bộ ${ten[j]} ra.`;
  const dongCaVong = [`m_{X} = ${gon(m)} × ${gon(F[k])} % / ${viet(p.X[k])} % = ${viet(mX)} ${dv}`,
    `m_{H} = ${gon(m)} × ${gon(F[j])} % / ${viet(p.H[j])} % = ${viet(mH)} ${dv}`];
  const b4 = gop(
    { giai: [`Đặt ẩn là khối lượng các dòng (m_{F} = ${gon(m)} ${dv} đã biết; X là ${tenX}, H là ${tenH}). Mỗi thiết bị: mỗi chất vào bao nhiêu ra bấy nhiêu.`] },
    batDau === 'ca-vong' && { giai: [caVong], dong: dongCaVong },
    ...khoi.map((u) => ({ giai: [`${u.ten}:`], dong: veKhoi(u) })),
    { giai: ['Giải cả hệ bằng khử Gauss (giải thẳng, không phải lặp):'],
      dong: giai.an.map((ma) => `m_{${ma}} = ${viet(v(ma))} ${dv}${v(ma).soVoi(0) < 0 ? ' (âm: ngược chiều)' : ''}`) },
  );

  const N1 = (() => {
    const [mD, mE] = [v('D'), v(kyEh)];
    const t = (x) => lam(mD.nhan(p.D[x]).cong(mE.nhan(p.Eh[x])).chia(mD.cong(mE)));
    return { tp: tp3(t('A'), t('B')), m: mD.cong(mE) };
  })();
  const levers = [
    { x: donBay3(cN, truongHai(p.hE.e, p.khoaD, cN.ran), N1.tp, N1.m, `Lọc nóng ở ${cN.T}`), cx: cN, ky: `N₁ (${cN.T})`, M: N1.tp, mm: N1.m },
    { x: donBay3(cL, truongHai(p.lE.e, p.khoaH, cL.ran), p.Z, v('Z'), `Làm lạnh ở ${cL.T}`), cx: cL, ky: `Z (${cL.T})`, M: p.Z, mm: v('Z') },
    { x: donBay3(cN, truongHai(p.hP.e, p.khoaX, cN.ran), p.N3, v('N₃'), `Tách muối kép ở ${cN.T}`), cx: cN, ky: `N₃ (${cN.T})`, M: p.N3, mm: v('N₃') },
  ].map((o) => ({ ...o, x: { ...o.x, lop: o.cx.i } }));
  const b4don = gop(b4, { giai: ['Thử lại ba chỗ tách pha bằng quy tắc đòn bẩy:'] }, ...levers.map((o) => phanDonBay(o.cx, o.x, o.ky)));

  const cheo = kiemCheo(cL,
    { ten: 'Cả vòng: nguyên liệu vào, sản phẩm và nước ra', an: [{ ky: 'x', ten: `lượng ${tenX}`, donBay: mX }, { ky: 'y', ten: `lượng ${tenH}`, donBay: mH },
      { ky: 'z', ten: 'lượng nước ra khỏi vòng (bay hơi trừ nước thêm)', donBay: lam(W1.tru(v('W2')).tru(v('W3'))) }],
    dong: [{ m, tp: F, vao: true }, { ky: 'x', tp: p.X }, { ky: 'y', tp: p.H }, { ky: 'z', tp: NUOC3 }] },
    ...levers.map((o) => o.x.kq?.pha && ({ ten: o.x.ten, an: o.x.kq.pha.map((q) => ({ ky: q.ky, ten: q.loai === 'L' ? 'lượng dung dịch' : 'lượng tinh thể', donBay: q.m })),
      dong: [{ m: o.mm, tp: o.M, vao: true }, ...o.x.kq.pha.map((q) => ({ ky: q.ky, tp: q.tp, vao: false }))] })));
  const lonNhat = [...giai.sai, giai.caVong].flatMap((u) => CAU_TU.map((x) => abs(u[x]))).reduce((s, x) => (x.soVoi(s) > 0 ? x : s), KHONG);
  const bangSai = { ten: 'Sai số cân bằng của sơ đồ', giai: [`Khử Gauss giải thẳng cả hệ: số lần lặp 0, ${lonNhat.laKhong() ? 'hội tụ, không còn sai số' : `sai số lớn nhất ${viet(lonNhat)} ${dv} do làm tròn từng bước`}.`],
    dong: [], bang: { cot: ['Thiết bị (vào − ra)', `${ten.A}, ${dv}`, `${ten.B}, ${dv}`, `H₂O, ${dv}`],
      hang: [...giai.sai, { ten: 'Cả vòng', ...giai.caVong }].map((u) => [u.ten, ...CAU_TU.map((x) => viet(u[x]))]) } };

  const vtF = viTri3(cN, F, 'F');
  const b1 = { giai: [
    `Giữa ${ten.A} và ${ten.B} có muối kép ${tenD}, nên không lấy riêng được từng muối chỉ bằng một lần kết tinh: phải đi qua muối kép.`,
    ...vtF.giai, `Trên hình, bảng ${vietNguyen(c0.du.lop[0].nhietDo)} °C vẽ nét liền, bảng ${vietNguyen(c0.du.lop[1].nhietDo)} °C vẽ nét đứt.`,
    `${kyP}: bão hòa cả ${tenX} và ${tenD} ở ${cN.T}, ${vietTp(cN, p.Ph)}.`,
    `${kyEh}: bão hòa cả ${tenD} và ${cN.goi(p.hE.k1)} ở ${cN.T}, ${vietTp(cN, p.Eh)}.`,
    `${kyEl}: bão hòa cả ${tenH} và ${cL.goi(p.lE.k2)} ở ${cL.T}, ${vietTp(cL, p.El)}.`], phu: vtF.phu };
  const MO = {
    'bay-hoi': `Trộn F với hai nước cái ${kyEl}, ${kyP} rồi bay hơi ở ${cN.T}: điểm hệ rời đỉnh H₂O tới N₁ trên đoạn nối ${tenD} với ${kyEh}. Lọc được muối kép D và nước lọc ${kyEh}.`,
    'pha-loang': `Thêm nước vào ${kyEh}: điểm hệ đi về đỉnh H₂O, tới Z.`,
    'ket-tinh': `Làm lạnh Z tới ${cL.T}: ${tenH} kết tinh, nước cái ${kyEl} quay về đầu vòng.`,
    tach: `Thêm nước vào ${tenD}: điểm hệ đi từ điểm muối kép về đỉnh H₂O, tới N₃; ${tenX} ở lại dạng rắn, nước cái ${kyP} quay về đầu vòng.`,
    nung: `Nung ${tenH}: nước thoát ra, điểm đi tới đỉnh ${tenKhan}.`,
  };
  const b2 = { giai: thuTuKhoi.map((x) => MO[x]).filter(Boolean) };
  const b3 = { giai: [
    `Dừng pha loãng ở Z (${vietTp(cL, p.Z)}), trên đoạn nối ${tenH} với ${kyEl}: ít nước hơn nữa thì có thêm chất rắn thứ hai kết tinh lẫn vào ${tenH}.`,
    `Dừng thêm nước vào muối kép ở N₃ (${vietTp(cN, p.N3)}), trên đoạn nối ${tenX} với ${kyP}: muối kép tan hết, chỉ còn ${tenX} rắn.`],
  phu: [{ ten: 'Cách tìm Z', giai: [], dong: p.gZ.dong }, { ten: 'Cách tìm N₃', giai: [], dong: p.gN.dong }] };

  const hang = [['F'], [kyEl], [kyP], ['W1'], ['D'], [kyEh], ['W2'], ['Z'], ['H'], ['W3'], ['N₃'], ['X'], ...(nung ? [['Y'], ['W4']] : [])]
    .map(([ma]) => [ma.startsWith('W') ? 'H₂O' : ma, ...(ma.startsWith('W') ? ['', ''] : [viet(dong[ma].tp.A), viet(dong[ma].tp.B)]), viet(abs(v(ma))),
      ma === 'W1' && W1.soVoi(0) < 0 ? 'Nước thêm ở thiết bị bay hơi' : dong[ma].ten]);
  const diem = [{ ky: 'F', tp: F, vai: 'dau' }, { ky: kyEl, tp: p.El, vai: 'phu' }, { ky: kyP, tp: p.Ph, vai: 'phu' }, { ky: 'N₁', tp: N1.tp, vai: 'su-kien' },
    { ky: kyEh, tp: p.Eh, vai: 'su-kien' }, { ky: 'Z', tp: p.Z, vai: 'su-kien' }, { ky: 'D', tp: p.D, vai: 'tam' }, { ky: 'N₃', tp: p.N3, vai: 'su-kien' }, { ky: 'X', tp: p.X, vai: 'cuoi' }];
  return {
    de: deBai,
    ketQua,
    buoc: namBuoc(b1, b2, b3, b4don, { giai: ketQua }),
    kiemCheo: { ...cheo, buoc: [...cheo.buoc, bangSai] },
    dienBien: { cot: ['Dòng', `% ${ten.A}`, `% ${ten.B}`, `Lượng, ${dv}`, 'Ghi chú'], hang },
    hinh: { diem, mui: [[0, 3], [1, 3], [2, 3], [3, 4], [4, 5], [5, 1], [6, 7], [7, 2]] },
    donBay: levers.map((o) => o.x).filter((x) => x.kq),
    soDo: { m: giai.m, sai: giai.sai, caVong: giai.caVong, ma: { kyEl, kyEh, kyP } },
  };
}
