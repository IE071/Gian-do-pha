// Đòn bẩy dùng chung cho hệ 2 và 3 cấu tử: lượng từng pha, lời giải từng bước, kiểm tra cân bằng từng chất.
// Công thức là chuỗi có dấu riêng để màn hình vẽ lại cho đẹp: {tử|mẫu} là phân số, m_{S} là chữ m với S nhỏ ở dưới.
import { PhanSo } from './phan-so.js';

const khoang = (x, y) => x.tru(y).triTuyetDoi();
const bang = (x, y) => x.soVoi(y) === 0;
const congHet = (ds) => ds.reduce((t, x) => t.cong(x), PhanSo.KHONG);
/** Kéo x về trong đoạn a–b: khi làm tròn từng bước, giao điểm có thể lọt ra ngoài một chút. */
const kep = (x, a, b) => {
  const [nho, lon] = a.soVoi(b) <= 0 ? [a, b] : [b, a];
  return x.soVoi(nho) < 0 ? nho : x.soVoi(lon) > 0 ? lon : x;
};

/** Chất dùng để đo đoạn p–q: chất được chọn nếu hai đầu khác nhau về chất đó, không thì chất chênh nhiều nhất. */
function chatDo(p, q, chat, theo) {
  const lech = (c) => khoang(p[c.k], q[c.k]);
  const duocChon = chat.find((c) => c.k === theo);
  if (duocChon && !lech(duocChon).laKhong()) return duocChon;
  return chat.reduce((a, c) => (lech(c).soVoi(lech(a)) > 0 ? c : a));
}

/** Đường thẳng qua p, q viết thành ax + by = c, với x = %A, y = %B. */
function duongThang(p, q, lam) {
  if (bang(p.A, q.A)) return { a: PhanSo.MOT, b: PhanSo.KHONG, c: p.A };
  if (bang(p.B, q.B)) return { a: PhanSo.KHONG, b: PhanSo.MOT, c: p.B };
  if (bang(p.W, q.W)) return { a: PhanSo.MOT, b: PhanSo.MOT, c: PhanSo.TRAM.tru(p.W) };
  const a = q.B.tru(p.B);
  const b = p.A.tru(q.A);
  return { a, b, c: lam(a.nhan(p.A).cong(b.nhan(p.B))) };
}

/** Giao của hai đường thẳng ax + by = c, null nếu song song. */
export function giaoDuong(d1, d2) {
  const D = d1.a.nhan(d2.b).tru(d2.a.nhan(d1.b));
  if (D.laKhong()) return null;
  return { x: d1.c.nhan(d2.b).tru(d2.c.nhan(d1.b)).chia(D), y: d1.a.nhan(d2.c).tru(d2.a.nhan(d1.c)).chia(D) };
}

/** Viết gọn một số đề cho: đủ chữ số của nó, không thêm số 0. Số không viết hết được thì lấy n chữ số. */
export function vietGon(x, n) {
  for (let i = 0; i <= 6; i++) if (bang(x.lamTron(i), x)) return x.chuoi(i);
  return x.chuoi(n);
}

/**
 * Giải bài "biết điểm hệ M và tổng lượng, tìm lượng từng pha".
 * de = { M: { A, B, W }, chat: [{ k: 'A' | 'B' | 'W', ten }] (nước ở cuối), pha: [{ ky, goi, tp, tim? }], tong, dv, n, cach, theo }
 * pha: 1, 2 hoặc 3 pha. Ba pha thì dung dịch đứng đầu, hai chất rắn theo sau. tim: điểm L được tìm ra thế nào,
 *   { loai: 'noi-suy', t, p: { t, x, ten }, q } ở hệ 2 cấu tử, { loai: 'giao', tu: { ky, tp }, p: { tp, ten }, q } ở hệ 3 cấu tử.
 * cach: 'hien' tính bằng số đầy đủ, chỉ làm tròn khi viết ra; 'buoc' làm tròn từng kết quả rồi dùng số đã làm tròn để tính tiếp.
 * theo: chất muốn dùng để đo đoạn, null là để app chọn.
 * Trả về { loi } hoặc { buoc: [{ ten, giai, dong, bang }], pha: [{ ...pha, m, chat: { A, B, W } }], canBang, K, do, M, tong }.
 */
/**
 * Bảng chéo pha × chất của một kết quả giaiDonBay: mỗi pha chứa bao nhiêu mỗi chất.
 * { hang: [{ p, o: [PhanSo theo thứ tự chat], tong }], theoChat: [lượng từng chất trong cả hệ], tongCot, lech }.
 * lech: tổng cột không khớp lượng từng chất, hoặc tổng hàng không khớp lượng pha, quá nửa đơn vị của chữ số cuối đang hiện.
 */
export function bangCheo(kq, chat, n = 2) {
  const cong = (ds) => ds.reduce((t, x) => t.cong(x), PhanSo.KHONG);
  const hang = kq.pha.map((p) => {
    const o = chat.map((c) => p.m.nhan(p.tp[c.k]).chia(100));
    return { p, o, tong: cong(o) };
  });
  const theoChat = chat.map((c) => kq.tong.nhan(kq.M.tp[c.k]).chia(100));
  const tongCot = chat.map((_, j) => cong(hang.map((h) => h.o[j])));
  const dungSai = PhanSo.tao(`5e-${n + 1}`);
  const qua = (x, y) => x.tru(y).triTuyetDoi().soVoi(dungSai) > 0;
  const lech = tongCot.some((x, j) => qua(x, theoChat[j])) || hang.some((h) => qua(h.tong, h.p.m));
  return { hang, theoChat, tongCot, lech };
}

export function giaiDonBay({ M: M0, chat, pha: pha0, tong, dv = 'g', n = 2, cach = 'hien', theo = null }) {
  const tronBuoc = cach === 'buoc';
  const lam = tronBuoc ? (x) => x.lamTron(n) : (x) => x;
  const viet = (x) => x.chuoi(n);
  const hieu = (x, y, v = viet) => `${v(x)} − ${y.soVoi(0) < 0 ? `(${v(y)})` : v(y)}`;
  const loi = { loi: `Làm tròn còn ${n} chữ số sau dấu phẩy thì các điểm trùng nhau nên không chia đoạn được. Tăng số chữ số, hoặc chọn cách chỉ làm tròn khi hiện số.` };
  // Làm tròn từng bước thì nước lấy bằng 100 trừ phần muối đã làm tròn, để mỗi điểm vẫn cộng đủ 100.
  const tpLam = ({ A, B }) => {
    const [a, b] = [lam(A), lam(B)];
    return { A: a, B: b, W: PhanSo.TRAM.tru(a).tru(b) };
  };
  const m = PhanSo.tao(tong);
  const M = { ky: 'M', goi: 'cả hệ', tp: tpLam(M0) };
  const pha = pha0.map((p) => ({ ...p, tp: tpLam(p.tp) }));
  const [cA, cB] = chat;
  const buoc = [];
  const doDai = [];

  const vietPt = ({ a, b, c }) => {
    const ve = (he, an) => `${bang(he.triTuyetDoi(), PhanSo.MOT) ? '' : viet(he.triTuyetDoi())}${an}`;
    const x = a.laKhong() ? '' : `${a.soVoi(0) < 0 ? '−' : ''}${ve(a, 'x')}`;
    const y = b.laKhong() ? '' : x ? ` ${b.soVoi(0) < 0 ? '−' : '+'} ${ve(b, 'y')}` : `${b.soVoi(0) < 0 ? '−' : ''}${ve(b, 'y')}`;
    return `${x}${y} = ${viet(c)}`;
  };
  /** Giao điểm của hai đường thẳng [tên, p, q], giải bằng hệ hai ẩn như bấm máy. */
  const giaiGiao = (d1, d2, ky) => {
    const [p1, p2] = [d1, d2].map(([, p, q]) => duongThang(p, q, lam));
    const g = giaoDuong(p1, p2);
    if (!g) return null;
    const tp = tpLam({ A: g.x, B: g.y });
    return { tp, dong: [`${d1[0]}: ${vietPt(p1)}`, `${d2[0]}: ${vietPt(p2)}`,
      `Giải hệ hai ẩn được điểm ${ky}: x = ${viet(tp.A)}, y = ${viet(tp.B)}, %H₂O = 100 − x − y = ${viet(tp.W)}`] };
  };

  // ---- Các điểm đọc trên giản đồ
  const giai = [];
  const dong = [];
  for (const p of pha) {
    const { tim } = p;
    if (tim?.loai === 'noi-suy') {
      const [x1, x2] = [lam(tim.p.x), lam(tim.q.x)];
      const x = lam(x1.cong(x2.tru(x1).nhan(tim.t.tru(tim.p.t)).chia(tim.q.t.tru(tim.p.t))));
      p.tp = { A: x, B: PhanSo.KHONG, W: PhanSo.TRAM.tru(x) };
      const t = (u) => vietGon(u, n);
      giai.push(`${p.ky} nằm giữa hai dòng số liệu (${tim.p.ten} và ${tim.q.ten}) nên app nội suy thẳng, không phải số có sẵn.`);
      dong.push(`%${cA.ten} của ${p.ky} = ${viet(x1)} + (${hieu(x2, x1)}) × {${hieu(tim.t, tim.p.t, t)}|${hieu(tim.q.t, tim.p.t, t)}} = ${viet(x)}`);
    } else if (tim?.loai === 'giao') {
      const g = giaiGiao([`Đường ${tim.tu.ky}M`, tpLam(tim.tu.tp), M.tp], [`Đoạn nối ${tim.p.ten} và ${tim.q.ten}`, tpLam(tim.p.tp), tpLam(tim.q.tp)], p.ky);
      if (!g) return loi;
      p.tp = g.tp;
      giai.push(`Kéo dài ${tim.tu.ky}M tới đường bão hòa thì gặp ${p.ky}, nằm giữa ${tim.p.ten} và ${tim.q.ten} của bảng (nội suy thẳng). Trên lớp đọc ${p.ky} ngay trên hình, ở đây tính giao điểm, đặt x = %${cA.ten}, y = %${cB.ten}.`);
      dong.push(...g.dong);
    }
  }
  buoc.push({ ten: 'Đọc các điểm trên giản đồ', giai, dong,
    bang: { cot: ['Điểm', ...chat.map((c) => `% ${c.ten}`)], hang: [M, ...pha].map((p) => [`${p.ky}: ${p.goi}`, ...chat.map((c) => viet(p.tp[c.k]))]) } });

  /** Một lần đòn bẩy: g nằm giữa p và q, lượng mG chia thành [lượng ở p, lượng ở q]. null nếu hai đầu trùng nhau. */
  const donBay = (p, g, q, mG, kyTong, chuTong, dau, them = '') => {
    const c = chatDo(p.tp, q.tp, chat, theo);
    const xG = kep(g.tp[c.k], p.tp[c.k], q.tp[c.k]);
    const [pg, gq, pq] = [khoang(xG, p.tp[c.k]), khoang(q.tp[c.k], xG), khoang(q.tp[c.k], p.tp[c.k])];
    if (pq.laKhong()) return null;
    const xa = (u, v) => (u.soVoi(v) >= 0 ? hieu(u, v) : hieu(v, u));
    const [PG, GQ, PQ] = [p.ky + g.ky, g.ky + q.ky, p.ky + q.ky];
    doDai.push({ p: p.ky, g: g.ky, q: q.ky, chat: c.k, pg, gq, pq });
    buoc.push({ ten: dau ? `${dau}đo các đoạn trên ${PQ} theo % ${c.ten}` : `Đo các đoạn theo % ${c.ten}`,
      giai: chat.length < 3 ? [] : [`Đo bằng thước trên hình hay lấy hiệu % của một chất đều ra cùng tỉ số.${theo === c.k ? '' : ` Lấy % ${c.ten} vì ở hai đầu chênh nhau nhiều nhất, ít sai số nhất.`}`],
      dong: [`${PG} = ${xa(xG, p.tp[c.k])} = ${viet(pg)}`, `${GQ} = ${xa(q.tp[c.k], xG)} = ${viet(gq)}`, `${PQ} = ${PG} + ${GQ} = ${viet(pq)}`] });
    const chia = (x, doan, dai) => {
      const kq = lam(mG.nhan(dai).chia(pq));
      return { kq, dong: `m_{${x.ky}} = ${kyTong} × {${doan}|${PQ}} = ${chuTong} × {${viet(dai)}|${viet(pq)}} = ${viet(kq)} ${dv}` };
    };
    const [kp, kq] = [chia(p, GQ, gq), chia(q, PG, pg)];
    buoc.push({ ten: dau ? `${dau}đòn bẩy trên ${PQ}` : 'Quy tắc đòn bẩy', dong: [kp.dong, kq.dong],
      giai: [`${them}Lượng của ${p.ky} đo bằng đoạn ${GQ}, lượng của ${q.ky} đo bằng đoạn ${PG}: luôn lấy đoạn ở phía đối diện.`] });
    return [kp.kq, kq.kq];
  };

  // ---- Chia lượng
  let K = null;
  let luong = [m];
  if (pha.length === 2) luong = donBay(pha[0], M, pha[1], m, 'm', vietGon(m, n), '');
  else if (pha.length === 3) {
    const [e, s1, s2] = pha;
    const g = giaiGiao([`Đường ${e.ky}M`, e.tp, M.tp], [`Đường ${s1.ky}${s2.ky}`, s1.tp, s2.tp], 'K');
    if (!g) return loi;
    K = { ky: 'K', goi: 'điểm trung gian', tp: g.tp };
    buoc.push({ ten: 'Tìm điểm trung gian K', dong: g.dong, giai: [
      `Đòn bẩy chỉ chia được cho hai đầu, mà ở đây có ba pha. Vì vậy gộp tạm hai chất rắn thành một điểm K: kéo dài ${e.ky}M cắt ${s1.ky}${s2.ky} ở đâu thì đó là K.`,
      `K chỉ là bước tính, trong cốc không có pha nào là K. Đặt x = %${cA.ten}, y = %${cB.ten}.`] });
    const l1 = donBay(e, M, K, m, 'm', vietGon(m, n), 'Lần 1, ', `m_{K} là lượng hai chất rắn gộp lại. `);
    const l2 = l1 && donBay(s1, K, s2, l1[1], 'm_{K}', viet(l1[1]), 'Lần 2, ', `Tách m_{K} thành hai chất rắn. `);
    luong = l2 && [l1[0], ...l2];
  }
  if (!luong) return loi;

  // ---- Từng chất trong từng pha, rồi cộng lại so với ban đầu
  pha.forEach((p, i) => {
    p.m = luong[i];
    p.chat = Object.fromEntries(chat.map((c) => [c.k, lam(p.m.nhan(p.tp[c.k]).chia(100))]));
  });
  const [p1] = pha;
  buoc.push({ ten: 'Từng chất nằm ở đâu', giai: pha.length === 1 ? [`Chỉ có một pha nên không cần đòn bẩy: cả ${vietGon(m, n)} ${dv} đều là ${p1.goi}.`] : [],
    dong: [`${cA.ten} trong ${p1.ky} = {${viet(p1.m)} × ${viet(p1.tp.A)}|100} = ${viet(p1.chat.A)} ${dv}, các ô khác làm tương tự`],
    bang: { cot: ['Pha', `Cả pha, ${dv}`, ...chat.map((c) => `${c.ten}, ${dv}`)], hang: pha.map((p) => [`${p.ky}: ${p.goi}`, viet(p.m), ...chat.map((c) => viet(p.chat[c.k]))]) } });
  const canBang = [{ k: null, ten: 'Tổng', dau: lam(m), cuoi: congHet(luong) },
    ...chat.map((c) => ({ k: c.k, ten: c.ten, dau: lam(m.nhan(M.tp[c.k]).chia(100)), cuoi: congHet(pha.map((p) => p.chat[c.k])) }))]
    .map((d) => ({ ...d, lech: d.cuoi.tru(d.dau), pt: d.dau.laKhong() ? null : d.cuoi.tru(d.dau).nhan(100).chia(d.dau) }));
  const lech = canBang.some((d) => !d.lech.laKhong());
  const vietLech = (d) => (d.lech.laKhong() ? '0' : `${d.lech.soVoi(0) > 0 ? '+' : ''}${viet(d.lech)}${d.pt ? ` (${d.pt.triTuyetDoi().chuoi(2)} %)` : ''}`);
  buoc.push({ ten: 'Kiểm tra cân bằng', dong: [], canBang: true,
    giai: [!tronBuoc ? 'Tính bằng số đầy đủ nên vào bao nhiêu ra bấy nhiêu. Số hiện ra đã làm tròn, tự cộng tay có thể lệch ở chữ số cuối.'
      : lech ? 'Lệch là do làm tròn từng bước. Lệch ở chữ số cuối là bình thường, lệch nhiều hơn 1 % thì nên giữ thêm chữ số.' : 'Làm tròn từng bước mà vẫn khớp.'],
    bang: { cot: ['Chất', `Ban đầu, ${dv}`, `Các pha cộng lại, ${dv}`, `Lệch, ${dv}`], hang: canBang.map((d) => [d.ten, viet(d.dau), viet(d.cuoi), vietLech(d)]) } });
  return { buoc, pha, canBang, K, do: doDai, M, tong: m };
}
