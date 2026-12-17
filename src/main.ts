import { createServer } from "node:http";
import { readFileSync, writeFileSync } from "node:fs";
import { DEMO, diagnose, graficoSvg } from "./core.ts";
import { PAGINA } from "./pagina.ts";
export const PORTA = 12010;
function demoText() {
  const d = diagnose(DEMO);
  return `ARA 1201 Sales Consultant — demo (fictional funnel) (2026-12-17)\nOverall conversion: ${d.overallConversionPct}% · Bottleneck: ${d.bottleneck.from} -> ${d.bottleneck.to} (${d.bottleneck.conversionPct}%)\nClosed revenue: ${d.closedRevenue} · Pipeline at ticket: ${d.pipelineValue}\nSuggestions: ${d.suggestions.join(", ")}`;
}
export function server() {
  return createServer((req, res) => {
    const send = (code: number, type: string, body: string) => { res.writeHead(code, { "Content-Type": type }); res.end(body); };
    if (req.url === "/") return send(200, "text/html; charset=utf-8", PAGINA);
    if (req.url === "/api/health") return send(200, "application/json", JSON.stringify({ ok: true, agente: "ara1201", porta: PORTA }));
    if (req.url === "/api/demo") return send(200, "application/json", JSON.stringify(diagnose(DEMO)));
    if (req.url === "/api/diagnose" && req.method === "POST") {
      let data = ""; req.on("data", c => data += c);
      req.on("end", () => { try { send(200, "application/json", JSON.stringify(diagnose(JSON.parse(data)))); }
        catch (e) { send(400, "application/json", JSON.stringify({ error: String((e as Error).message) })); } });
      return;
    }
    send(404, "application/json", JSON.stringify({ error: "not found" }));
  });
}
const args = process.argv.slice(2).filter(x => !x.startsWith("--lang"));
if (import.meta.url === `file://${process.argv[1]}`) {
  const cmd = args[0] || "demo";
  if (cmd === "--version") console.log("ara1201 1.0.0");
  else if (cmd === "demo") console.log(demoText());
  else if (cmd === "grafico") { if (args[1]) writeFileSync(args[1], graficoSvg()); else process.stdout.write(graficoSvg()); }
  else if (cmd === "diagnose") {
    const input = JSON.parse(readFileSync(args[1], "utf8")); const d = diagnose(input);
    if (process.argv.includes("--json")) console.log(JSON.stringify(d, null, 2));
    else console.log(`Overall ${d.overallConversionPct}% · Bottleneck ${d.bottleneck.from} -> ${d.bottleneck.to} (${d.bottleneck.conversionPct}%) · Suggestions: ${d.suggestions.join(", ")}`);
  }
  else if (cmd === "serve") server().listen(PORTA, "127.0.0.1", () => console.log(`ARA 1201 at http://127.0.0.1:${PORTA}`));
  else { console.error("usage: demo|diagnose <file> [--json]|grafico [path]|serve|--version"); process.exit(2); }
}
