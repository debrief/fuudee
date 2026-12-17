/**
 * Integration test: real VS Code, the real extension, the real Python tool
 * service, on a demonstration catalogue. Run under a display (xvfb-run on CI);
 * set DEBRIEF_SCREENSHOTS to a folder to keep screenshots of each step, and
 * DEBRIEF_IT_ONLY to a suite's name, or a comma list of them, to run only those
 * (and the smoke suite). Set DEBRIEF_PARITY_OUT to a folder to keep the cross-host parity
 * check's result there (test/parity).
 */
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { downloadAndUnzipVSCode, runTests } from "@vscode/test-electron";

const extension = path.resolve(__dirname, "..");
const repo = path.resolve(extension, "..");
const venvPython = path.join(repo, ".venv", process.platform === "win32" ? "Scripts/python.exe" : "bin/python");
const python = process.env.DEBRIEF_PYTHON || (existsSync(venvPython) ? venvPython : "python3");

const work = mkdtempSync(path.join(tmpdir(), "debrief-it-"));
const configFile = path.join(work, "config.json");
const catalogue = path.join(work, "exercise");

// The sample catalogue (DEP-08), built by the same code as everyone else's, and
// added to a configuration of its own.
execFileSync(python, ["-m", "debrief_sample", "build", catalogue], { stdio: "inherit" });
execFileSync(
  python,
  [
    "-c",
    "import sys; from pathlib import Path; from debrief_config import add_store, update_config; " +
      "update_config(lambda c: add_store(c, title='Sample exercise', location=sys.argv[1])[0], Path(sys.argv[2]))",
    catalogue,
    configFile,
  ],
  { stdio: "inherit" },
);
// Serial 1 as built, kept aside: a suite that needs it fresh puts it back.
const pristine = path.join(work, "pristine", "serial-1");
cpSync(path.join(catalogue, "serial-1"), pristine, { recursive: true });

// A clean, full-size window, so screenshots show Debrief and nothing else.
const userData = path.join(work, "user-data");
mkdirSync(path.join(userData, "User"), { recursive: true });
writeFileSync(
  path.join(userData, "User", "settings.json"),
  JSON.stringify({
    "window.newWindowDimensions": "maximized",
    "workbench.startupEditor": "none",
    "workbench.secondarySideBar.defaultVisibility": "hidden",
    "workbench.tips.enabled": false,
    "chat.disableAIFeatures": true,
    "security.workspace.trust.enabled": false,
    "update.mode": "none",
    "telemetry.telemetryLevel": "off",
    // The Plot browser opens as the home page (BRW-33); suites that want it open it themselves.
    "debrief.plotBrowser.openAtStart": false,
    "workbench.colorTheme": process.env.VSCODE_THEME || "Default Dark Modern",
  }),
);

const screenshots = process.env.DEBRIEF_SCREENSHOTS ? path.resolve(process.env.DEBRIEF_SCREENSHOTS) : "";
if (screenshots) mkdirSync(screenshots, { recursive: true });

async function main(): Promise<void> {
  // A fixed version, so a VS Code release can't change the result; CI also runs the oldest supported.
  const vscodeExecutablePath = await downloadAndUnzipVSCode(process.env.VSCODE_VERSION || "1.141.0");
  await runTests({
    vscodeExecutablePath,
    extensionDevelopmentPath: extension,
    extensionTestsPath: path.join(extension, "dist-test", "suite.js"),
    launchArgs: [
      work,
      `--extensions-dir=${path.join(work, "extensions")}`,
      "--disable-workspace-trust",
      "--skip-welcome",
      "--skip-release-notes",
      "--disable-gpu",
      `--user-data-dir=${userData}`,
    ],
    extensionTestsEnv: {
      DEBRIEF_CONFIG: configFile,
      DEBRIEF_PYTHON: python,
      DEBRIEF_SCREENSHOTS: screenshots,
      DEBRIEF_SAMPLE: catalogue,
      DEBRIEF_PRISTINE: pristine,
      DEBRIEF_IT_MINUTES: process.env.DEBRIEF_IT_MINUTES ?? "",
      DEBRIEF_IT_ONLY: process.env.DEBRIEF_IT_ONLY ?? "",
      DEBRIEF_PARITY_OUT: process.env.DEBRIEF_PARITY_OUT ? path.resolve(process.env.DEBRIEF_PARITY_OUT) : "",
    },
  });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
