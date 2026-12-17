import { test } from "node:test";
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { PAGINA } from "../src/pagina.ts";
import { server } from "../src/main.ts";
test("trilingual dictionaries same keys, selector, localStorage, EN default", () => {
  const m = PAGINA.match(/const I18N = (\{.*?\});\nlet lang/s); assert.ok(m);
  const i18n = JSON.parse(m[1]); const keys = Object.keys(i18n.en).sort();
  assert.deepEqual(Object.keys(i18n.pt).sort(), keys); assert.deepEqual(Object.keys(i18n.es).sort(), keys);
  assert.ok(PAGINA.includes('data-lang="pt"') && PAGINA.includes('localStorage.getItem("ara1201-lang") || "en"'));
});
test("readmes exist and link each other", () => {
  const en = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  assert.ok(en.includes("README.pt-BR.md") && en.includes("README.es.md") && en.includes("assets/demo.gif"));
  assert.ok(readFileSync(new URL("../README.pt-BR.md", import.meta.url), "utf8").includes("README.md"));
  assert.ok(readFileSync(new URL("../README.es.md", import.meta.url), "utf8").includes("README.md"));
});
test("health endpoint shape via server listen", async () => {
  const s = server(); await new Promise<void>(r => s.listen(0, "127.0.0.1", r));
  const port = (s.address() as any).port;
  const j = await (await fetch(`http://127.0.0.1:${port}/api/health`)).json();
  assert.deepEqual(j, { ok: true, agente: "ara1201", porta: 12010 }); s.close();
});
