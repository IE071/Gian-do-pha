// Bảng pha rắn của một nhiệt độ (hệ 3 cấu tử): pha, tên gọi, thành phần (tính từ công thức hoặc ghi đè), trạng thái.
// Pha ghi ở cột pha rắn của bảng điểm dung dịch tự có ở đây; chỉ dòng người dùng thêm hoặc sửa mới lưu vào bang.ran.
import { h, thay, luaChon } from '../giao-dien/dom.js';
import { bieuTuong } from '../giao-dien/bieu-tuong.js';
import { hienCongThuc } from '../tinh/cong-thuc.js';
import { docSo, vietNguyen, vietSo } from '../tinh/lam-tron.js';
import { tenKhoang } from '../tinh/ten-chat.js';
import { KHOA_NUOC } from '../tinh/vung.js';
import { TRANG_THAI } from '../du-lieu/kiem-tra-bang.js';
import { capNhatPhaRan, khoaMuoi, soNhietDo, vietNhietDo } from '../du-lieu/he.js';

const CHON_TRANG_THAI = Object.entries(TRANG_THAI);

/**
 * doi(): số liệu đã đổi, cần kiểm tra lại và lưu. Trả về { el, capNhat(kq) }: capNhat nhận kết quả kiemTraBang sau mỗi lần kiểm tra.
 * Đang gõ trong bảng thì chỉ cập nhật số tính ra và lời báo, không dựng lại ô nhập.
 */
export function bangRan({ app, he, bang, doi }) {
  const tieuDe = h('h3', { style: 'margin:0;display:inline' });
  const than = h('tbody');
  const dauBang = h('thead');
  const oGiaBen = h('label', { class: 'chon' }, h('input', {
    type: 'checkbox', checked: !!bang.giaBen,
    onchange: (e) => {
      if (e.target.checked) bang.giaBen = true;
      else delete bang.giaBen;
      doi();
    },
  }), `Cho phép dùng pha giả bền (pha “${TRANG_THAI.thamChieu}”) ở nhiệt độ này`);
  // Gập lại: bình thường app tự tính từ công thức, không cần đụng tới. Có lỗi hay cảnh báo ở bảng này thì tự mở.
  const el = h('details', { class: 'ds', onfocusout: () => setTimeout(() => !el.contains(document.activeElement) && kq && ve(kq)) },
    h('summary', {}, tieuDe),
    h('p', { class: 'phu' }, 'Thành phần các pha rắn, không phải dung dịch. Pha ghi ở cột pha rắn của bảng điểm dung dịch tự có ở đây. Để trống % thì app tính từ công thức theo bộ nguyên tử khối đang chọn; ghi số thì dùng số đó.'),
    h('div', { class: 'cuon-ngang' }, h('table', { class: 'bang-nhap bang-ran' }, dauBang, than)),
    oGiaBen,
    h('p', { class: 'phu' }, `Pha “${TRANG_THAI.thamChieu}” (vd giả bền ở nhiệt độ này) chỉ hiện mờ trên giản đồ, không dùng để vẽ đường bão hòa, tam giác cân bằng hay để tính, trừ khi bật ô trên.`));
  let kq = null;
  let dsDong = [];
  const n = () => app.caiDat.soChuSo;
  const ds = () => {
    if (!Array.isArray(bang.ran)) bang.ran = [];
    return bang.ran;
  };

  /** Dòng đã lưu của mục m; pha tự có thì tạo dòng mới khi người dùng bắt đầu sửa. */
  function ghiCua(dong) {
    if (dong.ghi) return dong.ghi;
    dong.ghi = { pha: dong.m?.congThuc || '', a: '', b: '', trangThai: dong.m?.trangThai || 'ben' };
    ds().push(dong.ghi);
    return dong.ghi;
  }

  function oSo(dong, k) {
    const m = dong.m;
    const nuoc = m?.khoa === KHOA_NUOC;
    return h('input', {
      type: 'text', class: 'so', inputmode: 'decimal', autocomplete: 'off', disabled: nuoc,
      value: vietNguyen(dong.ghi?.[k] ?? ''), placeholder: m?.tpCongThuc ? vietSo(m.tpCongThuc[k.toUpperCase()], n()) : '',
      'aria-label': `${m ? hienCongThuc(m.congThuc) : 'Pha mới'}, % ${hienCongThuc(k === 'a' ? he.muoiA : he.muoiB)}`,
      oninput: (e) => {
        ghiCua(dong)[k] = docSo(e.target.value).giaTri ?? e.target.value.trim();
        doi();
      },
    });
  }

  function themDong(m) {
    const dong = { m, ghi: m?.ghi || null };
    const muoi = khoaMuoi(he);
    const p = m?.khoa && he.phaRan[m.khoa];
    const oPha = m && !m.ghi
      ? h('span', {}, h('strong', {}, m.khoa === KHOA_NUOC ? 'nước đá' : hienCongThuc(m.congThuc)), h('span', { class: 'phu' }, ' (từ bảng điểm dung dịch)'))
      : h('input', {
        type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', value: dong.ghi?.pha || '',
        placeholder: m ? '' : 'thêm pha: công thức hoặc tên', 'aria-label': m ? 'Pha rắn' : 'Thêm pha rắn',
        oninput: (e) => { ghiCua(dong).pha = e.target.value; doi(); },
        onchange: () => { capNhatPhaRan(he); doi(); },
      });
    const oTen = p && m.khoa !== KHOA_NUOC && !muoi.includes(m.khoa)
      ? h('input', { type: 'text', value: p.ten, placeholder: tenKhoang(m.congThuc) || 'tên gọi', 'aria-label': `Tên gọi của ${hienCongThuc(m.congThuc)}`,
        oninput: (e) => { p.ten = e.target.value.trim(); doi(); } })
      : h('span', { class: 'phu' }, m ? (m.khoa === KHOA_NUOC ? '' : tenKhoang(m.congThuc)) : '');
    dong.nuoc = h('td', { class: 'nuoc so' });
    dong.ghiChu = h('tr', { class: 'dong-ghi', hidden: true }, h('td', { colspan: 7 }));
    const trangThai = luaChon(CHON_TRANG_THAI, m?.trangThai || dong.ghi?.trangThai || 'ben', (v) => { ghiCua(dong).trangThai = v; doi(); },
      { 'aria-label': `Trạng thái của ${m ? hienCongThuc(m.congThuc) : 'pha mới'}`, disabled: !m });
    const macDinh = !!m && laTuCo(m);
    const xoa = dong.ghi && h('button', {
      type: 'button', class: 'nut tron', title: macDinh ? 'Về mặc định' : 'Xóa dòng',
      'aria-label': macDinh ? 'Bỏ số ghi tay và trạng thái, về mặc định' : 'Xóa dòng',
      onclick: () => {
        const i = ds().indexOf(dong.ghi);
        if (i >= 0) ds().splice(i, 1);
        doi();
        if (kq) ve(kq);
      },
    }, bieuTuong(macDinh ? 'lui' : 'dong', 16));
    dong.tr = h('tr', {}, h('td', {}, oPha), h('td', {}, oTen), h('td', { class: 'c-so' }, oSo(dong, 'a')), h('td', { class: 'c-so' }, oSo(dong, 'b')),
      dong.nuoc, h('td', {}, trangThai), h('td', { class: 'c-xoa' }, xoa || ''));
    dsDong.push(dong);
    than.append(dong.tr, dong.ghiChu);
  }

  /** Pha có ở cột pha rắn của bảng điểm dung dịch: dòng đã lưu chỉ là số ghi đè, xóa thì về mặc định. */
  const laTuCo = (m) => !!kq?.dong?.some((d) => d.pha?.includes(m.khoa));

  function veDau() {
    const ten = (ct) => `% ${hienCongThuc(ct)}`;
    thay(dauBang, h('tr', {}, h('th', {}, 'Pha rắn'), h('th', {}, 'Tên gọi'), h('th', { class: 'c-so' }, ten(he.muoiA)), h('th', { class: 'c-so' }, ten(he.muoiB)),
      h('th', { class: 'c-nuoc' }, '% H₂O'), h('th', { class: 'c-trang' }, 'Trạng thái'), h('th', { class: 'c-xoa' })));
  }

  function capNhatSo() {
    for (const dong of dsDong) {
      const m = dong.m && kq.dsRan.find((x) => (dong.ghi ? x.ghi === dong.ghi : !x.ghi && x.khoa === dong.m.khoa));
      dong.nuoc.textContent = m?.tp ? vietSo(m.tp.W, n()) : '';
      const bao = m ? [...m.loi, ...m.canhBao] : [];
      dong.ghiChu.hidden = !bao.length;
      dong.ghiChu.classList.toggle('loi', !!m?.loi.length);
      dong.ghiChu.firstChild.textContent = bao.join('. ');
    }
  }

  function ve(k) {
    kq = k;
    const t = soNhietDo(bang.nhietDo);
    tieuDe.textContent = `${t === null ? 'Bảng pha rắn' : `Bảng pha rắn ở ${vietNhietDo(bang.nhietDo)}`} (app tự tính, thường không cần sửa)`;
    if (k.dsRan.some((m) => m.loi.length || m.canhBao.length)) el.open = true;
    dsDong = [];
    thay(than);
    veDau();
    for (const m of k.dsRan.filter((x) => !x.trong)) themDong(m);
    themDong(null);
    capNhatSo();
  }

  function capNhat(k) {
    if (!kq || !el.contains(document.activeElement)) {
      ve(k);
      return;
    }
    kq = k;
    capNhatSo();
  }

  return { el, capNhat };
}
