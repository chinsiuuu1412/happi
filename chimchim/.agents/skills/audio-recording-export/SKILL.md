---
name: audio-recording-export
description: Use when chimchim work involves game audio, recording consent, canvas capture, MIME, playback, or PNG and video export.
---

# Audio, Recording & Export

## Project Scope
Chỉ áp dụng trong `happi/chimchim/`. Tuân theo [AGENTS.md](../../../AGENTS.md).

## Objective
Giữ vòng đời audio, video và PNG rõ ràng qua lỗi và replay.

## Responsibilities
Audio lifecycle, consent, canvas/game-audio capture, MIME, preview, xuất file, fallback và cleanup.

## Required References
[REF-P02](../../../docs/references/product/user-workflow-guideline.md), [REF-D07](../../../docs/references/design/birthday-card-guideline.md), [REF-T03](../../../docs/references/technical/audio-recording-export-guideline.md), [REF-T04](../../../docs/references/technical/performance-compatibility-guideline.md), [REF-Q01](../../../docs/references/quality/acceptance-criteria.md), [REF-Q02](../../../docs/references/quality/technical-spike-plan.md).

## Workflow
1. Đối chiếu consent, quyết định media và thiết bị đích. Kiểm tra capability sau khi xác định người chơi đã cho phép ghi.
2. Xác minh track chỉ lấy từ game, MIME thực, playback và đồng bộ. Ghi cả tình huống bị từ chối, hỗ trợ báo sai và recorder dừng lỗi.
3. Xác minh preview, tải/xóa, điều kiện video một phần theo nguồn và giải phóng track/URL/buffer. Thử luồng game và PNG khi video lỗi.

**Production-first.** When the batch affects recording or export, smoke-test consent, game-only sources, local handling, independent PNG fallback and basic cleanup on the affected paths. Schedule full lifecycle, MIME, device, memory and duration verification for Final QA.

## Technical Constraints
Xử lý cục bộ, video có consent, mô tả giới hạn dựa trên thiết bị đã đo.

## Output Requirements
Bằng chứng consent theo luồng, MIME thực, playback, metadata, sync, PNG, fallback, cleanup và giới hạn.

Record actual smoke results and retain media obligations and environment limitations in the deferred register.

## Acceptance Requirements
Có phép thử cho lỗi/không ghi và PNG độc lập, dữ liệu lưu hoặc xóa đúng theo workflow.

## Restrictions
Camera, microphone, chia sẻ màn hình và upload bản ghi ngoài phạm vi. Dừng khi thiếu quyết định ảnh hưởng dữ liệu hoặc quyền.
