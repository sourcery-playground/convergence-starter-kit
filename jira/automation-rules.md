# Jira automation and workflow rules

These use Jira Automation (Project settings → Automation) and the workflow editor. Names in quotes are the fields from `contract-fields.md`.

## 1. Block Ready when the Contract is empty (workflow validator)

On the transition into **Ready for Dev**, add a validator (company-managed: Workflow → Transition → Validators → Field required; for conditional rules use a Jira expression validator):

```
issue.customfield_RISKTIER == null
  || issue.customfield_RISKTIER.value == "Low"
  || (issue.customfield_INTENT != null && issue.customfield_CONTEXT != null
      && issue.customfield_FLOW != null && issue.customfield_ASSURANCE != null)
```

Replace `customfield_*` with your field IDs. Error message: "Standard tier and above need all four Convergence Contract fields before Ready."

Team-managed projects: use an automation rule instead. Trigger "Issue transitioned to Ready for Dev", condition "Risk tier is not Low AND any Convergence field is empty", action "Transition back to Backlog" and "Add comment: Complete the Convergence Contract fields."

## 2. Raise the tier from the pull request

When the GitHub check labels a PR `tier:sensitive` or `tier:regulated`, raise the linked issue's tier.

- Trigger: **Incoming webhook**, called by the optional step at the end of `.github/workflows/convergence-check.yml` (set the `JIRA_AUTOMATION_WEBHOOK` secret), with the body `{"issues": ["PROJ-123"], "tier": "Sensitive"}`.
- Action: **Edit issue fields** → Risk tier = `{{webhookData.tier}}`, only if the new tier is higher.
- Action: **Add comment**: "Risk tier raised to {{webhookData.tier}} by the Convergence check."

## 3. Nudge when a PR has no issue

The Convergence check fails the PR, so no Jira rule is needed. Keep it that way: traceability depends on the issue key.

## 4. Weekly Contract coverage

Scheduled rule, weekly: lookup issues with JQL

```
project = PROJ AND "Risk tier" in (Standard, Sensitive, Regulated)
AND status changed to "Ready for Dev" during (-7d, now())
```

and send the count with empty Convergence fields to the team's channel. This is the Contract coverage metric in `../metrics/METRICS.md`.
