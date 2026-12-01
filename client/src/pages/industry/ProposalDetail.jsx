import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useData } from "../../context/DataContext";
import { Badge, PageTitle, inr } from "../../components/ui";
const TYPES = ["Fund", "Mentor", "Equipment / Tech", "Pilot"];
export default function ProposalDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { proposals, challenges, teams, supportProposal } = useData();
  const [type, setType] = useState("Fund");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");
  const p = proposals.find((x) => x.id === Number(id));
  if (!p) return <div className="card">Proposal not found. <Link className="underline" to="/industry">Back</Link></div>;
  const ch = challenges.find((c) => c.id === p.challengeId);
  const team = teams.find((t) => t.id === p.teamId);
  const funded = p.supports.filter((s) => s.type === "Fund").reduce((a, s) => a + s.amount, 0);
  const pct = Math.min(100, Math.round((funded / p.cost) * 100));
  const ok = type !== "Fund" || Number(amount) > 0;
  const submit = (e) => {
    e.preventDefault();
    if (!ok) return;
    supportProposal(p.id, { by: user.name, type, amount: type === "Fund" ? Number(amount) : 0, note });
    setMsg(`Thank you! Your ${type.toLowerCase()} support has been recorded and the project is now being tracked.`); setAmount(""); setNote("");
  };
  return (
    <div>
      <Link to="/industry" className="text-sm text-[#2F63AE]">← Back to proposals</Link>
      <div className="mt-2"><PageTitle title={p.title} sub={`${ch?.title} • Team ${team?.name} (Mentor: ${team?.mentor})`} /></div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card space-y-3 lg:col-span-2">
          <div className="flex gap-2"><Badge>{p.status}</Badge><span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold">{ch?.category}</span></div>
          <div><div className="label">Solution</div><p className="text-sm">{p.solution}</p></div>
          <div><div className="label">Expected impact</div><p className="text-sm">{p.impact || "—"}</p></div>
          <div><div className="label">Technology</div><div className="flex flex-wrap gap-2">{p.tech.map((t) => <span key={t} className="rounded bg-slate-100 px-2 py-0.5 text-xs">{t}</span>)}</div></div>
          <div><div className="label">Funding progress — {inr(funded)} of {inr(p.cost)}</div><div className="h-3 rounded-full bg-slate-200"><div className="h-3 rounded-full bg-[#227A5A]" style={{ width: `${pct}%` }} /></div></div>
          {p.supports.length > 0 && <div><div className="label">Support received</div><ul className="space-y-1 text-sm">{p.supports.map((s, i) => <li key={i}>• <b>{s.by}</b> — {s.type}{s.amount ? ` ${inr(s.amount)}` : ""}{s.note ? ` (${s.note})` : ""}</li>)}</ul></div>}
        </div>
        <form onSubmit={submit} className="card space-y-3 self-start">
          <div className="font-bold text-[#0B2447]">Support this project</div>
          <div className="grid grid-cols-2 gap-2">{TYPES.map((t) => <button type="button" key={t} onClick={() => setType(t)} className={`rounded-lg border px-2 py-2 text-xs font-semibold ${type === t ? "border-[#0B2447] bg-[#0B2447] text-white" : "border-slate-300"}`}>{t}</button>)}</div>
          {type === "Fund" && <div><label className="label">Amount (₹)</label><input type="number" min="1" className="input" value={amount} onChange={(e) => setAmount(e.target.value)} /></div>}
          <div><label className="label">Note to the team</label><textarea rows={3} className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. 5 water sensors + one technical mentor" /></div>
          <button className="btn w-full" disabled={!ok}>Confirm Support</button>
          {msg && <p className="text-sm font-semibold text-emerald-700">{msg}</p>}
        </form>
      </div>
    </div>
  );
}
