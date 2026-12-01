import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../../api";
import { Badge, PageTitle, Stat } from "../../components/ui";
const CATS = ["Water Management", "Sanitation", "Infrastructure", "Agriculture", "Healthcare", "Education", "General"];
function useReports() { const [l, setL] = useState(null); useEffect(() => { api("/problems").then(setL).catch(() => setL([])); }, []); return l; }
const OPEN = ["Verified", "Assigned", "Accepted", "Team Formed", "Proposal Submitted", "In Progress"];

export function CitizenDashboard() {
  const l = useReports();
  if (!l) return <p>Loading…</p>;
  const n = (f) => l.filter(f).length;
  return (
    <div><PageTitle title="Citizen Dashboard" sub="Your reports and their progress" />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4"><Stat label="Total reports" value={l.length} /><Stat label="Under review" value={n((p) => p.status === "Reported")} color="#C4921A" /><Stat label="In progress" value={n((p) => OPEN.includes(p.status))} color="#2F63AE" /><Stat label="Completed" value={n((p) => p.status === "Completed")} color="#227A5A" /></div>
      <div className="mb-4 flex gap-2"><Link className="btn" to="/citizen/report">Report a Problem</Link><Link className="btn-alt" to="/citizen/reports">All my reports</Link></div>
      <div className="card"><div className="mb-2 font-bold text-[#0B2447]">Recent reports</div>{l.slice(0, 5).map((p) => <Link key={p.id} to={`/citizen/reports/${p.id}`} className="flex items-center justify-between border-t border-slate-100 py-2 text-sm"><span>{p.title}</span><Badge>{p.status}</Badge></Link>)}{!l.length && <p className="text-sm text-slate-500">No reports yet.</p>}</div></div>
  );
}
export function ReportProblem() {
  const empty = { title: "", description: "", location: "", category: "", severity: "", imageUrl: "" };
  const [f, setF] = useState(empty);
  const [res, setRes] = useState(null);
  const [dup, setDup] = useState(null);
  const [err, setErr] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const photo = (e) => { const file = e.target.files[0]; if (!file) return; if (file.size > 3e6) return setErr("Photo must be under 3 MB"); const r = new FileReader(); r.onload = () => setF((x) => ({ ...x, imageUrl: r.result })); r.readAsDataURL(file); };
  const send = async (force) => {
    setErr(""); setDup(null);
    try { const d = await api("/problems", { method: "POST", body: { ...f, force } }); if (d.duplicate) setDup(d.duplicate); else { setRes(d); setF(empty); } } catch (x) { setErr(x.message); }
  };
  const join = async () => { await api(`/problems/${dup.problem.id}/join`, { method: "POST" }); setDup(null); setF(empty); setRes({ joined: true }); };
  return (
    <div className="max-w-2xl"><PageTitle title="Report a Problem" sub="AI will categorize it and check for similar reports" />
      <form onSubmit={(e) => { e.preventDefault(); send(false); }} className="card space-y-3">
        <div><label className="label">Problem title</label><input className="input" required value={f.title} onChange={set("title")} /></div>
        <div><label className="label">Description</label><textarea rows={4} className="input" required value={f.description} onChange={set("description")} /></div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div><label className="label">Location</label><input className="input" required value={f.location} onChange={set("location")} /></div>
          <div><label className="label">Category (optional)</label><select className="input" value={f.category} onChange={set("category")}><option value="">Let AI decide</option>{CATS.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div><label className="label">Severity</label><select className="input" value={f.severity} onChange={set("severity")}><option value="">Let AI decide</option><option>Low</option><option>Medium</option><option>High</option></select></div></div>
        <div><label className="label">Photo (optional)</label><input type="file" accept="image/*" onChange={photo} className="text-sm" />{f.imageUrl && <img src={f.imageUrl} alt="preview" className="mt-2 h-24 rounded" />}</div>
        {err && <p className="text-sm font-semibold text-red-600">{err}</p>}<button className="btn">Submit Report</button></form>
      {dup && <div className="card mt-4 border-amber-300 bg-amber-50"><div className="font-bold text-amber-800">⚠ Possible duplicate ({dup.similarity}% similar)</div><p className="my-2 text-sm">Existing: <b>{dup.problem.title}</b> — {dup.problem.location}</p><div className="flex gap-2"><button className="btn" onClick={join}>Join existing challenge</button><button className="btn-alt" onClick={() => send(true)}>Submit as new</button></div></div>}
      {res && <div className="card mt-4 border-emerald-300 bg-emerald-50 text-sm">{res.joined ? "Thanks — your report was added to the existing challenge." : <>Report submitted! AI detected <b>{res.ai.category}</b> with <b>{res.ai.priority}</b> priority. <Link className="font-semibold underline" to={`/citizen/reports/${res.problem.id}`}>Track it</Link></>}</div>}
    </div>
  );
}
export function MyReports() {
  const l = useReports();
  if (!l) return <p>Loading…</p>;
  return (
    <div><PageTitle title="My Reports" /><div className="card overflow-x-auto p-0"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>{["Title", "Category", "Reported", "Status", ""].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
      <tbody>{l.map((p) => <tr key={p.id} className="border-t border-slate-100"><td className="px-4 py-3 font-semibold text-[#0B2447]">{p.title}</td><td className="px-4 py-3">{p.category}</td><td className="px-4 py-3">{p.reportedOn}</td><td className="px-4 py-3"><Badge>{p.status}</Badge></td><td className="px-4 py-3"><Link className="btn-alt" to={`/citizen/reports/${p.id}`}>View Details</Link></td></tr>)}</tbody></table>{!l.length && <p className="p-4 text-sm text-slate-500">No reports yet.</p>}</div></div>
  );
}
export function ReportDetails() {
  const { id } = useParams();
  const [p, setP] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => { api(`/problems/${id}`).then(setP).catch((e) => setErr(e.message)); }, [id]);
  if (err) return <div className="card">{err}</div>;
  if (!p) return <p>Loading…</p>;
  return (
    <div><Link to="/citizen/reports" className="text-sm text-[#2F63AE]">← My reports</Link><div className="mt-2"><PageTitle title={p.title} sub={`${p.location} • ${p.category} • Reported ${p.reportedOn}`} /></div>
      <div className="grid gap-4 lg:grid-cols-3"><div className="card lg:col-span-2"><div className="mb-2 flex gap-2"><Badge>{p.status}</Badge><Badge>{p.priority}</Badge></div><p className="text-sm">{p.description}</p>{p.imageUrl && <img src={p.imageUrl} alt="evidence" className="mt-3 max-h-64 rounded" />}{p.department && <p className="mt-3 text-sm">Assigned to: <b>{p.department}</b> ({p.matchScore}% match)</p>}</div>
        <div className="card"><div className="label">Status timeline</div><ol className="space-y-3 border-l-2 border-slate-200 pl-4">{p.history.map((h, i) => <li key={i}><div className="text-sm font-semibold text-[#0B2447]">{h.status}</div><div className="text-xs text-slate-500">{h.note} • {new Date(h.at).toLocaleDateString()}</div></li>)}</ol></div></div></div>
  );
}
