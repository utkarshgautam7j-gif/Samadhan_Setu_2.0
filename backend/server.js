import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User, Problem, Team, Proposal, Project, MILESTONES } from "./models.js";
import * as ai from "./ai.js";

const app = express();
const SECRET = process.env.JWT_SECRET || "dev-secret-change-me";
app.use(cors());
app.use(express.json({ limit: "6mb" }));

const h = (fn) => (req, res) => fn(req, res).catch((e) => res.status(500).json({ message: e.message }));
const auth = (...roles) => (req, res, next) => {
  try {
    req.user = jwt.verify((req.headers.authorization || "").replace("Bearer ", ""), SECRET);
  } catch { return res.status(401).json({ message: "Please log in" }); }
  if (roles.length && !roles.includes(req.user.role)) return res.status(403).json({ message: "Not allowed for your role" });
  next();
};
const sign = (u) => jwt.sign({ id: u.id, role: u.role, name: u.name }, SECRET, { expiresIn: "7d" });
const pub = (u) => ({ id: u.id, name: u.name, role: u.role, org: u.org });
const step = (p, status, note = "") => { p.status = status; p.history.push({ status, note, at: new Date() }); };
const advance = (p, from, to, note) => { if (from.includes(p.status)) step(p, to, note); };
const bad = (res, m, c = 400) => res.status(c).json({ message: m });

app.get("/api/health", (_, res) => res.json({ success: true, status: "healthy", db: mongoose.connection.readyState === 1 }));

/* ---------- Auth ---------- */
app.post("/api/auth/register", h(async (req, res) => {
  const { name, email, password, role, org } = req.body;
  if (!name || !email || !password || password.length < 6) return bad(res, "Name, email and a password of 6+ characters are required");
  if (!["citizen", "university", "industry"].includes(role)) return bad(res, "Invalid role");
  if (await User.findOne({ email: email.toLowerCase() })) return bad(res, "Email already registered", 409);
  const u = await User.create({ name, email, password: await bcrypt.hash(password, 10), role, org });
  res.status(201).json({ token: sign(u), user: pub(u) });
}));
app.post("/api/auth/login", h(async (req, res) => {
  const u = await User.findOne({ email: (req.body.email || "").toLowerCase() });
  if (!u || !(await bcrypt.compare(req.body.password || "", u.password))) return bad(res, "Invalid email or password", 401);
  res.json({ token: sign(u), user: pub(u) });
}));
app.get("/api/auth/me", auth(), h(async (req, res) => res.json(pub(await User.findOne({ id: req.user.id })))));

/* ---------- Problems ---------- */
app.post("/api/problems", auth("citizen"), h(async (req, res) => {
  const { title, description, location, category, severity, imageUrl, force } = req.body;
  if (!title || !description || !location) return bad(res, "Title, description and location are required");
  const text = `${title}. ${description}`;
  if (!force) {
    const existing = (await Problem.find({ status: { $ne: "Rejected" } }).sort({ id: -1 }).limit(200)).map((p) => ({ id: p.id, text: `${p.title}. ${p.description}` }));
    const { match } = await ai.duplicates(text, existing);
    if (match) return res.json({ duplicate: { problem: await Problem.findOne({ id: match.id }), similarity: match.similarity } });
  }
  const a = await ai.categorize(text);
  const p = new Problem({ title, description, location, category: category || a.category, priority: severity || a.priority, imageUrl, createdBy: req.user.id, createdByName: req.user.name });
  step(p, "Reported", "Submitted by citizen");
  await p.save();
  res.status(201).json({ problem: p, ai: a });
}));
app.post("/api/problems/:id/join", auth("citizen"), h(async (req, res) => {
  const p = await Problem.findOneAndUpdate({ id: +req.params.id }, { $inc: { similarReports: 1 } }, { new: true });
  p ? res.json(p) : bad(res, "Not found", 404);
}));
app.get("/api/problems/public", h(async (_, res) => res.json(await Problem.find({ status: { $nin: ["Reported", "Rejected"] } }).select("-imageUrl -createdBy -createdByName").sort({ id: -1 }))));
app.get("/api/problems", auth(), h(async (req, res) => {
  const r = req.user.role;
  const q = r === "citizen" ? { createdBy: req.user.id } : r === "admin" ? {} : { status: { $nin: ["Reported", "Rejected"] } };
  res.json(await Problem.find(q).sort({ id: -1 }));
}));
app.get("/api/problems/:id", auth(), h(async (req, res) => {
  const p = await Problem.findOne({ id: +req.params.id });
  if (!p) return bad(res, "Not found", 404);
  if (req.user.role === "citizen" && p.createdBy !== req.user.id) return bad(res, "Not your report", 403);
  res.json(p);
}));
app.patch("/api/problems/:id/verify", auth("admin"), h(async (req, res) => {
  const p = await Problem.findOne({ id: +req.params.id });
  if (!p) return bad(res, "Not found", 404);
  if (p.status !== "Reported") return bad(res, "Already reviewed");
  if (req.body.action === "reject") step(p, "Rejected", req.body.note || "Rejected by admin");
  else {
    step(p, "Verified", "Verified by admin");
    const m = await ai.match(p.category);
    p.department = m.department; p.matchScore = m.score;
    step(p, "Assigned", `Routed to ${m.department} (${m.score}% match)`);
  }
  await p.save();
  res.json(p);
}));
app.post("/api/problems/:id/accept", auth("university"), h(async (req, res) => {
  const p = await Problem.findOne({ id: +req.params.id });
  if (!p || p.status !== "Assigned") return bad(res, "Challenge is not open for acceptance");
  step(p, "Accepted", `Accepted by ${req.user.name}`);
  await p.save();
  res.json(p);
}));

/* ---------- Teams ---------- */
app.get("/api/teams", auth(), h(async (_, res) => res.json(await Team.find().sort({ id: 1 }))));
app.post("/api/teams", auth("university"), h(async (req, res) => {
  const { name, challengeId, mentor, members } = req.body;
  if (!name || !challengeId || !members?.length) return bad(res, "Team name, challenge and members are required");
  const p = await Problem.findOne({ id: challengeId });
  if (!p) return bad(res, "Challenge not found", 404);
  const t = await Team.create({ name, challengeId, mentor, members, createdBy: req.user.id });
  advance(p, ["Accepted"], "Team Formed", `Team ${name} formed`); await p.save();
  res.status(201).json(t);
}));
app.patch("/api/teams/:id/members", auth("university"), h(async (req, res) => {
  const t = await Team.findOneAndUpdate({ id: +req.params.id }, { $push: { members: req.body.name } }, { new: true });
  t ? res.json(t) : bad(res, "Not found", 404);
}));

/* ---------- Proposals, support, projects ---------- */
app.get("/api/proposals", auth(), h(async (_, res) => res.json(await Proposal.find().sort({ id: 1 }))));
app.post("/api/proposals", auth("university"), h(async (req, res) => {
  const { challengeId, teamId, title, solution, tech, cost, impact } = req.body;
  if (!challengeId || !teamId || !title || !solution || !(cost > 0)) return bad(res, "Challenge, team, title, solution and cost are required");
  const pr = await Proposal.create({ challengeId, teamId, title, solution, tech, cost, impact, createdBy: req.user.id });
  const p = await Problem.findOne({ id: challengeId });
  if (p) { advance(p, ["Accepted", "Team Formed"], "Proposal Submitted", title); await p.save(); }
  res.status(201).json(pr);
}));
app.post("/api/proposals/:id/support", auth("industry"), h(async (req, res) => {
  const pr = await Proposal.findOne({ id: +req.params.id });
  if (!pr) return bad(res, "Not found", 404);
  const { type, amount, note } = req.body;
  if (!["Fund", "Mentor", "Equipment / Tech", "Pilot"].includes(type)) return bad(res, "Invalid support type");
  if (type === "Fund" && !(amount > 0)) return bad(res, "Enter a funding amount");
  pr.supports.push({ by: req.user.name, type, amount: type === "Fund" ? amount : 0, note });
  const funded = pr.supports.filter((s) => s.type === "Fund").reduce((a, s) => a + s.amount, 0);
  pr.status = funded >= pr.cost ? "Funded" : "Supported";
  await pr.save();
  if (!(await Project.findOne({ proposalId: pr.id }))) {
    await Project.create({ proposalId: pr.id, milestones: MILESTONES.map((m, i) => ({ title: m, status: i === 0 ? "In Progress" : "Pending" })) });
  }
  const p = await Problem.findOne({ id: pr.challengeId });
  if (p) { advance(p, ["Accepted", "Team Formed", "Proposal Submitted"], "In Progress", `Supported by ${req.user.name}`); await p.save(); }
  res.json(pr);
}));
app.get("/api/projects", auth(), h(async (_, res) => res.json(await Project.find().sort({ id: 1 }))));
app.patch("/api/projects/:id/milestones/:idx", auth("university"), h(async (req, res) => {
  const pj = await Project.findOne({ id: +req.params.id });
  const m = pj?.milestones[+req.params.idx];
  if (!m) return bad(res, "Not found", 404);
  const order = ["Pending", "In Progress", "Done"];
  m.status = order[(order.indexOf(m.status) + 1) % 3];
  await pj.save();
  if (pj.milestones.every((x) => x.status === "Done")) {
    const pr = await Proposal.findOne({ id: pj.proposalId });
    const p = pr && (await Problem.findOne({ id: pr.challengeId }));
    if (p) { advance(p, ["In Progress"], "Completed", "All milestones completed"); await p.save(); }
  }
  res.json(pj);
}));

/* ---------- Analytics (public) ---------- */
app.get("/api/analytics/overview", h(async (_, res) => {
  const live = { status: { $ne: "Rejected" } };
  const [total, completed, inProgress, byCategory, universities, partners] = await Promise.all([
    Problem.countDocuments(live), Problem.countDocuments({ status: "Completed" }),
    Problem.countDocuments({ status: { $in: ["Accepted", "Team Formed", "Proposal Submitted", "In Progress"] } }),
    Problem.aggregate([{ $match: live }, { $group: { _id: "$category", count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    User.countDocuments({ role: "university" }), User.countDocuments({ role: "industry" }),
  ]);
  res.json({ total, completed, inProgress, universities, partners, byCategory: byCategory.map((c) => ({ category: c._id, count: c.count })) });
}));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`SamadhanSetu API on http://localhost:${PORT}`));
mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/samadhansetu").then(() => console.log("MongoDB connected")).catch((e) => console.error("MongoDB connection failed:", e.message));

//testing git