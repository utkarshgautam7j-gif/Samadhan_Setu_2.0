import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Layout from "./components/Layout";
import Auth from "./pages/Auth";
import { About, Contact, Home, HowItWorks, PublicLayout } from "./pages/public/Public";
import { CitizenDashboard, MyReports, ReportDetails, ReportProblem } from "./pages/citizen/Citizen";
import { AdminDashboard, AllProblems } from "./pages/admin/Admin";
import UDash from "./pages/university/Dashboard";
import UChallenge from "./pages/university/ChallengeDetail";
import UTeams from "./pages/university/Teams";
import UProposals from "./pages/university/Proposals";
import UProjects from "./pages/university/Projects";
import IDash from "./pages/industry/Dashboard";
import IProposal from "./pages/industry/ProposalDetail";
import ISponsored from "./pages/industry/Sponsored";

function Guard({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={`/${user.role}`} replace />;
  return children;
}
const g = (role, el) => <Guard role={role}>{el}</Guard>;

export default function App() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Auth />} />
        <Route path="/signup" element={<Auth signup />} />
      </Route>
      <Route element={user ? <Layout /> : <Navigate to="/login" replace />}>
        <Route path="/citizen" element={g("citizen", <CitizenDashboard />)} />
        <Route path="/citizen/report" element={g("citizen", <ReportProblem />)} />
        <Route path="/citizen/reports" element={g("citizen", <MyReports />)} />
        <Route path="/citizen/reports/:id" element={g("citizen", <ReportDetails />)} />
        <Route path="/university" element={g("university", <UDash />)} />
        <Route path="/university/challenges/:id" element={g("university", <UChallenge />)} />
        <Route path="/university/teams" element={g("university", <UTeams />)} />
        <Route path="/university/proposals" element={g("university", <UProposals />)} />
        <Route path="/university/projects" element={g("university", <UProjects />)} />
        <Route path="/industry" element={g("industry", <IDash />)} />
        <Route path="/industry/proposals/:id" element={g("industry", <IProposal />)} />
        <Route path="/industry/sponsored" element={g("industry", <ISponsored />)} />
        <Route path="/admin" element={g("admin", <AdminDashboard />)} />
        <Route path="/admin/problems" element={g("admin", <AllProblems />)} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
