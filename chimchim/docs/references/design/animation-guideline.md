# Animation Guideline

- Dự án **chimchim** · REF-D06 · v0.1 nền tảng
- Trạng thái **INCOMPLETE** · Phạm vi `design`
- Nguồn Master Prompt 00 V1.0 §§9, 11.4–11.5, 13, AUTH-02/03/04, Animation Production Amendment V1.2 và baseline được xác nhận trong Final Technical Review V1.0.
- Liên quan REF-P02, REF-D02, REF-D03, REF-D04, REF-D05, REF-T01 theo [chỉ mục](../../document-index.md)

## Danh mục và nguồn
| Nhóm | Phạm vi đã biết | Cần xác nhận |
|---|---|---|
| CH-AN01–CH-AN09 | Animation CHAR-01 và hình theo từng costume. Red Dress Character Selection Idle là animation production đầu tiên | Tên ID theo REF-T01 §12, source sheet theo chỉ mục. Kiểm pose, transition và timing trên clip thật |
| MON-AN01–MON-AN07 | Animation MON-01 dựa vào bộ expression và pose đã duyệt | Tên ID theo REF-T01 §12. Kiểm ánh xạ biểu cảm và pose theo scene, state và cue thật |
| ENV-01/ENV-02 | Rèm và hạt sáng ENV-01. Mây và cây ENV-02, không particle môi trường | Asset theo layer, loop, điểm kích hoạt và thông số |

Baseline đã duyệt để lập kế hoạch: **idle 8 FPS, reaction 10 FPS, arcade action 12 FPS**. Cell ứng viên **Character Selection 192 × 320, Character Battle 192 × 192, Monster Battle 224 × 224**. **CH-AN01 — Red Dress Selection Idle** là mẫu chính thức đầu tiên, với **6 frame ứng viên, 8 FPS, 125 ms/frame nếu đều và loop danh nghĩa 750 ms**. Dùng ART-C01/C02 và S01 v01 để đối chiếu. Vai trò C05/C06 theo FC-01.

**CH-AN01 Animation Design Amendment V1.0 · IDLE-01–05.** Idle thở nhẹ, tập trung ở vai và thân trên. Chỉ cho ngọn tóc và gấu váy chuyển động rất ít. Giữ nụ cười, biểu cảm, pose ART-C01 và điểm tiếp đất xuyên sáu frame, không chớp mắt, nói hoặc dịch chuyển toàn thân. Thử trước ở 8 FPS, 125 ms/frame và loop danh nghĩa 750 ms.

| Frame ứng viên | Storyboard |
|---|---|
| F01 | Pose trung tính chính theo ART-C01. |
| F02 | Vai và thân trên bắt đầu chuyển nhẹ. |
| F03 | Giữa nhịp thở, ngọn tóc và gấu váy chuyển động rất ít. |
| F04 | Đỉnh nhẹ của nhịp thở. |
| F05 | Trở dần về pose trung tính. |
| F06 | Chuyển tiếp về F01 ở vòng kế tiếp. |

Đối chiếu storyboard với artwork thật và xin duyệt trước khi thay đổi đáng kể.

### Taekwondo Selection Idle

Biến thể Taekwondo thuộc nhóm CH-AN01. TK-01–04 áp dụng nhịp thở nhẹ như Red Dress v02, tập trung ở vai và thân trên. Ngọn tóc, tay áo và đầu đai chỉ chuyển động rất nhẹ. Giữ pose ART-C03, nụ cười và bàn chân cố định. Giữ bóng và VFX độc lập. Baseline khởi đầu là sáu frame đều ở 160 ms/frame, tương đương 6,25 FPS và loop danh nghĩa 960 ms.

| Frame | Storyboard |
|---|---|
| F01 | Pose trung tính theo ART-C03. |
| F02 | Vai và thân trên bắt đầu chuyển nhẹ. |
| F03 | Ngọn tóc, tay áo và đầu đai phản ứng rất nhẹ. |
| F04 | Đỉnh nhẹ của nhịp thở. |
| F05 | Trở về pose trung tính. |
| F06 | Chuyển tiếp liền mạch về F01. |

Theo TK-05, tiếp nhận một reference sheet sáu frame trước khi xét sửa từng frame. Chủ dự án duyệt reference, sau đó duyệt frame chuẩn hóa và nghiệm thu playback tích hợp theo từng mốc. [Checklist Taekwondo](../quality/acceptance-criteria.md#checklist-mẫu-taekwondo-selection-idle).

## Quy tắc và kế hoạch nghiệm thu
Giữ pose, identity và biến thể costume theo artwork duyệt. Giữ bóng và VFX độc lập, dùng anchor ground-relative theo REF-T01. Ưu tiên Costume Change bằng code và VFX độc lập. Monster Floating do renderer điều khiển. **PROPOSED.** Với mỗi state đã duyệt, ghi animation ID, costume/scene, điều kiện vào/ra, loop/one-shot nếu có, cue và ứng xử reduced motion. Kiểm tra cue phát theo chuyển trạng thái và yếu tố reduced motion giữ phản hồi cần cho người chơi.

**IDLE-08:** Chủ dự án duyệt reference sheet trước. Sau đó mới xem kết quả chuẩn hóa, ráp sheet, manifest và playback của mẫu tích hợp. Nghiệm thu mẫu chính thức thuộc G06-06. [Checklist nghiệm thu](../quality/acceptance-criteria.md#g06-06--checklist-nghiệm-thu-ch-an01).

### Master 01 V3.0 · CH-01–08

Dùng các clip arcade đã tạo. CH-AN04 là clip arcade chân trước, CH-AN05 là clip arcade chân sau và CH-AN06 là jumping finisher. Chọn theo ba lần giảm HP Monster thành công, tương ứng 3 → 2, 2 → 1 và 1 → 0 trong luồng HP hiện có. Renderer điều khiển Chi Mai tiến về phía Monster, chơi clip rồi trở về vị trí Battle ban đầu. Dùng metadata để đồng bộ Monster reaction, VFX pixel nhỏ và SFX. Giữ camera cố định, chỉ cân nhắc feedback rất nhẹ. State machine tiếp tục quyết định HP và kết quả.

Hoàn thành các biến thể Battle/Reaction bắt buộc trước Feature Complete. Sáu bản ráp Red Dress CH-AN04–09 đang ở working với cue rỗng. Xác nhận bản ráp, metadata và completion khi tích hợp Master 02.

## Quyết định chờ
Kích thước cuối, số frame thực, tọa độ anchor, palette, timing, cue và reduced motion production chờ bằng chứng mẫu hoặc luồng áp dụng. AP-10 tách renderer prototype và nghiệm thu mẫu G06-06. Định nghĩa nguyên văn từng AP-01–AP-09 chờ đối chiếu Animation Production Specification V1.0.
