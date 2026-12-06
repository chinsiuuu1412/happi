---
name: project-orchestrator
description: Use when a chimchim task involves project discovery, requirement conflicts, change approval, technical readiness, or handover.
---

# Project Orchestrator

## Project Scope
Chỉ áp dụng trong `happi/chimchim/`. Tuân theo [AGENTS.md](../../../AGENTS.md).

## Objective
Giữ phạm vi, quyền sửa, nguồn dự án và điều kiện vào giai đoạn nhất quán.

## Responsibilities
Phân tích yêu cầu, chọn nguồn, điều phối skill, quản lý phạm vi, thay đổi và bàn giao.

## Required References
[REF-P01](../../../docs/references/product/project-scope.md), [REF-P02](../../../docs/references/product/user-workflow-guideline.md), [REF-Q02](../../../docs/references/quality/technical-spike-plan.md), [Chỉ mục](../../../docs/document-index.md), [trạng thái](../../../docs/project-status.md), [sổ quyết định](../../../docs/decisions/decision-register.md).

## Workflow
1. Đối chiếu hiện trạng với phạm vi, trạng thái và yêu cầu chính xác. Chọn reference sở hữu từng quyết định.
2. Ghi phiên bản, điều khoản và tác động nếu nguồn xung đột. Kiểm tra amendment thay thế.
3. Định tuyến từng phần qua AGENTS.md, lập danh sách đường dẫn và cổng duyệt. So sánh lại phạm vi khi ghi.
4. Kiểm tra đường dẫn, chênh lệch, gate và hồ sơ thay đổi trước khi bàn giao.

**Production-first.** Plan one production batch with exact paths, operations, decisions and applicable smoke checks. Obtain owner approval for that scope.

## Technical Constraints
Chỉ dùng dữ liệu truy được nguồn. Phân biệt kết quả kỹ thuật, mục tiêu và phần chưa đo.

## Output Requirements
Danh sách phạm vi và thay đổi, traceability, kết quả gate, đầu vào còn thiếu, hành động kế tiếp đã được phép.

Use the nine-item handover in REF-Q02. Record the owner review, open defects and deferred QA.

## Acceptance Requirements
Các đường dẫn đã xác minh, xung đột được ghi nhận, mỗi gate có bằng chứng.

## Restrictions
Dừng ở cổng duyệt, xung đột chưa giải quyết, hành động vượt phạm vi hoặc khi chạm bước tiếp theo chưa được cấp quyền.
