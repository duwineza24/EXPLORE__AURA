import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function getToken() {
  return localStorage.getItem("token") || sessionStorage.getItem("token");
}

export default function Navbar({ dark, toggleDark, activePage }) {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const isLoggedIn = !!getToken();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const navBg = dark
    ? scrolled ? "fixed top-0 left-0 right-0 z-50 bg-gray-900 shadow-md transition-all duration-300" : "fixed top-0 left-0 right-0 z-50 bg-gray-900 transition-all duration-300"
    : scrolled ? "fixed top-0 left-0 right-0 z-50 bg-white shadow-md transition-all duration-300" : "fixed top-0 left-0 right-0 z-50 bg-white transition-all duration-300";

  const NAV_LINKS = [
    { label: "Home", path: "/" },
    { label: "Jobs", path: "/jobs" },
    { label: "Marketplace", path: "/marketplace" },
    { label: "Places", path: "/places" },
    { label: "Skills", path: "/skills" },
    { label: "Events", path: "/events" },
  ];

  return (
    <nav className={navBg}>
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <span
          className="text-2xl font-extrabold text-green-600 tracking-tight cursor-pointer"
          onClick={() => navigate("/")}
        >
          ExploreAura
        </span>

        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => {
            const isActive = link.label === activePage;
            const base = "text-sm font-medium transition-colors cursor-pointer";
            const active = isActive
              ? " text-green-600 border-b-2 border-green-600 pb-0.5"
              : dark ? " text-gray-300 hover:text-green-400" : " text-gray-700 hover:text-green-600";
            return (
              <span key={link.label} onClick={() => navigate(link.path)} className={base + active}>
                {link.label}
              </span>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleDark}
            className="w-9 h-9 rounded-full border flex items-center justify-center transition-all"
            style={{ borderColor: dark ? "#4b5563" : "#e5e7eb", background: dark ? "#1f2937" : "#f9fafb" }}
          >
            {dark ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="5" fill="#fbbf24" />
                <path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M21 12.79A9 9 0 1111.21 3a7 7 0 009.79 9.79z" fill="#1e3a5f" stroke="#1e3a5f" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            )}
          </button>

          {isLoggedIn ? (
            <button
              onClick={() => navigate("/dashboard")}
              className="bg-green-500 hover:bg-green-600 text-white font-semibold px-5 py-2 rounded-full text-sm transition-all shadow-md"
            >
              My Dashboard
            </button>
          ) : (
            <button
              onClick={() => navigate("/auth")}
              className="bg-green-500 hover:bg-green-600 text-white font-semibold px-5 py-2 rounded-full text-sm transition-all shadow-md"
            >
              Get Started
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}