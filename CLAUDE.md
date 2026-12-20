# Giản đồ pha muối – nước (PWA)

App riêng cho một sinh viên kỹ thuật hóa học học Công nghệ muối khoáng, còn yếu phần giản đồ pha: vẽ, đọc, tính trên giản đồ. Hệ 2 cấu tử và 3 cấu tử (hai muối chung ion + nước). Không làm hệ 4 cấu tử, không làm dung dịch rắn.
Đọc `TIENDO.md` trước khi làm tiếp: ở đó có tiến độ, quyết định, việc kế tiếp.

## Quy tắc
- Nói và viết giao diện bằng tiếng Việt, báo cáo ngắn gọn. Chỗ chưa rõ thì hỏi. Viết "dung dịch" đầy đủ, không rút gọn thành "dịch".
- Không bịa, không suy ra số liệu độ tan. App không có sẵn số liệu. Chỉ nội suy thẳng giữa hai điểm liền nhau trong cùng bảng và ghi rõ là nội suy. Nhiệt độ không có bảng thì báo không vẽ được.
- Số liệu giả chỉ nằm trong `test/du-lieu-gia.js`, ghi rõ là giả, app không được nạp. Số liệu người dùng đưa để thử đề mẫu nằm trong `test/du-lieu-that.js`, app cũng không nạp.
- Làm theo giai đoạn. Xong một giai đoạn: chạy test, cập nhật `CLAUDE.md` và `TIENDO.md`, commit, chỉ cách mở app rồi DỪNG chờ người dùng thử.
- HTML/CSS/JS thuần, không thư viện, không bước build, không gọi ra mạng. Máy không có Node, npm, Python. Đường dẫn trong app luôn tương đối (chạy dưới thư mục con của GitHub Pages).
- Commit bằng tên chung đã đặt trong repo, không đưa email thật vào commit hay file. Không push nếu chưa được yêu cầu.
- Tiết kiệm token: chỉ đọc file liên quan; kiểm tra tính toán bằng test; chỉ mở trình duyệt khi cần xem giao diện.

## Lệnh
- Mở app: nhấp đúp `mo-app.cmd` (http://localhost:8123). Xem trong Claude: preview `gian-do`.
- Test: `powershell -NoProfile -ExecutionPolicy Bypass -File cong-cu/chay-test.ps1` (chạy trong Edge ẩn, chỉ in test hỏng).
- Trước mỗi commit có đổi file app: `powershell -NoProfile -ExecutionPolicy Bypass -File cong-cu/dong-goi.ps1` để ghi danh sách file và mã phiên bản vào `sw.js` (test sẽ báo nếu quên).
- Xem nguyên văn lời giải vài đề (sửa danh sách trong `test/xem-loi-giai.js`): `powershell -NoProfile -ExecutionPolicy Bypass -File cong-cu/chay-test.ps1 -Trang test/xem-loi-giai.html` (luôn báo mã lỗi vì không phải trang test).

## Bản đồ file
- `js/tinh/`: tính toán thuần, không đụng giao diện. `phan-so` (số hữu tỉ BigInt), `lam-tron` (làm tròn, viết số, đọc số), `cong-thuc`, `nguyen-tu-khoi`, `ten-chat`, `don-vi`, `hinh-hoc`, `ten-diem` (tên điểm người dùng đặt, thay lúc hiện; bộ tính giữ tên mặc định).
  - 3 cấu tử: `toa-do` (tam giác ↔ thành phần), `vung` (chia vùng, trạng thái), `mo-ta` (lời giải thích), `pha-3ct` (các pha tại một điểm).
  - 2 cấu tử: `truc-2ct` (trục nhiệt độ – %), `vung-2ct` (nhánh, điểm ba pha, vùng, pha tại một điểm), `mo-ta-2ct`.
  - Đòn bẩy chung: `don-bay` (giải từng bước, hai chế độ làm tròn, cân bằng), `pha-don-bay` (lấy các pha cho đòn bẩy từ giản đồ).
  - Bài tập: `dang-bai` (danh mục 25 dạng dùng chung cho 2 và 3 cấu tử, ghép ba ô thao tác / điều kiện dừng / cần tìm, lý do không làm được, ô nhập `O` gồm loại số, `ran`, `chon` (danh sách), `chu` (tên điểm, đọc bằng `tenDiem`), `lop`; `oCua` lấy ô theo đề vì `o` có thể là hàm của đề, `luaChonO`, `d.tuy` ô để trống được, `boiCanh`), `bai-chung` (có `KY_CUOI`, tên mặc định điểm cuối M′), `nam-buoc` (khung 5 bước, tên khoáng kèm công thức, đòn bẩy ở một điểm), `kiem-cheo` (kiểm tra chéo bằng đặt ẩn, giải hệ bằng phân số), `bai-giu-nhiet` (bộ máy chung cho thao tác giữ nhiệt độ: bay hơi, thêm nước, thêm muối, trạng thái, trộn, tới điểm cho trước, thu nhiều nhất, muối hóa; gọi bộ hàm riêng `ht2` hoặc `ht3`), `bai-quy-doi` (quy đổi muối ngậm nước ↔ khan, tìm công thức từ % nước hoặc dung dịch bão hòa + bã ướt, dùng chung hai loại hệ). 2 cấu tử: `duong-2ct` (dò đường ngang, dọc), `bai-2ct` (bộ hàm `ht2`, các dạng giữ nhiệt độ), `bai-2ct-nhiet` (đổi nhiệt độ, tìm nhiệt độ, kết tinh lại, đun muối ngậm nước tới điểm chuyển, từ hệ đầu tới hệ cuối). 3 cấu tử: `duong-3ct` (cắt đoạn thẳng với biên vùng), `bai-3ct` (bộ hàm `ht3`, các dạng một nhiệt độ, từ hệ đầu tới hệ cuối), `bai-3ct-hai` (đổi nhiệt độ, chu trình hai muối đơn, kết tinh lại), `so-do` (bộ giải sơ đồ công nghệ), `bai-chu-trinh` (chu trình có muối kép). Kết quả `{ de, ketQua, buoc (5 bước), kiemCheo, dienBien, hinh, donBay }` hoặc `{ de, khongDuoc: [lý do] }`. Mỗi bước `{ ten, giai, dong, doan?, phu?, bang? }`: `doan` là các đoạn hiện tiếp (câu rồi phép tính của nó), `phu` là phần tính phụ hiện thu gọn.
- `js/du-lieu/`: `he` (cấu trúc hệ, bảng), `chuyen-doi` (chuyển dữ liệu bảng cũ), `kiem-tra-bang` (báo lỗi, dựng đẳng nhiệt), `kiem-tra-2ct` (kiểm tra, gộp bảng 2 cấu tử), `doc-bang` (dán bảng, bảng ngang), `doc-pha-ran`, `gian-do` (cấu trúc giản đồ lưu, dựng lớp vẽ), `kho` (IndexedDB), `sao-luu` (file JSON).
- `js/ve/`: `nen-ve` (phần vẽ chung: màu, điểm, nhãn, đòn bẩy, đường đi của bài tập), `ve-gian-do` (tam giác), `ve-2ct` và `truc` (nhiệt độ – %), `luoi`, `nhan` (xếp nhãn), `canh` / `canh-2ct` (tìm vật dưới con trỏ), `khung-nhin` (phóng, kéo), `cu-chi`, `xuat-png`.
- `js/man/`: từng màn hình. Màn giản đồ: `gian-do` (chung) gọi `hinh-3ct` hoặc `hinh-2ct` (phần riêng từng loại hệ, cùng bộ hàm); `thong-tin` (khối thông tin, chú thích), `loi-giai` (khối lời giải đòn bẩy), `bai-tap` (khối bài tập: chọn dạng, nhập số, lời giải, vẽ đường đi), `giang-giai` (vì sao đòn bẩy ngược, tọa độ), `ten-va-duong` (thay tên trong trang, khối đường phụ), `xuat-anh`. Bảng pha rắn: `bang-ran`, `hop-chuyen-doi`.
- `js/giao-dien/`: `dom`, `bieu-tuong`, `hop-thoai`, `bieu-thuc` (vẽ phân số, chỉ số dưới trong lời giải). `js/ung-dung.js`: trạng thái chung và lưu. `js/app.js`: điều hướng.
- `css/`: `nen`, `khung`, `so-lieu`, `gian-do`. `cong-cu/`: script PowerShell. `test/`: thêm file test thì thêm tên vào `test/chay.js`; `tro-giup-bai.js` là hàm chung cho test bài tập (giải một dạng, gom chữ lời giải, kiểm 5 bước và kiểm tra chéo); `de-mau.test.js` là đề mẫu của người dùng, `bai-phan-2.test.js` là các dạng thêm ở phần 2; `cau-truc`, `hien-thi`, `dieu-kien-dung`, `so-do` là test của đợt 4 phần.

## Quy ước code
- Tên biến, hàm, file: tiếng Việt không dấu. Chú thích và chữ giao diện: có dấu.
- Mọi số hiện ra đi qua `PhanSo` và `vietSo` (nửa lên, dấu phẩy thập phân). Số thực JS chỉ dùng để vẽ.
- Thành phần điểm là `{ a, b }` = % khối lượng muối A, B; nước là phần còn lại. Ở `PhanSo` là `{ A, B, W }`.
- Hệ 2 cấu tử: `soCauTu: 2`, `muoiB: ''`, dòng bảng `{ t, a, pha }`, điểm M `{ a, t }`. Hàm nào cần phân biệt thì dùng `laHai(he)`.
- Chuỗi công thức trong lời giải: `{tử|mẫu}` là phân số, `m_{L}` là chỉ số dưới.
- Pha rắn nhận diện bằng `khoaChat(congThuc)`, không so chuỗi công thức.
- Màu theo thứ tự cố định trong `he.js`, đã kiểm tra cho người mù màu. Chữ luôn màu mực, không dùng màu của pha.
- Dữ liệu người dùng luôn vào trang bằng text node (`h`, `s` trong `dom.js`), không dùng innerHTML.
- File `.ps1` phải là UTF-8 có BOM (PowerShell 5.1).

## Mô hình và quy tắc (đợt 4 phần)
- Bảng 3 cấu tử có hai phần: `dong` (điểm dung dịch bão hòa) và `ran` `[{ pha, a, b, trangThai: 'ben' | 'thamChieu' }]` (pha rắn), kèm `giaBen`. % để trống thì tính từ công thức. `bang.ran` chỉ lưu dòng người dùng thêm hay sửa.
- Dựng giản đồ: nhánh và tam giác ba pha chỉ từ điểm dung dịch; chất rắn lấy từ bảng pha rắn; pha "chỉ tham chiếu" không dùng để tính trừ khi bật "Cho phép dùng pha giả bền". Vùng toàn rắn chia bằng đường đứt qua muối kép.
- Điều kiện dừng (dạng 5, 9, 11): một %, hai ba % (kiểm tra trên tia theo dung sai, mặc định 0,5; lệch thì không giải), chạm một đường, hoặc tới một điểm. Tất cả quy về một điểm dừng rồi dùng `denDiem`.
- Bộ giải sơ đồ: sơ đồ là dữ liệu `{ dong: { mã: { tp } }, khoi: [{ vao, ra }] }`, mỗi thiết bị cân bằng A, B, nước; khử Gauss trên `PhanSo`.
- Test có số phải ghi bộ nguyên tử khối (lớp học: H=1, O=16, Na=23, Mg=24, S=32, Cl=35,5, K=39, Ca=40; hoặc IUPAC) và dung sai nếu so với tài liệu.

## Đưa lên mạng (GitHub Pages)
- `.github/workflows/trien-khai.yml`: push lên `main` thì chạy trên Windows: `dong-goi.ps1` → `chay-test.ps1` → `xuat-trang.ps1` (chỉ chép file app vào `_site`) → đăng lên Pages. Test hỏng thì không đăng, trang cũ giữ nguyên. Không có bước build; đường dẫn đều tương đối nên chạy ở mọi tên repo.
- Cài một lần trên GitHub: repo Public; Settings → Pages → Build and deployment → Source: **GitHub Actions**. Địa chỉ: `https://<tên-tài-khoản>.github.io/<tên-repo>/`.
- **Cách cập nhật** sau khi sửa app:
  1. `powershell -NoProfile -ExecutionPolicy Bypass -File cong-cu/dong-goi.ps1`
  2. `powershell -NoProfile -ExecutionPolicy Bypass -File cong-cu/chay-test.ps1`
  3. `git add -A`, `git commit -m "mô tả ngắn"`, `git push` (chỉ push khi người dùng yêu cầu).
  4. Xem tab Actions, chờ dấu xanh. Mở app trên máy, bấm **Cập nhật** khi hiện "Có bản app mới" (chưa hiện thì đóng hẳn rồi mở lại; có thể phải chờ tới 10 phút).
- Số liệu lưu theo từng máy và từng địa chỉ: chuyển bằng xuất, nhập file.
