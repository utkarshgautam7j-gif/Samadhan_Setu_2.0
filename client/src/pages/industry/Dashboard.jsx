import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useData } from "../../context/DataContext";
import { Badge, PageTitle, Stat, inr } from "../../components/ui";
export default function Dashboard() {
  const { user } = useAuth();
  const { proposals, challenges, teams } = useData();
  const [cat, setCat] = useState("All");
  const cats = ["All", ...new Set(challenges.map((c) => c.category))];
  const mine = proposals.filter((p) => p.supports.some((s) => s.by === user.name));
  const committed = mine.flatMap((p) => p.supports).filter((s) => s.by === user.name && s.type === "Fund").reduce((a, s) => a + s.amount, 0);
  const list = proposals.filter((p) => cat === "All" || challenges.find((c) => c.id === p.challengeId)?.category === cat);
  return (
    <div>
      <PageTitle title="Open Proposals" sub="Student-built solutions looking for funding, mentoring, technology or pilot support" />
      <div className="mb-6 grid grid-cols-3 gap-4"><Stat label="Open proposals" value={proposals.length} /><Stat label="Projects supported" value={mine.length} color="#227A5A" /><Stat label="Funding committed" value={inr(committed)} color="#C4921A" /></div>
      <div className="mb-4 flex items-center gap-2"><span className="label mb-0">Category</span><select className="input max-w-xs" value={cat} onChange={(e) => setCat(e.target.value)}>{cats.map((c) => <option key={c}>{c}</option>)}</select></div>
      <div className="grid gap-4 lg:grid-cols-2">
        {list.map((p) => {
          const ch = challenges.find((c) => c.id === p.challengeId);
          return (
            <div key={p.id} className="card">
              <div className="flex items-start justify-between gap-2"><div className="font-bold text-[#0B2447]">{p.title}</div><Badge>{p.status}</Badge></div>
              <div className="text-xs text-slate-500">{ch?.category} • {ch?.location} • Team {teams.find((t) => t.id === p.teamId)?.name}</div>
              <p className="mt-2 line-clamp-2 text-sm">{p.solution}</p>
              <div className="mt-3 flex items-center justify-between"><span className="text-sm font-bold">{inr(p.cost)} needed</span><Link className="btn" to={`/industry/proposals/${p.id}`}>View & Support</Link></div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
