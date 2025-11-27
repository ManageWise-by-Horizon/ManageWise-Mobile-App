# Service & Bounded Context Audit (Nov 14, 2025)

## 1. Auth & Session Context
- **Implemented**
  - `src/infrastructure/repositories/auth.repository.ts`: login/register with mock API, session persistence in AsyncStorage, update user subscription.
  - `src/presentation/providers/AuthProvider.tsx`: wraps app, exposes `user`, `token`, `login`, `logout`.
  - `src/infrastructure/persistence/storage.service.ts`: thin AsyncStorage wrapper (tokens, onboarding, preferences).
- **Gaps / Next Steps**
  - No MFA or password reset flow.
  - No token refresh / expiration handling.
  - Tests missing for storage failure, corrupted session.

## 2. Project Lifecycle Context
- **Implemented**
  - `project.repository.ts`: fetch & cascade delete with notifications.
  - `project-history.repository.ts`: CRUD for timeline/history events.
  - `project.repository` integrates with `notification.repository` for delete events.
  - Screens: `ProjectsScreen`, `ProjectDetailScreen`, `CreateProjectScreen`, `AIGenerationScreen`.
  - Components: backlog board, permissions summary, history dashboard.
- **Gaps**
  - No repository for milestones/timeline (handled inline via API calls).
  - No optimistic updates / offline cache.
  - Cascade delete depends on hard-coded entity list; lacks unit tests.

## 3. Backlog & Delivery Context
- **Implemented**
  - `task` operations handled inside components via `api-config` (no dedicated repository file yet).
  - `ProjectBacklog`, `ProjectBoard`, `ProjectChat`, sprint generation UI.
- **Gaps**
  - Missing dedicated repository modules for user stories, tasks, sprints causing duplication.
  - No automated QA for drag-n-drop board logic.
  - AI flow does not regenerate sprint plan after manual edits.

## 4. OKRs & Analytics Context
- **Implemented**
  - `okrs.repository.ts`: CRUD, progress calculations in UI.
  - `ProjectOKRs` component.
- **Gaps**
  - No historical trend service (progress over time).
  - No notification when KR target reached.

## 5. Collaboration Context
- **Implemented**
  - `invitation.repository.ts`: invites CRUD, status transitions.
  - `notification.repository.ts`: push-style notifications stored in DB.
- **Gaps**
  - Real-time delivery missing (polling only).
  - Permissions guard only at UI level (no server validation).

## 6. AI & Automation Context
- **Implemented**
  - `gemini.service.ts`: `generateProject`, `extractTextFromFile`, contextual `chat`.
  - `AIGenerationScreen` orchestrates prompts, backlog/OKR creation, permissions.
  - `.env` wires `GEMINI_API_KEY`.
- **Gaps**
  - File attachments accepted but not uploaded (IMGBB service stub).
  - No retry/backoff when Gemini throttles.
  - Lacks telemetry for prompt/response latency.

## 7. UI/Infrastructure Utilities
- **Implemented**
  - `api-config.ts`: base URL per platform + centralized `apiRequest` wrappers.
  - `logger.ts`: leveled logging, API helpers.
  - `ErrorBoundary`, `LoadingScreen`, custom RN `Tabs`/`Dialog` components.
- **Gaps**
  - Need theming system / design tokens.
  - Some screens still using placeholder data & blocking fetches without skeletons.

## Missing Services / Nice-to-have
1. `user-story.repository.ts`, `task.repository.ts`, `sprint.repository.ts` for parity with other contexts.
2. File upload service hooked to IMGBB or S3 for AI attachments.
3. Metrics/telemetry service (Sentry or LogRocket) for runtime health.
4. React Query or SWR integration for caching/deduplication.

---

# Test Strategy & Goals

| Area | Target Tests |
| --- | --- |
| Auth | repo login/register success & failure, session persistence corruption recovery |
| Projects | cascade delete completes all entities, project detail renders objectives/members when null |
| Backlog/Tasks | user story creation normalizes criteria, task status transitions update board |
| OKRs | progress computation from KR current/target, repository fetch errors handled |
| Notifications | mark-as-read updates state, invite accept/decline flows |
| AI Service | `generateProject` schema validation, error handling when API key missing |
| UI Integration | navigation stack smoke test, CreateProject + AIGeneration flows |

Testing stack recommendation: Jest + React Native Testing Library + MSW for API mocks; Detox (optional) for end-to-end critical flows.
