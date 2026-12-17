// Lưu trong trình duyệt bằng IndexedDB: 'he' (hệ và bảng độ tan), 'gianDo' (giản đồ đã lưu), 'caiDat'.
const TEN = 'gian-do-pha';
const NGAN = ['he', 'gianDo', 'caiDat'];
let ketNoi = null;

function mo() {
  ketNoi ||= new Promise((ok, hong) => {
    const y = indexedDB.open(TEN, 1);
    y.onupgradeneeded = () => {
      for (const n of NGAN) if (!y.result.objectStoreNames.contains(n)) y.result.createObjectStore(n, { keyPath: 'id' });
    };
    y.onsuccess = () => {
      y.result.onversionchange = () => y.result.close();
      ok(y.result);
    };
    y.onerror = () => {
      ketNoi = null;
      hong(new Error('Trình duyệt không cho lưu dữ liệu (có thể đang ở chế độ ẩn danh)'));
    };
  });
  return ketNoi;
}

async function chay(ngan, cheDo, viec) {
  const db = await mo();
  return new Promise((ok, hong) => {
    const gd = db.transaction(ngan, cheDo);
    const y = viec(gd);
    gd.oncomplete = () => ok(y?.result);
    gd.onerror = gd.onabort = () => hong(gd.error || new Error('Không lưu được dữ liệu'));
  });
}

export const kho = {
  tatCa: (ngan) => chay(ngan, 'readonly', (g) => g.objectStore(ngan).getAll()),
  lay: (ngan, id) => chay(ngan, 'readonly', (g) => g.objectStore(ngan).get(id)),
  ghi: (ngan, vat) => chay(ngan, 'readwrite', (g) => g.objectStore(ngan).put(vat)),
  xoa: (ngan, id) => chay(ngan, 'readwrite', (g) => g.objectStore(ngan).delete(id)),
  /** Ghi nhiều ngăn trong một lần: hoặc xong hết, hoặc không đổi gì. xoaCu: xóa sạch các ngăn trước khi ghi. */
  ghiLoat: (theoNgan, xoaCu = false) =>
    chay(Object.keys(theoNgan), 'readwrite', (g) => {
      for (const [ngan, ds] of Object.entries(theoNgan)) {
        if (xoaCu) g.objectStore(ngan).clear();
        for (const v of ds) g.objectStore(ngan).put(v);
      }
    }),
};

/** Xin trình duyệt đừng tự dọn dữ liệu. Bị từ chối cũng không sao. */
export const xinGiuLau = () => navigator.storage?.persist?.().catch(() => false);
