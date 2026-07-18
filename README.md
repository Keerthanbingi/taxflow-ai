# TaxFlow

## Overview

TaxFlow is a clickable, AI-powered tax-workflow prototype for a fictional tax firm, its staff, and an individual client. It follows Jordan Lee's simulated 2025 return from CPA prioritization through field-level source review, an explainable AI recommendation, a contextual client question, and the client's response. The frontend is functional; all tax, document, AI, messaging, upload, and filing behavior is simulated.

## Challenges addressed

| Challenge | Screen | Demonstrated interaction |
| --- | --- | --- |
| Source Document Traceability | `/returns/return-jordan-2025?field=field-wages` | Select a field, inspect its exact document page and box, follow the extraction/transformation path, and move between fields. |
| Client and CPA Collaboration | `/returns/return-jordan-2025/issues/issue-interest-conflict?field=field-interest` | Review object-linked messages, switch between a client-visible message and internal note, assign the next owner, and create a simulated request. |
| First-Time User Orientation | `/client/home` | See one prominent next action, its urgency, why it matters, who reviews it, onboarding progress, and completed work. |
| Context-Preserving Navigation | Return, issue, document, and request routes | Use breadcrumbs and related-object links; Return to Review restores the selected field through `?field=`. |
| Role-Aware Experiences | Global role switcher | Switch among Maya, Alex, Jordan, and Taylor; navigation and visible operational detail change with the selected role. |
| Return Status and Progress | Dashboard, return workspace, issue, and client home | See what happened, what is happening, what happens next, who acts next, and how a blocker is resolved. |
| Actionable CPA Dashboard | `/cpa/dashboard` | Rank 181 returns with deterministic reasons, search and combine filters, sort the queue, reset scope, and open the fully implemented Jordan return directly. |
| Clickable versus Editable Affordances | Return field list and selected-field panel | Distinguish editable, read-only, locked, verified, AI-generated, and approval-required states using labels, icons, helper text, and consistent styling. |
| Navigable Complexity | Dashboard and return workspace | Use search, filters, summary/detail modes, section grouping, result limits, progressive disclosure, and persistent selected-field context. |
| Trustworthy AI | Interest field recommendation | Review evidence, confidence, uncertainty, value impact, and disclosures; accept, correct, dismiss, retry, reopen, or undo a simulated recommendation. |

## Technology

- React and strict TypeScript
- Vite for development and production builds
- React Router for routes, deep links, and browser history
- Lucide React for icons
- Plain CSS with custom properties and responsive breakpoints
- Typed hardcoded fixtures and deterministic mock-return generation
- Shared session-local React state for the connected demonstration workflow
- `localStorage` for the selected role and client-demo progress
- Mocked delayed functions for AI, collaboration, and client submissions
- Vitest, jsdom, and React Testing Library for focused tests

No backend, database, external AI service, OCR service, or tax engine is used.

## Running locally

Requires a current Node.js installation with npm.

```bash
# Install dependencies
npm install

# Start development
npm run dev

# Run lint
npm run lint

# Run tests once
npm run test

# Create a production build
npm run build

# Preview the production build
npm run preview
```

Vite prints the exact local URL after `npm run dev` or `npm run preview` starts.

## Demo users

- **Maya Chen — CPA/preparer:** owns preparation work, reviews evidence, and communicates with clients.
- **Alex Rivera — reviewer:** focuses on review-ready returns and approval issues.
- **Jordan Lee — client:** sees a deliberately small navigation model, plain-language status, and outstanding requests.
- **Taylor Morgan — administrator:** sees firm, team, and workload-oriented navigation.

Use the user-and-role selector in the top header. Switching to Jordan routes to `/client/home`; switching to Maya routes to `/cpa/dashboard`. The selection is stored locally for the prototype. This is a workspace simulation, not authentication.

## Three-minute demo

1. Open the CPA dashboard.
2. Explain why Jordan Lee is prioritized.
3. Open Jordan's return.
4. Select Wages.
5. Show W-2 Box 1.
6. Explain the trace path.
7. Open an AI recommendation.
8. Explain evidence and uncertainty.
9. Accept or correct the recommendation.
10. Open the connected issue.
11. Show an internal note.
12. Send a client-visible request.
13. Switch to the client.
14. Show the clear next action.
15. Respond.
16. Show updated progress.
17. Switch back to CPA.

## Implemented behavior

- Role-aware desktop and compact navigation with a persistent simulated role selection
- Staff-route protection when the active role is Jordan
- Deterministic generation and truthful priority ordering for 180 scale-only returns plus Jordan's separately featured demonstration return
- Work-queue search across client, return, owner, and status
- Combined owner, status, urgency, blocker, due-date, and AI-risk filters
- Priority, due-date, client-name, and last-activity sorting
- Loading, empty, error, retry, and no-results queue states
- Return summary/detail modes, section navigation, field search, and state filters
- Field selection preserved in a URL query parameter
- Field-to-document traceability with highlighted simulated source regions, page navigation, zoom, transformation details, conflicts, calculations, and missing-source recovery
- Simulated AI accept, correction, dismissal, failure/retry, audit history, reopen, and current-session undo
- Contextual issue messages, internal notes, client-visible messages, ownership, requests, open/resolved state, and mocked send feedback that remain coherent across the demo's route and role changes
- Client onboarding, document-request and clarification flows, selected-file simulation, progress, failure/retry, success, and locally updated return progress
- Audience-aware return-status wording and internal-note filtering
- Keyboard focus, accessible labels, modal/drawer focus management, Escape behavior, responsive layouts, and reduced-motion support

## Simulated behavior

- **Authentication:** the role switcher changes a local UI context; it does not verify identity.
- **Database:** fixtures live in the frontend bundle; no database is queried.
- **OCR:** source regions and extracted values are hardcoded; no document is read.
- **Tax calculations:** AGI and all amounts are fixed fictional examples, not tax advice or live calculations.
- **AI:** recommendations, confidence, uncertainty, and failures are deterministic mock data.
- **Messaging:** messages and notes update shared session-local React state only; nothing is sent.
- **Uploading:** choosing a file creates fictional file metadata; no file leaves the browser.
- **Backend persistence:** most workflow changes reset on refresh; selected role and client progress may persist in `localStorage`.
- **Notifications:** no email, SMS, push, or in-app delivery service is connected.
- **Filing:** the prototype never prepares, transmits, or files a tax return.

## Design decisions

- **Traceability:** field, source region, extracted value, transformation, and destination stay in one synchronized review workspace.
- **Trustworthy AI:** recommendations pair confidence with evidence, uncertainty, value impact, human actions, and an audit record instead of presenting certainty.
- **Role-aware design:** one shell changes navigation, language, and operational detail; client mode filters internal notes before rendering.
- **Actionable dashboard:** queue rank and plain-language reasons lead directly to work; counts support decisions rather than decorative reporting.
- **Status wording:** every active stage explains past, present, next action, owner, blocker, and resolution with simpler client copy.
- **Contextual collaboration:** messages and requests belong to a return issue, field, source document, and AI recommendation—not a generic inbox.
- **Progressive disclosure:** summary/detail modes, field filters, collapsible explanations, evidence panels, and limited queue rendering keep depth available without showing everything at once.
- **Interaction states:** text, icons, borders, helper copy, focus, and disabled explanations reinforce color so editable and protected states remain distinguishable.

## Accessibility

TaxFlow uses semantic landmarks and headings, associated form labels, accessible icon-button names, visible focus indicators, keyboard-selectable fields, and status/error announcements. Native dialogs provide modal behavior, Escape handling, focus restoration, and background isolation. Status and field states use text and icons rather than color alone. The palette is designed for readable financial-product contrast, motion is reduced when requested, and layouts were checked around 1440, 1280, 1024, 768, and 390 pixels.

## Testing

Focused tests cover deterministic priority scoring, work-queue ordering, combined dashboard filters, role-aware navigation, client navigation restrictions, internal-note exclusion, traceability lookup, deep-link parsing, AI accept/correct/dismiss/undo transitions, status next-action selection, and document-request completion. The suite intentionally tests critical decisions and workflow state instead of pursuing exhaustive component coverage.

Run it with:

```bash
npm run test
```

## Known limitations

- Route guards and role permissions are frontend demonstrations, not security boundaries.
- Only Jordan Lee's return has a complete review, evidence, AI, issue, and client workflow.
- Secondary generated returns prove queue scale and are explicitly labeled non-interactive rather than linking to unavailable workspaces.
- Queue rendering is intentionally limited to the first 30 matches; filtering narrows larger result sets.
- Collaboration and AI audit history are session-local and reset on refresh.
- Client progress uses browser-local storage and is not shared across devices or users.
- The document preview resembles tax forms but is not a PDF renderer and contains no real taxpayer data.
- The prototype has focused automated tests, not production-level end-to-end, visual-regression, security, or tax-accuracy coverage.

## Production next steps

A real implementation would require authenticated and authorized server routes, encrypted document storage, tenant isolation, a durable workflow and audit database, secure messaging and notification delivery, malware-scanned uploads, compliant retention controls, validated OCR and tax engines, governed AI evaluation and monitoring, observability, accessibility certification, end-to-end tests, and review by tax, privacy, security, and legal specialists.
