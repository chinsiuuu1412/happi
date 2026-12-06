# Performance & Compatibility Guideline

- Dự án **chimchim** · REF-T04 · v0.1 nền tảng
- Trạng thái **BASELINE** · Phạm vi `technical`
- Nguồn Master Prompt 00 V1.0 §§9, 11.5–11.6
- Liên quan REF-D05, REF-T01, REF-T02, REF-T03, REF-Q01, REF-Q02 theo [chỉ mục](../../document-index.md)

## Mục tiêu kỹ thuật
Khung responsive 9:16, ưu tiên mobile, trình bày trên desktop. Candidate logical canvas **360 × 640** với nearest-neighbor. Mục tiêu sprite khoảng **8–12 FPS**, render **60 FPS**, video **30 FPS** ở **720 × 1280**, khoảng **2,5 Mbps**. Ghi riêng kích thước canvas logic, hiển thị và xuất file trong bằng chứng.

## Phương pháp đo đề xuất
Đo cadence và frame time khi có gameplay, animation và ghi hình. So sánh cùng scene khi bật/tắt recorder. Kiểm tra đổi orientation, resize, background/foreground, pause/resume, reduced motion và cleanup. Khi đo bộ nhớ, ghi thiết bị, trình duyệt, khoảng đo, thời lượng và tình trạng sau cleanup. Xác minh MIME, playback, audio sync, video lỗi và fallback theo REF-T03.

## Ma trận tương thích
| Phạm vi | Render/input | Audio | Record/playback | PNG | Lifecycle/bộ nhớ |
|---|---|---|---|---|---|
| Chrome Windows có giao diện | State/countdown và chuyển tab thật | Chưa xác minh loa | Ghi trong ca chuyển tab, còn thiếu Resume khi đang ghi | Chưa thử riêng | Pause thực, giữ đồng hồ và ID phiên |
| Chrome headless 158.0.8127.37 | Hai cảnh, ba trang phục, viewport rộng/dọc/ngang | Audio giải mã | MP4 VP9/Opus, từng quá hạn native start, tải file LIMITED | PNG 1080 × 1350 | Cleanup phiên đạt trong ca quan sát |
| Edge headless 158.0.4370.45 | Regression chẩn đoán | Audio đã xác minh ở 05A | MP4 VP9/Opus, tải MP4 đã xác minh ở 05A/05B | Chưa thử riêng | Dừng khi pause, guard 30 giây có ca lịch sử 05B |
| Chrome headless 158.0.8127.108 | Tái kiểm arena | Kiểm đường audio sẵn sàng và audio bị trì hoãn | Startup 12/12, 0 timeout. MP4 một phần phát được trong 12 ca | Đạt ở ca từ chối trong đợt sửa | Hai track dừng và tài nguyên phiên được dọn trong 12 ca |
| iOS Safari | Chủ dự án nghiệm thu, chưa có chi tiết từng ca hoặc phiên bản | Chưa có chi tiết | Chưa có chi tiết | Chưa có chi tiết | Chưa có số đo |
| Android Chrome | NOT TESTED, miễn nghiệm thu SPIKE-06 | NOT TESTED | NOT TESTED | NOT TESTED | NOT TESTED |
| Edge có giao diện, Firefox desktop | NOT TESTED | NOT TESTED | NOT TESTED | NOT TESTED | NOT TESTED |

Windows build thử là 26300.9974. Hai cặp đo Chrome headless khoảng 5 giây trong cùng trạng thái AWAITING_ANSWER cho khoảng 60 callback/s ở cả hai chế độ. p95 khoảng cách callback 16,7–16,8 ms. p95 xử lý callback 1,9–2,1 ms khi ghi và 1,9–2,5 ms khi tắt. Track báo 30 FPS, còn FPS video mã hóa và RAM encoder chưa đo. Các số chỉ áp dụng cho cấu hình và fixture đã thử.

Chrome headless 158.0.8127.108 tái kiểm guard media ở 30.003 ms trong SPIKE-06. MP4 một phần có metadata 30,511 giây, 7.187.633 byte, hai track `ended` và bộ đếm dọn tài nguyên về 0. Thời lượng an toàn và ngưỡng bộ nhớ production tiếp tục chờ đo.

## Nghiệm thu và mục chờ

Master 05 ưu tiên iPhone Safari thật và desktop PC với bản tích hợp. Android Chrome tiếp tục nằm trong ma trận release với trạng thái thực tế. Kiểm gói tĩnh và URL trên đích GitHub Pages, đồng thời xác minh các ràng buộc riêng tư và quyền công khai theo DEP-01–03. Đo recording xuyên hành trình trước khi đặt giới hạn RAM hoặc thời lượng production.
Đối chiếu mục tiêu với phép đo có thể lặp theo thiết bị và phiên bản. Ghi fallback thực tế khi có giới hạn. Hỗ trợ trình duyệt, bộ nhớ, thời lượng ghi an toàn và ngưỡng hiệu năng nghiệm thu **TECHNICAL VERIFICATION REQUIRED**. Chưa có kết quả dùng làm giới hạn chung. Chủ dự án nghiệm thu iOS Safari ở phạm vi prototype, chưa có số đo hiệu năng hoặc dữ liệu từng ca. Android Chrome NOT TESTED, miễn nghiệm thu chỉ trong SPIKE-06. Final Technical Review giữ Chrome headless download, Resume trong ca chuyển tab đang ghi, RAM, thời lượng an toàn, production performance và kiểm quyền riêng tư trên gói deploy ở danh sách còn mở.
