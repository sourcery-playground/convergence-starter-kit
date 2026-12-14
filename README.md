# Convergence Starter Kit

Put AI-DLC Convergence to work in the tools your team already uses. This kit turns the framework's four pillars into fields, templates, checks and settings for **Jira, Confluence, GitHub and GitHub Actions**, and gives you the metrics that show whether it is working.

Most teams can switch on the first version in about a day.

> Using GitLab, Azure DevOps, Linear or Bitbucket? The method is tool-agnostic. Ask for a kit that matches your stack at https://convergence.sourcefuse.com/starter-kit#your-stack

## What is in the kit

| Folder | What it holds | Framework element |
| --- | --- | --- |
| `jira/` | Convergence Contract fields, issue description template, Definition of Ready, automation and validator rules | Contract, risk tiers |
| `confluence/` | Convergence Spec page template and decision log | Contract for large changes, Context |
| `github/` | PR template, CODEOWNERS example, risk path map, branch ruleset baseline, the Convergence check workflow | Contract, risk tiers, Assurance gate, Evidence Chain |
| `agents/` | Repository instruction file template and agent permission settings per risk tier | Context, AI Authority Ladder |
| `docs/adr/` | Architecture decision record template | Context |
| `metrics/` | Metric definitions, JQL and starting targets. The metrics script and its weekly workflow live in `github/.github/` | Metrics model |
| `policy/` | AI use and data policy, tool intake checklist, exception request | Governance |

## Switch it on in a day

Pick one pilot team and one repository that changes often.

1. **Contract in Jira (1 to 2 hours).** Create the four fields in `jira/contract-fields.md`, add them to your Story and Epic screens, and paste `jira/issue-description-template.md` as the default description. Add the Definition of Ready.
2. **PR template and check (1 hour).** Copy `github/.github/` into the repository. Edit `github/.github/convergence.yml` with your Jira project keys and sensitive paths.
3. **Branch rules (30 minutes).** Apply `github/ruleset-default-branch.json` (Settings → Rules → Rulesets → Import a ruleset), then add the `convergence-check` job and your test and security jobs as required checks.
4. **Code owners (30 minutes).** Adapt `github/CODEOWNERS.example` so sensitive paths need a code owner review.
5. **Agents (1 hour).** Copy `agents/AGENTS.md` to the repository root and fill it in. Apply the permission settings for the repository's tier from `agents/tiers/`.
6. **Metrics (30 minutes).** The `Convergence metrics` workflow (copied with `.github/`) reports Layer 1 and 2 metrics every Monday; run it once by hand with 180 days to get your baseline. You can also run `node .github/scripts/convergence-metrics.mjs owner/repo --days 180` locally with a `GITHUB_TOKEN`.
7. **Policy (as needed).** Adapt the three files in `policy/` and link them from your developer setup guide.

## How the pieces fit

The **Convergence Contract** is four questions every significant change answers before build starts:

| Question | Pillar | Where it is answered |
| --- | --- | --- |
| What are we trying to accomplish? | Intent | Jira fields: outcome, scope, acceptance criteria, owner |
| What must we understand? | Context | Jira field: systems touched, rules, what must not break |
| How will humans and AI deliver it? | Flow | Jira field: AI workflow and rung; reviewers from CODEOWNERS |
| How will we prove it is right? | Assurance | Jira field and PR template: tests, checks, evidence, rollback |

The **risk tier** is computed from the files a change touches (`convergence.yml`), and sets the highest **AI Authority Ladder** rung allowed. The **Evidence Chain** is the join of the Jira issue, the PR (linked by issue key), the AI-involvement marker, the required checks, the approvals and the deployment record. The **metrics** read those same records.

## Metrics this kit produces

| Layer | Question | Metrics |
| --- | --- | --- |
| 1 | Is it in place? | Contract coverage, traceability, control coverage, agent configuration coverage, context freshness, AI-assisted share |
| 2 | Is it working? | PR cycle time, review wait, first-pass acceptance, rework rate, check failure rate |
| 3 | Is it paying off? | Speed, Cost, Confidence, Value (the Convergence Scorecard) |

See `metrics/METRICS.md` for definitions, sources and starting targets. Measure teams and systems, never individuals.

## License

Free to use and adapt, with attribution to AI-DLC Convergence (https://convergence.sourcefuse.com). Provided as is: review every setting against your own policies before you switch it on.
