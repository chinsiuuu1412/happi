# SPRITE TECHNICAL STANDARDIZATION GUIDELINE

## 0. Document Information

- ID: REF-T01
- Dự án: chimchim · Interactive Birthday Card
- Document: sprite-technical-standardization-guideline.md
- Phiên bản: V1.1, bổ sung baseline đã đối chiếu từ Animation Production Amendment V1.2 và Final Technical Review V1.0. Định nghĩa nguyên văn theo từng AP-01–AP-09 chờ nguồn đối chiếu.
- Production Stage: Step 06A
- Design Brief: APPROVED
- Technical Status: PENDING VERIFICATION
- Language: Vietnamese
- Scope: Technical Asset Standardization, Rendering, Animation and Recording Prototype

---

## 1. Mục tiêu

Tài liệu quy định quy trình chuẩn hóa các tài nguyên đồ họa đã được phê duyệt thành game asset có khả năng sử dụng trong môi trường web.

Các mục tiêu chính:

- Bảo toàn toàn bộ Character Design Lock.
- Bảo toàn Monster Design Lock.
- Bảo toàn Environment Design Lock.
- Chuẩn hóa pixel grid và palette.
- Chuẩn hóa frame cell, bounding box và anchor point.
- Xây dựng renderer thử nghiệm.
- Kiểm chứng khả năng tích hợp sprite.
- Kiểm chứng khả năng ghi hình và âm thanh.
- Hạn chế việc phải sản xuất lại asset hàng loạt.
- Đảm bảo khả năng hiển thị trên mobile và desktop.

---

## 2. Reference Documents

Các nguồn yêu cầu chính:

- User Workflow Guideline V1.0.
- Gameplay Quiz 01–05.
- Character Design Brief V1.0.
- Character Base Approved V1.0.
- Character Model Sheet Approved V1.0.
- Costume Variation Design Locks.
- Combat Pose Model Sheet.
- Dormitory Environment Design Brief V1.0.
- VinUni Environment Design Brief V1.0.
- Monster Design Brief V1.0.
- Monster Base Approved V1.0.
- Monster Turnaround Model Sheet.
- Monster Expression Sheet.
- Monster Pose Sheet.
- Sprite Technical Design Brief ST-01 đến ST-30.

Các artwork đã được người dùng phê duyệt là nguồn tham chiếu chính về nhận diện đồ họa.

Các tên trên là tên logic của nguồn. Dùng [chỉ mục](../../document-index.md) cho đường dẫn thực, vai trò và metadata. Một số bản quiz và ánh xạ ID lịch sử còn thiếu.

---

## 3. Scope

### 3.1. In Scope

- Asset audit.
- Kiểm tra PNG và alpha channel.
- Kiểm tra kích thước và bounding box.
- Pixel grid standardization.
- Palette standardization.
- Sprite frame standardization.
- Anchor point standardization.
- Animation manifest specification.
- Canvas 2D rendering prototype.
- Scene composition test.
- Animation playback test.
- State synchronization test.
- Audio and recording technical spike.
- Mobile and desktop compatibility test.

### 3.2. Out of Scope

- Thiết kế lại nhân vật.
- Thiết kế lại quái vật.
- Thiết kế lại môi trường.
- Thay đổi nội dung gameplay.
- Thay đổi câu hỏi hoặc luật tính HP.
- Hoàn thiện toàn bộ game.
- Sản xuất hàng loạt sprite trước khi technical gate được phê duyệt.
- Triển khai backend không có trong phạm vi dự án.
- Upload bản ghi video lên server.

---

## 4. Production Principles

AUTH-06 xác định nội dung theo từng ID. Các mục sau giữ chi tiết triển khai của ST V1.0 và cập nhật điều khoản V1.1.

| ID | Hướng kỹ thuật đã duyệt |
|---|---|
| ST-01 | Dùng Pixelorama làm công cụ chính, GIMP khi cần. |
| ST-02 | Dùng JavaScript Canvas 2D làm renderer thử đầu tiên. Chọn framework production sau kiểm chứng. |
| ST-03 | Thử canvas logic 360 × 640 trước khi khóa. |
| ST-04 | Dùng mật độ pixel trung bình, ưu tiên giữ nhận diện. |
| ST-05 | Dùng nearest-neighbor và kiểm chứng integer scaling. |
| ST-06 | Tách palette theo nhóm asset và giữ màu nhận diện. |
| ST-07 | Giữ artwork nguồn nguyên trạng. Tạo bản production riêng. |
| ST-08 | AI có thể hỗ trợ reference frame. Chuẩn hóa và hiệu chỉnh bằng công cụ đồ họa. |
| ST-09 | Mẫu production chính thức đầu tiên là Red Dress Character Selection Idle. |
| ST-10 | Hoàn thiện pipeline mẫu Red Dress trước hai costume còn lại. |
| ST-11 | Khảo sát frame cell và khóa sau khi đo bounding box. |
| ST-12 | Dùng anchor ground-relative nhất quán. Quản lý offset bằng metadata. |
| ST-13 | Dùng PNG sprite sheet và JSON animation manifest. |
| ST-14 | Render bóng và VFX độc lập. |
| ST-15 | Chọn frame count theo kết quả thử từng animation. |
| ST-16 | Sửa sai khác trên bản production theo nguồn đã duyệt và giữ thiết kế nhân vật. |
| ST-17 | Thử sprite animation khoảng 8–12 FPS và điều chỉnh theo animation. |
| ST-18 | Mục tiêu render 60 FPS, cần thử trên thiết bị yếu hơn. |
| ST-19 | Monster Floating Idle dùng chuyển động do code điều khiển kết hợp sprite biểu cảm. |
| ST-20 | Animation môi trường kết hợp sprite layer và code. |
| ST-21 | Pixel dissolve dùng hệ hạt cách điệu độc lập. |
| ST-22 | State machine quyết định gameplay. Animation cung cấp cue hình và sự kiện hoàn tất. |
| ST-23 | Reduced motion giảm hiệu ứng trang trí và camera shake, giữ kết quả gameplay. |
| ST-24 | AI hỗ trợ reference và công cụ xử lý. Chủ dự án duyệt và thực hiện chỉnh pixel cần thiết. |
| ST-25 | Audit toàn bộ artwork đã duyệt trước sản xuất hàng loạt. |
| ST-26 | Dựng thử nền, cả ba costume và monster ở kích thước gameplay ứng viên. |
| ST-27 | Thử recording sớm bằng renderer prototype. |
| ST-28 | Sửa transparency trên bản production, giữ thiết kế đã duyệt. |
| ST-29 | Duyệt từng mẫu animation trước khi sản xuất hàng loạt. |
| ST-30 | AI phân tích và đề xuất, chờ duyệt trước khi thay đổi tệp. Các thao tác Git thuộc chủ dự án. |

---

## 5. Source Asset Preservation

### 5.1. Source Assets

Source assets là các artwork đã được phê duyệt.

Không được:

- Ghi đè.
- Resize trực tiếp.
- Thay đổi palette trực tiếp.
- Xóa layer hoặc chi tiết.
- Tự động thay thế bằng artwork mới.

### 5.2. Production Assets

Production assets là các bản sao đã qua xử lý kỹ thuật.

Cho phép thực hiện sau khi được phê duyệt:

- Crop.
- Alpha cleanup.
- Pixel cleanup.
- Palette correction.
- Bounding-box adjustment.
- Frame alignment.
- Pixel-grid normalization.
- Asset separation.
- Sprite-sheet assembly.

Mọi production asset phải có khả năng truy xuất về source asset tương ứng.

---

## 6. Resolution Specification

| Parameter | Target | Status |
|---|---|---|
| Game Aspect Ratio | 9:16 | Approved |
| Logical Canvas | 360 × 640 | Đã xác minh cho prototype, raster cảnh tĩnh cùng kích thước đã được nghiệm thu |
| Candidate Art Grid | 180 × 320 hoặc 360 × 640 | Pending |
| Background Size | Theo art grid được duyệt | Pending |
| Character Selection Height | 256–288 logical px | Target |
| Character Battle Height | 112 logical px | Target |
| Monster Battle Height | Khoảng 157 logical px | Target |
| Monster Ratio | 1.4 | Target |
| Video Resolution | 720 × 1280 | Target |
| Video FPS | 30 | Target |
| PNG Card Export | 1080 × 1350 | Approved Target |

Không được coi kích thước ảnh concept do AI tạo là kích thước production chính thức.

Không được coi chiều cao hiển thị nhân vật là kích thước frame cell.

Art grid và logical canvas là hai khái niệm độc lập.

---

## 7. Pixel Grid Standardization

### 7.1. Pixel Quality

Production assets phải đáp ứng:

- Crisp pixel edges.
- Consistent apparent pixel density.
- Không xuất hiện pixel noise không cần thiết.
- Không xuất hiện viền mờ do nội suy.
- Không xuất hiện sai khác mật độ pixel nghiêm trọng giữa các frame.
- Bảo toàn các đặc điểm nhận diện đã được duyệt.

### 7.2. Scaling

- Ưu tiên nearest-neighbor cho sprite và pixel background.
- Ưu tiên integer scaling khi điều kiện hiển thị cho phép.
- Cho phép responsive fractional scaling nếu cần thiết để vừa viewport.
- Không kéo giãn sai tỉ lệ.
- Không crop mất nội dung gameplay.
- UI text có thể sử dụng quy trình render riêng để đảm bảo khả năng đọc.

### 7.3. Verification

So sánh trực tiếp các cấu hình art grid tại:

- Kích thước gameplay.
- Kích thước preview.
- Kích thước mobile.
- Kích thước desktop.
- Kích thước video output.

Chỉ khóa pixel grid sau khi người dùng duyệt kết quả so sánh.

---

## 8. Palette Standardization

Các palette được quản lý theo nhóm:

- PAL-CHAR-01: Character Identity.
- PAL-COSTUME-01: Red Dress.
- PAL-COSTUME-02: Taekwondo.
- PAL-COSTUME-03: Viet Duc.
- PAL-MON-01: Biochemistry Monster.
- PAL-ENV-01: Dormitory.
- PAL-ENV-02: VinUni Campus.
- PAL-VFX-01: Gameplay Effects.

Mã màu chính thức phải được trích xuất và kiểm tra từ artwork đã duyệt.

Không sử dụng bảng màu đề xuất trong Design Brief để tự động ghi đè màu sắc artwork.

Không áp dụng color quantization hàng loạt trước khi kiểm tra ảnh hưởng đến nhận diện nhân vật.

Không bắt buộc tất cả tài nguyên sử dụng cùng một số lượng màu.

---

## 9. Transparency & Alpha

### 9.1. Transparent Assets

Các nhóm sau cần nền trong suốt:

- Character sprites.
- Monster sprites.
- Costume thumbnails.
- Character shadows nếu là texture riêng.
- VFX textures.
- Animated environment overlays.

### 9.2. Opaque Assets

Các nhóm sau được phép sử dụng nền hoàn chỉnh:

- Dormitory master background.
- VinUni master background.
- Opening backgrounds.
- Birthday card artwork.

### 9.3. Alpha Verification

Kiểm tra:

- File có alpha channel thực tế hay không.
- Pixel nền có alpha bằng 0 hay không.
- Viền sprite có màu nền bị sót hay không.
- Các vùng trong suốt có chứa pixel thừa hay không.
- Các hiệu ứng ngoài silhouette có cần tách riêng hay không.

Không được xóa nhầm chi tiết thuộc nhân vật.

---

## 10. Frame Cell Specification

Frame cell phải đủ lớn để chứa toàn bộ sprite trong các trạng thái cần thiết.

Các kích thước ứng viên:

| Asset Group | Candidate Frame Size |
|---|---|
| Character Selection | 192 × 320 |
| Character Battle | 192 × 192 |
| Monster Battle | 224 × 224 |
| Costume Thumbnail | 64 × 96 |

Ba cell Character Selection, Character Battle và Monster Battle là ứng viên đã duyệt theo baseline V1.2. 64 × 96 cho thumbnail vẫn là kích thước khảo sát. Kích thước production cần xác minh với pixel grid và bounds của asset thực.

Frame size cuối cùng phải dựa trên:

- Maximum bounding box.
- Character scale.
- Transparent padding.
- Anchor alignment.
- Renderer requirements.
- Texture memory.
- Animation clearance.

Không được crop sprite để ép vừa một frame size chưa được kiểm chứng.

---

**CH-AN01 · IDLE-06:** Sheet ngang 6 × 1, thứ tự F01–F06 từ trái sang phải. Với sáu cell ứng viên 192 × 320 liền nhau, không có khoảng cách giữa cell, sheet ứng viên là 1152 × 320. Kích thước cuối, bounds, padding, tọa độ anchor và palette chờ đo trên mẫu.

## 11. Anchor & Offset

### 11.1. Coordinate Convention

- Gốc tọa độ ảnh nằm ở góc trên bên trái.
- Trục X tăng về phía phải.
- Trục Y tăng về phía dưới.
- Tọa độ anchor của sprite tính theo pixel của frame cell.
- Tọa độ scene tính theo logical game canvas.
- Không trộn lẫn source pixel và logical pixel.

### 11.2. Character Anchor

Nhân vật sử dụng ground-relative anchor nhất quán.

Selection sprite và battle sprite có anchor riêng nhưng phải tuân thủ cùng quy ước tọa độ.

### 11.3. Monster Anchor

Monster sprite sử dụng điểm neo liên quan đến mặt đất.

Floating offset được xử lý riêng bởi renderer.

Không tích hợp cố định bóng hoặc chuyển động lơ lửng vào mọi frame nếu không cần thiết.

### 11.4. Environment Anchor

Background sử dụng top-left anchor.

Các layer động sử dụng local anchor hoặc scene-relative anchor được mô tả trong metadata.

---

## 12. Animation Specification

### 12.1. Character Animation Inventory

- CH-AN01: Character Selection Idle. Mẫu production đầu tiên dùng Red Dress không tay theo FC-01, đối chiếu ART-C01/C02 và S01 v01. Cell 192 × 320 và 6 frame là ứng viên. Theo IDLE-04/07, giữ pose, điểm tiếp đất và anchor ground-relative, chỉ chỉnh lỗi kỹ thuật đã xác nhận. Bóng và VFX độc lập. [Hướng chuyển động CH-AN01](../design/animation-guideline.md#danh-mục-và-nguồn).
- CH-AN02: Costume Change. Ưu tiên code và VFX độc lập.
- CH-AN03: Battle Guard Idle.
- CH-AN04: Arcade Attack 01.
- CH-AN05: Arcade Attack 02.
- CH-AN06: Arcade Finisher.
- CH-AN07: Hit Reaction.
- CH-AN08: Defeat.
- CH-AN09: Victory.

Các hoạt cảnh chiến đấu sử dụng Combat Pose Model Sheet đã duyệt, theo phong cách arcade cách điệu.

Ba trang phục sử dụng cùng hệ thống gameplay state nhưng có sprite asset tương ứng.

**Taekwondo Selection Idle · biến thể CH-AN01.** Dùng ART-C03 làm nguồn tạo hình và S02 v01 làm đối chiếu cảnh tĩnh. Bố trí ngang 6 × 1, với sáu frame và cell 192 × 320 là ứng viên. Đo source rect, cell, bounds, padding, anchor ground-relative và display scale từ mẫu thực. Giữ bóng và VFX độc lập.

### 12.2. Monster Animation Inventory

- MON-AN01: Floating Idle.
- MON-AN02: Talking.
- MON-AN03: Smug Reaction.
- MON-AN04: Arcade Magic.
- MON-AN05: Hit Reaction.
- MON-AN06: Defeat Dissolve.
- MON-AN07: Victory Reaction.

### 12.3. Environment Animation Inventory

ENV-01:

- Subtle curtain movement.
- Ambient light particles.

ENV-02:

- Slow cloud movement.
- Selected foliage movement.
- Selected grass movement.

Không bổ sung environmental particles vào ENV-02.

### 12.4. Animation Timing

- Baseline FPS animation đã duyệt: idle 8, reaction 10, arcade action 12. Theo IDLE-05, bắt đầu CH-AN01 với 6 frame ứng viên ở 8 FPS, 125 ms/frame nếu đều và loop danh nghĩa 750 ms. Đánh giá timing thực sau khi phát mẫu.
- TK-02 · Taekwondo Selection Idle bắt đầu với sáu frame đều ở 160 ms/frame, 6,25 FPS và loop danh nghĩa 960 ms. Chốt timing sau khi xác minh playback trên mẫu thực.
- Frame duration có thể khác nhau trong cùng một animation.
- Rendering FPS mục tiêu: 60.
- Video FPS mục tiêu: 30.
- Timing cuối cùng được xác định sau technical verification.

---

## 13. Animation Manifest

Mỗi animation manifest cần mô tả tối thiểu:

- Schema version.
- Asset ID.
- Source image.
- Frame dimensions.
- Frame rectangle.
- Frame order.
- Frame duration.
- Anchor coordinates.
- Display scale.
- Loop behavior.
- Animation cues nếu cần.

Animation manifest chỉ mô tả cách phát hình ảnh.

Manifest không được trực tiếp quyết định HP, kết quả câu hỏi, sát thương hoặc chiến thắng.

---

SPIKE-03 đã đọc manifest chẩn đoán 0.1 với thứ tự frame theo mảng, rect đa kích thước, duration đều/biến thiên, cue và chính sách one-shot. Chữ ký PNG và rect được đối chiếu với ảnh đã giải mã. Schema production vẫn PENDING.

## 14. Renderer Architecture

Renderer thử nghiệm sử dụng JavaScript Canvas 2D.

Các thành phần logic đề xuất:

- Asset Loader.
- Sprite Renderer.
- Animation Controller.
- Scene Renderer.
- Game Clock.
- Input Handler.
- State Machine.
- Audio Controller.
- Recording Controller.
- Export Controller.

Renderer nhận dữ liệu từ game state.

Renderer không tự ý thay đổi gameplay state.

Thứ tự render:

1. Static background.
2. Animated environment.
3. Character shadows.
4. Characters.
5. Gameplay VFX.
6. HUD và dialogue.
7. Game overlays.
8. User-only controls ngoài recording surface.

Kiến trúc module cuối cùng được quyết định sau spike.

---

Prototype SPIKE-03 đã xác minh vòng render đơn và nearest-neighbor trong phạm vi fixture. Timeline dùng ranh giới tuyệt đối chung cho frame, vòng và cue. Playback có lịch sử event chẩn đoán nội bộ theo instance. Xem [kiến trúc ứng viên](game-architecture-guideline.md).

## 15. State Synchronization

- Game state machine là nguồn quyết định gameplay.
- Animation controller nhận trạng thái và phát hình ảnh tương ứng.
- Mỗi lượt xử lý kết quả có ID độc lập.
- Animation cue chỉ được xử lý đúng một lần.
- Có cơ chế dự phòng nếu animation không hoàn thành.
- Countdown sử dụng thời gian thực đã loại trừ khoảng pause.
- Không sử dụng frame count để tính countdown.
- Khi pause, game clock, animation và audio phải đồng bộ.
- Khi resume, không phát lại sự kiện đã xử lý.
- Khi refresh, khởi tạo hành trình mới theo workflow đã duyệt.

---

## 16. Audio & Recording

### 16.1. Recording Requirements

- Chỉ ghi nội dung game và âm thanh game.
- Không sử dụng camera.
- Không sử dụng microphone.
- Không yêu cầu screen-sharing permission.
- Không upload video.
- Chỉ ghi sau khi người chơi đồng ý.
- Cho phép dừng và xóa bản ghi.
- Không tạo Event Log phục vụ video khi người chơi từ chối ghi.

### 16.2. Technical Candidates

- Canvas captureStream.
- MediaRecorder.
- Web Audio API.
- MediaStreamAudioDestinationNode.
- MIME capability detection.
- Local Blob storage trong phiên.
- Object URL phục vụ preview.

Các API trên là ứng viên cần xác minh trên thiết bị thực tế.

### 16.3. Recording Output

- Target: 720 × 1280.
- Target: 30 FPS.
- Target video bitrate: khoảng 2.5 Mbps.
- Ưu tiên MP4 nếu thực tế hỗ trợ.
- WebM là phương án dự phòng.
- Không đổi đuôi file để giả lập chuyển đổi định dạng.

### 16.4. Recording Lifecycle

Recording phải tuân thủ phạm vi đã duyệt trong Quiz 04 và Quiz 05.

Nếu recording không được hỗ trợ hoặc gặp lỗi:

- Game tiếp tục bình thường.
- Người chơi vẫn có thể tải PNG.
- Chỉ cung cấp video một phần nếu dữ liệu hợp lệ.
- Hiển thị giới hạn rõ ràng.
- Không khẳng định đã lưu tệp thành công nếu không xác minh được.

---

## 17. Technical Spike Inventory

Thứ tự hiện hành theo AUTH-06 và Master Prompt 06A V1.1 là **01 → 02 → 05A → 03 → 04 → 05B → 06 → Final Technical Review → mẫu Red Dress chính thức**. SPIKE-05A kiểm tra recording sớm sau scene tĩnh. SPIKE-05B xác minh vòng đời đầy đủ ở mốc sau. Xem [REF-Q02](../quality/technical-spike-plan.md) cho quyền, đầu vào và handoff.

---

Ngoại lệ đã được chủ dự án duyệt cho phép SPIKE-03 thực hiện trước SPIKE-05A trong phạm vi renderer và fixture với đầu vào SPIKE-01/02. SPIKE-05A vẫn là đầu vào của SPIKE-05B. Kiểm chứng recording vẫn mở.

## 18. Approval Gates

### G06-01: Asset Audit

- Toàn bộ source assets được kiểm kê.
- Các lỗi kỹ thuật được ghi nhận.
- Source artwork không bị thay đổi.

Trạng thái **PASS** trong phạm vi audit. 12/12 SHA-256 nguồn khớp chỉ mục trong Final Technical Review.

### G06-02: Visual Standardization

- Pixel grid được kiểm chứng.
- Palette được kiểm tra.
- Alpha được kiểm tra.
- Bounding box và anchor được xác nhận.
- Scene composition được người dùng phê duyệt.

Trạng thái **LIMITED**. Chủ dự án đã duyệt hai cảnh tĩnh, palette, grid, alpha, bounds và anchor production cần bằng chứng theo phạm vi áp dụng.

### G06-03: Animation Prototype

- Sprite playback hoạt động.
- Frame timing ổn định.
- Không xuất hiện frame clipping.
- Anchor không bị giật.
- Animation loop hoạt động chính xác.

G06-03 **PASS trong phạm vi prototype**, theo AP-10. Kết quả prototype đã qua kiểm thử kỹ thuật, gồm các ca hồi quy ranh giới loop và bước lùi sau completion. Chủ dự án đã nghiệm thu thị giác fixture trong phạm vi G06-03. Xem [ma trận SP03](../quality/acceptance-criteria.md).

### G06-04: State Synchronization

- Không xử lý input trùng lặp.
- Không cập nhật gameplay state nhiều lần.
- Pause và resume chính xác.
- Animation fallback không làm game mắc kẹt.

Trạng thái **PASS trong phạm vi prototype**. SP04-AC20 giữ LIMITED.

### G06-05: Recording Feasibility

- Recording được kiểm tra trên các trình duyệt mục tiêu.
- Audio và video được kiểm tra.
- Quyền riêng tư được đảm bảo.
- Fallback được xác nhận.
- Giới hạn trình duyệt được ghi rõ.

Trạng thái **PASS trong phạm vi prototype đã nghiệm thu**. SPIKE-05A xác minh khả thi Canvas và audio, SPIKE-05B xác minh vòng đời trên Windows, SPIKE-06 bổ sung visibility desktop và recorder startup 12/12. Chủ dự án nghiệm thu iOS Safari và miễn Android Chrome trong spike. Các nghĩa vụ tương thích khi phát hành vẫn mở. [REF-Q01](../quality/acceptance-criteria.md#spike-06--kiểm-chứng-tương-thích).

### G06-06: Sample Production

Trạng thái **PASS trong phạm vi mẫu CH-AN01 v02**. Mẫu đã qua kiểm kỹ thuật, xác minh playback và được chủ dự án nghiệm thu thị giác. [Bằng chứng](../quality/acceptance-criteria.md#g06-06--checklist-nghiệm-thu-ch-an01). Đây là checkpoint kiểm chứng mẫu animation chính thức sau khi mẫu được tạo. Quyền tạo mẫu cần phê duyệt riêng. Các tiêu chí dưới đây vẫn áp dụng trước khi nhân rộng.

- Character Selection Idle – Red Dress được hoàn thiện.
- Animation mẫu được người dùng phê duyệt.
- Production pipeline đủ ổn định để tái sử dụng.

---

## 19. AI Agent Working Rules

AI phải:

- Đọc skill và reference hiện có trước khi đề xuất triển khai.
- Phân tích tình trạng thực tế của dự án.
- Xác định file và thư mục liên quan.
- Nêu các giả định.
- Phân biệt approved requirement và technical proposal.
- Báo cáo các vấn đề phát hiện được.
- Xin phép trước khi tạo, sửa, xóa hoặc di chuyển file.
- Xin phép trước khi cài dependency.
- Không tự ý chỉnh sửa tài liệu đã duyệt.
- Không tự ý tạo skill hoặc reference mới.
- Không thực hiện bất kỳ lệnh Git nào.
- Không tiếp tục sang spike tiếp theo nếu chưa có approval.

Nếu phát hiện thiếu thông tin, AI phải hỏi người dùng trước khi thay đổi phạm vi.

---

## 20. Pending Technical Decisions

- TD-01: Art grid chính thức.
- TD-02: Production background dimensions.
- TD-03: Character frame dimensions.
- TD-04: Monster frame dimensions.
- TD-05: Anchor coordinates.
- TD-06: Palette thực tế.
- TD-07: Sprite animation FPS theo từng trạng thái.
- TD-08: Floating offset.
- TD-09: Animation frame count.
- TD-10: Renderer module architecture.
- TD-11: Supported recording MIME types.
- TD-12: Recording memory thresholds.
- TD-13: Maximum safe recording duration.
- TD-14: Mobile performance limitations.
- TD-15: Production framework decision.

Không tự động chuyển các Pending Decision thành yêu cầu đã duyệt.

---

## 21. Definition of Done

Step 06A được coi là hoàn thành khi:

- Các technical spike bắt buộc đã được thực hiện.
- Các approval gate liên quan đã được nghiệm thu.
- Không còn lỗi P0 hoặc P1 chưa được xử lý trong phạm vi đã duyệt.
- Các giới hạn kỹ thuật còn tồn tại được ghi rõ.
- Quy chuẩn production asset được người dùng phê duyệt.
- Quy trình sản xuất animation mẫu được xác nhận.
- Có đủ căn cứ để triển khai Step 06B và Step 06C.

Final Technical Review đủ căn cứ xin quyền tạo một mẫu CH-AN01 với giới hạn đã ghi. Step 06A vẫn mở. G06-06 kiểm mẫu sau khi có phê duyệt tạo mẫu riêng và có đầu ra thực. [Trạng thái](../../project-status.md) · [Checklist mẫu](../quality/technical-spike-plan.md#final-technical-review-và-ủy-quyền-mẫu-ch-an01).

Trạng thái tài liệu: **HƯỚNG ĐÃ DUYỆT · PRODUCTION CẦN XÁC MINH**.

---

## 22. Hợp đồng SPIKE-01 V1.1

Nguồn áp dụng là AUTH-06, Authoritative Requirement Amendment V1.1, Sprite Technical Standardization Amendment V1.1 và Master Prompt 06A V1.1. Các điều khoản cụ thể của amendment ưu tiên trong phạm vi xung đột. Xem [sổ quyết định](../../decisions/decision-register.md) và [chỉ mục artwork](../../document-index.md).

### Điều kiện vào và quyền thực thi

AGENTS và technical-art hiện diện. Nguồn 12 PNG được định danh, đọc được, có vai trò và phiên bản được chủ dự án xác nhận. FR-Q01–07 và FC-01–03 xác định nguồn, phạm vi, bản sao và quyền riêng tư. Master Prompt 06A, quy tắc bảo toàn nguồn, hợp đồng đo, tiêu chí SP01-AC01–13 và giới hạn không cản phạm vi phải có. Chủ dự án cấp quyền thực thi riêng. Kết quả đo của spike, lưới hoặc palette cuối, asset production, renderer, recording và deploy thuộc đầu ra hoặc giai đoạn sau.

### Pha A · Audit chỉ đọc 12 PNG

Áp dụng cho ART-C01–06, ART-E01–02 và ART-M01–04. Ghi ID, vai trò, đường dẫn, định dạng thực và đuôi, kích thước, dung lượng, SHA-256, mode, kênh alpha và counts, bounds và giới hạn, mật độ pixel biểu kiến, palette, nền/pixel thừa, biểu tượng/VFX, khác biệt lock, rủi ro clipping/căn chỉnh, hướng xử lý thủ công hoặc tự động và trạng thái kỹ thuật. Ảnh riêng chỉ dùng cục bộ khi cần.

- Nhận định dạng từ nội dung hoặc decoder. FC-02 giữ nguyên cả tên, đuôi và byte. Ba ảnh JPEG dưới đuôi `.webp` được ghi đúng metadata.
- Phân biệt ảnh không có alpha, kênh alpha đục toàn phần, pixel trong suốt và bán trong suốt. Nền master RGB được phép đặc. Checkerboard trong ảnh chưa chứng minh alpha thật.
- Phân biệt hình chữ nhật toàn ảnh, vùng `A > 0`, lõi chẩn đoán, silhouette và bounds của từng pose. Nếu cần segmentation, ghi giới hạn và cách kiểm chứng đề xuất. `A ≥ 128` là phép đo đối chiếu và không dùng làm ngưỡng xóa tự động.
- Quan sát dấu hiệu lưới và đo màu đại diện trên nguồn. Giữ nhóm palette source theo vật liệu và costume. So ứng viên lưới ở SPIKE-01/SPIKE-02 trước khi xin duyệt khóa lưới. Không tự áp HEX concept, quantize hoặc đổi màu nguồn.
- So hash với baseline sẵn có. Hash trùng xác minh byte, còn nhận diện và chất lượng thị giác cần đối chiếu riêng.

### Pha B · Đề xuất cho sáu mẫu

S01–S06 lần lượt lấy ART-C01, ART-C03, ART-C04, ART-M01, ART-E01 và ART-E02. Nêu đường dẫn nguồn/đích, vấn đề, cách xử lý, phần thủ công, ảnh hưởng dự kiến, công cụ, kích thước/bounds/palette ứng viên, cách kiểm, rủi ro và điều kiện dừng. Chờ duyệt thao tác và đường dẫn cụ thể.

### Pha C · Xử lý và kiểm chứng mẫu được duyệt

Thực hiện đúng thao tác trên bản làm việc riêng. So bản gốc và bản xử lý, kiểm tra nhận diện và ghi giới hạn. So hash nguồn trước/sau. Dừng khi hash lệch, tệp thiếu hoặc không đọc được, lock mâu thuẫn, thao tác có thể đổi nhận diện, cần ghi tệp hoặc cài công cụ vượt quyền, cần truyền ảnh riêng, hoặc scope phải mở rộng. Pha A chỉ đọc có thể chạy khi được cấp quyền mà không cần quyền ghi của Pha C. Pha C không tạo animation Selection Idle chính thức hoặc sản xuất hàng loạt. Xem [tiêu chí và bằng chứng SP01-AC01–13](../quality/acceptance-criteria.md).

## 23. Kết quả mẫu đại diện và handoff SPIKE-02

Sáu PNG v01 sau fit/scale nearest-neighbor đã giải mã và tái lập khớp từng pixel từ nguồn. C2B chỉ sửa alpha bốn pixel dưới chân S02 v02. Bộ bàn giao vẫn dùng S02 v01 trong khi v02 chờ nghiệm thu thị giác.

| Mẫu / nguồn | Định dạng PNG · kích thước px | Alpha: trong suốt / bán trong suốt / đục | Bounds A > 0 · A ≥ 128 | Lõi cao px |
|---|---|---|---|---:|
| S01 / ART-C01 | RGBA · 192 × 320 | 45 247 / 16 130 / 63 | 36, 57, 175, 305 · 44, 57, 147, 304 | 247 |
| S02 / ART-C03 | RGBA · 192 × 320 | 48 272 / 13 147 / 21 | 4, 57, 184, 305 · 55, 58, 128, 304 | 246 |
| S03 / ART-C04 | RGBA · 192 × 320 | 49 496 / 11 910 / 34 | 18, 58, 167, 305 · 55, 59, 131, 304 | 245 |
| S04 / ART-M01 | RGBA · 224 × 224 | 34 332 / 15 737 / 107 | 29, 12, 209, 219 · 43, 41, 173, 188 | 147 |
| S05 / ART-E01 | RGB · 360 × 640 | Không có kênh alpha | Toàn nền (0, 0, 360, 640) | — |
| S06 / ART-E02 | RGB · 360 × 640 | Không có kênh alpha | Toàn nền (0, 0, 360, 640) | — |

Bounds trên dùng tọa độ raster nguồn của working copy, thứ tự trái, trên, phải, dưới và loại trừ cạnh phải/dưới. Hai RGB dùng bounds toàn cảnh. Bốn sprite đều có 0 pixel alpha khác 0 ở biên canvas. Điều này xác minh biên của tư thế tĩnh đã thử. Pose khác, khoảng hở, và clipping trong scene cần kiểm tra sau. Các sheet nhiều pose trong Pha A có bounds gộp và chưa có segmentation theo pose.

Pha A đo RGB độc nhất ở `A ≥ 128` đối với nguồn RGBA, hoặc toàn ảnh đối với hai nền. Kết quả nguồn đại diện lần lượt là **52 172**, **34 770**, **44 653**, **81 698**, **204 489** và **230 944**. Nhóm nhận diện quan sát gồm đỏ và tóc nâu, dobok trắng lạnh, váy navy, bìa tím, gỗ/kem ấm và trời/cỏ. Các số gồm sắc độ gần nhau. Mẫu fit/scale dùng nearest-neighbor, chưa khóa palette hoặc quantize.

- **Selection:** thử chung `displayScale = 1,10×` cho S01–S03, chiều cao lõi khoảng 272/271/270 logical px. Đáy lõi y=304 chỉ làm mốc so sánh chân.
- **Battle tĩnh:** thử hình tham chiếu nhân vật khoảng 0,45–0,46× cho mục tiêu 112 logical px, S04 khoảng 1,07× cho khoảng 157 logical px. Cell 224 × 224 giữ lõi 147 px, so với 126 px trong bản thử 192 × 192. Mốc scene, anchor cuối và floating offset còn chờ.
- **Nền:** hai v01 RGB 360 × 640 ở 1,00× phủ canvas ứng viên. So 180 × 320 và 360 × 640 ở cùng kích thước trình bày. Thử tương phản, bố cục và vùng an toàn HUD ở SPIKE-02.
- SHA-256 12/12 nguồn khớp intake, Phase C, C3 và SP01-CLOSE. Ghi nhận viền ấm nhẹ S02 khi phóng to, vai trò FC-01 và giới hạn v02 tại [sổ rủi ro](../../decisions/risk-register.md).
