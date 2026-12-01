import { Link, useParams } from "react-router-dom";
import { useData } from "../../context/DataContext";
import { Badge, MatchBar, PageTitle } from "../../components/ui";
export default function ChallengeDetail() {
  const { id } = useParams();
  const { challenges, acceptChallenge, proposals } = useData();
  const c = challenges.find((x) => x.id === Number(id));
  if (!c) return <div className="card">Challenge not found. <Link className="underline" to="/university">Back</Link></div>;
  const mine = proposals.filter((p) => p.challengeId === c.id);
  return (
    <div>
      <Link to="/university" className="text-sm text-[#2F63AE]">← Back to challenges</Link>
      <div className="mt-2"><PageTitle title={c.title} sub={`${c.location} • Reported ${c.reportedOn}`} /></div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <div className="mb-3 flex gap-2"><Badge>{c.priority}</Badge><Badge>{c.status}</Badge><span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold">{c.category}</span></div>
          <p className="text-sm leading-relaxed">{c.description}</p>
          <p className="mt-3 text-xs text-slate-500">{c.similarReports} similar citizen reports were merged into this verified challenge.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {c.status !== "Accepted" ? <button className="btn" onClick={() => acceptChallenge(c.id)}>Accept Challenge</button> : (<>
              <Link className="btn" to="/university/teams">Form Team</Link>
              <Link className="btn-alt" to={`/university/proposals?challenge=${c.id}`}>Submit Proposal</Link></>)}
          </div>
        </div>
        <div className="space-y-4">
          <div className="card"><div className="label">AI Match</div><MatchBar score={c.matchScore} /><p className="mt-2 text-sm">Recommended department: <b>{c.department}</b></p></div>
          <div className="card"><div className="label">Proposals on this challenge</div>{mine.length ? mine.map((p) => <div key={p.id} className="mt-1 flex justify-between text-sm"><span>{p.title}</span><Badge>{p.status}</Badge></div>) : <p className="text-sm text-slate-500">None yet.</p>}</div>
        </div>
      </div>
    </div>
  );
}
