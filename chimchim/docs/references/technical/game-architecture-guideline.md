# Game Architecture Guideline

- Dự án **chimchim** · REF-T02 · v0.1 nền tảng
- Trạng thái **PROPOSED** · Phạm vi `technical`
- Nguồn Master Prompt 00 V1.0 §§9, 11.5. Framework production PENDING
- Liên quan REF-P02, REF-T01, REF-T03, REF-T04, REF-Q02 theo [chỉ mục](../../document-index.md)

## Module ứng viên cho Canvas 2D
| Module | Trách nhiệm |
|---|---|
| Asset loader | Nạp image, manifest và audio, xác thực định dạng, báo tiến trình/lỗi theo loại tài sản |
| Scene renderer | Vẽ layer, sprite, VFX và layout trong khung logic, áp dụng nearest-neighbor |
| Animation controller | Chọn clip theo state và cue, tính frame, giữ anchor và xử lý vòng lặp |
| State machine | Sở hữu trạng thái tương tác, nhận event và áp dụng chuyển trạng thái từ workflow |
| Game clock | Cấp thời gian cho state/animation, quản lý pause/resume và cập nhật từ vòng lặp render |
| Input handler | Ánh xạ thiết bị vào event ngữ nghĩa, kiểm tra vùng tương tác, chuyển event cho state machine |
| Audio controller | Quản lý phát, mute, transition và đường audio game cho recorder |
| Recording controller | Consent, khả năng capture/MIME, trạng thái, lỗi và cleanup |
| Export controller | Tạo preview/tải video hoặc render PNG độc lập, thu hồi tài nguyên sau sử dụng |

## Luồng dữ liệu và ranh giới lỗi
**PROPOSED.** Asset loader cung cấp dữ liệu cho scene. Input và clock phát event vào state machine. Renderer, animation và audio nhận state/cue nhất quán. Recording đọc output hình và audio đã cho phép, export đọc sản phẩm media tương ứng. Phân biệt lỗi asset bắt buộc, lỗi asset phụ và lỗi ghi hình. Giữ luồng PNG và game khi recorder không khả dụng.

## Xác minh và quyết định chờ
Spike dùng phạm vi thí nghiệm tách riêng khỏi production khi được phép. Kiểm chứng khả năng tách module, state/render/cue nhất quán, pause/resume, lỗi load và lỗi ghi. Ngưỡng hiệu năng theo REF-T04. Framework production, API module, schema và chi tiết timebase **PENDING**.

### Bằng chứng renderer SPIKE-03

Prototype Canvas 2D dùng một callback render chờ xử lý tối đa, dừng sau pause và vẫn dựng cảnh tĩnh nếu JSON fixture lỗi. Controller chọn frame theo elapsed time. Frame, số vòng và cue dùng cùng ranh giới tuyệt đối khi duration có phần thập phân. Cue và completion được ghi trong lịch sử nội bộ, gắn playback instance. API đăng ký nhận event, timebase production và tích hợp state/audio vẫn PENDING. Xem [ma trận kiểm chứng](../quality/acceptance-criteria.md).

**Ranh giới tái sử dụng:** validator rect/duration/anchor, elapsed-time playback, Canvas painter và giao diện cue/completion có bằng chứng prototype. Đường nạp hiện khóa tên `diagnostic-sprite-sheet.png` ở SPIKE-03 và adapter SPIKE-04. Khi có quyền tích hợp CH-AN01, dùng danh sách asset đã duyệt và giữ kiểm tra PNG/rect/anchor/timing. Tách fixture, UI chẩn đoán và game adapter thử khỏi phần production. Vanilla JavaScript + Canvas 2D + native browser media APIs là hướng đề xuất, TD-15 vẫn PENDING.

### Bằng chứng state synchronization SPIKE-04

- **State và dispatcher.** State machine là nơi ghi state và outcome. Event được xử lý lần lượt. Callback phát sinh trong xử lý được xếp hàng. Mỗi event mang `eventId`, `type`, `sessionId`, `roundId`, `resolutionId` và `playbackId` khi áp dụng, `activeAtMs` và `payload`. Phiên, vòng, resolution, playback và phase kiểm soát việc nhận event. Cue hợp lệ có thể chốt outcome một lần. Completion mở bước tiếp theo.
- **Clock.** Đồng hồ dùng thời gian đơn điệu và loại trừ khoảng pause. Deadline bắt đầu sau khi reveal hoàn tất và mở đáp án. Cửa sổ fixture là 10.000 ms, với điều kiện `inputAt < deadline`. Input được đóng dấu khi handler nhận. Countdown, animation và watchdog chịu cùng active clock. Mốc `animationAtMs` tính theo thời gian cục bộ của clip. Khi trang hiện lại, Resume vẫn cần thao tác rõ ràng.
- **Adapter animation.** Bản trích cục bộ từ SPIKE-03 cung cấp `subscribe(listener)` và hàm hủy đăng ký. Adapter thông báo trực tiếp cho subscriber với ID clip, lượt phát, cue và thời điểm, kèm loop iteration khi áp dụng. Fixture `one-shot-hold` dùng cue tại 80 ms, completion tại 500 ms và watchdog 1.000 ms active time nếu cần. Các mốc này là giá trị của prototype.
- **Audio và bằng chứng.** Adapter ghi cue vào bộ nhớ có giới hạn, xử lý mute, pause/resume và trường hợp không khả dụng. Không có playback audio trong prototype. API production, timebase production và tương thích thiết bị tiếp tục theo dõi riêng. Xem [ma trận và giới hạn SP04](../quality/acceptance-criteria.md#spike-04--kết-quả-nghiệm-thu).

### Bằng chứng recording SPIKE-05B và SPIKE-06

Recording coordinator giữ ID qua retry, nhận consent trước capture, quản lý xác nhận pause/resume và giải phóng tài nguyên theo phiên. Trên Chrome có giao diện, thao tác ẩn tab thật giữ active clock và recorder ở pause khi tab hiện lại. Luồng Resume trong đúng ca đang ghi còn mở. Recorder lỗi giữ state game và PNG độc lập. Đường chuẩn bị chờ audio trong ngân sách khởi động hiện hành, còn kết quả native start được theo dõi riêng. [REF-Q01](../quality/acceptance-criteria.md#spike-06--kiểm-chứng-tương-thích).
