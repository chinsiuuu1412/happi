# Acceptance Criteria

- Dự án **chimchim** · REF-Q01 · v0.1 nền tảng
- Trạng thái **Đã đối chiếu bằng chứng bảy spike · CH-AN01 v02 đã nghiệm thu** · Phạm vi `quality`
- Nguồn Master Prompt 00 V1.0 §§9, 16, 18–19, AUTH-06, Sprite Amendment V1.1, Master Prompt 06A V1.1 và SP01-C3
- Liên quan REF-P01, REF-P02, REF-D05, REF-T01, REF-T03, REF-T04, REF-Q02 theo [chỉ mục](../../document-index.md)

## Tiêu chí sản phẩm và kiểm chứng
Các mục runtime production dưới đây đều **NOT TESTED**. Kết quả kiểm tra mẫu SPIKE-01 nằm ở phần riêng.

| Hạng mục | Kết quả cần chứng minh | Bằng chứng |
|---|---|---|
| Gameplay | Đúng state và bảng quyết định, retry/replay, pause/resume | Ca theo REF-P02 với input, state, kết quả và amendment áp dụng |
| UI/UX | 9:16 trên mobile/desktop, control, lỗi và reduced motion | Ảnh hoặc video cùng kích thước viewport, thiết bị và thao tác |
| Artwork | Đúng nhận diện và Design Lock, nguồn nguyên trạng | Ánh xạ ảnh, phê duyệt, metadata và đối chiếu thị giác |
| Sprite | Alpha, grid, bbox, anchor, timing và không clipping | Kết quả đo và minh họa frame theo REF-T01 |
| Audio | Phát và chuyển vòng đời đúng, mute được, đồng bộ | Kiểm tra REF-T03 ở các state chính và thông số sync |
| Video | Consent, playback, MIME, tải và lỗi, fallback | File mẫu cục bộ được phép và metadata theo môi trường |
| PNG | Render riêng, đúng bố cục và kích thước mục tiêu | File xuất và đối chiếu preview, kiểm tra khi video lỗi |
| Riêng tư | Không camera/mic/chia sẻ màn hình/upload, chỉ runtime được phép vào gói public | Dấu vết quyền, kiểm tra dữ liệu, cleanup và danh sách tệp deploy |
| Hiệu năng và tương thích | Kết quả theo thiết bị, trình duyệt, lifecycle và giới hạn có đo | Số đo, phiên bản, bước tái hiện và kết quả REF-T04 |

## Severity đề xuất và điều kiện release
P0 chặn luồng cốt lõi hoặc vi phạm riêng tư. P1 ảnh hưởng lớn tới yêu cầu đã duyệt. P2 ảnh hưởng cục bộ có cách tiếp tục. P3 sai sót nhỏ. Đây là severity lỗi, tách khỏi ưu tiên công việc. Điều kiện release đề xuất gồm đối chiếu đủ phạm vi duyệt, xử lý lỗi chặn, ghi các hạn chế đã được chấp nhận, có file xuất kiểm chứng và kiểm tra gói deploy.

## Lịch xác minh production

Thực hiện [smoke check](technical-spike-plan.md#smoke-check-trong-batch) trong từng batch được duyệt. Sau FEATURE COMPLETE, đối chiếu toàn bộ tiêu chí áp dụng trong Consolidated Final QA và kiểm [nghĩa vụ hoãn](../../decisions/risk-register.md#deferred-qa-register) trước release. Giữ trạng thái thực tế của từng phép thử và phạm vi bằng chứng đã ghi.

## Gate foundation và spike
G00-01 cấu trúc, G00-02 governance, G00-03 coverage, G00-04 tham chiếu, G00-05 artwork, G00-06 riêng tư và bảo toàn nguồn, G00-07 readiness. Dùng **PASS / FAIL / LIMITED / NOT TESTED / BLOCKED** theo bằng chứng và nêu lý do. Gate spike theo REF-Q02. Mọi PASS cần kết quả quan sát được. Áp dụng kết quả SP01 và quy tắc riêng tư dưới đây. Tiêu chí runtime và release còn phải đối chiếu theo phạm vi duyệt.

## SP01-AC01–SP01-AC13 · Kết quả cuối

Tiêu chí theo AUTH-06 và Sprite Amendment V1.1. Bằng chứng từ Phase A/B/C, C2A, C2B và C3. Xem [chỉ mục mẫu](../../document-index.md) và [số đo kỹ thuật](../technical/sprite-technical-standardization-guideline.md).

| Tiêu chí | Điều kiện | Kết quả | Bằng chứng |
|---|---|---|---|
| SP01-AC01 | Kiểm kê đủ phạm vi | PASS | 12 PNG nguồn ở Pha A, sáu mẫu đại diện ở C3. |
| SP01-AC02 | Ghi kích thước và định dạng thực | PASS | Giải mã nguồn và mẫu. Ghi mode và kích thước thực trong bảng. |
| SP01-AC03 | Kiểm tra kênh alpha và transparency | PASS | Counts alpha 0, bán trong suốt và 255. Hai nền master RGB đặc. |
| SP01-AC04 | Bounding box hoặc giới hạn đo | PASS | Có bounds `A > 0` và `A ≥ 128`. Sheet nhiều pose còn giới hạn segmentation. Nền dùng bounds cảnh. |
| SP01-AC05 | Nhận diện nền và pixel thừa | PASS | Ghi vùng alpha thấp, viền quanh chân và ký hiệu/VFX ngoài chủ thể. Cảnh thực còn phải kiểm. |
| SP01-AC06 | Đánh giá mật độ pixel biểu kiến | PASS | Quan sát nguồn và thử scale ứng viên có thể tái lập. Grid chính thức còn chờ. |
| SP01-AC07 | Đánh giá palette và nhất quán thiết kế | PASS | Đo RGB đại diện và so lock định danh. FC-01 bảo toàn váy không tay. Palette production còn chờ. |
| SP01-AC08 | Xác định vấn đề có thể sửa tự động | PASS | Giải mã, hash, đo alpha/bounds và fit/scale. Threshold chỉ được dùng chẩn đoán. |
| SP01-AC09 | Xác định phần cần sửa thủ công | PASS | Đã duyệt vùng nhạy ở chân, chi tiết alpha hợp lệ và VFX rời. C2B giới hạn đúng mask. |
| SP01-AC10 | Có kế hoạch mẫu và xác minh thao tác mẫu được duyệt | PASS · phạm vi mẫu thử | Sáu v01 có thể tái lập khớp từng pixel. S02 v02 giải mã được, chỉ khác bốn pixel alpha, còn chờ nghiệm thu thị giác trước khi thay v01. |
| SP01-AC11 | Giữ source nguyên trạng | PASS | 12/12 hash nguồn khớp intake, Phase C, C3 và SP01-CLOSE. |
| SP01-AC12 | Kết luận có bằng chứng | PASS | Có metadata, số đo alpha và bbox, so sánh thị giác, hash, tái lập pixel và giới hạn phép thử. |
| SP01-AC13 | Đề xuất tham số cho SPIKE-02 | PASS · ứng viên | Có kích thước, bounds, scale, hai grid để so và mốc scene thử. Giá trị production chưa khóa. |

**Kết luận được duyệt: SPIKE-01 COMPLETE WITH DOCUMENTED LIMITATIONS.** Bộ v01 là đầu vào cho dựng cảnh tĩnh. Các nghiệm thu composition, anchor, playback, ghi hình, release và production acceptance thuộc các mốc sau. SPIKE-02 đã thực thi và được chủ dự án nghiệm thu hai cảnh tĩnh.

## Quyền riêng tư theo từng cổng

| Cổng | Trạng thái và phạm vi |
|---|---|
| G00-06A · bảo toàn nguồn | PASS trong phạm vi audit và xử lý mẫu được kiểm tra. 12/12 hash nguồn khớp. |
| G00-06B · tách nguồn riêng | PASS trên hệ thống tệp. Năm ảnh riêng ở assets/references, tách source và runtime. |
| G00-06C · deploy công khai | **DEFERRED — PRE-RELEASE** theo FR-Q05. Bắt buộc đối chiếu đầu ra deploy trước phát hành. |

Capture, consent và cleanup đã có bằng chứng prototype theo các mục recording bên dưới. Kiểm chứng network và quyền riêng tư trên đầu ra deploy vẫn **DEFERRED — PRE-RELEASE**. G00-07 đánh giá đầu vào của spike tiếp theo và ghi quyền thực thi riêng. G06-06 xác minh mẫu production sau khi mẫu được tạo.

## SPIKE-02 · Bằng chứng nghiệm thu cảnh tĩnh

Chủ dự án nghiệm thu hai bố cục và chọn raster 360 × 640 sau khi so với 180 × 320. Dùng S01–S06 v01 và đã đối chiếu ba trang phục, vùng thoại/HUD, scale, anchor thử, bóng và layer. SPIKE-03 ghi hồi quy sáu tổ hợp khớp từng pixel với mốc SPIKE-02. Hồ sơ hiện chưa có bảng kết quả riêng cho từng SP02-AC01–18. [Bàn giao và giới hạn](technical-spike-plan.md#spike-02--handoff-dựng-cảnh-tĩnh).

## SP03-AC01–SP03-AC24 · Kết quả sau khi sửa

| Tiêu chí | Kết quả | Bằng chứng |
|---|---|---|
| AC01–03 | PASS | B01 và khai báo preview. Sáu v01, PNG RGBA 280 × 80 và manifest 0.1 có bốn clip. |
| AC04–06 | PASS | B02–B06 và D20–D21. Rect, thứ tự, màu marker, dữ liệu sai và cảnh tĩnh dự phòng khi JSON lỗi. |
| AC07 | PASS | D01–D05 và D18. Chọn frame theo elapsed time. |
| AC08 | PASS | D06, D28–D29. Mốc 5 vòng ở 12 FPS và 7 vòng ở 23 FPS hiện frame 0 đúng ranh giới. |
| AC09–11 | PASS | D05, D07–D08, D19. One-shot clear, hold và duration biến thiên. |
| AC12–13 | PASS | D09–D13, D23, D30. Đổi clip, pause/resume, reset/restart và bước lùi sau hold. |
| AC14–17 | PASS trong phạm vi thử | D22, B02–B05, S07. Anchor, clipping, nearest-neighbor, scale, bóng, offset và thứ tự lớp. |
| AC18 | PASS về hồi quy kỹ thuật | Sáu tổ hợp cảnh/trang phục có 0 pixel khác so với mã SPIKE-02. Chủ dự án đã nghiệm thu thị giác fixture trong chat. |
| AC19 | PASS trong lịch sử fixture | D14–D16 và D28–D29. Cue đầu vòng đúng ranh giới, thứ tự ổn định và không trùng. |
| AC20 | PASS | D17, D19, D30. Một completion mỗi instance, kể cả khi bước lùi và resume sau hold. |
| AC21–22 | PASS | D18–D19, D24–D25, D28–D29. Callback trễ, giới hạn xử lý 32 vòng, tối đa một callback đợi và về 0 khi pause. |
| AC23–24 | PASS | 22/22 SHA-256 khớp; bằng chứng tái hiện, kiểm tra cảnh và số đo có phạm vi môi trường. |

**Bằng chứng sau sửa:** 30/30 ca Node, 43/43 ca Chrome headless, sáu tổ hợp Canvas 360 × 640 khớp từng pixel. Phép kiểm bổ sung trong Node xác nhận 6.000 ranh giới vòng ở dải 1–60 FPS, gồm frame cuối ngay trước ranh giới, frame 0 tại ranh giới và đúng một cue đầu vòng. Phép đo trước sửa ghi nhận khoảng 60 FPS trong 10 giây mỗi cảnh ở Chrome headless trên Windows. Chủ dự án báo kiểm thử SPIKE-03 thành công trên điện thoại thật và các thông số animation production ổn định trong lần thử. Model máy, hệ điều hành, trình duyệt, asset, clip và giá trị dùng chưa được ghi. Chuyển tab thật và API đăng ký event chưa xác minh. Kết luận production và tương thích đa thiết bị cần bằng chứng theo phạm vi tương ứng. **Trạng thái: SPIKE-03 COMPLETE WITH DOCUMENTED LIMITATIONS. Chủ dự án đã nghiệm thu thị giác fixture.**

## SPIKE-04 · Kết quả nghiệm thu

| Tiêu chí | Kết quả | Bằng chứng |
|---|---|---|
| SP04-AC01–08 | PASS | State là nguồn quyết định duy nhất. Từ chối chuyển sai, nhận input hợp lệ đầu tiên, khóa input sau xử lý, timeout không ghi đè. Node và Chrome headless xác minh countdown bắt đầu sau reveal, dùng active time và mốc 10.000 ms loại trừ đáp án. |
| SP04-AC09–15 | PASS | Subscriber nhận cue và completion từ playback thật với ID phiên, round, resolution và playback đúng. Event trùng, vòng cũ, lượt phát cũ hoặc phiên cũ không chốt thêm outcome. |
| SP04-AC16–17 | PASS | Thử thiếu cue, thiếu completion, lỗi tải/phát và gián đoạn. Khi thiếu cả cue lẫn completion, watchdog 1.000 ms active time giải phóng vòng. Event muộn sau fallback không chốt lại. |
| SP04-AC18–19 | PASS | Pause ở animation 79 ms giữ nguyên frame và active time. Resume rồi tiến 1 ms phát cue một lần. Countdown và watchdog loại trừ khoảng pause. |
| SP04-AC20 | LIMITED | Chrome headless xác minh handler với visibilitychange mô phỏng, giữ thời gian còn lại và yêu cầu Resume. Chuyển target headless không đổi document.visibilityState. Chuyển tab thật NOT TESTED. |
| SP04-AC21–22 | PASS trong phạm vi mô phỏng | Audio cue theo đúng phiên/vòng, chống trùng, hỗ trợ mute/pause/resume, vô hiệu hóa cue lỗi thời. Audio không khả dụng không chặn tiến vòng. Phát âm thật và đồng bộ nghe–nhìn NOT TESTED. |
| SP04-AC23–24 | PASS | Reset trong countdown, animation hoặc pause cô lập phiên cũ. Retry tạo phiên mới. Terminal từ chối cập nhật outcome tiếp theo. |
| SP04-AC25–26 | PASS | SPIKE-03 chạy lại đạt 30/30. Hồi quy Canvas có 0 pixel khác ở sáu tổ hợp. 27/27 SHA-256 khớp trước/sau. Preview trả HTTP 200 cho 14 route được duyệt và 404 cho tám route ngoài phạm vi đã thử. |
| SP04-AC27–28 | PASS | 38/38 ca tất định trong Node và Chrome headless. Có kiểm thử trình duyệt cho Canvas, subscription, fallback và vòng render. Môi trường và giới hạn được ghi kèm kết quả. |

Chạy bộ tất định bằng `node spikes/spike-04-state-synchronization/tests.js` hoặc nút **Chạy kiểm thử** trong [prototype](../../../spikes/spike-04-state-synchronization/index.html).

**G06-04 PASS trong phạm vi prototype.** Chủ dự án xác nhận nghiệm thu thành công trong chat. **SPIKE-04 COMPLETE WITH DOCUMENTED LIMITATIONS.** Xác nhận nghiệm thu bao quát prototype. Hồ sơ chưa có kết quả riêng cho chuyển tab thật, âm thanh thật hoặc tương thích production.

## SPIKE-05A · Kết quả nghiệm thu

| Tiêu chí | Kết quả | Bằng chứng |
|---|---|---|
| SP05A-AC01–05 | PASS | S01–S06 v01 và cả sáu tổ hợp tĩnh khớp SPIKE-04. Video giải mã 720 × 1280, 9:16 và marker chuyển động. Chỉ lớp hình game đi vào Canvas ghi. REC và controls ở ngoài. |
| SP05A-AC06–09 | PASS | Tạo tone Web Audio thực, ghép đúng một game audio track với một Canvas video track. Preview giải mã được tín hiệu âm thanh từ Blob trong Chrome và Edge headless. |
| SP05A-AC10–11 | PASS trong phạm vi thử | Chrome ghi đủ ba tone khi bật âm, im lặng khi mute từ đầu và mất đúng tone thứ hai khi mute giữa chừng. Hình vẫn có ba marker. Đã đối chiếu thứ tự, chưa đo độ lệch A/V chính xác hoặc âm ra loa vật lý. |
| SP05A-AC12–17 | PASS | Theo dõi capability, khởi tạo, start/stop, chunk cuối, Blob, header container, phần mở rộng và phát/tạm dừng. Chrome thử 5/10 giây và dừng thủ công khoảng 4,60 giây. Chrome phát được MP4 và WebM có audio. Edge xác minh MP4 VP9/Opus. |
| SP05A-AC18 | PASS trên Edge · LIMITED trên Chrome headless | Edge lưu MP4 trên đĩa, header và số byte khớp Blob. Hai tệp thử được xóa sau đối chiếu SHA-256. Chrome headless ghi nhận yêu cầu với tên .mp4 nhưng hủy trước khi lưu. |
| SP05A-AC19–24 | PASS trong phạm vi thử | Chưa đồng ý hoặc từ chối thì không tạo recorder, chunk hay output. Cảnh vẫn dùng được. Media chỉ đến từ Canvas và tone tổng hợp. Preview localhost phục vụ 12 route đã duyệt, tám route ngoài phạm vi trả 404. Ca mô phỏng API/MIME thiếu, recorder lỗi, Blob rỗng và preview lỗi xác nhận fallback. |
| SP05A-AC25–28 | PASS trong phạm vi thử | Nhiều lượt ghi xác nhận dừng track, giải phóng chunk, bỏ preview và thu hồi Object URL. 23/23 ca tất định đạt trong Node, Chrome và Edge. 33/33 SHA-256 khớp trước/sau. Xem [số đo và ma trận MIME](../technical/audio-recording-export-guideline.md#bằng-chứng-ghi-thử-spike-05a). |

Chạy bộ tất định bằng `node spikes/spike-05a-recording-feasibility/tests.js` hoặc nút **Chạy kiểm thử tất định** trong [prototype](../../../spikes/spike-05a-recording-feasibility/index.html). Chủ dự án xác nhận nghiệm thu thành công trong chat. **SPIKE-05A COMPLETE WITH DOCUMENTED LIMITATIONS.** **G06-05 có bằng chứng khả thi ban đầu.** Vòng đời đầy đủ, recording mobile, kiểm chứng release và ca 30 giây vẫn NOT TESTED. SP04-AC20 giữ LIMITED.

## SPIKE-05B · Bằng chứng nghiệm thu vòng đời

**COMPLETE WITH DOCUMENTED LIMITATIONS**, chủ dự án đã nghiệm thu. Hồ sơ ghi 31/31 ca tất định, giữ một phiên ghi xuyên defeat, retry, Selection và victory, có audio game, preview phát được, đúng một lần finalization và cleanup. Edge headless đã lưu MP4 và thử guard 30 giây. Mốc 39/39 SHA-256 là kết quả lịch sử. SP05B-AC15 giữ LIMITED. Phạm vi SP05B-AC01–40 trong prompt chưa có bảng kết quả đối chiếu riêng cho mọi ID. [Trạng thái dự án](../../project-status.md) · [Bằng chứng media](../technical/audio-recording-export-guideline.md#vòng-đời-spike-05b-và-tương-thích-spike-06).

## SPIKE-06 · Kiểm chứng tương thích

**SPIKE-06 COMPLETE WITH DOCUMENTED LIMITATIONS. G06-05 PASS trong phạm vi prototype đã nghiệm thu.** Chủ dự án nghiệm thu iOS Safari và miễn Android Chrome cho spike. Chủ dự án chưa nêu phiên bản hoặc chi tiết từng ca iOS. Chrome có giao diện Windows đã chuyển tab thật trên 05B và giữ countdown, active clock, recording ID và pause. SP04-AC20 và SP05B-AC15 vẫn LIMITED vì thiếu các ca visibility riêng đã ghi nhận.

| SP06-AC | Kết quả và phạm vi |
|---|---|
| 01–06 | PASS 01–04, 06. Baseline, canvas, cảnh và phân loại môi trường có bằng chứng. LIMITED 05, viewport đạt, keyboard/touch còn thiếu. |
| 07–14 | PASS 07, 09, 11, 13, 14. LIMITED 10, 12 do thiếu Resume trong ca đang ghi và chuyển tab. AC08 có nghiệm thu tổng thể iOS Safari từ chủ dự án, thiếu chi tiết ca backgrounding. Android Chrome NOT TESTED, miễn nghiệm thu cho spike. |
| 15–22 | PASS 15–17, 20–22 trong ca prototype đã ghi và phát. LIMITED 18–19, Chrome headless local save và master mute của đợt 06 còn mở. |
| 23–29 | PASS 23–29 trong phạm vi prototype đã thử. AC26 được nâng từ LIMITED sau khi Chrome headless 158.0.8127.108 tái kiểm guard 30 giây. Các giới hạn RAM và thời lượng production vẫn mở. |
| 30–36 | PASS 30–33, 35–36 cho consent, quyền riêng tư cục bộ, fallback, PNG, bảo toàn và ma trận. LIMITED 34, keyboard/touch/reduced motion còn mở. |

Báo cáo thực thi ban đầu xác minh 46/46 hash trước và sau. Final review đối chiếu độc lập 12/12 artwork nguồn với chỉ mục. Đợt sửa đã được duyệt riêng cho mã prototype và tài liệu, nên kết quả 46/46 lịch sử chỉ áp dụng cho đợt thực thi trước khi sửa. [Môi trường và hiệu năng](../technical/performance-compatibility-guideline.md) · [Media và fallback](../technical/audio-recording-export-guideline.md) · [Sổ rủi ro](../../decisions/risk-register.md).

### Tái kiểm SP06-D01 và SP06-D02 sau sửa

- **SP06-D01:** Chrome headless 158.0.8127.108 xác nhận native start ở 538 ms khi cố ý trì hoãn audio và vào arena ngay sau consent, và ở 56 ms khi audio đã sẵn sàng. Hai ca có MP4 VP9/Opus 720 × 1280 phát được, dài 6,216 và 5,445 giây, đều finalize đúng một lần và giải phóng track. Kiểm thử bổ sung qua Node xác nhận chờ chuẩn bị bất đồng bộ, timeout và reset không khởi động recorder cũ. Timeout native từng thấy trên Chrome headless 158.0.8127.37 khi AudioContext đã chạy vẫn chưa xác định nguyên nhân.
- **SP06-D02:** Hai ca victory trên Chrome headless 158.0.8127.108 đồng thời có tiêu đề kết thúc, stage AFTER và PREVIEW_READY. Ca từ chối vẫn tạo PNG 1080 × 1350 với recording log rỗng. 122/122 ca tất định hiện có đạt sau sửa, 12/12 hash artwork nguồn khớp chỉ mục.
- **SP06-AC26:** Chrome headless 158.0.8127.108 tự dừng ở 30.003 ms media, đúng một lần. MP4 một phần phát được, metadata 30,511 giây và 7.187.633 byte. Hai track kết thúc, chunk chờ, listener và timer về 0. Metadata file và thời điểm kích hoạt guard được đo riêng.
- **SP06-D01 · Tái kiểm đóng lỗi:** Chrome headless 158.0.8127.108 đạt 12/12, 0 timeout trong giới hạn 2.000 ms. Sáu ca audio đã sẵn sàng nhận native start trong 54–69 ms. Sáu ca trì hoãn audio và vào arena ngay sau consent nhận native start trong 358–527 ms. Mỗi ca ghi MP4 VP9/Opus 720 × 1280 phát được, dừng đúng một lần và giải phóng cả hai track. Bộ tất định SPIKE-05B đạt lại 31/31.

## G06-06 · Checklist nghiệm thu CH-AN01

Ba mốc nghiệm thu được áp dụng theo thứ tự sau:

1. **Duyệt reference sheet:** Chủ dự án kiểm pose và điểm tiếp đất theo ART-C01, váy không tay, nụ cười xuyên sáu frame và biên độ chuyển động đã duyệt.
2. **Kiểm mẫu tích hợp:** Kiểm các chỉnh sửa lỗi kỹ thuật, hàng ngang 6 × 1 theo thứ tự F01–F06, PNG/manifest, alpha, rect, anchor và playback trong cảnh Selection. Ghi riêng số đo và kết quả.
3. **Nghiệm thu G06-06:** Chủ dự án nghiệm thu thị giác mẫu tích hợp sau khi có kết quả kỹ thuật. Xác nhận quy trình có thể lặp lại trước khi xin quyền nhân rộng.

Khi kiểm mẫu tích hợp, kiểm nhận diện Red Dress không tay theo ART-C01/C02, SHA-256 nguồn, PNG/JSON tương ứng, rect và alpha từng frame, bounds và anchor nhất quán. Kiểm ứng viên 192 × 320, 6 frame, 8 FPS và ranh giới loop danh nghĩa 750 ms trên cảnh Character Selection 360 × 640. Kiểm không clipping, nhảy anchor hoặc lấn UI, giữ bóng và VFX độc lập. Ghi sai khác và thông số đo thực. Chủ dự án nghiệm thu thị giác, sau đó xác nhận quy trình có thể lặp lại trước khi nhân rộng. [Baseline](../design/animation-guideline.md#danh-mục-và-nguồn) · [Điều kiện cấp quyền](technical-spike-plan.md#final-technical-review-và-ủy-quyền-mẫu-ch-an01).

### Kết quả CH-AN01 v02

**G06-06 PASS trong phạm vi mẫu CH-AN01.** Chủ dự án đã duyệt reference sheet, nghiệm thu sáu frame chuẩn hóa và chốt thị giác mẫu tích hợp v02. V02 giữ một hàng 6 × 1, cell 192 × 320, sheet 1152 × 320, anchor (96, 304), scale 0,94 và vòng lặp 960 ms ở 160 ms/frame. Kiểm kỹ thuật xác nhận 6/6 rect khớp từng byte RGBA, 959 ms còn F06 và 960 ms trở về F01. Chrome headless 158.0.8127.108 xác minh playback, Pause/Resume và điểm neo (180, 480) trong cảnh Selection 360 × 640. Đây là bằng chứng cho mẫu đã chốt.

- [Sheet v02](../../../assets/working/ch-an01/assembly/ch-an01-red-dress-selection-idle-v02.png) · SHA-256 `d4cadaf553f50107cabc5453d7f37c5572714a5b0ccc2dc7abe0526c140077b3`
- [Manifest v02](../../../assets/working/ch-an01/assembly/ch-an01-red-dress-selection-idle-v02.json) · SHA-256 `42999ac79b8569f45cf173c7d3a68d3a244958c4068aed09d3828eae8443d5ba`

Việc nhân rộng production và đóng Step 06A tiếp tục cần phê duyệt riêng.

## Checklist mẫu Taekwondo Selection Idle

**PASS · trong phạm vi mẫu Taekwondo Selection Idle v01.** Chủ dự án đã nghiệm thu reference, sáu frame chuẩn hóa và playback tích hợp theo các mốc riêng.

1. **Reference:** Giải mã theo định dạng thực, kiểm alpha thật và đủ sáu hình tách biệt theo F01–F06. So nhận diện, nụ cười, dobok, cổ V, đai và chân trần với ART-C03. Kiểm nhịp thở và chuyển động tay áo, đầu đai. Chủ dự án duyệt reference trước chuẩn hóa.
2. **Frame và assembly:** Ghi kích thước, rect, alpha, bounds, padding và anchor số theo điểm tiếp đất. Kiểm clipping, độ ổn định của chân, thứ tự F01–F06, manifest tương thích và 6/6 rect khớp từng byte RGBA với frame chuẩn hóa đã duyệt. Đối chiếu SHA-256 artwork nguồn và Red Dress v02.
3. **Playback:** Với baseline 160 ms/frame, kiểm 959 ms ở F06 và 960 ms trở về F01. Kiểm Pause/Resume, bước frame, restart và một render loop. So với S02 v01 trong cảnh Dormitory 360 × 640, kiểm vùng UI, bóng/VFX độc lập và regression preview Red Dress. Chủ dự án nghiệm thu thị giác riêng sau khi có bằng chứng kỹ thuật.

### Kết quả Taekwondo Selection Idle v01

Chủ dự án xác nhận nghiệm thu playback và chốt display scale **1,10** trên cảnh Dormitory **360 × 640**. Mẫu `CH-AN01-TAEKWONDO` có 6 frame **192 × 320**, sheet RGBA **1152 × 320** bố cục **6 × 1**, anchor frame **(96, 296)** và anchor cảnh **(180, 480)**. Loop dùng **160 ms/frame**, **6,25 FPS cấu hình** và **960 ms/vòng**.

- Kiểm lắp ráp khớp từng byte RGBA ở 6/6 rect. Kiểm thời gian đạt 1.921/1.921 mốc nguyên từ 0 đến 1.920 ms, gồm 959 ms ở F06 và 960 ms trở về F01.
- Chrome headless 158.0.8127.108 xác minh ba vòng đầy đủ, Pause/Resume, bước frame và restart. Lõi Taekwondo hiển thị cao 269 px, so với 271 px của S02 v01, và cùng chạm đường y=480. Kiểm vùng UI-safe và hồi quy 6/6 cảnh Red Dress v02 đạt. Đợt tích hợp ghi 44/44 SHA-256 khớp.
- [Sheet working v01](../../../assets/working/ch-an01-taekwondo/assembly/ch-an01-taekwondo-selection-idle-v01.png) · SHA-256 `5d83503d73f4ee712e12e90efb11faacadea79a933f43e97f9f0e94cd18b27f0`
- [Manifest working v01](../../../assets/working/ch-an01-taekwondo/assembly/ch-an01-taekwondo-selection-idle-v01.json) · SHA-256 `a6c880010fb5d629f285fe980ba4886e1182aeaca6666f930555693a646e12e4`

## Master 05 · Final QA bản tĩnh

Môi trường đợt này là Windows, Chrome headless 158.0.8127.108, Node 26.13.1 và máy chủ HTTP tĩnh trên loopback. Bản release candidate dùng Canvas 360 × 640. Các ca trình duyệt dưới đây chạy ở đường dẫn con `/chimchim/`.

| Phạm vi | Kết quả | Bằng chứng và giới hạn |
|---|---|---|
| Gói tĩnh và asset | PASS | 107 tệp, 12.361.311 byte. 93/93 bản sao khớp nguồn, 42/42 PNG giải mã, 30/30 manifest hợp lệ, 175/175 frame nằm trong rect hợp lệ, 0 frame rỗng, 0 frame chạm mép cell trong phép quét. 21/21 tệp audio giải mã. Phạm vi playback và đối chiếu pixel theo từng hoạt ảnh còn chờ. |
| Gameplay và đồng bộ | LIMITED | Chạy lại SPIKE-04 38/38 và SPIKE-05B 31/31. Trên bản tĩnh đã chọn và đổi nhanh ba trang phục, xác nhận câu sai kèm click lặp xuống 4/3 HP, câu phụ sai và counter xuống 3/2, timeout xuống 2/2, tạm dừng giữ 2/2, thua và retry phục hồi 5/3. Ca thắng đi từ Opening tới thiệp và Export. Ca clock nhanh dùng đồng hồ kiểm thử. Hồi quy đầy đủ, biên thời hạn trên UI production, thoát về Selection, replay và reset còn chờ. |
| Animation và VFX | LIMITED | Kiểm đường dẫn, manifest, cue và diễn tiến các cảnh đã chạy. Còn kiểm playback và cue theo từng clip, độ khớp cảnh, hủy hiệu ứng lỗi thời, Green Magic và hồi quy reduced motion. |
| Recording | LIMITED | Đồng ý ghi tạo một phiên trước Opening 01 với hai track video/audio. Video MP4 VP9/Opus 720 × 1280 phát được, metadata 14,279 giây, Blob 3.800.488 byte. Dừng đúng một lần, hai track kết thúc. Khung Canvas ghi nhận nội dung các cảnh và chữ ký ở cuối. Cần kiểm nghe tiếng trong file, đối chiếu khung thiệp trong video và kiểm vòng đời qua retry, stop/xóa, lỗi recorder, visibility/Resume trên thiết bị thật. |
| Consent, PNG và privacy | LIMITED | Từ chối và mô phỏng thiếu Canvas capture đều gọi capture 0 lần, không có video và vẫn tạo PNG 1080 × 1350. Gói tĩnh loại cây reference, source, working, docs và spikes. Lượt ghi thử chỉ thấy tài nguyên cùng origin, gồm một lượt hỏi favicon ở gốc. Cần tương tác tải/lưu thực và kiểm privacy trên URL triển khai. |
| Audio và xuất media | LIMITED | Giải mã BGM và 20 WAV. Instrumentation thấy master gain về 0 rồi về 1 trong ca ghi. Còn kiểm mix nghe được, vòng lặp và vị trí BGM trên các nhánh chuyển cảnh, đồng bộ A/V, tải tệp video/PNG và mở lại file đã lưu. Nghĩa vụ Chrome headless download vẫn mở. |
| Responsive và accessibility | LIMITED | Profile giả lập 390 × 844 và 844 × 390 giữ kích thước trang trong viewport tại cảnh đã thử. Canvas CSS lần lượt 390 × 693 và 219 × 390. Phím Enter kích hoạt nút consent đã focus và thao tác hoàn tất reveal giữ đúng cảnh. Còn kiểm touch, safe areas, focus toàn luồng, countdown, card scrolling và thiết bị thật. |
| FPS và tài nguyên | LIMITED | Ở Selection, khoảng 2,2 giây lấy mẫu callback cho 59,55 FPS/p95 16,8 ms khi ghi và 60,00 FPS/p95 16,7 ms khi từ chối ghi. Mẫu ngắn, reduced motion, Chrome headless. Chưa đo RAM encoder, guard dưới tải dài, mobile hoặc thời lượng ghi an toàn. |
| Môi trường mục tiêu | NOT TESTED ở Master 05 | iPhone Safari thật, Chrome/Edge desktop có giao diện và Android Chrome. Kết quả Safari prototype và miễn Android riêng SPIKE-06 giữ hiệu lực lịch sử. |
| Toàn vẹn nguồn | PASS | SHA-256 12/12 artwork nguồn khớp chỉ mục. Giữ kết quả G06-06 riêng cho mẫu Red Dress v02. |

Chủ dự án kiểm trên iPhone Safari thật và Chrome/Edge desktop với cùng bản build qua phương án truy cập được duyệt. Đi một lượt từ consent đến thiệp có ghi, chuyển nền rồi bấm Resume khi quay lại, nghe video, tải và mở lại video/PNG. Lặp nhánh từ chối để kiểm game và tải PNG. Ghi thiết bị, phiên bản trình duyệt, kết quả và lỗi quan sát. Android Chrome là mục tiêu phụ còn mở.
