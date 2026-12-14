# AI use and data policy (template)

Owner: <name, role> · Approved by: <security lead> · Review: quarterly · Version: 1.0

## 1. Approved tools
Only these AI tools may be used for company code and data. They are enabled through SSO and admin settings; others are blocked where possible.

| Tool | Use | Data it may see | Retention and training | Admin owner |
| --- | --- | --- | --- | --- |
| <tool> | IDE assistant and agent | Source code, internal docs | No training on our data; <n> days retention | <name> |

Request a new tool or model with `tool-intake-checklist.md`.

## 2. Data classes
| Class | Examples | May be sent to approved AI tools? |
| --- | --- | --- |
| Public | Marketing site, open-source code | Yes |
| Internal | Source code, internal docs, tickets | Yes, approved tools only |
| Confidential | Customer data, credentials, security findings | No, unless the tool is approved for this class in writing |
| Regulated | Data under contract or regulation (for example health or payment data) | No |

## 3. Rules for engineers
1. Work from the ticket: the Convergence Contract fields are the brief for you and the AI.
2. Never paste secrets, credentials or customer data into prompts.
3. You own every line you merge, whoever or whatever wrote it. Review AI output as you would a new colleague's.
4. Mark AI involvement on every PR (the template asks).
5. Stay within the rung your repository's tier allows (see `AGENTS.md`).

## 4. Generated code and IP
License scanning runs in CI. Do not accept suggestions that reproduce large blocks of third-party code. Customer questions about AI use go to <owner>.

## 5. Exceptions
Use `exception-request.md`. Every exception has an owner, a reason, an expiry date and an approver, and is reviewed in the monthly Convergence Review.
