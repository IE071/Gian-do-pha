// Bảng nhập độ tan: gõ từng ô, dán cả bảng, báo lỗi ngay dưới dòng.
// Hệ 3 cấu tử: một nhiệt độ cho cả bảng, hai cột muối. Hệ 2 cấu tử: cột nhiệt độ và cột muối.
import { h, thay, luaChon, oNhap } from '../giao-dien/dom.js';
import { bieuTuong } from '../giao-dien/bieu-tuong.js';
import { DON_VI } from '../tinh/don-vi.js';
import { hienCongThuc } from '../tinh/cong-thuc.js';
import { docSo, vietNguyen, vietSo } from '../tinh/lam-tron.js';
import { kiemTraBang } from '../du-lieu/kiem-tra-bang.js';
import { tachDong } from '../du-lieu/chuyen-doi.js';
import { kiemTraBang2 } from '../du-lieu/kiem-tra-2ct.js';
import { docPhaRan } from '../du-lieu/doc-pha-ran.js';
import { capNhatPhaRan, khoaMuoi, laHai } from '../du-lieu/he.js';
import { KHOA_NUOC } from '../tinh/vung.js';
import { bangRan } from './bang-ran.js';

const tieuDeCot = (donVi, ten) => (donVi === 'pt' ? `% ${ten}` : `${ten}, ${DON_VI[donVi].ngan}`);
const NUOC_DA = { congThuc: 'nước đá' };

/** khiDoi(): số liệu đã đổi, cần lưu. khiDan(chữ): người dùng dán cả bảng vào một ô. khiDoiNhiet(): nhiệt độ đổi. */
export function bangNhap({ app, he, bang, khiDoi, khiDan, khiDoiNhiet }) {
  const than = h('tbody');
  const tomTat = h('div', { 'aria-live': 'polite', class: 'ds' });
  const goiY = h('div', { class: 'goi-y' });
  const dauBang = h('thead');
  const dsDong = [];
  let oPhaCuoi = null;
  const hai = laHai(he);
  const cotSo = hai ? ['t', 'a'] : ['a', 'b'];
  const tenCot = { t: 'nhiệt độ', a: he.muoiA, b: he.muoiB };
  const dongTrong = () => ({ ...Object.fromEntries(cotSo.map((k) => [k, ''])), pha: '' });

  const doi = () => {
    kiemTra();
    khiDoi();
  };
  // Hệ 3 cấu tử: bảng pha rắn của nhiệt độ này, nằm dưới bảng điểm dung dịch.
  const br = hai ? null : bangRan({ app, he, bang, doi });

  function oSo(dong, khoa) {
    return h('input', {
      type: 'text', class: 'so', inputmode: 'decimal', autocomplete: 'off', value: vietNguyen(dong.d[khoa]),
      'aria-label': `Dòng ${dsDong.length + 1}, ${tenCot[khoa]}`,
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
    dong.oSo = cotSo.map((k) => oSo(dong, k));
    dong.nuoc = h('td', { class: 'nuoc so' });
    dong.oPha = h('input', {
      type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', value: d.pha, placeholder: hai ? 'vd nước đá' : 'vd NaCl',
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
        if (sau) (sau.oSo[dong.oSo.indexOf(e.target)] || sau.oPha).focus();
      },
    },
    h('td', { class: 'c-tt so' }, String(dsDong.length + 1)),
    dong.oSo.map((o) => h('td', { class: 'c-so' }, o)), dong.nuoc, h('td', {}, dong.oPha),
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
    const ten = (k) => (k === 't' ? 't, °C' : tieuDeCot(bang.donVi, hienCongThuc(k === 'a' ? he.muoiA : he.muoiB)));
    thay(dauBang, h('tr', {}, h('th', { class: 'c-tt' }), cotSo.map((k) => h('th', { class: 'c-so' }, ten(k))),
      h('th', { class: 'c-nuoc' }, '% H₂O'), h('th', {}, 'Pha rắn'), h('th', { class: 'c-xoa' })));
  }

  function veGoiY() {
    const ds = [...(hai ? [[KHOA_NUOC, NUOC_DA]] : []), ...Object.entries(he.phaRan)];
    thay(goiY, ds.length > 0 && h('span', { class: 'phu' }, 'Bấm để thêm hoặc bỏ pha rắn ở dòng đang chọn:'),
      ds.map(([khoa, p]) => h('button', {
        type: 'button', class: 'nut nho', onpointerdown: (e) => e.preventDefault(),
        onclick: () => {
          const dong = oPhaCuoi && than.contains(oPhaCuoi.tr) ? oPhaCuoi : dsDong.find((x) => bang.dong.includes(x.d) && !x.d.pha) || dsDong[dsDong.length - 1];
          ghiVao(dong);
          const co = docPhaRan(dong.d.pha, he.phaRan).pha;
          const moi = co.some((x) => x.khoa === khoa) ? co.filter((x) => x.khoa !== khoa) : [...co, p];
          dong.oPha.value = dong.d.pha = moi.map((x) => (x.khoa === KHOA_NUOC ? NUOC_DA.congThuc : x.congThuc)).join(' + ');
          oPhaCuoi = dong;
          doi();
        },
      }, khoa === KHOA_NUOC ? NUOC_DA.congThuc : hienCongThuc(p.congThuc))));
  }

  function kiemTra() {
    const kq = (hai ? kiemTraBang2 : kiemTraBang)(he, bang, app.bo());
    const n = app.caiDat.soChuSo;
    for (const dong of dsDong) {
      const r = kq.dong[bang.dong.indexOf(dong.d)];
      const dangGo = dong.tr.contains(document.activeElement);
      const tp = r?.tp;
      dong.nuoc.textContent = tp ? vietSo(tp.W, n) : '';
      // Dòng đang gõ dở thì chưa báo thiếu, chỉ báo số sai.
      const loi = (r?.loi || []).filter((l) => !dangGo || !/^Chưa/.test(l));
      const doiRa = tp && bang.donVi !== 'pt'
        ? `= ${vietSo(tp.A, n)} % ${hienCongThuc(he.muoiA)}; ${hai ? '' : `${vietSo(tp.B, n)} % ${hienCongThuc(he.muoiB)}; `}${vietSo(tp.W, n)} % H₂O` : '';
      // Dòng bị bỏ qua (cân bằng với pha chỉ tham chiếu) thì ghi lý do ngay dưới dòng.
      const boQua = r?.laRan ? 'Đây là thành phần pha rắn, không phải dung dịch' : r?.boQua ? r.canhBao.join('. ') : '';
      dong.ghi.hidden = !loi.length && !doiRa && !boQua;
      dong.ghi.classList.toggle('loi', loi.length > 0);
      dong.ghi.firstChild.textContent = loi.join('. ') || [boQua, doiRa].filter(Boolean).join('. ');
      dong.oPha.setAttribute('aria-invalid', String(loi.some((l) => /pha rắn|tạo được|nằm cân bằng/.test(l))));
    }
    // Lỗi của riêng từng dòng đã ghi ngay dưới dòng đó, ở đây chỉ nêu lỗi chung của bảng.
    const tungDong = new Set(kq.dong.flatMap((d) => d.loi.map((l) => `Dòng ${d.so}: ${l}`)));
    const chung = kq.loi.filter((l) => !tungDong.has(l));
    const soLoi = kq.loi.length;
    const coDong = kq.dong.some((d) => !d.trong);
    const dem = (ds, ten) => (ds.length ? `, ${ds.length} ${ten}` : '');
    const diem = !soLoi && (hai
      ? dem(kq.gd.baPha.filter((b) => b.loai === 'eutecti'), 'điểm eutecti') + dem(kq.gd.baPha.filter((b) => b.loai === 'chuyen'), 'điểm chuyển pha')
      : `, ${kq.dangNhiet.haiPha.length} điểm bất biến (hai pha rắn), ${kq.ran.size} pha rắn dùng để vẽ${kq.thamChieu.length ? `, ${kq.thamChieu.length} pha chỉ tham chiếu` : ''}`);
    oNuocDa.hidden = !hai || he.bang.some((b) => b.dong.some((d) => Number(docSo(d.a).giaTri) === 0 && docPhaRan(d.pha).pha.some((p) => p.khoa === KHOA_NUOC)));
    thay(tomTat,
      coDong && soLoi > 0 && h('div', { class: 'bao loi' }, h('p', {}, `Còn ${soLoi} lỗi, sửa xong mới vẽ được giản đồ.`),
        chung.length > 0 && h('ul', {}, chung.map((l) => h('li', {}, l)))),
      coDong && !soLoi && h('div', { class: 'bao tot' },
        `Số liệu hợp lệ: ${kq.dong.filter((d) => !d.trong && !d.laRan).length} dòng${diem}.`),
      kq.tuRan?.length > 0 && h('div', { class: 'bao canh-bao' },
        h('p', {}, `Dòng ${kq.tuRan.map((x) => x.i + 1).join(', ')} là thành phần pha rắn (số trùng công thức), không phải dung dịch bão hòa. App đã dùng ${kq.tuRan.length > 1 ? 'chúng' : 'dòng đó'} làm pha rắn khi vẽ, không nối vào đường bão hòa.`),
        h('button', { type: 'button', class: 'nut nho', onclick: () => {
          tachDong(he, bang, kq.tuRan, app.bo());
          veLai();
          khiDoi();
        } }, 'Chuyển sang bảng pha rắn')),
      coDong && kq.canhBao.length > 0 && h('div', { class: 'bao canh-bao' }, h('p', {}, 'Nên xem lại:'),
        h('ul', {}, kq.canhBao.map((l) => h('li', {}, l)))),
      coDong && kq.nhac?.length > 0 && h('p', { class: 'phu' }, `Nhắc: ${kq.nhac.map((l) => l.charAt(0).toLowerCase() + l.slice(1)).join('; ')}.`));
    br?.capNhat(kq);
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

  // Điểm đông đặc của nước nguyên chất: app không tự thêm, người dùng bấm mới có.
  const oNuocDa = h('div', { class: 'goi-y' }, h('button', { type: 'button', class: 'nut nho', onclick: () => {
    bang.dong.unshift({ t: '0', a: '0', pha: NUOC_DA.congThuc });
    veLai();
    khiDoi();
  } }, bieuTuong('cong', 16), 'Thêm dòng nước nguyên chất'), h('span', { class: 'phu' }, '0 °C, 0 % muối, nước đá: chỗ bắt đầu của đường nước đá'));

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
    !hai && oNhap('Nhiệt độ, °C', oNhiet),
    oNhap('Đơn vị của số liệu', luaChon(Object.entries(DON_VI).map(([k, v]) => [k, v.ten]), bang.donVi, (v) => { bang.donVi = v; veLai(); khiDoi(); })),
    oNhap('Nguồn số liệu', h('input', {
      type: 'text', value: bang.nguon, placeholder: 'vd giáo trình, trang, bảng số',
      oninput: (e) => { bang.nguon = e.target.value; doi(); },
    }))),
  !hai && h('h3', { style: 'margin:0' }, 'Bảng điểm dung dịch bão hòa'),
  h('table', { class: 'bang-nhap' }, dauBang, than), goiY, oNuocDa, br?.el, tomTat);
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
