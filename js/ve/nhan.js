// Đặt nhãn sao cho không đè nhau. Nhãn người dùng đã kéo thì giữ nguyên chỗ.
import { catDoan, choRongNhat, trongDaGiac } from '../tinh/hinh-hoc.js';

export const CHU = '"Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
let buiDo = null;

export function doChu(chu, co, dam) {
  buiDo ||= document.createElement('canvas').getContext('2d');
  buiDo.font = `${dam ? 650 : 400} ${co}px ${CHU}`;
  return buiDo.measureText(chu).width;
}

/** Nhãn dài thì ngắt ở dấu + thành nhiều dòng, mỗi dòng không quá rong. */
export function ngatNhan(chu, co, rong) {
  const kq = [];
  for (const phan of chu.split(' + ')) {
    const thu = kq.length ? `${kq[kq.length - 1]} + ${phan}` : phan;
    if (kq.length && doChu(thu, co) > rong) {
      kq[kq.length - 1] += ' +';
      kq.push(phan);
    } else kq[Math.max(0, kq.length - 1)] = thu;
  }
  return kq;
}

const hopTai = (n, x, y) => ({ x0: x - n.rong / 2, y0: y - n.cao / 2, x1: x + n.rong / 2, y1: y + n.cao / 2 });
const chong = (a, b, ho) => a.x0 < b.x1 + ho && a.x1 > b.x0 - ho && a.y0 < b.y1 + ho && a.y1 > b.y0 - ho;
const gocHop = (h) => [{ x: h.x0, y: h.y0 }, { x: h.x1, y: h.y0 }, { x: h.x1, y: h.y1 }, { x: h.x0, y: h.y1 }];

// Các hướng thử quanh một điểm, theo độ, 0 là sang phải, 90 là xuống dưới.
const HUONG = [-45, 45, -135, 135, -90, 90, 0, 180, -67, 67, -112, 112, -22, 22, -157, 157];
const BAN_KINH = [9, 20, 34, 52, 74, 100, 130];

function* quanhDiem(n, tam, batDau = 0) {
  const huong = n.huong || HUONG;
  for (const r of BAN_KINH) {
    for (let i = 0; i < huong.length; i++) {
      const g = (huong[i] * Math.PI) / 180;
      const c = Math.cos(g);
      const t = Math.sin(g);
      // Đẩy ra thêm nửa bề rộng nhãn để mép nhãn cách điểm đúng r.
      yield { x: tam.x + c * (r + n.rong / 2), y: tam.y + t * (r + n.cao / 2), phat: batDau + r * 0.5 + i * 0.4, xa: r };
    }
  }
}

function* trongVung(n) {
  const c = choRongNhat(n.daGiac);
  const vua = (x, y) => gocHop(hopTai(n, x, y)).filter((g) => !trongDaGiac(g, n.daGiac)).length;
  yield { x: c.x, y: c.y, phat: vua(c.x, c.y) * 60, xa: 0 };
  const xs = n.daGiac.map((p) => p.x);
  const ys = n.daGiac.map((p) => p.y);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  for (let i = 1; i < 12; i++) {
    for (let j = 1; j < 12; j++) {
      const x = x0 + ((x1 - x0) * i) / 12;
      const y = y0 + ((y1 - y0) * j) / 12;
      if (trongDaGiac({ x, y }, n.daGiac)) yield { x, y, phat: 2 + Math.hypot(x - c.x, y - c.y) * 0.1 + vua(x, y) * 60, xa: 0 };
    }
  }
  // Vùng quá nhỏ: đặt nhãn ra ngoài, kẻ đường chỉ vào giữa vùng. Nằm lên vùng khác thì dễ đọc nhầm nên ưu tiên ra hẳn ngoài tam giác.
  n.neo = c;
  for (const u of quanhDiem(n, c, 40)) yield n.ngoai && trongDaGiac(u, n.ngoai) ? { ...u, phat: u.phat + 70 } : u;
}

/**
 * ds: [{ khoa, dong: [chữ từng dòng], rong, cao, neo: {x, y}, daGiac? (vùng của nhãn), ngoai? (tam giác), huong?, keo?: {dx, dy}, uuTien }]
 * khung: khung được phép đặt; hopCam: các hộp không được chạm (số trên trục); cham: [{x, y, r}]; doan: [[p, q]].
 * Trả về nhãn kèm x, y, hop, dayNoi. Nhãn không còn chỗ trống thì không trả về (chú thích vẫn có).
 */
export function xepNhan(ds, { khung, hopCam = [], cham = [], doan = [] }) {
  const daDat = [...hopCam];
  const kq = [];
  const thuTu = [...ds].sort((p, q) => Number(!!q.keo) - Number(!!p.keo) || q.uuTien - p.uuTien);
  for (const n of thuTu) {
    let tot = null;
    const ungVien = n.keo ? [{ x: n.neo.x + n.keo.dx, y: n.neo.y + n.keo.dy, phat: 0 }] : n.daGiac ? trongVung(n) : quanhDiem(n, n.neo);
    for (const u of ungVien) {
      if (tot && u.phat >= tot.phat) continue;
      const hop = hopTai(n, u.x, u.y);
      let phat = u.phat;
      if (!n.keo) {
        if (hop.x0 < khung.x0 || hop.x1 > khung.x1 || hop.y0 < khung.y0 || hop.y1 > khung.y1) phat += 20000;
        if (daDat.some((d) => chong(hop, d, 3))) phat += 10000;
        for (const c of cham) if (chong(hop, { x0: c.x, y0: c.y, x1: c.x, y1: c.y }, c.r)) phat += 300;
        for (const [p, q] of doan) if (catDoan(p, q, hop)) phat += 14;
      }
      if (!tot || phat < tot.phat) tot = { ...u, phat, hop };
    }
    if (!tot || tot.phat >= 10000) continue;
    daDat.push(tot.hop);
    const d = Math.hypot(Math.max(0, Math.abs(tot.x - n.neo.x) - n.rong / 2), Math.max(0, Math.abs(tot.y - n.neo.y) - n.cao / 2));
    const trong = n.daGiac && !n.keo && tot.xa === 0;
    kq.push({ ...n, x: tot.x, y: tot.y, hop: tot.hop, dayNoi: !trong && d > (n.daGiac ? 2 : 22) });
  }
  return kq;
}
