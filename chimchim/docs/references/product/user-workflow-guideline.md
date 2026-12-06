# User Workflow Guideline

- Dự án **chimchim** · REF-P02 · v0.1 nền tảng
- Trạng thái **INCOMPLETE** · Phạm vi `product`
- Nguồn Master Prompt 00 V1.0 §§9, 11.1–11.2, 11.5, 14, AUTH-01 phục hồi, AUTH-05 và các amendment đã duyệt. Một số ID quiz và câu chữ lịch sử còn thiếu ánh xạ nguyên bản.
- Liên quan REF-P01, REF-D05, REF-D07, REF-T03, REF-Q01 theo [chỉ mục](../../document-index.md)

## Mục tiêu và hành vi đã xác nhận
Ghi cách người chơi đi từ lần tải đầu đến trận, thiệp, xuất file và replay. Trang phục Red Dress, Taekwondo và Viet Duc chỉ thay đổi hình ảnh. Ghi hình cần consent và phải giữ luồng chơi cùng xuất PNG khi video lỗi. Giữ nguyên câu thoại, câu hỏi và amendment đã duyệt theo nguồn áp dụng.

## Bản đồ luồng cần đối chiếu
Bảng dưới đây trỏ tới các yêu cầu AUTH đã phục hồi. Ca biên runtime và ID quiz chưa ánh xạ còn chờ. Nội dung thiệp theo CARD-01–02. Các hàng dưới đây áp dụng production lock Master 01 V3.0.

| Mốc | Thông tin cần lấy từ workflow đã duyệt |
|---|---|
| Màn chào và consent | Hiện ngay khi vào game. Giải thích phạm vi hình và âm thanh game, cho chọn tiếp tục có ghi hoặc không ghi. Nếu đồng ý, bắt đầu ghi trước Opening 01. Màn consent nằm ngoài bản ghi. Continue hợp lệ đầu tiên kích hoạt BGM khi có nhạc. |
| Loading và mở đầu | Điều kiện sẵn sàng, nội dung nguyên văn, typewriter, khả năng bỏ qua và lỗi tải |
| Chọn đồ và giới thiệu trận | AUTH-01 §§6–7. Váy đỏ mặc định và cập nhật preview khi chọn. Trang phục không đổi gameplay. Tutorial chỉ phát bắt buộc ở trận đầu của hành trình. |
| Câu hỏi và đếm ngược | AUTH-01 §§9–10. Reveal xong câu hỏi và mở đáp án rồi mới đếm 10 giây. Chấp nhận input hợp lệ đầu tiên và khóa đáp án sau khi trả lời hoặc hết giờ. |
| Xử lý kết quả | AUTH-01 §§8–11. Dùng bảng quyết định đã phục hồi, giữ các ID lịch sử chưa khôi phục ở trạng thái thiếu nguồn. |
| Defeat, retry, victory | Giữ gameplay AUTH-01 §§12–13. Phiên ghi tiếp tục qua defeat, retry, quay lại Selection và Victory. |
| Reveal và thiệp | AUTH-01 §§14–15 và REF-D07. Mở phong bì bằng tap/click. Chốt bản ghi sau khi thiệp đã mở hoàn tất. Hỗ trợ preview và PNG độc lập. |
| Video, replay và kết thúc phiên | AUTH-01 §16 và AUTH-05 §§4–10, 15–18. Giữ stop/delete, preview trước tải và fallback PNG theo REC/EXP V3.0. Replay khởi tạo hành trình mới và giữ audio preference. Consent phải được hỏi mới khi tải trang mới. |
| Pause và resume | AUTH-01 §17 và AUTH-05 §14. Khi ẩn trang, pause game, giữ đồng hồ và vị trí BGM, pause recording nếu môi trường hỗ trợ. Khi hiện lại, chờ Resume rõ ràng. |

## Quy tắc và tiêu chí nghiệm thu
Đối chiếu bảng quyết định cho đúng, sai, hết giờ, nhập lặp và điều kiện kết thúc trùng thời điểm. Đối chiếu state machine và vòng đời từng phiên qua pause, retry, replay, rời trang và lỗi ghi. Với mỗi chuyển trạng thái, ghi sự kiện, điều kiện, side effect và kết quả hợp lệ theo nguồn. Nghiệm thu tài liệu khi có workflow đầy đủ, amendment thay thế có chỉ dẫn, văn bản nguyên gốc và ca biên được truy nguồn. Tiếp tục đối chiếu văn bản và ca biên chưa khôi phục trước khi nghiệm thu gameplay production đầy đủ.
