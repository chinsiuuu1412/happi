# UI/UX Guideline

- Dự án **chimchim** · REF-D05 · v0.1 nền tảng
- Trạng thái **INCOMPLETE** · Phạm vi `design`
- Nguồn Master Prompt 00 V1.0 §§9, 11.1, 11.5, 14 và AUTH-01 §§2, 6, 9, 17, 19. Hành vi media theo Master 01 V3.0, AUTH-05 trong phạm vi còn áp dụng và REF-T03.
- Liên quan REF-P01, REF-P02, REF-D01, REF-D04, REF-T03, REF-T04, REF-Q01 theo [chỉ mục](../../document-index.md)

## Yêu cầu trình bày
**APPROVED baseline.** Khung game dọc 9:16, giao diện tiếng Việt, trình bày trên mobile và desktop. UI điều khiển ghi hình phải phù hợp consent và xử lý lỗi theo REF-T03. Khi ghi video lỗi, luồng chơi và xuất PNG vẫn sử dụng được. AUTH-01 yêu cầu giữ khung dọc 9:16 khi đổi orientation; hỗ trợ touch, chuột, bàn phím, Enter/Space để tiếp tục khi phù hợp, phím 1/2 cho đáp án và reduced motion. Nghiệm thu runtime production còn mở.

## Đặc tả UI cần hoàn thiện
| Vùng UI | Nội dung cần đặc tả |
|---|---|
| Toàn cục | Cách co khung, vùng an toàn, thay đổi orientation, focus và ánh xạ touch/chuột/bàn phím |
| Loading và mở đầu | Trạng thái tiến trình và lỗi, narrative nguyên văn, typewriter và hành vi skip |
| Costume selection | Preview, lựa chọn, xác nhận, focus và phản hồi input |
| Battle HUD | Bố trí HP, thoại, countdown, lựa chọn đáp án và phản hồi |
| Overlay | Defeat/retry, victory/reveal, khả năng đóng và quản lý focus |
| Màn chào và consent | Hiện ngay khi vào game. Giải thích phạm vi ghi hình và âm thanh do game tạo. Cung cấp hai lựa chọn tiếp tục có ghi hoặc không ghi. Màn chào nằm ngoài bản ghi. |
| Điều khiển media | Master mute điều khiển BGM và SFX. Hiển thị Resume khi quay lại từ background, trạng thái ghi và lỗi, stop/delete, preview trước tải và PNG độc lập. |

## Nghiệm thu và quyết định chờ
**PROPOSED.** Kiểm tra nội dung ở viewport mục tiêu, focus và nhãn cho thao tác cốt lõi, phản hồi lỗi dễ nhận biết, và reduced motion giữ thông tin vận hành. Hành vi chi tiết thuộc REF-P02, cue motion thuộc REF-D06, vòng đời media thuộc REF-T03. Layout đo được, typewriter, copy, thao tác bàn phím và cách xử lý reduced motion còn **PENDING** cho tới khi có nguồn hoặc đề xuất được duyệt.
