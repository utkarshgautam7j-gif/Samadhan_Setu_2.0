import mongoose from "mongoose";
const { Schema, model } = mongoose;
// Numeric auto-increment `id` on every model (keeps the frontend simple).
const Counter = model("Counter", new Schema({ _id: String, n: { type: Number, default: 0 } }));
const make = (name, def) => {
  const s = new Schema({ id: { type: Number, unique: true }, ...def }, { timestamps: true });
  s.pre("validate", async function () {
    if (this.isNew && !this.id) this.id = (await Counter.findByIdAndUpdate(name, { $inc: { n: 1 } }, { new: true, upsert: true })).n;
  });
  s.set("toJSON", { transform: (_, r) => { delete r._id; delete r.__v; delete r.password; return r; } });
  return model(name, s);
};
export const today = () => new Date().toISOString().slice(0, 10);
export const User = make("User", { name: String, email: { type: String, unique: true, lowercase: true }, password: String, role: { type: String, enum: ["citizen", "university", "industry", "admin"] }, org: String });
export const Problem = make("Problem", {
  title: String, description: String, location: String, category: { type: String, default: "General" }, priority: { type: String, default: "Medium" },
  status: { type: String, default: "Reported" }, createdBy: Number, createdByName: String, imageUrl: String, similarReports: { type: Number, default: 0 },
  matchScore: Number, department: String, reportedOn: { type: String, default: today },
  history: [{ status: String, note: String, at: Date, _id: false }],
});
export const Team = make("Team", { name: String, challengeId: Number, mentor: String, members: [String], createdBy: Number });
export const Proposal = make("Proposal", {
  challengeId: Number, teamId: Number, title: String, solution: String, tech: [String], cost: Number, impact: String, status: { type: String, default: "Submitted" },
  supports: [{ by: String, type: String, amount: { type: Number, default: 0 }, note: String, _id: false }], createdBy: Number,
});
export const Project = make("Project", { proposalId: Number, milestones: [{ title: String, status: String, _id: false }] });
export const MILESTONES = ["Problem Research", "Prototype Design", "Prototype Development", "Field Testing", "Deployment"];
