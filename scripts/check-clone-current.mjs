#!/usr/bin/env node
/* Runs as predeploy, so `npm run deploy` cannot publish a stale app.
 *
 * gh-pages force-pushes whatever `dist` the local build produced. A
 * clone that is behind therefore overwrites a newer site with an older
 * one, and nothing anywhere reports an error: the build succeeds, the
 * push succeeds, and the deployed app silently goes backwards. That
 * has happened here, and the only symptom was the site not changing.
 *
 * Escape hatch: SKIP_DEPLOY_CHECK=1 npm run deploy
 */
import { execSync } from "node:child_process";

const BRANCH = process.env.DEPLOY_BRANCH || "main";

const git = (args) =>
  execSync(`git ${args}`, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();

const say = (msg = "") => process.stderr.write(`${msg}\n`);

if (process.env.SKIP_DEPLOY_CHECK === "1") {
  say("check-clone-current: skipped (SKIP_DEPLOY_CHECK=1)");
  process.exit(0);
}

/* Offline is not a reason to block a deploy — someone on a plane
   deploying a clone they know is current is doing nothing wrong. The
   check warns and steps out of the way. */
try {
  git(`fetch --quiet origin ${BRANCH}`);
} catch {
  say(`check-clone-current: could not reach origin, skipping the check.`);
  say(`  Deploying without knowing whether this clone is current.`);
  process.exit(0);
}

let local;
let remote;
try {
  local = git("rev-parse HEAD");
  remote = git(`rev-parse origin/${BRANCH}`);
} catch {
  say(`check-clone-current: no origin/${BRANCH} to compare against, skipping.`);
  process.exit(0);
}

const behind = Number(git(`rev-list --count ${local}..${remote}`));
const ahead = Number(git(`rev-list --count ${remote}..${local}`));
const dirty = git("status --porcelain").length > 0;

if (behind > 0) {
  const n = `${behind} commit${behind === 1 ? "" : "s"}`;
  say();
  say(`  Deploy stopped: this clone is ${n} behind origin/${BRANCH}.`);
  say();
  say(`  The build comes from this folder, so deploying now would put`);
  say(`  an older app over the newer one already published, and no`);
  say(`  command would report a problem.`);
  say();
  say(`    git pull      then run the deploy again`);
  say();
  say(`  To deploy this clone as it stands:`);
  say(`    SKIP_DEPLOY_CHECK=1 npm run deploy`);
  say();
  process.exit(1);
}

/* Ahead or dirty is worth saying out loud but is not wrong: it is how
   anyone tests a change on the real site before committing it. */
if (ahead > 0) {
  say(
    `check-clone-current: ${ahead} commit${ahead === 1 ? "" : "s"} not pushed to origin/${BRANCH} — deploying them anyway.`,
  );
}
if (dirty) {
  say(
    "check-clone-current: uncommitted changes in this folder will be part of the build.",
  );
}
if (!ahead && !dirty) {
  say(`check-clone-current: level with origin/${BRANCH}.`);
}
