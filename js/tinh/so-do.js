// Bộ giải cân bằng khối lượng cho một sơ đồ công nghệ có dòng quay vòng.
// Sơ đồ chỉ là dữ liệu: các dòng (thành phần đã biết từ giản đồ) và các thiết bị (dòng vào, dòng ra).
// Mỗi thiết bị cho một phương trình cân bằng cho mỗi cấu tử; cả hệ giải bằng khử Gauss trên phân số, không cần lặp.
import { PhanSo } from './phan-so.js';
import { giaiHe } from './kiem-cheo.js';

const KHONG = PhanSo.KHONG;
export const CAU_TU = ['A', 'B', 'W'];

/**
 * dong: { ma: { tp: { A, B, W }, ten } }, khoi: [{ ten, vao: [mã], ra: [mã] }], biet: { mã: khối lượng đã biết }.
 * lam: cách làm tròn khối lượng tìm được. Trả về { m: Map(mã → PhanSo), an: [mã ẩn], sai: [{ ten, A, B, W }], caVong } hoặc { thieu: [mã] }.
 * sai: vào trừ ra của từng cấu tử ở mỗi thiết bị, tính lại sau khi giải.
 */
export function giaiSoDo({ dong, khoi, biet, lam = (x) => x }) {
  const an = Object.keys(dong).filter((k) => !(k in biet));
  const pt = khoi.flatMap((u) => CAU_TU.map((j) => {
    const he = new Map();
    let vp = KHONG;
    for (const [ds, dau] of [[u.vao, 1], [u.ra, -1]]) {
      for (const ma of ds) {
        const x = dong[ma].tp[j].chia(100).nhan(dau);
        if (ma in biet) vp = vp.tru(x.nhan(biet[ma]));
        else he.set(ma, (he.get(ma) || KHONG).cong(x));
      }
    }
    return { he, vp, ten: `${u.ten}: ${j}` };
  }));
  const kq = giaiHe(pt, an);
  if (kq.thieu) return { thieu: kq.thieu };
  const m = new Map([...Object.entries(biet), ...an.map((k) => [k, lam(kq.nghiem.get(k))])]);
  const lech = (vao, ra, j) => [...vao.map((k) => dong[k].tp[j].nhan(m.get(k))), ...ra.map((k) => dong[k].tp[j].nhan(m.get(k)).doi())]
    .reduce((s, x) => s.cong(x), KHONG).chia(100);
  const sai = khoi.map((u) => ({ ten: u.ten, ...Object.fromEntries(CAU_TU.map((j) => [j, lech(u.vao, u.ra, j)])) }));
  // Cả vòng: chỉ những dòng từ ngoài vào và đi ra hẳn (dòng nội bộ xuất hiện ở cả hai phía).
  const vaoHet = khoi.flatMap((u) => u.vao);
  const raHet = khoi.flatMap((u) => u.ra);
  const ngoaiVao = vaoHet.filter((k) => !raHet.includes(k));
  const ngoaiRa = raHet.filter((k) => !vaoHet.includes(k));
  const caVong = { vao: ngoaiVao, ra: ngoaiRa, ...Object.fromEntries(CAU_TU.map((j) => [j, lech(ngoaiVao, ngoaiRa, j)])) };
  return { m, an, sai, caVong };
}
