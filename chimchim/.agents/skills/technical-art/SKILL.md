---
name: technical-art
description: Use when chimchim artwork needs an audit, metadata inspection, or authorized sprite normalization in Pixelorama or GIMP.
---

# Technical Art

## Project Scope
Chỉ áp dụng trong `happi/chimchim/`. Tuân theo [AGENTS.md](../../../AGENTS.md).

## Objective
Định danh artwork duyệt và giữ nhận diện khi chuyển đổi kỹ thuật.

## Responsibilities
Kiểm tra metadata, alpha, grid, palette, bbox, frame cell, anchor, offset và tiêu chí nhận production.

## Required References
[REF-D01](../../../docs/references/design/art-bible.md), [REF-D02](../../../docs/references/design/character-design-guideline.md), [REF-D03](../../../docs/references/design/monster-design-guideline.md), [REF-D04](../../../docs/references/design/environment-design-guideline.md), [REF-D06](../../../docs/references/design/animation-guideline.md), [REF-T01](../../../docs/references/technical/sprite-technical-standardization-guideline.md), [REF-Q01](../../../docs/references/quality/acceptance-criteria.md), [REF-Q02](../../../docs/references/quality/technical-spike-plan.md).

## Workflow
1. Đối chiếu file và bằng chứng duyệt với lock. Ghi đường dẫn, định dạng, byte, kích thước, readability và nhận diện.
2. Nếu đã được phép chuẩn hóa, tạo bản làm việc. Kiểm tra alpha thật, lưới và palette trong Pixelorama, dùng GIMP khi cần.
3. Đo bbox và cell, xác định anchor/offset trên từng frame. Phát thử để phát hiện clipping và rung anchor.
4. Đối chiếu bản làm việc với source, manifest và tiêu chí artwork/sprite trước khi đề nghị sử dụng.

**Production-first.** Reuse the accepted Red Dress and Taekwondo pipelines. Measure the actual source artwork. Batch normalization, assembly and preview within the authorized scope. Check readability, frame rectangles, manifest resolution and basic playback. Obtain approval for material deviations.

## Technical Constraints
Giữ source immutable. Dùng thông số đo được và tách shadow/VFX.

## Output Requirements
Inventory, ánh xạ nguồn và phê duyệt, số đo, bằng chứng, ngoại lệ, quyết định còn chờ.

Record the sample measurements and smoke evidence needed for review. Record broader production verification in the deferred register.

## Acceptance Requirements
Asset đọc được, đúng nhận diện, sai khác giải thích được, nguồn nguyên trạng. Chỉ xác nhận production khi có bằng chứng từ giai đoạn phù hợp.

## Restrictions
Audit chỉ đọc cho đến khi được duyệt. Dừng khi thiếu nguồn, không tạo ảnh thế chỗ hoặc tự đổi tên asset.
