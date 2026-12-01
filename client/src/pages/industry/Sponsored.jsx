import { useAuth } from "../../context/AuthContext";
import { useData } from "../../context/DataContext";
import { Badge, PageTitle, inr } from "../../components/ui";
export default function Sponsored() {
  const { user } = useAuth();
  const { proposals, projects, teams } = useData();
  const mine = proposals.filter((p) => p.supports.some((s) => s.by === user.name));
  return (
    <div>
      <PageTitle title="My Sponsored Projects" sub="Track the progress of every project you support" />
      {!mine.length && <div className="card text-sm text-slate-500">You haven't supported a project yet. Open a proposal to fund, mentor or provide technology.</div>}
      <div className="grid gap-4 lg:grid-cols-2">
        {mine.map((p) => {
          const pr = projects.find((x) => x.proposalId === p.id);
          const done = pr ? pr.milestones.filter((m) => m.status === "Done").length : 0;
          const pct = pr ? Math.round((done / pr.milestones.length) * 100) : 0;
          const my = p.supports.filter((s) => s.by === user.name);
          return (
            <div key={p.id} className="card">
              <div className="font-bold text-[#0B2447]">{p.title}</div>
              <div className="text-xs text-slate-500">Team {teams.find((t) => t.id === p.teamId)?.name} • My support: {my.map((s) => s.type + (s.amount ? ` ${inr(s.amount)}` : "")).join(", ")}</div>
              <div className="my-3 flex items-center gap-2"><div className="h-2 flex-1 rounded-full bg-slate-200"><div className="h-2 rounded-full bg-[#227A5A]" style={{ width: `${pct}%` }} /></div><span className="text-xs font-bold">{pct}%</span></div>
              <ul className="space-y-1">{pr?.milestones.map((m) => <li key={m.title} className="flex items-center justify-between text-sm"><span>{m.title}</span><Badge>{m.status}</Badge></li>)}</ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
