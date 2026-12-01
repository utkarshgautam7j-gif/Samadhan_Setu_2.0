import { useEffect, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { api } from "../../api";
import { useAuth } from "../../context/AuthContext";
import { Stat } from "../../components/ui";

export function PublicLayout() {
  const { user } = useAuth();
  const L = ({ to, children }) => <NavLink to={to} className={({ isActive }) => `text-sm font-medium ${isActive ? "text-[#C4921A]" : "text-slate-200 hover:text-white"}`}>{children}</NavLink>;
  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-[#0B2447] px-6 py-4"><div className="mx-auto flex max-w-6xl items-center justify-between">
        <Link to="/" className="text-lg font-bold text-white">Samadhan<span className="text-[#C4921A]">Setu</span></Link>
        <nav className="flex items-center gap-6"><L to="/">Home</L><L to="/how-it-works">How It Works</L><L to="/about">About</L><L to="/contact">Contact</L>
          {user ? <Link className="btn" to={`/${user.role}`}>My Dashboard</Link> : <><L to="/login">Login</L><Link className="btn" to="/signup">Sign up</Link></>}</nav></div></header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10"><Outlet /></main>
      <footer className="bg-[#0B2447] p-4 text-center text-xs text-slate-300">SamadhanSetu • SIH26043 • Government of Jharkhand • GLA University, Mathura</footer>
    </div>
  );
}
export function Home() {
  const [a, setA] = useState(null);
  useEffect(() => { api("/analytics/overview").then(setA).catch(() => {}); }, []);
  const roles = [["Citizens", "Report real problems with photo and location, and watch them move to a solution."], ["Universities", "Adopt verified challenges that match your departments and build with student teams."], ["Industry", "Fund, mentor and pilot the best student-built solutions."]];
  return (
    <div className="space-y-10">
      <section className="rounded-2xl bg-[#0B2447] p-10 text-white"><h1 className="text-4xl font-bold">From Local Problems to <span className="text-[#C4921A]">Real Solutions</span></h1>
        <p className="mt-3 max-w-2xl text-slate-200">SamadhanSetu connects citizens, government, universities and industry in one platform — AI sorts the reports, students build solutions, industry backs them.</p>
        <div className="mt-6 flex gap-3"><Link className="btn bg-[#C4921A]" to="/signup">Report a Problem</Link><Link className="btn-alt" to="/how-it-works">How it works</Link></div></section>
      {a && <section className="grid grid-cols-2 gap-4 lg:grid-cols-4"><Stat label="Problems reported" value={a.total} /><Stat label="In progress" value={a.inProgress} color="#C4921A" /><Stat label="Solved" value={a.completed} color="#227A5A" /><Stat label="Universities + partners" value={a.universities + a.partners} color="#2F63AE" /></section>}
      <section className="grid gap-4 md:grid-cols-3">{roles.map(([t, d]) => <div key={t} className="card"><div className="font-bold text-[#0B2447]">For {t}</div><p className="my-2 text-sm text-slate-600">{d}</p><Link to="/signup" className="text-sm font-semibold text-[#2F63AE]">Get started →</Link></div>)}</section>
    </div>
  );
}
export function HowItWorks() {
  const steps = [["Report", "A citizen submits a problem with description, photo, location and severity."], ["AI check", "AI categorizes it, sets priority and warns about duplicate reports."], ["Verify", "An admin verifies it and the AI routes it to the best-matching university department."], ["Accept & team", "The university accepts the challenge and forms a student team with a mentor."], ["Propose", "The team submits a solution proposal with technology, cost and impact."], ["Support", "Industry partners fund, mentor, supply equipment or pilot the solution."], ["Track", "Milestones are tracked from prototype to deployment; citizens see progress live."]];
  return <div><h1 className="mb-6 text-3xl font-bold text-[#0B2447]">How It Works</h1><ol className="space-y-3">{steps.map(([t, d], i) => <li key={t} className="card flex gap-4"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C4921A] font-bold text-[#0B2447]">{i + 1}</span><div><div className="font-bold text-[#0B2447]">{t}</div><p className="text-sm text-slate-600">{d}</p></div></li>)}</ol></div>;
}
export function About() {
  return <div className="card max-w-3xl space-y-3"><h1 className="text-3xl font-bold text-[#0B2447]">About SamadhanSetu</h1><p>Built for Smart India Hackathon problem statement SIH26043 (Government of Jharkhand): a digital platform to crowdsource societal challenges and enable collaborative problem solving through university and industry partnerships.</p><p>Developed by Utkarsh Gautam, Satyam Kumar, Ritik Soni and Gopal Singh at GLA University, Mathura, under the supervision of Dr. Piyush Khandelwal.</p></div>;
}
export function Contact() {
  const [sent, setSent] = useState(false);
  return <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="card max-w-lg space-y-3"><h1 className="text-2xl font-bold text-[#0B2447]">Partner with us</h1>
    <div><label className="label">Name</label><input className="input" required /></div><div><label className="label">Email</label><input type="email" className="input" required /></div>
    <div><label className="label">Message</label><textarea rows={4} className="input" required /></div><button className="btn">Send enquiry</button>{sent && <p className="text-sm font-semibold text-emerald-700">Thanks! (Demo form — wire to an email/API later.)</p>}</form>;
}
