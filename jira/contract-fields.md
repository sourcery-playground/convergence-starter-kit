# Convergence Contract fields for Jira

Add these fields to the **Story** and **Epic** issue types (Project settings → Issue types → Fields, or Settings → Issues → Custom fields in company-managed projects). Use paragraph (multi-line text) fields unless noted.

| Field | Type | Pillar | What to write | Required at Ready for |
| --- | --- | --- | --- | --- |
| Convergence: Intent | Paragraph | Intent | The outcome, what is in and out of scope, and acceptance criteria | Standard, Sensitive, Regulated |
| Convergence: Context | Paragraph | Context | Systems and repositories touched, business rules, data involved, links to decision records, and what must not break | Standard, Sensitive, Regulated |
| Convergence: Flow | Paragraph | Flow | The AI workflow and tools, and the highest Authority Ladder rung for this work | Standard, Sensitive, Regulated |
| Convergence: Assurance | Paragraph | Assurance | Tests and checks, any security review, the evidence to capture, release and rollback plan | Standard, Sensitive, Regulated |
| Intent owner | User picker | Intent | The person who approves the intent and confirms success | All tiers |
| Risk tier | Select: Low, Standard, Sensitive, Regulated | All | Set by the PR check and copied back by automation; people may raise it | All tiers |
| AI rung | Select: 1 Assist, 2 Generate, 3 Execute, 4 Orchestrate, 5 Adapt | Flow | Highest rung used on this work | Standard and above |

Low-tier work that passes the skip test only needs acceptance criteria and an owner. See `definition-of-ready.md`.

## Team-managed projects

If you cannot add custom fields, paste `issue-description-template.md` as the default description instead. The PR check and metrics still work, because they read the issue key and PR content.

## Large changes

For Epics that are Sensitive, Regulated or span several teams, link a Confluence page made from `../confluence/convergence-spec-template.md` and keep the four fields as a short summary.
