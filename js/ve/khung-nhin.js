// Phóng to, thu nhỏ, kéo. Chuyển tọa độ giản đồ (đáy dài 100, y lên trên) sang điểm ảnh (y xuống dưới).
export class KhungNhin {
  constructor() {
    this.tam = null; // điểm giản đồ nằm giữa khung, null là để cả hình vừa khung
    this.phong = 1;
    this.le = { trai: 52, phai: 52, tren: 44, duoi: 54 };
    this.dat(100, 100, { cao: 86 });
  }

  /** Cập nhật kích thước khung (điểm ảnh) và hình đang vẽ: tam giác, hoặc trục 2 cấu tử (kin: hình luôn phủ kín ô vẽ). */
  dat(rong, cao, tg) {
    Object.assign(this, { rong, cao, caoTg: tg.cao, kin: !!tg.kin });
    const l = this.le;
    this.k0 = Math.max(0.5, Math.min((rong - l.trai - l.phai) / 100, (cao - l.tren - l.duoi) / tg.cao));
    this.giua = { x: l.trai + (rong - l.trai - l.phai) / 2, y: l.tren + (cao - l.tren - l.duoi) / 2 };
  }

  get k() {
    return this.k0 * this.phong;
  }

  /** Ô chữ nhật (điểm ảnh) mà hình chiếm khi vừa khung. */
  get o() {
    const [x, y] = [50 * this.k0, (this.caoTg / 2) * this.k0];
    return { x0: this.giua.x - x, x1: this.giua.x + x, y0: this.giua.y - y, y1: this.giua.y + y };
  }

  get tamThat() {
    return this.tam || { x: 50, y: this.caoTg / 2 };
  }

  toi(p) {
    const t = this.tamThat;
    return { x: this.giua.x + (p.x - t.x) * this.k, y: this.giua.y - (p.y - t.y) * this.k };
  }

  ve(q) {
    const t = this.tamThat;
    return { x: t.x + (q.x - this.giua.x) / this.k, y: t.y - (q.y - this.giua.y) / this.k };
  }

  /** Phóng quanh điểm ảnh q, điểm dưới con trỏ đứng yên. */
  phongTai(q, heSo) {
    const p = this.ve(q);
    this.phong = Math.min(400, Math.max(this.kin ? 1 : 0.5, this.phong * heSo));
    this.tam = { x: p.x - (q.x - this.giua.x) / this.k, y: p.y + (q.y - this.giua.y) / this.k };
    this.giuLai();
  }

  keo(dx, dy) {
    const t = this.tamThat;
    this.tam = { x: t.x - dx / this.k, y: t.y + dy / this.k };
    this.giuLai();
  }

  /** Không cho kéo mất hẳn hình ra ngoài. */
  giuLai() {
    if (this.kin) {
      const [x, y] = [50 / this.phong, this.caoTg / 2 / this.phong];
      this.tam = { x: Math.min(100 - x, Math.max(x, this.tam.x)), y: Math.min(this.caoTg - y, Math.max(y, this.tam.y)) };
      if (this.phong < 1.02) this.vua();
      return;
    }
    this.tam.x = Math.min(105, Math.max(-5, this.tam.x));
    this.tam.y = Math.min(this.caoTg + 5, Math.max(-5, this.tam.y));
    if (Math.abs(this.phong - 1) < 0.02 && Math.hypot(this.tam.x - 50, this.tam.y - this.caoTg / 2) < 1) this.vua();
  }

  vua() {
    this.phong = 1;
    this.tam = null;
  }
}
