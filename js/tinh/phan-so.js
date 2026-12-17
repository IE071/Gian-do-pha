// Số hữu tỉ chính xác (tử/mẫu là BigInt). Mọi con số tính cho người học đều đi qua đây,
// nên 0,235 đúng là 0,235 chứ không phải 0,23499999999999999.

const mu10 = (n) => 10n ** BigInt(n);
const duong = (x) => (x < 0n ? -x : x);

function ucln(a, b) {
  a = duong(a);
  while (b) [a, b] = [b, a % b];
  return a;
}

export class PhanSo {
  constructor(tu, mau = 1n) {
    if (mau === 0n) throw new Error('Phép chia cho 0');
    if (mau < 0n) [tu, mau] = [-tu, -mau];
    const u = ucln(tu, mau);
    this.tu = tu / u;
    this.mau = mau / u;
  }

  /** Nhận PhanSo, bigint, number hoặc chuỗi "26,4" / "26.4" / "1e-3". */
  static tao(x) {
    if (x instanceof PhanSo) return x;
    if (typeof x === 'bigint') return new PhanSo(x);
    const m = /^([+-]?)(\d*)(?:[.,](\d*))?(?:e([+-]?\d+))?$/i.exec(String(x).trim());
    if (!m || !(m[2] || m[3])) throw new Error(`"${x}" không phải là số`);
    const le = m[3] || '';
    let tu = BigInt((m[2] || '0') + le);
    if (m[1] === '-') tu = -tu;
    const mu = Number(m[4] || 0) - le.length;
    return mu >= 0 ? new PhanSo(tu * mu10(mu)) : new PhanSo(tu, mu10(-mu));
  }

  cong(y) {
    y = PhanSo.tao(y);
    return new PhanSo(this.tu * y.mau + y.tu * this.mau, this.mau * y.mau);
  }

  tru(y) {
    return this.cong(PhanSo.tao(y).doi());
  }

  nhan(y) {
    y = PhanSo.tao(y);
    return new PhanSo(this.tu * y.tu, this.mau * y.mau);
  }

  chia(y) {
    y = PhanSo.tao(y);
    return new PhanSo(this.tu * y.mau, this.mau * y.tu);
  }

  doi() {
    return new PhanSo(-this.tu, this.mau);
  }

  triTuyetDoi() {
    return this.tu < 0n ? this.doi() : this;
  }

  /** −1, 0 hoặc 1. */
  soVoi(y) {
    y = PhanSo.tao(y);
    const d = this.tu * y.mau - y.tu * this.mau;
    return d < 0n ? -1 : d > 0n ? 1 : 0;
  }

  laKhong() {
    return this.tu === 0n;
  }

  /** Đổi sang số thực của JavaScript, chỉ dùng để vẽ. */
  so() {
    const tu = Number(this.tu);
    const mau = Number(this.mau);
    if (Number.isFinite(tu) && Number.isFinite(mau)) return tu / mau;
    const bot = BigInt(Math.max(this.tu.toString(2).length, this.mau.toString(2).length) - 1000);
    return Number(this.tu >> bot) / Number(this.mau >> bot);
  }

  /** Làm tròn nửa lên (xét theo độ lớn): 0,235 → 0,24 và −0,235 → −0,24. */
  lamTron(n) {
    const p = mu10(n);
    const q = (2n * duong(this.tu) * p + this.mau) / (2n * this.mau);
    return new PhanSo(this.tu < 0n ? -q : q, p);
  }

  /** Chuỗi kiểu Việt Nam, đúng n chữ số sau dấu phẩy, cách nhóm nghìn bằng khoảng trắng hẹp. */
  chuoi(n) {
    const r = this.lamTron(n);
    const s = ((duong(r.tu) * mu10(n)) / r.mau).toString().padStart(n + 1, '0');
    const nguyen = s.slice(0, s.length - n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return (r.tu < 0n ? '−' : '') + nguyen + (n ? `,${s.slice(-n)}` : '');
  }

  toString() {
    return this.mau === 1n ? `${this.tu}` : `${this.tu}/${this.mau}`;
  }

  toJSON() {
    return this.toString();
  }
}

PhanSo.KHONG = new PhanSo(0n);
PhanSo.MOT = new PhanSo(1n);
PhanSo.TRAM = new PhanSo(100n);
