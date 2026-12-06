# Phạm vi dự án

- Dự án **chimchim** · REF-P01 · v0.1 nền tảng
- Trạng thái **BASELINE** · Phạm vi `product`
- Nguồn Master Prompt 00 V1.0 §§0, 9, 11, 14
- Liên quan REF-P02, REF-D01, REF-T01 theo [chỉ mục](../../document-index.md)

## Mục tiêu và phạm vi
**APPROVED.** Interactive Birthday Card — Chi Mai là một trò chơi sinh nhật cá nhân hóa bằng tiếng Việt, theo phong cách 16-bit Pixel Art RPG. Trải nghiệm chạy trên trình duyệt mobile và desktop, khung dọc 9:16, không yêu cầu tài khoản. Sau phần game, người chơi mở thiệp có hướng hình ảnh thanh lịch riêng.

- Nhân vật CHAR-01 có ba bộ Red Dress, Taekwondo và Viet Duc. Trang phục chỉ thay đổi hình ảnh. Quái vật MON-01 là Quái vật Hóa Sinh.
- Hai bối cảnh chính là ký túc xá ENV-01 và sân VinUni ENV-02. Luồng chơi bao gồm chọn trang phục, trận hỏi đáp, kết quả, bất ngờ và thiệp.
- Xuất thiệp PNG và video là chức năng cục bộ. Ghi video có consent, giới hạn ở hình canvas và âm thanh game. Camera, microphone, chia sẻ màn hình và upload bản ghi ngoài phạm vi.

## Ranh giới kỹ thuật và nghiệm thu
**DEP-01–03 · Master 01 V3.0.** Đích phát hành là GitHub Pages. Xem trang là công khai cho đến khi xác lập kiểm soát truy cập thực tế. Ưu tiên kiểm trên iPhone Safari thật và desktop PC. Android Chrome là mục tiêu tương thích cần xác minh hoặc ghi rõ giới hạn. Trước khi công khai, cần chủ dự án xác nhận nội dung thiệp, artwork và nhạc được phép truy cập công khai. Gói phát hành loại ảnh nguồn riêng tư, bản ghi và tài liệu phát triển cá nhân.

Step 06A.0 dành cho foundation. Hướng thử nghiệm là JavaScript Canvas 2D. Framework production và thông số chưa đo còn **PENDING**. Xác nhận tài liệu phạm vi nhất quán với workflow, thiết kế và kỹ thuật. Chi tiết hành vi truy về REF-P02. Điều kiện nghiệm thu runtime truy về REF-Q01.
