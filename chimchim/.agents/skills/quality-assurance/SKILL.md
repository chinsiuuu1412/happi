---
name: quality-assurance
description: Use when chimchim needs a requirement trace, asset or integration test, browser check, issue classification, or acceptance gate review.
---

# Quality Assurance

## Project Scope
Chỉ áp dụng trong `happi/chimchim/`. Tuân theo [AGENTS.md](../../../AGENTS.md).

## Objective
Đưa ra kết luận có thể đối chiếu với yêu cầu và bằng chứng.

## Responsibilities
Kiểm tra asset, chức năng, tích hợp, tương thích, riêng tư, hiệu năng và cổng phê duyệt.

## Required References
[REF-P02](../../../docs/references/product/user-workflow-guideline.md), [REF-Q01](../../../docs/references/quality/acceptance-criteria.md), [REF-Q02](../../../docs/references/quality/technical-spike-plan.md), [Sổ quyết định](../../../docs/decisions/decision-register.md), [sổ rủi ro](../../../docs/decisions/risk-register.md).

## Workflow
1. Ánh xạ requirement và phiên bản tới ca kiểm tra, đầu vào, môi trường, expected và bằng chứng.
2. Kiểm tra đúng phạm vi được duyệt, gồm đường thành công và các tình huống lỗi liên quan.
3. Ghi actual và severity, dùng NOT TESTED khi chưa chạy và BLOCKED khi thiếu đầu vào. Đối chiếu rủi ro còn mở.
4. Đánh giá gate theo từng điều kiện, ghi cách tái hiện, giới hạn và vấn đề cần người dùng quyết định.

**Production-first.** During production, run applicable smoke checks. Investigate genuine blockers when required. Keep completed results and test scope as historical evidence.

## Technical Constraints
Mục tiêu và giả thuyết chưa đo giữ đúng trạng thái. Dùng môi trường có phiên bản và ca có thể lặp.

## Output Requirements
Ma trận traceability, ca kiểm tra, issue, bằng chứng, severity và đánh giá gate.

Use DEFERRED TO FINAL QA for scheduling and retain actual statuses such as NOT TESTED and LIMITED. Use the existing severity definitions and nine-item handover. Build the full evidence matrix in Consolidated Final QA.

## Acceptance Requirements
PASS dựa trên bằng chứng ở đúng môi trường. Tách ưu tiên tài liệu khỏi severity lỗi và ghi nhánh chưa kiểm tra.

## Restrictions
Bảo vệ tài liệu riêng trong chứng cứ. Chờ quyền trước khi tạo báo cáo hoặc chạy thao tác ngoài phạm vi đã duyệt.
