import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Home from "./components/Home";
import Auth from "./components/Auth";
import UserDashboard from "./components/userDashboard";
import HomePage from "./components/index";
import EventsPage from "./components/Events";
import JobsPage from "./components/Jobs";
import MarketplacePage from "./components/Marketplace";
import PlacesPage from "./components/Places";
import SkillsPage from "./components/Skills";

function getToken() {
  return localStorage.getItem("token") || sessionStorage.getItem("token");
}

// Smart route: if logged in → show HomePage (logged-in version), else → show Home (landing)
function RootRoute() {
  return getToken() ? <HomePage /> : <Home />;
}

// Protect /home — if not logged in, send to /auth
function ProtectedHomeRoute() {
  return getToken() ? <HomePage /> : <Navigate to="/auth" replace />;
}

// Protect /dashboard — if not logged in, send to /auth
function ProtectedDashboardRoute() {
  return getToken() ? <UserDashboard /> : <Navigate to="/auth" replace />;
}

function App() {
  return (
    <Router>
      <Routes>
        {/* "/" smartly shows landing OR logged-in home */}
        <Route path="/"           element={<RootRoute />} />

        {/* "/home" always shows the logged-in HomePage (or redirects to auth) */}
        <Route path="/home"       element={<ProtectedHomeRoute />} />

        {/* "/dashboard" protected */}
        <Route path="/dashboard"  element={<ProtectedDashboardRoute />} />

        {/* Auth page — if already logged in, go straight to home */}
        <Route path="/auth"       element={getToken() ? <Navigate to="/" replace /> : <Auth />} />

        {/* Section pages */}
        <Route path="/events"      element={<EventsPage />} />
        <Route path="/jobs"        element={<JobsPage />} />
        <Route path="/marketplace" element={<MarketplacePage />} />
        <Route path="/places"      element={<PlacesPage />} />
        <Route path="/skills"      element={<SkillsPage />} />
      </Routes>
    </Router>
  );
}

export default App;