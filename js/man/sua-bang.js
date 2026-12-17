// Bảng nhập độ tan ở một nhiệt độ: gõ từng ô, dán cả bảng, báo lỗi ngay dưới dòng.
import { h, thay, luaChon, oNhap } from '../giao-dien/dom.js';
import { bieuTuong } from '../giao-dien/bieu-tuong.js';
import { DON_VI } from '../tinh/don-vi.js';
import { hienCongThuc } from '../tinh/cong-thuc.js';
import { docSo, vietNguyen, vietSo } from '../tinh/lam-tron.js';
import { kiemTraBang } from '../du-lieu/kiem-tra-bang.js';
import { docPhaRan } from '../du-lieu/doc-pha-ran.js';
import { capNhatPhaRan, khoaMuoi } from '../du-lieu/he.js';

const tieuDeCot = (donVi, ten) => (donVi === 'pt' ? `% ${ten}` : `${ten}, ${DON_VI[donVi].ngan}`);
const dongTrong = () => ({ a: '', b: '', pha: '' });

/** khiDoi(): số liệu đã đổi, cần lưu. khiDan(chữ): người dùng dán cả bảng vào một ô. khiDoiNhiet(): nhiệt độ đổi. */
export function bangNhap({ app, he, bang, khiDoi, khiDan, khiDoiNhiet }) {
  const than = h('tbody');
  const tomTat = h('div', { 'aria-live': 'polite', class: 'ds' });
  const goiY = h('div', { class: 'goi-y' });
  const dauBang = h('thead');
  const dsDong = [];
  let oPhaCuoi = null;

  const doi = () => {
    kiemTra();
    khiDoi();
  };

  function oSo(dong, khoa) {
    return h('input', {
      type: 'text', class: 'so', inputmode: 'decimal', autocomplete: 'off', value: vietNguyen(dong.d[khoa]),
      'aria-label': `Dòng ${dsDong.length + 1}, ${khoa === 'a' ? he.muoiA : he.muoiB}`,
      oninput: (e) => {
        ghiVao(dong);
        dong.d[khoa] = docSo(e.target.value).giaTri ?? e.target.value.trim();
        doi();
      },
    });
  }

  /** Dòng trống cuối bảng chỉ thành dòng thật khi bắt đầu gõ. */
  function ghiVao(dong) {
    if (bang.dong.includes(dong.d)) return;
    bang.dong.push(dong.d);
    themDong(dongTrong());
  }

  function themDong(d) {
    const dong = { d };
    dong.oA = oSo(dong, 'a');
    dong.oB = oSo(dong, 'b');
    dong.nuoc = h('td', { class: 'nuoc so' });
    dong.oPha = h('input', {
      type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', value: d.pha, placeholder: 'vd NaCl',
      'aria-label': `Dòng ${dsDong.length + 1}, pha rắn`,
      onfocus: () => { oPhaCuoi = dong; },
      oninput: (e) => { ghiVao(dong); d.pha = e.target.value; doi(); },
      onchange: () => { capNhatPhaRan(he); veGoiY(); khiDoi(); },
    });
    dong.ghi = h('tr', { class: 'dong-ghi', hidden: true }, h('td', { colspan: 6 }));
    dong.tr = h('tr', {
      onfocusout: () => setTimeout(kiemTra),
      onkeydown: (e) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        const sau = dsDong[dsDong.indexOf(dong) + 1];
        sau?.[e.target === dong.oA ? 'oA' : e.target === dong.oB ? 'oB' : 'oPha'].focus();
      },
    },
    h('td', { class: 'c-tt so' }, String(dsDong.length + 1)),
    h('td', { class: 'c-so' }, dong.oA), h('td', { class: 'c-so' }, dong.oB), dong.nuoc, h('td', {}, dong.oPha),
    h('td', { class: 'c-xoa' }, h('button', {
      type: 'button', class: 'nut tron', 'aria-label': 'Xóa dòng',
      onclick: () => {
        const i = bang.dong.indexOf(d);
        if (i < 0) return;
        bang.dong.splice(i, 1);
        veLai();
        khiDoi();
      },
    }, bieuTuong('dong', 16))));
    dsDong.push(dong);
    than.append(dong.tr, dong.ghi);
  }

  function veDau() {
    const a = hienCongThuc(he.muoiA);
    const b = hienCongThuc(he.muoiB);
    thay(dauBang, h('tr', {}, h('th', { class: 'c-tt' }), h('th', { class: 'c-so' }, tieuDeCot(bang.donVi, a)),
      h('th', { class: 'c-so' }, tieuDeCot(bang.donVi, b)), h('th', { class: 'c-nuoc' }, '% H₂O'), h('th', {}, 'Pha rắn'), h('th', { class: 'c-xoa' })));
  }

  function veGoiY() {
    const ds = Object.entries(he.phaRan);
    thay(goiY, ds.length > 0 && h('span', { class: 'phu' }, 'Bấm để thêm hoặc bỏ pha rắn ở dòng đang chọn:'),
      ds.map(([khoa, p]) => h('button', {
        type: 'button', class: 'nut nho', onpointerdown: (e) => e.preventDefault(),
        onclick: () => {
          const dong = oPhaCuoi && than.contains(oPhaCuoi.tr) ? oPhaCuoi : dsDong.find((x) => bang.dong.includes(x.d) && !x.d.pha) || dsDong[dsDong.length - 1];
          ghiVao(dong);
          const co = docPhaRan(dong.d.pha, he.phaRan).pha;
          const moi = co.some((x) => x.khoa === khoa) ? co.filter((x) => x.khoa !== khoa) : [...co, p];
          dong.oPha.value = dong.d.pha = moi.map((x) => x.congThuc).join(' + ');
          oPhaCuoi = dong;
          doi();
        },
      }, hienCongThuc(p.congThuc))));
  }

  function kiemTra() {
    const kq = kiemTraBang(he, bang, app.bo());
    const n = app.caiDat.soChuSo;
    for (const dong of dsDong) {
      const r = kq.dong[bang.dong.indexOf(dong.d)];
      const dangGo = dong.tr.contains(document.activeElement);
      const tp = r?.tp;
      dong.nuoc.textContent = tp ? vietSo(tp.W, n) : '';
      // Dòng đang gõ dở thì chưa báo thiếu, chỉ báo số sai.
      const loi = (r?.loi || []).filter((l) => !dangGo || !/^Chưa/.test(l));
      const doiRa = tp && bang.donVi !== 'pt'
        ? `= ${vietSo(tp.A, n)} % ${hienCongThuc(he.muoiA)}; ${vietSo(tp.B, n)} % ${hienCongThuc(he.muoiB)}; ${vietSo(tp.W, n)} % H₂O` : '';
      dong.ghi.hidden = !loi.length && !doiRa;
      dong.ghi.classList.toggle('loi', loi.length > 0);
      dong.ghi.firstChild.textContent = loi.join('. ') || doiRa;
      dong.oPha.setAttribute('aria-invalid', String(loi.some((l) => /pha rắn|tạo được|nằm cân bằng/.test(l))));
    }
    const chung = kq.loi.filter((l) => !/^Dòng \d+:/.test(l));
    const soLoi = kq.loi.length;
    const coDong = kq.dong.some((d) => !d.trong);
    thay(tomTat,
      coDong && soLoi > 0 && h('div', { class: 'bao loi' }, h('p', {}, `Còn ${soLoi} lỗi, sửa xong mới vẽ được giản đồ.`),
        chung.length > 0 && h('ul', {}, chung.map((l) => h('li', {}, l)))),
      coDong && !soLoi && h('div', { class: 'bao tot' },
        `Số liệu hợp lệ: ${kq.dong.filter((d) => !d.trong).length} dòng, ${kq.dangNhiet.haiPha.length} điểm hai pha rắn.`),
      coDong && kq.canhBao.length > 0 && h('div', { class: 'bao canh-bao' }, h('p', {}, 'Nên xem lại:'),
        h('ul', {}, kq.canhBao.map((l) => h('li', {}, l)))));
    return kq;
  }

  function veLai() {
    dsDong.length = 0;
    thay(than);
    veDau();
    for (const d of bang.dong) themDong(d);
    themDong(dongTrong());
    veGoiY();
    kiemTra();
  }

  const oNhiet = h('input', {
    type: 'text', inputmode: 'decimal', value: vietNguyen(bang.nhietDo), placeholder: 'vd 25', autocomplete: 'off',
    oninput: (e) => { bang.nhietDo = docSo(e.target.value).giaTri ?? e.target.value.trim(); doi(); khiDoiNhiet(); },
  });
  const el = h('div', {
    class: 'ds',
    onpaste: (e) => {
      const chu = e.clipboardData?.getData('text/plain') || '';
      if (!/[\t\n]/.test(chu.trim())) return;
      e.preventDefault();
      khiDan(chu);
    },
  },
  h('div', { class: 'luoi-o' },
    oNhap('Nhiệt độ, °C', oNhiet),
    oNhap('Đơn vị của số liệu', luaChon(Object.entries(DON_VI).map(([k, v]) => [k, v.ten]), bang.donVi, (v) => { bang.donVi = v; veLai(); khiDoi(); })),
    oNhap('Nguồn số liệu', h('input', {
      type: 'text', value: bang.nguon, placeholder: 'vd giáo trình, trang, bảng số',
      oninput: (e) => { bang.nguon = e.target.value; doi(); },
    }))),
  h('table', { class: 'bang-nhap' }, dauBang, than), goiY, tomTat);
  veLai();
  return { el, veLai, kiemTra, oNhiet };
}

/** Các pha rắn của hệ: màu, tên gọi, thành phần. */
export function danhMucPha({ app, he, thanhPhan, khiDoi }) {
  const ds = Object.entries(he.phaRan);
  if (!ds.length) return h('p', { class: 'phu' }, 'Pha rắn sẽ tự hiện ở đây khi bạn ghi vào bảng.');
  const n = app.caiDat.soChuSo;
  const muoi = khoaMuoi(he);
  return h('div', { class: 'pha-ran' }, ds.some(([k]) => !muoi.includes(k)) && h('p', { class: 'phu' }, 'Đặt tên gọi cho hydrat, muối kép thì giản đồ ghi tên đó thay cho công thức.'),
  ds.map(([khoa, p]) => {
    const tt = thanhPhan(khoa, p.congThuc);
    return h('div', {},
      h('input', { type: 'color', value: p.mau, 'aria-label': `Màu của ${p.congThuc}`, onchange: (e) => { p.mau = e.target.value; p.giuMau = true; khiDoi(); } }),
      h('strong', {}, hienCongThuc(p.congThuc)),
      h('input', { type: 'text', value: p.ten, placeholder: tt.tenKhoang || 'tên gọi', 'aria-label': `Tên gọi của ${p.congThuc}`,
        oninput: (e) => { p.ten = e.target.value.trim(); khiDoi(); } }),
      h('span', { class: 'phu so' }, tt.loi || [
        !muoi.includes(khoa) && [['A', he.muoiA], ['B', he.muoiB], ['W', 'H2O']].filter(([k]) => !tt.tp[k].laKhong())
          .map(([k, ct]) => `${vietSo(tt.tp[k], n)} % ${hienCongThuc(ct)}`).join(', '),
        tt.tenHoaHoc].filter(Boolean).join(' · ')));
  }));
}
