// Khối bài tập ở cột bên của màn giản đồ: chọn dạng bài (theo tên, hoặc theo thao tác + điều kiện dừng + cần tìm),
// nhập số đề cho, xem đề bài bằng lời, đáp số, lời giải 5 bước và kiểm tra chéo; đường đi vẽ lên giản đồ.
// Phần giải nằm ở js/tinh (dang-bai.js), ở đây chỉ đọc ô nhập và hiện kết quả.
import { h, luaChon, nhomChon, oNhap } from '../giao-dien/dom.js';
import { veCongThuc } from '../giao-dien/bieu-thuc.js';
import { vietGon } from '../tinh/don-bay.js';
import { KHOI_LUONG } from '../tinh/don-vi.js';
import { docSo, vietNguyen } from '../tinh/lam-tron.js';
import { PhanSo } from '../tinh/phan-so.js';
import { DUNG, NHOM, O, THAO_TAC, TIM, boiCanh, chatRan2, danhMuc, doiBo, ghep, luaChonO, lyDoKhong, oCua, tenDiem, timDang } from '../tinh/dang-bai.js';
import { chatRan3 } from '../tinh/bai-3ct.js';
import { bangBuoc, bangKetQua, dsBuoc, hinhDonBay } from './loi-giai.js';

const tenDv = (bai) => KHOI_LUONG[bai?.dv]?.ten || 'g';
export const tenDang = (laHai, id) => {
  const d = timDang(laHai, id);
  return d ? `Dạng ${d.so}. ${d.ten}` : '';
};
/** Các mục đòn bẩy tính được của kết quả bài. */
const dsDB = (kq) => (kq?.donBay || []).filter((x) => x.kq && !x.kq.loi);
const tenDB = (x) => x.ten || 'Điểm cuối';
const thuong = (s) => s.charAt(0).toLowerCase() + s.slice(1);

/** Nhãn ô k của dạng d: thay {muoi}, {B} bằng tên muối; ô khối lượng ghi thêm đơn vị. */
function nhanO(d, k, chat, dv) {
  const chu = (d.nhan?.[k] || O[k].nhan).replace('{muoi}', chat.A.ten).replace('{B}', chat.B?.ten || '');
  return O[k].loai === 'luong' ? chu.replace(/( \(|$)/, `, ${dv}$1`) : chu;
}

/** Bộ ba ô của bài: lấy từ bài đã lưu, thiếu thì theo dạng. */
function boCua(laHai, bai) {
  const d = bai?.dang ? timDang(laHai, bai.dang) : null;
  return { tac: bai?.tac || d?.tac || 'doc', dung: bai?.dung || d?.dung[0] || 'khong', tim: bai?.tim || d?.tim[0] || 'pha' };
}

/** Trạng thái khi chọn dạng id: giữ số đã gõ, ô còn trống thì lấy từ điểm M và tổng lượng đang đặt. */
export function chonDang(bai, id, g, laHai) {
  const d = timDang(laHai, id);
  const de = { ...(bai?.de || {}) };
  const dien = { m: g.tongLuong?.so?.trim(), a: g.M?.a, b: g.M?.b, t: g.M?.t };
  for (const [k, v] of Object.entries(dien)) if ((de[k] ?? '') === '' && v) de[k] = k === 'm' ? v : vietNguyen(v);
  return { dang: d?.id || id, tac: d?.tac, dung: d?.dung[0], tim: d?.tim[0], de, dv: bai?.dv || g.tongLuong?.dv || 'g', mo: false };
}

/** Ô k của dạng d có được để trống không. */
const choTrong = (d, k) => !!O[k].tuy || !!d.tuy?.includes(k);

/** Đọc ô nhập rồi giải. Trả về { kq } (kết quả của dạng bài) hoặc { loi: [câu] } khi ô nhập chưa đúng. */
export function giaiBai({ du, laHai }, bai, { n, cach, tenDiem: tenDat, duongPhu }) {
  const d = bai?.dang ? timDang(laHai, bai.dang) : null;
  if (!d) return { loi: ['Chưa chọn dạng bài.'] };
  if (!d.lam) return { loi: lyDoKhong(laHai, d) };
  const dv = tenDv(bai);
  const de = { tim: d.tim.includes(bai.tim) ? bai.tim : d.tim[0] };
  const loi = [];
  const c = boiCanh(du, laHai, { n, cach, dv, tenDiem: tenDat, duongPhu }, Number(bai.de?.lop) || 0);
  for (const k of oCua(d, bai.de)) {
    const o = O[k];
    const chu = String(bai.de?.[k] ?? '').trim();
    const ten = nhanO(d, k, du.chat, dv);
    if (o.loai === 'lop') de[k] = Number(chu) || 0;
    else if (o.loai === 'chat') de[k] = ['A', 'B', 'W'].includes(chu) ? chu : 'W';
    else if (o.loai === 'chu') de[k] = tenDiem(chu, o.macDinh);
    else if (o.loai === 'chon') {
      const ds = luaChonO(d, k, c);
      de[k] = ds.some(([v]) => v === chu) ? chu : ds[0]?.[0];
    } else if (o.loai === 'ran') {
      if (chu) de[k] = chu;
      else loi.push(`Chưa chọn ô "${ten}".`);
    } else {
      const x = docSo(chu);
      if (x.trong) {
        if (!choTrong(d, k)) loi.push(`Chưa nhập ô "${ten}".`);
      } else if (x.loi) loi.push(`Ô "${ten}": ${x.loi}`);
      else de[k] = PhanSo.tao(x.giaTri);
    }
  }
  if (loi.length) return { loi };
  return { kq: d.giai(c, de) };
}

/** Phần vẽ lên giản đồ: { duong, donBay, mocA, mocT } (hai mốc trục chỉ dùng cho hệ 2 cấu tử). null nếu bài không có hình. */
export function hinhBai(ketQua, laHai, chonDB, n) {
  const kq = ketQua?.kq;
  if (!kq || kq.khongDuoc) return null;
  const vt = laHai ? (d) => ({ a: d.a.so(), T: d.t.so() }) : (d) => ({ a: d.tp.A.so(), b: d.tp.B.so() });
  const duong = { diem: kq.hinh.diem.map((d) => ({ ky: d.ky, vai: d.vai, vt: vt(d) })), mui: kq.hinh.mui };
  const db = dsDB(kq);
  const x = db[Math.min(chonDB, db.length - 1)];
  const viTri = laHai ? (tp) => ({ a: tp.A.so(), T: x.t.so() }) : (tp) => ({ a: tp.A.so(), b: tp.B.so() });
  const khac = (ds) => ds.filter((v, i) => ds.findIndex((w) => w.soVoi(v) === 0) === i);
  const diem = laHai ? kq.hinh.diem : [];
  return {
    duong, donBay: x?.dung ? hinhDonBay(x.dung, viTri) : null,
    mocA: laHai ? khac([...diem.map((d) => d.a), ...(x?.dung ? x.dung.pha.map((p) => p.tp.A) : [])]) : [],
    mocT: khac(diem.map((d) => d.t)).map((t) => ({ T: t.so(), chu: vietGon(t, n) })),
  };
}

/** Phần kiểm tra chéo: mỗi khối một lần cân bằng. */
const veCheo = (kc) => h('div', { class: 'ds cheo' }, kc.buoc.map((b) => h('div', { class: 'ds' },
  b.ten && h('h4', {}, b.ten), b.giai.map((x) => h('p', {}, veCongThuc(x))), b.dong.map((x) => h('p', { class: 'cong-thuc' }, veCongThuc(x))), b.bang && bangBuoc(b.bang))));

function veKetQua(ketQua, { dv, n, chonDB, mo, khiChonDB }) {
  if (ketQua.loi) return h('div', { class: 'bao loi' }, h('ul', {}, ketQua.loi.map((x) => h('li', {}, x))));
  const { kq } = ketQua;
  const deBai = kq.de && h('div', { class: 'de-bai ds' }, h('h3', {}, 'Đề bài'), h('p', {}, kq.de));
  if (kq.khongDuoc) {
    return h('div', { class: 'ds' }, deBai, h('div', { class: 'bao canh-bao ds' }, h('strong', {}, 'Bài này không làm được'), kq.khongDuoc.map((x) => h('p', {}, x))));
  }
  const muc = (khoa, tieuDe, noiDung, macDinh = false) => h('details', { open: mo[khoa] ?? macDinh, ontoggle: (e) => { mo[khoa] = e.target.open; } },
    h('summary', {}, tieuDe), h('div', { class: 'ds' }, noiDung));
  const db = dsDB(kq);
  const kc = kq.kiemCheo;
  return h('div', { class: 'ds' },
    deBai,
    h('h3', {}, 'Đáp số'),
    h('ul', { class: 'ket-qua' }, kq.ketQua.map((x) => h('li', {}, x))),
    kc && h('p', { class: kc.khop ? 'phu' : 'bao canh-bao' }, `Kiểm tra chéo bằng đặt ẩn: ${thuong(kc.ket)}`),
    muc('buoc', 'Lời giải 5 bước', dsBuoc(kq.buoc), true),
    kc && muc('cheo', `Kiểm tra chéo bằng đặt ẩn (${kc.khop ? 'khớp' : 'có lệch'})`, veCheo(kc)),
    kq.dienBien && h('h3', {}, 'Diễn biến'), kq.dienBien && h('div', { class: 'dien-bien' }, bangBuoc(kq.dienBien)),
    db.length > 0 && h('h3', {}, db.length === 1 && db[0].ten ? `Lượng từng pha (${thuong(db[0].ten)})` : 'Lượng từng pha'),
    db.length > 0 && bangKetQua(Object.assign(db.map((x, i) => ({ ...x, khoa: String(i), ten: tenDB(x) })), { dv }), n),
    db.length > 1 && h('div', { class: 'ds' }, h('span', { class: 'phu' }, 'Đòn bẩy vẽ trên giản đồ'),
      nhomChon(db.map((x, i) => [String(i), tenDB(x)]), String(Math.min(chonDB, db.length - 1)), (v) => khiChonDB(Number(v)), 'Đòn bẩy vẽ trên giản đồ')),
    db.map((x, i) => muc(`db${i}`, `Đòn bẩy từng bước${db.length > 1 ? `: ${thuong(tenDB(x))}` : ''}`, dsBuoc(x.kq.buoc))));
}

/** Chọn dạng bài theo tên: nhóm theo thao tác, dạng không làm được ở loại hệ này vẫn hiện nhưng không chọn được. */
function chonTen(laHai, d, khiChon) {
  const ghi = (x) => (x.lam ? '' : x.khong ? ` (${laHai ? 'chỉ có ở hệ 3 cấu tử' : 'chỉ có ở hệ 2 cấu tử'})` : ` (sẽ làm ở phần ${x.sau})`);
  const ds = danhMuc(laHai);
  return h('select', { 'aria-label': 'Dạng bài', onchange: (e) => khiChon(e.target.value) },
    h('option', { value: '', selected: !d }, 'Chọn dạng bài'),
    NHOM.map((ten, i) => h('optgroup', { label: ten }, ds.filter((x) => x.nhom === i)
      .map((x) => h('option', { value: x.id, selected: d?.id === x.id, disabled: !x.lam }, `${x.so}. ${x.ten}${ghi(x)}`)))));
}

/** Ba dạng có điều kiện dừng chọn được, thì vẽ tia đi từ hệ đầu và cho bấm lên tia. */
const DANG_TIA = { 'bay-hoi-diem': 'bay-hoi', 'them-nuoc-phan-tram': 'them-nuoc', 'them-muoi-bao-hoa': 'them-muoi' };

/** Tia của bài đang chọn: { tac, dau, cuoi } theo % (hệ 2 cấu tử kèm nhiệt độ t), null nếu không vẽ được. */
export function tiaCua(du, laHai, bai) {
  const tac = DANG_TIA[bai?.dang];
  if (!tac) return null;
  const so = (k) => {
    const d = docSo(String(bai.de?.[k] ?? ''));
    return d.giaTri === undefined ? null : Number(d.giaTri);
  };
  const lop = Number(bai.de?.lop) || 0;
  const [a, b, t] = [so('a'), laHai ? 0 : so('b'), laHai ? so('t') : null];
  if (a == null || b == null || (laHai && t == null) || a < 0 || b < 0 || a + b > 100) return null;
  let cuoi = null;
  if (tac === 'them-nuoc') cuoi = { a: 0, b: 0 };
  else if (tac === 'bay-hoi') cuoi = laHai ? { a: 100, b: 0 } : a + b > 0 ? { a: (a * 100) / (a + b), b: (b * 100) / (a + b) } : null;
  else {
    const c = boiCanh(du, laHai, { n: 2, cach: 'hien', dv: 'g' }, lop);
    const X = luaChonO(timDang(laHai, bai.dang), 'ran', c).length
      ? (laHai ? chatRan2(c.lop) : chatRan3(c)).find((x) => x.khoa === bai.de.ran) : null;
    if (X) cuoi = laHai ? { a: X.x.so(), b: 0 } : { a: X.tp.A.so(), b: X.tp.B.so() };
  }
  if (!cuoi || Math.hypot(cuoi.a - a, cuoi.b - b) < 1e-9) return null;
  return { tac, lop, dau: { a, b, t }, cuoi: { ...cuoi, t } };
}

/** Bấm lên tia ở phần s (0 đến 1) tính từ hệ đầu: điền % tại chỗ đó vào bài. Trả về bài mới. */
export function chonTrenTia(bai, tia, s, laHai) {
  const tai = (k) => tia.dau[k] + s * (tia.cuoi[k] - tia.dau[k]);
  const pt = { a: tai('a'), b: tai('b') };
  pt.w = 100 - pt.a - pt.b;
  // Đo theo chất thay đổi nhiều nhất dọc tia để số 2 chữ số vẫn xác định điểm đủ chính xác.
  const doi = { a: Math.abs(tia.cuoi.a - tia.dau.a), b: Math.abs(tia.cuoi.b - tia.dau.b), w: Math.abs(tia.cuoi.a + tia.cuoi.b - tia.dau.a - tia.dau.b) };
  const k = laHai ? 'a' : ['w', 'a', 'b'].reduce((u, v) => (doi[v] > doi[u] + 1e-9 ? v : u));
  const x = vietNguyen(String(Math.round(pt[k] * 100) / 100));
  const de = { ...bai.de };
  if (bai.dang === 'them-nuoc-phan-tram') Object.assign(de, { cachDung: 'pt', k: k === 'w' ? 'W' : k.toUpperCase(), x });
  else Object.assign(de, { cachDung: 'so', aP: '', bP: '', wP: '', [`${k}P`]: x });
  return { ...bai, dung: bai.dang === 'them-nuoc-phan-tram' ? 'phan-tram' : 'diem', de, mo: true };
}

/**
 * Khối bài tập. bai: trạng thái lưu trong phiên { dang, tac, dung, tim, de: { ô: chuỗi }, dv, mo (đang hiện lời giải) } hoặc null.
 * ketQua: kết quả giaiBai đang hiện. khiNhap(): vừa gõ vào ô (chỉ cần lưu); khiDoi(baiMoi, giaiNgay): đổi dạng, đơn vị, nhiệt độ hoặc bấm Giải.
 */
export function khoiBaiTap({ du, laHai, g, bai, ketQua, chonDB, n, cach, mo, khiNhap, khiDoi, khiBo, khiChonDB, khiDoiLamTron }) {
  const d = bai?.dang ? timDang(laHai, bai.dang) : null;
  const bo = boCua(laHai, bai);
  const doiBa = (k, v) => {
    const moi = doiBo(laHai, bo, k, v);
    const { muc } = ghep(laHai, moi.tac, moi.dung, moi.tim);
    const chon = muc && chonDang(bai, muc.id, g, laHai);
    // Ba dạng có "Cách cho điểm dừng": chọn theo điều kiện dừng ở ba ô thao tác.
    if (chon && ['bay-hoi-diem', 'them-nuoc-phan-tram', 'them-muoi-bao-hoa'].includes(muc.id)) {
      const toi = muc.id === 'them-nuoc-phan-tram' ? (laHai ? 'duong' : 'diem') : 'so';
      chon.de.cachDung = moi.dung === 'phan-tram' ? 'pt' : moi.dung === 'bao-hoa' ? 'bao-hoa' : toi;
    }
    khiDoi(muc ? { ...chon, ...moi } : { de: {}, dv: 'g', ...bai, dang: null, ...moi, mo: false }, false);
  };
  const khong = danhMuc(laHai).filter((x) => !x.lam);
  const dau = [
    h('h2', { style: 'margin:0' }, 'Bài tập'),
    oNhap('Dạng bài', chonTen(laHai, d, (id) => khiDoi(id ? chonDang(bai, id, g, laHai) : null, false))),
    h('div', { class: 'bai-luoi bo-ba' },
      oNhap('Thao tác', luaChon(THAO_TAC, bo.tac, (v) => doiBa('tac', v))),
      oNhap('Điều kiện dừng', luaChon(DUNG, bo.dung, (v) => doiBa('dung', v))),
      oNhap('Cần tìm', luaChon(TIM, bo.tim, (v) => doiBa('tim', v)))),
    khong.length > 0 && h('details', { class: 'phu' }, h('summary', {}, `Vì sao có ${khong.length} dạng không chọn được ở hệ ${laHai ? 2 : 3} cấu tử`),
      h('ul', { class: 'ket-qua' }, khong.map((x) => h('li', {}, lyDoKhong(laHai, x).join(' '))))),
  ];
  if (!bai) {
    return [...dau, h('p', { class: 'phu', style: 'margin:0' }, 'Chọn dạng bài theo tên, hoặc chọn thao tác, điều kiện dừng và đại lượng cần tìm. Nhập số đề cho rồi bấm Giải: app viết lại đề bằng lời, giải 5 bước, kiểm tra chéo bằng đặt ẩn và vẽ đường đi lên giản đồ. Bài không làm được thì app nói vì sao.')];
  }
  if (!d || !d.lam) {
    const { ly } = ghep(laHai, bo.tac, bo.dung, bo.tim);
    return [...dau, h('div', { class: 'bao canh-bao ds' }, h('strong', {}, 'Chưa giải được tổ hợp này'), ly.map((x) => h('p', {}, x)))];
  }
  const dv = tenDv(bai);
  const lop = Number(bai.de.lop) || 0;
  const c = boiCanh(du, laHai, { n, cach, dv, tenDiem: g.tenDiem, duongPhu: g.duongPhu }, lop);
  const doi = (k, v, veLai = false) => {
    bai.de[k] = v;
    if (veLai) khiDoi(bai, false);
    else khiNhap();
  };
  const dsO = oCua(d, bai.de);
  const o = dsO.map((k) => {
    const { loai } = O[k];
    const tuy = choTrong(d, k);
    const ten = nhanO(d, k, du.chat, dv);
    if (loai === 'lop') return oNhap(ten, luaChon(du.lop.map((l, i) => [String(i), `${vietNguyen(l.nhietDo)} °C`]), String(lop), (v) => doi(k, v, true)));
    if (loai === 'chat') {
      if (!['A', 'B', 'W'].includes(bai.de[k])) bai.de[k] = 'W';
      return oNhap(ten, luaChon([['W', 'H₂O'], ['A', du.chat.A.ten], ['B', du.chat.B?.ten || '']], bai.de[k], (v) => doi(k, v)));
    }
    if (loai === 'ran' || loai === 'chon') {
      const ds = luaChonO(d, k, c);
      if (!ds.some(([v]) => v === bai.de[k])) bai.de[k] = ds[0]?.[0] || '';
      // Đổi cách tìm thì các ô nhập đổi theo, nên vẽ lại khối.
      return oNhap(ten, ds.length ? luaChon(ds, bai.de[k], (v) => doi(k, v, loai === 'chon')) : h('span', { class: 'phu' }, 'Bảng chưa có chất rắn hợp với dạng này'));
    }
    return oNhap(ten, h('input', { type: 'text', inputmode: loai === 'nhiet' || loai === 'chu' ? 'text' : 'decimal', autocomplete: 'off', value: bai.de[k] ?? '', 'aria-label': ten,
      placeholder: tuy ? (loai === 'chu' ? `để trống: ${O[k].macDinh}` : 'để trống được') : '', oninput: (e) => doi(k, e.target.value) }));
  });
  const coLuong = dsO.some((k) => O[k].loai === 'luong');
  const canHai = d.haiNhiet && (!Array.isArray(du.lop) || du.lop.length < 2);
  const form = h('form', { class: 'ds', onsubmit: (e) => { e.preventDefault(); khiDoi({ ...bai, mo: true }, true); } },
    h('div', { class: 'bai-luoi' }, o,
      coLuong && oNhap('Đơn vị khối lượng', luaChon(Object.entries(KHOI_LUONG).map(([k, v]) => [k, v.ten]), bai.dv || 'g', (v) => { bai.dv = v; khiDoi(bai, false); }))),
    canHai && h('p', { class: 'bao canh-bao' }, 'Dạng này cần hai nhiệt độ: chọn thêm nhiệt độ thứ hai ở thanh phía trên giản đồ.'),
    h('div', { class: 'bai-nut' }, h('button', { class: 'nut chinh' }, 'Giải'), bai.mo && h('button', { type: 'button', class: 'nut', onclick: khiBo }, 'Bỏ bài')));
  const lamTron = h('div', { class: 'lam-tron' },
    h('div', { class: 'o' }, h('span', {}, 'Làm tròn'), nhomChon([['hien', 'Khi hiện số'], ['buoc', 'Từng bước']], cach, (v) => khiDoiLamTron({ lamTron: v }), 'Cách làm tròn')),
    h('label', { class: 'o' }, h('span', {}, 'Số chữ số'), luaChon([0, 1, 2, 3, 4, 5, 6].map((x) => [String(x), String(x)]), String(n), (v) => khiDoiLamTron({ soChuSo: Number(v) }))));
  const hienBai = bai.mo && ketQua?.kq && !ketQua.kq.khongDuoc;
  return [...dau, form, lamTron,
    hienBai && g.M && h('p', { class: 'phu', style: 'margin:0' }, 'Đang vẽ bài tập nên điểm M và đòn bẩy tại M tạm ẩn. Bấm "Bỏ bài" để xem lại.'),
    bai.mo && ketQua && veKetQua(ketQua, { dv, n, chonDB, mo, khiChonDB })];
}
