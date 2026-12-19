// Kiểm tra chéo lời giải đòn bẩy: đặt ẩn cho các lượng chưa biết, viết cân bằng từng chất (vào bao nhiêu thì ra bấy nhiêu),
// giải hệ phương trình bậc nhất bằng phân số (không làm tròn giữa chừng), rồi so với số tìm được bằng quy tắc đòn bẩy.
import { PhanSo } from './phan-so.js';

const KHONG = PhanSo.KHONG;

/**
 * Giải hệ phương trình bậc nhất bằng cách khử dần ẩn, trên phân số nên không sai số.
 * pt: [{ he: Map(ẩn → PhanSo), vp: PhanSo, ten }], an: [ký hiệu ẩn]. Phương trình đứng trước được dùng trước.
 * Trả về { nghiem: Map(ẩn → PhanSo), thua: [{ ten, vp }] } (thua: phương trình dư mà hai vế không khớp), hoặc { thieu: [ẩn] }.
 */
export function giaiHe(pt, an) {
  const hang = pt.map((p) => ({ he: an.map((x) => p.he.get(x) || KHONG), vp: p.vp, ten: p.ten }));
  const truc = [];
  let r = 0;
  for (let j = 0; j < an.length && r < hang.length; j++) {
    const k = hang.findIndex((x, i) => i >= r && !x.he[j].laKhong());
    if (k < 0) continue;
    [hang[r], hang[k]] = [hang[k], hang[r]];
    const p = hang[r];
    const d = p.he[j];
    p.he = p.he.map((x) => x.chia(d));
    p.vp = p.vp.chia(d);
    for (let q = 0; q < hang.length; q++) {
      const f = hang[q].he[j];
      if (q === r || f.laKhong()) continue;
      hang[q].he = hang[q].he.map((x, i) => x.tru(f.nhan(p.he[i])));
      hang[q].vp = hang[q].vp.tru(f.nhan(p.vp));
    }
    truc[j] = r++;
  }
  const thieu = an.filter((_, j) => truc[j] == null);
  if (thieu.length) return { thieu };
  return { nghiem: new Map(an.map((x, j) => [x, hang[truc[j]].vp])), thua: hang.slice(r).filter((x) => !x.vp.laKhong()).map((x) => ({ ten: x.ten, vp: x.vp })) };
}

/** Một số hạng "100 × 20 %", "L × 67,2 %"; 100 % thì chỉ ghi lượng. */
function soHang(so, d, k) {
  const p = d.tp[k];
  const luong = d.ky ?? so.gon(d.m);
  return p.soVoi(100) === 0 ? luong : `${luong} × ${so.gon(p)} %`;
}

/**
 * Kiểm tra chéo, có thể gồm nhiều khối (mỗi khối một lần cân bằng, vd lúc hòa tan và lúc làm lạnh). Mỗi khối:
 * {
 *   ten: tên khối (để trống nếu chỉ có một khối),
 *   an: [{ ky, ten, donBay }]: ẩn, nghĩa của ẩn, giá trị tìm bằng đòn bẩy (PhanSo) để so,
 *   dong: [{ ky | m, tp, vao }]: các dòng vật chất vào (vao: true) và ra, ky là ẩn, m là lượng đã biết,
 *   them: [{ chu, he: [[ẩn, hệ số]], vp }]: phương trình thêm (vd điều kiện dừng), chu là cách viết ra,
 * }
 * c: { so, dv, chatDB }. Trả về { buoc: [{ ten, giai, dong, bang }], khop } hoặc null nếu không có gì để kiểm tra.
 */
export function kiemCheo(c, ...dsKhoi) {
  const khoi = dsKhoi.filter((k) => k && k.an.length);
  if (!khoi.length) return null;
  const { so, dv } = c;
  const nua = PhanSo.tao(5).chia(PhanSo.tao(10 ** (so.n + 1)));
  let khop = true;
  let lechNhieu = false;
  const buoc = khoi.map((k) => {
    const pt = [];
    const dong = [];
    for (const ch of c.chatDB) {
      const [vao, ra] = [true, false].map((v) => k.dong.filter((d) => !!d.vao === v && !d.tp[ch.k].laKhong()));
      const he = new Map();
      let vp = KHONG;
      for (const d of [...vao, ...ra]) {
        const x = d.tp[ch.k].chia(100).nhan(d.vao ? 1 : -1);
        if (d.ky) he.set(d.ky, (he.get(d.ky) || KHONG).cong(x));
        else vp = vp.tru(x.nhan(d.m));
      }
      if (!he.size && vp.laKhong()) continue;
      pt.push({ he, vp, ten: `cân bằng ${ch.ten}` });
      dong.push(`Cân bằng ${ch.ten}: ${vao.map((d) => soHang(so, d, ch.k)).join(' + ') || '0'} = ${ra.map((d) => soHang(so, d, ch.k)).join(' + ') || '0'}`);
    }
    for (const t of k.them || []) {
      pt.push({ he: new Map(t.he), vp: t.vp, ten: t.ten || 'điều kiện của đề' });
      dong.push(t.chu);
    }
    const an = k.an.map((x) => x.ky);
    const giai = [`Đặt ẩn (đơn vị ${dv}): ${k.an.map((x) => `${x.ky} = ${x.ten}`).join('; ')}. Mỗi chất: vào bao nhiêu thì ra bấy nhiêu.`];
    const kq = giaiHe(pt, an);
    if (kq.thieu) {
      khop = false;
      return { ten: k.ten || '', giai: [...giai, `Chưa đủ phương trình để tìm ${kq.thieu.join(', ')}, nên không kiểm tra chéo được.`], dong };
    }
    dong.push(`Giải hệ ${pt.length} phương trình: ${an.map((x) => `${x} = ${so.viet(kq.nghiem.get(x))}`).join('; ')} (${dv})`);
    for (const t of kq.thua) {
      if (t.vp.triTuyetDoi().soVoi(nua) >= 0) khop = false;
      giai.push(`Phương trình ${t.ten} thừa ra, dùng để thử lại: hai vế lệch ${so.viet(t.vp.triTuyetDoi())}.`);
    }
    const hang = k.an.map((x) => {
      const y = kq.nghiem.get(x.ky);
      const lech = x.donBay ? x.donBay.tru(y) : null;
      const it = !lech || lech.triTuyetDoi().soVoi(nua) < 0;
      if (!it) {
        khop = false;
        if (!y.laKhong() && lech.triTuyetDoi().nhan(100).chia(y.triTuyetDoi()).soVoi(1) > 0) lechNhieu = true;
      }
      return [`${x.ky}: ${x.ten}`, x.donBay ? so.viet(x.donBay) : '', so.viet(y), !lech ? '' : it ? '0' : `${lech.soVoi(0) > 0 ? '+' : '−'}${so.viet(lech.triTuyetDoi())}`];
    });
    return { ten: k.ten || '', giai, dong, bang: { cot: ['Đại lượng', `Đòn bẩy, ${dv}`, `Đặt ẩn, ${dv}`, `Lệch, ${dv}`], hang } };
  });
  const ket = khop ? 'Hai cách ra cùng kết quả.'
    : so.buoc && !lechNhieu ? 'Hai cách chỉ lệch ở chữ số cuối, do làm tròn từng bước.'
      : so.buoc ? 'Lệch hơn 1 %: nên giữ thêm chữ số khi làm tròn từng bước.' : 'Hai cách lệch nhau: số liệu hoặc đề có chỗ mâu thuẫn, hãy kiểm tra lại.';
  buoc[buoc.length - 1].giai.push(ket);
  return { buoc, khop, ket };
}
