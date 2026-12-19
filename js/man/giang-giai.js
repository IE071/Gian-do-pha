// Phần giảng thêm cho lời giải đòn bẩy: vì sao lấy đoạn ở phía đối diện, và tọa độ của các điểm trên từng loại hình.
import { h, s } from '../giao-dien/dom.js';
import { veCongThuc } from '../giao-dien/bieu-thuc.js';
import { vietNguyen, vietSo } from '../tinh/lam-tron.js';
import { PhanSo } from '../tinh/phan-so.js';
import { MUC, nhat, SO } from '../ve/nen-ve.js';

export const MAU_K = '#a9b5b1';
/** Màu của một pha trên hình đòn bẩy: dung dịch màu mực, điểm trung gian K màu xám, chất rắn theo màu của nó. */
export const mauDonBay = (p) => (p.loai === 'L' ? MUC : p.ky === 'K' ? MAU_K : p.mau);

const ct = (chuoi) => h('p', { class: 'cong-thuc' }, veCongThuc(chuoi));
const layDiem = (kq, ky) => (ky === 'K' ? kq.K : ky === 'M' ? kq.M : kq.pha.find((p) => p.ky === ky));
/** Lượng của một đầu đòn bẩy; K là hai chất rắn gộp lại. */
const luongCua = (kq, ky) => (ky === 'K' ? kq.pha.filter((p) => p.loai === 'R').reduce((t, p) => t.cong(p.m), PhanSo.KHONG) : layDiem(kq, ky).m);

/** Hình bập bênh kê ở M, hai quả nặng to nhỏ theo lượng của hai pha. f: vị trí M tính từ đầu p (0 đến 1). */
function bapBenh({ p, q, f, mP, mQ, mauP, mauQ, chuP, chuQ }) {
  const [x0, x1, y] = [40, 260, 72];
  const xm = x0 + (x1 - x0) * f;
  const r = (m) => 7 + 15 * Math.sqrt(m / (mP + mQ));
  const [rP, rQ] = [r(mP), r(mQ)];
  const chu = (x, yy, t, dam) => s('text', { x: SO(x), y: SO(yy), 'text-anchor': 'middle', 'font-size': 13, 'font-weight': dam ? 650 : 400, fill: MUC }, t);
  return s('svg', { viewBox: '0 0 300 122', class: 'bap-benh', role: 'img', 'aria-label': `Bập bênh kê ở M: đầu ${p} nặng ${chuP}, đầu ${q} nặng ${chuQ}` },
    s('line', { x1: x0, y1: y, x2: x1, y2: y, stroke: MUC, 'stroke-width': 3, 'stroke-linecap': 'round' }),
    s('path', { d: `M${SO(xm)} ${y + 1.5}l-11 20h22z`, fill: MAU_K, stroke: MUC, 'stroke-width': 1.2, 'stroke-linejoin': 'round' }),
    s('circle', { cx: x0, cy: SO(y - rP - 1.5), r: SO(rP), fill: nhat(mauP, 0.35), stroke: MUC, 'stroke-width': 1.2 }),
    s('circle', { cx: x1, cy: SO(y - rQ - 1.5), r: SO(rQ), fill: nhat(mauQ, 0.35), stroke: MUC, 'stroke-width': 1.2 }),
    chu(x0, y + 22, p, true), chu(xm, y + 42, 'M', true), chu(x1, y + 22, q, true), chu(x0, 14, chuP), chu(x1, 14, chuQ));
}

/** Vì sao lượng của pha này đo bằng đoạn ở phía pha kia, chứng minh bằng cân bằng chất, kèm số của chính bài đang giải. */
export function viSaoNguoc(kq, { n, dv, chat }) {
  const [d] = kq.do;
  const c = chat.find((x) => x.k === d.chat);
  const [p, q] = [d.p, d.q];
  const [mP, mQ] = [luongCua(kq, p), luongCua(kq, q)];
  const m = (ky) => `m_{${ky}}`;
  const x = (ky) => `x_{${ky}}`;
  const viet = (v) => v.chuoi(n);
  return [
    h('p', {}, `Gọi x là % ${c.ten} ở mỗi điểm. ${c.ten} nằm trong ${p} cộng với ${c.ten} nằm trong ${q} phải bằng ${c.ten} của cả hệ M, vì tách pha không làm mất đi hay sinh thêm chất nào:`),
    ct(`${m(p)} × ${x(p)} + ${m(q)} × ${x(q)} = (${m(p)} + ${m(q)}) × ${x('M')}`),
    h('p', {}, 'Chuyển vế, gom lượng của từng pha về một bên:'),
    ct(`${m(p)} × (${x('M')} − ${x(p)}) = ${m(q)} × (${x(q)} − ${x('M')})`),
    h('p', {}, `Bỏ dấu âm nếu có, hai cái ngoặc chính là độ dài hai đoạn trên hình, ${p}M và M${q}:`),
    ct(`${m(p)} × ${p}M = ${m(q)} × M${q}, tức là {${m(p)}|${m(q)}} = {M${q}|${p}M}`),
    bapBenh({ p, q, f: d.pg.chia(d.pq).so(), mP: mP.so(), mQ: mQ.so(), mauP: mauDonBay(layDiem(kq, p)), mauQ: mauDonBay(layDiem(kq, q)),
      chuP: `${viet(mP)} ${dv}`, chuQ: `${viet(mQ)} ${dv}` }),
    h('p', {}, `Giống cái bập bênh kê ở M: hai bên cân nhau khi bên nặng ngồi gần chỗ kê hơn. Pha nào nhiều thì M nằm sát điểm của pha đó, nên lượng của ${p} đi với đoạn M${q} ở phía bên kia, còn lượng của ${q} đi với đoạn ${p}M.`),
    h('p', {}, 'Thay số của bài này, hai vế bằng nhau:'),
    ct(`${m(p)} × ${p}M = ${viet(mP)} × ${viet(d.pg)} = ${viet(mP.nhan(d.pg))}`),
    ct(`${m(q)} × M${q} = ${viet(mQ)} × ${viet(d.gq)} = ${viet(mQ.nhan(d.gq))}`),
  ];
}

/** Bảng tọa độ các điểm của lời giải. cot: tên cột; dong(điểm) → các ô. */
const bangDiem = (kq, cot, dong) => h('div', { class: 'cuon-ngang' }, h('table', { class: 'bang-gon' },
  h('thead', {}, h('tr', {}, cot.map((c, i) => h('th', { class: i ? 'so' : null }, c)))),
  h('tbody', {}, [kq.M, ...kq.pha, kq.K].filter(Boolean).map((p) => h('tr', {}, dong(p).map((o, i) => h('td', { class: i ? 'so' : null }, o)))))));

/** Hệ 3 cấu tử: cách đổi % sang tọa độ ở loại tam giác đang vẽ, và vì sao đổi loại tam giác mà kết quả không đổi. */
export function giangToaDo3(kq, tg, chat, n) {
  const [P, T, L] = [tg.dinh.phai, tg.dinh.tren, tg.dinh.trai].map((k) => chat[k].ten);
  const { xDinh, cao } = tg;
  const loai = tg.kieu === 'deu' ? 'Tam giác đều cạnh 100' : tg.kieu === 'can' ? `Tam giác cân, đáy 100, cao ${vietSo(cao, 2)}`
    : `Tam giác vuông cân, góc vuông ở ${tg.gocVuong === 'trai' ? 'dưới trái' : 'dưới phải'}`;
  const ctX = xDinh === 0 ? `x = %${P}` : xDinh === 100 ? `x = %${P} + %${T}` : `x = %${P} + %${T} × {1|2}`;
  const ctY = tg.kieu === 'deu' ? `y = %${T} × {√3|2} ≈ %${T} × 0,866` : tg.kieu === 'can' ? `y = %${T} × {${vietSo(cao, 2)}|100}` : `y = %${T}`;
  const xy = (tp) => {
    const [a, b] = [tp[tg.dinh.phai].so(), tp[tg.dinh.tren].so()];
    return { x: a + (b * xDinh) / 100, y: (b * cao) / 100 };
  };
  const [d] = kq.do;
  const [u, g, v] = [d.p, d.g, d.q].map((ky) => xy(layDiem(kq, ky).tp));
  const dai = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const [ug, uv] = [dai(u, g), dai(u, v)];
  const tenDo = chat[d.chat].ten;
  return [
    h('p', {}, `${loai}. Đặt đỉnh ${L} ở gốc tọa độ, đỉnh ${P} ở (100; 0), đỉnh ${T} ở (${vietSo(xDinh, 0)}; ${vietSo(cao, 2)}).`),
    ct(ctX), ct(ctY),
    h('p', {}, `Vì sao: đi từ gốc, mỗi 1 % ${P} là đi 1 đơn vị dọc cạnh đáy về phía đỉnh ${P}; mỗi 1 % ${T} là đi 1/100 cạnh nối ${L} với ${T}, tức là sang phải ${vietSo(xDinh / 100, 2)} và lên ${vietSo(cao / 100, 3)}. % ${L} không cần dùng vì bằng 100 trừ hai số kia.`),
    bangDiem(kq, ['Điểm', `% ${P}`, `% ${T}`, 'x', 'y'], (p) => {
      const q = xy(p.tp);
      return [p.ky, vietSo(p.tp[tg.dinh.phai], n), vietSo(p.tp[tg.dinh.tren], n), vietSo(q.x, n), vietSo(q.y, n)];
    }),
    h('p', {}, `Đo đoạn bằng thước trên hình (độ dài thật), so với cách lấy hiệu % ${tenDo} ở trên:`),
    ct(`${d.p}${d.g} = √((x_{${d.g}} − x_{${d.p}})² + (y_{${d.g}} − y_{${d.p}})²) = ${vietSo(ug, n)}, ${d.p}${d.q} = ${vietSo(uv, n)}`),
    ct(`Thước: {${d.p}${d.g}|${d.p}${d.q}} = ${vietSo(ug / uv, 4)}; hiệu %: {${d.pg.chuoi(n)}|${d.pq.chuoi(n)}} = ${d.pg.chia(d.pq).chuoi(4)}`),
    h('p', {}, 'Đổi loại tam giác hay đổi chỗ các đỉnh thì x, y và độ dài đều đổi, nhưng tỉ số giữa các đoạn trên cùng một đường thẳng thì giữ nguyên. Vì vậy đòn bẩy cho cùng một kết quả, đo bằng thước hay lấy hiệu % đều được.'),
  ];
}

/** Hệ 2 cấu tử: vì sao dung dịch và chất rắn nằm trên cùng một đường ngang, và vì sao độ dài đoạn là hiệu %. */
export function giangToaDo2(kq, chat, n, t) {
  const A = chat.A.ten;
  const T = `${vietNguyen(t)} °C`;
  return [
    h('p', {}, `Trục ngang là % ${A}, trục đứng là nhiệt độ. Cả hệ đang ở ${T} nên mọi pha cũng ở ${T}: dung dịch và chất rắn nằm trên cùng một đường nằm ngang đi qua M. Hai đầu của đường này là chỗ nó chạm biên vùng, một đầu là dung dịch, đầu kia là chất rắn.`),
    bangDiem(kq, ['Điểm', `% ${A}`], (p) => [`${p.ky}: ${p.goi}`, vietSo(p.tp.A, n)]),
    h('p', {}, `Vì các điểm cùng nằm ngang, độ dài mỗi đoạn đúng bằng hiệu % ${A} của hai đầu, đo bằng thước hay lấy hiệu số đều như nhau. Kéo giãn trục nhiệt độ hay chuyển trục nước sang bên phải cũng không làm đổi các hiệu này.`),
  ];
}
