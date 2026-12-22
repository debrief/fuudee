/**
 * Debrief's two side bars (package.json's debrief: Time, Outline and Tools, on the left where legacy
 * Debrief's users look for them; debrief-analysis: Tote, Coverage and History, on the right; product
 * owner, 22 Dec 2026). Catalogues are in VS Code's Explorer, so a plot is opened from there with
 * neither in sight. The first plot opened in a window brings the left one forward. VS Code keeps its
 * right (Secondary) Side Bar closed, or on Chat, until something opens it, so the first plot in a
 * workspace shows that too; after that VS Code remembers whether it is open, and an analyst who
 * closes it is not overruled.
 */

/** Shows the left side bar at Debrief's views: VS Code's own command for the container. */
export const SHOW_DEBRIEF = "workbench.view.extension.debrief";
/** Shows the right side bar at Debrief's views. */
export const SHOW_ANALYSIS = "workbench.view.extension.debrief-analysis";
/** Where it is kept that the workspace has been shown the right one: the workspace's state. */
export const ANALYSIS_SHOWN_KEY = "debrief.analysis.shown";

/** The parts of an extension's workspaceState this needs (vscode.Memento), or a stand-in in tests. */
export interface Shown {
  get<T>(key: string): T | undefined;
  update(key: string, value: unknown): PromiseLike<void>;
}

/**
 * A plot was opened: with none open before it (first), the left side bar brought to Debrief's views;
 * the right one shown if this workspace has not been shown it. The commands run, in order.
 */
export async function showSideBars(first: boolean, state: Shown, run: (command: string) => PromiseLike<unknown>, log: (line: string) => void): Promise<string[]> {
  const ran: string[] = [];
  const show = async (command: string, failed: string) => {
    try {
      await run(command);
      ran.push(command);
      return true;
    } catch {
      log(failed); // the plot opens all the same; tried again with the next
      return false;
    }
  };
  if (first) await show(SHOW_DEBRIEF, "side_bar_not_shown");
  if (!state.get<boolean>(ANALYSIS_SHOWN_KEY) && (await show(SHOW_ANALYSIS, "analysis_bar_not_shown"))) await state.update(ANALYSIS_SHOWN_KEY, true);
  return ran;
}
