# Audio, Recording & Export Guideline

- Dự án **chimchim** · REF-T03 · v0.1 nền tảng
- Trạng thái **Có bằng chứng SPIKE-05A đến SPIKE-06 · lifecycle production còn mở** · Phạm vi `technical`
- Nguồn Master Prompt 00 V1.0 §§9, 11.5–11.6, 14. Master 01 V3.0 §§4, 7–8 và AUTH-05 trong phạm vi còn áp dụng
- Liên quan REF-P02, REF-D07, REF-T02, REF-T04, REF-Q01, REF-Q02 theo [chỉ mục](../../document-index.md)

## Phạm vi và yêu cầu đã xác nhận
Yêu cầu consent rõ ràng trước khi ghi. Phạm vi chỉ gồm canvas game và âm thanh game, xử lý cục bộ. Không truy cập camera, microphone hoặc chia sẻ màn hình và không upload bản ghi. Ghi lỗi hoặc bị từ chối vẫn cho chơi và xuất PNG.

- Mục tiêu video **720 × 1280, 30 FPS, khoảng 2,5 Mbps**. Ưu tiên MP4 nếu được xác minh, WebM fallback khi phù hợp. Dùng capability detection và kiểm tra file thực tế.
- PNG thiệp độc lập, mục tiêu **1080 × 1350**. Đối chiếu trải nghiệm preview ở REF-D07.

**AU-01–07.** Dùng một tệp BGM do chủ dự án cung cấp, mặc định 35%. Phát từ Continue hợp lệ đầu tiên, loop xuyên suốt đến thiệp và giữ vị trí qua chuyển cảnh, defeat và retry. Khi game tạm dừng hoặc vào background, pause nhạc tại vị trí hiện tại. Resume rõ ràng để phát tiếp nếu master đang bật. BGM runtime đã tích hợp tại [bgm.mp3](../../../assets/production/audio/bgm.mp3). Quyền phát hành vẫn chờ xác nhận.

**SFX-01–08.** SFX 16-bit Retro Arcade nguyên bản, tổng hợp bằng code và xuất WAV. Phủ UI, chuyển cảnh, countdown, ba action riêng của Chi Mai, phép Monster, reaction, victory, defeat và phong bì. Finisher có âm sắc ăn mừng nổi bật hơn. Giữ WAV gốc trong danh mục. Bản tinh chỉnh đã duyệt sau nghiệm thu Master 03 dùng gain SFX 25% và BGM 35%, bỏ ducking. Runtime chỉ phát một âm cho mỗi thao tác nút hợp lệ hoặc mỗi cue đánh trúng Monster. Tắt các âm tự động như countdown, chuyển cảnh, phép Monster, phản ứng, thắng/thua và mở thiệp. Master toggle điều khiển cả BGM và SFX. Mute giữ vị trí BGM, unmute tiếp tục khi game đang chạy. Lưu tùy chọn qua reload và replay.

## Vòng đời production theo REC-01–08 và EXP-01–03
1. Kiểm tra khả năng phát BGM/SFX trong phiên. Xác minh ràng buộc autoplay theo thiết bị và tương tác người chơi. Theo dõi mute/unmute, chuyển cảnh, pause và resume.
2. Hiện màn consent khi vào game, với lựa chọn tiếp tục có ghi hoặc không ghi. Chỉ khởi động capture sau đồng ý và trước Opening 01. Loại màn consent khỏi bản ghi. Consent được hỏi mới khi tải trang mới.
3. Ghi xuyên qua Selection, Battle, defeat, retry và quay lại Selection. Chốt sau khi thiệp mở hoàn tất. Ghi BGM và SFX theo tùy chọn âm thanh thực. Khi background, pause game, nhạc và recorder theo hỗ trợ trình duyệt, chờ Resume rõ ràng. Cô lập lỗi recorder khỏi gameplay. Xác minh encode và playback, cung cấp preview trước khi người chơi tự tải và đặt phần mở rộng theo MIME thực. Giữ xử lý video một phần theo quyết định đã duyệt khi có.
4. Giữ điều khiển stop/delete. Với xóa, replay hoặc kết thúc phiên, kiểm tra giải phóng track, chunk, buffer và URL cục bộ. Đánh giá Event Log như một phần của quyền riêng tư và đo đồng bộ, theo quyết định dự án.
5. Nếu capture không có hoặc thất bại, kiểm tra đường trải nghiệm và export PNG. Xác minh cả trường hợp MIME báo có hỗ trợ nhưng file không phát được.

## Nghiệm thu và mục chờ
Giữ bằng chứng consent theo luồng, track đã ghi, MIME thực, khả năng phát, kích thước, cadence, đồng bộ audio, video lỗi, PNG độc lập và cleanup. Yêu cầu AU/SFX, REC và EXP ghi ở trên đã được duyệt. Tệp BGM, các giá trị mix chi tiết, quy tắc Event Log còn thiếu nguồn, chất lượng video một phần và quy ước tên file ngoài phần mở rộng theo MIME tiếp tục theo dõi. Mốc bắt đầu ở Battle Arena và kết thúc sau Victory trong các bằng chứng bên dưới thuộc prototype lịch sử. Guard 30 giây là thông số chẩn đoán. SPIKE-05A đã kiểm chứng các phiên ghi ngắn theo môi trường bên dưới. Ngưỡng bộ nhớ, thời lượng an toàn và tương thích mục tiêu tiếp tục **TECHNICAL VERIFICATION REQUIRED**.

## Bằng chứng ghi thử SPIKE-05A

Prototype Canvas logic 360 × 640 sao chép lớp hình game sạch lên bề mặt ghi 720 × 1280. Audio thử Web Audio đi qua master gain chung tới loa và recording destination, kết hợp một video track và một audio track. Người dùng đồng ý ghi trước khi bắt đầu. Preview dùng Object URL cục bộ, và chỉ cho phép tải sau khi xác minh playback. Nhánh fallback giữ cảnh sử dụng được nếu ghi không khả dụng.

Bảng sau ghi riêng bằng chứng lịch sử SPIKE-05A. Phạm vi sau đó nằm ở mục SPIKE-05B/06 và ma trận REF-T04.

| Môi trường Windows | Tín hiệu và kết quả thực |
|---|---|
| Chrome headless 158.0.8127.37 | MP4 tự chọn VP9/Opus, MP4 H.264/AAC, WebM VP9/Opus, WebM VP8/Opus và WebM chung chọn VP8/Opus đều tạo Blob, phát lại hình có chuyển động và giải mã được tiếng. Yêu cầu tải MP4 được gửi nhưng Chrome hủy trước khi lưu. |
| Edge headless 158.0.4370.45 | API báo hỗ trợ năm ứng viên. Ca ghi thực tự chọn tạo và phát MP4 VP9/Opus. Edge tải MP4 hoàn tất, header và số byte khớp Blob. |
| Desktop Firefox, Android Chrome, iOS Safari | NOT TESTED. |

Yêu cầu cấu hình: 30 FPS, video 2.500.000 bit/s, audio 128.000 bit/s. Track báo 30 FPS, chưa đo FPS mã hóa độc lập. Mẫu Chrome MP4 5 giây có 1.285.958 byte và duration metadata 5,072 giây, bitrate tổng ước tính 2,03 Mbps. Mẫu 10 giây có 2.244.616 byte và metadata 10,089 giây. WebM phát được, nhưng metadata duration chưa hữu hạn để tính bitrate tổng. Ca 30 giây chưa chạy.

Master mute đã thử ở chế độ bật, tắt từ đầu và tắt giữa phiên. Audio giải mã cho thấy đủ ba tone, toàn im lặng, hoặc mất đúng tone giữa tương ứng. Đã đối chiếu thứ tự marker hình–tiếng. Chưa đo độ lệch A/V chính xác, âm ra loa vật lý, bộ nhớ encoder hoặc thời lượng production an toàn. Xem [ma trận nghiệm thu](../quality/acceptance-criteria.md#spike-05a--kết-quả-nghiệm-thu).

## Vòng đời SPIKE-05B và tương thích SPIKE-06

Chrome headless Windows có MP4 VP9/Opus 720 × 1280, 8,805 giây và 2.630.115 byte, với audio giải mã được. Một recording ID qua tutorial, defeat, retry và victory, một lần finalization. Edge headless đã lưu MP4 ở 05A/05B. Chrome headless vẫn thiếu ca lưu thành công. Guard 30 giây đã thử trên Edge headless ở 05B và tái kiểm trên Chrome headless 158.0.8127.108 ở 06. Ca tái kiểm tự dừng ở 30.003 ms media, trả MP4 một phần phát được và dọn tài nguyên.

Từ chối không tạo capture hoặc recording Event Log. Ca lỗi được cô lập khỏi game. Chỉ cấp preview video một phần sau khi xác minh playback. PNG 1080 × 1350 vẫn giải mã được khi thiếu MediaRecorder. Track và tài nguyên thuộc phiên được dọn sau ca kiểm chứng. Nhánh chờ audio dùng chung ngân sách start 2 giây, ghi riêng các mốc chuẩn bị và phản hồi native. Tái kiểm native startup ở Chrome headless 158.0.8127.108 đạt 12/12, 0 timeout. Guard 30 giây và timeout 2.000 ms thuộc diagnostic. iOS Safari đã được chủ dự án nghiệm thu tổng thể, chưa có kết quả codec/playback/save theo từng ca. Android Chrome NOT TESTED, chỉ miễn nghiệm thu SPIKE-06. Chrome headless download, Resume trong ca ẩn tab đang ghi, phát loa, độ lệch A/V, RAM và thời lượng an toàn production tiếp tục mở. Giữ ưu tiên MP4 và WebM fallback trong môi trường đã xác minh. [Ma trận SPIKE-06](../quality/acceptance-criteria.md#spike-06--kiểm-chứng-tương-thích).
