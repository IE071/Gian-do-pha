// Hộp dán bảng: đọc chữ dán vào, đoán cột, cho xem trước và sửa vai trò cột rồi mới đưa vào bảng.
import { h, thay, luaChon, oNhap } from '../giao-dien/dom.js';
import { moHop } from '../giao-dien/hop-thoai.js';
import { COT, docBang, doanCot, doanDonVi, gomTheoNhietDo, laNamNgang, sangDong, xoayBang } from '../du-lieu/doc-bang.js';
import { DON_VI } from '../tinh/don-vi.js';
import { hienCongThuc } from '../tinh/cong-thuc.js';
import { laHai, soNhietDo, vietNhietDo } from '../du-lieu/he.js';

const XEM_TOI_DA = 40;

/**
 * Trả về null nếu thôi. Hệ 3 cấu tử: { nhom: [{ nhietDo, dong }], donVi, thayCu },
 * nhietDo = '' nghĩa là bảng dán không có cột nhiệt độ, đưa vào bảng đang mở. Hệ 2 cấu tử: { dong: [{ t, a, pha }], donVi, thayCu }.
 */
export function hopDanBang({ he, bang, chu = '' }) {
  let tho = null;
  let vai = [];
  let donVi = bang.donVi;
  let phaTheoDongTren = false;
  let thayCu = false;
  let kq = null;
  const hai = laHai(he);
  let goc = null; // bảng đọc được, chưa xoay
  let ngang = false;
  let phaChung = '';
  let donViDoan = false;
  const ten = { ...COT, a: hienCongThuc(he.muoiA), b: hienCongThuc(he.muoiB) };
  if (hai) delete ten.b;
  const oChu = h('textarea', {
    rows: 6, value: chu, spellcheck: 'false', 'aria-label': 'Bảng cần dán',
    placeholder: `Chép bảng trong Excel, Word hoặc PDF rồi dán vào đây.\n${hai ? 'Mỗi dòng một điểm: nhiệt độ, độ tan, pha rắn. Bảng in nằm ngang cũng được.' : 'Mỗi dòng một điểm: nhiệt độ, % từng muối, pha rắn.'}`,
    oninput: () => doc(),
  });
  const xem = h('div', { class: 'ds' });

  function doc() {
    goc = docBang(oChu.value);
    ngang = hai && laNamNgang(goc);
    const dv = doanDonVi(oChu.value);
    donViDoan = !!dv;
    donVi = dv || bang.donVi;
    xoay();
  }

  function xoay() {
    tho = ngang ? xoayBang(goc) : goc;
    vai = doanCot(tho, he.muoiA, hai ? '' : he.muoiB);
    ve();
  }

  const oChon = (chu, gt, doi) => h('label', { class: 'chon' }, h('input', { type: 'checkbox', checked: gt, onchange: (e) => doi(e.target.checked) }), chu);

  function ve() {
    kq = null;
    if (!tho.hang.length) {
      thay(xem, oChu.value.trim() && h('p', { class: 'bao canh-bao' }, 'Chưa thấy dòng số nào trong phần vừa dán.'));
      return;
    }
    const { dong, canhBao } = sangDong(tho, vai, { phaTheoDongTren, donVi, phaChung: hai ? phaChung.trim() : '' });
    // Bảng độ tan của một muối thường không ghi pha rắn, nên hệ 2 cấu tử không bắt buộc cột này.
    const coPha = vai.includes('pha');
    const thieu = (hai ? ['nhietDo', 'a'] : ['a', 'b', 'pha']).filter((v) => !vai.includes(v));
    const nhom = hai ? [] : gomTheoNhietDo(dong);
    kq = thieu.length ? null : { ...(hai ? { dong: dong.map((d) => ({ t: d.nhietDo, a: d.a, pha: d.pha })) } : { nhom }), donVi, get thayCu() { return thayCu; } };
    const coSan = hai ? bang.dong.length > 0
      : nhom.some((n) => n.nhietDo === '' ? bang.dong.length : he.bang.some((b) => soNhietDo(b.nhietDo) === Number(n.nhietDo) && b.dong.length));
    const thieuPha = dong.filter((d) => !d.pha).length;
    const oDem = h('p', { hidden: !hai || !thieuPha, class: 'bao canh-bao' }, `${thieuPha === dong.length ? 'Chưa dòng nào' : `${thieuPha} dòng chưa`} có pha rắn, đưa vào bảng rồi bạn ghi thêm.`);
    thay(xem,
      h('p', { class: 'phu' }, 'Xem trước. Cột nào app đoán sai thì chọn lại ở dòng đầu.'),
      hai && oChon('Bảng in nằm ngang: mỗi cột là một nhiệt độ', ngang, (v) => { ngang = v; xoay(); }),
      h('div', { class: 'cuon-ngang' }, h('table', { class: 'bang-gon xem-truoc' },
        h('thead', {}, h('tr', {}, vai.map((v, c) => h('th', {},
          luaChon(Object.entries(ten), v, (moi) => {
            if (moi !== 'bo') vai = vai.map((x) => (x === moi ? 'bo' : x));
            vai[c] = moi;
            ve();
          }, { 'aria-label': `Cột ${c + 1}` }),
          tho.tieuDe?.[c])))),
        h('tbody', {}, tho.hang.slice(0, XEM_TOI_DA).map((d) => h('tr', {}, d.map((o, c) => h('td', { class: vai[c] === 'bo' ? 'mo' : null }, o))))))),
      tho.hang.length > XEM_TOI_DA && h('p', { class: 'phu' }, `Còn ${tho.hang.length - XEM_TOI_DA} dòng nữa không hiện ở đây.`),
      thieu.length > 0 && h('p', { class: 'bao loi' }, `Chưa biết cột nào là ${thieu.map((v) => (v === 'pha' || v === 'nhietDo' ? ten[v].toLowerCase() : ten[v])).join(', ')}.`),
      canhBao.length > 0 && h('div', { class: 'bao canh-bao' }, h('ul', {}, canhBao.map((c) => h('li', {}, c)))),
      h('div', { class: 'luoi-o' },
        oNhap(donViDoan ? 'Đơn vị (đoán theo chữ trong bảng, kiểm lại)' : 'Đơn vị của số liệu', luaChon(Object.entries(DON_VI).map(([k, v]) => [k, v.ten]), donVi, (v) => { donVi = v; donViDoan = false; ve(); })),
        hai && oNhap(coPha ? 'Pha rắn cho các ô trống' : 'Pha rắn của mọi dòng', h('input', {
          type: 'text', value: phaChung, placeholder: `vd ${he.muoiA}`, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', onchange: (e) => { phaChung = e.target.value; ve(); } }))),
      coPha && oChon('Ô pha rắn trống thì lấy theo dòng trên (bảng in có ô gộp)', phaTheoDongTren, (v) => { phaTheoDongTren = v; ve(); }),
      coSan && oChon(hai ? 'Thay hết các dòng đang có trong bảng đang mở' : 'Thay hết các dòng đang có ở cùng nhiệt độ', thayCu, (v) => { thayCu = v; }),
      oDem,
      !thieu.length && h('p', {}, `Sẽ đưa vào ${dong.length} dòng${hai ? '' : `: ${nhom.map((n) => `${n.nhietDo === '' ? 'bảng đang mở' : vietNhietDo(n.nhietDo)} (${n.dong.length})`).join(', ')}`}.`));
  }

  if (chu) doc();
  const hop = moHop({
    tieuDe: 'Dán bảng độ tan', rong: true, noiDung: [oChu, xem],
    nut: [{ chu: 'Thôi', viec: () => null }, { chu: 'Đưa vào bảng', loai: 'chinh', viec: () => kq || (oChu.focus(), false) }],
  });
  if (!chu) oChu.focus();
  return hop;
}
