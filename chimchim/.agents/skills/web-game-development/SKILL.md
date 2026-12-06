---
name: web-game-development
description: Use when an authorized chimchim prototype or technical spike touches Canvas 2D, rendering, input, game state, or timing.
---

# Web Game Development

## Project Scope
Chỉ áp dụng trong `happi/chimchim/`. Tuân theo [AGENTS.md](../../../AGENTS.md).

## Objective
Kiểm chứng hướng Canvas 2D qua đầu vào, trường hợp và kết quả có thể tái hiện.

## Responsibilities
Responsive rendering, scene, animation, state, clock, input, pause/resume và ranh giới lỗi.

## Required References
[REF-P02](../../../docs/references/product/user-workflow-guideline.md), [REF-D05](../../../docs/references/design/ui-ux-guideline.md), [REF-D06](../../../docs/references/design/animation-guideline.md), [REF-T01](../../../docs/references/technical/sprite-technical-standardization-guideline.md), [REF-T02](../../../docs/references/technical/game-architecture-guideline.md), [REF-T03](../../../docs/references/technical/audio-recording-export-guideline.md), [REF-T04](../../../docs/references/technical/performance-compatibility-guideline.md), [REF-Q02](../../../docs/references/quality/technical-spike-plan.md).

## Workflow
1. Xác nhận spike được duyệt, workflow cần dùng và trạng thái nguồn.
2. Tách thí nghiệm theo kế hoạch. Ánh xạ input về event và dùng state/clock cho chuyển cảnh, animation và countdown.
3. Kiểm tra resize, pause/resume, input lặp, lỗi loader và hành vi fallback và phối hợp skill media khi có ghi hình.
4. So sánh với tiêu chí và ghi đề xuất kỹ thuật kèm bằng chứng.

**Production-first.** For production, start from the authorized batch and reuse verified modules. Smoke-test the affected workflow and any failure path needed to continue safely. Run full regression in Consolidated Final QA.

## Technical Constraints
Canvas 2D là hướng đầu. Framework production PENDING. Giữ nearest-neighbor và xác minh thông số qua phép đo.

## Output Requirements
Báo cáo spike gồm môi trường, đầu vào, thao tác, kết quả, lỗi, giới hạn và quyết định còn chờ.

Report the tested environment, actual smoke results and deferred production verification.

## Acceptance Requirements
Triển khai chỉ trong phạm vi spike đã duyệt, xác nhận behavior theo nguồn và giữ bằng chứng tái hiện.

## Restrictions
Không bắt đầu spike hoặc thêm framework chỉ dựa trên tài liệu foundation. Giữ mã thí nghiệm tách production.
