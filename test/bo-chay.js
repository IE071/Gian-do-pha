// Bộ chạy test nhỏ, không phụ thuộc thư viện. Chỉ in các test hỏng và tổng kết.
const ds = [];
let nhomHienTai = '';

export function nhom(ten, fn) {
  nhomHienTai = ten;
  fn();
}

export function test(ten, fn) {
  ds.push({ nhom: nhomHienTai, ten, fn });
}

// So sánh theo nội dung, không phụ thuộc thứ tự khóa trong object.
const gon = (x) => {
  const s = JSON.stringify(x, (_, v) => {
    if (typeof v === 'bigint') return `${v}n`;
    if (v && typeof v === 'object' && !Array.isArray(v)) return Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1)));
    return v;
  });
  return s === undefined ? String(x) : s;
};

export function bang(thuc, mong, ghiChu = '') {
  if (gon(thuc) !== gon(mong)) throw new Error(`${ghiChu} được ${gon(thuc)}, mong ${gon(mong)}`);
}

export function gan(thuc, mong, sai = 1e-9, ghiChu = '') {
  if (!(Math.abs(thuc - mong) <= sai)) throw new Error(`${ghiChu} được ${thuc}, mong ${mong} ± ${sai}`);
}

export function dung(dk, ghiChu = 'điều kiện sai') {
  if (!dk) throw new Error(ghiChu);
}

export function nemLoi(fn, mau) {
  let loi = null;
  try {
    fn();
  } catch (e) {
    loi = e;
  }
  if (!loi) throw new Error('đáng lẽ phải báo lỗi');
  if (mau && !mau.test(loi.message)) throw new Error(`báo lỗi khác mong đợi: ${loi.message}`);
}

export async function chay() {
  const hong = [];
  for (const t of ds) {
    try {
      await t.fn();
    } catch (e) {
      hong.push(`✗ ${t.nhom} / ${t.ten}\n    ${e.message}`);
    }
  }
  return `${hong.join('\n')}${hong.length ? '\n' : ''}ĐẠT: ${ds.length - hong.length}, HỎNG: ${hong.length}`;
}
