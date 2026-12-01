const TONES = { High: "bg-red-100 text-red-700", Medium: "bg-amber-100 text-amber-700", Low: "bg-emerald-100 text-emerald-700", Assigned: "bg-blue-100 text-blue-700", Accepted: "bg-emerald-100 text-emerald-700", Submitted: "bg-blue-100 text-blue-700", Supported: "bg-amber-100 text-amber-700", Funded: "bg-emerald-100 text-emerald-700", Pending: "bg-slate-100 text-slate-600", "In Progress": "bg-amber-100 text-amber-700", Done: "bg-emerald-100 text-emerald-700" };
export const Badge = ({ children }) => <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${TONES[children] || "bg-slate-100 text-slate-600"}`}>{children}</span>;
export const Stat = ({ label, value, color = "#0B2447" }) => (
  <div className="card border-l-4" style={{ borderLeftColor: color }}><div className="text-2xl font-bold" style={{ color }}>{value}</div><div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</div></div>
);
export const MatchBar = ({ score }) => (
  <div className="flex items-center gap-2"><div className="h-2 w-24 rounded-full bg-slate-200"><div className="h-2 rounded-full bg-[#227A5A]" style={{ width: `${score}%` }} /></div><span className="text-xs font-bold text-slate-700">{score}%</span></div>
);
export const PageTitle = ({ title, sub }) => <div className="mb-5"><h1 className="text-2xl font-bold text-[#0B2447]">{title}</h1>{sub && <p className="text-sm text-slate-500">{sub}</p>}</div>;
export const inr = (n) => "₹" + Number(n).toLocaleString("en-IN");
