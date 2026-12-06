# Environment Design Guideline

- Dự án **chimchim** · REF-D04 · v0.1 nền tảng
- Trạng thái **INCOMPLETE** · Phạm vi `design`
- Nguồn Master Prompt 00 V1.0 §§9, 11.4, 13, AUTH-04 và nghiệm thu SPIKE-02. Xem [chỉ mục artwork](../../document-index.md#artwork-đã-tiếp-nhận).
- Liên quan REF-D01, REF-D05, REF-D06, REF-T01 theo [chỉ mục](../../document-index.md)

## Baseline đã duyệt
| Scene | Bố cục và hướng hình ảnh | Chuyển động |
|---|---|---|
| ENV-01 — Dormitory | Cozy Dormitory + Classic RPG, dùng nền tĩnh đã duyệt | Rèm chuyển nhẹ và hạt sáng ambient |
| ENV-02 — VinUni | Campus Adventure + Classic RPG Arena, kiến trúc trắng đối xứng, tháp trung tâm, bãi cỏ tiền cảnh | Mây di chuyển chậm, cây cỏ chuyển nhẹ, không có particle môi trường |

## Đặc tả cần đối chiếu
AUTH-04 và ART-E01/E02 xác định hai bố cục đã duyệt. S05/S06 v01 là hai nền RGB 360 × 640 dùng trong Dormitory và VinUni đã nghiệm thu. Kiểm lớp động, vùng an toàn và camera khi tích hợp animation. Ánh xạ ID BG/BTBG lịch sử còn thiếu nguồn.

## Nghiệm thu và mục chờ
Yêu cầu hai nền tĩnh xác định được nguồn và phê duyệt, cảnh 9:16 giữ đủ vật thể chính và vùng đọc UI, motion hỗ trợ từng scene. Tọa độ an toàn, camera, tên layer, bảng màu và thông số motion còn **PENDING**. Hai ảnh nguồn và hai working copy đã xác minh hiện diện và kích thước. Nghiệm thu hiện áp dụng cho bố cục tĩnh.
