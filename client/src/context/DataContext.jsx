import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "./AuthContext";
const Ctx = createContext();
// University + Industry portals read/write through the real API; every action reloads the data.
export function DataProvider({ children }) {
  const { user } = useAuth();
  const [s, setS] = useState({ problems: [], teams: [], proposals: [], projects: [] });
  const load = useCallback(async () => {
    if (!user || !["university", "industry"].includes(user.role)) return;
    const [problems, teams, proposals, projects] = await Promise.all(["/problems", "/teams", "/proposals", "/projects"].map((p) => api(p)));
    setS({ problems, teams, proposals, projects });
  }, [user]);
  useEffect(() => { load().catch(() => {}); }, [load]);
  const act = (path, method, body) => api(path, { method, body }).then(load).catch((e) => alert(e.message));
  // Pages treat every problem past "Assigned" as accepted by the university.
  const challenges = s.problems.map((p) => ({ ...p, status: p.status === "Assigned" ? "Assigned" : "Accepted" }));
  return (
    <Ctx.Provider value={{ challenges, teams: s.teams, proposals: s.proposals, projects: s.projects,
      acceptChallenge: (id) => act(`/problems/${id}/accept`, "POST"),
      createTeam: (t) => act("/teams", "POST", t),
      addMember: (id, name) => act(`/teams/${id}/members`, "PATCH", { name }),
      submitProposal: (p) => act("/proposals", "POST", p),
      supportProposal: (id, x) => act(`/proposals/${id}/support`, "POST", x),
      cycleMilestone: (id, i) => act(`/projects/${id}/milestones/${i}`, "PATCH") }}>{children}</Ctx.Provider>
  );
}
export const useData = () => useContext(Ctx);
