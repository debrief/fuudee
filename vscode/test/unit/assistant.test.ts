/** Which catalogues an assistant may read, and what that comes to with the models on offer (CAP-46). */
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { accessOf, onlineModels, openStores, whyClosed } from "../../src/assistant.js";

const model = (vendor: string, name: string, id = name) => ({ vendor, name, id });
const LOCAL = model("ollama", "Qwen3.5 4B", "qwen3.5:4b");
const HOSTED = model("copilot", "Hosted model");
const OFFLINE = ["ollama"];
const ACCESS = accessOf({ exercise: "offline", trial: "any" });

describe("which catalogues an assistant may read", () => {
  it("is none until the analyst says so, and a value it does not know is no model", () => {
    for (const nothing of [undefined, null, {}, "any", ["exercise"], { exercise: "all" }, { exercise: true }]) expect(accessOf(nothing).size).toBe(0);
    expect(openStores(new Map(), [LOCAL], OFFLINE)).toEqual([]);
  });

  it("opens one for offline models only while every model listed runs offline", () => {
    expect(openStores(ACCESS, [LOCAL], OFFLINE)).toEqual(["exercise", "trial"]);
    expect(openStores(ACCESS, [LOCAL, HOSTED], OFFLINE)).toEqual(["trial"]);
  });

  it("keeps it closed when VS Code lists no model: nothing says the one in use is offline", () => {
    expect(openStores(ACCESS, [], OFFLINE)).toEqual(["trial"]);
    expect(whyClosed([], OFFLINE)).toContain("lists no model");
  });

  it("counts a cloud model of an offline provider as online", () => {
    const cloud = model("ollama", "gpt-oss:120b-cloud");
    expect(onlineModels([LOCAL, cloud], OFFLINE)).toEqual([cloud]);
    expect(whyClosed([LOCAL, cloud], OFFLINE)).toContain("gpt-oss:120b-cloud");
  });

  it("takes the analyst's own list of offline providers, in any case", () => {
    expect(whyClosed([model("LMStudio", "Local")], [" lmstudio "])).toBeUndefined();
    expect(whyClosed([LOCAL], [])).toBeDefined();
  });

  it("starts with none, in settings a workspace cannot change", () => {
    const manifest = JSON.parse(readFileSync(path.resolve(__dirname, "../../package.json"), "utf8"));
    for (const [name, start] of [["catalogues", {}], ["offlineProviders", ["ollama"]]] as const) {
      const setting = manifest.contributes.configuration.properties[`debrief.assistant.${name}`];
      expect(setting.scope).toBe("application");
      expect(setting.default).toEqual(start);
    }
  });
});
