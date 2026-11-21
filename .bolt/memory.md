# Project memory

## Product intent & audience

- Web app featuring an "explain availability" capability with a `ResultBanner` UI and an Explain action.
- Users can optionally submit a question before triggering an explanation; absent question must map to "no question" (not empty string) to hit the default explanation path.

## Brand personality & voice

- Beautiful, non-cookie-cutter, production-worthy designs (explicit instruction lives in `.bolt/prompt`).

## Visual design & UX direction

- `ResultBanner` component renders result + Explain button; question input feeds the explain flow.
- JSX + Tailwind classes, Lucide React icons, `@/` import alias → `src/`.

## Decisions, constraints & rationale

- Test/lint/typecheck/build all green; 47 tests currently pass.
- Scripts exist: `npm run test`, `npm run lint`, `npm run typecheck`, `npm run build`.
- C-1 fix: `ResultBanner.tsx` passes `userQuestion: question.trim() || undefined` so empty UI question yields "no question" instead of empty string (avoids fallback message).
  - Added UI-shape unit test mirroring actual UI payload.
- C-2 fix: `explainAvailability.ts` simplified `simulateFailure` to a plain boolean on/off; removed unused `'timeout'` variant and stale comment; test updated to `true`.
- C-3 (reason-code wording coupling) intentionally left as-is per user instruction — still deferred.
- Avoid installing extra UI theme/icon packages unless absolutely necessary or requested.

## Open questions & assumptions

- C-3 reason-code wording coupling remains unresolved; revisit if reason codes / wording diverge.
- Assumption: "no question" default path is the intended UX when user clicks Explain without entering a question.