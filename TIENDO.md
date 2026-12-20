# Tiến độ

## Giai đoạn (thứ tự mới người dùng đưa ngày 17/12/2026, thay thứ tự cũ)
1. **Nhập số liệu, giản đồ 3 cấu tử, lưu, phóng to**: xong, người dùng đã xác nhận.
2. **Giản đồ 2 cấu tử và đòn bẩy**: xong, người dùng đã duyệt.
3. **Dạng bài tập**: bản đầu đã commit (ccdf39a). Người dùng thử xong, gửi yêu cầu bổ sung ngày 19/12/2026: làm lại theo bộ tên chung, đề bằng lời, lời giải 5 bước, kiểm tra chéo, thêm chế độ luyện. Kế hoạch 4 phần đã duyệt ("Duyệt, làm phần 1."); Phần 1 xong, chờ người dùng thử. Xem mục "Giai đoạn 3b" cuối file.
4. **Chế độ học và luyện**, hướng dẫn GitHub Pages và cài điện thoại: chưa làm. Cần mô tả quy trình trên lớp trước.
5. **Đợt 4 phần (yêu cầu 20/12/2026)**: Phần 1 xong, chờ người dùng thử. Phần 2–4 chưa làm, mỗi phần chờ người dùng đồng ý. Xem mục "Đợt 4 phần" cuối file. Dạng 24 cũ (so sánh phương án) và chế độ luyện của giai đoạn 3b tạm gác.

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
- Chờ người dùng thử Phần 1 của đợt 4 phần. Được đồng ý thì làm Phần 2 (kế hoạch ngắn trong plan mode trước).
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

## Giai đoạn 3b: làm lại dạng bài, thêm chế độ luyện (yêu cầu 19/12/2026, ĐÃ DUYỆT, PHẦN 1 VÀ 2 XONG)
Yêu cầu (tóm từ tin người dùng)
- Một bộ tên dạng bài chung cho 2 và 3 cấu tử, cùng thứ tự, cùng kiểu đề, cùng 5 bước lời giải. Dạng chỉ có ở một loại hệ vẫn hiện, ghi "chỉ có ở hệ 2/3 cấu tử" kèm lý do, không cho chọn.
- Mỗi bài ghép từ: thao tác (bay hơi, thêm nước, thêm muối, trộn, đổi nhiệt độ, đun tới điểm chuyển) + điều kiện dừng (vừa bão hòa, cả hệ đạt % cho trước, muối thứ hai bắt đầu kết tinh, tới điểm cho trước, lượng tinh thể cho trước, tan hết, cạn, thu nhiều nhất) + cần tìm (lượng nước, lượng muối, trạng thái và lượng từng pha, nhiệt độ, thao tác cần dùng). Tổ hợp không làm được thì nói vì sao, không ép ra số.
- Đề bằng lời kiểu thầy cô hiện trước lời giải, cả 3 cấu tử. Mẫu: "Cho hệ ban đầu m0 (90 °C, 20%), khối lượng 100 kg. Tính lượng nước bay hơi khi đẳng nhiệt ở 90 °C đến KNO3 vừa bão hòa."
- Lời giải 5 bước bằng lời dễ hiểu, công thức ghi cạnh tên khoáng: (1) điểm đầu ở đâu, vùng nào, trạng thái gì; (2) thao tác đưa điểm hệ đi theo đường nào; (3) giao với đường hay cạnh nào, vì sao dừng ở đó; (4) đòn bẩy: công thức, thay số, kết quả; (5) kết luận: có những pha nào, mỗi pha bao nhiêu. Vẽ đường đi.
- Kiểm tra chéo: mỗi đáp số đòn bẩy giải lại bằng đặt ẩn và cân bằng khối lượng từng chất; hiện kết quả, lệch thì báo.
- Chế độ luyện: ra đề ngẫu nhiên từ tổ hợp hợp lệ và số liệu đã nhập, đề bằng lời, đáp số hợp lệ; chấm từng bước, chỉ bước sai, xem lời giải 5 bước; chọn loại hệ, dạng, độ khó.
- Đề mẫu (số liệu người dùng tự nhập, thiếu thì báo thiếu gì): KNO3–H2O: bay hơi 90 °C tới vừa bão hòa (m0 90 °C 20 % 100 kg); N0 (80 °C, 50 %) làm lạnh tới 15 °C; cô 90 °C tới cả hệ 90 %; P0 (40 °C, 70 %) thêm nước tới 30 %; thêm nước tới vừa bão hòa; bay hơi tới bắt đầu kết tinh. NaCl–H2O: (40 °C, 40 %) 100 kg làm lạnh tới −21,2 °C, hai trường hợp. Na2SO4–H2O: đun 100 kg Na2SO4·10H2O tới điểm chuyển, lượng Na2SO4 khan. NaCl–Na2SO4–H2O: hệ 1 (5 % NaCl, 10 % Na2SO4) — điểm 4 gồm gì, cần cô, pha loãng hay thêm gì để 1 → 4; thêm Na2SO4 khan vào 100 kg hệ 1 để thu nhiều Na2SO4·10H2O nhất (NaCl không đổi: lượng thêm = m_NaCl / %NaCl tại giao điểm − m hệ). Hệ có K2SO4 và muối kép: bay hơi tới A4 (trên cạnh K2SO4–muối kép hay trong tam giác ba pha, có nằm trên đường bay hơi không; muối kép tan không tương hợp thì ghi đoạn K2SO4 tan lại ở điểm bất biến); bay hơi tới A2 bão hòa K2SO4 (tự tìm nếu đề không cho, báo mâu thuẫn nếu A2 lệch đường). So sánh phương án thu Na2SO4 khan từ 1000 kg dung dịch bão hòa 25 °C: làm lạnh 5 °C thu Glauber rồi sấy; đun 40 °C bay hơi chân không; thêm NaCl. Bài này chỉ để đối chiếu khi có số liệu cùng nguồn, không làm số liệu mặc định.

Kết quả rà phần đã làm
- Hai danh sách riêng (10 dạng 2 cấu tử, 8 dạng 3 cấu tử), dạng 3 cấu tử gộp nhiều câu. Không có đề bằng lời; số bước và tên bước mỗi dạng một kiểu; lời giải 3 cấu tử mở đầu bằng "Đặt x = %A, y = %B", "cắt đoạn nối E và S".
- Đòn bẩy chỉ có bảng cộng các pha để kiểm cân bằng, chưa có cách đặt ẩn độc lập. Trộn 2 cấu tử chỉ hai phần.
- Đun hydrat tới điểm chuyển chạy đúng khi % đúng bằng hydrat (thử số giả: vừa chạm 100 % hydrat, chuyển xong P 86 + Na2SO4 14), nhưng gõ 44,10 thì lệch khỏi vạch.
- Không có chữ "dịch" đứng riêng.

Bộ tên đề xuất (25 mục, thứ tự cố định; [2], [3] = chỉ có ở hệ đó)
1 Trạng thái và lượng từng pha của điểm hệ. 2 Bay hơi tới khi vừa bão hòa. 3 Bay hơi tới khi cả hệ có % cho trước. 4 Bay hơi tới khi muối thứ hai bắt đầu kết tinh [3]. 5 Bay hơi tới điểm cho trước. 6 Bay hơi tới khi cạn. 7 Bay hơi để thu tối đa một muối sạch [3]. 8 Thêm nước tới khi vừa bão hòa (tan hết tinh thể). 9 Thêm nước tới khi cả hệ có % cho trước. 10 Thêm nước hòa tan một muối, giữ lại muối kia [3]. 11 Thêm muối tới khi vừa bão hòa. 12 Thêm muối để thu nhiều muối hoặc hydrat nhất (hai cách hiểu). 13 Muối hóa [3]. 14 Trộn hai hoặc ba phần. 15 Đổi nhiệt độ T1 → T2. 16 Làm lạnh tới khi chất rắn thứ hai bắt đầu kết tinh (eutecti) [2]. 17 Tìm nhiệt độ bắt đầu kết tinh [2]. 18 Tìm nhiệt độ để thu lượng tinh thể cho trước [2]. 19 Đun muối ngậm nước tới điểm chuyển (2 cấu tử) / muối kép gặp nước (3 cấu tử). 20 Từ hệ đầu tới hệ cuối: cần thao tác nào. 21 Quy đổi muối ngậm nước ↔ muối khan. 22 Tìm công thức muối ngậm nước. 23 Kết tinh lại và hiệu suất. 24 So sánh phương án. 25 Chu trình tách hai muối [3].
- So với danh sách người dùng: tách mục bay hơi gộp thành 4, 5, 6; tách hai mục tìm nhiệt độ; thêm 16 (bay hơi đẳng nhiệt ở hệ 2 cấu tử không tới được eutecti, phải làm lạnh).

Kế hoạch (mỗi phần: test, commit, cập nhật CLAUDE.md và file này, chỉ cách thử, dừng chờ)
- Phần 1, khung chung + chuyển các dạng đã có: bộ tên; ba ô thao tác/điều kiện dừng/cần tìm đồng bộ với tên; bộ máy đi đường chung (thêm/bớt một dòng có thành phần cố định: nước, muối, dung dịch); đề bằng lời; lời giải 5 bước, tên khoáng kèm công thức, phần giải phương trình giao điểm thu gọn; kiểm tra chéo đặt ẩn (giải hệ bằng phân số); trộn 2 cấu tử ba phần.
- Phần 2, dạng mới: tới điểm cho trước (kiểm tra trên đường, phân loại điểm, chất rắn tan lại), thu nhiều nhất, muối hóa, từ hệ đầu tới hệ cuối, đun hydrat tới điểm chuyển (chọn hydrat + khối lượng), quy đổi, tìm công thức, kết tinh lại 3 cấu tử.
- Phần 3, so sánh phương án (dùng số liệu hai hệ).
- Phần 4, chế độ luyện (màn mới).
- Chế độ học theo quy trình (giai đoạn 4 cũ) vẫn chờ người dùng mô tả quy trình trên lớp.

Mặc định đã duyệt cùng kế hoạch
- Điểm đề cho lệch khỏi đường thao tác ≤ 0,5 % thì coi là nằm trên đường (ghi rõ), hơn thì báo mâu thuẫn và dùng điểm app tìm.
- Chấm luyện: thành phần ≤ 0,5 %, nhiệt độ ≤ 0,5 °C, khối lượng ≤ 1 % là đúng. Độ khó: Dễ một bước, số tròn, vẽ sẵn điểm đầu; Vừa tới %, đổi nhiệt độ, thêm muối, trộn; Khó qua nhiều điểm, không vẽ sẵn điểm.
- Tìm công thức: từ % nước trong tinh thể; hệ 3 cấu tử thêm cách dung dịch bão hòa + bã ướt (Schreinemakers).
- So sánh phương án: lượng nước bay hơi ở cách (b) do người dùng nhập; cách (c) app tự tính lượng NaCl vừa đủ để thu nhiều nhất mà còn sạch, hoặc người dùng nhập.

### Phần 1 đã làm (chờ người dùng thử)
- Danh mục 25 dạng chung (`dang-bai.js`): ô "Dạng bài" chia nhóm, đánh số; dạng chỉ có ở loại hệ kia hoặc chưa làm thì mờ, ghi "(chỉ có ở hệ 3 cấu tử)" hoặc "(sẽ làm ở phần 2)", mục "Vì sao có N dạng không chọn được" nêu lý do. Ba ô thao tác / điều kiện dừng / cần tìm đồng bộ với ô tên; tổ hợp không có dạng nào thì nói vì sao ("Bay hơi chỉ làm hệ đặc thêm…").
- Làm được: 2 cấu tử 13 dạng (1, 2, 3, 6, 8, 9, 11, 14 có trộn ba phần, 15, 16, 17, 18, 23); 3 cấu tử 14 dạng (1, 2, 3 theo % của chất chọn, 4, 6, 7, 8, 9, 10, 11, 14, 15, 19 muối kép, 25). Mã dạng của bản trước vẫn mở được (`MA_CU`).
- Mỗi bài: đề bằng lời → đáp số → một dòng kiểm tra chéo → lời giải 5 bước (tên khoáng kèm công thức; phần nội suy, giải giao điểm, cách tính lượng lúc đầu thu gọn) → bảng kiểm tra chéo → diễn biến → lượng từng pha → đòn bẩy từng bước. Bước 1 nêu luôn lượng từng pha lúc đầu khi hệ đã có tinh thể.
- Kiểm tra chéo (`kiem-cheo.js`): ẩn là lượng dòng thêm/bớt và lượng từng pha; phương trình cân bằng từng chất (thêm điều kiện dừng khi đề cho % cả hệ); giải bằng phân số; so từng ẩn với số đòn bẩy, lệch thì báo do làm tròn từng bước hay do đề, số liệu mâu thuẫn. Chu trình kiểm 3 khối.
- Bộ máy chung `bai-giu-nhiet.js` cho bay hơi, thêm nước, thêm muối ở cả hai loại hệ (dò chỗ đổi pha trên đường thẳng qua điểm của dòng thêm bớt), phần riêng ở `ht2` (bai-2ct.js) và `ht3` (bai-3ct.js).
- Đọc bảng: dán bảng ngăn bằng ";" mà có dòng gõ thiếu dấu ";" thì vẫn tách đúng các dòng khác và cảnh báo đúng dòng đó.
- Test: thêm `test/dang-bai.test.js` (danh mục, ghép ba ô, giải hệ, kiểm tra chéo), `test/de-mau.test.js` (đề mẫu trên số liệu người dùng đưa, `test/du-lieu-that.js`), viết lại `bai-2ct`, `bai-3ct` (mọi bài phải đủ 5 bước, kiểm tra chéo khớp, không có chữ "dịch" đứng riêng). Tổng 266 đạt.

Đề mẫu chạy trên số liệu người dùng đưa (trùng tính tay)
- KNO3: (1)(6) bay hơi 70,24 kg; (2) bắt đầu kết tinh 56,19 °C, ở 15 °C dung dịch 63,09 kg (20,75 %) + KNO3 36,91 kg; (3) bay hơi 77,78 kg, dung dịch 6,78 + KNO3 15,45 kg; (4) thêm 133,33 kg nước (lúc đầu có 50,82 kg tinh thể); (5) thêm 79,49 kg nước.
- NaCl 40 % 40 °C làm lạnh: lúc đầu NaCl rắn 18,14 kg; qua điểm chuyển 0,15 °C; −21,2 °C vừa chạm: E 56,74 + NaCl·2H2O 43,26 kg; đông đặc hết: nước đá 35,38 + NaCl·2H2O 64,62 kg. Dạng 16 với NaCl gặp điểm chuyển 0,15 °C trước eutecti.
- NaCl–Na2SO4 hệ 1: 0 °C dung dịch 82,04 kg + mirabilit 17,96 kg; 25 °C chưa bão hòa, bay hơi 39,00 kg thì mirabilit kết tinh, 53,76 kg thì thenardit kết tinh; thêm 9,97 kg Na2SO4 khan thì vừa bão hòa, chất kết tinh là mirabilit.
- Lúc xong phần 1 còn chưa làm (phần 2 đã làm, xem "Phần 2 đã làm"; so sánh phương án để phần 3): điểm 4 và "1 → 4" (dạng 20, phần 2, cần biết điểm 4); thêm Na2SO4 thu nhiều mirabilit nhất (dạng 12, phần 2); đun Glauber tới điểm chuyển (dạng 19 hệ 2 cấu tử, phần 2, thiếu số liệu Na2SO4–H2O); bài K2SO4 và muối kép (phần 2, thiếu số liệu); so sánh phương án (phần 3).
- Về số liệu người dùng: dòng "-15; 18,9 Nước đá" thiếu dấu ";"; bảng NaCl–H2O không có dòng "0; 0; Nước đá" (app không tự thêm, đường nước đá bắt đầu từ −5 °C).

Quyết định thêm ở phần 1
- Bay hơi để thu muối sạch mà đường đi qua đúng điểm bão hòa hai muối: báo không thu được muối sạch, không ra số.
- Điểm phụ ở bước 1 hệ 3 cấu tử (tia từ đỉnh H₂O gặp đường bão hòa) gọi là B, không gọi M₁, để khỏi trùng tên với điểm của thao tác.
- Điểm không có nước (nguyên liệu khô) mô tả là hỗn hợp muối khan trên cạnh hai muối.

### Phần 2 đã làm (chờ người dùng thử)
- 2 cấu tử làm được 19 dạng (thêm 5, 12, 19, 20, 21, 22), 3 cấu tử 21 dạng (thêm 5, 12, 13, 20, 21, 22, 23). Còn mờ: 24 (phần 3) và các dạng chỉ có ở loại hệ kia.
- Dạng 5, bay hơi tới điểm cho trước: kiểm tra điểm có nằm trên đường bay hơi không; lệch ≤ 0,5 % thì coi là nằm trên và tính với điểm đúng trên đường, lệch hơn thì báo mâu thuẫn và tính với điểm cùng % nước trên đường (gọi A₄′, vẽ cả điểm đề cho); điểm nhiều nước hơn hệ đầu thì báo phải thêm nước. Phân loại chỗ dừng: trên cạnh hai chất rắn (hết dung dịch) hay trong tam giác ba pha (còn dung dịch ở điểm bất biến). Muối kép tan không tương hợp thì ghi đoạn muối đơn tan lại ở điểm bất biến, từ bao nhiêu còn bao nhiêu.
- Dạng 2 có thêm ô chỗ dừng đề cho (tên và %): khớp thì ghi khớp, lệch thì báo và dùng điểm app tìm.
- Dạng 12, thêm muối thu nhiều nhất: đáp số chính là nhiều nhất mà còn sạch, kèm nhiều nhất cả hệ nếu chấp nhận lẫn; có cách nhanh (chất không đổi chia cho % ở giao điểm). Giữa hai dòng số liệu app nối thẳng nên lượng chỉ đổi chiều tăng giảm ở các điểm dung dịch có đúng thành phần một dòng số liệu (G₁, G₂…); lời giải ghi lượng ở các điểm mốc.
- Dạng 13, muối hóa: thêm muối này để muối kia kết tinh; báo khi thêm chính muối đang kết tinh hay khi không muối nào bị đẩy ra; ghi phần có sẵn và phần kết tinh thêm.
- Dạng 19 hệ 2 cấu tử: đun muối ngậm nước tới điểm chuyển (từ nhiệt độ đề cho hoặc chỉ xét ở điểm chuyển), hai trường hợp vừa chạm và đã phân hủy xong; muối ngậm nước bền (nóng chảy tương hợp) thì nói không làm.
- Dạng 20, từ hệ đầu tới hệ cuối. 3 cấu tử: cùng tỉ lệ hai muối thì chỉ bay hơi hoặc thêm nước; nằm trên đường tới một chất rắn thì thêm chất đó; còn lại thêm một muối khan rồi đổi lượng nước, qua điểm trung gian M₁ (chỉ là bước tính), kèm cách thêm cả hai muối không đổi nước; hệ cuối thiếu muối mà hệ đầu có thì nói không bỏ được. 2 cấu tử: bay hơi hoặc thêm nước rồi đổi nhiệt độ nếu cần; cách khác thêm chất rắn đặc hơn, chỉ gợi ý muối ngậm nước còn tồn tại ở nhiệt độ đó.
- Dạng 21, quy đổi muối ngậm nước hay muối kép ↔ muối khan và nước kết tinh theo bộ nguyên tử khối đang chọn (thiếu nguyên tử khối thì báo).
- Dạng 22, tìm công thức: từ % nước trong tinh thể (n gần số nguyên trong 0,2 hoặc nửa nguyên trong 0,1, không thì báo); 3 cấu tử thêm cách Schreinemakers: một cặp dung dịch bão hòa + bã ướt (cắt cạnh nước – muối đã chọn) hoặc hai cặp (giao hai đường); nói chất đó có trong bảng không và lượng tinh thể trong bã ướt.
- Dạng 23 hệ 3 cấu tử, kết tinh lại: hòa tan ở nhiệt độ chọn (vừa đủ tan hết hoặc lượng nước đề cho), kết tinh ở nhiệt độ còn lại; sạch hay lẫn, hiệu suất theo muối khan; lẫn thì chỉ lượng nước tối thiểu lúc hòa tan để tinh thể sạch (điểm Q). Ô "Muối cần thu" lấy chất có ở nhiệt độ kết tinh.
- Tên mặc định của điểm cuối đổi từ P thành M′ (P trùng nhãn điểm chuyển trên giản đồ 2 cấu tử).
- Test: `test/bai-phan-2.test.js` (số liệu giả; test nào dùng số liệu người dùng thì ghi trong tên), thêm đề mẫu (2) của hệ NaCl–Na₂SO₄ vào `de-mau.test.js`. Tổng 297 đạt.

Đề mẫu sau phần 2 (số liệu người dùng)
- Hệ 1 ở 0 °C thêm Na₂SO₄ khan để thu nhiều mirabilit nhất: thêm 46,04 kg, được 126,55 kg mirabilit còn sạch (dung dịch ở E); chấp nhận lẫn halit thì thêm 57,06 kg, được 152,06 kg.
- "1 → 4" chạy được với điểm 4 người dùng gõ. Đề mẫu chưa cho thành phần điểm 4, test dùng hai điểm tự chọn: (7,5; 15) chỉ cần bay hơi 33,33 kg nước; (10; 30) thêm 5,00 kg Na₂SO₄ khan và bay hơi 55,00 kg nước.
- Còn thiếu số liệu: bảng Na₂SO₄–H₂O (đun Glauber tới điểm chuyển mới thử bằng số giả, và bằng NaCl·2H₂O trong bảng NaCl–H₂O của người dùng: 100 g → 48,31 g halit ở 0,15 °C); hệ có K₂SO₄ và muối kép (bay hơi tới A4, A2 mới thử bằng số giả KCl–MgCl₂ có cacnalit); thành phần điểm 4.

Quyết định thêm ở phần 2
- Lệch nhỏ tới mức làm tròn ra 0 thì coi như nằm đúng trên đường, không ghi chú.
- Bay hơi dừng trong tam giác ba pha: kiểm tra chéo thêm điều kiện "cả hệ ở A₄ có x % H₂O" vì có 4 ẩn mà chỉ 3 phương trình cân bằng.
- Điểm trung gian hai chặng gọi M₁, không gọi K vì K đã dùng cho điểm gộp hai chất rắn trong đòn bẩy ba pha.
- Tìm công thức: muối dưới 0,5 % trong tinh thể coi là không có; tỉ lệ mol chia cho số mol nhỏ nhất.

## Đợt 4 phần (yêu cầu 20/12/2026, làm lần lượt)
Quy tắc đợt: kế hoạch ngắn trong plan mode trước khi sửa. Mọi số trong test ghi rõ bộ nguyên tử khối (lớp học hay IUPAC); so với tài liệu thì ghi dung sai. Không tự thêm tính năng ngoài danh sách; chỗ mơ hồ hỏi một câu ngắn. Sau mỗi phần: chạy test, cập nhật file này, báo cáo tối đa 10 dòng, dừng chờ đồng ý. Xong cả 4 phần: cập nhật CLAUDE.md (mô hình hai bảng, quy tắc dựng giản đồ, điều kiện dừng, bộ giải sơ đồ công nghệ, bộ nguyên tử khối dùng trong test; thêm vào bản đồ file `du-lieu/chuyen-doi.js`, `man/bang-ran.js`, `man/hop-chuyen-doi.js`, `test/cau-truc.test.js`) và file này, gọn.

### Phần 1 đã làm (chờ người dùng thử): bảng điểm dung dịch và bảng pha rắn
- Bảng 3 cấu tử có thêm `ran: [{ pha, a, b, trangThai: 'ben' | 'thamChieu' }]` và `giaBen`. Pha ghi ở cột pha rắn của bảng điểm dung dịch tự có trong bảng pha rắn (không lưu); chỉ lưu dòng người dùng thêm hay sửa. % để trống thì tính từ công thức theo bộ đang chọn; ghi số thì dùng số đó, lệch công thức quá 0,5 % thì cảnh báo. Hệ 2 cấu tử không đổi.
- Pha "chỉ tham chiếu": ô vuông mờ viền đứt, nhãn "(tham chiếu)", chạm vào có ghi chú; không dùng vẽ nhánh, tam giác, tính toán. Dòng điểm dung dịch cân bằng với pha này thì bỏ qua, có ghi lý do. Ô "Cho phép dùng pha giả bền" (riêng từng nhiệt độ) bật thì dùng như pha bền.
- Nhánh, tam giác ba pha, vùng dựng như cũ (đã đúng quy tắc 1.3 khi bảng chỉ còn điểm dung dịch).
- "Chưa ghi nguồn số liệu" thành dòng nhắc, không còn là cảnh báo (cả hệ 2 cấu tử).
- Dán bảng hệ 3 cấu tử: cột "Pha rắn?" đánh dấu sẵn dòng có chữ "thành phần" hoặc dòng chỉ một hydrat/muối kép có số khớp công thức trong 1 %. Người dùng xem lại rồi mới đưa vào.
- Chuyển dữ liệu cũ khi mở app và khi nhập file. Dòng khớp công thức trong 0,5 % (bộ đang chọn, lớp học hoặc IUPAC) thì đánh dấu sẵn. Dòng chỉ khớp trong 3 %, khớp pha khác pha ghi ở cột, hoặc không có nước thì hỏi, không đánh dấu. Trạng thái đề nghị: bền nếu pha có ở điểm dung dịch cùng nhiệt độ, không thì chỉ tham chiếu. "Để sau" thì lần mở sau hỏi lại. Bảng không có dòng đáng ngờ chỉ thêm bảng pha rắn rỗng.
- File sao lưu phiên bản 3 (giữ `ran`, `giaBen`); file bản 1, 2 đi qua bước chuyển trên.
- Test `test/cau-truc.test.js`, số liệu người dùng `THAT3_K2SO4_MGSO4` (25 °C sách, 50 °C) và `CU3_K2SO4_MGSO4_50` (bảng 50 °C cấu trúc cũ). Bảng 50 °C đúng: 0 cảnh báo, 3 nhánh, 2 tam giác, senit chỉ tham chiếu. 25 °C: như vậy ở cả hai bộ. % từ công thức, bộ IUPAC: leonit 47,52/32,83, senit 43,27/29,89, epsomit 48,83, MgSO₄·6H₂O 52,69 (số ghi tay ở bảng 50 °C lệch ≤ 0,05). Bộ lớp học: 47,54/32,79, 43,28/29,85, 48,78, 52,63. Bảng cũ chuyển đúng 3 dòng, không mất dữ liệu. Tổng 311 đạt.

### Bản 3.1 đã làm (20/12/2026, theo phản hồi Phần 1, chờ người dùng thử)
- Người dùng gõ cả 7 dòng của bảng 50 °C (4 điểm dung dịch + 3 thành phần pha rắn) vào bảng điểm dung dịch thì giản đồ hỏng. Nay dòng có một pha, số trùng công thức trong 0,5 % được coi là dòng pha rắn khi tính (không sửa dữ liệu), màn nhập báo rõ và có nút "Chuyển sang bảng pha rắn". Pha đã ghi ở bảng pha rắn thì giữ số ở đó.
- Người dùng thấy bảng pha rắn rối và không cần: đã gập lại (bấm mới mở, tự mở khi có lỗi hay cảnh báo).
- Kéo phần chia vùng toàn rắn của Phần 2 lên làm trước: đường đứt chia tam giác (muối kép nối đỉnh muối B, và đỉnh A nếu phía A có hydrat), đỉnh muối khan hình thức (có ghi chú), tên vùng "Vùng toàn rắn (…)", lượng từng chất rắn tại M bằng đòn bẩy, bài tập cũng dùng. Hai phía đều có hydrat mà không có muối kép thì không chia, nói rõ. Chưa có công tắc bật/tắt đường đứt.
- 50 °C, M (64,46; 29,54), 100 kg: K₂SO₄ 49,96 + leonit 30,53 + MgSO₄ 19,51 kg (bảng ghi leonit 47,5; 32,85). Tổng 315 test đạt.

### Phần 2 (chưa làm, phần chia vùng rắn đã làm ở bản 3.1): hiển thị pha và chất, đường phụ, đổi tên điểm, bỏ tam giác cân
- Rê chuột hoặc chạm điểm hệ thì hiện ba khối: theo pha (khối lượng, % cả hệ); theo chất (K₂SO₄, MgSO₄, H₂O); bảng chéo pha × chất (tổng hàng khớp khối 1, tổng cột khớp khối 2, lệch quá dung sai thì báo; đổi g/kg/tấn). Vùng toàn rắn hiện tên các pha rắn và thành phần theo chất. Tên vùng: "vùng 1 pha (chưa bão hòa)", "vùng rắn + lỏng (K₂SO₄)", "vùng 3 pha (K₂SO₄ + senit + dung dịch P)", "vùng toàn rắn (K₂SO₄ + senit)".
- App tự chia vùng toàn rắn thành tam giác theo bảng pha rắn từng nhiệt độ, nét đứt, có công tắc; pha tham chiếu không dùng để chia. 25 °C: K₂SO₄–senit–MgSO₄ và senit–epsomit–MgSO₄. Đỉnh MgSO₄ khan chỉ là đầu mút hình thức, ghi chú khi rê; nung epsomit đi dọc cạnh epsomit–MgSO₄. Hệ trong vùng toàn rắn: tìm tam giác chứa, tính từng pha bằng tọa độ trọng tâm, ghi rõ pha hình thức.
- "Đường phụ" người dùng thêm/xóa/đổi tên, nối hai điểm bất kỳ, nét đứt, chọn màu, lưu cùng giản đồ.
- Đổi tên mọi điểm (điểm dung dịch, pha rắn, đỉnh, điểm hệ, điểm trong bài) bằng bấm đúp hoặc mục "đổi tên". Có "tên theo sách" (a, P, E, b, A1, A2...) đặt hàng loạt và "về tên mặc định". Tên lưu cùng giản đồ, theo file xuất/nhập; lời giải, chú thích dùng tên hiện tại.
- Bỏ tam giác "cân" khỏi giao diện, mã, test, tài liệu. Giản đồ đã lưu loại cân: chuyển sang vuông cân, báo một dòng.
- Test: A4 = 42 % K₂SO₄, 10,5 % MgSO₄ ở 25 °C, 19,05 kg, trong tam giác K₂SO₄–senit–P: K₂SO₄ ≈ 5,93 kg, senit ≈ 2,01 kg, dung dịch P ≈ 11,11 kg; chất K₂SO₄ 8,00 kg (42,0 %), MgSO₄ 2,00 kg (10,5 %), H₂O ≈ 9,05 kg (47,5 %); bảng chéo khớp. Điểm vùng toàn rắn 25 °C có tên pha và thành phần chất. Nét đứt senit–MgSO₄ ở 25 °C bật/tắt được. Đổi tên, lưu, xuất, nhập: giữ tên. Mở giản đồ loại cân: thành vuông cân.

### Phần 3 (chưa làm): điều kiện dừng thống nhất
- Bay hơi, pha loãng: điểm chạy trên tia từ đỉnh H₂O qua điểm đầu. Thêm một muối: về đỉnh muối đó. Trộn: trên đoạn nối. Đổi nhiệt độ: điểm đứng yên, vùng đổi.
- Phép biến đổi = thao tác × điều kiện dừng × cần tìm. Điều kiện dừng: (1) % của một cấu tử bằng … (một số là đủ); (2) chạm một nhánh bão hòa; (3) chạm một cạnh tam giác hay đường nối (vd tia cắt cạnh K₂SO₄–P: muối kép bắt đầu kết tinh); (4) tới một điểm đã đặt tên. Đã chọn đường thì app tự tìm giao điểm. Lượng nước từ bảo toàn một chất: m_cuối = m₀·x₀ / x_cuối.
- "Bay hơi tới điểm cho trước": một % là đủ, hoặc chọn đường/cạnh, hoặc điểm đã đặt tên. Nhập hai % thì kiểm tra có trên tia không (tỉ lệ K:Mg như điểm đầu, dung sai khai báo được); không thì cảnh báo "điểm này không nằm trên tia bay hơi, bay hơi không thể tới đó" và gợi ý điểm gần nhất trên tia. Vẽ tia, cho bấm chọn điểm dừng trên tia. 2 cấu tử cùng cơ chế (một số, hoặc chạm đường bão hòa/điểm eutecti).
- Giữ danh sách và thứ tự tên dạng bài; mỗi dạng là cấu hình sẵn (thao tác, điều kiện dừng, cần tìm); lời giải 5 bước và kiểm tra chéo như cũ.
- Test 25 °C, A1 = 8 % K₂SO₄, 2 % MgSO₄, 100 kg. Bay hơi tới bão hòa K₂SO₄: A2 ≈ (10,83 ; 2,71), bay hơi ≈ 26,1 kg (còn ≈ 73,9 kg). Bay hơi tới khi muối kép bắt đầu kết tinh: ≈ (36,1 ; 9,0), bay hơi ≈ 77,9 kg. Bay hơi tới A4 chỉ nhập 42 % K₂SO₄: m_A4 = 8/0,42 = 19,05 kg, bay hơi 80,95 kg. Thêm 10,5 % MgSO₄: khớp, không cảnh báo. 42 % và 20 % MgSO₄: cảnh báo không nằm trên tia. Tên, thứ tự dạng 2 cấu tử không đổi; đề mẫu KNO₃, NaCl cũ vẫn đúng.

### Phần 4 (chưa làm): giải sơ đồ công nghệ có hoàn lưu
- Lỗi cần sửa: bài tách K₂SO₄ và MgSO₄ từ hỗn hợp 25 % K₂SO₄ – 75 % MgSO₄ báo "không làm được" ("Bảng 50 °C không có điểm bão hòa cùng lúc arcanit (K₂SO₄) và một muối chỉ chứa MgSO₄"), do khuôn "hai muối đơn". Hệ này có muối kép chen giữa ở cả hai nhiệt độ.
- Bộ giải tổng quát. Thiết bị: hòa tan/hòa loãng, bay hơi, kết tinh/làm lạnh, lọc, rửa/sấy, nung, trộn/chia. Dòng: khối lượng, thành phần chất và pha. Mỗi thiết bị khai báo điểm đầu, thao tác, điều kiện dừng (Phần 3), pha rắn thu. Cân bằng khối lượng cả chu trình thành hệ phương trình, giải bằng khử Gauss hoặc lặp; báo hội tụ, số lần lặp, sai số từng chất. Ổn định khi K₂SO₄ ra = vào và MgSO₄ ra = vào. Chọn được chỗ bắt đầu giải và lượng nguyên liệu (mặc định 100 kg).
- Dạng sản phẩm: ưu tiên MgSO₄ khan; chấp nhận epsomit, MgSO₄·6H₂O, có tùy chọn "nung/sấy về khan". Quy đổi theo khối lượng mol (ghi bộ nguyên tử khối); báo khối lượng hydrat, MgSO₄ khan tương đương, nước kết tinh, độ tinh khiết. Không tách được thì nêu lý do thật (vd vùng đó là muối kép).
- Quy trình mẫu (phương án A): F = 100 kg (25 % K₂SO₄, 75 % MgSO₄ khan), bảng 50 °C và 25 °C như Phần 1.
  1. F + E₂₅ hoàn lưu + P₅₀ hoàn lưu, bay hơi ở 50 °C tới N₁ (giao tia với cạnh leonit – điểm bất biến thích hợp); lọc nóng được leonit L và E₅₀.
  2. E₅₀ + nước → Z (đủ loãng để không sinh senit), làm lạnh về 25 °C: epsomit + E₂₅ (hoàn lưu).
  3. L + nước → N₃, ở 50 °C cho K₂SO₄ rắn + P₅₀ (hoàn lưu); sấy K₂SO₄.
  4. Nung epsomit thành MgSO₄ khan.
- Tọa độ tài liệu (% K₂SO₄ ; % MgSO₄, nguyên tử khối chính xác): W (0;0), K (100;0), M (0;100), F (25;75), S (43,27;29,89), L (47,52;32,83), Ep (0;48,83), Hx (0;52,69), A (10,75;0), B (0;27,0), P₂₅ (10,8;12,6), E₂₅ (4,0;26,3), C (14,2;0), D (0;33,2), P₅₀ (13,0;17,1), E₅₀ (4,4;32,1). Bộ lớp học epsomit 48,78 % nên kết quả lệch nhẹ.
- Test (bộ IUPAC, dung sai 0,5 % tương đối): hội tụ, sai số mỗi chất < 1e-6 tương đối. Z ≈ (3,78 ; 27,56), m_Z ≈ 2756,12 kg; E₂₅ ≈ 2602,52 kg; epsomit ≈ 153,59 kg chứa đúng 75 kg MgSO₄; E₅₀ ≈ 2365,9 kg; nước pha loãng ≈ 390 kg; K₂SO₄ sản phẩm = 25 kg, có báo độ tinh khiết. Quy đổi epsomit ↔ khan khớp khối lượng mol. Thiếu thông số (vd nhiệt độ không có bảng) thì báo đúng lý do.
