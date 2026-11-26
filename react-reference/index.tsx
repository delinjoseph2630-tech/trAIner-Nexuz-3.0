// Reference TanStack Router overview snippet provided during session
import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell, Card, Pill, DebtBar } from "@/components/Shell";
import { kpis, debtSeries, frictionMix, learners } from "@/lib/data";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "trAIner — Adaptive Intelligence Dashboard" },
    { name: "description", content: "Live overview of cognitive debt, friction signals and AI interventions across sectors." },
    { property: "og:title", content: "trAIner — Adaptive Intelligence Dashboard" },
    { property: "og:description", content: "Live overview of cognitive debt, friction signals and AI interventions." },
  ] }),
  component: Index,
});

function Index() {
  const max = 70, w = 600, h = 180;
  const pts = debtSeries.map((v, i) => `${(i / (debtSeries.length - 1)) * w},${h - (v / max) * h}`).join(" ");
  return (
    <Shell kicker="Command centre" title="Overview">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k) => (
          <Card key={k.label}>
            <p className="text-sm text-muted-foreground">{k.label}</p>
            <p className="mt-2 font-display text-3xl font-bold">{k.value}</p>
            <p className="mt-1 font-mono text-xs text-primary">{k.delta} vs last week</p>
          </Card>
        ))}
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex items-baseline justify-between"><h2 className="font-display text-lg font-semibold">Cognitive Debt index — 14 days</h2><span className="font-mono text-xs text-muted-foreground">lower is better</span></div>
          <svg viewBox={`0 0 ${w} ${h}`} className="mt-4 h-48 w-full" preserveAspectRatio="none">
            <defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--primary)" stopOpacity=".35" /><stop offset="1" stopColor="var(--primary)" stopOpacity="0" /></linearGradient></defs>
            <polygon points={`0,${h} ${pts} ${w},${h}`} fill="url(#g)" />
            <polyline points={pts} fill="none" stroke="var(--primary)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
          </svg>
        </Card>
        <Card>
          <h2 className="font-display text-lg font-semibold">Friction classification</h2>
          <ul className="mt-4 space-y-3">
            {frictionMix.map((f) => (
              <li key={f.label}>
                <div className="flex justify-between text-sm"><span>{f.label}</span><span className="font-mono text-muted-foreground">{f.value}%</span></div>
                <div className="mt-1 h-1.5 rounded-full bg-muted"><div className="h-full rounded-full bg-accent" style={{ width: `${f.value * 2.5}%` }} /></div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <Card className="mt-4">
        <div className="flex items-center justify-between"><h2 className="font-display text-lg font-semibold">Needs attention</h2><Link to="/learners" className="text-sm text-primary">All learners →</Link></div>
        <div className="mt-4 divide-y divide-border">
          {learners.filter((l) => l.debt > 55).map((l) => (
            <div key={l.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div><p className="font-medium">{l.name}</p><p className="text-sm text-muted-foreground">{l.task}</p></div>
              <div className="flex items-center gap-4"><span className="text-sm text-muted-foreground">{l.friction}</span><DebtBar v={l.debt} /><Pill s={l.status} /></div>
            </div>
          ))}
        </div>
      </Card>
    </Shell>
  );
}
