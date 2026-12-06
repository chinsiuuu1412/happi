# Interactive Birthday Card — Chi Mai

**chimchim · v0.1 nền tảng.** Trò chơi sinh nhật cá nhân hóa bằng tiếng Việt, theo phong cách 16-bit Pixel Art RPG. Người chơi chọn trang phục, tham gia trận hỏi đáp và mở thiệp sinh nhật. Trải nghiệm nhắm tới khung dọc 9:16 trên trình duyệt mobile và desktop.

## Trạng thái
Dự án đang ở **Step 06A — Final Technical Review**. Bảy technical spike đã có kết luận trong phạm vi prototype. Kết quả review đủ căn cứ để xin quyền riêng cho mẫu Red Dress Selection Idle. Step 06A vẫn mở, G06-06 chờ mẫu chính thức và nghiệm thu. [Project Status](docs/project-status.md).

## Tài liệu và thư mục
- [AGENTS.md](AGENTS.md) quy định phạm vi, quyền sửa, thứ tự nguồn và định tuyến.
- `.agents/skills/` chứa năm skill riêng của dự án.
- [Chỉ mục](docs/document-index.md) dẫn đến `docs/references/` và `docs/decisions/`.
- [Phạm vi](docs/references/product/project-scope.md) và [workflow](docs/references/product/user-workflow-guideline.md) là điểm vào cho nội dung sản phẩm.
- [Kế hoạch spike](docs/references/quality/technical-spike-plan.md) và [tiêu chí nghiệm thu](docs/references/quality/acceptance-criteria.md) xác định đầu vào, phép đo, cổng duyệt và bàn giao.

## Asset và công việc kỹ thuật
Khi tiếp nhận asset, tách ảnh riêng, source đã duyệt, bản làm việc và production. Giữ artwork nguồn nguyên trạng và theo dõi ánh xạ. Chỉ đưa tài sản runtime đã duyệt vào public. Ghi hình và xuất file xử lý cục bộ theo [quy tắc media](docs/references/technical/audio-recording-export-guideline.md).

Đọc status và xác nhận đầu vào trước mỗi spike. Đợi phê duyệt riêng, sau đó lưu chứng cứ và cập nhật quyết định theo kế hoạch. Hướng thử nghiệm là Canvas 2D. Framework production còn chờ.
