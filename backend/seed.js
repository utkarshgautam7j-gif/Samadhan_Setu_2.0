import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { User, Problem, Team, Proposal, Project } from "./models.js";
await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/samadhansetu");
await mongoose.connection.dropDatabase();
const pw = await bcrypt.hash("Demo@123", 10);
const [admin, uni, ind, cit] = await Promise.all([
  User.create({ name: "Govt Admin", email: "admin@samadhansetu.in", password: pw, role: "admin", org: "Government of Jharkhand" }),
  User.create({ name: "Team AquaTech", email: "uni@demo.com", password: pw, role: "university", org: "GLA University" }),
  User.create({ name: "ABC Water Technologies", email: "industry@demo.com", password: pw, role: "industry", org: "Industry Partner" }),
  User.create({ name: "Ramesh Kumar", email: "citizen@demo.com", password: pw, role: "citizen", org: "Citizen" }),
]);
const mk = async (d, steps) => { const p = new Problem({ ...d, createdBy: cit.id, createdByName: cit.name }); steps.forEach(([s, n]) => { p.status = s; p.history.push({ status: s, note: n, at: new Date() }); }); await p.save(); };
const A = [["Reported", "Submitted by citizen"], ["Verified", "Verified by admin"]];
await mk({ title: "Water contamination in Village Rampur", description: "Drinking water has turned yellow with a bad smell and villagers are falling sick.", location: "Rampur, Jharkhand", category: "Water Management", priority: "High", department: "Environmental Engineering", matchScore: 95, similarReports: 7 }, [...A, ["Assigned", "Routed to Environmental Engineering (95% match)"]]);
await mk({ title: "Streetlights not working near Govt. School", description: "Streetlights near the school have been off for weeks, the road is unsafe at night.", location: "Ranchi", category: "Infrastructure", priority: "Medium", department: "Electrical Engineering", matchScore: 88, similarReports: 20 }, [...A, ["Assigned", "Routed to Electrical Engineering (88% match)"]]);
await mk({ title: "No proper waste collection in Ward 12", description: "Garbage has been lying on the roads for weeks, no pickup schedule.", location: "Dhanbad", category: "Sanitation", priority: "High" }, [["Reported", "Submitted by citizen"]]);
console.log("Seeded. Logins (password Demo@123): admin@samadhansetu.in, uni@demo.com, industry@demo.com, citizen@demo.com");
await mongoose.disconnect();
