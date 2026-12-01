import { Link } from "react-router-dom";
import { useData } from "../../context/DataContext";
import { Badge, MatchBar, PageTitle, Stat } from "../../components/ui";
export default function Dashboard() {
  const { challenges, teams, proposals } = useData();
  const sorted = [...challenges].sort((a, b) => b.matchScore - a.matchScore);
  return (
    <div>
      <PageTitle title="Assigned Challenges" sub="Problems routed to your university by AI match score" />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Assigned" value={challenges.length} />
        <Stat label="Accepted" value={challenges.filter((c) => c.status === "Accepted").length} color="#227A5A" />
        <Stat label="Teams" value={teams.length} color="#C4921A" />
        <Stat label="Proposals" value={proposals.length} color="#2F63AE" />
      </div>
      <div className="card overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>{["Challenge", "Category", "Priority", "AI Match", "Status", ""].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
          <tbody>
            {sorted.map((c) => (
              <tr key={c.id} className="border-t border-slate-100">
                <td className="px-4 py-3"><div className="font-semibold text-[#0B2447]">{c.title}</div><div className="text-xs text-slate-500">{c.location}</div></td>
                <td className="px-4 py-3">{c.category}</td>
                <td className="px-4 py-3"><Badge>{c.priority}</Badge></td>
                <td className="px-4 py-3"><MatchBar score={c.matchScore} /></td>
                <td className="px-4 py-3"><Badge>{c.status}</Badge></td>
                <td className="px-4 py-3"><Link className="btn-alt" to={`/university/challenges/${c.id}`}>Review</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
