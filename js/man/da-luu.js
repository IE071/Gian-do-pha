// Giản đồ đã lưu và sao lưu toàn bộ dữ liệu ra file.
import { h, taiVe } from '../giao-dien/dom.js';
import { bieuTuong } from '../giao-dien/bieu-tuong.js';
import { hoiChu, hoiLai, moHop, thongBao } from '../giao-dien/hop-thoai.js';
import { app } from '../ung-dung.js';
import { bangTheoNhietDo, capNhatPhaRan, laHai, tenHe, vietNhietDo } from '../du-lieu/he.js';
import { chuanGianDo } from '../du-lieu/gian-do.js';
import { docGoi, dongGoi, timTrung } from '../du-lieu/sao-luu.js';
import { chuyenHe } from '../du-lieu/chuyen-doi.js';
import { hopChuyenDoi } from './hop-chuyen-doi.js';
import { TEN_KIEU } from '../tinh/toa-do.js';

const ngay = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('vi-VN');
};

async function moGianDo(g) {
  if (g.tamGiac?.kieu === 'can') thongBao('Loại tam giác cân đã bỏ, giản đồ này chuyển sang vuông cân. Số liệu không đổi.');
  await app.luuCaiDat({ phien: { ...chuanGianDo(g), gianDoId: g.id } });
  location.hash = '#/gian-do';
}

/** Phần cài đặt đi theo file sao lưu. */
const caiDatDiTheo = () => ({ ntk: app.caiDat.ntk, soChuSo: app.caiDat.soChuSo, lamTron: app.caiDat.lamTron });

function xuatFile() {
  const goi = dongGoi({ he: app.he, gianDo: app.gianDo, caiDat: caiDatDiTheo() });
  taiVe(new Blob([JSON.stringify(goi, null, 1)], { type: 'application/json' }), `gian-do-pha ${new Date().toISOString().slice(0, 10)}.json`);
  thongBao(`Đã xuất ${app.he.length} hệ và ${app.gianDo.length} giản đồ ra file`);
}

async function nhapFile(tep, veLai) {
  let goi;
  try {
    goi = docGoi(await tep.text());
  } catch (e) {
    thongBao(e.message, { loi: true });
    return;
  }
  if (!goi.he.length && !goi.gianDo.length) {
    thongBao('File không có hệ hay giản đồ nào', { loi: true });
    return;
  }
  const trung = timTrung({ he: app.he, gianDo: app.gianDo }, goi);
  const soTrung = trung.he.length + trung.gianDo.length;
  const cdMay = caiDatDiTheo();
  const khacCaiDat = goi.caiDat && JSON.stringify(goi.caiDat) !== JSON.stringify(cdMay);
  let layCaiDat = khacCaiDat && !app.he.length; // máy mới thì lấy luôn cài đặt trong file
  let cach = 'file';
  const chon = (gt, chu) => h('label', { class: 'chon' }, h('input', { type: 'radio', name: 'cach', checked: gt === cach, onchange: () => { cach = gt; } }), chu);
  const dongY = await moHop({
    tieuDe: 'Nhập file sao lưu',
    noiDung: [
      h('p', {}, `File có ${goi.he.length} hệ (${goi.he.map(tenHe).join('; ') || 'không có'}) và ${goi.gianDo.length} giản đồ.`),
      goi.boQua > 0 && h('p', { class: 'bao canh-bao' }, `${goi.boQua} mục trong file bị hỏng nên bỏ qua.`),
      soTrung > 0 && h('div', {}, h('h3', {}, `${soTrung} mục đã có trên máy nhưng nội dung khác`),
        chon('file', 'Lấy bản trong file'), chon('may', 'Giữ bản đang có trên máy')),
      khacCaiDat && h('label', { class: 'chon' }, h('input', { type: 'checkbox', checked: layCaiDat, onchange: (e) => { layCaiDat = e.target.checked; } }),
        'Lấy cả bộ nguyên tử khối và cách làm tròn trong file'),
      h('p', { class: 'phu' }, 'Các mục khác trên máy vẫn giữ nguyên.')],
    nut: [{ chu: 'Thôi', viec: () => null }, { chu: 'Nhập', loai: 'chinh', viec: () => true }],
  });
  if (!dongY) return;
  const loc = (ngan) => goi[ngan].filter((x) => cach === 'file' || !trung[ngan].some((t) => t.id === x.id));
  const heMoi = loc('he');
  // File bản cũ: bảng 3 cấu tử chưa có bảng pha rắn. Dòng nghi là pha rắn thì hỏi; chọn "Để sau" thì lần mở app sau hỏi lại.
  const hoi = heMoi.flatMap((x) => chuyenHe(x, app.bo()).hoi);
  if (hoi.length) await hopChuyenDoi(hoi, app.bo());
  heMoi.forEach(capNhatPhaRan);
  const coHe = new Set([...app.he, ...heMoi].map((x) => x.id));
  const gdMoi = loc('gianDo').filter((g) => coHe.has(g.heId)).map((g) => ({ ...chuanGianDo(g), id: g.id, ten: g.ten, taoLuc: g.taoLuc, suaLuc: g.suaLuc }));
  try {
    await app.ghiLoat({ he: heMoi, gianDo: gdMoi });
    if (layCaiDat) await app.luuCaiDat(goi.caiDat);
    const coCan = goi.gianDo.some((g) => g.tamGiac?.kieu === 'can');
    thongBao(`Đã nhập ${heMoi.length} hệ và ${gdMoi.length} giản đồ${coCan ? '. Giản đồ loại tam giác cân đã chuyển sang vuông cân' : ''}`);
  } catch (e) {
    thongBao(`Không nhập được: ${e.message}`, { loi: true });
  }
  veLai();
}

export function manDaLuu() {
  const el = h('div', { class: 'trang' });
  function ve() {
    const ds = [...app.gianDo].sort((p, q) => (q.suaLuc || '').localeCompare(p.suaLuc || ''));
    const oTep = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: (e) => {
      const [tep] = e.target.files;
      e.target.value = '';
      if (tep) nhapFile(tep, ve);
    } });
    el.replaceChildren(
      h('h1', {}, 'Giản đồ đã lưu'),
      ds.length ? h('ul', { class: 'ds' }, ds.map((g) => {
        const he = app.timHe(g.heId);
        const hai = he && laHai(he);
        const bang = he && !hai ? bangTheoNhietDo(he).filter((b) => g.bangId?.includes(b.id)) : [];
        return h('li', { class: 'the' },
          h('div', {}, h('div', { class: 'ten' }, g.ten),
            h('div', { class: 'phu' }, [he ? tenHe(he) : 'hệ đã bị xóa', bang.map((b) => vietNhietDo(b.nhietDo)).join(' và '),
              hai ? 'nhiệt độ theo % muối' : `tam giác ${(TEN_KIEU[g.tamGiac?.kieu] || '').toLowerCase()}`, ngay(g.suaLuc)].filter(Boolean).join(' · '))),
          h('div', { class: 'hang-nut' },
            h('button', { type: 'button', class: 'nut nho chinh', disabled: !he, onclick: () => moGianDo(g) }, 'Mở'),
            h('button', { type: 'button', class: 'nut nho', onclick: async () => {
              const ten = await hoiChu('Đổi tên giản đồ', 'Tên giản đồ', g.ten);
              if (!ten) return;
              await app.luuGianDo({ ...g, ten });
              ve();
            } }, 'Đổi tên'),
            h('button', { type: 'button', class: 'nut nho nguy', onclick: async () => {
              if (!(await hoiLai('Xóa giản đồ này?', `"${g.ten}" sẽ mất, không lấy lại được. Bảng số liệu vẫn còn.`))) return;
              await app.xoaGianDo(g.id);
              ve();
            } }, 'Xóa')));
      })) : h('div', { class: 'the trong-rong' }, h('p', {}, 'Chưa lưu giản đồ nào. Ở màn hình Giản đồ, bấm Lưu để giữ lại hình cùng vị trí phóng, nhãn và điểm M.'),
        h('a', { class: 'nut', href: '#/gian-do' }, bieuTuong('gianDo', 18), 'Mở giản đồ')),
      h('section', { class: 'the ds' }, h('h2', { style: 'margin:0' }, 'Sao lưu, chuyển máy'),
        h('p', { style: 'margin:0' }, 'Dữ liệu chỉ nằm trong trình duyệt của máy này. Xóa dữ liệu trình duyệt là mất, nên thỉnh thoảng hãy xuất ra file. Muốn dùng ở máy khác thì xuất ở đây rồi nhập file ở máy đó.'),
        h('div', { class: 'hang-nut' },
          h('button', { type: 'button', class: 'nut chinh', disabled: !app.he.length, onclick: xuatFile }, bieuTuong('luu', 18), 'Xuất file'),
          h('button', { type: 'button', class: 'nut', onclick: () => oTep.click() }, 'Nhập file'), oTep)));
  }
  ve();
  return el;
}
