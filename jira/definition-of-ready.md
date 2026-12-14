# Definition of Ready with the Convergence Contract

An issue can move to **Ready for Dev** when:

- [ ] It has acceptance criteria and a named **Intent owner**.
- [ ] Its **Risk tier** is set (default Standard for product work).
- [ ] For Standard, Sensitive and Regulated work: all four **Convergence** fields are filled.
- [ ] For Sensitive and Regulated work: a security reviewer is named, and an Epic-level spec page is linked when the change spans systems.
- [ ] The highest **AI rung** is within the tier's limit (Low 4, Standard 3, Sensitive 3, Regulated 2).

## Skip test

A change can skip the four fields (acceptance criteria and owner are enough) only if all of these are true:

1. It touches no public API.
2. It adds no dependency, data field, permission or configuration.
3. It changes no user-facing behavior.
4. It leaves security, auth, storage and networking code alone.

The Convergence check in GitHub tests 1, 2 and 4 against the files changed, and the PR template asks 3. If the check finds the change is not Low tier, it labels the PR and the automation in `automation-rules.md` raises the issue's tier.

## Definition of Done additions

- [ ] The PR links the issue key and answers the AI-involvement question.
- [ ] Required checks passed and a human approved the merge.
- [ ] Acceptance criteria were verified, not only the tests the AI wrote.
