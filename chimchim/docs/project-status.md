# Trạng thái dự án

**chimchim · Step 06A · Final Technical Review.** Foundation đã có đủ 17/17 ảnh theo danh mục, gồm 12 PNG nguồn thiết kế và 5 ảnh tham chiếu riêng. Xem [chỉ mục](document-index.md) và [nhật ký](decisions/change-log.md).

## Readiness và gate

- **SPIKE-01 COMPLETE WITH DOCUMENTED LIMITATIONS.** Chủ dự án đã duyệt kết luận SP01-CLOSE. Sáu mẫu đại diện được xác minh trong phạm vi thử tĩnh.
- **SPIKE-02 đã nghiệm thu thị giác.** Chủ dự án chấp nhận Character Selection và Battle Arena, chọn raster 360 × 640. Bộ mẫu vẫn là sáu v01. S02 v02 chờ nghiệm thu trước khi thay thế.
- **SPIKE-03 COMPLETE WITH DOCUMENTED LIMITATIONS.** Chủ dự án đã nghiệm thu thị giác fixture trong chat. Hai lỗi playback phát hiện khi review đã được sửa. Kết quả sau sửa là 30/30 ca Node và 43/43 ca Chrome headless. Sáu tổ hợp cảnh tĩnh khớp từng pixel với SPIKE-02. Xem [SP03-AC01–24](references/quality/acceptance-criteria.md#sp03-ac01sp03-ac24--kết-quả-sau-khi-sửa).
- **SPIKE-04 COMPLETE WITH DOCUMENTED LIMITATIONS.** Chủ dự án đã nghiệm thu trong chat. **G06-04 PASS trong phạm vi prototype:** state, clock, animation event và fallback đạt. SP04-AC20 vẫn LIMITED. Audio cue đã kiểm thử bằng mô phỏng. Xem [ma trận SP04](references/quality/acceptance-criteria.md#spike-04--kết-quả-nghiệm-thu).
- **SPIKE-05A COMPLETE WITH DOCUMENTED LIMITATIONS.** Chủ dự án xác nhận nghiệm thu thành công trong chat. Chrome và Edge headless trên Windows tạo được video Canvas 720 × 1280 có âm thanh game và phát lại được. Đã xác minh tệp MP4 tải qua Edge. Download trên Chrome headless vẫn LIMITED. Xem [ma trận SP05A](references/quality/acceptance-criteria.md#spike-05a--kết-quả-nghiệm-thu).
- **SPIKE-05B COMPLETE WITH DOCUMENTED LIMITATIONS.** Chủ dự án xác nhận nghiệm thu thành công trong chat. Chrome headless trên Windows đã ghi và phát lại một video Canvas 720 × 1280 có âm thanh game, xuyên suốt tutorial, defeat, retry, quay về Selection và victory. Cùng một recording ID qua ba lượt đấu, finalization đúng một lần. Edge headless xác minh tải MP4 và guard 30 giây. Bộ tất định đạt 31/31 ca, 39/39 SHA-256 khớp trước và sau triển khai. [Prototype](../spikes/spike-05b-recording-lifecycle/index.html) · [Bộ kiểm thử](../spikes/spike-05b-recording-lifecycle/tests.js)
- **G06-05 PASS trong phạm vi prototype đã nghiệm thu.** Các nghĩa vụ tương thích khi phát hành, G06-02 và G06-06 tiếp tục được theo dõi.

**Final Technical Review đã hoàn thành.** CH-AN01 đã được cấp quyền thực hiện riêng và mẫu v02 đã được chủ dự án nghiệm thu. Step 06A vẫn mở; các điều kiện đóng tổng thể được xét riêng.

**Step 06B.1 · CH-AN01 v02 đã nghiệm thu và chốt.** Vòng idle gồm 6 frame, 160 ms/frame, 960 ms/vòng. [Bằng chứng G06-06](references/quality/acceptance-criteria.md#g06-06--checklist-nghiệm-thu-ch-an01).

**Taekwondo Selection Idle v01 · đã nghiệm thu và chốt.** Chủ dự án đã nghiệm thu playback trên cảnh Dormitory 360 × 640 và chốt tỷ lệ hiển thị 1,10. Mẫu có 6 frame, 160 ms/frame, 960 ms/vòng và anchor (96, 296). Bộ PNG/JSON đã được sao chép sang production và tích hợp trong preview PACK-10. [Bằng chứng nghiệm thu](references/quality/acceptance-criteria.md#kết-quả-taekwondo-selection-idle-v01).

| Gate | Kết quả | Căn cứ |
|---|---|---|
| G00-01 | PASS | Cây tài liệu, assets/references và assets/sources đã hiện diện. |
| G00-02 | PASS | AGENTS và 5 skill cục bộ có phạm vi, định tuyến và cơ chế phê duyệt. |
| G00-03 | LIMITED | Đã nhận AUTH-01–06, ST V1.0, hai Amendment V1.1 và Master Prompt 06A V1.1. Các REF ngoài phạm vi SP01-CLOSE và một số quyết định lịch sử còn chờ đồng bộ. |
| G00-04 | LIMITED | Ánh xạ 17 ảnh, định dạng thực và thẩm quyền artwork đã được ghi. Việc đối chiếu AUTH/amendment ở các REF ngoài đợt này còn mở. |
| G00-05 | PASS | Có 17/17 ảnh đã giải mã ở intake, định danh đã được chủ dự án xác nhận qua FR-Q01/02. Kiểm tra SP01-CLOSE xác nhận 12/12 hash nguồn. |
| G00-06 | LIMITED | G00-06A xác minh bảo toàn nguồn, G00-06B xác minh phân tách trên đĩa, G00-06C **DEFERRED — PRE-RELEASE**. Runtime privacy chưa thử. |
| G00-07 | ĐỦ ĐẦU VÀO KỸ THUẬT | Bằng chứng C3 đủ cho SPIKE-02 dựng cảnh tĩnh bằng S01–S06 v01. SPIKE-02, SPIKE-03, SPIKE-04, SPIKE-05A và SPIKE-05B đã được cấp quyền thực thi riêng. |

| Gate | Trạng thái hiện hành | Điều kiện còn lại |
|---|---|---|
| G06-01 | PASS | Kiểm kê đủ, ghi vấn đề kỹ thuật, 12/12 hash nguồn khớp chỉ mục. |
| G06-02 | LIMITED | Hai cảnh tĩnh đã duyệt. Grid, palette, alpha, bounds và anchor production chờ bằng chứng. |
| G06-03 | PASS prototype | Playback và fixture đã nghiệm thu, mẫu thật thuộc G06-06. |
| G06-04 | PASS prototype | SP04-AC20 LIMITED. |
| G06-05 | PASS prototype trong phạm vi nghiệm thu | Giữ giới hạn theo môi trường và các nghĩa vụ release. |
| G06-06 | PASS trong phạm vi mẫu CH-AN01 | V02 đã qua kiểm tra kỹ thuật và được chủ dự án nghiệm thu thị giác. Nhân rộng production cần phê duyệt riêng. |

## Kết quả SPIKE-01

| Giai đoạn | Kết quả |
|---|---|
| A · audit chỉ đọc | Đủ 12 PNG. Đã đo metadata, alpha, bounds và palette. |
| B · đề xuất | Đủ sáu mẫu đại diện theo FC-03. |
| C · fit/scale thử | Sáu working PNG v01 đã tạo và tái lập khớp từng pixel từ nguồn. |
| C2A/C2B · alpha | Đã kiểm tra ghép nền. S02 v02 sửa đúng bốn pixel alpha quanh chân. V01 giữ làm đầu vào vì v02 chờ nghiệm thu thị giác. S01, S03 và S04 giữ v01. |
| C3 · xác minh cuối | Đối chiếu SP01-AC01–13, hash 12 nguồn và sáu v01. Không phát hiện giới hạn kỹ thuật chặn static composition. |

## Còn mở và bước kế tiếp

- Các phép đo grid chính thức, palette, frame hoặc anchor production, playback, recording và deploy chưa được khóa. Theo dõi [TD-01–TD-15](decisions/decision-register.md) và [rủi ro](decisions/risk-register.md).
- Chủ dự án báo kiểm thử SPIKE-03 thành công trên điện thoại thật và các thông số animation production ổn định trong lần thử. Chưa có thông tin về thiết bị, trình duyệt, asset, clip hoặc giá trị dùng. Với SPIKE-04, handler visibility đã đạt khi mô phỏng trên Chrome headless. Chuyển tab thật cho SP04-AC20 vẫn **NOT TESTED**. Trong SPIKE-06, Chrome có giao diện đã chuyển tab thật trên SPIKE-05B khi đang đếm ngược và ghi. Đồng hồ, recording ID và trạng thái pause được giữ. Còn thiếu bằng chứng Resume trong đúng ca đang ghi và mobile backgrounding. **SP04-AC20 và SP05B-AC15 vẫn LIMITED.** SPIKE-05A/05B đã kiểm chứng audio giải mã từ bản ghi. Phát loa vật lý, vòng đời ghi hình production và deploy vẫn **NOT TESTED**. Nghiệm thu iOS Safari do chủ dự án xác nhận, chưa có chi tiết từng ca hoặc số đo mobile. Deploy privacy bắt buộc kiểm chứng trước phát hành công khai.
- TD-11 có thêm bằng chứng MP4 VP9/Opus từ SPIKE-05B. TD-12–14 vẫn mở. Ca 30 giây là kết quả thử guard, còn các ca 60/120 giây chưa chạy.
- **SPIKE-06 COMPLETE WITH DOCUMENTED LIMITATIONS · PASS theo phạm vi nghiệm thu.** Chrome headless 158.0.8127.108 tái kiểm 12/12 ca khởi động ghi, 0 timeout. Chủ dự án đã nghiệm thu iOS Safari và miễn nghiệm thu Android Chrome cho SPIKE-06. G06-05 PASS trong phạm vi prototype đã thống nhất. Step 06A vẫn mở. [Ma trận SPIKE-06](references/quality/acceptance-criteria.md#spike-06--kiểm-chứng-tương-thích).

- Final Technical Review đối chiếu 12/12 hash nguồn với chỉ mục, kiểm kê và tính hash hiện tại cho 7 working assets và 27 tệp spike/fixture. Các nhóm ngoài nguồn chưa có đủ digest gốc theo từng tệp để kết luận đều khớp baseline. Các số 39/39 và 46/46 thuộc các đợt kiểm chứng lịch sử.
- Independent Final Re-Audit đã hoàn thành. Mẫu tích hợp CH-AN01 v02 đã nghiệm thu. Step 06A vẫn mở và các bước sản xuất tiếp theo cần quyền riêng.

### Production-first

Áp dụng [PF-01–PF-12](decisions/decision-register.md#production-first-v10--quyết-định-đã-duyệt) theo [quy trình batch](references/quality/technical-spike-plan.md#quy-trình-production-first).

**PACK-10 · Batch tích hợp đã hoàn thành trên localhost.** Registry có 15 mục trỏ đến 19 tệp production. Ba Selection Idle gồm Red Dress v02, Taekwondo v01 và Việt Đức v01 đã được tích hợp cùng sprite tĩnh, Monster Float Idle, nền và chuyển động môi trường trong phạm vi batch, Opening, họa tiết UI và nền thiệp. Preview dùng VFX procedural và hiển thị phong bì, thiệp và PNG 1080 × 1350. [Chỉ mục tài nguyên production](document-index.md#tài-nguyên-art-production--pack-10).

**Master 01–03 đã tích hợp trên localhost.** Yêu cầu production V3.0 đã được đồng bộ. Chủ dự án đã nghiệm thu hoạt ảnh Battle/Reaction cho ba trang phục, clip Monster, VFX và môi trường trong Master 02. Master 03 đã tích hợp BGM và 20 WAV gốc. Bản âm thanh đã nghiệm thu dùng BGM 35% và SFX 25%, chỉ phát SFX khi thao tác hợp lệ hoặc đánh trúng Monster. [Sổ quyết định](decisions/decision-register.md#master-01--production-lock-v30).

**Master 04 · Recording và thiệp V3.0 đã tích hợp.** Màn chào xin consent trước Opening 01. Phiên ghi tự chốt sau khi Canvas đã vẽ thiệp hoàn chỉnh. PNG 1080 × 1350 độc lập với video. Guard của bản tích hợp là 120 giây ghi, 240 giây thực hoặc 48 MiB dữ liệu tích lũy, dùng để bảo vệ phiên trong khi chờ phép đo Master 05.

**Feature Complete trong phạm vi triển khai Master 04 trên localhost.** Điều kiện phát hành, quyền công khai nhạc, thiệp và artwork, tương thích thiết bị và xác minh gói deploy tiếp tục mở theo Master 05. Kết quả kiểm tra của từng spike giữ phạm vi lịch sử.

**Step 06A vẫn mở.** G06-06 PASS riêng cho Red Dress Selection Idle v02. Selection Idle, Battle và Reaction đã tích hợp. Các kiểm tra production toàn diện tiếp tục theo [Deferred QA Register](decisions/risk-register.md#deferred-qa-register).

## Master 05 · Final QA và gói phát hành tĩnh

Chủ dự án đã nghiệm thu Master 04. [Gói release candidate](../dist/chimchim/index.html) có 107 tệp, 12.361.311 byte. Lệnh dựng tại gốc dự án là `python tools/game-ui-preview/build-release.py`. Bản tĩnh chạy tại đường dẫn con `http://127.0.0.1:8070/chimchim/`. [Ma trận Master 05](references/quality/acceptance-criteria.md#master-05--final-qa-bản-tĩnh) ghi phạm vi đã kiểm.

| Cổng | Trạng thái | Căn cứ |
|---|---|---|
| FEATURE COMPLETE | ĐÃ NGHIỆM THU | Master 04 đã được chủ dự án nghiệm thu. |
| QA COMPLETE | CHƯA ĐẠT | Còn kiểm thử đầy đủ trên desktop có giao diện và iPhone thật, lưu/phát media, Resume khi đang ghi, hiệu năng và các ca hồi quy trong ma trận. |
| RELEASE READY | CHƯA ĐẠT | Đã có gói tĩnh. Còn QA bắt buộc và xác nhận phạm vi công khai nội dung thiệp, artwork, quyền dùng BGM trên web và trong video xuất. |
| DEPLOYED | CHƯA | Chủ dự án thực hiện xuất bản sau khi đủ điều kiện. Chưa xác minh cấu hình repo hoặc URL GitHub Pages. |
| RELEASE VERIFIED | CHƯA | Chờ URL thật và kiểm tra runtime sau khi xuất bản. |
