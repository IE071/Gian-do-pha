# Tiến độ

## Giai đoạn
1. **Nhập số liệu, giản đồ 3 cấu tử, lưu, phóng to**: xong 17/12/2026, chờ người dùng thử.
2. **Đòn bẩy**: chưa làm. Chỉ bắt đầu khi người dùng thử xong giai đoạn 1.
3. **Giản đồ 2 cấu tử**: chưa làm.
4. **Chế độ học**, hướng dẫn GitHub Pages và cài điện thoại: chưa làm. Cần người dùng gửi mô tả quy trình trên lớp trước.

## Quyết định của người dùng
- Loại tam giác: đều (mặc định, theo giáo trình), cân, vuông cân, đổi qua lại trên cùng số liệu. Chọn được chất ở từng đỉnh.
- Mặc định đều và cân: dưới trái nước, dưới phải muối A, đỉnh trên muối B. Vuông cân: góc vuông là một trong hai muối (mặc định dưới trái, muối A), nước ở trên; chọn được góc vuông dưới phải.
- Tam giác cân: cao bằng đáy, có thanh chỉnh tỉ lệ 0,4 đến 1,6.
- Nối hai điểm số liệu bằng đoạn thẳng.
- Chế độ học làm cả hai: khối tự ghép và quy trình trên lớp dựng sẵn.

## Quy ước đã duyệt trong kế hoạch
- Bảng nhận % khối lượng, g/100 g nước, mol/1000 mol nước. Mỗi dòng phải có pha rắn, thiếu thì hỏi chứ không đoán.
- Hệ 3 cấu tử chỉ làm lạnh hay đun nóng tới nhiệt độ có bảng.
- Hydrat bền: nóng chảy không phân hủy. Không bền: phân hủy trước khi chảy hết. Muối kép bền: tan trong nước không phân hủy.
- Bộ nguyên tử khối trên lớp chỉ có 8 nguyên tố; nguyên tố khác app báo thiếu để tự điền hoặc bấm lấy số IUPAC.
- Số liệu nằm trong trình duyệt từng máy, chuyển máy bằng xuất và nhập file.

## Quyết định kỹ thuật
- Số hữu tỉ BigInt cho mọi phép tính hiện ra, để làm tròn nửa lên đúng (0,235 → 0,24).
- Tọa độ tam giác là phép afin nên tỉ số đòn bẩy không đổi theo loại tam giác. Giai đoạn 2 tính trên thành phần, hình chỉ để vẽ.
- Bảng còn lỗi thì không vẽ, không tự bỏ dòng sai. Thiếu điểm hai pha rắn thì để trống đoạn đó và cảnh báo.
- Vùng chỉ có chất rắn: nói rõ bảng độ tan chưa đủ để biết gồm những chất rắn nào.
- Nhãn vùng dùng tên người dùng đặt cho hydrat và muối kép, không có thì dùng công thức.
- Bước lưới tự đổi theo độ phóng. Nhãn không còn chỗ trống thì ẩn, vẫn có trong chú thích. Vị trí nhãn đã kéo lưu theo tỉ lệ với cỡ hình.
- `sw.js`: ở localhost ưu tiên file mới nhất, nơi khác mở bản đã cất trước và hỏi khi có bản mới.

## Việc của giai đoạn 2 (theo kế hoạch đã duyệt)
- Tính trong `js/tinh/`: đòn bẩy, tách pha (2 và 3 pha), trộn 2 dòng và 3 dòng (qua điểm trung gian, nói rõ chỉ là bước tính), thêm nước, bay hơi, làm lạnh, đun nóng.
- Lời giải từng bước: công thức, thay số, kết quả, kiểm tra cân bằng từng chất, đoạn thẳng tương ứng trên giản đồ.
- Giải thích vì sao đòn bẩy ngược, cách tính tọa độ ở từng loại tam giác.
- Hai chế độ làm tròn: chỉ khi hiển thị; làm tròn từng bước rồi dùng tiếp và báo độ lệch cân bằng.
- Khối lượng từng pha khi đã nhập tổng lượng (giai đoạn 1 mới có khối lượng từng chất).

## Đang chờ người dùng (không bắt buộc)
- Ảnh một bảng độ tan và một giản đồ trong giáo trình, để chỉnh cách dán bảng và cách trình bày cho giống.
- Mô tả quy trình trên lớp, cần trước giai đoạn 4.
