import { useData } from "../../context/DataContext";
import { Badge, PageTitle } from "../../components/ui";
export default function Projects() {
  const { projects, proposals, cycleMilestone } = useData();
  return (
    <div>
      <PageTitle title="Project Tracking" sub="Projects start automatically once an industry partner supports a proposal. Click a milestone to update its status." />
      {!projects.length && <div className="card text-sm text-slate-500">No active projects yet. They appear here when a proposal receives industry support.</div>}
      <div className="grid gap-4 lg:grid-cols-2">
        {projects.map((pr) => {
          const p = proposals.find((x) => x.id === pr.proposalId);
          const done = pr.milestones.filter((m) => m.status === "Done").length;
          const pct = Math.round((done / pr.milestones.length) * 100);
          return (
            <div key={pr.id} className="card">
              <div className="font-bold text-[#0B2447]">{p?.title}</div>
              <div className="my-2 flex items-center gap-2"><div className="h-2 flex-1 rounded-full bg-slate-200"><div className="h-2 rounded-full bg-[#227A5A]" style={{ width: `${pct}%` }} /></div><span className="text-xs font-bold">{pct}%</span></div>
              <ul className="space-y-2">{pr.milestones.map((m, i) => (
                <li key={m.title} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-sm"><span>{i + 1}. {m.title}</span>
                  <button onClick={() => cycleMilestone(pr.id, i)}><Badge>{m.status}</Badge></button></li>))}</ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
