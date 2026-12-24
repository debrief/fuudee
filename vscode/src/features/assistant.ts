/**
 * The way in for an assistant from VS Code's own chat (CAP-46): the tool service's address for
 * assistants is registered with VS Code while a catalogue is open to one, and the command that
 * says which are. VS Code's own: the playground has no chat (PAR-19).
 */
import * as vscode from "vscode";
import type { KnownStore } from "@debrief/schemas";
import { accessOf, openStores, usableModels, whyClosed, type Access, type ListedModel } from "../assistant.js";
import type { ToolService } from "../service.js";

/** As package.json's mcpServerDefinitionProviders names it. */
export const PROVIDER = "debrief.assistant";
const CATALOGUES = "assistant.catalogues";
const OFFLINE = "assistant.offlineProviders";
/** VS Code's own setting to use Copilot without an account: as good as signed in. */
const ANONYMOUS = "chat.allowAnonymousAccess";
const ACCOUNTS = ["github", "github-enterprise"];

export interface AssistantDeps {
  context: vscode.ExtensionContext;
  command(name: string, handler: (...args: never[]) => unknown): void;
  stores(): KnownStore[];
  service(): ToolService | undefined;
  log(line: string): void;
}

const CHOICES: { access: Access; label: string; detail: string }[] = [
  { access: "none", label: "No model", detail: "An assistant cannot read this catalogue." },
  { access: "offline", label: "Offline models only", detail: "Open only while every model VS Code lists runs offline." },
  { access: "any", label: "Any model", detail: "What an online model reads leaves this machine. Check that its plots may." },
];

export function assistantAccess(deps: AssistantDeps): { refresh(): Promise<void>; open(): readonly string[] } {
  const { context, command, stores, service, log } = deps;
  const settings = () => vscode.workspace.getConfiguration("debrief");
  const changed = new vscode.EventEmitter<void>();
  let open: string[] = [];

  // An account that cannot be asked about counts as signed in: the catalogue stays closed.
  const signedIn = async (): Promise<boolean> => {
    if (vscode.workspace.getConfiguration().get(ANONYMOUS) === true) return true;
    const found = await Promise.all(ACCOUNTS.map(async (id) => vscode.authentication.getAccounts(id).then((a) => a.length > 0, () => true)));
    return found.includes(true);
  };
  const models = async (): Promise<ListedModel[]> => {
    try {
      return usableModels(await vscode.lm.selectChatModels(), await signedIn());
    } catch {
      return []; // no chat in this VS Code: nothing is known to run offline
    }
  };
  const access = () => accessOf(settings().get(CATALOGUES));
  const offline = () => settings().get<string[]>(OFFLINE) ?? [];

  // One at a time, so the last choice made is the one the service is left with.
  let last: Promise<void> = Promise.resolve();
  const refresh = (): Promise<void> => (last = last.then(tell, tell));
  async function tell(): Promise<void> {
    const running = service();
    const known = new Set(stores().map((s) => s.id));
    const now = openStores(access(), await models(), offline()).filter((id) => known.has(id));
    try {
      await running?.setAssistant(now);
      open = running ? now : [];
    } catch (error) {
      open = [];
      log(`assistant_access_failed code=${(error as { code?: number }).code ?? "-"}`);
    }
    changed.fire();
  }

  context.subscriptions.push(
    changed,
    vscode.lm.registerMcpServerDefinitionProvider(PROVIDER, {
      onDidChangeMcpServerDefinitions: changed.event,
      provideMcpServerDefinitions: () => {
        const way = open.length ? service()?.assistant : undefined;
        if (!way) return [];
        return [new vscode.McpHttpServerDefinition("Debrief", vscode.Uri.parse(way.url), way.headers, (context.extension.packageJSON as { version: string }).version)];
      },
    }),
    vscode.lm.onDidChangeChatModels(() => void refresh()),
    vscode.authentication.onDidChangeSessions((event) => {
      if (ACCOUNTS.includes(event.provider.id)) void refresh();
    }),
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration(`debrief.${CATALOGUES}`) || event.affectsConfiguration(`debrief.${OFFLINE}`) || event.affectsConfiguration(ANONYMOUS)) void refresh();
    }),
  );

  command("debrief.assistantAccess", async () => {
    const given = access();
    const said = (id: string) => CHOICES.find((c) => c.access === (given.get(id) ?? "none"))!.label;
    const known = stores();
    if (!known.length) return void vscode.window.showInformationMessage("Add a catalogue first, then choose which models may read it.");
    const store = await vscode.window.showQuickPick(
      known.map((s) => ({ label: s.title, description: said(s.id), id: s.id })),
      { title: "Let an assistant read catalogues", placeHolder: "An assistant, such as VS Code's chat, can read but never change a plot. Choose a catalogue" },
    );
    if (!store) return;
    const choice = await vscode.window.showQuickPick(
      CHOICES.map((c) => ({ ...c, description: c.label === store.description ? "as now" : undefined })),
      { title: `Which models may read ${store.label}?`, placeHolder: "Kept with your settings on this machine, never in the catalogue" },
    );
    if (!choice) return;
    // Only what is still a choice is written back, so a value mistyped by hand goes.
    if (choice.access === "none") given.delete(store.id);
    else given.set(store.id, choice.access);
    await settings().update(CATALOGUES, Object.fromEntries(given), vscode.ConfigurationTarget.Global);
    await refresh();
    const closed = choice.access === "offline" ? whyClosed(await models(), offline()) : undefined;
    const now = {
      none: `No model can read ${store.label} through Debrief.`,
      offline: closed ? `${store.label} is for offline models only, and closed for now: ${closed}.` : `${store.label} is open to offline models, in VS Code's chat.`,
      any: `${store.label} is open to any model, in VS Code's chat.`,
    }[choice.access];
    void vscode.window.showInformationMessage(service() ? now : `${now} Debrief's tool service is not running, so nothing can be read until it is.`);
  });

  return { refresh, open: () => open };
}
