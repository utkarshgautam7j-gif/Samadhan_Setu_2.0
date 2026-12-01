import { useCallback, useEffect, useState } from "react";
import { api } from "../../api";
import { Badge, PageTitle, Stat } from "../../components/ui";
function useAdminData() {
  const [d, setD] = useState(null);
  const load = useCallback(async () => { const [a, problems] = await Promise.all([api("/analytics/overview"), api("/problems")]); setD({ a, problems }); }, []);
  useEffect(() => { load().catch(() => {}); }, [load]);
  return [d, load];
}
export function AdminDashboard() {
  const [d, load] = useAdminData();
  if (!d) return <p>Loading…</p>;
  const { a, problems } = d;
  const queue = problems.filter((p) => p.status === "Reported");
  const review = async (id, action) => { await api(`/problems/${id}/verify`, { method: "PATCH", body: { action } }).catch((e) => alert(e.message)); load(); };
  const max = Math.max(1, ...a.byCategory.map((c) => c.count));
  return (
    <div><PageTitle title="Admin Dashboard" sub="Verify reports and monitor the whole platform" />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-5"><Stat label="Total problems" value={a.total} /><Stat label="In progress" value={a.inProgress} color="#C4921A" /><Stat label="Completed" value={a.completed} color="#227A5A" /><Stat label="Universities" value={a.universities} color="#2F63AE" /><Stat label="Industry partners" value={a.partners} color="#E8604C" /></div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2"><div className="mb-3 font-bold text-[#0B2447]">Verification Queue ({queue.length})</div>
          {!queue.length && <p className="text-sm text-slate-500">Nothing waiting for review.</p>}
          {queue.map((p) => <div key={p.id} className="flex items-start justify-between gap-3 border-t border-slate-100 py-3"><div><div className="font-semibold text-[#0B2447]">{p.title}</div><div className="text-xs text-slate-500">{p.location} • {p.category} • <Badge>{p.priority}</Badge></div><p className="mt-1 text-sm">{p.description}</p></div>
            <div className="flex shrink-0 gap-2"><button className="btn" onClick={() => review(p.id, "approve")}>Verify & Assign</button><button className="btn-alt" onClick={() => review(p.id, "reject")}>Reject</button></div></div>)}</div>
        <div className="card"><div className="mb-3 font-bold text-[#0B2447]">Problems by category</div>{a.byCategory.map((c) => <div key={c.category} className="mb-2"><div className="flex justify-between text-xs"><span>{c.category}</span><b>{c.count}</b></div><div className="h-2 rounded bg-slate-200"><div className="h-2 rounded bg-[#2F63AE]" style={{ width: `${(c.count / max) * 100}%` }} /></div></div>)}</div>
      </div></div>
  );
}
export function AllProblems() {
  const [d] = useAdminData();
  if (!d) return <p>Loading…</p>;
  return (
    <div><PageTitle title="All Problems" /><div className="card overflow-x-auto p-0"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>{["Title", "Category", "Reporter", "Department", "Status"].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
      <tbody>{d.problems.map((p) => <tr key={p.id} className="border-t border-slate-100"><td className="px-4 py-3 font-semibold text-[#0B2447]">{p.title}</td><td className="px-4 py-3">{p.category}</td><td className="px-4 py-3">{p.createdByName}</td><td className="px-4 py-3">{p.department || "—"}</td><td className="px-4 py-3"><Badge>{p.status}</Badge></td></tr>)}</tbody></table></div></div>
  );
}
