export interface Stage { name: string; count: number }
export interface FunnelInput { stages: Stage[]; ticket: number; cycleDays: number }
const r2 = (x: number) => Math.round(x * 100) / 100;
export const DEMO: FunnelInput = { stages: [
  { name: "Leads", count: 1000 }, { name: "Qualified", count: 620 },
  { name: "Proposals", count: 380 }, { name: "Closed", count: 240 }],
  ticket: 850, cycleDays: 38 };
export function diagnose(input: FunnelInput) {
  if (!input || !Array.isArray(input.stages) || input.stages.length < 2) throw new Error("stages: at least 2 required");
  for (const s of input.stages) if (!s.name || !(s.count >= 0)) throw new Error("each stage needs name and count >= 0");
  if (!(input.ticket >= 0)) throw new Error("ticket must be >= 0");
  if (!(input.cycleDays > 0)) throw new Error("cycleDays must be > 0");
  const steps = [];
  for (let i = 1; i < input.stages.length; i++) {
    const from = input.stages[i - 1], to = input.stages[i];
    steps.push({ from: from.name, to: to.name, lost: from.count - to.count,
      conversionPct: from.count ? r2(100 * to.count / from.count) : 0 });
  }
  const bottleneck = steps.reduce((a, b) => b.conversionPct < a.conversionPct ? b : a, steps[0]);
  const first = input.stages[0].count, last = input.stages[input.stages.length - 1].count;
  const open = input.stages.length > 2 ? input.stages[input.stages.length - 2].count : first;
  const suggestions: string[] = [];
  if (bottleneck.conversionPct < 65) suggestions.push("strengthen-qualification");
  if (steps[steps.length - 1].conversionPct < 70) suggestions.push("improve-follow-up");
  if (input.cycleDays > 30) suggestions.push("shorten-cycle");
  if (input.ticket < 500) suggestions.push("raise-ticket-or-volume");
  if (!suggestions.length) suggestions.push("keep-rhythm-and-scale-top");
  // What fixing the bottleneck to 75% would add, holding later rates.
  const idx = steps.indexOf(bottleneck);
  let projected = input.stages[idx].count * 0.75;
  for (let i = idx + 1; i < steps.length; i++) projected *= steps[i].conversionPct / 100;
  return { stages: input.stages, steps, bottleneck,
    overallConversionPct: first ? r2(100 * last / first) : 0,
    closedRevenue: r2(last * input.ticket), pipelineValue: r2(open * input.ticket),
    cycleDays: input.cycleDays, suggestions,
    ifBottleneck75Pct: { projectedClosed: r2(projected), extraRevenue: r2(Math.max(0, projected - last) * input.ticket) } };
}
export function graficoSvg(): string {
  const d = diagnose(DEMO); const max = DEMO.stages[0].count;
  const bars = DEMO.stages.map((s, i) => {
    const wdt = Math.round(520 * s.count / max), y = 70 + i * 64;
    return `<text x="30" y="${y + 24}" fill="#dbeafe" font-family="sans-serif" font-size="18">${s.name}</text><rect x="180" y="${y}" width="${wdt}" height="34" rx="17" fill="#5aa7ff"/><text x="${195 + wdt}" y="${y + 24}" fill="#8be9ff" font-family="sans-serif" font-size="18">${s.count}</text>`;
  }).join("\n");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 360"><rect width="820" height="360" fill="#0b1c33"/><text x="30" y="42" fill="#ffffff" font-family="sans-serif" font-size="24" font-weight="bold">ARA 1201 funnel — bottleneck ${d.bottleneck.from} to ${d.bottleneck.to} (${d.bottleneck.conversionPct}%)</text>\n${bars}\n</svg>\n`;
}
