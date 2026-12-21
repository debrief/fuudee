/** Which build this is (src/build.ts): what About and the review copy's status bar say. */
import { execFileSync } from "node:child_process";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { bakedStamp, buildDetails, buildInfo, buildStatus, describeBuild } from "../../src/build.js";

const SHA = "0123456789abcdef0123456789abcdef01234567";

describe("the build", () => {
  it("names the pull request, branch and commit on a review app", () => {
    const info = buildInfo("0.0.1", { commit: SHA }, { HEROKU_PR_NUMBER: "171", HEROKU_BRANCH: "claude/build-info", DEBRIEF_REVIEW: "1" });
    expect(describeBuild(info)).toBe("Review copy of Debrief 0.0.1, built from pull request #171, branch claude/build-info, commit 0123456.");
    expect(buildStatus(info)).toBe("$(git-pull-request) #171 · 0123456");
    expect(buildDetails(info)).toBe(`Debrief 0.0.1\nPull request: #171\nBranch: claude/build-info\nCommit: ${SHA}`);
  });

  it("prefers the commit Heroku says it deployed", () => {
    const deployed = "fedcba9876543210fedcba9876543210fedcba98";
    expect(buildInfo("0.0.1", { commit: SHA }, { HEROKU_BUILD_COMMIT: deployed }).commit).toBe(deployed);
  });

  it("shows nothing in the status bar on a desktop install, and About still names the commit", () => {
    const info = buildInfo("0.0.1", { commit: SHA }, {});
    expect(buildStatus(info)).toBeUndefined();
    expect(describeBuild(info)).toBe("Debrief 0.0.1, built from commit 0123456.");
  });

  it("says so when it cannot tell the commit", () => {
    const info = buildInfo("0.0.1", {}, { DEBRIEF_REVIEW: "1", HEROKU_PR_NUMBER: " " });
    expect(describeBuild(info)).toBe("Review copy of Debrief 0.0.1, a local build.");
    expect(buildStatus(info)).toBe("$(git-commit) local build");
    expect(buildDetails(info)).toBe("Debrief 0.0.1\nCommit: unknown");
  });

  it("has no stamp unless bundled", () => {
    expect(bakedStamp()).toEqual({});
  });

  it("stamps the checkout's commit, or the one given", async () => {
    const vscodeDir = path.resolve(__dirname, "..", "..");
    const run = (env: Record<string, string>) =>
      execFileSync(process.execPath, ["--input-type=module", "-e", 'import { buildStamp } from "./scripts/buildstamp.mjs"; console.log(JSON.stringify(buildStamp()));'], { cwd: vscodeDir, encoding: "utf8", env: { ...process.env, ...env } });
    const head = execFileSync("git", ["rev-parse", "HEAD"], { cwd: vscodeDir, encoding: "utf8" }).trim();
    expect(JSON.parse(run({ DEBRIEF_COMMIT: "" }))).toEqual({ commit: head });
    expect(JSON.parse(run({ DEBRIEF_COMMIT: SHA }))).toEqual({ commit: SHA });
  });
});
