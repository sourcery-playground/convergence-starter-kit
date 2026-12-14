# Convergence Spec: <change name>

Create this as a Confluence page template (Space settings → Templates → Create template), or keep it as `docs/specs/<name>.md` in the repository. Use it for Epics that are Sensitive or Regulated, or that span several systems. Link it from the Epic.

| | |
| --- | --- |
| Epic | PROJ-123 |
| Intent owner | @name |
| Risk tier | Standard / Sensitive / Regulated |
| Highest AI rung | 2 Generate / 3 Execute |
| Status | Draft / Approved / Delivered |
| Review date | yyyy-mm-dd |

## 1. Intent: what are we trying to accomplish?
- Problem and outcome:
- In scope:
- Out of scope:
- Acceptance criteria (testable):
- How we will know it worked (metric or signal):

## 2. Context: what must we understand?
- Systems, services and repositories affected:
- Business rules (link to the source of truth):
- Data involved and its classification:
- Dependencies and integrations:
- Past decisions (link decision records):
- What must not break:

## 3. Flow: how will humans and AI deliver it?
- Workflow by stage (spec, build, test, review, release) and the AI rung at each:
- AI tools and the context they may use:
- Reviewers and approvers:

## 4. Assurance: how will we prove it is right?
- Tests (including characterization tests for legacy behavior):
- Security, architecture and performance checks:
- Evidence to capture:
- Release plan, feature flags and rollback:

## Approvals
| Role | Name | Date |
| --- | --- | --- |
| Intent owner | | |
| Security (Sensitive and Regulated) | | |

Keep this page short. Link to tickets, PRs and test results rather than copying them.
