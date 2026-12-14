# GitHub pieces

| File | Copy to | What it does |
| --- | --- | --- |
| `.github/pull_request_template.md` | `.github/` | The PR side of the Convergence Contract: ticket, intent, context, AI involvement and rung, assurance |
| `.github/convergence.json` | `.github/` | Your issue key pattern, sensitive, low-risk and public API paths, and the highest rung per tier |
| `.github/scripts/convergence-check.js` and `.github/workflows/convergence-check.yml` | `.github/` | The Convergence check (see below) |
| `.github/scripts/convergence-metrics.mjs` and `.github/workflows/convergence-metrics.yml` | `.github/` | Weekly Layer 1 and 2 metrics in the Actions run summary, plus a JSON artifact for your dashboard |
| `CODEOWNERS.example` | `.github/CODEOWNERS` | Code owner review on Sensitive paths |
| `ruleset-default-branch.json` | Settings → Rules → Rulesets → Import | One human approval, code owner review, no force push, the Convergence check required |

## The Convergence check

On every PR it:

1. **Requires the issue key** in the title, branch or Ticket line (the Evidence Chain's join to the Contract).
2. **Requires an AI-involvement answer** and, when AI-assisted, the highest rung used. It labels the PR `ai-assisted` or `no-ai`.
3. **Computes the risk tier** from the files changed and labels the PR `tier:low`, `tier:standard`, `tier:sensitive` or `tier:regulated`.
4. **Runs the skip test** and says whether the full Contract was needed.
5. **Blocks** when the rung is above the tier's limit, or a Sensitive or Regulated change has no rollback plan.

The results are written to the job summary. Make `convergence-check` a required status check, then add your test, dependency and security scan jobs as required checks too.

To apply the ruleset to many repositories at once, create it at the organization level (Organization settings → Rules → Rulesets) and target repositories by name pattern or property.
