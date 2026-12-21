/**
 * Which build of Debrief this is, for reviewers: its version, the commit it was built from and,
 * on a Heroku review app, the pull request and branch (deploy/review/README.md). The commit is
 * stamped in when the extension is bundled (scripts/buildstamp.mjs); the pull request and branch
 * are the review app's own config vars, read when it starts. Free of VS Code.
 */

/** What the bundle was stamped with: the commit, when the build could tell. */
export interface BuildStamp {
  commit?: string;
}

export interface BuildInfo {
  version: string;
  commit?: string;
  pullRequest?: string;
  branch?: string;
  /** A hosted review copy (deploy/review/start.sh) rather than a desktop install. */
  review: boolean;
}

// Replaced by esbuild (scripts/build.mjs); undefined in the unit tests, which bundle nothing.
declare const __DEBRIEF_BUILD__: BuildStamp | undefined;

/** The stamp the bundle carries, or none. */
export const bakedStamp = (): BuildStamp => (typeof __DEBRIEF_BUILD__ === "undefined" ? {} : __DEBRIEF_BUILD__);

const given = (value: string | undefined) => (value && value.trim() ? value.trim() : undefined);

/**
 * The build, from the stamp and the environment: a review app's HEROKU_PR_NUMBER and
 * HEROKU_BRANCH, and Heroku's dyno metadata commit if that is turned on (it wins: it is the
 * commit Heroku deployed).
 */
export function buildInfo(version: string, stamp: BuildStamp, env: Readonly<Record<string, string | undefined>>): BuildInfo {
  const commit = given(env.HEROKU_BUILD_COMMIT) ?? given(env.HEROKU_SLUG_COMMIT) ?? given(stamp.commit);
  const pullRequest = given(env.HEROKU_PR_NUMBER);
  const branch = given(env.HEROKU_BRANCH);
  return {
    version,
    ...(commit ? { commit } : {}),
    ...(pullRequest ? { pullRequest } : {}),
    ...(branch ? { branch } : {}),
    review: Boolean(given(env.DEBRIEF_REVIEW)) || Boolean(pullRequest),
  };
}

const short = (commit: string) => commit.slice(0, 7);

/** What About says: one sentence a reviewer can quote back. */
export function describeBuild(info: BuildInfo): string {
  const from = [
    info.pullRequest ? `pull request #${info.pullRequest}` : undefined,
    info.branch ? `branch ${info.branch}` : undefined,
    info.commit ? `commit ${short(info.commit)}` : undefined,
  ].filter(Boolean);
  const where = info.review ? "Review copy of Debrief" : "Debrief";
  return from.length ? `${where} ${info.version}, built from ${from.join(", ")}.` : `${where} ${info.version}, a local build.`;
}

/** What Copy puts on the clipboard: every detail, the whole commit. */
export function buildDetails(info: BuildInfo): string {
  return [
    `Debrief ${info.version}`,
    info.pullRequest ? `Pull request: #${info.pullRequest}` : undefined,
    info.branch ? `Branch: ${info.branch}` : undefined,
    `Commit: ${info.commit ?? "unknown"}`,
  ]
    .filter(Boolean)
    .join("\n");
}

/** The status bar's words, shown on a review copy only: the pull request and commit, or the commit. */
export function buildStatus(info: BuildInfo): string | undefined {
  if (!info.review) return undefined;
  const commit = info.commit ? short(info.commit) : "local build";
  return info.pullRequest ? `$(git-pull-request) #${info.pullRequest} · ${commit}` : `$(git-commit) ${commit}`;
}
