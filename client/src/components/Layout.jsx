import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export const NAV = {
  university: [["/university", "Assigned Challenges", true], ["/university/teams", "Team Management"], ["/university/proposals", "Proposals"], ["/university/projects", "Project Tracking"]],
  industry: [["/industry", "Open Proposals", true], ["/industry/sponsored", "My Sponsored Projects"]],
  citizen: [["/citizen", "Dashboard", true], ["/citizen/report", "Report a Problem"], ["/citizen/reports", "My Reports"]],
  admin: [["/admin", "Dashboard & Verification", true], ["/admin/problems", "All Problems"]],
};
export default function Layout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <div className="flex min-h-screen">
      <aside className="w-60 shrink-0 bg-[#0B2447] p-4 text-white">
        <div className="mb-6 text-lg font-bold">Samadhan<span className="text-[#C4921A]">Setu</span></div>
        <nav className="space-y-1">
          {NAV[user.role].map(([to, label, end]) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `block rounded-lg px-3 py-2 text-sm font-medium ${isActive ? "bg-[#C4921A] text-[#0B2447]" : "text-slate-200 hover:bg-white/10"}`}>{label}</NavLink>
          ))}
        </nav>
      </aside>
      <div className="flex-1">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3">
          <div><div className="text-sm font-bold text-[#0B2447]">{user.name}</div><div className="text-xs text-slate-500">{user.org}</div></div>
          <button className="btn-alt" onClick={() => { logout(); nav("/"); }}>Logout</button>
        </header>
        <main className="p-6"><Outlet /></main>
      </div>
    </div>
  );
}
