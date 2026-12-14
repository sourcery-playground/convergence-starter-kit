# Agent permissions by risk tier

The AI Authority Ladder is enforced by settings, not by good intentions. Each file here is a starting point for one rung, written in Claude Code's checked-in settings format (`.claude/settings.json`: `allow`, `ask` and `deny` rules). Use the same intent for other tools through their admin console or repository settings.

| Tier | Highest rung | File | What the agent may do |
| --- | --- | --- | --- |
| Regulated | 2 Generate | `rung-2-generate.json` | Read and edit files; every command needs approval; no network tools |
| Standard, Sensitive | 3 Execute | `rung-3-execute.json` | Run the project's build, test and lint commands; create branches and commits; never push to the default branch or read secrets |
| Low | 4 Orchestrate | `rung-3-execute.json` locally, plus agents in CI with scoped tokens | Multi-stage work in CI, gated by required checks and environment approvals |

Rung 1 (Assist) needs no file: use the assistant in chat or ask mode only.

## Rules that hold at every rung

- No production credentials in any agent environment. CI agents get short-lived, least-privilege tokens.
- A human approves every merge to the default branch (enforced by the ruleset in `../../github/`).
- Agents that read untrusted content (issues from the public, web pages, third-party docs) run at rung 3 or below, in a sandbox.
- Changes to these settings files need a code owner review (see `CODEOWNERS.example`).
