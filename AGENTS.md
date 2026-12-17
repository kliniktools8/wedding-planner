# WEDDING PLANNER — AGENT RULES

## Project
- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Motion
- Package manager: pnpm

## Core Rules
1. Inspect only files relevant to the active task.
2. Never scan the entire repository unless explicitly requested.
3. Preserve existing architecture and business logic.
4. Do not redesign existing UI without approval.
5. Do not modify unrelated files.
6. Do not install dependencies without approval.
7. Preserve LocalStorage keys and data structures.
8. Reuse existing components and design tokens.
9. Avoid unnecessary refactoring.
10. Never claim a test passed unless it was actually executed.

## Development Workflow
1. Read the active task scope.
2. Inspect relevant source files.
3. Implement only approved changes.
4. Run relevant quality checks.
5. Report changed files and test results.
6. Stop and wait for explicit approval.

## Quality Control

Available commands:
- `pnpm exec tsc --noEmit`
- `pnpm lint`
- `pnpm build`

If a command fails:
- Identify whether the issue is related to current changes.
- Fix only relevant issues.
- Do not repeatedly run unrelated checks.

## Approval Policy
- Never proceed to the next development stage automatically.
- Never expand the approved scope.
- Wait for explicit user approval before starting another stage.

## Reporting Format
Keep reports concise:
1. Summary.
2. Changed files.
3. Important implementation details.
4. TypeScript result.
5. ESLint result.
6. Build result.
7. Remaining issues.

Do not repeat the complete project history or PRD in every report.

## AI Agent Efficiency & Quota Optimization

### Context Management
1. Read only files directly related to the active task.
2. Do not read the entire PRD or project documentation unless necessary.
3. Read only the relevant section of a PRD or technical document.
4. Do not repeatedly inspect files that have not changed.
5. Use existing audit results and project status reports when still relevant.
6. Prefer targeted searches over full repository searches.

### Implementation Efficiency
1. Use one agent for small and medium tasks.
2. Avoid parallel agents unless the task genuinely requires independent work.
3. Group closely related changes into one approved task.
4. Do not investigate unrelated warnings or errors.
5. Do not repeat explanations already documented in AGENTS.md.
6. Avoid unnecessary code rewrites and full-file replacements.

### Audit & Quality Control
1. Separate implementation and audit when the task is complex.
2. For small changes, perform focused implementation and verification.
3. Review `git diff` before reporting completed changes.
4. Run each relevant quality check only when necessary.
5. Do not repeat a successful build if no source changes occurred afterward.
6. Request full source files only when necessary for code review.

### Documentation Management
1. Keep AGENTS.md concise and use it for permanent project rules.
2. Keep detailed PRDs in separate documentation files.
3. Read only the PRD relevant to the active development stage.
4. Maintain a concise PROJECT_STATUS.md containing:
   - Current development stage.
   - Last completed stage.
   - Changed files.
   - Quality check results.
   - Known issues.
   - Next approved task.

### Task Completion
1. Provide a concise implementation report.
2. Include only relevant code changes and test results.
3. Do not automatically start another task.
4. Stop and wait for explicit user approval.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
