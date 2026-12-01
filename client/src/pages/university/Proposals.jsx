import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useData } from "../../context/DataContext";
import { Badge, PageTitle, inr } from "../../components/ui";
export default function Proposals() {
  const { challenges, teams, proposals, submitProposal } = useData();
  const [params] = useSearchParams();
  const accepted = challenges.filter((c) => c.status === "Accepted");
  const [f, setF] = useState({ challengeId: params.get("challenge") || "", teamId: "", title: "", solution: "", tech: "", cost: "", impact: "" });
  const [done, setDone] = useState(false);
  const set = (k) => (e) => { setDone(false); setF({ ...f, [k]: e.target.value }); };
  const valid = f.challengeId && f.teamId && f.title && f.solution && Number(f.cost) > 0;
  const submit = (e) => {
    e.preventDefault();
    if (!valid) return;
    submitProposal({ challengeId: Number(f.challengeId), teamId: Number(f.teamId), title: f.title, solution: f.solution, tech: f.tech.split(",").map((t) => t.trim()).filter(Boolean), cost: Number(f.cost), impact: f.impact });
    setF({ challengeId: "", teamId: "", title: "", solution: "", tech: "", cost: "", impact: "" }); setDone(true);
  };
  return (
    <div>
      <PageTitle title="Solution Proposals" sub="Submit a proposal for an accepted challenge; industry partners can then fund or mentor it" />
      <div className="grid gap-6 lg:grid-cols-5">
        <form onSubmit={submit} className="card space-y-3 self-start lg:col-span-2">
          <div className="font-bold text-[#0B2447]">Submit Proposal</div>
          <div><label className="label">Challenge</label><select className="input" value={f.challengeId} onChange={set("challengeId")}><option value="">Select</option>{accepted.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></div>
          <div><label className="label">Team</label><select className="input" value={f.teamId} onChange={set("teamId")}><option value="">Select</option>{teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></div>
          <div><label className="label">Solution title</label><input className="input" value={f.title} onChange={set("title")} /></div>
          <div><label className="label">Our solution</label><textarea rows={3} className="input" value={f.solution} onChange={set("solution")} /></div>
          <div><label className="label">Technology (comma separated)</label><input className="input" value={f.tech} onChange={set("tech")} placeholder="React, IoT, ML" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Estimated cost (₹)</label><input type="number" min="0" className="input" value={f.cost} onChange={set("cost")} /></div>
            <div><label className="label">Expected impact</label><input className="input" value={f.impact} onChange={set("impact")} /></div>
          </div>
          <button className="btn w-full" disabled={!valid}>Submit Proposal</button>
          {done && <p className="text-sm font-semibold text-emerald-700">Proposal submitted — now visible to industry partners.</p>}
        </form>
        <div className="space-y-4 lg:col-span-3">
          {proposals.map((p) => {
            const funded = p.supports.filter((s) => s.type === "Fund").reduce((a, s) => a + s.amount, 0);
            return (
              <div key={p.id} className="card">
                <div className="flex items-start justify-between gap-3"><div className="font-bold text-[#0B2447]">{p.title}</div><Badge>{p.status}</Badge></div>
                <div className="text-xs text-slate-500">{challenges.find((c) => c.id === p.challengeId)?.title} • Team {teams.find((t) => t.id === p.teamId)?.name}</div>
                <p className="mt-2 text-sm">{p.solution}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">{p.tech.map((t) => <span key={t} className="rounded bg-slate-100 px-2 py-0.5">{t}</span>)}<span className="ml-auto font-semibold">Cost {inr(p.cost)} • Funded {inr(funded)}</span></div>
                {p.supports.length > 0 && <div className="mt-2 text-xs text-slate-500">Support: {p.supports.map((s) => `${s.by} (${s.type})`).join(", ")}</div>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
