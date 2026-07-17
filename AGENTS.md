# TaxFlow Project Instructions

These instructions apply to every future Codex task in this repository.

## Project identity

- Folder name: `taxflow-ai`
- Product name: TaxFlow
- Product type: AI Engineer candidate case-study prototype
- Domain: Client and CPA tax workflow platform

## Product objective

Build a professional, realistic, and clickable frontend prototype that demonstrates:

1. Source Document Traceability
2. Client and CPA Collaboration
3. First-Time User Orientation
4. Context-Preserving Navigation
5. Role-Aware Experiences
6. Return Status and Progress
7. Actionable CPA Dashboard
8. Clickable versus Editable Affordances
9. Navigable Complexity
10. Trustworthy AI

## Technology

- React
- TypeScript
- Vite
- React Router
- Lucide React icons
- Plain CSS using CSS custom properties
- Strict TypeScript
- Typed hardcoded mock data
- Mock asynchronous functions
- Local React state
- `localStorage` only when useful

## Do not use

- Real backend
- Database
- Real authentication
- Real OCR
- External AI API
- Real tax filing
- Real tax calculations
- Redux
- Large UI component framework
- Unnecessary dependencies
- Real client information
- API keys or credentials

## Product-design rules

- Prioritize frontend quality.
- Use calm and professional financial-product styling.
- Do not create a generic analytics dashboard.
- Do not add decorative charts that do not support decisions.
- Every status must communicate the current state, owner, and next action.
- Every AI recommendation must communicate evidence, confidence, uncertainty, and available actions.
- Internal CPA notes must never appear in client mode.
- Staff and clients may receive different levels of detail.
- Editable, read-only, locked, verified, AI-generated, and approval-required fields must have consistent visual states.
- Use realistic but fictional users and data.
- Clearly disclose simulated behavior.
- Include keyboard support and visible focus indicators.
- Include loading, empty, error, success, and no-results states where relevant.

## Project-root rule

- The current `taxflow-ai` directory is the project root.
- Never create a nested `taxflow-ai` folder.
- `package.json` and `src` must be directly inside `taxflow-ai`.

## Task behavior

### Before editing

1. Read `AGENTS.md`.
2. Inspect the relevant existing files.
3. Briefly state the implementation plan.
4. List files expected to change.
5. State assumptions and risks.

### While editing

1. Modify only files related to the current task.
2. Preserve working functionality.
3. Reuse existing components and styles.
4. Do not silently replace the architecture.
5. Do not begin another task.
6. Do not commit automatically.
7. Do not hide errors.
8. Do not report tests as passed unless they were run successfully.

### After every implementation task

Return this exact report structure and then stop to wait for approval:

# TASK REVIEW

## 1. Completion status

State Complete, Partially complete, or Blocked and explain why.

## 2. Files changed

List every created, modified, or deleted file.

## 3. User-visible changes

Explain exactly what users can now see and do.

## 4. Technical changes

Explain components, routes, types, state, data, and utilities changed.

## 5. Commands executed

List every command actually run and its result.

## 6. Validation results

Report:

- TypeScript
- Lint
- Tests, when configured
- Production build
- Manual verification

## 7. Manual verification steps

Give exact numbered testing instructions.

## 8. Mocked or simulated behavior

List everything that is simulated.

## 9. Known limitations

List incomplete behavior and risks.

## 10. Diff summary

Summarize added, modified, and deleted files.

## 11. Project structure check

Confirm:

- `package.json` is directly inside `taxflow-ai`
- `src` is directly inside `taxflow-ai`
- No nested `taxflow-ai` folder exists

## 12. Recommended next task

Recommend only one next task.

Stop after the TASK REVIEW and wait for approval.
