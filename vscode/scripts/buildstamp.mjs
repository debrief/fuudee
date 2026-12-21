// The build stamp the extension is bundled with (src/build.ts): the commit it is built from.
// In order: DEBRIEF_COMMIT, if set (a local `docker build --build-arg`, CI); BUILD_COMMIT, which
// GitHub's source archives fill in (`export-subst` in .gitattributes), and which is how a Heroku
// build, made from such an archive with no .git, knows its commit; then git, in a checkout.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const SHA = /^[0-9a-f]{40}$/;

export function buildStamp() {
  const fromEnv = process.env.DEBRIEF_COMMIT?.trim();
  if (fromEnv && SHA.test(fromEnv)) return { commit: fromEnv };
  try {
    const archived = readFileSync(new URL("../BUILD_COMMIT", import.meta.url), "utf8").trim();
    if (SHA.test(archived)) return { commit: archived };
  } catch {
    // not there: carry on
  }
  try {
    const head = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    if (SHA.test(head)) return { commit: head };
  } catch {
    // not a checkout
  }
  return {};
}
