# Technical Spike Plan

- Dự án **chimchim** · REF-Q02 · v0.1 nền tảng
- Trạng thái **Đã ghi kết luận bảy spike · Final Technical Review đã đối chiếu · chờ independent final re-audit** · Phạm vi `quality`
- Nguồn Master Prompt 06A V1.1, AUTH-06, hai Amendment V1.1 và SP01-C3/SP01-CLOSE
- Liên quan REF-T01, REF-T02, REF-T03, REF-T04, REF-Q01 theo [chỉ mục](../../document-index.md)

## Thứ tự và đầu vào/đầu ra
Giữ thứ tự **01 → 02 → 05A → 03 → 04 → 05B → 06 → Final Technical Review → mẫu Red Dress chính thức**. SPIKE-01 đã đóng với giới hạn ghi nhận. Chủ dự án duyệt ngoại lệ cho **SPIKE-03 và SPIKE-04 trước SPIKE-05A**. Ngoại lệ áp dụng cho renderer/fixture của SPIKE-03 và state, clock, animation, audio cue mô phỏng của SPIKE-04. SPIKE-05A đã nghiệm thu trong phạm vi khả thi ban đầu và vẫn là đầu vào bắt buộc của SPIKE-05B.

| Spike | Đầu vào | Đầu ra và điều kiện nghiệm thu đề xuất |
|---|---|---|
| SPIKE-01 — Asset Audit & Normalization | Artwork duyệt, ST V1.1, chỉ thị 06A và phê duyệt phạm vi | **COMPLETE WITH DOCUMENTED LIMITATIONS.** Inventory, số đo, sáu mẫu tĩnh đã xác minh, bảo toàn nguồn và tham số ứng viên. Mẫu Selection Idle chính thức thuộc mốc sau. |
| SPIKE-02 — Static Scene Composition | Sáu v01 từ SPIKE-01, lock nền, khung 9:16 và chỉ thị thực thi riêng | Cảnh tĩnh có bằng chứng scale, layering, crop, vùng an toàn, tương phản và nhận diện. **Hai cảnh đã nghiệm thu, chọn raster 360 × 640.** |
| SPIKE-05A — Early Recording Feasibility | Cảnh từ 02, mục tiêu video, consent và phạm vi audio được phép | Ghi và phát lại Canvas + audio game đã xác minh trong Chrome/Edge headless. Edge tải MP4 thành công. **COMPLETE WITH DOCUMENTED LIMITATIONS**, đã nghiệm thu. |
| SPIKE-03 — Animation Renderer | Đầu ra kỹ thuật 01–02, sheet và manifest được duyệt theo ngoại lệ renderer | Frame timing, anchor, loop, cue và nearest-neighbor đã kiểm tra trong phạm vi fixture. **COMPLETE WITH DOCUMENTED LIMITATIONS** |
| SPIKE-04 — State Synchronization | Renderer 03 và workflow/amendment đã duyệt | Đã kiểm state, clock, animation event, audio cue mô phỏng và pause/resume. **COMPLETE WITH DOCUMENTED LIMITATIONS**, đã nghiệm thu. |
| SPIKE-05B — Recording Lifecycle | 05A, 04 và quyết định media | **COMPLETE WITH DOCUMENTED LIMITATIONS**, chủ dự án đã nghiệm thu. Đã xác minh vòng đời, preview/tải/xóa, cleanup, video một phần và PNG độc lập trong phạm vi thử. |
| SPIKE-06 — Compatibility | Kết quả spike trước và matrix đã xác định | **COMPLETE WITH DOCUMENTED LIMITATIONS**. G06-05 PASS prototype theo phạm vi đã nghiệm thu. |

## Phê duyệt, bằng chứng và bàn giao
Trước mỗi spike, xác định scope, đầu vào cụ thể, thao tác được phép và tiêu chí. Lưu bằng chứng theo môi trường, trường hợp kiểm tra, kết quả và điểm cần quyết định khi được duyệt tạo báo cáo. Báo khác biệt giữa mục tiêu và kết quả quan sát được.

Final Technical Review tổng hợp kết quả và giới hạn trước mẫu chính thức. G06-06 là checkpoint nghiệm thu mẫu đã tạo theo phê duyệt riêng. Các gate tiếp theo và quyết định production vẫn mở. Vòng đời ghi hình production, kiểm tra tương thích mục tiêu và deploy vẫn chờ bằng chứng riêng.

## SPIKE-01 · Bằng chứng và trạng thái cuối

| Pha | Trạng thái thực tế |
|---|---|
| A | Audit chỉ đọc đủ 12 PNG. Có định dạng, mode, kích thước, SHA-256, alpha, bounds, mật độ biểu kiến, palette và ghi nhận giới hạn. |
| B | Đề xuất sáu mẫu S01–S06, theo FC-03. |
| C | Đã tạo và xác minh sáu v01 fit/scale. C2A kiểm tra alpha chỉ đọc. C2B tạo S02 v02 trong phạm vi duyệt, đúng bốn pixel thay đổi. |
| C3 | Sáu v01 tái lập khớp từng pixel. 12/12 nguồn khớp hash. Bộ v01 đưa vào handoff. S02 v02 chờ nghiệm thu thị giác. |

Xem [inventory và mẫu bàn giao](../../document-index.md), [phép đo và giới hạn](../technical/sprite-technical-standardization-guideline.md) và [SP01-AC01–13](acceptance-criteria.md).

## SPIKE-02 · Handoff dựng cảnh tĩnh

- Dùng sáu v01 trong chỉ mục. Không thay S02 bằng v02 trước khi chủ dự án nghiệm thu thị giác. Viền chân S02 thấy khi phóng to được ghi ở sổ rủi ro và không chặn cảnh thử.
- Thử canvas 360 × 640 dọc 9:16. Hai nền 360 × 640 có thể dùng 1,00×. So lưới 180 × 320 và 360 × 640 ở cùng kích thước trình bày với nearest-neighbor.
- Selection thử 1,10× chung cho S01–S03, cho lõi khoảng 272/271/270 logical px. Thử dùng đáy lõi y=304 làm mốc so chân. Battle chỉ dùng hình nhân vật hiện có làm tham chiếu tĩnh khoảng 0,45–0,46×. Mẫu monster thử 1,07× cho lõi khoảng 157 logical px.
- Theo AUTH-04, thử player x≈78, monster x≈282, mặt đất y≈520. Tách bóng, khảo sát floating offset 8–12 logical px. Đo khoảng hở, vị trí, thang hiển thị, layering, vùng thoại/HUD, crop và tương phản. Các số này là ứng viên.
- Không cần nghiệm thu sprite production, animation playback, grid hay anchor cuối để dùng bộ mẫu tĩnh. SPIKE-02 đã thực hiện theo chỉ thị riêng. Chủ dự án nghiệm thu hai bố cục tĩnh và chọn raster 360 × 640.

## SPIKE-03 · Bàn giao renderer

Dùng hai bố cục SPIKE-02 và S01–S06 v01. Sau sửa, 30/30 ca Node và 43/43 ca Chrome headless đạt. Sáu tổ hợp cảnh/trang phục có 0 pixel khác so với mốc SPIKE-02. Chủ dự án đã nghiệm thu thị giác fixture. Xem [ma trận và giới hạn](acceptance-criteria.md).

## SPIKE-04 · Bàn giao đồng bộ trạng thái

G06-04 đạt trong phạm vi prototype đã nghiệm thu. 38/38 ca tất định đạt trong Node và Chrome headless. Callback cue và completion được xác nhận trên fixture Canvas. Sáu tổ hợp cảnh/trang phục khớp từng pixel với baseline tĩnh SPIKE-03, và 27/27 hash khớp trước/sau triển khai. AC20 vẫn LIMITED ở phạm vi visibility mô phỏng. Audio cue đã thử bằng adapter mô phỏng. Xem [ma trận SP04](acceptance-criteria.md#spike-04--kết-quả-nghiệm-thu).

## SPIKE-05A · Bàn giao ghi hình khả thi ban đầu

Đã nghiệm thu ghi thử Canvas 720 × 1280, một video track và một game audio track. Chrome/Edge headless phát lại được MP4 có tiếng. Edge tải MP4 được, Chrome headless còn LIMITED ở download. Ca 5/10 giây, master mute, consent và cleanup có bằng chứng trong [ma trận SP05A](acceptance-criteria.md#spike-05a--kết-quả-nghiệm-thu). SPIKE-05B dùng kết quả này cùng SPIKE-04 và các quyết định media đã duyệt. SPIKE-05B đã nghiệm thu với giới hạn, gồm bằng chứng chạy thật trên Windows headless và guard 30 giây trên Edge headless.

## SPIKE-06 · Tương thích và bàn giao

SPIKE-06 dùng prototype SPIKE-05B. Kết luận **COMPLETE WITH DOCUMENTED LIMITATIONS** và G06-05 **PASS** theo phạm vi prototype. Recorder đạt 12/12 ca tái kiểm, chủ dự án nghiệm thu iOS Safari và miễn nghiệm thu Android Chrome. Việc đóng Step 06A theo cổng riêng. G06-06 xác minh mẫu sau khi mẫu được tạo. [REF-Q01](acceptance-criteria.md#spike-06--kiểm-chứng-tương-thích).

## Final Technical Review và ủy quyền mẫu CH-AN01

**READY FOR CH-AN01 SAMPLE AUTHORIZATION WITH DOCUMENTED LIMITATIONS.** Đầu vào: ART-C01/C02, tham chiếu kỹ thuật S01 v01, Character Selection 360 × 640 đã nghiệm thu, cơ chế PNG/JSON và loop đã xác minh trên fixture. Baseline mẫu: cell 192 × 320, 6 frame ứng viên, 8 FPS và loop danh nghĩa 750 ms. Loader khóa fixture cần được xử lý riêng khi được quyền tích hợp mẫu.

1. Chủ dự án duyệt riêng phạm vi tạo và tích hợp mẫu.
2. Tạo đúng một mẫu CH-AN01 bằng bản sao, bảo toàn artwork nguồn.
3. Kiểm kỹ thuật theo checklist REF-Q01, sau đó chủ dự án nghiệm thu thị giác.
4. Xác nhận G06-06 và quy trình có thể lặp lại trước khi xin quyền nhân rộng.

Step 06A vẫn mở theo điều kiện đóng trong REF-T01 §21. Android Chrome chỉ miễn nghiệm thu SPIKE-06. Giữ các nghĩa vụ release, các TD production chưa đo và quyền triển khai riêng. [Checklist G06-06](acceptance-criteria.md#g06-06--checklist-nghiệm-thu-ch-an01).

## Mẫu Taekwondo Selection Idle và thứ tự sản xuất

Theo TK-06, thứ tự sau mẫu Red Dress v02 là **Taekwondo Selection Idle → Viet Duc Selection Idle → Character Battle Animation**. Phạm vi hiện được duyệt là chuẩn bị đúng một mẫu Taekwondo và tiếp nhận một reference sheet sáu frame. Nghiệm thu reference, chuẩn hóa, ráp sheet/manifest và tích hợp preview theo từng mốc được cấp quyền riêng. Viet Duc và Character Battle cần phê duyệt thực hiện riêng. [Checklist Taekwondo](acceptance-criteria.md#checklist-mẫu-taekwondo-selection-idle).

## Quy trình production-first

Áp dụng PF-01–PF-12 cho các batch production còn lại. Thứ tự TK-06 áp dụng theo quyền riêng của từng batch.

1. **A · Lập kế hoạch.** Xác định yêu cầu, đầu vào, exact paths, thao tác, quyết định và smoke check. Ưu tiên pipeline và module đã xác minh.
2. **B · Cấp quyền.** Chủ dự án duyệt phạm vi batch và quyết định thiết kế mới. Xin cấp quyền riêng cho thay đổi vượt phạm vi, sai lệch đáng kể hoặc promotion.
3. **C · Sản xuất và tích hợp.** Tạo hoặc nhận artwork, chuẩn hóa, ráp asset, tạo metadata, triển khai và tích hợp theo quyền batch. Chạy smoke check áp dụng ngay trong triển khai. Chỉ mở spike mới khi có blocker production cần điều tra.
4. **D · Review và bàn giao.** Cung cấp preview phù hợp, ghi phản hồi và lỗi. Giữ các mốc nghiệm thu bắt buộc theo phạm vi đã duyệt. Ghi lỗi không chặn để tiếp tục phần được duyệt.

Thứ tự các batch cuối theo Master 01 V3.0:

| Master | Phạm vi |
|---|---|
| 01 | Khóa yêu cầu và cập nhật tài liệu đã duyệt. |
| 02 | Animation Battle/Reaction, Monster và VFX, tích hợp metadata cue/completion. |
| 03 | Audio và gameplay, tiếp nhận BGM và tạo bộ WAV gốc. |
| 04 | Chuyển ranh giới ghi, cập nhật thiệp, xác minh điều kiện Feature Complete. |
| 05 | Consolidated Final QA và chuẩn bị phát hành GitHub Pages sau khi được phép. |

Mỗi batch cần cấp quyền riêng. Dùng bằng chứng các spike đã có để lập kế hoạch kiểm thử tích hợp.

### Smoke check trong batch

- Kiểm tệp cần thiết tồn tại, PNG/JSON đọc được, tham chiếu manifest phân giải đúng và rect nằm trong ảnh.
- Kiểm asset nạp được, luồng chính hoặc animation chạy cơ bản và các lỗi làm chặn phần bị tác động. Xác minh nguồn và artwork đã duyệt được bảo toàn.
- Với phần media bị tác động, kiểm consent trước khi ghi, nguồn hình và âm thanh chỉ từ game, xử lý cục bộ, privacy, cleanup cơ bản và gameplay cùng PNG fallback khi video lỗi hoặc bị từ chối.
- Ghi phép thử đã chạy và kết quả thực tế. Dùng severity hiện hành. Xử lý lỗi nghiêm trọng về tính toàn vẹn hoặc riêng tư trước khi tiếp tục phần bị ảnh hưởng.

### Feature Complete và Consolidated Final QA

**FEATURE COMPLETE** khi toàn bộ tính năng và asset bắt buộc đã được triển khai và tích hợp. Trạng thái release và trạng thái kiểm thử được đánh giá riêng. Sau mốc này, chạy các nghĩa vụ đã ghi trong [Deferred QA Register](../../decisions/risk-register.md#deferred-qa-register) theo [tiêu chí nghiệm thu](acceptance-criteria.md#lịch-xác-minh-production). Đối chiếu asset, animation, gameplay, state/timing, audio, recording, consent/privacy, video và PNG, responsive, tương thích, hiệu năng, bộ nhớ, accessibility, hồi quy, tài liệu và an toàn deploy. Xử lý blocker release và hoàn thành Final QA bắt buộc trước phát hành công khai. Kiểm ranh giới ghi từ trước Opening 01 đến lúc thiệp mở hoàn tất, cùng hiệu năng khi ghi toàn hành trình. Xin chủ dự án xác nhận riêng việc cho phép công khai nội dung thiệp, artwork và nhạc trước khi xuất bản.

### Bàn giao batch production

| Mục | Kết quả |
|---|---|
| Phạm vi hoàn thành | |
| Tệp đã tạo hoặc sửa | |
| Trạng thái asset và tính năng | |
| Kết quả smoke check | |
| Phản hồi và trạng thái review của chủ dự án | |
| Lỗi còn mở | |
| Nghĩa vụ QA hoãn | |
| Quyết định cần chủ dự án duyệt | |
| Batch production kế tiếp | |
