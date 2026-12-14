// Convergence check: traceability, AI involvement, risk tier and the skip test.
// Run from actions/github-script. Exported for local testing.
const fs = require("fs");
const path = require("path");

const ORDER = ["low", "standard", "sensitive", "regulated"];

function globToRegExp(glob) {
  // Expand {a,b} first, then ** and *.
  const brace = glob.match(/\{([^}]+)\}/);
  if (brace) return brace[1].split(",").map((alt) => globToRegExp(glob.replace(brace[0], alt))).flat();
  let re = "";
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === "*" && glob[i + 1] === "*") {
      re += glob[i + 2] === "/" ? "(?:.*/)?" : ".*";
      i += glob[i + 2] === "/" ? 2 : 1;
    } else if (c === "*") re += "[^/]*";
    else if (c === "?") re += "[^/]";
    else re += c.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  }
  // A pattern without a slash matches the file name at any depth.
  return [new RegExp(glob.includes("/") ? `^${re}$` : `(^|/)${re}$`)];
}

const matcher = (globs = []) => {
  const res = globs.flatMap(globToRegExp);
  return (file) => res.some((r) => r.test(file));
};

function evaluate({ config, title, branch, body, files }) {
  const problems = [];
  const notes = [];
  // Ignore the template's own <!-- hints --> so their examples never count as answers.
  body = body.replace(/<!--[\s\S]*?-->/g, "");
  const text = `${title}\n${branch}\n${body}`;
  const keys = [...new Set(text.match(new RegExp(config.issueKeyPattern, "g")) || [])];
  if (!keys.length) problems.push("No issue key found in the PR title, branch name or Ticket line. Link the Jira issue this change delivers.");

  const ticked = (label) => new RegExp(`-\\s*\\[[xX]\\]\\s*${label}`).test(body);
  const noAi = ticked("No AI used");
  const aiAssisted = ticked("AI-assisted");
  if (noAi === aiAssisted) problems.push("Tick exactly one AI involvement box in the PR description.");
  const rungMatch = body.match(/Highest rung:[ \t]*([1-5])/);
  const rung = rungMatch ? Number(rungMatch[1]) : null;
  if (aiAssisted && !rung) problems.push("Give the highest Authority Ladder rung used (1 to 4) on the AI-assisted line.");
  const userFacing = ticked("This change alters user-facing behavior");

  const isLow = matcher(config.lowPaths);
  const isSensitive = matcher(config.sensitivePaths);
  const isApi = matcher(config.publicApiPaths);
  const isDep = matcher(config.dependencyFiles);
  const isConfig = matcher(config.configPaths);

  let tier = "standard";
  const sensitiveFiles = files.filter(isSensitive);
  if (config.regulated) tier = "regulated";
  else if (sensitiveFiles.length) tier = "sensitive";
  else if (files.length && files.every(isLow)) tier = "low";

  const skip = {
    publicApi: !files.some(isApi),
    noDepsDataPermsConfig: !files.some((f) => isDep(f) || isConfig(f)),
    noUserFacingChange: !userFacing,
    noSecurityCode: sensitiveFiles.length === 0,
  };
  const canSkipContract = Object.values(skip).every(Boolean);
  if (tier === "low" && !canSkipContract) tier = "standard";

  const maxRung = config.tierMaxRung[tier];
  if (aiAssisted && rung && rung > maxRung) problems.push(`Rung ${rung} is above the ${tier} tier limit of ${maxRung}. Lower the rung or get the tier reviewed.`);
  if (["sensitive", "regulated"].includes(tier) && !/Rollback plan[^:\n]*:[ \t]*\S/.test(body)) problems.push(`${tier[0].toUpperCase() + tier.slice(1)} changes need a rollback plan in the PR description.`);

  if (sensitiveFiles.length) notes.push(`Sensitive paths: ${sensitiveFiles.slice(0, 10).join(", ")}${sensitiveFiles.length > 10 ? " …" : ""}`);
  return { keys, tier, maxRung, ai: aiAssisted ? "ai-assisted" : noAi ? "no-ai" : "unknown", rung, skip, canSkipContract, problems, notes };
}

module.exports = async ({ github, context, core }) => {
  const config = JSON.parse(fs.readFileSync(path.join(process.env.GITHUB_WORKSPACE || ".", ".github/convergence.json"), "utf8"));
  const pr = context.payload.pull_request;
  const files = (await github.paginate(github.rest.pulls.listFiles, { ...context.repo, pull_number: pr.number, per_page: 100 })).map((f) => f.filename);
  const r = evaluate({ config, title: pr.title || "", branch: pr.head.ref || "", body: pr.body || "", files });

  const want = [`tier:${r.tier}`, r.ai];
  try {
    const current = pr.labels.map((l) => l.name);
    const stale = current.filter((n) => (n.startsWith("tier:") || ["ai-assisted", "no-ai"].includes(n)) && !want.includes(n));
    for (const name of stale) {
      // A parallel run may already have removed it.
      await github.rest.issues.removeLabel({ ...context.repo, issue_number: pr.number, name }).catch((e) => { if (e.status !== 404) throw e; });
    }
    await github.rest.issues.addLabels({ ...context.repo, issue_number: pr.number, labels: want.filter((n) => n !== "unknown") });
  } catch (e) {
    core.warning(`Could not update labels (on fork PRs the token is read-only): ${e.message}`);
  }

  const yes = (b) => (b ? "yes" : "no");
  await core.summary
    .addHeading("Convergence check", 2)
    .addTable([
      [{ data: "Item", header: true }, { data: "Result", header: true }],
      ["Issue keys", r.keys.join(", ") || "none"],
      ["Risk tier", `${r.tier} (highest rung ${r.maxRung})`],
      ["AI involvement", r.rung ? `${r.ai}, rung ${r.rung}` : r.ai],
      ["Skip test: no public API change", yes(r.skip.publicApi)],
      ["Skip test: no dependency, data, permission or config change", yes(r.skip.noDepsDataPermsConfig)],
      ["Skip test: no user-facing change", yes(r.skip.noUserFacingChange)],
      ["Skip test: no security, auth, storage or network code", yes(r.skip.noSecurityCode)],
      ["Full Contract needed in the ticket", yes(!r.canSkipContract)],
    ])
    .addList([...r.problems, ...r.notes])
    .write();

  core.setOutput("tier", r.tier);
  core.setOutput("issues", JSON.stringify(r.keys));
  if (r.problems.length) core.setFailed(r.problems.join(" "));
};
module.exports.evaluate = evaluate;
module.exports.globToRegExp = globToRegExp;
