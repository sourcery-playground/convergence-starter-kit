# AGENTS.md

<!-- Copy to the repository root. Many AI coding tools read AGENTS.md (or their own file, such as
CLAUDE.md or .github/copilot-instructions.md: point those at this file). Keep it short and current;
it is reviewed in the monthly Convergence Review. Owner: see CODEOWNERS. -->

## What this system does
<!-- Two or three sentences: the product, its users, and this repository's part in it. -->

## Architecture
<!-- Main components and how they talk. Link docs/architecture.md and docs/adr/. -->

## Business rules that must not break
<!-- The rules AI most often gets wrong here. Link the source of truth. -->
- 

## Conventions
- Build: `<command>`  Test: `<command>`  Lint: `<command>`
- Code style and patterns to follow (link an exemplary file):
- Reuse before building: check `<shared libraries or services>` first.

## Do not touch without a human
<!-- Keep in step with sensitivePaths in .github/convergence.json. -->
- `auth/`, `payments/`, `db/migrations/`, `infra/`, `.github/workflows/`
- Secrets, `.env` files and credentials, ever.

## How to work here
- Start from the Jira issue: its Convergence fields are your brief. Do not widen the scope.
- Write or update tests for every behavior change, from the acceptance criteria.
- Open a PR using the template; fill in the ticket key, AI involvement and the rung you worked at.
- Record decisions that future readers need in `docs/adr/`.

## Risk tier and rung for this repository
- Default tier: Standard. Highest rung: 3 Execute (a human approves every merge).

## Keeping this file current
- Review it in the monthly Convergence Review; the Convergence metrics workflow flags it as stale after 90 days without a change.
