# Convergence metrics

Every element of the kit produces a signal. The signals answer three questions in order, and the answers drive the framework's decisions, chiefly how far AI authority may expand.

1. **Layer 1: is it in place?** Adoption and control signals. Move within days.
2. **Layer 2: is it working?** Flow and quality signals. Move within weeks.
3. **Layer 3: is it paying off?** The Convergence Scorecard: Speed, Cost, Confidence, Value. Reported monthly against a six-month baseline.

The GitHub side of Layers 1 and 2 comes from `github/.github/scripts/convergence-metrics.mjs`, run weekly by the `Convergence metrics` workflow (results in the run summary and as a JSON artifact). The Jira side uses the JQL below. Starting targets are first estimates, to be tuned in your pilot.

## Layer 1: is it in place?

| Metric | Pillar | Definition | Source | Starting target |
| --- | --- | --- | --- | --- |
| Contract coverage | Intent | Share of Standard-and-above issues reaching Ready with all four Convergence fields filled | Jira (JQL below) | 90% |
| Traceability | Assurance | Share of merged PRs with an issue key and an AI-involvement answer | Script | 95% |
| Control coverage | Assurance | Active repositories with human approval and required checks on the default branch | Script, per repository | 100% in pilot scope |
| Agent configuration coverage | Flow | Active repositories with an instruction file and a permission file for their tier | Script, per repository | 100% in pilot scope |
| Context freshness | Context | Instruction files and decision records changed in the last 90 days | Script | 80% |
| AI-assisted share | Flow | Share of merged PRs marked AI-assisted | Script | Tracked, no target |

## Layer 2: is it working?

| Metric | Pillar | Definition | Source |
| --- | --- | --- | --- |
| PR cycle time | Flow | Median hours from PR open to merge, AI-assisted versus other | Script |
| Review wait | Flow | Median hours to first human review; reviews per reviewer per week | Script |
| First-pass acceptance | Intent, Context | Share of merged PRs with no "changes requested" review | Script |
| Rework rate | Intent | Share of issues reopened, or followed by a linked bug within 14 days | Jira (JQL below) |
| Check failure rate | Assurance | Share of PR workflow runs failing a required test or security check | GitHub Actions run history |

## Layer 3: the Convergence Scorecard

| Outcome | Measure | Source |
| --- | --- | --- |
| Speed | Lead time from In Progress to released, by issue type; accepted work per sprint | Jira status history, deployment records |
| Cost | AI spend per active user and per merged PR; added review and CI time | AI vendor admin and billing data, Actions usage |
| Confidence | Change failure rate; escaped defects per 100 changes; open exceptions | Incidents, bugs linked to source issues, exception register |
| Value | Roadmap objectives delivered against plan | Epics or roadmap tool |

## Jira queries

Contract coverage (issues that reached Ready in the last 30 days, then filter for empty Convergence fields):

```
project = PROJ AND "Risk tier" in (Standard, Sensitive, Regulated)
AND status changed to "Ready for Dev" during (-30d, now())
```

Missing Contract fields among them:

```
project = PROJ AND "Risk tier" in (Standard, Sensitive, Regulated)
AND status changed to "Ready for Dev" during (-30d, now())
AND ("Convergence: Intent" is EMPTY OR "Convergence: Context" is EMPTY
     OR "Convergence: Flow" is EMPTY OR "Convergence: Assurance" is EMPTY)
```

Rework (reopened in the last 30 days):

```
project = PROJ AND status changed from Done during (-30d, now())
```

## How the metrics drive decisions

| Decision | Where | Rule (starting thresholds) |
| --- | --- | --- |
| Raise a workflow's rung | Monthly Review | Four straight weeks with traceability of 95% or more, control coverage complete, and change failure rate and escaped defects no worse than baseline |
| Lower a rung or pause a workflow | Weekly Pulse | Escaped defects or change failure rate above baseline for two weeks, or a control found off |
| Name the primary constraint | Quarterly Checkup | The pillar with the weakest Layer 1 and 2 signals confirms or corrects the self-assessed constraint |
| Expand to the next team | Monthly Review | The pilot meets its exit criteria |

## Rules

- Measure teams and systems, never individuals.
- Baseline from the previous six months of history; you already have it.
- Lead with Layers 1 and 2. Escaped defects are the truth-teller.
- Report measured, project-level results. No org-wide productivity percentage in year one.
