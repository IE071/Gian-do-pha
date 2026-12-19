// Công cụ và cài đặt: tính khối lượng mol, bộ nguyên tử khối, cách làm tròn.
import { h, luaChon, nhomChon, oNhap, thay } from '../giao-dien/dom.js';
import { thongBao } from '../giao-dien/hop-thoai.js';
import { app } from '../ung-dung.js';
import { hienCongThuc, khoiLuongMol, phanTich, phanTramNguyenTo, phanTramTungPhan } from '../tinh/cong-thuc.js';
import { tenChat, tenKhoang } from '../tinh/ten-chat.js';
import { IUPAC, NGUON_IUPAC, TEN_BO, TREN_LOP } from '../tinh/nguyen-tu-khoi.js';
import { docSo, vietNguyen, vietSo } from '../tinh/lam-tron.js';

let congThucCu = 'MgSO4·7H2O';

function ketQuaMol(ct, sangNguyenTo) {
  const n = app.caiDat.soChuSo;
  const bo = app.bo();
  let M;
  try {
    M = khoiLuongMol(ct, bo);
  } catch (e) {
    return h('div', { class: 'bao loi' }, h('p', {}, e.message),
      e.thieu && h('button', { type: 'button', class: 'nut nho', onclick: () => sangNguyenTo(e.thieu[0]) }, 'Điền nguyên tử khối'));
  }
  const phan = phanTramTungPhan(ct, bo);
  const bang = (tieuDe, dong) => h('table', { class: 'bang-gon' },
    h('thead', {}, h('tr', {}, h('th', {}, tieuDe), h('th', { class: 'so' }, 'g/mol'), h('th', { class: 'so' }, '%'))),
    h('tbody', {}, dong.map(([a, b, c]) => h('tr', {}, h('td', {}, a), h('td', { class: 'so' }, vietSo(b, n)), h('td', { class: 'so' }, vietSo(c, n))))));
  const soMol = (x) => (x.soVoi(1) === 0 ? '' : `${vietNguyen(x.so())} × `);
  return h('div', { class: 'ds' },
    h('p', { style: 'margin:0' }, h('strong', {}, hienCongThuc(ct)), [tenChat(ct), tenKhoang(ct)].filter(Boolean).map((t) => `, ${t}`).join(''),
      h('br'), 'M = ', h('strong', { class: 'so' }, vietSo(M, n)), ` g/mol (bộ ${bo.ten.toLowerCase()})`),
    phan.length > 1 && bang('Theo từng phần', phan.map((p) => [soMol(p.heSo) + hienCongThuc(p.goc), p.khoiLuong, p.pt])),
    bang('Theo nguyên tố', phanTramNguyenTo(ct, bo).map((x) => [soMol(x.soNguyenTu) + x.kyHieu, x.khoiLuong, x.pt])));
}

export function manCongCu() {
  const el = h('div', { class: 'trang' });

  function ve(canDien = null) {
    const { ntk } = app.caiDat;
    const lop = ntk.bo !== 'iupac';
    const goc = lop ? TREN_LOP : IUPAC;
    const sua = lop ? ntk.suaLop : ntk.suaIupac;
    const ghi = async (doi) => {
      await app.luuCaiDat({ ntk: { ...ntk, ...doi } });
      ve();
    };
    const ghiSua = (moi) => ghi(lop ? { suaLop: moi } : { suaIupac: moi });

    // Khối lượng mol
    const kq = h('div');
    const tinh = () => thay(kq, congThucCu.trim() ? ketQuaMol(congThucCu, (kh) => ve(kh)) : null);
    const oCt = h('input', { type: 'text', value: congThucCu, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
      oninput: (e) => { congThucCu = e.target.value; tinh(); } });
    tinh();

    // Nguyên tử khối
    const oNguyenTo = (kh) => {
      const gt = sua[kh] ?? goc[kh];
      const daSua = sua[kh] !== undefined;
      return h('label', { class: 'nt' }, h('span', {}, kh, daSua && h('span', { class: 'phu', title: 'Đã sửa tay' }, ' *')),
        h('input', { type: 'text', inputmode: 'decimal', class: 'so', value: vietNguyen(gt), 'aria-label': `Nguyên tử khối ${kh}`, onchange: (e) => {
          const d = docSo(e.target.value);
          const moi = { ...sua };
          if (d.trong || d.giaTri === goc[kh]) delete moi[kh];
          else if (d.loi || Number(d.giaTri) <= 0) {
            thongBao(`Nguyên tử khối của ${kh} phải là số dương`, { loi: true });
            e.target.value = vietNguyen(gt);
            return;
          } else moi[kh] = d.giaTri;
          ghiSua(moi);
        } }));
    };
    const ds = [...new Set([...Object.keys(goc), ...Object.keys(sua)])];
    const chuaCo = Object.keys(IUPAC).filter((k) => !ds.includes(k));
    let kh = canDien && chuaCo.includes(canDien) ? canDien : chuaCo.includes('N') ? 'N' : chuaCo[0];
    const oGt = h('input', { type: 'text', inputmode: 'decimal', placeholder: 'vd 14', 'aria-label': 'Nguyên tử khối' });
    const nutIupac = h('button', { type: 'button', class: 'nut nho', onclick: () => { oGt.value = vietNguyen(IUPAC[kh]); } });
    const ghiNut = () => { nutIupac.textContent = `Lấy số IUPAC (${vietNguyen(IUPAC[kh])})`; };
    if (chuaCo.length) ghiNut();
    const themNt = chuaCo.length > 0 && h('div', { class: 'ds' }, h('h3', { style: 'margin:0' }, 'Thêm nguyên tố còn thiếu'),
      h('div', { class: 'luoi-o' }, oNhap('Nguyên tố', luaChon(chuaCo.map((k) => [k, k]), kh, (v) => { kh = v; ghiNut(); })), oNhap('Nguyên tử khối', oGt)),
      h('div', { class: 'hang-nut' }, nutIupac, h('button', { type: 'button', class: 'nut nho chinh', onclick: () => {
        const d = docSo(oGt.value);
        if (d.giaTri === undefined || Number(d.giaTri) <= 0) {
          thongBao('Nhập nguyên tử khối là số dương', { loi: true });
          oGt.focus();
          return;
        }
        ghiSua({ ...sua, [kh]: d.giaTri });
      } }, 'Thêm')));

    el.replaceChildren(...[
      h('h1', {}, 'Công cụ'),
      h('section', { class: 'the ds' }, h('h2', { style: 'margin:0' }, 'Tính khối lượng mol'),
        oNhap('Công thức, hydrat dùng dấu chấm: MgSO4.7H2O', oCt), kq),
      h('section', { class: 'the ds' }, h('h2', { style: 'margin:0' }, 'Bộ nguyên tử khối'),
        nhomChon(Object.entries(TEN_BO), lop ? 'lop' : 'iupac', (bo) => ghi({ bo }), 'Bộ nguyên tử khối'),
        h('p', { class: 'phu', style: 'margin:0' }, lop
          ? 'Bộ trên lớp chỉ có các nguyên tố lớp đang dùng. Gặp nguyên tố khác thì thêm ở dưới.'
          : `Nguồn: ${NGUON_IUPAC}.`, ' Sửa số nào thì số đó có dấu *, xóa trắng ô là về số gốc.'),
        h('div', { class: 'luoi-nt' }, ds.map(oNguyenTo)),
        Object.keys(sua).length > 0 && h('div', {}, h('button', { type: 'button', class: 'nut nho', onclick: () => ghiSua({}) }, 'Bỏ mọi chỗ đã sửa')),
        themNt),
      h('section', { class: 'the ds' }, h('h2', { style: 'margin:0' }, 'Làm tròn'),
        h('div', { class: 'luoi-o' }, oNhap('Số chữ số sau dấu phẩy', luaChon([0, 1, 2, 3, 4, 5, 6].map((x) => [String(x), String(x)]), String(app.caiDat.soChuSo),
          async (v) => { await app.luuCaiDat({ soChuSo: Number(v) }); ve(); }))),
        h('div', { class: 'ds' }, h('h3', { style: 'margin:0' }, 'Khi giải đòn bẩy'),
          nhomChon([['hien', 'Chỉ làm tròn khi hiện số'], ['buoc', 'Làm tròn từng bước']], app.caiDat.lamTron, async (v) => { await app.luuCaiDat({ lamTron: v }); ve(); }, 'Cách làm tròn')),
        h('p', { class: 'phu', style: 'margin:0' }, `Làm tròn nửa lên, vd 0,235 thành ${vietSo('0.235', app.caiDat.soChuSo)}. `,
          app.caiDat.lamTron === 'buoc' ? 'Mỗi kết quả làm tròn rồi mới dùng để tính tiếp, như bấm máy trên lớp; bước kiểm tra cân bằng sẽ báo độ lệch do làm tròn.'
            : 'App giữ số đầy đủ để tính, chỉ làm tròn khi viết ra, nên cân bằng luôn khớp.')),
    ].filter(Boolean));
    if (canDien) oGt.focus();
  }
  ve();
  return el;
}
