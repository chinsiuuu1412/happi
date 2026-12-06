# AGENTS.md

## 1. Project Identity

- Project Name: chimchim.
- Product: Interactive Birthday Card — Chi Mai.
- Project Type: Personalized interactive birthday web game.
- Project Root: happi/chimchim/.
- Parent Workspace: happi/.
- Art Style: 16-bit Pixel Art RPG.
- Target Platforms: Mobile and desktop browsers.
- Current Stage: Step 06A — Final Technical Review. Step 06A remains open.

## 2. Project Scope Isolation

This document and all project-specific skills, references, prompts, assets and technical guidelines apply exclusively to the chimchim project.

The project root is the chimchim directory.

All relative paths in project-specific documents must be resolved from the chimchim project root unless explicitly stated otherwise.

Do not treat the parent happi directory as the project root.

### In-scope directories

- chimchim/.agents/
- chimchim/docs/
- chimchim/assets/
- chimchim/spikes/
- chimchim/tools/
- chimchim/src/
- chimchim/public/
- chimchim/tests/
- chimchim/dist/

### Out-of-scope directories

- Other projects inside happi/.
- Parent workspace documentation.
- Workspace-level skills belonging to other projects.
- Shared resources outside chimchim/ unless explicitly authorized.

Do not scan unrelated project content unnecessarily.

Do not create, modify, move, delete or replace files outside chimchim/.

Do not propagate chimchim-specific requirements to other projects.

Existing applicable parent-level agent instructions remain in effect.

If parent instructions conflict with project requirements, report the conflict and request resolution.

## 3. Primary Objective

Build a high-quality interactive birthday game while preserving all approved gameplay, character, monster, environment and user-experience decisions.

The project owner retains final control over design, architecture, implementation scope and release decisions.

## 4. Mandatory Working Rules

AI agents must:

- Read relevant project-specific skills and references.
- Inspect the actual chimchim project structure.
- Preserve approved source artwork.
- Preserve approved design locks.
- Distinguish approved requirements from technical proposals.
- Identify missing information and conflicting requirements.
- Report technical risks and limitations.
- Request approval before modifying project files.

## 5. File Modification Protocol

Before creating, editing, replacing, moving or deleting files, provide:

1. Intended objective.
2. Exact affected paths.
3. Proposed changes.
4. Reason for each change.
5. Expected outputs.
6. Risks and dependencies.
7. Acceptance criteria.

Wait for explicit approval.

Approval for one task does not authorize unrelated changes.

Do not automatically create additional skills, references, reports or configuration files.

## 6. Git Rules

Git operations are exclusively managed by the project owner.

AI agents must not execute any Git commands.

Do not commit, push, pull, merge, rebase, switch branches or modify repository history.

## 7. Source of Truth

Use approved project references and the chimchim decision register.

Approved source artwork is authoritative for visual identity.

Approved gameplay references are authoritative for game behavior.

Technical proposals remain unverified until supported by evidence.

When documents conflict:

- Identify the exact conflicting requirements.
- Check explicitly approved amendments.
- Explain the impact.
- Request resolution if necessary.

Do not silently choose a conflicting requirement.

## 8. Project-specific Skills

Use the relevant skills located inside chimchim/.agents/skills/:

- project-orchestrator
- technical-art
- web-game-development
- audio-recording-export
- quality-assurance

Load only references relevant to the current task.

Do not install these skills globally.

Do not copy these skills into other projects.

## 9. Current Technical Direction

- Initial renderer: JavaScript Canvas 2D.
- Candidate logical canvas: 360 × 640.
- Game aspect ratio: 9:16.
- Sprite storage: PNG and JSON manifests.
- Source artwork: immutable.
- Recording: local game content and game audio only.
- Production framework: pending technical verification.

Do not introduce new frameworks or dependencies without approval.

## 10. Technical Spike Rules

Implement only the requested technical spike.

Keep experimental implementation separate from production source code.

Do not proceed to the next spike automatically.

Do not mass-produce sprites before the required technical gates are approved.

For remaining production, follow [Production-first workflow](docs/references/quality/technical-spike-plan.md#quy-trình-production-first). Reuse verified tools. Propose a new spike only when a genuine production blocker requires investigation.

## 11. Privacy

- Do not access camera or microphone.
- Do not request screen-sharing permission.
- Do not record without consent.
- Do not upload recordings.
- Do not expose private reference photographs in public deployment assets.
- Do not include unnecessary personal information in logs.

## 12. Reporting

After each task, report:

- Completed work.
- Files created or modified.
- Tests actually performed.
- Actual results.
- Remaining issues.
- Technical limitations.
- Pending decisions.
- Recommended next step.

For production batches, use the nine-item handover in REF-Q02. Report actual smoke results and link deferred verification to the existing register.

Do not fabricate successful tests.

## 13. Stop Conditions

Stop and request approval when:

- A design lock would need modification.
- Required source assets are missing.
- Technical requirements conflict.
- A new dependency is required.
- Implementation scope must expand.
- A task requires access outside chimchim/.
- An acceptance criterion cannot be satisfied.
- The next approval gate has not been passed.

For production, stop the affected work for genuine blockers, critical integrity or privacy issues, or missing required authorization. Record non-blocking defects with the existing severity definitions and continue the authorized work. Public release requires mandatory Final QA.
