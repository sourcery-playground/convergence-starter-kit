#!/usr/bin/env node
// Convergence metrics for one GitHub repository: Layer 1 (is it in place?) and Layer 2 (is it working?).
// Usage: GITHUB_TOKEN=... node .github/scripts/convergence-metrics.mjs owner/repo [--days 30] [--key "\\b(PROJ)-\\d+\\b"] [--json]
// Needs Node 18+. Reads only repository metadata: PRs, reviews, rulesets and file presence.
// Reports team-level numbers. Do not use it to rank individuals.

const args = process.argv.slice(2);
const repo = args.find((a) => /^[\w.-]+\/[\w.-]+$/.test(a));
const opt = (name, dflt) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : dflt; };
const days = Number(opt("days", 30));
const keyPattern = new RegExp(opt("key", "\\b[A-Z][A-Z0-9]+-\\d+\\b"));
const asJson = args.includes("--json");
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
if (!repo || !token) {
  console.error("Usage: GITHUB_TOKEN=... node convergence-metrics.mjs owner/repo [--days 30] [--key REGEX] [--json]");
  process.exit(1);
}
const API = process.env.GITHUB_API_URL || "https://api.github.com";

async function gh(path, { allow404 = false } = {}) {
  const res = await fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" } });
  if (allow404 && res.status === 404) return null;
  if (!res.ok) throw new Error(`${res.status} ${path}: ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

const median = (xs) => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b); const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const pct = (n, d) => (d ? Math.round((100 * n) / d) : null);
const hours = (a, b) => (new Date(b) - new Date(a)) / 36e5;
const round1 = (x) => (x == null ? null : Math.round(x * 10) / 10);

const since = new Date(Date.now() - days * 864e5);
const meta = await gh(`/repos/${repo}`);

// Merged PRs in the window (closed PRs, newest updated first, stop once older than the window).
const merged = [];
for (let page = 1; page <= 20; page++) {
  const batch = await gh(`/repos/${repo}/pulls?state=closed&sort=updated&direction=desc&per_page=100&page=${page}`);
  for (const pr of batch) if (pr.merged_at && new Date(pr.merged_at) >= since) merged.push(pr);
  if (batch.length < 100 || new Date(batch.at(-1).updated_at) < since) break;
}

const aiAnswer = (pr) => {
  const labels = pr.labels.map((l) => l.name);
  if (labels.includes("ai-assisted")) return "ai";
  if (labels.includes("no-ai")) return "none";
  const body = (pr.body || "").replace(/<!--[\s\S]*?-->/g, "");
  if (/-\s*\[[xX]\]\s*AI-assisted/.test(body)) return "ai";
  if (/-\s*\[[xX]\]\s*No AI used/.test(body)) return "none";
  return null;
};

let linked = 0, answered = 0, ai = 0, firstPass = 0;
const cycle = { ai: [], none: [] };
const waits = [];
const reviewers = new Map();
for (const pr of merged) {
  const key = keyPattern.test(`${pr.title}\n${pr.head.ref}\n${(pr.body || "").replace(/<!--[\s\S]*?-->/g, "")}`);
  const a = aiAnswer(pr);
  if (key) linked++;
  if (a) answered++;
  if (a === "ai") ai++;
  (a === "ai" ? cycle.ai : cycle.none).push(hours(pr.created_at, pr.merged_at));
  const reviews = (await gh(`/repos/${repo}/pulls/${pr.number}/reviews?per_page=100`)).filter((r) => r.user && r.user.type !== "Bot" && r.user.login !== pr.user.login);
  if (reviews.length) waits.push(hours(pr.created_at, reviews.map((r) => r.submitted_at).sort()[0]));
  if (!reviews.some((r) => r.state === "CHANGES_REQUESTED")) firstPass++;
  for (const r of reviews) reviewers.set(r.user.login, (reviewers.get(r.user.login) || 0) + 1);
}
// Traceability needs both the issue key and an AI-involvement answer.
const traceable = merged.filter((pr) => keyPattern.test(`${pr.title}\n${pr.head.ref}\n${(pr.body || "").replace(/<!--[\s\S]*?-->/g, "")}`) && aiAnswer(pr)).length;

// Controls on the default branch.
const rules = (await gh(`/repos/${repo}/rules/branches/${encodeURIComponent(meta.default_branch)}`, { allow404: true })) || [];
const prRule = rules.find((r) => r.type === "pull_request");
const checksRule = rules.find((r) => r.type === "required_status_checks");
let protection = null;
if (!prRule) protection = await gh(`/repos/${repo}/branches/${encodeURIComponent(meta.default_branch)}/protection`, { allow404: true }).catch(() => null);
const humanApproval = Boolean((prRule && prRule.parameters?.required_approving_review_count >= 1) || protection?.required_pull_request_reviews?.required_approving_review_count >= 1);
const requiredChecks = (checksRule?.parameters?.required_status_checks || []).map((c) => c.context).concat(protection?.required_status_checks?.contexts || []);

// Agent configuration and context freshness.
const exists = async (p) => Boolean(await gh(`/repos/${repo}/contents/${p}`, { allow404: true }));
const lastTouched = async (p) => { const c = await gh(`/repos/${repo}/commits?path=${encodeURIComponent(p)}&per_page=1`); return c[0]?.commit?.committer?.date || null; };
const instructionFile = (await exists("AGENTS.md")) ? "AGENTS.md" : (await exists("CLAUDE.md")) ? "CLAUDE.md" : (await exists(".github/copilot-instructions.md")) ? ".github/copilot-instructions.md" : null;
const permissionFile = await exists(".claude/settings.json");
const contextFiles = [instructionFile, (await exists("docs/adr")) ? "docs/adr" : null].filter(Boolean);
const fresh = [];
for (const f of contextFiles) { const d = await lastTouched(f); fresh.push({ file: f, lastChange: d, fresh: d ? Date.now() - new Date(d) < 90 * 864e5 : false }); }

const weeks = days / 7;
const out = {
  repository: repo,
  window: `${since.toISOString().slice(0, 10)} to ${new Date().toISOString().slice(0, 10)} (${days} days)`,
  mergedPRs: merged.length,
  layer1: {
    traceabilityPct: pct(traceable, merged.length),
    issueKeyLinkedPct: pct(linked, merged.length),
    aiAnswerPct: pct(answered, merged.length),
    aiAssistedSharePct: pct(ai, answered),
    controls: { humanApprovalRequired: humanApproval, requiredChecks, convergenceCheckRequired: requiredChecks.includes("convergence-check") },
    agentConfiguration: { instructionFile, permissionFile },
    contextFreshness: fresh,
  },
  layer2: {
    prCycleTimeMedianHours: { aiAssisted: round1(median(cycle.ai)), other: round1(median(cycle.none)) },
    reviewWaitMedianHours: round1(median(waits)),
    firstPassAcceptancePct: pct(firstPass, merged.length),
    reviewsPerReviewerPerWeek: round1(median([...reviewers.values()].map((n) => n / weeks))),
  },
};

if (asJson) console.log(JSON.stringify(out, null, 2));
else {
  const l1 = out.layer1, l2 = out.layer2, yn = (b) => (b ? "yes" : "no"), v = (x, u = "") => (x == null ? "n/a" : `${x}${u}`);
  console.log(`# Convergence metrics: ${repo}\n${out.window}, ${merged.length} merged PRs\n`);
  console.log("## Layer 1: is it in place?\n");
  console.log("| Metric | Value | Starting target |\n| --- | --- | --- |");
  console.log(`| Traceability (issue key and AI answer) | ${v(l1.traceabilityPct, "%")} | 95% |`);
  console.log(`| PRs linked to an issue | ${v(l1.issueKeyLinkedPct, "%")} | |`);
  console.log(`| AI-assisted share (of answered) | ${v(l1.aiAssistedSharePct, "%")} | tracked |`);
  console.log(`| Human approval required on ${meta.default_branch} | ${yn(l1.controls.humanApprovalRequired)} | yes |`);
  console.log(`| Required checks | ${l1.controls.requiredChecks.join(", ") || "none"} | tests, security scan, convergence-check |`);
  console.log(`| Agent instruction file | ${l1.agentConfiguration.instructionFile || "none"} | present |`);
  console.log(`| Agent permission file | ${yn(l1.agentConfiguration.permissionFile)} | present |`);
  for (const f of l1.contextFreshness) console.log(`| Context freshness: ${f.file} | ${f.lastChange?.slice(0, 10) || "n/a"} (${f.fresh ? "fresh" : "stale"}) | changed in last 90 days |`);
  console.log("\n## Layer 2: is it working?\n");
  console.log("| Metric | Value |\n| --- | --- |");
  console.log(`| PR cycle time, median (AI-assisted / other) | ${v(l2.prCycleTimeMedianHours.aiAssisted, " h")} / ${v(l2.prCycleTimeMedianHours.other, " h")} |`);
  console.log(`| Review wait to first human review, median | ${v(l2.reviewWaitMedianHours, " h")} |`);
  console.log(`| First-pass acceptance | ${v(l2.firstPassAcceptancePct, "%")} |`);
  console.log(`| Reviews per reviewer per week, median | ${v(l2.reviewsPerReviewerPerWeek)} |`);
  console.log("\nContract coverage and rework rate come from Jira: see METRICS.md.");
}
