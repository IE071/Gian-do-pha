// Thêm file test mới thì thêm tên vào đây.
import { chay } from './bo-chay.js';

const TEP = [
  'lam-tron',
  'cong-thuc',
  'toa-do',
  'vung',
  'du-lieu',
  'cau-truc',
  'hien-thi',
  'dieu-kien-dung',
  'so-do',
  'vung-2ct',
  'du-lieu-2ct',
  'don-bay',
  'bai-2ct',
  'bai-3ct',
  'dang-bai',
  'bai-phan-2',
  'de-mau',
  'mo-ta-2ct',
  'mo-ta',
  've',
  've-2ct',
  'app',
];

const o = document.getElementById('ket-qua');
const loiNap = [];
for (const t of TEP) {
  try {
    await import(`./${t}.test.js`);
  } catch (e) {
    loiNap.push(`✗ không nạp được ${t}.test.js: ${e.message}`);
  }
}
const kq = await chay();
o.textContent = loiNap.length ? `${loiNap.join('\n')}\n${kq.replace(/HỎNG: \d+/, `HỎNG: ${loiNap.length} file`)}` : kq;

// Báo kết quả cho cong-cu/chay-test.ps1.
fetch('/__ket-qua', { method: 'POST', body: o.textContent });
