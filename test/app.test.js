// Kiểm tra chính bộ file của app: không lẫn số liệu giả, không thiếu file, danh sách offline đúng.
import { nhom, test, bang, dung } from './bo-chay.js';

const tai = async (t) => {
  const r = await fetch(`../${t}`, { cache: 'no-store' });
  if (!r.ok) throw new Error(`không tải được ${t}`);
  return r;
};
const dsTep = await (await tai('__tep')).json();
const chu = Object.fromEntries(await Promise.all(dsTep.filter((t) => /\.(js|css|html|webmanifest|svg)$/.test(t)).map(async (t) => [t, await (await tai(t)).text()])));
const sw = await (await tai('sw.js')).text();

nhom('file của app', () => {
  test('app không dùng gì trong thư mục test', () => {
    for (const [t, nd] of Object.entries(chu)) dung(!/du-lieu-gia|du-lieu-that|\btest\/|SỐ LIỆU GIẢ|GIA_[A-Z]|THAT[23]_/.test(nd), `${t} có nhắc tới phần test`);
    dung(dsTep.every((t) => !t.startsWith('test')));
  });
  test('mọi file được gọi tới đều có thật', () => {
    const co = new Set([...dsTep, 'sw.js']);
    const thieu = [];
    for (const [t, nd] of Object.entries(chu)) {
      if (!/\.(js|html|webmanifest)$/.test(t)) continue;
      for (const [, d] of nd.matchAll(/(?:from\s+|import\s*\(?|href=|src=|"src":\s*|"start_url":\s*)["'](\.{1,2}\/[^"']+)["']/g)) {
        const ten = new URL(d, `http://x/${t}`).pathname.slice(1);
        if (!co.has(ten)) thieu.push(`${t} → ${d}`);
      }
    }
    bang(thieu, []);
  });
  test('không gọi ra mạng ngoài', () => {
    for (const [t, nd] of Object.entries(chu)) {
      const ngoai = [...nd.matchAll(/https?:\/\/[^\s'"`)]+/g)].map((m) => m[0]).filter((u) => !/www\.w3\.org|ciaaw\.org/.test(u));
      bang(ngoai, [], t);
    }
  });
  test('danh sách offline trong sw.js khớp file hiện có (hỏng thì chạy cong-cu/dong-goi.ps1)', async () => {
    const ds = [...sw.split('TEP-KET-THUC')[0].matchAll(/'\.\/([^']*)'/g)].map((m) => m[1]);
    bang(ds, ['', ...dsTep]);
    const phan = [];
    for (const t of dsTep) phan.push(new TextEncoder().encode(t), new Uint8Array(await (await tai(t)).arrayBuffer()));
    const bam = new Uint8Array(await crypto.subtle.digest('SHA-256', await new Blob(phan).arrayBuffer()));
    const ma = [...bam.slice(0, 5)].map((x) => x.toString(16).padStart(2, '0')).join('');
    bang(/PHIEN_BAN = '([^']*)'/.exec(sw)[1], ma);
  });
});
