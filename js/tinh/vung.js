// Dựng giản đồ đẳng nhiệt A – B – H2O từ các dòng của bảng độ tan: nhánh bão hòa, vùng, đường nối.
// Làm việc trên thành phần { a, b } = (%A, %B), nước ở gốc (0, 0), nên không phụ thuộc loại tam giác.
import { khoaChat } from './cong-thuc.js';
import { cheo, chieuLenDoan, dienTich, trongDaGiac } from './hinh-hoc.js';

export const KHOA_NUOC = khoaChat('H2O');
export const NUOC = { a: 0, b: 0 };
const xy = (p) => ({ x: p.a, y: p.b });

/** Tỉ lệ %B / (%A + %B): 0 trên cạnh A–H2O, 1 trên cạnh B–H2O. Dùng để xếp điểm dọc đường bão hòa. */
export const phanB = (p) => (p.a + p.b > 0 ? p.b / (p.a + p.b) : 0);

/** Nối các điểm liền nhau có chung một pha rắn thành từng nhánh; chỗ không có pha chung là chỗ đứt. */
function noiNhanh(diem, laPhaXet) {
  const nhanh = [];
  const dut = [];
  let cuoi = null;
  for (let i = 0; i + 1 < diem.length; i++) {
    const p = diem[i];
    const q = diem[i + 1];
    const chung = p.pha.filter((k) => laPhaXet(k) && q.pha.includes(k));
    if (chung.length !== 1) {
      dut.push({ truoc: p, sau: q, chung });
      cuoi = null;
    } else if (cuoi && cuoi.pha === chung[0]) {
      cuoi.diem.push(q);
    } else {
      cuoi = { pha: chung[0], diem: [p, q] };
      nhanh.push(cuoi);
    }
  }
  return { nhanh, dut };
}

/**
 * dong: [{ a, b, pha: [khóa, ...], so (số thứ tự dòng trong bảng) }], số liệu đã kiểm tra hợp lệ.
 * ran: Map khóa → { a, b } thành phần chất rắn.
 */
export function dungDangNhiet(dong, ran) {
  const theoGoc = (p, q) => phanB(p) - phanB(q);
  const diemMuoi = dong.filter((d) => d.pha.some((k) => k !== KHOA_NUOC)).sort(theoGoc);
  const diemBang = dong.filter((d) => d.pha.includes(KHOA_NUOC)).sort(theoGoc);
  const muoi = noiNhanh(diemMuoi, (k) => k !== KHOA_NUOC);
  const bang = noiNhanh(diemBang, (k) => k === KHOA_NUOC);
  const nhanh = [...bang.nhanh, ...muoi.nhanh];
  const haiPha = dong.filter((d) => d.pha.length === 2);

  const dau = diemMuoi[0];
  const cuoi = diemMuoi[diemMuoi.length - 1];
  const chamA = !!dau && dau.b === 0;
  const chamB = !!cuoi && cuoi.a === 0;
  const lienMach = diemMuoi.length > 1 && !muoi.dut.length;
  const kin = lienMach && chamA && chamB;

  const vung = [];
  // Vùng dung dịch chưa bão hòa
  if (diemBang.length) {
    if (lienMach && !bang.dut.length && diemBang.length > 1) {
      vung.push({ loai: 'L', pha: [], daGiac: [[...diemBang, ...[...diemMuoi].reverse()]] });
    }
  } else if (muoi.nhanh.length) {
    const manh = lienMach ? [[NUOC, ...diemMuoi]] : muoi.nhanh.map((n) => [NUOC, ...n.diem]);
    vung.push({ loai: 'L', pha: [], daGiac: manh });
  }
  // Một chất rắn + dung dịch
  for (const n of nhanh) vung.push({ loai: 'L1', pha: [n.pha], daGiac: [[ran.get(n.pha), ...n.diem]] });
  // Hai chất rắn + dung dịch
  for (const e of haiPha) vung.push({ loai: 'L2', pha: e.pha, e, daGiac: [[e, ran.get(e.pha[0]), ran.get(e.pha[1])]] });
  // Chỉ có chất rắn: phần còn lại sát cạnh A–B
  if (kin) {
    const day = [{ a: 100, b: 0 }, ...muoi.nhanh.map((n) => ran.get(n.pha)), { a: 0, b: 100 }];
    const dg = day.filter((p, i) => !i || p.a !== day[i - 1].a || p.b !== day[i - 1].b);
    if (dg.length > 2 && dienTich(dg.map(xy)) > 0.01) vung.push({ loai: 'R', pha: [], daGiac: [dg] });
  }
  const dem = new Map();
  for (const v of vung) {
    const goc = [v.loai, ...v.pha].join('+');
    const n = (dem.get(goc) || 0) + 1;
    dem.set(goc, n);
    v.khoa = n > 1 ? `${goc}#${n}` : goc;
  }

  // Đường nối điểm hai pha rắn với từng chất rắn, và giữa hai chất rắn
  const noi = [];
  const tam = (p) => p.a > 0 && p.b > 0 && p.a + p.b < 100 - 1e-9;
  for (const e of haiPha) {
    const [r1, r2] = e.pha.map((k) => ran.get(k));
    noi.push({ loai: 'e-ran', e, pha: [e.pha[0]], tu: e, den: r1 }, { loai: 'e-ran', e, pha: [e.pha[1]], tu: e, den: r2 });
    const cungCanh = !tam(r1) && !tam(r2) && ((r1.b === 0 && r2.b === 0) || (r1.a === 0 && r2.a === 0)
      || (Math.abs(r1.a + r1.b - 100) < 1e-9 && Math.abs(r2.a + r2.b - 100) < 1e-9));
    if (!cungCanh) noi.push({ loai: 'ran-ran', e, pha: e.pha, tu: r1, den: r2 });
  }

  const ranKho = vung.some((v) => v.loai === 'R') ? chiaRanKho(muoi.nhanh.map((n) => n.pha), ran) : null;

  return { diem: [...diemBang.filter((d) => !diemMuoi.includes(d)), ...diemMuoi], haiPha, nhanh, vung, noi, ranKho,
    dut: [...bang.dut, ...muoi.dut], chamA, chamB, kin };
}

/**
 * Chia vùng toàn rắn thành các tam giác ba chất rắn, theo quy ước giáo trình: nối muối kép tới đỉnh muối B (và tới đỉnh A
 * nếu phía A có hydrat). Bảng độ tan không cho biết cân bằng rắn–rắn nên đây là quy ước, không phải số đo.
 * pha: khóa các nhánh muối theo thứ tự từ phía A sang phía B. Đỉnh muối khan không có trong bảng thì khoa = null, kiemTraBang điền sau.
 * Trả về { tamGiac: [[đỉnh, đỉnh, đỉnh]], chia: [[đỉnh, đỉnh]] } (chia là các đường nét đứt), tamGiac rỗng nếu không chia được.
 */
function chiaRanKho(pha, ran) {
  const chuoi = pha.filter((k, i) => k !== pha[i - 1]).map((khoa) => ({ khoa, a: ran.get(khoa).a, b: ran.get(khoa).b }));
  const gan = (x, y) => Math.abs(x - y) < 1e-9;
  const dinhA = chuoi.find((v) => gan(v.a, 100)) || { khoa: null, ben: 'A', a: 100, b: 0 };
  const dinhB = chuoi.find((v) => gan(v.b, 100)) || { khoa: null, ben: 'B', a: 0, b: 100 };
  const giua = chuoi.filter((v) => v !== dinhA && v !== dinhB);
  const phiaA = giua.find((v) => v.b === 0);
  const phiaB = giua.find((v) => v.a === 0);
  const kep = giua.filter((v) => v.a > 0 && v.b > 0);
  let tamGiac = [];
  if (kep.length) {
    const day = [dinhA, ...kep, ...(phiaB ? [phiaB] : [])];
    for (let i = 0; i + 1 < day.length; i++) tamGiac.push([day[i], day[i + 1], dinhB]);
    if (phiaA) tamGiac.push([dinhA, phiaA, kep[0]]);
  } else if (!(phiaA && phiaB) && (phiaA || phiaB)) {
    tamGiac = [[dinhA, phiaA || phiaB, dinhB]];
  }
  // Tam giác phải phủ đúng vùng toàn rắn, không thì không chia.
  tamGiac = tamGiac.filter((t) => dienTich(t.map(xy)) > 0.01);
  const vungR = [dinhA, ...chuoi.filter((v) => v !== dinhA && v !== dinhB), dinhB];
  const tong = tamGiac.reduce((s, t) => s + dienTich(t.map(xy)), 0);
  if (Math.abs(tong - dienTich(vungR.map(xy))) > 0.5) tamGiac = [];
  const canh = new Map();
  for (const t of tamGiac) {
    for (const [p, q] of [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]]) {
      const k = [`${p.a},${p.b}`, `${q.a},${q.b}`].sort().join(' ');
      canh.set(k, canh.has(k) ? { ...canh.get(k), hai: true } : { p, q });
    }
  }
  return { tamGiac, chia: [...canh.values()].filter((c) => c.hai).map((c) => [c.p, c.q]) };
}

/** Tam giác chất rắn chứa điểm p = { a, b } của vùng toàn rắn: các đỉnh có mặt (bỏ đỉnh mà p nằm trên cạnh đối diện), null nếu không có. */
export function chatRanTai(dn, p) {
  const q = xy(p);
  for (const t of dn.ranKho?.tamGiac || []) {
    const [x, y, z] = t.map(xy);
    const S = cheo(x, y, z);
    const w = [cheo(q, y, z) / S, cheo(x, q, z) / S, cheo(x, y, q) / S];
    if (w.every((v) => v >= -1e-6)) return t.filter((_, i) => w[i] > 1e-6);
  }
  return null;
}

/**
 * Điểm E bão hòa hai chất rắn r1, r2: viết E = α·nước + β·r1 + γ·r2.
 * β, γ > 0: bay hơi thì cả hai cùng kết tinh. Một số âm: chất đó tan lại khi bay hơi.
 */
export function kieuDiemHaiPha(e, r1, r2) {
  const D = r1.a * r2.b - r2.a * r1.b;
  if (Math.abs(D) < 1e-9) return null;
  const beta = (e.a * r2.b - r2.a * e.b) / D;
  const gamma = (r1.a * e.b - e.a * r1.b) / D;
  if (beta > 0 && gamma > 0) return { cungKetTinh: true };
  return { cungKetTinh: false, tanLai: beta <= 0 ? 0 : 1 };
}

/**
 * Muối kép D (có cả A và B) có bền khi gặp nước không: tia nước–D cắt đường bão hòa ở nhánh nào.
 * Trả về khóa của pha ở nhánh đó (bằng khóa D là bền), null nếu thiếu số liệu.
 */
export function phaKhiHoaTan(dn, ranD) {
  const g = phanB(ranD);
  const n = dn.nhanh.find((x) => x.pha !== KHOA_NUOC && phanB(x.diem[0]) <= g && g <= phanB(x.diem[x.diem.length - 1]));
  return n ? n.pha : null;
}

/** Nhánh có điểm làm đường gấp ngược so với chất rắn của nó: trả về [{ nhanh, i }], i là đoạn bị lật. */
export function doanBiLat(dn, ran) {
  const kq = [];
  for (const nhanh of dn.nhanh) {
    const s = xy(ran.get(nhanh.pha));
    const chieu = nhanh.pha === KHOA_NUOC ? 1 : -1;
    for (let i = 0; i + 1 < nhanh.diem.length; i++) {
      if (cheo(s, xy(nhanh.diem[i]), xy(nhanh.diem[i + 1])) * chieu < -1e-9) kq.push({ nhanh, i });
    }
  }
  return kq;
}

/**
 * Điểm p = { a, b } đang ở đâu. saiSo (theo %) là nửa đơn vị của chữ số cuối đang hiện,
 * để điểm gõ bằng số đã làm tròn vẫn được nhận là nằm trên đường bão hòa.
 * Trả về { vung, nhanh, e }: vung là vùng chứa p, nhanh/e có khi p nằm trên đường bão hòa hoặc trên điểm hai pha.
 */
export function xacDinh(dn, p, saiSo = 0.005) {
  const q = xy(p);
  const e = dn.haiPha.find((d) => Math.hypot(d.a - p.a, d.b - p.b) <= saiSo) || null;
  let nhanh = null;
  let gan = saiSo;
  for (const n of dn.nhanh) {
    for (let i = 0; i + 1 < n.diem.length; i++) {
      const c = chieuLenDoan(q, xy(n.diem[i]), xy(n.diem[i + 1]));
      if (c.d <= gan) [gan, nhanh] = [c.d, n];
    }
  }
  let vung = dn.vung.find((v) => v.daGiac.some((dg) => trongDaGiac(q, dg.map(xy)))) || null;
  if (!vung) {
    // Điểm nằm đúng trên biên (cạnh tam giác, đỉnh): lấy vùng có biên gần nhất trong sai số.
    let d = saiSo;
    for (const v of dn.vung) {
      for (const dg of v.daGiac) {
        for (let i = 0; i < dg.length; i++) {
          const c = chieuLenDoan(q, xy(dg[i]), xy(dg[(i + 1) % dg.length]));
          if (c.d < d) [d, vung] = [c.d, v];
        }
      }
    }
  }
  return { vung, nhanh, e };
}
