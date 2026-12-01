import { useState } from "react";
import { useData } from "../../context/DataContext";
import { PageTitle } from "../../components/ui";
export default function Teams() {
  const { teams, challenges, createTeam, addMember } = useData();
  const accepted = challenges.filter((c) => c.status === "Accepted");
  const [f, setF] = useState({ name: "", challengeId: "", mentor: "", members: "" });
  const [newMember, setNewMember] = useState({});
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    const members = f.members.split(",").map((m) => m.trim()).filter(Boolean);
    if (!f.name || !f.challengeId || !members.length) return;
    createTeam({ name: f.name, challengeId: Number(f.challengeId), mentor: f.mentor || "Not assigned", members });
    setF({ name: "", challengeId: "", mentor: "", members: "" });
  };
  return (
    <div>
      <PageTitle title="Team Management" sub="Form student teams for accepted challenges and assign a faculty mentor" />
      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={submit} className="card space-y-3 self-start">
          <div className="font-bold text-[#0B2447]">Create Team</div>
          <div><label className="label">Team name</label><input className="input" value={f.name} onChange={set("name")} placeholder="e.g. Water Warriors" /></div>
          <div><label className="label">Challenge</label>
            <select className="input" value={f.challengeId} onChange={set("challengeId")}><option value="">Select accepted challenge</option>{accepted.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></div>
          <div><label className="label">Faculty mentor</label><input className="input" value={f.mentor} onChange={set("mentor")} placeholder="Professor name" /></div>
          <div><label className="label">Members (comma separated)</label><input className="input" value={f.members} onChange={set("members")} placeholder="Student 1, Student 2" /></div>
          <button className="btn w-full" disabled={!accepted.length}>Create Team</button>
          {!accepted.length && <p className="text-xs text-slate-500">Accept a challenge first.</p>}
        </form>
        <div className="space-y-4 lg:col-span-2">
          {teams.map((t) => {
            const ch = challenges.find((c) => c.id === t.challengeId);
            return (
              <div key={t.id} className="card">
                <div className="flex items-start justify-between"><div><div className="text-lg font-bold text-[#0B2447]">{t.name}</div><div className="text-xs text-slate-500">{ch?.title}</div></div><div className="text-right text-xs"><div className="label">Mentor</div>{t.mentor}</div></div>
                <div className="mt-3 flex flex-wrap gap-2">{t.members.map((m) => <span key={m} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium">{m}</span>)}</div>
                <div className="mt-3 flex gap-2">
                  <input className="input max-w-xs" placeholder="Add member" value={newMember[t.id] || ""} onChange={(e) => setNewMember({ ...newMember, [t.id]: e.target.value })} />
                  <button className="btn-alt" onClick={() => { const n = (newMember[t.id] || "").trim(); if (n) { addMember(t.id, n); setNewMember({ ...newMember, [t.id]: "" }); } }}>Add</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
