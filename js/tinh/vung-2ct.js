// Dựng giản đồ nhiệt độ theo % muối của hệ muối – nước: đường bão hòa, điểm ba pha, vùng; và tìm các pha có mặt tại một điểm.
// Điểm số liệu: { t, tp: { A, B, W } (PhanSo), T, a (số thực, chỉ để vẽ), pha: [khóa, ...], so }. ran: Map khóa → { tp, a, ... }.
import { PhanSo } from './phan-so.js';
import { catDaGiac, chieuLenDoan, trongDaGiac } from './hinh-hoc.js';
import { KHOA_NUOC } from './vung.js';

const cuoiCua = (ds) => ds[ds.length - 1];
const xy = (p) => ({ x: p.a, y: p.T });

/**
 * Đường bão hòa của một chất rắn. Phía loãng hơn nó (trai) xếp theo nhiệt độ tăng, phía đặc hơn (phai) theo nhiệt độ giảm.
 * Không xếp theo %, vì có muối tan ít đi khi đun nóng. Điểm có đúng thành phần chất rắn (nong) là điểm nóng chảy, thuộc cả hai phía.
 */
function chiaBen(diem, khoa, r) {
  const ds = diem.filter((d) => d.pha.includes(khoa));
  const ben = (d) => d.tp.A.soVoi(r.tp.A);
  const nong = ds.find((d) => ben(d) === 0) || null;
  const trai = ds.filter((d) => ben(d) < 0).sort((p, q) => p.t.soVoi(q.t));
  const phai = ds.filter((d) => ben(d) > 0).sort((p, q) => q.t.soVoi(p.t));
  if (nong && (trai.length || !phai.length)) trai.push(nong);
  if (nong && phai.length) phai.unshift(nong);
  return { khoa, r, trai, phai, nong };
}

/** % muối của dung dịch bão hòa ở nhiệt độ t trên một nhánh: { a, p, q }, p và q là hai dòng hai bên. null nếu ngoài khoảng có số liệu. */
export function tanTai(ds, t) {
  for (let i = 0; i < ds.length; i++) {
    const p = ds[i];
    const q = ds[i + 1];
    const sp = p.t.soVoi(t);
    if (sp === 0) return { a: p.tp.A, p, q: p };
    if (q && sp * q.t.soVoi(t) < 0) {
      return { a: p.tp.A.cong(q.tp.A.tru(p.tp.A).nhan(t.tru(p.t)).chia(q.t.tru(p.t))), p, q };
    }
  }
  return null;
}

/** Điểm có hai chất rắn: eutecti (dung dịch nằm giữa) hoặc chuyển pha (dung dịch nằm ngoài, chất ở giữa bị phân hủy khi đun nóng). */
function taoBaPha(e, ran) {
  const pha = [...e.pha].sort((p, q) => ran.get(p).tp.A.soVoi(ran.get(q).tp.A));
  const [x1, x2] = pha.map((k) => ran.get(k).tp.A);
  const a = e.tp.A;
  const loai = a.soVoi(x1) >= 0 && a.soVoi(x2) <= 0 ? 'eutecti' : 'chuyen';
  const trai = a.soVoi(x1) < 0;
  return { e, t: e.t, T: e.T, pha, loai, tu: trai ? a : x1, den: a.soVoi(x2) > 0 ? a : x2,
    ...(loai === 'chuyen' ? { trai, giua: trai ? pha[0] : pha[1], xa: trai ? pha[1] : pha[0] } : {}) };
}

/**
 * Dựng giản đồ từ các điểm đã kiểm tra từng dòng và đã gộp trùng.
 * chat: [{ khoa, r, trai, phai, nong, tren }]; nhanh: [{ pha, ben, diem }]; baPha; dut: chỗ thiếu điểm nối; vach: vạch hydrat;
 * vung: [{ loai: 'L' | 'L1' | 'RR', pha, ben?, khoa, daGiac: [[{ a, T }]] }]; khoang: { day, dinh } nhiệt độ được vẽ.
 */
export function dungGianDo2(diem, ran) {
  const khoaRan = [...new Set(diem.flatMap((d) => d.pha))].sort((p, q) => ran.get(p).tp.A.soVoi(ran.get(q).tp.A));
  const chat = khoaRan.map((k) => chiaBen(diem, k, ran.get(k)));
  const baPha = diem.filter((d) => d.pha.length === 2).map((e) => taoBaPha(e, ran)).sort((p, q) => p.T - q.T);
  const dsT = diem.map((d) => d.T);
  const [thap, dinh] = [Math.min(...dsT), Math.max(...dsT)];
  // Dưới điểm eutecti chỉ còn chất rắn nên vẽ thêm một đoạn được; thấp nhất không phải eutecti thì dừng ở đó.
  const hetDungDich = baPha.some((b) => b.T === thap && b.loai === 'eutecti');
  const day = hetDungDich ? Math.floor(thap - Math.max(3, (dinh - thap) * 0.08)) : thap;

  for (const c of chat) {
    const cao = Math.max(...[...c.trai, ...c.phai].map((d) => d.T));
    c.tren = c.khoa !== KHOA_NUOC && c.r.tp.W.laKhong() && !c.nong ? dinh : cao;
  }

  const nhanh = chat.flatMap((c) => [['trai', c.trai], ['phai', c.phai]].filter(([, ds]) => ds.length > 1).map(([ben, ds]) => ({ pha: c.khoa, ben, diem: ds })));

  // Đi dọc đường bão hòa từ phía nước sang phía muối, nối các khúc có chung điểm đầu cuối.
  const manh = [];
  const dut = [];
  for (const c of chat) {
    for (const [ben, ds] of [['trai', c.trai], ['phai', c.phai]]) {
      if (!ds.length) continue;
      const truoc = cuoiCua(manh);
      if (truoc && cuoiCua(truoc.diem) === ds[0]) truoc.diem.push(...ds.slice(1));
      else {
        if (truoc) dut.push({ truoc: cuoiCua(truoc.diem), sau: ds[0], khoaTruoc: truoc.khoaCuoi, khoaSau: c.khoa });
        manh.push({ diem: [...ds], khoaDau: c.khoa, benDau: ben });
      }
      cuoiCua(manh).khoaCuoi = c.khoa;
    }
  }
  for (const d of dut) {
    d.loai = d.khoaTruoc === d.khoaSau ? 'nong-chay'
      : d.truoc.tp.A.soVoi(ran.get(d.khoaTruoc).tp.A) < 0 ? 'chuyen' : 'eutecti';
  }

  const vung = [];
  const vungL = manh.flatMap((m, i) => {
    const [p0, pn] = [m.diem[0], cuoiCua(m.diem)];
    const tuNuoc = m.khoaDau === KHOA_NUOC;
    if (m.diem.length < 2 || (m.benDau === 'phai' && !tuNuoc)) return [];
    const tren = i === manh.length - 1 ? dinh : Math.max(...m.diem.map((d) => d.T));
    const dg = [...m.diem.map(({ a, T }) => ({ a, T })), { a: pn.a, T: tren }, { a: 0, T: tren }];
    if (tuNuoc) {
      // Thiếu dòng nước nguyên chất: chỉ biết chắc là trên 0 °C không có nước đá.
      if (p0.a > 0) dg.splice(-1, 1, ...(tren > 0 ? [{ a: 0, T: tren }, { a: 0, T: 0 }, { a: p0.a, T: 0 }] : [{ a: p0.a, T: tren }]));
      return [boTrung(dg)];
    }
    dg.push({ a: 0, T: p0.T });
    // Chưa có đường nước đá thì phần dưới 0 °C chưa biết, để trống.
    const cat = p0.T < 0 ? catDaGiac(dg.map(xy), { x0: -1, x1: 101, y0: 0, y1: 1e6 }).map((p) => ({ a: p.x, T: p.y })) : dg;
    return cat.length > 2 ? [boTrung(cat)] : [];
  });
  if (vungL.length) vung.push({ loai: 'L', pha: [], khoa: 'L', daGiac: vungL });
  for (const n of nhanh) {
    const x = ran.get(n.pha).a;
    const [dau, cuoi] = [n.diem[0], cuoiCua(n.diem)];
    vung.push({ loai: 'L1', pha: [n.pha], ben: n.ben, khoa: `L1+${n.pha}${n.ben === 'phai' ? '+phai' : ''}`,
      daGiac: [boTrung([...n.diem.map(({ a, T }) => ({ a, T })), { a: x, T: cuoi.T }, { a: x, T: dau.T }])] });
  }
  for (const b of baPha) {
    const [x1, x2] = b.pha.map((k) => ran.get(k).a);
    if (b.T > day) {
      vung.push({ loai: 'RR', pha: b.pha, khoa: `RR+${b.pha.join('+')}`, bp: b,
        daGiac: [[{ a: x1, T: day }, { a: x2, T: day }, { a: x2, T: b.T }, { a: x1, T: b.T }]] });
    }
  }
  const vach = chat.filter((c) => c.r.a > 0 && c.r.a < 100 && c.tren > day).map((c) => ({ pha: c.khoa, a: c.r.a, tu: day, den: c.tren }));
  return { diem, ran, chat, nhanh, baPha, dut, vung, vach, khoang: { day, dinh } };
}

const boTrung = (dg) => dg.filter((p, i) => {
  const q = dg[(i + dg.length - 1) % dg.length];
  return p.a !== q.a || p.T !== q.T;
});

/**
 * Các dòng mâu thuẫn nhau: [{ d, loai, ... }].
 * sau-chuyen: bp đã cho biết chất khoa không còn ở nhiệt độ của d; trong-vung: d nằm trong vùng đã kết tinh chất khoa; duoi-day: d ở dưới điểm eutecti bp.
 */
export function mauThuan(gd) {
  const kq = [];
  const daCo = new Set();
  const them = (d, x) => {
    if (daCo.has(d)) return;
    daCo.add(d);
    kq.push({ d, ...x });
  };
  for (const bp of gd.baPha) {
    // Điểm hai chất rắn phải là điểm cuối của chất ở phía nước và là điểm đầu của chất ở phía muối.
    bp.pha.forEach((khoa, i) => {
      const c = gd.chat.find((x) => x.khoa === khoa);
      const ds = [...c.trai, ...c.phai.filter((d) => d !== c.nong || !c.trai.includes(d))];
      const vt = ds.indexOf(bp.e);
      for (const d of i ? ds.slice(0, vt) : ds.slice(vt + 1)) them(d, { loai: bp.loai === 'eutecti' ? 'duoi-day' : 'sau-chuyen', bp, khoa, kia: bp.pha[1 - i] });
    });
  }
  for (const d of gd.diem) {
    const a = d.tp.A;
    for (const c of gd.chat) {
      if (d.pha.includes(c.khoa)) continue;
      const x = c.r.tp.A;
      const l = c.trai.length > 1 && tanTai(c.trai, d.t);
      const r = c.phai.length > 1 && tanTai(c.phai, d.t);
      if ((l && a.soVoi(l.a) > 0 && a.soVoi(x) < 0) || (r && a.soVoi(r.a) < 0 && a.soVoi(x) > 0)) them(d, { loai: 'trong-vung', khoa: c.khoa });
    }
    for (const bp of gd.baPha) {
      const [x1, x2] = bp.pha.map((k) => gd.ran.get(k).tp.A);
      if (d !== bp.e && d.t.soVoi(bp.t) <= 0 && a.soVoi(x1) > 0 && a.soVoi(x2) < 0) them(d, { loai: 'duoi-day', bp });
    }
  }
  return kq;
}

/** Chất rắn ngậm nước bền hay không: 'ben' (nóng chảy không phân hủy), 'khong-ben' (phân hủy ở điểm chuyển pha bp), null nếu bảng chưa đủ. */
export function doBen(gd, khoa) {
  const c = gd.chat.find((x) => x.khoa === khoa);
  if (!c) return { loai: null };
  if (c.nong || (c.trai.length && c.phai.length)) return { loai: 'ben', nong: c.nong };
  const bp = gd.baPha.find((b) => b.loai === 'chuyen' && b.giua === khoa);
  return bp ? { loai: 'khong-ben', bp } : { loai: null };
}

/** Vùng chứa điểm (a, T) tính bằng số thực; sai: sai số theo %, dùng cho điểm nằm đúng trên biên. */
export function vungTai(gd, a, T, sai = 1e-6) {
  const q = { x: a, y: T };
  return gd.vung.find((v) => v.daGiac.some((dg) => trongDaGiac(q, dg.map(xy))))
    || gd.vung.find((v) => v.daGiac.some((dg) => dg.some((p, i) => chieuLenDoan(q, xy(p), xy(dg[(i + 1) % dg.length])).d <= sai))) || null;
}

/**
 * Các pha có mặt khi cả hệ có a % muối ở nhiệt độ t (PhanSo). saiSo: chênh nhau trong ngần này thì coi là bằng.
 * Trả về [] nếu bảng chưa đủ số liệu. Đúng nhiệt độ eutecti hoặc chuyển pha thì có hai trường hợp:
 * luc 'truoc' là làm lạnh vừa chạm nhiệt độ đó, luc 'sau' là đã chuyển pha xong.
 * Trường hợp: { luc, loai: 'L' | 'bao-hoa' | 'L1' | 'RR' | 'R', pha, bp?, ke? (các chất rắn của đường bão hòa) }.
 * pha xếp từ phía nước sang phía muối: { loai: 'L', tp, tan } hoặc { loai: 'R', khoa, tp }.
 */
export function phaTai(gd, a, t, saiSo = PhanSo.KHONG) {
  const T = t.so();
  if (T < gd.khoang.day - 1e-9 || T > gd.khoang.dinh + 1e-9) return [];
  const ss = (x, y) => (x.tru(y).triTuyetDoi().soVoi(saiSo) <= 0 ? 0 : x.soVoi(y));
  const tpA = (x) => ({ A: x, B: PhanSo.KHONG, W: PhanSo.TRAM.tru(x) });
  const R = (khoa) => ({ loai: 'R', khoa, tp: gd.ran.get(khoa).tp });
  const L = (tan) => ({ loai: 'L', tp: tpA(tan.a), tan });
  const mot = (khoa) => ({ loai: 'R', pha: [R(khoa)] });

  const bp = gd.baPha.find((b) => b.t.soVoi(t) === 0 && ss(a, b.tu) >= 0 && ss(a, b.den) <= 0);
  if (bp) {
    const [i, j] = bp.pha;
    const [oE, oI, oJ] = [bp.e.tp.A, gd.ran.get(i).tp.A, gd.ran.get(j).tp.A].map((x) => ss(a, x));
    const dd = L({ a: bp.e.tp.A, p: bp.e, q: bp.e });
    const baoHoa = { loai: 'bao-hoa', pha: [dd], ke: bp.pha };
    const hai = { loai: 'RR', pha: [R(i), R(j)] };
    let truoc;
    let sau;
    if (oE === 0) {
      truoc = baoHoa;
      sau = bp.loai === 'eutecti' ? hai : baoHoa;
    } else if (oI === 0) {
      truoc = bp.loai === 'chuyen' && bp.trai ? { loai: 'L1', pha: [dd, R(j)] } : mot(i);
      sau = mot(i);
    } else if (oJ === 0) {
      truoc = bp.loai === 'chuyen' && !bp.trai ? { loai: 'L1', pha: [R(i), dd] } : mot(j);
      sau = mot(j);
    } else if (bp.loai === 'eutecti') {
      truoc = oE < 0 ? { loai: 'L1', pha: [R(i), dd] } : { loai: 'L1', pha: [dd, R(j)] };
      sau = hai;
    } else if (bp.trai) {
      truoc = { loai: 'L1', pha: [dd, R(j)] };
      sau = oI < 0 ? { loai: 'L1', pha: [dd, R(i)] } : hai;
    } else {
      truoc = { loai: 'L1', pha: [R(i), dd] };
      sau = oJ > 0 ? { loai: 'L1', pha: [R(j), dd] } : hai;
    }
    const ten = (x) => x.pha.map((p) => p.khoa || 'L').join();
    if (ten(truoc) === ten(sau)) return [{ luc: null, bp, ...truoc }];
    return [{ luc: 'truoc', bp, ...truoc }, { luc: 'sau', bp, ...sau }];
  }

  for (const c of gd.chat) {
    const x = c.r.tp.A;
    if (ss(a, x) === 0 && c.nong?.t.soVoi(t) === 0) return [{ luc: null, loai: 'bao-hoa', ke: [c.khoa], pha: [L({ a: x, p: c.nong, q: c.nong })] }];
    if (ss(a, x) === 0 && T <= c.tren) return [{ luc: null, ...mot(c.khoa) }];
    for (const [ds, chieu] of [[c.trai, 1], [c.phai, -1]]) {
      const tan = ds.length > 1 && tanTai(ds, t);
      if (!tan) continue;
      if (ss(a, tan.a) === 0) return [{ luc: null, loai: 'bao-hoa', ke: [c.khoa], pha: [L(tan)] }];
      if (ss(a, tan.a) === chieu && ss(a, x) === -chieu) return [{ luc: null, loai: 'L1', pha: chieu > 0 ? [L(tan), R(c.khoa)] : [R(c.khoa), L(tan)] }];
    }
  }
  for (const b of gd.baPha) {
    const [x1, x2] = b.pha.map((k) => gd.ran.get(k).tp.A);
    if (t.soVoi(b.t) < 0 && a.soVoi(x1) > 0 && a.soVoi(x2) < 0) return [{ luc: null, loai: 'RR', bp: b, pha: b.pha.map(R) }];
  }
  return vungTai(gd, a.so(), T)?.loai === 'L' ? [{ luc: null, loai: 'L', pha: [{ loai: 'L', tp: tpA(a), tan: null }] }] : [];
}

/** Vùng tô màu ứng với một trường hợp của phaTai, null nếu là điểm hoặc vạch. */
export function vungCua(gd, th) {
  if (!th) return null;
  if (th.loai === 'L') return gd.vung.find((v) => v.loai === 'L') || null;
  if (th.loai === 'RR') return gd.vung.find((v) => v.loai === 'RR' && th.pha.every((p) => v.pha.includes(p.khoa))) || null;
  if (th.loai !== 'L1') return null;
  const ran = th.pha.find((p) => p.loai === 'R');
  return gd.vung.find((v) => v.loai === 'L1' && v.pha[0] === ran.khoa && v.ben === (th.pha[0] === ran ? 'phai' : 'trai')) || null;
}

/** Độ tan (% muối) ở nhiệt độ t của chất rắn kết tinh đầu tiên khi thêm muối vào dung dịch a %: { khoa, tan } hoặc null. */
export function baoHoaKe(gd, a, t) {
  let tot = null;
  for (const c of gd.chat) {
    const tan = c.trai.length > 1 && tanTai(c.trai, t);
    if (tan && tan.a.soVoi(a) >= 0 && (!tot || tan.a.soVoi(tot.tan.a) < 0)) tot = { khoa: c.khoa, tan };
  }
  return tot;
}
