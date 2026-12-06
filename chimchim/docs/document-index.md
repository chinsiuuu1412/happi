# Chỉ mục tài liệu

**chimchim · cập nhật SP01-CLOSE.** Liên kết tính từ thư mục `docs/`. Đường dẫn trong bảng artwork tính từ root `chimchim/`. ID REF và SKILL theo Master Prompt 00 V1.0.

## Tài liệu tham chiếu

| ID | Đường dẫn | Vai trò | Trạng thái | Phiên bản | Skill | Dependency |
|---|---|---|---|---|---|---|
| REF-P01 | [references/product/project-scope.md](references/product/project-scope.md) | Phạm vi sản phẩm | BASELINE | 0.1 | SKILL-01 | REF-P02, REF-D01, REF-T01 |
| REF-P02 | [references/product/user-workflow-guideline.md](references/product/user-workflow-guideline.md) | Hành vi gameplay và vòng đời phiên | INCOMPLETE | 0.1 | SKILL-01, SKILL-03, SKILL-04, SKILL-05 | REF-P01, REF-D05, REF-D07, REF-T03, REF-Q01 |
| REF-D01 | [references/design/art-bible.md](references/design/art-bible.md) | Mỹ thuật chung | BASELINE | 0.1 | SKILL-02 | REF-D02, REF-D03, REF-D04, REF-D05, REF-D06, REF-D07, REF-T01 |
| REF-D02 | [references/design/character-design-guideline.md](references/design/character-design-guideline.md) | Nhận diện và khóa CHAR-01 | INCOMPLETE | 0.1 | SKILL-02 | REF-P02, REF-D01, REF-D06, REF-T01 |
| REF-D03 | [references/design/monster-design-guideline.md](references/design/monster-design-guideline.md) | Nhận diện và khóa MON-01 | INCOMPLETE | 0.1 | SKILL-02 | REF-D01, REF-D04, REF-D06, REF-T01 |
| REF-D04 | [references/design/environment-design-guideline.md](references/design/environment-design-guideline.md) | Bối cảnh và composition | INCOMPLETE | 0.1 | SKILL-02 | REF-D01, REF-D05, REF-D06, REF-T01 |
| REF-D05 | [references/design/ui-ux-guideline.md](references/design/ui-ux-guideline.md) | Bố cục, trình bày và input | INCOMPLETE | 0.1 | SKILL-03 | REF-P01, REF-P02, REF-D01, REF-D04, REF-T03, REF-T04, REF-Q01 |
| REF-D06 | [references/design/animation-guideline.md](references/design/animation-guideline.md) | Danh mục animation và cue | INCOMPLETE | 0.1 | SKILL-02, SKILL-03 | REF-P02, REF-D02, REF-D03, REF-D04, REF-D05, REF-T01 |
| REF-D07 | [references/design/birthday-card-guideline.md](references/design/birthday-card-guideline.md) | Trải nghiệm thiệp và preview | INCOMPLETE | 0.1 | SKILL-04 | REF-P02, REF-D01, REF-D05, REF-T03, REF-Q01 |
| REF-T01 | [references/technical/sprite-technical-standardization-guideline.md](references/technical/sprite-technical-standardization-guideline.md) | Chuẩn kỹ thuật sprite | Hướng và baseline CH-AN01 đã ghi · production cần xác minh | 1.1 + baseline V1.2 | SKILL-02, SKILL-03 | REF-D02, REF-D03, REF-D04, REF-D06, REF-T02, REF-T04, REF-Q02 |
| REF-T02 | [references/technical/game-architecture-guideline.md](references/technical/game-architecture-guideline.md) | Phương án kiến trúc | Bằng chứng prototype SPIKE-03/04/05B/06 · production PROPOSED | 0.1 + Final Technical Review | SKILL-03 | REF-P02, REF-T01, REF-T03, REF-T04, REF-Q02 |
| REF-T03 | [references/technical/audio-recording-export-guideline.md](references/technical/audio-recording-export-guideline.md) | Audio, ghi hình, export và cleanup | Có bằng chứng SPIKE-05A–06 · lifecycle production còn mở | 0.1 + SPIKE-06 | SKILL-03, SKILL-04 | REF-P02, REF-D07, REF-T02, REF-T04, REF-Q01, REF-Q02 |
| REF-T04 | [references/technical/performance-compatibility-guideline.md](references/technical/performance-compatibility-guideline.md) | Mục tiêu hiệu năng và phép đo | BASELINE | 0.1 | SKILL-03, SKILL-04 | REF-D05, REF-T01, REF-T02, REF-T03, REF-Q01, REF-Q02 |
| REF-Q01 | [references/quality/acceptance-criteria.md](references/quality/acceptance-criteria.md) | Nghiệm thu và chứng cứ | Bằng chứng đóng spike và nghiệm thu mẫu CH-AN01 v02 | 0.1 + Final Technical Review | SKILL-02, SKILL-04, SKILL-05 | REF-P01, REF-P02, REF-D05, REF-T01, REF-T03, REF-T04, REF-Q02 |
| REF-Q02 | [references/quality/technical-spike-plan.md](references/quality/technical-spike-plan.md) | Thứ tự và điều kiện spike | Kết luận bảy spike và điều kiện xin quyền mẫu CH-AN01 | 0.1 + Final Technical Review | SKILL-01, SKILL-02, SKILL-03, SKILL-04, SKILL-05 | REF-T01, REF-T02, REF-T03, REF-T04, REF-Q01 |

## Quản lý dự án

| ID | Đường dẫn | Vai trò | Trạng thái | Phiên bản | Skill | Dependency |
|---|---|---|---|---|---|---|
| — | [../AGENTS.md](../AGENTS.md) | Quy tắc agent cục bộ | ACTIVE | 0.1 | 01–05 | Master Prompt 00, SKILL-01–05 |
| — | [../README.md](../README.md) | Điểm vào dự án | ACTIVE | 0.1 | 01 | AGENTS, index, status |
| — | [../.gitignore](../.gitignore) | Mẫu loại trừ ảnh riêng và đầu ra | ACTIVE | — | 01, 05 | AGENTS, REF-Q01 |
| — | [idea.md](idea.md) | Tóm tắt ý tưởng từ baseline | PROPOSED | 0.1 | 01 | REF-P01 |
| — | [project-status.md](project-status.md) | Trạng thái, blocker, gate | ACTIVE | 0.1 | 01, 05 | REF-Q01/Q02, decision register |
| — | [decisions/decision-register.md](decisions/decision-register.md) | Nguồn quyết định và mục chờ | ACTIVE | 0.1 | 01, 05 | Master Prompt 00, index |
| — | [decisions/risk-register.md](decisions/risk-register.md) | Rủi ro và cách xác minh | ACTIVE | 0.1 | 01, 05 | REF-T01/T03/T04/Q01 |
| — | [decisions/change-log.md](decisions/change-log.md) | Lịch sử thay đổi thực tế | ACTIVE | 0.1 | 01 | Phê duyệt Phase 03 |
| — | [document-index.md](document-index.md) | Tra cứu trách nhiệm và đường dẫn | ACTIVE | 0.1 | 01 | AGENTS, 15 reference, năm skill |

## Skill cục bộ

| ID | Đường dẫn | Vai trò | Trạng thái | Phiên bản | Skill | Dependency |
|---|---|---|---|---|---|---|
| SKILL-01 | [../.agents/skills/project-orchestrator/SKILL.md](../.agents/skills/project-orchestrator/SKILL.md) | Project Orchestrator | ACTIVE | 0.1 | SKILL-01 | AGENTS và REF-P01, REF-P02, REF-Q02 |
| SKILL-02 | [../.agents/skills/technical-art/SKILL.md](../.agents/skills/technical-art/SKILL.md) | Technical Art | ACTIVE | 0.1 | SKILL-02 | AGENTS và REF-D01, REF-D02, REF-D03, REF-D04, REF-D06, REF-T01, REF-Q01, REF-Q02 |
| SKILL-03 | [../.agents/skills/web-game-development/SKILL.md](../.agents/skills/web-game-development/SKILL.md) | Web Game Development | ACTIVE | 0.1 | SKILL-03 | AGENTS và REF-P02, REF-D05, REF-D06, REF-T01, REF-T02, REF-T03, REF-T04, REF-Q02 |
| SKILL-04 | [../.agents/skills/audio-recording-export/SKILL.md](../.agents/skills/audio-recording-export/SKILL.md) | Audio, Recording & Export | ACTIVE | 0.1 | SKILL-04 | AGENTS và REF-P02, REF-D07, REF-T03, REF-T04, REF-Q01, REF-Q02 |
| SKILL-05 | [../.agents/skills/quality-assurance/SKILL.md](../.agents/skills/quality-assurance/SKILL.md) | Quality Assurance | ACTIVE | 0.1 | SKILL-05 | AGENTS và REF-P02, REF-Q01, REF-Q02 |

`BASELINE` là tài liệu nền tảng có nội dung truy về brief. `INCOMPLETE` còn thiếu nguồn chi tiết. `PROPOSED` là phương án hoặc bản nháp. `ACTIVE` là tài liệu điều phối hiện dùng. Các trạng thái này không tự xác nhận phê duyệt từng đặc tả hoặc kết quả chạy thử.

## Artwork đã tiếp nhận

12 PNG nguồn đã được chủ dự án xác nhận theo FR-Q01. Kích thước và định dạng dưới đây lấy từ bộ giải mã. SHA-256 khớp 12/12 giữa lần kiểm kê, Phase C, C3 và kiểm tra SP01-CLOSE. Vai trò nguồn theo FC-01 và mục Source Artwork Authority của Authoritative Requirement Amendment V1.1.

| Asset | Đường dẫn thực tế | Định dạng · mode | Kích thước px | Vai trò | SHA-256 |
|---|---|---|---|---|---|
| ART-C01 | [assets/sources/characters/chi-mai/char-01-base-v01.png](../assets/sources/characters/chi-mai/char-01-base-v01.png) | PNG · RGBA | 1086 × 1448 | Character Base và váy đỏ không tay | `37fc540fb95c0a6acb228235a2f9957bd2e204668c9a948a55031d935ebc47fe` |
| ART-C02 | [assets/sources/characters/chi-mai/char-01-turnaround-v01.png](../assets/sources/characters/chi-mai/char-01-turnaround-v01.png) | PNG · RGBA | 1672 × 941 | Hình học và turnaround váy đỏ | `69d60941621396aefd90636b2393e4946944486e39538283a0edd23721e1e31f` |
| ART-C03 | [assets/sources/characters/chi-mai/char-01-taekwondo-v01.png](../assets/sources/characters/chi-mai/char-01-taekwondo-v01.png) | PNG · RGBA | 1086 × 1448 | Trang phục Taekwondo | `92364b276e8e17f3499e11cda462312e89f5d53852e64e24d0715ee5a357a825` |
| ART-C04 | [assets/sources/characters/chi-mai/char-01-viet-duc-v01.png](../assets/sources/characters/chi-mai/char-01-viet-duc-v01.png) | PNG · RGBA | 1086 × 1448 | Đồng phục Việt Đức | `014df9a37edbca502ad49d1f01035933a31a42f906e6228b9aa77789f84e0373` |
| ART-C05 | [assets/sources/characters/chi-mai/char-01-costume-sheet-v01.png](../assets/sources/characters/chi-mai/char-01-costume-sheet-v01.png) | PNG · RGBA | 1536 × 1024 | So sánh trang phục và bố cục | `521293e5bac0b4502b3b3b90a15190862e5ae86c595a3c955605faac45dd5fed` |
| ART-C06 | [assets/sources/characters/chi-mai/char-01-combat-pose-sheet-v01.png](../assets/sources/characters/chi-mai/char-01-combat-pose-sheet-v01.png) | PNG · RGBA | 1536 × 1024 | Tham chiếu pose và animation | `095d0e17f0beb106f10ec80e55f67d8555720a62847e00d5a8e28e98b9927b2d` |
| ART-E01 | [assets/sources/backgrounds/env-01-dormitory-v01.png](../assets/sources/backgrounds/env-01-dormitory-v01.png) | PNG · RGB | 941 × 1672 | Dormitory master | `71635c30f7dea416375bed59e0cb275bc8d68574c7e3e3802c32362313379c1f` |
| ART-E02 | [assets/sources/backgrounds/env-02-vinuni-v01.png](../assets/sources/backgrounds/env-02-vinuni-v01.png) | PNG · RGB | 940 × 1672 | VinUni master | `41836ee96c2e369db01856c2c03011a0bbf31c2750a42897b90fb43ab9f0326a` |
| ART-M01 | [assets/sources/monsters/mon-01-base-v01.png](../assets/sources/monsters/mon-01-base-v01.png) | PNG · RGBA | 1254 × 1254 | Monster Base HÓA SINH | `f9d128545f8ef0b1f347b6b620aca74735c73d996f52f7679be7e8041f7cae84` |
| ART-M02 | [assets/sources/monsters/mon-01-turnaround-v01.png](../assets/sources/monsters/mon-01-turnaround-v01.png) | PNG · RGBA | 1672 × 941 | Hình học và turnaround monster | `d1a48bbdb5bb40033230c76a29bdb41a59bca157d0a01050179f7b45ca800861` |
| ART-M03 | [assets/sources/monsters/mon-01-expressions-v01.png](../assets/sources/monsters/mon-01-expressions-v01.png) | PNG · RGBA | 1536 × 1024 | Sheet biểu cảm monster | `2e88061f17d70a21341cb997713254663a664bab6ba7984570002cadb8831c87` |
| ART-M04 | [assets/sources/monsters/mon-01-poses-v01.png](../assets/sources/monsters/mon-01-poses-v01.png) | PNG · RGBA | 1536 × 1024 | Sheet pose monster | `9bc413235d4944ac248d6832d0713c5cf231a250a73b1315b87808cd492239b0` |

ART-M03 dùng SHA-256 đã đính chính trong Phase C và kiểm lại trong C3/SP01-CLOSE.

### Ảnh tham chiếu riêng

| Asset | Đường dẫn thực tế | Định dạng thực | Kích thước px | Vai trò |
|---|---|---|---|---|
| REF-IMG-01 | `assets/references/characters/chi-mai/red-dress-original.webp` | JPEG | 548 × 1536 | Ảnh tham chiếu riêng · FR-Q02 |
| REF-IMG-02 | `assets/references/characters/chi-mai/taekwondo-original.webp` | JPEG | 909 × 909 | Ảnh tham chiếu riêng · FR-Q02 |
| REF-IMG-03 | `assets/references/characters/chi-mai/viet-duc-original.webp` | JPEG | 680 × 1337 | Ảnh tham chiếu riêng · FR-Q02 |
| REF-IMG-04 | `assets/references/environments/dormitory-original.webp` | WebP | 2560 × 1707 | Ảnh tham chiếu riêng · FR-Q02 |
| REF-IMG-05 | `assets/references/environments/vinuni-original.webp` | WebP | 1500 × 1000 | Ảnh tham chiếu riêng · FR-Q02 |

FR-Q02 xác nhận danh tính các ảnh tham chiếu riêng. Metadata là kết quả kiểm kê intake. REF-IMG-01–03 có dữ liệu JPEG dưới đuôi `.webp`. FC-02 giữ nguyên đường dẫn, đuôi và byte. Các đường dẫn riêng ghi dạng văn bản và nguồn chỉ dùng cục bộ.

## Bộ mẫu bàn giao cho SPIKE-02

| Mẫu | Nguồn | Working copy | Định dạng · kích thước |
|---|---|---|---|
| S01 | ART-C01 | [assets/working/spike-01/s01-char-01-base-working-v01.png](../assets/working/spike-01/s01-char-01-base-working-v01.png) | PNG RGBA · 192 × 320 |
| S02 | ART-C03 | [assets/working/spike-01/s02-char-01-taekwondo-working-v01.png](../assets/working/spike-01/s02-char-01-taekwondo-working-v01.png) | PNG RGBA · 192 × 320 |
| S03 | ART-C04 | [assets/working/spike-01/s03-char-01-viet-duc-working-v01.png](../assets/working/spike-01/s03-char-01-viet-duc-working-v01.png) | PNG RGBA · 192 × 320 |
| S04 | ART-M01 | [assets/working/spike-01/s04-mon-01-base-working-v01.png](../assets/working/spike-01/s04-mon-01-base-working-v01.png) | PNG RGBA · 224 × 224 |
| S05 | ART-E01 | [assets/working/spike-01/s05-env-01-dormitory-working-v01.png](../assets/working/spike-01/s05-env-01-dormitory-working-v01.png) | PNG RGB · 360 × 640 |
| S06 | ART-E02 | [assets/working/spike-01/s06-env-02-vinuni-working-v01.png](../assets/working/spike-01/s06-env-02-vinuni-working-v01.png) | PNG RGB · 360 × 640 |

Bộ v01 được duyệt để bàn giao dựng cảnh tĩnh và được sao chép sang production cho preview PACK-10. Phạm vi mẫu tĩnh được ghi riêng với nghiệm thu animation production. Giữ S02 v01 trong bộ này. [S02 v02](../assets/working/spike-01/s02-char-01-taekwondo-working-v02.png) là bản sửa cục bộ bốn pixel đã kiểm chứng kỹ thuật, chờ nghiệm thu thị giác trước khi thay thế v01.

## Prototype và fixture kỹ thuật

| Mốc | Đường dẫn | Phạm vi |
|---|---|---|
| SPIKE-02 | [Prototype cảnh tĩnh](../spikes/spike-02-scene-composition/index.html) | Hai cảnh nghiệm thu ở raster 360 × 640 với S01–S06 v01. |
| SPIKE-03 | [Prototype](../spikes/spike-03-animation-renderer/index.html) · [PNG](../spikes/spike-03-animation-renderer/fixtures/diagnostic-sprite-sheet.png) · [Manifest](../spikes/spike-03-animation-renderer/fixtures/diagnostic-animation-manifest.json) | Canvas 360 × 640, PNG RGBA 280 × 80, manifest 0.1 và bốn clip chẩn đoán. Chủ dự án đã nghiệm thu thị giác fixture. |
| SPIKE-04 | [Prototype](../spikes/spike-04-state-synchronization/index.html) · [Bộ kiểm thử](../spikes/spike-04-state-synchronization/tests.js) · [Ma trận nghiệm thu](references/quality/acceptance-criteria.md#spike-04--kết-quả-nghiệm-thu) | Đồng bộ state, clock, input và animation event với canvas 360 × 640. Chủ dự án đã nghiệm thu. Audio cue mô phỏng, chuyển tab thật chưa kiểm chứng riêng. |
| SPIKE-05A | [Prototype](../spikes/spike-05a-recording-feasibility/index.html) · [Bộ kiểm thử](../spikes/spike-05a-recording-feasibility/tests.js) · [Ma trận nghiệm thu](references/quality/acceptance-criteria.md#spike-05a--kết-quả-nghiệm-thu) | Ghi thử Canvas 720 × 1280 và audio game. Đã nghiệm thu khả thi ban đầu, với giới hạn theo trình duyệt. |
| SPIKE-05B | [Prototype](../spikes/spike-05b-recording-lifecycle/index.html) · [Bộ kiểm thử](../spikes/spike-05b-recording-lifecycle/tests.js) | Vòng đời Canvas và audio game. Đã nghiệm thu với giới hạn. |
| SPIKE-06 | [Ma trận kiểm chứng](references/quality/acceptance-criteria.md#spike-06--kiểm-chứng-tương-thích) · [Ma trận môi trường](references/technical/performance-compatibility-guideline.md#ma-trận-tương-thích) | Tái kiểm SPIKE-05B và theo dõi SP06-D01/D02. |

## Mẫu animation đã nghiệm thu

| Mẫu | Tài sản | Phạm vi đã nghiệm thu |
|---|---|---|
| CH-AN01 v02 | [Sheet](../assets/working/ch-an01/assembly/ch-an01-red-dress-selection-idle-v02.png) · [Manifest](../assets/working/ch-an01/assembly/ch-an01-red-dress-selection-idle-v02.json) | Red Dress Selection Idle, 6 frame, 160 ms/frame, 960 ms/vòng. [Bằng chứng G06-06](references/quality/acceptance-criteria.md#g06-06--checklist-nghiệm-thu-ch-an01). |

## Tài nguyên art production · PACK-10

[Art Registry](../assets/manifests/art-registry.json) liệt kê đúng 15 mục với đường dẫn runtime tường minh cho 19 tệp. [Preview localhost](http://127.0.0.1:8069/) dùng các bản sao production. Working copies và nguồn thiết kế tiếp tục được lưu theo đường dẫn hiện có.

| Nhóm | Đường dẫn production | Tệp trong registry |
|---|---|---:|
| Character Selection Idle | [characters/selection](../assets/production/characters/selection/) | 6 · Red Dress v02, Taekwondo v01, Việt Đức v01, mỗi clip gồm PNG và JSON |
| Character tĩnh | [characters/static](../assets/production/characters/static/) | 3 · S01–S03 v01 |
| Monster | [monsters](../assets/production/monsters/) | 3 · S04 v01 và PNG/JSON MON-AN01 |
| Environment và Opening | [environments](../assets/production/environments/) | 3 · S05/S06 v01 và nền Opening |
| UI và Birthday Card | [ui](../assets/production/ui/) | 4 · ba họa tiết UI và nền thiệp |

## Nguồn đã nhận và khoảng trống đồng bộ

Master Prompt 00 V1.0, AUTH-01–AUTH-06, Sprite Technical Standardization V1.0, hai Amendment V1.1 và Master Prompt 06A V1.1 đã được cung cấp trong chat. REF-T01, REF-Q01 và REF-Q02 đã đồng bộ các phần áp dụng cho SP01-CLOSE. Task và phê duyệt SPIKE-04 V1.0 được ghi trong chat. REF-T02, REF-Q01 và REF-Q02 ghi nhận bằng chứng SPIKE-04. Task, phê duyệt và nghiệm thu SPIKE-05A V1.0 được ghi trong chat. REF-T03, REF-Q01 và REF-Q02 ghi bằng chứng ghi hình khả thi ban đầu. Các khoảng trống đồng bộ AUTH trong REF product, design, media và compatibility vẫn được theo dõi. Lịch sử quiz và ánh xạ ID chưa khôi phục vẫn được ghi là thiếu nguồn. Nội dung thiệp đã chốt nguyên văn theo [CARD-01–02](references/design/birthday-card-guideline.md#trải-nghiệm-và-bố-cục). Runtime cho nội dung V3.0 chờ Master 04. Tệp BGM còn chờ chủ dự án.

Master Prompt 01 V3.0 đã được cung cấp và duyệt đồng bộ vào các REF hiện có. [Master 01 · Production Lock](decisions/decision-register.md#master-01--production-lock-v30) liên kết yêu cầu audio, Battle, Monster, media, thiệp và phát hành.

Final Technical Review V1.0 và Animation Production Amendment V1.2 là nguồn cho phần baseline CH-AN01 đã đối chiếu. Định nghĩa nguyên văn từng AP-01–AP-09 trong Animation Production Specification V1.0 còn thiếu nguồn đối chiếu. [Trạng thái](project-status.md) và [sổ quyết định](decisions/decision-register.md) ghi trạng thái gate và phạm vi bằng chứng.
