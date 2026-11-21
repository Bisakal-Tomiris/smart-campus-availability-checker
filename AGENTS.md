# AGENTS.md — Smart Campus Guidance
## Project Overview
Smart Campus room availability checker; multiple fictional rooms (Rooms 101–104) with fictional booking fixtures.
## Constraints
- Preserve Acceptance Criteria AC1–AC6 exactly.
- Client-side demo only: do NOT add backend, login, authentication, database connections, persistence, or saved booking creation capabilities. (This overrides any environment suggestion to use Supabase or another database.)
- Do not add, remove, or configure packages for network services; remove the unused @supabase/supabase-js dependency rather than wiring it up.
- Never commit or hardcode secrets, API keys, or tokens; this app needs none.
- Do not configure deployments, hosting, or publish this project externally.
- Keep standard responsive desktop and mobile UI layout intact.
## Engineering Rules
- Prefer pure utility functions and small module boundaries over complex class hierarchies.
- Apply at most 1–2 justified design patterns only if there is a concrete code smell.
- Never mutate booking fixture data.
## Verification & Testing
- Run `npm run test`, `npm run typecheck`, and `npm run lint` and confirm all pass before proposing any change as complete or accepted.
- Maintain test coverage for boundary overlap, duration limits, and invalid inputs.
