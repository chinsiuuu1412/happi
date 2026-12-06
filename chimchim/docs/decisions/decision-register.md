# Sổ quyết định

**chimchim · cập nhật theo bàn giao SPIKE-06.** [Chỉ mục](../document-index.md) ghi nguồn trong chat, đường dẫn artwork và bộ mẫu. Amendment chủ dự án phê duyệt có hiệu lực trong phạm vi ghi rõ. Các yêu cầu đã duyệt ngoài phạm vi đó tiếp tục áp dụng.

## Quyết định Foundation

| ID | Quyết định đã duyệt | Áp dụng |
|---|---|---|
| FR-Q01 | 12 PNG cục bộ là đúng phiên bản artwork thiết kế đã duyệt. | Inventory nguồn và đối chiếu hash. |
| FR-Q02 | Chủ dự án xác nhận danh tính 5 ảnh tham chiếu riêng. | Dùng cục bộ khi cần. |
| FR-Q03 | Đồng bộ AUTH vào 15 REF hiện có. | SP01-CLOSE chỉ sửa tám tài liệu đã duyệt. Các REF còn lại theo dõi ở chỉ mục. |
| FR-Q04 | Dùng đường dẫn và metadata đã xác minh. | 17/17 mục tại đường dẫn thực. |
| FR-Q05 | Hoãn kiểm chứng deploy công khai tới trước phát hành. | G00-06C **DEFERRED — PRE-RELEASE**. |
| FR-Q06 | Áp dụng entry/exit SPIKE-01 đã duyệt. | Xem REF-T01 và REF-Q01. |
| FR-Q07 | Có thể vào SPIKE-01 khi đủ đầu vào, giới hạn không cản phạm vi và có quyền chạy. | Phân biệt readiness với quyền thực thi. |
| FC-01 | Váy đỏ chính thức không tay. C01/C02 quyết định thiết kế và hình học. C05 dùng so sánh, C06 dùng pose. | Tay phồng trên sheet hỗ trợ không dùng vào mẫu váy đỏ. |
| FC-02 | Giữ đường dẫn, tên, đuôi và byte nguồn. Nhận định dạng qua nội dung. | REF-IMG-01–03 có dữ liệu JPEG dưới đuôi `.webp`. |
| FC-03 | Pha A audit 12 artwork. Pha B đề xuất sáu mẫu C01/C03/C04/M01/E01/E02. Pha C chỉ thao tác trên bản sao được duyệt. | Không dùng quyết định phạm vi thay cho quyền ghi, sửa mask, cài công cụ hoặc sản xuất hàng loạt. |

**L04 đã đóng phần hiện diện và ánh xạ intake.** Ba nhánh `assets/`, `assets/references/` và `assets/sources/` đã có. FR-Q01/02 xác nhận bộ nguồn, FC-01–03 xác định vai trò và phạm vi. Nghĩa vụ nghiệm thu production và riêng tư khi phát hành được theo dõi riêng.

## Quyết định bàn giao

- **SP01-CLOSE đã được duyệt.** Kết luận **SPIKE-01 COMPLETE WITH DOCUMENTED LIMITATIONS** dựa trên SP01-C3. Chọn sáu v01 làm bộ mẫu dựng cảnh tĩnh. S02 v02 chỉ khác bốn pixel alpha đã duyệt, có cùng bounds và frame. Chủ dự án nghiệm thu thị giác trước khi thay v01.
- **SPIKE-02 đã nghiệm thu.** Chủ dự án xác nhận hai bố cục, chọn raster 360 × 640. Sáu v01 là bộ mẫu bàn giao.
- **SPIKE-03 được phép thực thi trước SPIKE-05A** trong phạm vi renderer Canvas 2D và fixture. 05A vẫn là đầu vào bắt buộc của 05B. Chủ dự án đã duyệt triển khai, sửa lỗi và đồng bộ tài liệu. Chủ dự án đã nghiệm thu thị giác fixture. SPIKE-03 đóng với các giới hạn được ghi nhận tại REF-Q01.

- **SPIKE-04 được phép thực thi trước SPIKE-05A** theo phê duyệt phạm vi state, clock, animation và audio cue mô phỏng. SPIKE-05A vẫn là đầu vào bắt buộc của SPIKE-05B.
- **SPIKE-04 COMPLETE WITH DOCUMENTED LIMITATIONS.** Chủ dự án đã nghiệm thu trong chat. G06-04 đạt trong phạm vi prototype. Đồng hồ active time, chính sách deadline, cue và watchdog có bằng chứng thử nghiệm theo [REF-Q01](../references/quality/acceptance-criteria.md#spike-04--kết-quả-nghiệm-thu). Các mốc cue và watchdog thuộc fixture. TD production giữ trạng thái hiện hành.

- **SPIKE-05A COMPLETE WITH DOCUMENTED LIMITATIONS.** Chủ dự án xác nhận nghiệm thu. Đã chứng minh ghi hình Canvas và audio game ngắn, phát lại trong Chrome/Edge headless và tải MP4 qua Edge. G06-05 có bằng chứng khả thi ban đầu. SPIKE-05B và SPIKE-06 sau đó được cấp quyền riêng.

- **SPIKE-05B COMPLETE WITH DOCUMENTED LIMITATIONS.** Chủ dự án đã nghiệm thu vòng đời prototype. Có bản ghi xuyên retry và victory, Edge headless đã tải MP4 và thử guard 30 giây.
- **SPIKE-06 COMPLETE WITH DOCUMENTED LIMITATIONS.** Chrome headless 158.0.8127.108 đạt 12/12 ca khởi động. Chủ dự án nghiệm thu iOS Safari và miễn Android Chrome khỏi phạm vi nghiệm thu spike. G06-05 PASS trong phạm vi prototype. TD-11 theo môi trường, TD-12 đến TD-15 PENDING.

- **Final Technical Review:** sẵn sàng xin quyền CH-AN01 với các giới hạn đã ghi. Giữ FC-01, ART-C01/C02, S01 v01, cảnh Selection 360 × 640, bóng và VFX riêng. Ưu tiên Costume Change bằng code, floating monster do renderer điều khiển. G06-06 chờ mẫu thực. Step 06A vẫn mở.
- **TD-15:** Vanilla JavaScript, Canvas 2D và native browser media APIs là phương án đề xuất. Quyết định production vẫn PENDING.

**CH-AN01 Animation Design Amendment V1.0 · quyết định đã duyệt**

| ID | Quyết định |
|---|---|
| IDLE-01 | Idle thở nhẹ. |
| IDLE-02 | Giữ cùng nét mặt và nụ cười ở cả sáu frame. |
| IDLE-03 | Chuyển động rất ít ở ngọn tóc và gấu váy. |
| IDLE-04 | Giữ pose trung tính đã duyệt của ART-C01 và điểm tiếp đất cố định. |
| IDLE-05 | Bắt đầu ở 8 FPS và loop danh nghĩa 750 ms, đánh giá playback thực. |
| IDLE-06 | Sheet ngang 6 × 1, F01–F06 từ trái sang phải. |
| IDLE-07 | Chỉ chỉnh lỗi kỹ thuật, giữ artwork đã duyệt. |
| IDLE-08 | Duyệt reference sheet trước khi duyệt mẫu tích hợp. |

- **CH-AN01 v02 đã chốt:** Chủ dự án nghiệm thu thị giác mẫu tích hợp. Thông số áp dụng riêng cho CH-AN01: 6 frame, cell 192 × 320, bố cục 6 × 1, anchor (96, 304), scale 0,94, 160 ms/frame và loop 960 ms. G06-06 PASS trong phạm vi mẫu. [Bằng chứng](../references/quality/acceptance-criteria.md#g06-06--checklist-nghiệm-thu-ch-an01).

**Taekwondo Selection Idle V1.1 · quyết định đã duyệt**

| ID | Quyết định |
|---|---|
| TK-01 | Dùng nhịp thở nhẹ tương đương mẫu Red Dress v02 đã nghiệm thu. |
| TK-02 | Bắt đầu với sáu frame đều ở 160 ms/frame, loop danh nghĩa 960 ms. |
| TK-03 | Tay áo và đầu đai chuyển động rất nhẹ. |
| TK-04 | Giữ pose ART-C03, nụ cười nhất quán và vị trí chân cố định. |
| TK-05 | Tiếp nhận một reference sheet sáu frame trước khi xét sửa từng frame. |
| TK-06 | Thứ tự Taekwondo Selection Idle → Viet Duc Selection Idle → Character Battle Animation. Các mẫu kế tiếp cần quyền thực hiện riêng. |

**Taekwondo Selection Idle v01 đã chốt.** Biến thể `CH-AN01-TAEKWONDO` dùng slug `taekwondo`. Chủ dự án nghiệm thu playback và chốt display scale 1,10 trên Dormitory 360 × 640. Thông số của clip gồm 6 frame 192 × 320, sheet ngang 1152 × 320, anchor (96, 296), 160 ms/frame và loop 960 ms. [Bằng chứng](../references/quality/acceptance-criteria.md#kết-quả-taekwondo-selection-idle-v01).

### Production-first V1.0 · quyết định đã duyệt

| ID | Quyết định |
|---|---|
| PF-01 | Ưu tiên triển khai và tích hợp đủ tính năng trước QA toàn diện. |
| PF-02 | Chỉ mở spike mới khi cần điều tra blocker production thực sự. |
| PF-03 | Tái sử dụng công cụ, module, kiến trúc và pipeline đã xác minh. |
| PF-04 | Gộp các thao tác production liên quan thành batch được cấp quyền. |
| PF-05 | Chạy các smoke check thiết yếu trong triển khai. |
| PF-06 | Hoãn hồi quy tự động toàn diện, re-audit độc lập và kiểm tương thích đến Consolidated Final QA. |
| PF-07 | Ghi lỗi không chặn và tiếp tục production đã duyệt. |
| PF-08 | Dừng phần bị ảnh hưởng khi có blocker, lỗi toàn vẹn nghiêm trọng, vi phạm riêng tư hoặc điều kiện khiến triển khai không thể tiếp tục. |
| PF-09 | Bàn giao production ngắn gọn. |
| PF-10 | Xin quyền rõ ràng trước khi tạo, sửa, sao chép, di chuyển hoặc xóa tệp. |
| PF-11 | Chủ dự án quản lý Git. Agent không chạy lệnh Git. |
| PF-12 | Hoàn thành các yêu cầu Final QA bắt buộc trước khi release hoặc deploy công khai. |

Áp dụng theo [REF-Q02](../references/quality/technical-spike-plan.md#quy-trình-production-first). AUTH, ST, TD, FR/FC, AP, IDLE và TK tiếp tục áp dụng theo phạm vi đã duyệt.

## Master 01 · Production Lock V3.0

Nguồn yêu cầu là Master Prompt 01 V3.0 §§4–11, đã được chủ dự án xác nhận. V3.0 thay thế đúng các yêu cầu xung đột trong phạm vi dưới đây. Các quyết định AUTH, ST, TD, FR, FC, AP, IDLE, TK, VD và PF còn áp dụng tiếp tục có hiệu lực.

| Quyết định | Yêu cầu production |
|---|---|
| AU-01–07, SFX-01–08 | Một BGM do chủ dự án cung cấp, bắt đầu ở Continue hợp lệ đầu tiên, loop và giữ vị trí qua scene, defeat và retry, tiếp tục đến thiệp. BGM mặc định 35%. Mức SFX 65% và ducking thuộc bản Master 03 đã nghiệm thu. Theo tinh chỉnh đã duyệt sau nghiệm thu, SFX mặc định 25% và bỏ ducking. Chỉ phát SFX cho thao tác nút hợp lệ hoặc cue đánh trúng Monster, mỗi sự kiện một âm. Master toggle điều khiển cả hai, mute/pause giữ vị trí nhạc. Audio preference giữ qua reload và replay. SFX Retro Arcade nguyên bản tổng hợp bằng code và xuất WAV, có ba âm arcade riêng, finisher mang sắc thái ăn mừng. [Chi tiết](../references/technical/audio-recording-export-guideline.md#phạm-vi-và-yêu-cầu-đã-xác-nhận) |
| CH-01–08, MON-01–06 | Tái sử dụng sprite arcade, renderer điều khiển tiến/về, đồng bộ reaction, VFX và SFX qua metadata, giữ camera cố định và HP do state machine quyết định. CH-AN04/05/06 ứng với các lần giảm HP Monster thành công theo thứ tự. Hoàn thiện biến thể Battle/Reaction bắt buộc và MON-AN02–05/07. Đo phép Monster hiện tại trước khi tăng gấp đôi chiều rộng và chiều cao, dùng lõi xanh sáng, viền xanh đậm, trail pixel nhẹ và burst xanh khi hoàn tất. Giữ dissolve MON-AN06 nếu đạt yêu cầu. [Animation](../references/design/animation-guideline.md) · [Monster](../references/design/monster-design-guideline.md) |
| REC-01–08, EXP-01–03 | Consent ở màn chào, ghi sau đồng ý và trước Opening 01, loại màn consent, ghi xuyên các nhánh chơi và chốt sau khi thiệp mở hoàn tất. Mục tiêu 720 × 1280 ở 30 FPS, MP4 nếu xác minh được hoặc WebM hợp lệ, preview trước tải, tên tệp theo MIME thực. PNG 1080 × 1350 độc lập. [Chi tiết](../references/technical/audio-recording-export-guideline.md) |
| CARD-01–02 | Giữ nền đã nghiệm thu, chỉnh typography và giữ nguyên văn tiêu đề, nội dung và chữ ký V3.0. [Nội dung chuẩn](../references/design/birthday-card-guideline.md#trải-nghiệm-và-bố-cục) |
| DEP-01–03 | Đích GitHub Pages. Ưu tiên iPhone Safari thật và desktop PC, giữ Android Chrome trong ma trận. Xin quyền riêng trước khi công khai thiệp, artwork và nhạc. [Điều kiện phát hành](../references/product/project-scope.md#ranh-giới-kỹ-thuật-và-nghiệm-thu) |

Các mốc ghi tại Battle Arena và chốt sau Victory thuộc phạm vi bằng chứng prototype. Ánh xạ CH-AN04/05/06 theo các lần giảm HP Monster thành công đã được duyệt cho production. Các bằng chứng thử nghiệm, TD chưa xác minh và giới hạn thiết bị tiếp tục được theo dõi theo phạm vi gốc.

## TD-01–TD-15

| ID | Quyết định cần xác minh | Trạng thái |
|---|---|---|
| TD-01 | Art grid chính thức | Raster cảnh 360 × 640 đã duyệt · grid nội tại PENDING |
| TD-02 | Kích thước nền production | Bố cục tĩnh đã nghiệm thu · kích thước nền production PENDING |
| TD-03 | Kích thước frame nhân vật | Ứng viên Selection 192 × 320 và Battle 192 × 192 đã duyệt · CH-AN01 dùng layout ngang 6 × 1 theo IDLE-06 · kích thước thực PENDING |
| TD-04 | Kích thước frame monster | Ứng viên Battle 224 × 224 đã duyệt · kích thước thực PENDING |
| TD-05 | Tọa độ anchor | Quy ước ground-relative đã duyệt · CH-AN01 giữ điểm tiếp đất theo IDLE-04 · tọa độ production PENDING |
| TD-06 | Palette thực tế theo asset | PENDING |
| TD-07 | Animation FPS theo state | Baseline idle 8, reaction 10, arcade action 12 FPS đã duyệt. CH-AN01 v02 riêng dùng 6,25 FPS (160 ms/frame). Timing các clip khác vẫn PENDING. |
| TD-08 | Monster floating offset | Renderer điều khiển đã duyệt · offset production PENDING |
| TD-09 | Số frame animation | CH-AN01 v02 đã chốt 6 frame, loop 960 ms. Số frame của các clip khác vẫn PENDING. |
| TD-10 | Kiến trúc module renderer | Đã xác minh renderer trong phạm vi prototype · loader/schema/API production PENDING |
| TD-11 | MIME recording được hỗ trợ | ĐÃ XÁC MINH THEO MÔI TRƯỜNG THỬ · lựa chọn production PENDING |
| TD-12 | Ngưỡng bộ nhớ ghi hình | PENDING |
| TD-13 | Thời lượng ghi an toàn tối đa | PENDING |
| TD-14 | Giới hạn hiệu năng theo thiết bị | PENDING |
| TD-15 | Framework production | PENDING |

Định nghĩa theo AUTH-06 §20 và ST V1.0 §20. Số đo trên working copy cung cấp ứng viên. Chỉ chuyển trạng thái khi có bằng chứng ở phép thử tương ứng.

| TD | Bằng chứng thử nghiệm |
|---|---|
| TD-01 | Raster cảnh 360 × 640 đã duyệt. Nearest-neighbor đạt trên fixture. |
| TD-03 | Rect nhiều kích thước hoạt động. Mẫu nhân vật tĩnh 192 × 320. |
| TD-04 | Mẫu quái vật tĩnh 224 × 224. Fixture kiểm chứng rect nhiều kích thước. |
| TD-05 | Bốn frame khác padding giữ cùng điểm neo ở ca thử. |
| TD-07 | Clip đều, biến thiên và hồi quy ranh giới loop ở 12/23 FPS đạt. |
| TD-08 | Offset thử 10 px. Tăng 10 px dịch hình lên và giữ neo bóng. |
| TD-09 | Bốn frame ở mỗi clip fixture đã kiểm chứng. |
| TD-10 | Loader, validator, clock/controller và vòng render đơn đã thử. SPIKE-04 xác minh callback cue/completion qua adapter và clock dùng chung trong prototype. API và timebase production cần bằng chứng riêng. |

Amendment V1.2 duyệt hướng ứng viên cho TD-03/04, quy ước anchor TD-05, baseline FPS TD-07, floating do renderer điều khiển TD-08 và khoảng frame count TD-09. Kích thước cuối, tọa độ, timing, offset và số frame production vẫn PENDING. TD-06 đợi palette production. Các số liệu fixture trong bảng chỉ làm bằng chứng prototype.

Chủ dự án báo thông số animation production ổn định khi thử trên điện thoại thật. Cần ghi môi trường, asset/clip, tham số cụ thể và phạm vi áp dụng trước khi khóa các TD production.

| TD | Bằng chứng SPIKE-05A đến SPIKE-06 và phạm vi còn chờ |
|---|---|
| TD-11 | Chrome headless Windows ghi và phát MP4 VP9/Opus, MP4 H.264/AAC, WebM VP9/Opus và WebM VP8/Opus. Edge headless xác minh MP4 VP9/Opus và download. Còn chờ các trình duyệt/thiết bị mục tiêu và quyết định production. |
| TD-12 | Đã ghi số byte Blob và giải phóng tài nguyên thuộc phiên. Chưa đo mức sử dụng RAM của encoder. Ngưỡng bộ nhớ PENDING. |
| TD-13 | Chrome kiểm thử ca 5, 10 giây và dừng thủ công khoảng 4,60 giây. Edge headless thử guard 30 giây ở SPIKE-05B. Chrome headless 158.0.8127.108 tái kiểm ở 30.003 ms media, metadata đầu ra 30,511 giây. Thời lượng an toàn tối đa PENDING. |
| TD-14 | Có phép đo Chrome/Edge headless trên Windows. iOS Safari được chủ dự án nghiệm thu, chưa có số đo hiệu năng. Firefox và Android Chrome NOT TESTED. Giới hạn hiệu năng mobile PENDING. |

## Nguồn và thông tin còn chờ

- AUTH-01–06 và hai Amendment V1.1 đã được nhận. Workflow, character/monster/environment locks, animation và media có nguồn phục hồi. Các REF ngoài phạm vi cập nhật còn chờ đưa nội dung vào tài liệu.
- Một số ID quiz, MON/BG/BTBG và quyết định media lịch sử thiếu ánh xạ nguyên bản. Giữ khoảng trống đó, bảo toàn phần duyệt chi tiết hơn nếu có. Ánh xạ đòn arcade theo mức HP trong AUTH-02 là đề xuất lịch sử. Master 01 V3.0 đã duyệt thứ tự CH-AN04/05/06 cho các lần giảm HP Monster thành công.
- Nội dung thiệp đã chốt theo CARD-01–02. Nền Opening và thiệp đã tích hợp từ PACK-10. Tệp BGM do chủ dự án cung cấp và quy ước tên file video ngoài phần mở rộng theo MIME vẫn PENDING.

- AP-10 phân biệt đóng renderer prototype và nghiệm thu mẫu chính thức. Chưa đối chiếu được định nghĩa nguyên văn AP-01–AP-09 theo Animation Production Specification V1.0. Ghi baseline theo Animation Production Amendment V1.2 và Final Technical Review V1.0, giữ khoảng trống truy vết từng ID.

## Kiểm soát thay đổi

Ghi ID, điều khoản, phiên bản nguồn, trạng thái, tài liệu chịu ảnh hưởng và amendment thay thế nếu có. Với xung đột chưa giải quyết, ghi hai điều khoản và chờ chủ dự án quyết định. Sau phê duyệt, cập nhật chỉ mục, status và [change log](change-log.md).

## Bằng chứng Master 05

- TD-11 có thêm bản ghi production MP4 VP9/Opus ở Chrome headless 158.0.8127.108 trên Windows, 720 × 1280, phát được trong trình duyệt. Kiểm lưu tệp và hỗ trợ theo môi trường còn mở.
- TD-12, TD-13 và TD-14 giữ PENDING. Bản ghi kiểm tra có 3.800.488 byte và thời lượng 14,279 giây. Các ngưỡng runtime tích hợp là 120 giây media, 240 giây thực hoặc 48 MiB dữ liệu tích lũy. Guard 30 giây thuộc spike chẩn đoán. Cần đo RAM encoder, độ bền recording và hiệu năng thiết bị thật.
- TD-15 có bằng chứng gói tĩnh hoạt động trên đường dẫn con bằng Vanilla JavaScript, Canvas 2D và Web APIs. Quyết định chính thức vẫn PENDING. Bằng chứng Master 05 giữ nguyên phạm vi các TD còn lại và G06-06.
- BGM hiện dùng `assets/production/audio/bgm.mp3`. Baseline đã nghiệm thu là BGM 0,35 và SFX 0,25, với SFX cho thao tác hợp lệ và đòn đánh trúng. Quyền ấn hành BGM trên web và trong video xuất còn chờ xác nhận.
