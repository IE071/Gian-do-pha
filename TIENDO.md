# Tiến độ

## Giai đoạn (thứ tự mới người dùng đưa ngày 17/12/2026, thay thứ tự cũ)
1. **Nhập số liệu, giản đồ 3 cấu tử, lưu, phóng to**: xong, người dùng đã xác nhận.
2. **Giản đồ 2 cấu tử và đòn bẩy**: xong, người dùng đã duyệt.
3. **Dạng bài tập**: đã làm xong, test đạt 225/0. CHỜ NGƯỜI DÙNG THỬ rồi mới sang giai đoạn 4.
4. **Chế độ học và luyện**, hướng dẫn GitHub Pages và cài điện thoại: chưa làm. Cần mô tả quy trình trên lớp trước.

Mỗi giai đoạn xong: chạy test, cập nhật CLAUDE.md và file này, commit, chỉ cách thử, dừng chờ.

## Yêu cầu từng giai đoạn (chép từ người dùng)
**Giai đoạn 2**
- Giản đồ 2 cấu tử (nhiệt độ theo % muối), vd KNO3–H2O, NaCl–H2O, Na2SO4–H2O: hydrat, điểm eutecti, điểm chuyển pha, muối tan không tương hợp. Số liệu người dùng tự nhập.
- Đòn bẩy dùng chung cho 2 và 3 cấu tử, giải từng bước và vẽ lên giản đồ.
- Từ yêu cầu gốc: công thức đòn bẩy, thay số, kết quả, kiểm tra cân bằng từng chất, đoạn thẳng tương ứng trên giản đồ; giải thích vì sao đòn bẩy ngược và cách tính tọa độ ở từng loại tam giác; nhập tổng lượng thì hiện khối lượng từng chất và từng pha.
- Hai chế độ làm tròn: (1) chỉ khi hiển thị; (2) làm tròn từng bước rồi dùng tiếp như bấm máy trên lớp, báo độ lệch cân bằng.

**Giai đoạn 3**: người dùng chọn dạng bài, chọn điểm, nhập số; app giải từng bước, vẽ đường đi, nêu biến đổi về pha và lượng.
- 2 cấu tử:
  - Bay hơi đẳng nhiệt tới khi vừa bão hòa, hoặc tới khi hệ đạt % cho trước (% của cả hệ, không phải của dung dịch).
  - Pha loãng tới % cho trước, hoặc tới khi tan hết tinh thể.
  - Làm lạnh, đun nóng từ T1 đến T2; tìm nhiệt độ bắt đầu kết tinh; tìm nhiệt độ để thu được lượng muối cho trước.
  - Kết tinh lại và tính hiệu suất; thêm muối để bão hòa; trộn hai dung dịch (đề cho nhiệt độ cuối).
  - Tại điểm eutecti hoặc điểm chuyển pha, hiện kết quả cả lúc vừa chạm nhiệt độ đó và lúc đã chuyển pha xong, ghi rõ từng trường hợp.
- 3 cấu tử:
  - Mô tả điểm, đường, vùng và trạng thái của điểm hệ.
  - Bay hơi đẳng nhiệt: lượng nước khi muối thứ nhất kết tinh, khi muối thứ hai kết tinh, khi cạn; lượng tối đa để chỉ thu một muối.
  - Thêm nước để hòa tan một muối, giữ lại muối kia; thêm muối để muối nào đó kết tinh; trộn dung dịch hoặc hỗn hợp. Trộn 3 dòng thì qua điểm trung gian, nói rõ đó chỉ là bước tính.
  - Đổi nhiệt độ (điểm hệ đứng yên, vùng pha đổi); chu trình tách hai muối bằng hai nhiệt độ có hoàn lưu; muối kép và phân hủy muối kép.
- Bài không thực hiện được thì giải thích vì sao, không ép ra số.

**Giai đoạn 4**
- Đi từng công đoạn của quy trình, giản đồ chỉ làm nổi phần đang dùng, bắt đầu từ lượng nguyên liệu người dùng nhập. Làm cả hai kiểu: khối tự ghép và quy trình trên lớp dựng sẵn.
- Giải thích "vì sao" (vd vì sao pha loãng trước rồi mới làm lạnh), cho thử cả hai cách để so.
- Bài luyện: người dùng chọn điểm/vùng hoặc nhập đáp số, app chấm và chỉ chỗ sai.
- Ra đề ngẫu nhiên từ số liệu đã nhập, người dùng giải, app chấm và chỉ sai ở bước nào.

## Quyết định của người dùng
- Loại tam giác: đều (mặc định, theo giáo trình), cân, vuông cân, đổi qua lại trên cùng số liệu. Chọn được chất ở từng đỉnh.
- Mặc định đều và cân: dưới trái nước, dưới phải muối A, đỉnh trên muối B. Vuông cân: góc vuông là một trong hai muối (mặc định dưới trái, muối A), nước ở trên; chọn được góc vuông dưới phải.
- Tam giác cân: cao bằng đáy, có thanh chỉnh tỉ lệ 0,4 đến 1,6.
- Nối hai điểm số liệu bằng đoạn thẳng.

## Quy ước đã duyệt trong kế hoạch
- Bảng nhận % khối lượng, g/100 g nước, mol/1000 mol nước. Mỗi dòng phải có pha rắn, thiếu thì hỏi chứ không đoán.
- Hệ 3 cấu tử chỉ làm lạnh hay đun nóng tới nhiệt độ có bảng.
- Hydrat bền: nóng chảy không phân hủy. Không bền: phân hủy trước khi chảy hết. Muối kép bền: tan trong nước không phân hủy.
- Bộ nguyên tử khối trên lớp chỉ có 8 nguyên tố; nguyên tố khác app báo thiếu để tự điền hoặc bấm lấy số IUPAC.
- Số liệu nằm trong trình duyệt từng máy, chuyển máy bằng xuất và nhập file.

## Quyết định kỹ thuật
- Số hữu tỉ BigInt cho mọi phép tính hiện ra, để làm tròn nửa lên đúng (0,235 → 0,24).
- Tọa độ tam giác là phép afin nên tỉ số đòn bẩy không đổi theo loại tam giác. Đòn bẩy tính trên thành phần, hình chỉ để vẽ.
- Bảng còn lỗi thì không vẽ, không tự bỏ dòng sai. Thiếu điểm hai pha rắn thì để trống đoạn đó và cảnh báo.
- Vùng chỉ có chất rắn ở hệ 3 cấu tử: nói rõ bảng độ tan chưa đủ để biết gồm những chất rắn nào.
- Nhãn vùng dùng tên người dùng đặt cho hydrat và muối kép, không có thì dùng công thức.
- Bước lưới tự đổi theo độ phóng. Nhãn không còn chỗ trống thì ẩn, vẫn có trong chú thích. Vị trí nhãn đã kéo lưu theo tỉ lệ với cỡ hình.
- `sw.js`: ở localhost ưu tiên file mới nhất, nơi khác mở bản đã cất trước và hỏi khi có bản mới. Khung xem thử của Claude chỉ cho cài `sw.js` khi máy chủ mở bằng preview `gian-do`; mở cổng khác báo lỗi là do khung, không phải app hỏng.

## Giai đoạn 2 đã duyệt (người dùng bấm "Duyệt"), đã làm
Quy ước người dùng đã duyệt
- Thêm hệ thì chọn "Một muối và nước" hoặc "Hai muối và nước". Hệ cũ giữ `soCauTu: 3`.
- Nhiệt độ nằm giữa hai dòng: nội suy thẳng theo % khối lượng cho khớp hình, kể cả khi bảng ghi g/100 g nước. Lời giải ghi rõ nội suy giữa dòng nào.
- Thiếu dòng eutecti hay chuyển pha: để trống đoạn đó và cảnh báo, không tự tính giao điểm.
- Đường nước đá chỉ vẽ khi bảng có số; nút "Thêm dòng nước nguyên chất" thêm dòng 0 °C, 0 %, nước đá, không tự thêm.
- Không vẽ phía trên nhiệt độ cao nhất trong bảng; không làm các dạng tinh thể khác nhau của cùng một muối (vd NH4NO3). Phần không có số liệu để trống, chạm vào thì báo "Không có số liệu".

Đã làm
- Nhập: bảng `t, °C | % muối | % H₂O | pha rắn`, chip pha rắn có "nước đá"; nhiều bảng một hệ (khác đơn vị, khác nguồn) gộp khi vẽ; dán bảng ngang (tự nhận, bỏ chọn được), đoán đơn vị theo chữ trong bảng, điền pha rắn chung cho các dòng trống.
- Giản đồ: trục nước trái hoặc phải; vùng L, L + nước đá, L + từng chất rắn, hai chất rắn (sọc hai màu); vạch hydrat; đoạn ngang ba pha có nhãn E, P; mốc đậm trên trục cho M và hai đầu đòn bẩy; hình luôn phủ kín ô vẽ (không thu nhỏ hơn vừa khung).
- Chạm: điểm số liệu, đường bão hòa, đường nước đá, vạch hydrat, trục, đoạn ngang, vùng. Hydrat bền hay không bền kèm lý do. Đoạn ngang và điểm ba pha có nút "Đặt điểm M tại đây".
- Đòn bẩy chung (`don-bay.js`): hai pha, ba pha qua K (ghi rõ K chỉ là bước tính); đúng nhiệt độ eutecti/chuyển pha thì hai trường hợp "vừa chạm" và "đã chuyển pha xong", bảng lượng có một cột cho mỗi trường hợp, chọn trường hợp để xem lời giải và hình.
- Lời giải: bảng lượng từng pha, các bước (đọc điểm, đo đoạn, đòn bẩy, từng chất ở đâu, kiểm tra cân bằng), "Vì sao lấy đoạn ở phía đối diện?" (chứng minh bằng cân bằng chất, bập bênh, thay số), tọa độ trên từng loại tam giác (so tỉ số thước với hiệu %), với 2 cấu tử là vì sao các pha nằm trên một đường ngang.
- Làm tròn: "Khi hiện số" (mặc định) hoặc "Từng bước" (báo lệch cân bằng lớn nhất); chọn ở khung lời giải hoặc màn Công cụ; đi theo file sao lưu.
- Lưu, mở, đổi tên giản đồ 2 cấu tử; ảnh PNG cả giản đồ dùng tỉ lệ trục 100 : 80, ghi tóm tắt đòn bẩy dưới ảnh.

Quyết định kỹ thuật thêm ở giai đoạn 2
- Màn giản đồ chung (`man/gian-do.js`) gọi phần riêng qua `hinh-2ct.js` / `hinh-3ct.js`, cùng một bộ hàm (`datKhung`, `ve`, `tim`, `datM`, `giaiThich`, `truongHop`, `anh`...).
- Hình đòn bẩy luôn vẽ bằng số đầy đủ, kể cả khi lời giải làm tròn từng bước. Mỗi đoạn mang màu của pha ở đầu bên kia (pha mà đoạn đó đo lượng); dung dịch màu mực, K màu xám.
- Chế độ "Khi hiện số": hiệu số viết ra có thể lệch chữ số cuối so với tự trừ các số đã làm tròn; lời giải nói rõ điều này.
- Chạm trong vùng: % muối làm tròn theo số chữ số, nhiệt độ lấy tới một chữ số; chạm đoạn ngang thì lấy đúng nhiệt độ ba pha.

Kế hoạch đã gửi (giữ để tra)
Dữ liệu
- `soCauTu: 2`, `muoiB: ''`. Mỗi bảng `{ id, donVi, nguon, dong: [{ t, a, pha }] }`; một hệ có thể có nhiều bảng khác đơn vị, khác nguồn, gộp lại khi vẽ. File 3 cấu tử cũ giữ nguyên, không chuyển đổi.
- Điểm eutecti, điểm chuyển pha là dòng có hai pha rắn. Thiếu thì để trống đoạn đó và cảnh báo, không tự tính giao điểm.
- Đường nước đá cần dòng 0 °C, 0 % muối, nước đá: có nút thêm, không tự thêm.
- Dán được bảng ngang; bảng không có cột pha rắn thì người dùng chọn pha để điền cho nhiều dòng.

Tính (`js/tinh/`, số hữu tỉ)
- Nhánh của một chất rắn ở %: phía loãng hơn nó xếp theo nhiệt độ tăng, phía đặc hơn xếp theo nhiệt độ giảm. Không xếp theo %, vì Na2SO4 khan tan ít đi khi đun nóng và hydrat bền có hai phía.
- Vùng hai chất rắn i, j: giữa hai vạch thành phần, từ điểm ba pha của chúng trở xuống.
- Eutecti: dung dịch nằm giữa hai chất rắn. Chuyển pha: dung dịch nằm ngoài, hydrat không bền.
- Đúng nhiệt độ ba pha thì trả hai kết quả: vừa chạm và đã chuyển xong.
- Nội suy thẳng theo % khối lượng để khớp với hình, kể cả khi bảng ghi g/100 g nước.
- Đòn bẩy chung nhận thành phần `{ A, B, W }`: hai pha; ba pha qua điểm trung gian K. Mỗi bước gồm công thức, thay số, kết quả, đi qua hàm làm tròn của chế độ đang chọn.

Vẽ và màn hình
- Tách phần vẽ chung (tô vùng, đường, điểm, nhãn, chọn) khỏi phần dựng hình của tam giác, test vẽ cũ phải còn đạt. Thêm phần dựng hình và trục cho giản đồ nhiệt độ – %.
- Nhiệt độ trục đứng, % muối trục ngang, nước bên trái, đổi bên được.
- Màn giản đồ tách phần chung, phần 3 cấu tử, phần 2 cấu tử.

Test: số giả có dạng eutecti đơn giản, hydrat không bền kèm độ tan giảm theo nhiệt độ, hydrat bền; đòn bẩy 2 và 3 pha ở cả hai chế độ làm tròn.

## Việc kế tiếp
- Chờ người dùng thử giai đoạn 2 và báo lỗi. Sau đó làm giai đoạn 3 (dạng bài tập).
- Nhãn vùng quá hẹp nằm ngoài vùng, có dây dẫn; khi có đòn bẩy, nhãn có thể nằm trên đoạn đòn bẩy (chữ có viền trắng nên vẫn đọc được). Người dùng kéo nhãn được.

## Đang chờ người dùng (không bắt buộc)
- Ảnh một bảng độ tan, một giản đồ và một bài giải đòn bẩy trên lớp, để trình bày cho giống.
- Mô tả quy trình trên lớp, cần trước giai đoạn 4.

## Giai đoạn 3 đã làm (chờ người dùng thử)
- Màn giản đồ có khối "Bài tập" ở cột bên (sau "Đặt điểm M theo số"): chọn dạng, nhập số (điền sẵn từ điểm M và tổng lượng), chọn đơn vị g/kg/tấn, chọn cách làm tròn; bấm Giải. Hiện: kết quả, bảng diễn biến, lời giải từng bước, lượng từng pha ở các điểm cần đòn bẩy (bảng nhiều cột), đòn bẩy từng bước; chọn đòn bẩy nào vẽ lên hình. Bài không làm được thì nêu lý do.
- Đường đi vẽ lên giản đồ: mũi tên nét đứt, điểm đầu rỗng, chỗ đổi pha chấm đặc có nhãn M₁, M₂..., điểm trung gian K vẽ rỗng nét đứt. Khi đang hiện bài, điểm M và đòn bẩy tại M tạm ẩn ("Bỏ bài" để hiện lại). Ảnh PNG có đường đi và vài câu kết quả.
- Bài đang làm lưu trong phiên và theo giản đồ đã lưu (`g.bai = { dang, de, dv, mo }`), đổi số liệu hay cách làm tròn thì giải lại.
- 2 cấu tử (10 dạng): bay hơi tới vừa bão hòa / tới % cả hệ; pha loãng tới % / tới tan hết tinh thể; làm lạnh, đun nóng T₁ → T₂; nhiệt độ bắt đầu kết tinh; nhiệt độ để thu lượng tinh thể cho trước; kết tinh lại và hiệu suất; thêm muối tới vừa bão hòa; trộn hai phần ở nhiệt độ cuối. Ở eutecti, điểm chuyển pha: hai trường hợp "vừa chạm" và "đã chuyển pha xong".
- 3 cấu tử (8 dạng): trạng thái và lượng của điểm hệ; bay hơi (muối 1, muối 2 kết tinh, cạn, nước tối đa để chỉ thu một muối); thêm nước giữ lại một muối; thêm muối (kể cả muối kia bị đẩy ra trước); muối kép bền hay phân hủy; trộn 2–3 phần qua K; đổi nhiệt độ; chu trình tách hai muối bằng hai nhiệt độ có nước cái quay vòng.
- Test: `test/bai-2ct.test.js`, `test/bai-3ct.test.js` (số liệu giả). Tổng 225 đạt.

Lựa chọn tự quyết ở giai đoạn 3 (đã báo người dùng, chờ ý kiến)
- "Lượng muối cho trước" hiểu là khối lượng tinh thể thu được. Hiệu suất kết tinh lại tính theo muối khan.
- Đi ngang đúng nhiệt độ ba pha thì từ chối, bảo chọn cao hoặc thấp hơn một chút (ở đó lượng các pha không xác định).
- Trộn 2 cấu tử: tính và vẽ ở nhiệt độ cuối đề cho.
- Bay hơi 3 cấu tử dừng khi hết dung dịch; tới cạnh hai muối thì ghi "không còn dung dịch", chỉ còn chất rắn.
- Chu trình: cách tính trong sách, giả thiết chu trình đã ổn định, tinh thể khô, không hao hụt; hòa tan ở nhiệt độ cao, kết tinh ở nhiệt độ thấp; P là giao của đường H₂O–E nóng với đường muối cần thu–E lạnh; nước thêm trước khi làm lạnh phải bay hơi lúc hòa tan nóng để vòng khép kín. Chỉ tính khi hai muối tách riêng (không làm với muối kép).
- Đổi nhiệt độ 3 cấu tử và chu trình cần giản đồ đang chồng hai nhiệt độ.

Quyết định kỹ thuật thêm ở giai đoạn 3
- Dò đường đi bằng phân số: đường thẳng cắt mọi cạnh của các vùng (3 cấu tử) hay các nhánh, đoạn ngang, vạch (2 cấu tử); trạng thái mỗi khúc lấy ở giữa khúc; lượng ở chỗ đổi pha tính theo vùng vừa đi qua (pha mới có lượng 0).
- Giao điểm viết thành hệ hai ẩn như bấm máy (phương trình hai đường, nghiệm); nằm giữa hai dòng số liệu thì ghi là nội suy thẳng.
- Bảng trong lời giải: cột có chữ thì xuống dòng, cột số căn phải; bảng diễn biến giữ cột đủ rộng, màn hẹp thì vuốt ngang.
- `cong-cu/chay-test.ps1` đôi khi báo "đang chạy" ở lần chạy ngay sau `dong-goi.ps1` (trình duyệt ẩn khởi động chậm); chạy lại là ra kết quả.
