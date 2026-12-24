/**
 * Which catalogues an assistant, such as VS Code's chat, may read (CAP-46, SEC-08): the
 * analyst's choice for each, none to begin with, and what it comes to with the models VS Code
 * offers now. Pure: features/assistant.ts asks VS Code. docs/notes/assistant.md says why.
 */

/** What an analyst may choose for a catalogue; one not in the setting is read by no model. */
export type Access = "none" | "offline" | "any";

/** A model as VS Code lists it (vscode.LanguageModelChat's own fields). */
export interface ListedModel {
  id: string;
  name: string;
  vendor: string;
  maxInputTokens: number;
}

/** The providers whose models need a GitHub account: VS Code's own. */
const COPILOT = new Set(["copilot", "copilotcli"]);

/**
 * The models that could answer. With nobody signed in, VS Code still lists Copilot's "Auto", a
 * placeholder that takes no input, beside the models that run on the machine; it is left out.
 * The analyst signing in, or the placeholder taking input, brings it back.
 */
export function usableModels<T extends ListedModel>(models: readonly T[], signedIn: boolean): T[] {
  return models.filter((m) => signedIn || m.maxInputTokens > 0 || !COPILOT.has(m.vendor.toLowerCase()));
}

/** The setting as it can be trusted: a catalogue's id and offline or any; anything else is no model. */
export function accessOf(setting: unknown): Map<string, Exclude<Access, "none">> {
  const out = new Map<string, Exclude<Access, "none">>();
  if (typeof setting !== "object" || setting === null) return out;
  for (const [store, value] of Object.entries(setting)) if (value === "offline" || value === "any") out.set(store, value);
  return out;
}

/**
 * The models not known to run offline. A provider is offline because the analyst's setting says
 * so; one of its models that says it is a cloud model (Ollama lists its hosted ones beside those
 * on the machine) is not.
 */
export function onlineModels(models: readonly ListedModel[], offlineProviders: readonly string[]): ListedModel[] {
  const offline = new Set(offlineProviders.map((p) => p.trim().toLowerCase()));
  return models.filter((m) => !offline.has(m.vendor.toLowerCase()) || /cloud/i.test(`${m.id} ${m.name}`));
}

/** Why the catalogues for offline models are closed for now, or undefined if they are open. */
export function whyClosed(models: readonly ListedModel[], offlineProviders: readonly string[]): string | undefined {
  if (!models.length) return "VS Code lists no model, so Debrief cannot tell that yours runs offline";
  const online = onlineModels(models, offlineProviders);
  if (!online.length) return undefined;
  const names = [...new Set(online.map((m) => m.name))];
  return `VS Code also offers ${names.slice(0, 3).join(", ")}${names.length > 3 ? ` and ${names.length - 3} more` : ""}, not known to run offline`;
}

/**
 * The catalogues open to an assistant now. Debrief is not told which model asks, so one for
 * offline models is open only while every model VS Code lists runs offline.
 */
export function openStores(access: ReadonlyMap<string, Access>, models: readonly ListedModel[], offlineProviders: readonly string[]): string[] {
  const offlineToo = whyClosed(models, offlineProviders) === undefined;
  return [...access].filter(([, a]) => a === "any" || (a === "offline" && offlineToo)).map(([store]) => store);
}
