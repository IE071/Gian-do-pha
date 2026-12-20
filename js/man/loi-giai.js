// Khối lời giải đòn bẩy ở cột bên: lượng từng pha, cách làm tròn, các bước giải, phần giảng thêm.
import { h, luaChon, nhomChon } from '../giao-dien/dom.js';
import { veCongThuc } from '../giao-dien/bieu-thuc.js';
import { bangCheo, vietGon } from '../tinh/don-bay.js';
import { mauDonBay, viSaoNguoc } from './giang-giai.js';

/** Hình đòn bẩy để vẽ lên giản đồ từ kết quả giaiDonBay. viTri đổi thành phần sang vị trí trên giản đồ. null nếu chỉ có một pha. */
export function hinhDonBay(kq, viTri) {
  if (!kq.do.length) return null;
  const diem = new Map(kq.pha.map((p) => [p.ky, p]));
  if (kq.K) diem.set('K', kq.K);
  const vt = (ky) => viTri((ky === 'M' ? kq.M : diem.get(ky)).tp);
  // Đoạn nào đo lượng của pha nào thì mang màu của pha đó, tức là màu của đầu bên kia.
  return {
    diem: [...diem.values()].map((p) => ({ ky: p.ky, vt: viTri(p.tp), gia: p.ky === 'K' })),
    doan: kq.do.flatMap((d) => [{ tu: vt(d.p), den: vt(d.g), mau: mauDonBay(diem.get(d.q)) }, { tu: vt(d.g), den: vt(d.q), mau: mauDonBay(diem.get(d.p)) }]),
  };
}

const coKq = (th) => th.kq && !th.kq.loi;

/** Một câu tóm tắt để ghi dưới ảnh PNG. */
export function tomTatDonBay(th, { tenM, dv, n }) {
  if (!coKq(th)) return '';
  const { kq } = th;
  const luc = th.ten ? ` (${th.ten.charAt(0).toLowerCase()}${th.ten.slice(1)})` : '';
  return `Điểm M: ${tenM}${luc}. ${vietGon(kq.tong, n)} ${dv} gồm ${kq.pha.map((p) => `${p.m.chuoi(n)} ${dv} ${p.goi} (${p.ky})`).join(', ')}.`;
}

/** Bảng lượng từng pha: mỗi dòng một pha, mỗi cột một trường hợp. */
export function bangKetQua(giai, n) {
  const dong = new Map();
  giai.forEach((th, j) => {
    for (const p of coKq(th) ? th.kq.pha : []) {
      const khoa = p.loai === 'L' ? 'L' : p.khoa;
      if (!dong.has(khoa)) dong.set(khoa, { goi: p.goi, mau: mauDonBay(p), ky: [], m: [] });
      const d = dong.get(khoa);
      if (!d.ky.includes(p.ky)) d.ky.push(p.ky);
      d.m[j] = p.m;
    }
  });
  if (!dong.size) return null;
  const { dv } = giai;
  const nhieu = giai.length > 1;
  const tong = giai.find(coKq).kq.tong;
  const o = (x) => h('td', { class: 'so' }, x);
  return h('div', { class: 'cuon-ngang' }, h('table', { class: 'bang-gon' },
    h('thead', {}, h('tr', {}, h('th', {}, 'Pha'), nhieu ? giai.map((x) => h('th', { class: 'so' }, `${x.ten}, ${dv}`)) : [h('th', { class: 'so' }, dv), h('th', { class: 'so' }, '% cả hệ')])),
    h('tbody', {}, [...dong.values()].map((d) => h('tr', {},
      h('td', {}, h('span', { class: 'mau-o', style: `background:${d.mau}` }), `${d.ky.join(', ')}: ${d.goi}`),
      nhieu ? giai.map((th, j) => o(!coKq(th) ? '–' : d.m[j] ? d.m[j].chuoi(n) : '0'))
        : [o(d.m[0].chuoi(n)), o(d.m[0].nhan(100).chia(tong).chuoi(n))])))));
}

/** Khối 2 (theo chất) và khối 3 (bảng chéo pha × chất) của một trường hợp. */
export function khoiChatCheo(th, chat, n, dv) {
  const { kq } = th;
  const c = bangCheo(kq, chat, n);
  const o = (x) => h('td', { class: 'so' }, x);
  const th2 = (x) => h('th', { class: 'so' }, x);
  const bang = (dau, than) => h('div', { class: 'cuon-ngang' }, h('table', { class: 'bang-gon' }, h('thead', {}, h('tr', {}, dau)), h('tbody', {}, than)));
  const phaCong = c.hang.reduce((t, x) => t.cong(x.p.m), c.hang[0].p.m.nhan(0));
  return [
    h('h3', { style: 'margin:0' }, '2. Theo chất'),
    bang([h('th', {}, 'Chất'), th2(dv), th2('% cả hệ')], chat.map((x, i) => h('tr', {}, h('td', {}, x.ten), o(c.theoChat[i].chuoi(n)), o(kq.M.tp[x.k].chuoi(n))))),
    h('h3', { style: 'margin:0' }, `3. Bảng chéo: mỗi pha chứa bao nhiêu ${dv} mỗi chất`),
    bang([h('th', {}, 'Pha'), chat.map((x) => th2(x.ten)), th2('Cộng')], [
      c.hang.map((r) => h('tr', {}, h('td', {}, `${r.p.ky}: ${r.p.goi}`), r.o.map((x) => o(x.chuoi(n))), o(r.tong.chuoi(n)))),
      h('tr', {}, h('th', {}, 'Cộng'), c.tongCot.map((x) => o(x.chuoi(n))), o(phaCong.chuoi(n))),
    ]),
    c.lech && h('p', { class: 'bao canh-bao' }, 'Bảng chéo cộng lại không khớp khối 1 và khối 2 quá dung sai hiển thị (thường do làm tròn từng bước). Xem bước kiểm tra cân bằng trong lời giải.'),
  ];
}

/** Bảng trong lời giải. Cột có chữ (trạng thái, diễn biến) để xuống dòng được, cột số thì căn phải, không ngắt. */
export function bangBuoc({ cot, hang }) {
  const so = cot.map((_, i) => i > 0 && !hang.some((r) => /[A-Za-zÀ-ỹ]/.test(String(r[i] ?? ''))));
  return h('div', { class: 'cuon-ngang' }, h('table', { class: 'bang-gon' },
    h('thead', {}, h('tr', {}, cot.map((c, i) => h('th', { class: so[i] ? 'so' : null }, c)))),
    h('tbody', {}, hang.map((r) => h('tr', {}, r.map((c, i) => h('td', { class: so[i] ? 'so' : null }, veCongThuc(c))))))));
}

/** Phần tính phụ của một bước (nội suy, giải giao điểm), hiện thu gọn. */
const phanPhu = (p) => h('details', { class: 'phu-buoc' }, h('summary', {}, p.ten),
  h('div', { class: 'ds' }, (p.giai || []).map((x) => h('p', {}, veCongThuc(x))), (p.dong || []).map((x) => h('p', { class: 'cong-thuc' }, veCongThuc(x))), p.bang && bangBuoc(p.bang)));

/** Các bước giải [{ ten, giai, dong, bang?, phu? }] thành danh sách đánh số. */
export const dsBuoc = (buoc) => h('ol', { class: 'cac-buoc' }, buoc.map((b) => h('li', {}, h('h3', {}, b.ten),
  b.giai.map((x) => h('p', {}, veCongThuc(x))), b.dong.map((x) => h('p', { class: 'cong-thuc' }, veCongThuc(x))), b.bang && bangBuoc(b.bang),
  (b.doan || []).map((d) => [d.giai.map((x) => h('p', {}, veCongThuc(x))), d.dong.map((x) => h('p', { class: 'cong-thuc' }, veCongThuc(x)))]),
  (b.phu || []).map(phanPhu))));

/**
 * giai: [{ khoa, ten, kq, khongRo }] kèm giai.dv, giai.coTong; tab: khóa trường hợp đang xem.
 * mo: các mục đang mở, giữ lại khi vẽ lại. chat: [{ k, ten }]. giangToaDo(kq) → phần giảng về tọa độ.
 */
export function khoiLoiGiai({ giai, tab, n, cach, theo, hai, chat, mo, giangToaDo, khiDoiTab, khiDoiLamTron, khiDoiTheo, khiDoiTenM }) {
  const th = giai.find((x) => x.khoa === tab) || giai[0];
  const { kq } = th;
  const { dv } = giai;
  const coDonBay = coKq(th) && kq.do.length > 0;
  // Không trường hợp nào tính được (vd M rơi vào phần không có số liệu) thì chỉ nói vì sao, không hiện các nút làm tròn.
  const coSo = giai.some(coKq);
  const lech = cach === 'buoc' && coKq(th) && kq.canBang.reduce((a, d) => (d.lech.triTuyetDoi().soVoi(a.lech.triTuyetDoi()) > 0 ? d : a));
  const muc = (khoa, tieuDe, noiDung) => h('details', { open: mo[khoa], ontoggle: (e) => { mo[khoa] = e.target.open; } },
    h('summary', {}, tieuDe), h('div', { class: 'ds' }, noiDung));
  return [
    h('h2', { style: 'margin:0' }, 'Pha và chất tại M'),
    khiDoiTenM && h('button', { type: 'button', class: 'nut nho', style: 'justify-self:start', onclick: khiDoiTenM }, 'Đổi tên điểm M'),
    coSo && h('h3', { style: 'margin:0' }, '1. Theo pha'),
    bangKetQua(giai, n),
    coSo && !giai.coTong && h('p', { class: 'phu' }, 'Chưa nhập tổng lượng nên app tính cho 100 g, số ra cũng chính là % khối lượng của từng pha.'),
    coKq(th) && khoiChatCheo(th, chat, n, dv),
    coSo && giai.length > 1 && h('div', { class: 'ds' }, h('h3', { style: 'margin:0' }, 'Lời giải và hình vẽ cho'),
      nhomChon(giai.map((x) => [x.khoa, x.ten]), th.khoa, khiDoiTab, 'Trường hợp')),
    coSo && h('div', { class: 'lam-tron' },
      h('div', { class: 'o' }, h('span', {}, 'Làm tròn'), nhomChon([['hien', 'Khi hiện số'], ['buoc', 'Từng bước']], cach, (v) => khiDoiLamTron({ lamTron: v }), 'Cách làm tròn')),
      h('label', { class: 'o' }, h('span', {}, 'Số chữ số'), luaChon([0, 1, 2, 3, 4, 5, 6].map((x) => [String(x), String(x)]), String(n), (v) => khiDoiLamTron({ soChuSo: Number(v) }))),
      !hai && h('label', { class: 'o' }, h('span', {}, 'Đo đoạn theo'), luaChon([['', 'App tự chọn'], ...chat.map((c) => [c.k, `% ${c.ten}`])], theo || '', (v) => khiDoiTheo(v || null)))),
    coSo && h('p', { class: 'phu', style: 'margin:0' }, cach === 'buoc' ? 'Mỗi kết quả làm tròn rồi mới dùng để tính tiếp, như bấm máy trên lớp.' : 'Tính bằng số đầy đủ, chỉ làm tròn khi viết ra.'),
    lech && h('p', { class: `bao ${lech.lech.laKhong() ? 'tot' : 'canh-bao'}` }, lech.lech.laKhong() ? 'Làm tròn từng bước mà cân bằng vẫn khớp.'
      : `Làm tròn từng bước nên cộng các pha lại lệch so với ban đầu, nhiều nhất ${lech.lech.triTuyetDoi().chuoi(n)} ${dv} ở ${lech.k ? lech.ten : 'tổng lượng'}${lech.pt ? ` (${lech.pt.triTuyetDoi().chuoi(2)} %)` : ''}. Xem bảng ở bước cuối.`),
    kq?.loi && h('p', { class: 'bao loi' }, kq.loi),
    th.khongRo && h('p', { class: 'bao canh-bao' }, th.khongRo),
    coKq(th) && muc('giai', 'Lời giải từng bước', dsBuoc(kq.buoc)),
    coDonBay && muc('viSao', 'Vì sao lấy đoạn ở phía đối diện?', viSaoNguoc(kq, { n, dv, chat })),
    coDonBay && muc('toaDo', hai ? 'Vì sao các pha nằm trên một đường ngang?' : 'Tọa độ và độ dài trên tam giác', giangToaDo(kq)),
  ];
}
