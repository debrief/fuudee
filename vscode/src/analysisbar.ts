/**
 * Debrief's right side bar (package.json's debrief-analysis: Time, Tote and Tools; product owner,
 * 22 Dec 2026). VS Code keeps its right (Secondary) Side Bar closed, or on Chat, until something
 * opens it, so the first plot opened in a workspace shows it. Only the first: after that VS Code
 * remembers whether it is open, and an analyst who closes it is not overruled.
 */

/** Shows the right side bar at Debrief's views: VS Code's own command for the container. */
export const SHOW_ANALYSIS = "workbench.view.extension.debrief-analysis";
/** Where it is kept that the workspace has been shown it: the workspace's state. */
export const ANALYSIS_SHOWN_KEY = "debrief.analysis.shown";

/** The parts of an extension's workspaceState this needs (vscode.Memento), or a stand-in in tests. */
export interface Shown {
  get<T>(key: string): T | undefined;
  update(key: string, value: unknown): PromiseLike<void>;
}

/** Show the right side bar, the first time a plot opens in this workspace. Whether it did. */
export async function showAnalysisOnce(state: Shown, run: (command: string) => PromiseLike<unknown>, log: (line: string) => void): Promise<boolean> {
  if (state.get<boolean>(ANALYSIS_SHOWN_KEY)) return false;
  try {
    await run(SHOW_ANALYSIS);
    await state.update(ANALYSIS_SHOWN_KEY, true);
    return true;
  } catch {
    log("analysis_bar_not_shown"); // tried again with the next plot
    return false;
  }
}
