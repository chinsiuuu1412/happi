# Nhật ký thay đổi

**chimchim · v0.1.** Nhật ký bắt đầu từ đợt hoàn thiện foundation có phê duyệt trong phiên hiện tại.

## 2026-12-05 · Phase 03 Master Prompt 00 V1.0
- Phê duyệt trong chat cho phạm vi L01–L03 và M01–M29 của báo cáo audit. L04 chờ artwork thực tế và phê duyệt tiếp nhận.
- Tạo `docs/references/technical/`, `docs/references/quality/` và `docs/decisions/`.
- Điền 16 tệp trước đó rỗng. Gồm hướng dẫn agent, README, mẫu ignore, năm skill, ba tài liệu đầu vào trong `docs/` và năm reference hiện có.
- Tạo 13 tệp. Gồm bốn reference design, bốn reference technical, hai reference quality và ba hồ sơ quyết định, rủi ro, lịch sử thay đổi.
- Ghi các phần còn chờ nguồn trong [chỉ mục](../document-index.md) và [trạng thái](../project-status.md). Kế hoạch spike giữ thứ tự đã nêu trong brief. Giai đoạn này chưa có spike hoặc kết quả runtime.

Các lần thay đổi tiếp theo ghi phạm vi được duyệt, đường dẫn, nội dung thực hiện, nguồn, kết quả kiểm tra và ảnh hưởng tới trạng thái dự án.

## 2026-12-05 · SP01-CLOSE
- Chủ dự án duyệt đồng bộ đúng tám tài liệu theo bảng SP01-CLOSE và ghi kết luận **SPIKE-01 COMPLETE WITH DOCUMENTED LIMITATIONS**.
- Cập nhật hàng tồn kho và bộ mẫu tại [document-index](../document-index.md), readiness tại [project-status](../project-status.md), FR-Q/FC/TD tại [decision-register](decision-register.md), và các rủi ro mở tại [risk-register](risk-register.md). Nhật ký này ghi chính phạm vi đã thực hiện.
- Tích hợp ST và hợp đồng SPIKE-01, kết quả đo vào [REF-T01](../references/technical/sprite-technical-standardization-guideline.md). Ghi kế hoạch bàn giao tại [REF-Q02](../references/quality/technical-spike-plan.md) và đối chiếu SP01-AC01–AC13 tại [REF-Q01](../references/quality/acceptance-criteria.md).
- Pha A audit 12 nguồn, Pha B đề xuất sáu mẫu, Pha C tạo sáu v01 cho fit/scale. C2A kiểm tra mask chỉ đọc. C2B tạo S02 v02 với đúng bốn thay đổi alpha quanh chân. SP01-C3 tái lập sáu v01 khớp từng pixel và xác minh hash nguồn. Giữ sáu v01 để dựng cảnh thử. S02 v02 chờ nghiệm thu thị giác.
- ART-M03 dùng SHA-256 đã đính chính `2e88061f17d70a21341cb997713254663a664bab6ba7984570002cadb8831c87`. Các giá trị production và deploy còn mở. SPIKE-02 chờ quyền thực thi riêng.

## 2026-12-05 · SPIKE-02 và SPIKE-03 Final Review

- Chủ dự án đã nghiệm thu hai cảnh SPIKE-02 và chọn raster 360 × 640. SPIKE-03 được phép chạy trước SPIKE-05A trong phạm vi renderer và fixture.
- SPIKE-03 tạo đúng năm tệp đã duyệt tại [chỉ mục prototype](../document-index.md#prototype-và-fixture-kỹ-thuật). Review tái hiện lỗi ranh giới loop ở 12/23 FPS và lỗi bước lùi sau one-shot hold.
- Sau khi được duyệt, sửa renderer và bổ sung D28–D30. Node đạt 30/30, Chrome headless đạt 43/43. Sáu tổ hợp cảnh/trang phục khớp từng pixel với SPIKE-02. SHA-256 của 22 tệp bảo toàn khớp mốc trước triển khai.
- Đồng bộ chín tài liệu hiện có trong phạm vi đã duyệt. Sau đó, chủ dự án xác nhận nghiệm thu thị giác fixture trong chat. Kết luận **SPIKE-03 COMPLETE WITH DOCUMENTED LIMITATIONS**.
- Chủ dự án báo kiểm thử SPIKE-03 thành công trên điện thoại thật và thông số animation production ổn định trong lần thử. Chi tiết môi trường, clip và giá trị cụ thể chưa được cung cấp.

## SPIKE-04 · Nghiệm thu và đồng bộ

- Chủ dự án duyệt prototype SPIKE-04 V1.0, ngoại lệ thực thi trước SPIKE-05A, và phạm vi sáu tệp. Sau bàn giao, chủ dự án xác nhận nghiệm thu thành công và yêu cầu đồng bộ tài liệu trong chat.
- Kết luận **SPIKE-04 COMPLETE WITH DOCUMENTED LIMITATIONS**. G06-04 đạt trong phạm vi prototype. Bộ tất định đạt 38/38 ca trong Node và Chrome headless. Sáu tổ hợp cảnh/trang phục có 0 pixel khác. 27/27 SHA-256 khớp trước/sau triển khai.
- Đồng bộ tám tài liệu hiện có. [Ma trận SP04](../references/quality/acceptance-criteria.md#spike-04--kết-quả-nghiệm-thu) ghi AC20 LIMITED, audio cue mô phỏng và kết quả hồi quy. SPIKE-05A vẫn chưa kiểm thử.

## SPIKE-05A · Nghiệm thu và đồng bộ

- Chủ dự án duyệt SPIKE-05A V1.0 trong phạm vi sáu tệp, preview localhost và ghi thử ngắn. Sau bàn giao, chủ dự án xác nhận nghiệm thu thành công và yêu cầu đồng bộ tài liệu trong chat.
- Kết luận **SPIKE-05A COMPLETE WITH DOCUMENTED LIMITATIONS**. Chrome và Edge headless ghi/phát video Canvas có audio game. Đã xác minh MP4 tải qua Edge bằng số byte và header rồi xóa hai tệp thử. Chrome headless hủy tải trước khi lưu. Bộ tất định đạt 23/23 trong Node, Chrome và Edge. Sáu tổ hợp Canvas có 0 pixel khác và 33/33 hash khớp trước/sau triển khai.
- Đồng bộ tám tài liệu hiện có. G06-05 có bằng chứng khả thi ban đầu. TD-11 có bằng chứng theo môi trường, TD-12–14 và vòng đời recording production còn mở. Xem [ma trận SP05A](../references/quality/acceptance-criteria.md#spike-05a--kết-quả-nghiệm-thu).

## SPIKE-05B và SPIKE-06 · Bàn giao kiểm chứng

- Chủ dự án nghiệm thu SPIKE-05B trong chat. Vòng đời prototype có bản ghi xuyên tutorial, defeat, retry, Selection và victory, với finalization đúng một lần.
- Chủ dự án duyệt sửa SP06-D01/D02 và đồng bộ tài liệu hiện có. Startup dùng ngân sách 2 giây chung cho audio và xác nhận native. Báo cáo stage cập nhật ngay ở AFTER.
- Sau khi bị chặn ở đợt review trước, SPIKE-06 chuyển sang **COMPLETE WITH DOCUMENTED LIMITATIONS** và G06-05 **PASS** theo phạm vi prototype. Chrome headless 158.0.8127.108 tái kiểm 12/12 ca khởi động, 0 timeout. Chủ dự án nghiệm thu iOS Safari và miễn nghiệm thu Android Chrome. [Ma trận SPIKE-06](../references/quality/acceptance-criteria.md#spike-06--kiểm-chứng-tương-thích).

## Final Technical Review · Đồng bộ tài liệu

- Chủ dự án duyệt cập nhật tài liệu hiện có. Giữ trạng thái bảy spike trong phạm vi prototype, iOS Safari theo xác nhận chủ dự án và Android Chrome NOT TESTED, miễn trong SPIKE-06.
- Ghi nhận 12/12 hash nguồn khớp chỉ mục trong review. Giữ 39/39 và 46/46 là kết quả đợt lịch sử, cùng các giới hạn recording và phát hành.
- Đồng bộ baseline và checklist CH-AN01. Đủ căn cứ xin quyền tạo mẫu riêng. G06-06 PENDING và Step 06A vẫn mở. Chờ independent final re-audit.

## 2026-12-05 · CH-AN01 Animation Design Amendment V1.0

- Đồng bộ các quyết định đã duyệt IDLE-01–08 vào tài liệu hiện có. Layout ngang 6 × 1 thay đề xuất 3 × 2. Sheet 1152 × 320 là ứng viên nếu dùng sáu cell 192 × 320 liền nhau.
- Ghi riêng ba mốc duyệt reference sheet, kiểm mẫu tích hợp và nghiệm thu G06-06. G06-06 vẫn PENDING. Việc tạo hoặc tiếp nhận reference sheet chờ quyền riêng.

## 2026-12-05 · Nghiệm thu CH-AN01 v02

- Chủ dự án xác nhận nghiệm thu thị giác và chốt CH-AN01 v02. Mẫu gồm 6 frame, 160 ms/frame và 960 ms/vòng, với biên độ thở đã giảm.
- G06-06 PASS trong phạm vi mẫu CH-AN01 v02. Step 06A vẫn mở. [Sheet v02](../../assets/working/ch-an01/assembly/ch-an01-red-dress-selection-idle-v02.png) · [Manifest v02](../../assets/working/ch-an01/assembly/ch-an01-red-dress-selection-idle-v02.json) · [Bằng chứng nghiệm thu](../references/quality/acceptance-criteria.md#g06-06--checklist-nghiệm-thu-ch-an01).

## 2026-12-05 · Chuẩn bị mẫu Taekwondo Selection Idle V1.1

- Đồng bộ TK-01–06 vào các mục thiết kế, kỹ thuật, checklist, roadmap, quyết định và trạng thái đã duyệt. Ghi hướng chuyển động, baseline 160 ms/frame và quyền chuẩn bị một mẫu.
- Thư mục tiếp nhận đã có sẵn tại `assets/working/ch-an01-taekwondo/generated/`. Mẫu đang chờ reference do chủ dự án cung cấp. Chuẩn hóa, ráp sheet và tích hợp được xét theo từng mốc.

## Nghiệm thu Taekwondo Selection Idle v01

- Chủ dự án nghiệm thu playback tích hợp và chốt display scale 1,10. Mẫu `CH-AN01-TAEKWONDO` v01 dùng 6 frame, 160 ms/frame, 960 ms/vòng và anchor (96, 296).
- Ghi kết quả nghiệm thu riêng cho mẫu Taekwondo. Asset được lưu ở working. Promotion và mẫu Viet Duc thuộc các phạm vi cần cấp quyền riêng. [Bằng chứng nghiệm thu](../references/quality/acceptance-criteria.md#kết-quả-taekwondo-selection-idle-v01).

## 2026-12-05 · Đồng bộ Production-first V1.0

- Ghi PF-01–PF-12 trong Decision Register và áp dụng batch được cấp quyền, smoke check và bàn giao ngắn trong AGENTS, năm skill và REF-Q02.
- Ghi lịch xác minh tại REF-Q01, các nghĩa vụ hoãn tại [Deferred QA Register](risk-register.md#deferred-qa-register) và trạng thái FEATURE COMPLETE tại Project Status. Giữ kết quả nghiệm thu lịch sử và phạm vi các gate đã ghi.

## PACK-10 · Tích hợp art production và đồng bộ bàn giao

- Batch đã duyệt sao chép 19 tệp production gồm 15 PNG và 4 manifest. SHA-256 của từng bản sao khớp working copy. 12/12 artwork nguồn khớp hash trong chỉ mục. [Art Registry](../../assets/manifests/art-registry.json).
- Smoke check Chrome headless trên Windows xác nhận 19/19 URL asset trả HTTP 200, bốn manifest nạp được, Selection và Monster Idle có chuyển động, cả ba trang phục chọn được. Luồng Victory → phong bì → thiệp → PNG 1080 × 1350 chạy khi từ chối ghi hình. Các đường dẫn thư mục working, source và reference được thử trả HTTP 404 trên localhost.
- Đồng bộ [Project Status](../project-status.md) và [Document Index](../document-index.md#tài-nguyên-art-production--pack-10). G06-06 PASS riêng cho Red Dress Selection Idle v02. Step 06A vẫn mở. Art and Design Complete và Feature Complete còn chờ các clip, biến thể và cue Battle. Giữ các nghĩa vụ Final QA theo [Deferred QA Register](risk-register.md#deferred-qa-register).

## Master 01 · Production Lock V3.0

- Chủ dự án duyệt phạm vi đồng bộ tài liệu. Ghi yêu cầu AU/SFX, CH/MON, REC/EXP, CARD và DEP vào Decision Register và các REF liên quan, cùng lịch Master 01–05.
- Giữ bằng chứng của bảy spike theo phạm vi prototype. Tài liệu production áp dụng consent khi vào game, ghi sau đồng ý và trước Opening 01, chốt sau khi thiệp mở hoàn tất. Guard 30 giây tiếp tục là thông số chẩn đoán.
- BGM chờ đầu vào. Battle còn chờ các biến thể, bản ráp và metadata cue. Công khai nội dung thiệp, artwork và nhạc chờ phê duyệt riêng. Master 02 chờ duyệt phạm vi. [Project Status](../project-status.md).

## Master 04 · Recording và thiệp V3.0

- Chủ dự án duyệt phạm vi sáu tệp, consent ở màn chào và guard tích hợp 120 giây ghi, 240 giây thực hoặc 48 MiB dữ liệu tích lũy. Controller giữ mặc định cũ cho fixture.
- Chrome headless xác nhận ghi một phiên MP4 VP9/Opus 720 × 1280, bắt đầu trước Opening 01 và chốt một lần sau khung thiệp hoàn chỉnh. Nhánh từ chối và ca mô phỏng thiếu Canvas capture đều chơi đến thiệp và tạo PNG 1080 × 1350.
- Feature Complete trong phạm vi localhost. Final QA, bộ nhớ, thời lượng an toàn và quyền công khai còn mở. [Project Status](../project-status.md) · [Deferred QA Register](risk-register.md#deferred-qa-register).

## Master 05 · Gói tĩnh và bằng chứng Final QA

- Ghi nhận chủ dự án đã nghiệm thu Master 04 và duyệt phạm vi Master 05. Thêm builder `tools/game-ui-preview/build-release.py` và dựng `dist/chimchim/` với 107 tệp.
- Kiểm tra gói tĩnh dưới đường dẫn con. Chrome headless giải mã 42 PNG, 30 manifest với 175 frame và 21 tài nguyên audio. Bản sao 93/93 asset trùng byte và 12/12 hash artwork nguồn khớp. Chạy lại 38/38 ca SPIKE-04 và 31/31 ca SPIKE-05B.
- Ghi ba nhánh consent trong [ma trận Master 05](../references/quality/acceptance-criteria.md#master-05--final-qa-bản-tĩnh). QA COMPLETE, RELEASE READY, DEPLOYED và RELEASE VERIFIED còn mở. [Project Status](../project-status.md) · [Rủi ro còn mở](risk-register.md#sau-lượt-kiểm-tra-master-05).
