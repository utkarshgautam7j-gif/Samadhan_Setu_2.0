import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function Auth({ signup = false }) {
  const { login, register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: "", email: "", password: "", role: "citizen", org: "" });
  const [err, setErr] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setErr("");
    try { const u = signup ? await register(f) : await login(f.email, f.password); nav(`/${u.role}`); } catch (x) { setErr(x.message); }
  };
  return (
    <div className="mx-auto my-12 w-full max-w-md">
      <form onSubmit={submit} className="card space-y-3">
        <h1 className="text-xl font-bold text-[#0B2447]">{signup ? "Create account" : "Login"}</h1>
        {signup && <><div><label className="label">Full name / Organisation</label><input className="input" required value={f.name} onChange={set("name")} /></div>
          <div><label className="label">I am a</label><select className="input" value={f.role} onChange={set("role")}><option value="citizen">Citizen</option><option value="university">University / Student Team</option><option value="industry">Industry Partner</option></select></div>
          {f.role !== "citizen" && <div><label className="label">Institution / Company</label><input className="input" value={f.org} onChange={set("org")} /></div>}</>}
        <div><label className="label">Email</label><input type="email" className="input" required value={f.email} onChange={set("email")} /></div>
        <div><label className="label">Password</label><input type="password" minLength={6} className="input" required value={f.password} onChange={set("password")} /></div>
        {err && <p className="text-sm font-semibold text-red-600">{err}</p>}
        <button className="btn w-full">{signup ? "Sign up" : "Login"}</button>
        <p className="text-center text-sm text-slate-500">{signup ? <>Have an account? <Link className="font-semibold text-[#2F63AE]" to="/login">Login</Link></> : <>New here? <Link className="font-semibold text-[#2F63AE]" to="/signup">Sign up</Link></>}</p>
        {!signup && <p className="rounded bg-slate-50 p-2 text-xs text-slate-500">Demo (after seeding, password Demo@123): citizen@demo.com • uni@demo.com • industry@demo.com • admin@samadhansetu.in</p>}
      </form>
    </div>
  );
}
