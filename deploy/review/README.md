# The review copy on Heroku

VS Code in the browser ([code-server](https://github.com/coder/code-server)) with the Debrief extension, its Python tool service and the sample catalogue (DEP-08), for stakeholders to review from a browser that blocks WebAssembly. Why, and what it risks: [the decision record](../../docs/notes/hosted-review.md).

Nothing persists. Every start copies a fresh workspace from the image, so a restart (at least daily on Heroku) resets it.

## What is in it

| File | Does |
| --- | --- |
| [`heroku.yml`](../../heroku.yml) | Tells Heroku to build `review.Dockerfile` |
| [`app.json`](../../app.json) | Tells a pipeline how to make a review app (below) |
| [`review.Dockerfile`](../../review.Dockerfile) | At the repository root, because Heroku builds with the Dockerfile's folder as its context. Packages the extension as a VSIX, installs Debrief's Python packages from `uv.lock` on Python 3.12, builds the sample catalogue and installs the extension into code-server 4.141 (VS Code 1.141) |
| `start.sh` | Copies the seed to `/tmp/debrief-review` and starts code-server on `$PORT` behind `$PASSWORD`, or open to all without one. Marks it a review copy (`DEBRIEF_REVIEW`), so the status bar names the build |
| `settings.json` | The reviewers' VS Code settings: Debrief's Python, no telemetry, no update checks, no AI features, no right side bar until a plot is opened, when Debrief shows it |

## Deploying

Needs the [Heroku CLI](https://devcenter.heroku.com/articles/heroku-cli) and a Heroku account.

```bash
heroku create debrief-review --stack container --region eu
```

```bash
heroku config:set PASSWORD="$(openssl rand -base64 18)" --app debrief-review
```

```bash
git push https://git.heroku.com/debrief-review.git HEAD:main
```

```bash
heroku ps:type web=standard-2x --app debrief-review
```

Send reviewers the address (`heroku apps:info --app debrief-review`) and the password (`heroku config:get PASSWORD --app debrief-review`). Setting a new password restarts the app, so everyone signs in again.

To update it, push again. Each push rebuilds the image, which takes several minutes.

## The copy of `main`

The Heroku app `fuudee3` deploys each push to `main` automatically, at https://fuudee3-23386745414e.herokuapp.com/. The site's home page links to it beside the web demo, so the address is public: keep `PASSWORD` set on it. If the app is ever recreated, its address changes; update the link in `site/docs/index.md`.

## Review apps

The `fuudee` pipeline makes a review app of each pull request, a preview of that change in VS Code; GitHub links to it from the pull request. [`app.json`](../../app.json) tells Heroku how: the container stack, a Basic dyno and an optional `PASSWORD`.

- Set `PASSWORD` once, in the pipeline's **Review apps → Configure → config vars**, so every review app shares it.
- **Without `PASSWORD`, a review app is open to anyone with its address**, and the terminal gives them a shell on the dyno. Scanners look for open code-server instances, so keep such an app for a short test and destroy it afterwards.
- Each review app is a Basic dyno (512 MB) of its own, billed while it exists, and destroyed when its pull request closes. Basic is enough for one reviewer at a time (decision, Ian Mayo, 31 Oct 2026); it swaps with more. Set stale review apps to be destroyed after a few days without a push.
- When a review app is deployed, a comment on its pull request links to it, updated on each deploy ([`review-app.yml`](../../.github/workflows/review-app.yml)). It takes the address from the deployment Heroku reports to GitHub; with the pipeline's predictable URL pattern that is `https://pr-preview--pr-<number>.herokuapp.com`.
- Only a branch with `heroku.yml` and `app.json` (this one, and `main` once it is merged) can make one. A pull request opened before that needs `main` merged into it first.

## Which build is this?

The status bar names the build on a review copy: the pull request and commit on a review app (`$(git-pull-request) #171 · 0123456`), or the commit alone. Click it, or run **Debrief: About this copy of Debrief**, for the version, pull request, branch and commit, with a button to copy them. A desktop install has the command but no status bar entry.

- The pull request and branch are the review app's own config vars, `HEROKU_PR_NUMBER` and `HEROKU_BRANCH`, read when it starts. Heroku sets them on review apps made automatically for a pull request.
- The commit is stamped in when the extension is bundled (`vscode/scripts/buildstamp.mjs`). Heroku builds from GitHub's source archive, which has no `.git`, so `vscode/BUILD_COMMIT` holds `$Format:%H$` and `.gitattributes` has git fill it in as the archive is made. A local `docker build` passes `--build-arg DEBRIEF_COMMIT=$(git rev-parse HEAD)`; without it, About says "a local build".
- If Heroku's dyno metadata is turned on (`heroku labs:enable runtime-dyno-build-metadata`), its `HEROKU_BUILD_COMMIT` wins.

## Size

Measured locally, 30 Oct 2026: code-server alone takes about 380 MB, and each open browser window adds an extension host and a tool service, about 300 MB together. So a Standard-2X dyno (1 GB) serves two reviewers at once. More than that, it swaps and slows; past 2 GB, Heroku restarts it. For more reviewers, use `performance-m` (2.5 GB, about seven).

A closed window's memory is freed 10 minutes later (`--reconnection-grace-time`), so a reviewer whose connection drops for less than that carries on where they were.

## Running it locally

```bash
docker build -f review.Dockerfile --build-arg DEBRIEF_COMMIT=$(git rev-parse HEAD) -t debrief-review .
```

```bash
docker run --rm -p 8080:8080 -e PORT=8080 -e PASSWORD=review debrief-review
```

Then open http://localhost:8080. Add `--user 12345:12345` to run as a user with no account, as Heroku may.

## Known limits

- **Shared.** Every reviewer works in the same workspace, so they see each other's changes to the plots.
- **No syntax colouring.** VS Code colours text with WebAssembly, which reviewers' browsers block; Debrief's views do not use it.
- **The terminal works.** Anyone with the password has a shell on the dyno. That is why there is a password.
