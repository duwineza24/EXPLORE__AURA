import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const API_BASE = "http://localhost:5000/api";
const CATEGORIES = ["All", "Jobs", "Marketplace", "Places", "Skills", "Events"];
const ANIMATED_WORDS = ["Jobs", "Marketplace", "Places", "Skills", "Events"];
const APPLICATION_FIELDS = [
  { key: "fullName",     label: "Full Name" },
  { key: "phone",        label: "Phone Number" },
  { key: "age",          label: "Age" },
  { key: "experience",   label: "Experience" },
  { key: "availability", label: "Availability" },
  { key: "languages",    label: "Languages" },
  { key: "references",   label: "References" },
  { key: "cvLink",       label: "CV Link" },
];

function getToken() {
  return localStorage.getItem("token") || sessionStorage.getItem("token");
}
function authHeaders() {
  return { "Content-Type": "application/json", Authorization: "Bearer " + getToken() };
}

function useAnimatedWord(words, interval) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const timer = setInterval(() => {
      setVisible(false);
      setTimeout(() => { setIndex((i) => (i + 1) % words.length); setVisible(true); }, 400);
    }, interval || 2200);
    return () => clearInterval(timer);
  }, []);
  return { word: words[index], visible };
}

// ── NAVBAR ─────────────────────────────────────────────────────────────────────
function Navbar({ dark, toggleDark, user, onLogout }) {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
 

  const NAV_LINKS = [
    { label: "Home",        path: "/" },
    { label: "Jobs",        path: "/jobs" },
    { label: "Marketplace", path: "/marketplace" },
    { label: "Places",      path: "/places" },
    { label: "Skills",      path: "/skills" },
    { label: "Events",      path: "/events" },
  ];

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const navBg = dark
    ? "fixed top-0 left-0 right-0 z-50 bg-gray-900 transition-all duration-300 " + (scrolled ? "shadow-md" : "")
    : "fixed top-0 left-0 right-0 z-50 bg-white transition-all duration-300 "    + (scrolled ? "shadow-md" : "");

  return (
    <nav className={navBg}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">

        {/* Logo */}
        <span
          className="text-2xl font-extrabold text-green-600 tracking-tight cursor-pointer flex-shrink-0"
          onClick={() => navigate("/")}>
          ExploreAura
        </span>

        {/* Desktop nav links */}
        <div className="hidden md:flex items-center gap-1 flex-1 justify-center">
          {NAV_LINKS.map((link) => (
            <button
              key={link.label}
              onClick={() => navigate(link.path)}
              className={
                "px-3 py-1.5 rounded-full text-sm font-medium transition-all " +
                (link.path === "/"
                  ? "bg-green-600 text-white shadow-sm"
                  : dark
                    ? "text-gray-300 hover:text-white hover:bg-gray-700"
                    : "text-gray-600 hover:text-green-600 hover:bg-green-50")
              }>
              {link.label}
            </button>
          ))}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2 flex-shrink-0">

          {/* Dark mode toggle */}
          <button
            onClick={toggleDark}
            title="Toggle dark mode"
            className={
              "w-9 h-9 rounded-full border flex items-center justify-center transition-all flex-shrink-0 " +
              (dark ? "border-gray-600 bg-gray-800 hover:bg-gray-700" : "border-gray-200 bg-gray-50 hover:bg-gray-100")
            }>
            {dark ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="5" fill="#fbbf24" />
                <path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"
                  stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M21 12.79A9 9 0 1111.21 3a7 7 0 009.79 9.79z"
                  fill="#374151" stroke="#374151" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            )}
          </button>

          {/* User pill OR Get Started */}
          {user ? (
            <div className={
              "flex items-center rounded-full border overflow-hidden " +
              (dark ? "border-gray-600 bg-gray-800" : "border-gray-200 bg-gray-50")
            }>
              {/* Avatar */}
              <div className="w-7 h-7 rounded-full bg-green-600 flex items-center justify-center text-white text-xs font-black flex-shrink-0 ml-1.5">
                {(user.name || "U").charAt(0).toUpperCase()}
              </div>

              {/* Name */}
              <span className={
                "text-sm font-semibold px-2.5 hidden sm:block max-w-[110px] truncate " +
                (dark ? "text-gray-200" : "text-gray-700")
              }>
                {user.name}
              </span>

              {/* Divider */}
              <div className={"hidden sm:block w-px h-5 " + (dark ? "bg-gray-600" : "bg-gray-300")} />

              {/* Dashboard */}
              <button
                onClick={() => navigate("/dashboard")}
                title="My Dashboard"
                className={
                  "hidden sm:flex items-center gap-1 px-2.5 py-2 text-xs font-semibold transition-colors " +
                  (dark ? "text-gray-300 hover:text-green-400 hover:bg-gray-700" : "text-gray-500 hover:text-green-600 hover:bg-green-50")
                }>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
                  <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
                  <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
                  <rect x="14" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
                </svg>
                <span>Dashboard</span>
              </button>

              {/* Divider */}
              <div className={"hidden sm:block w-px h-5 " + (dark ? "bg-gray-600" : "bg-gray-300")} />

              {/* Logout */}
              <button
                onClick={onLogout}
                title="Logout"
                className={
                  "flex items-center gap-1.5 px-3 py-2 text-xs font-bold transition-colors " +
                  (dark ? "text-red-400 hover:text-red-300 hover:bg-gray-700" : "text-red-500 hover:text-red-600 hover:bg-red-50")
                }>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                  <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"
                    stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <button
              onClick={() => navigate("/auth")}
              className="bg-green-500 hover:bg-green-600 text-white font-semibold px-5 py-2 rounded-full text-sm transition-all shadow-md flex-shrink-0">
              Get Started
            </button>
          )}

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className={
              "md:hidden w-9 h-9 rounded-full flex items-center justify-center transition border flex-shrink-0 " +
              (dark ? "border-gray-600 text-gray-300 hover:bg-gray-700" : "border-gray-200 text-gray-600 hover:bg-gray-100")
            }>
            {menuOpen ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div className={
          "md:hidden border-t px-4 py-3 flex flex-col gap-1 " +
          (dark ? "bg-gray-900 border-gray-700" : "bg-white border-gray-100 shadow-lg")
        }>
          {NAV_LINKS.map((link) => (
            <button
              key={link.label}
              onClick={() => { navigate(link.path); setMenuOpen(false); }}
              className={
                "w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium transition-all " +
                (link.path === "/"
                  ? "bg-green-600 text-white"
                  : dark ? "text-gray-300 hover:bg-gray-800" : "text-gray-700 hover:bg-gray-50")
              }>
              {link.label}
            </button>
          ))}
          {user && (
            <div className={"mt-2 pt-2 border-t flex items-center justify-between " + (dark ? "border-gray-700" : "border-gray-100")}>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center text-white text-sm font-black">
                  {(user.name || "U").charAt(0).toUpperCase()}
                </div>
                <span className={"text-sm font-semibold " + (dark ? "text-gray-200" : "text-gray-700")}>{user.name}</span>
              </div>
              <div className="flex gap-2">
                <button onClick={() => { navigate("/dashboard"); setMenuOpen(false); }}
                  className="text-xs font-bold text-green-600 hover:text-green-700 px-3 py-1.5 rounded-lg hover:bg-green-50 transition">
                  Dashboard
                </button>
                <button onClick={() => { onLogout(); setMenuOpen(false); }}
                  className="text-xs font-bold text-red-500 hover:text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-50 transition">
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}

function Hero({ onGetStarted, isLoggedIn }) {
  const { word, visible } = useAnimatedWord(ANIMATED_WORDS, 2000);
  useEffect(() => {
    const styleId = "hero-anim-style";
    if (!document.getElementById(styleId)) {
      const style = document.createElement("style");
      style.id = styleId;
      style.innerHTML = `
        @keyframes floatUp { 0%{transform:translateY(0px)} 50%{transform:translateY(-10px)} 100%{transform:translateY(0px)} }
        @keyframes fadeSlideIn { 0%{opacity:0;transform:translateY(20px) scale(0.95)} 100%{opacity:1;transform:translateY(0px) scale(1)} }
        @keyframes pulseGlow { 0%,100%{box-shadow:0 0 0px rgba(255,255,255,0.3)} 50%{box-shadow:0 0 20px rgba(255,255,255,0.6)} }
        @keyframes shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
        .hero-title { animation: fadeSlideIn 0.8s ease forwards; }
        .hero-subtitle { animation: fadeSlideIn 0.8s ease 0.2s forwards; opacity:0; }
        .hero-btn { animation: fadeSlideIn 0.8s ease 0.4s forwards; opacity:0; }
        .word-pill { animation: pulseGlow 2s ease-in-out infinite; }
        .float-blob { animation: floatUp 4s ease-in-out infinite; }
        .float-blob-2 { animation: floatUp 5s ease-in-out infinite reverse; }
        .shimmer-text {
          background: linear-gradient(90deg,#fde68a,#fbbf24,#f97316,#fbbf24,#fde68a);
          background-size:200% auto;
          -webkit-background-clip:text;-webkit-text-fill-color:transparent;
          background-clip:text;animation:shimmer 3s linear infinite;
        }
      `;
      document.head.appendChild(style);
    }
  }, []);
  const wordStyle = {
    opacity: visible ? 1 : 0,
    transform: visible ? "translateY(0px) scale(1)" : "translateY(-12px) scale(0.85)",
    transition: "opacity 0.4s ease, transform 0.4s ease",
    display: "inline-block", minWidth: "140px", textAlign: "center",
    fontWeight: "800", color: "white", padding: "4px 20px",
    borderRadius: "9999px", background: "rgba(255,255,255,0.2)",
    backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.3)", fontSize: "1.2rem",
  };
  return (
    <section className="relative min-h-[500px] flex items-center justify-center overflow-hidden"
      style={{ background: "linear-gradient(135deg,#14532d 0%,#16a34a 40%,#22c55e 70%,#4ade80 100%)" }}>
      <div className="float-blob absolute top-0 left-0 w-80 h-80 rounded-full opacity-25" style={{ background: "radial-gradient(circle,#86efac,transparent)", transform: "translate(-30%,-30%)" }} />
      <div className="float-blob-2 absolute bottom-0 right-0 w-96 h-96 rounded-full opacity-25" style={{ background: "radial-gradient(circle,#bbf7d0,transparent)", transform: "translate(30%,30%)" }} />
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 2px 2px,white 1px,transparent 0)", backgroundSize: "28px 28px" }} />
      <div className="relative z-10 text-center px-6 max-w-3xl">
        <h1 className="hero-title text-4xl md:text-5xl font-extrabold mb-3 leading-tight drop-shadow-sm">
          <span className="text-white">Welcome to </span>
          <span className="shimmer-text">ExploreAura</span>
        </h1>
        <div className="hero-subtitle flex items-center justify-center gap-3 mb-5 text-white text-lg font-medium flex-wrap">
          <span style={{ opacity: 0.9 }}>Your hub for</span>
          <span className="word-pill" style={wordStyle}>{word}</span>
          <span style={{ opacity: 0.9 }}>and more</span>
        </div>
        <p className="hero-subtitle text-white text-base md:text-lg mb-8 leading-relaxed" style={{ opacity: 0.85 }}>
          Your one-stop hub for jobs, marketplace, places, skills, and events.<br className="hidden md:block" />
          Connect with your community today.
        </p>
        <button onClick={onGetStarted} className="hero-btn bg-white text-green-700 font-bold px-12 py-4 rounded-full text-base shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-200">
          {isLoggedIn ? "Go to Dashboard" : "Get Started"}
        </button>
      </div>
    </section>
  );
}

function JobDetailModal({ job, dark, onClose, currentUserId, onApply, applyLoading, applyMsg, alreadyApplied }) {
  const [answers, setAnswers] = useState({});
  const isOwner = (job.postedBy?._id || job.postedBy)?.toString() === currentUserId?.toString();
  const inputClass = dark
    ? "w-full border border-gray-600 rounded-xl px-4 py-2.5 text-sm bg-gray-700 text-white placeholder-gray-400 outline-none focus:border-green-500 transition"
    : "w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-gray-50 text-gray-800 outline-none focus:border-green-500 transition";
  const statusConfig = {
    pending:  { label: "⏳ You already applied — Status: Pending",         cls: dark ? "bg-yellow-900 text-yellow-300 border border-yellow-700" : "bg-yellow-50 text-yellow-700 border border-yellow-300" },
    accepted: { label: "🎉 Congratulations! Your application was Accepted!", cls: dark ? "bg-green-900 text-green-300 border border-green-700"   : "bg-green-50 text-green-700 border border-green-300" },
    rejected: { label: "❌ Your application was not accepted this time.",    cls: dark ? "bg-red-900 text-red-300 border border-red-700"          : "bg-red-50 text-red-600 border border-red-300" },
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)" }}>
      <div className={"rounded-2xl shadow-2xl w-full max-w-2xl relative max-h-[90vh] overflow-y-auto " + (dark ? "bg-gray-800 border border-gray-700" : "bg-white")}>
        <div className="h-24 rounded-t-2xl relative" style={{ background: "linear-gradient(135deg,#14532d,#16a34a,#22c55e)" }}>
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition">✕</button>
          <div className="absolute -bottom-6 left-6 w-12 h-12 rounded-xl bg-white shadow-md flex items-center justify-center text-2xl">💼</div>
        </div>
        <div className="p-6 pt-10">
          <h2 className={"text-2xl font-extrabold mb-1 " + (dark ? "text-white" : "text-gray-900")}>{job.title}</h2>
          {job.postedBy && <p className={"text-sm mb-4 " + (dark ? "text-gray-400" : "text-gray-500")}>Posted by <span className="font-semibold text-green-500">{job.postedBy.name}</span></p>}
          <div className="flex flex-wrap gap-2 mb-5">
            {job.location    && <span className={"text-xs font-semibold px-3 py-1.5 rounded-full " + (dark ? "bg-gray-700 text-gray-300" : "bg-gray-100 text-gray-600")}>📍 {job.location}</span>}
            {job.pay         && <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-green-100 text-green-700">💰 ${job.pay}</span>}
            {job.category    && <span className={"text-xs font-semibold px-3 py-1.5 rounded-full " + (dark ? "bg-blue-900 text-blue-300" : "bg-blue-50 text-blue-600")}>{job.category}</span>}
            {job.date        && <span className={"text-xs font-semibold px-3 py-1.5 rounded-full " + (dark ? "bg-gray-700 text-gray-300" : "bg-gray-100 text-gray-500")}>📅 {new Date(job.date).toLocaleDateString()}</span>}
            {job.applications && <span className={"text-xs font-semibold px-3 py-1.5 rounded-full " + (dark ? "bg-gray-700 text-gray-400" : "bg-gray-100 text-gray-500")}>👤 {job.applications.length} applicant{job.applications.length !== 1 ? "s" : ""}</span>}
          </div>
          <div className={"rounded-xl p-4 mb-5 " + (dark ? "bg-gray-700" : "bg-gray-50")}>
            <h4 className={"text-xs font-bold uppercase tracking-wider mb-2 " + (dark ? "text-gray-400" : "text-gray-500")}>About this role</h4>
            <p className={"text-sm leading-relaxed " + (dark ? "text-gray-300" : "text-gray-700")}>{job.description}</p>
          </div>
          {isOwner ? (
            <div className={"rounded-xl p-4 text-center " + (dark ? "bg-gray-700" : "bg-green-50 border border-green-200")}>
              <p className={"text-sm font-bold mb-1 " + (dark ? "text-green-400" : "text-green-700")}>✓ This is your job post</p>
              <p className={"text-xs " + (dark ? "text-gray-400" : "text-gray-500")}>{job.applications?.length || 0} people have applied.</p>
            </div>
          ) : alreadyApplied ? (
            <div className={"rounded-xl p-4 text-center text-sm font-bold " + (statusConfig[alreadyApplied]?.cls || statusConfig.pending.cls)}>
              {statusConfig[alreadyApplied]?.label || statusConfig.pending.label}
            </div>
          ) : applyMsg ? (
            <div className={"text-sm px-4 py-3 rounded-xl " + (applyMsg.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-600 border border-red-200")}>{applyMsg.text}</div>
          ) : (
            <div className="space-y-3">
             {(job.requiredFields && job.requiredFields.length > 0)
  ? job.requiredFields.map((field) => (
      <div key={field}>
        <label className={"block text-xs font-bold mb-1.5 " + (dark ? "text-gray-300" : "text-gray-600")}>
          {APPLICATION_FIELDS.find((f) => f.key === field)?.label || field} *
        </label>
        <input type="text" value={answers[field] || ""}
          onChange={(e) => setAnswers((prev) => ({ ...prev, [field]: e.target.value }))}
          placeholder={APPLICATION_FIELDS.find((f) => f.key === field)?.label}
          className={inputClass} />
      </div>
    ))
  : <>
      <h4 className={"text-xs font-bold uppercase tracking-wider " + (dark ? "text-gray-400" : "text-gray-500")}>Cover Letter <span className="font-normal normal-case">(optional)</span></h4>
      <textarea rows={4} value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} placeholder="Tell the employer why you're a great fit..." className={inputClass} />
    </>
}
              <div className="flex gap-3 pt-1">
                <button onClick={() => onApply(job, coverLetter, answers)} disabled={applyLoading} className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-bold py-3 rounded-xl text-sm transition">
                  {applyLoading ? "Submitting..." : "Submit Application 🚀"}
                </button>
                <button onClick={onClose} className={"flex-1 font-bold py-3 rounded-xl text-sm transition border " + (dark ? "border-gray-600 text-gray-300 hover:bg-gray-700" : "border-gray-200 text-gray-600 hover:bg-gray-50")}>Cancel</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function PlaceDetailModal({ place, dark, onClose, currentUserId, onSave, onUnsave }) {
  const isOwner = (place.addedBy?._id || place.addedBy)?.toString() === currentUserId?.toString();
  const isSaved = place.savedBy && place.savedBy.some((id) => (id._id || id)?.toString() === currentUserId?.toString());
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState(null);
  const handleSave = async () => {
    setSaving(true); setSaveMsg(null);
    try {
      if (isSaved) { await onUnsave(place._id); setSaveMsg({ type: "info", text: "Removed from saved." }); }
      else { await onSave(place._id); setSaveMsg({ type: "success", text: "Place saved! ✓" }); }
    } catch (err) { setSaveMsg({ type: "error", text: err.message }); }
    finally { setSaving(false); }
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)" }}>
      <div className={"rounded-2xl shadow-2xl w-full max-w-lg relative max-h-[90vh] overflow-y-auto " + (dark ? "bg-gray-800 border border-gray-700" : "bg-white")}>
        <div className="h-24 rounded-t-2xl relative" style={{ background: "linear-gradient(135deg,#14532d,#16a34a,#22c55e)" }}>
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition">✕</button>
          <div className="absolute -bottom-6 left-6 w-12 h-12 rounded-xl bg-white shadow-md flex items-center justify-center text-2xl">📍</div>
        </div>
        <div className="p-6 pt-10">
          <h2 className={"text-2xl font-extrabold mb-1 " + (dark ? "text-white" : "text-gray-900")}>{place.name}</h2>
          {place.addedBy && <p className={"text-sm mb-4 " + (dark ? "text-gray-400" : "text-gray-500")}>Added by <span className="font-semibold text-green-500">{place.addedBy.name}</span></p>}
          <div className="flex flex-wrap gap-2 mb-4">
            {place.location && <span className={"text-xs font-semibold px-3 py-1.5 rounded-full " + (dark ? "bg-gray-700 text-gray-300" : "bg-gray-100 text-gray-600")}>📍 {place.location}</span>}
            {place.category && <span className={"text-xs font-semibold px-3 py-1.5 rounded-full " + (dark ? "bg-purple-900 text-purple-300" : "bg-purple-50 text-purple-600")}>{place.category}</span>}
            {place.savedBy  && <span className={"text-xs font-semibold px-3 py-1.5 rounded-full " + (dark ? "bg-gray-700 text-gray-400" : "bg-gray-100 text-gray-500")}>🔖 {place.savedBy.length} saved</span>}
          </div>
          <div className={"rounded-xl p-4 mb-5 " + (dark ? "bg-gray-700" : "bg-gray-50")}>
            <h4 className={"text-xs font-bold uppercase tracking-wider mb-2 " + (dark ? "text-gray-400" : "text-gray-500")}>About this place</h4>
            <p className={"text-sm leading-relaxed " + (dark ? "text-gray-300" : "text-gray-700")}>{place.description}</p>
          </div>
          {saveMsg && (
            <div className={"text-sm px-4 py-3 rounded-xl mb-4 " + (saveMsg.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : saveMsg.type === "info" ? "bg-blue-50 text-blue-700 border border-blue-200" : "bg-red-50 text-red-600 border border-red-200")}>{saveMsg.text}</div>
          )}
          {isOwner ? (
            <p className={"text-xs text-center font-semibold " + (dark ? "text-gray-500" : "text-gray-400")}>✓ This is your place</p>
          ) : (
            <button onClick={handleSave} disabled={saving}
              className={"w-full font-bold py-3 rounded-xl text-sm transition " + (isSaved ? "bg-gray-100 text-gray-600 hover:bg-gray-200 border border-gray-200" : "bg-green-600 hover:bg-green-700 text-white")}>
              {saving ? "..." : isSaved ? "🔖 Saved — Click to Unsave" : "🔖 Save This Place"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ServiceDetailModal({ service, dark, onClose, currentUserId, onRequest, requestLoading, requestMsg }) {
  const [message, setMessage]             = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const isOwner = (service.postedBy?._id || service.postedBy)?.toString() === currentUserId?.toString();
  const inputClass = dark
    ? "w-full border border-gray-600 rounded-xl px-4 py-2.5 text-sm bg-gray-700 text-white placeholder-gray-400 outline-none focus:border-green-500 transition"
    : "w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-gray-50 text-gray-800 outline-none focus:border-green-500 transition";
  const labelClass = "block text-xs font-bold mb-1.5 " + (dark ? "text-gray-300" : "text-gray-600");
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)" }}>
      <div className={"rounded-2xl shadow-2xl w-full max-w-2xl relative max-h-[90vh] overflow-y-auto " + (dark ? "bg-gray-800 border border-gray-700" : "bg-white")}>
        <div className="h-24 rounded-t-2xl relative" style={{ background: "linear-gradient(135deg,#831843,#be185d,#ec4899)" }}>
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition">✕</button>
          <div className="absolute -bottom-6 left-6 w-12 h-12 rounded-xl bg-white shadow-md flex items-center justify-center text-2xl">🛠️</div>
        </div>
        <div className="p-6 pt-10">
          <h2 className={"text-2xl font-extrabold mb-1 " + (dark ? "text-white" : "text-gray-900")}>{service.title}</h2>
          {service.postedBy && <p className={"text-sm mb-4 " + (dark ? "text-gray-400" : "text-gray-500")}>Offered by <span className="font-semibold text-pink-500">{service.postedBy.name}</span></p>}
          <div className="flex flex-wrap gap-2 mb-5">
            {service.location && <span className={"text-xs font-semibold px-3 py-1.5 rounded-full " + (dark ? "bg-gray-700 text-gray-300" : "bg-gray-100 text-gray-600")}>📍 {service.location}</span>}
            {service.price    && <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-pink-100 text-pink-700">💰 ${service.price}</span>}
            {service.category && <span className={"text-xs font-semibold px-3 py-1.5 rounded-full " + (dark ? "bg-pink-900 text-pink-300" : "bg-pink-50 text-pink-600")}>{service.category}</span>}
            {service.requests && <span className={"text-xs font-semibold px-3 py-1.5 rounded-full " + (dark ? "bg-gray-700 text-gray-400" : "bg-gray-100 text-gray-500")}>📋 {service.requests.length} request{service.requests.length !== 1 ? "s" : ""}</span>}
          </div>
          <div className={"rounded-xl p-4 mb-5 " + (dark ? "bg-gray-700" : "bg-gray-50")}>
            <h4 className={"text-xs font-bold uppercase tracking-wider mb-2 " + (dark ? "text-gray-400" : "text-gray-500")}>About this service</h4>
            <p className={"text-sm leading-relaxed " + (dark ? "text-gray-300" : "text-gray-700")}>{service.description}</p>
          </div>
          {isOwner ? (
            <div className={"rounded-xl p-4 text-center " + (dark ? "bg-gray-700" : "bg-pink-50 border border-pink-200")}>
              <p className={"text-sm font-bold mb-1 " + (dark ? "text-pink-400" : "text-pink-700")}>✓ This is your service</p>
              <p className={"text-xs " + (dark ? "text-gray-400" : "text-gray-500")}>{service.requests?.length || 0} people have requested.</p>
            </div>
         ) : service.contactPhone || service.contactWhatsApp || service.contactEmail ? (
  <div className={"rounded-xl p-4 space-y-3 " + (dark ? "bg-gray-700" : "bg-pink-50 border border-pink-200")}>
    <p className={"text-xs font-bold uppercase tracking-wider mb-2 " + (dark ? "text-pink-400" : "text-pink-700")}>📞 Contact Provider</p>
    {service.contactPhone && (
      <a href={"tel:" + service.contactPhone} className={"flex items-center gap-2 text-sm font-semibold " + (dark ? "text-white" : "text-gray-800")}>
        📱 {service.contactPhone}
      </a>
    )}
    {service.contactWhatsApp && (
      <a href={"https://wa.me/" + service.contactWhatsApp.replace(/\D/g,"")} target="_blank" rel="noreferrer"
        className="flex items-center gap-2 text-sm font-bold text-white bg-green-500 hover:bg-green-600 px-4 py-2.5 rounded-xl transition w-full justify-center">
        💬 Chat on WhatsApp
      </a>
    )}
    {service.contactEmail && (
      <a href={"mailto:" + service.contactEmail} className={"flex items-center gap-2 text-sm font-semibold " + (dark ? "text-blue-300" : "text-blue-600")}>
        ✉️ {service.contactEmail}
      </a>
    )}
  </div>
) : requestMsg ? (
  <div className={"text-sm px-4 py-3 rounded-xl " + (requestMsg.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-600 border border-red-200")}>{requestMsg.text}</div>
) : (service.contactPhone || service.contactWhatsApp || service.contactEmail) && service._myRequestStatus === "accepted" ? (
  <div className={"rounded-xl p-4 space-y-3 " + (dark ? "bg-gray-700 border border-gray-600" : "bg-pink-50 border border-pink-200")}>
    <p className={"text-xs font-bold uppercase mb-2 " + (dark ? "text-pink-400" : "text-pink-700")}>📞 Provider Contact</p>
    {service.contactPhone && <a href={"tel:" + service.contactPhone} className={"block text-sm font-semibold " + (dark ? "text-white" : "text-gray-800")}>📱 {service.contactPhone}</a>}
    {service.contactWhatsApp && (
      <a href={"https://wa.me/" + service.contactWhatsApp.replace(/\D/g,"")} target="_blank" rel="noreferrer"
        className="block text-center text-sm font-bold text-white bg-green-500 hover:bg-green-600 px-4 py-2.5 rounded-xl transition">
        💬 Chat on WhatsApp
      </a>
    )}
    {service.contactEmail && <a href={"mailto:" + service.contactEmail} className={"block text-sm font-semibold " + (dark ? "text-blue-300" : "text-blue-600")}>✉️ {service.contactEmail}</a>}
  </div>
) : (
  <div className="space-y-3">
              <h4 className={"text-xs font-bold uppercase tracking-wider " + (dark ? "text-gray-400" : "text-gray-500")}>Request This Service</h4>
              <div>
                <label className={labelClass}>Message <span className="font-normal normal-case">(optional)</span></label>
                <textarea rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Describe what you need..." className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Preferred Date <span className="font-normal normal-case">(optional)</span></label>
                <input type="date" value={preferredDate} onChange={(e) => setPreferredDate(e.target.value)} className={inputClass} />
              </div>
              <div className="flex gap-3 pt-1">
                <button onClick={() => onRequest(service, message, preferredDate)} disabled={requestLoading}
                  className="flex-1 bg-pink-600 hover:bg-pink-700 disabled:opacity-60 text-white font-bold py-3 rounded-xl text-sm transition">
                  {requestLoading ? "Sending..." : "Send Request 🛠️"}
                </button>
                <button onClick={onClose} className={"flex-1 font-bold py-3 rounded-xl text-sm transition border " + (dark ? "border-gray-600 text-gray-300 hover:bg-gray-700" : "border-gray-200 text-gray-600 hover:bg-gray-50")}>Cancel</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ItemDetailModal({ item, dark, onClose, currentUserId, onInterest, interestLoading, interestMsg }) {
  const isOwner = (item.postedBy?._id || item.addedBy?._id || item.postedBy || item.addedBy)?.toString() === currentUserId?.toString();
  const alreadyInterested = item.interestedBuyers?.some((b) => (b._id || b)?.toString() === currentUserId?.toString());
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)" }}>
      <div className={"rounded-2xl shadow-2xl w-full max-w-lg relative max-h-[90vh] overflow-y-auto " + (dark ? "bg-gray-800 border border-gray-700" : "bg-white")}>
        <div className="h-24 rounded-t-2xl relative" style={{ background: "linear-gradient(135deg,#78350f,#d97706,#fbbf24)" }}>
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition">✕</button>
          <div className="absolute -bottom-6 left-6 w-12 h-12 rounded-xl bg-white shadow-md flex items-center justify-center text-2xl">🛒</div>
        </div>
        <div className="p-6 pt-10">
          <h2 className={"text-2xl font-extrabold mb-1 " + (dark ? "text-white" : "text-gray-900")}>{item.name}</h2>
          {(item.postedBy || item.addedBy) && <p className={"text-sm mb-4 " + (dark ? "text-gray-400" : "text-gray-500")}>Sold by <span className="font-semibold text-yellow-500">{(item.postedBy || item.addedBy)?.name}</span></p>}
          <div className="flex flex-wrap gap-2 mb-4">
            {item.location && <span className={"text-xs font-semibold px-3 py-1.5 rounded-full " + (dark ? "bg-gray-700 text-gray-300" : "bg-gray-100 text-gray-600")}>📍 {item.location}</span>}
            {item.price    && <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-yellow-100 text-yellow-700">💰 ${item.price}</span>}
            {item.category && <span className={"text-xs font-semibold px-3 py-1.5 rounded-full " + (dark ? "bg-yellow-900 text-yellow-300" : "bg-yellow-50 text-yellow-600")}>{item.category}</span>}
            {item.interestedBuyers && <span className={"text-xs font-semibold px-3 py-1.5 rounded-full " + (dark ? "bg-gray-700 text-gray-400" : "bg-gray-100 text-gray-500")}>🛒 {item.interestedBuyers.length} interested</span>}
          </div>
          <div className={"rounded-xl p-4 mb-5 " + (dark ? "bg-gray-700" : "bg-gray-50")}>
            <h4 className={"text-xs font-bold uppercase tracking-wider mb-2 " + (dark ? "text-gray-400" : "text-gray-500")}>About this item</h4>
            <p className={"text-sm leading-relaxed " + (dark ? "text-gray-300" : "text-gray-700")}>{item.description}</p>
          </div>
          {interestMsg && (
            <div className={"text-sm px-4 py-3 rounded-xl mb-3 " + (interestMsg.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-600 border border-red-200")}>{interestMsg.text}</div>
          )}
          {isOwner ? (
            <div className={"rounded-xl p-4 text-center " + (dark ? "bg-gray-700" : "bg-yellow-50 border border-yellow-200")}>
              <p className={"text-sm font-bold mb-1 " + (dark ? "text-yellow-400" : "text-yellow-700")}>✓ This is your item</p>
              <p className={"text-xs " + (dark ? "text-gray-400" : "text-gray-500")}>{item.interestedBuyers?.length || 0} people are interested.</p>
            </div>
          ) : alreadyInterested ? (
            <div className={"rounded-xl p-4 text-center text-sm font-bold " + (dark ? "bg-green-900 text-green-300 border border-green-700" : "bg-green-50 text-green-700 border border-green-200")}>
              ✓ You've already expressed interest in this item!
            </div>
          ) : (
            <button onClick={() => onInterest(item)} disabled={interestLoading}
              className="w-full bg-yellow-500 hover:bg-yellow-600 disabled:opacity-60 text-white font-bold py-3 rounded-xl text-sm transition">
              {interestLoading ? "Sending..." : "I'm Interested! 🛒"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function RsvpModal({ event, dark, onClose, onRsvp, rsvpLoading, rsvpMsg }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)" }}>
      <div className={"rounded-2xl shadow-2xl w-full max-w-md relative " + (dark ? "bg-gray-800 border border-gray-700" : "bg-white")}>
        <div className="h-20 rounded-t-2xl relative" style={{ background: "linear-gradient(135deg,#14532d,#16a34a,#22c55e)" }}>
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition">✕</button>
          <div className="absolute -bottom-6 left-6 w-12 h-12 rounded-xl bg-white shadow-md flex items-center justify-center text-2xl">🎉</div>
        </div>
        <div className="p-6 pt-10">
          <h2 className={"text-xl font-extrabold mb-2 " + (dark ? "text-white" : "text-gray-900")}>{event.title}</h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {event.location  && <span className={"text-xs font-semibold px-3 py-1.5 rounded-full " + (dark ? "bg-gray-700 text-gray-300" : "bg-gray-100 text-gray-600")}>📍 {event.location}</span>}
            {event.date      && <span className={"text-xs font-semibold px-3 py-1.5 rounded-full " + (dark ? "bg-gray-700 text-gray-300" : "bg-gray-100 text-gray-500")}>📅 {new Date(event.date).toLocaleDateString()}</span>}
            {event.attendees && <span className={"text-xs font-semibold px-3 py-1.5 rounded-full " + (dark ? "bg-orange-900 text-orange-300" : "bg-orange-50 text-orange-600")}>🎉 {event.attendees.length} going</span>}
          </div>
          {rsvpMsg ? (
            <div className={"text-sm px-4 py-3 rounded-xl " + (rsvpMsg.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-600 border border-red-200")}>{rsvpMsg.text}</div>
          ) : (
            <>
              <p className={"text-sm mb-5 " + (dark ? "text-gray-300" : "text-gray-600")}>Are you sure you want to RSVP to this event?</p>
              <div className="flex gap-3">
                <button onClick={() => onRsvp(event)} disabled={rsvpLoading}
                  className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-bold py-3 rounded-xl text-sm transition">
                  {rsvpLoading ? "..." : "Yes, I'm Going! 🎉"}
                </button>
                <button onClick={onClose} className={"flex-1 font-bold py-3 rounded-xl text-sm transition border " + (dark ? "border-gray-600 text-gray-300 hover:bg-gray-700" : "border-gray-200 text-gray-600 hover:bg-gray-50")}>Cancel</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ListingCard({ item, dark, isLoggedIn, onAction, myApplicationStatus }) {
  const typeColors = { job:"bg-blue-50 text-blue-600", item:"bg-yellow-50 text-yellow-600", place:"bg-purple-50 text-purple-600", service:"bg-pink-50 text-pink-600", event:"bg-orange-50 text-orange-600" };
  const typeColorsDark = { job:"bg-blue-900 text-blue-300", item:"bg-yellow-900 text-yellow-300", place:"bg-purple-900 text-purple-300", service:"bg-pink-900 text-pink-300", event:"bg-orange-900 text-orange-300" };
  const statusConfig = {
    pending:  { label: "⏳ Application Pending",   cls: "bg-yellow-100 text-yellow-700 border border-yellow-300" },
    accepted: { label: "🎉 Application Accepted!", cls: "bg-green-100 text-green-700 border border-green-300" },
    rejected: { label: "❌ Application Rejected",  cls: "bg-red-100 text-red-600 border border-red-300" },
  };
  const btnLabels = { job:isLoggedIn?"Apply Now":"Login to Apply", item:isLoggedIn?"I'm Interested":"Login to View", place:isLoggedIn?"View Details":"Login to View", service:isLoggedIn?"Request Service":"Login to Request", event:isLoggedIn?"RSVP Now":"Login to RSVP" };
  const title  = item.title || item.name;
  const rawImg = item.images?.[0] || null;
  const img    = rawImg ? (rawImg.startsWith("http") ? rawImg : "http://localhost:5000" + rawImg) : null;
  const colors = dark ? typeColorsDark : typeColors;
  const price  = item.price ? "$" + item.price : item.pay ? "$" + item.pay : null;
  const isApplied = item._type === "job" && myApplicationStatus;
  return (
    <div className={"rounded-2xl shadow-sm hover:shadow-md border p-5 flex flex-col gap-3 transition-all duration-200 hover:-translate-y-0.5 " + (dark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-100")}>
      <div className={"h-36 rounded-xl overflow-hidden flex items-center justify-center " + (dark ? "bg-gray-700" : "bg-gray-100")}>
        {img ? <img src={img} alt={title} className="w-full h-full object-cover" onError={(e) => { e.target.style.display="none"; }} /> : <span className={"text-xs text-center px-2 " + (dark ? "text-gray-500" : "text-gray-400")}>{title}</span>}
      </div>
      <div className="flex items-center justify-between">
        <span className={"text-xs font-semibold px-2.5 py-1 rounded-full capitalize " + (colors[item._type] || "bg-gray-100 text-gray-500")}>{item._type}</span>
        {price && <span className="text-xs font-bold text-green-500">{price}</span>}
      </div>
      <h3 className={"font-bold text-base leading-snug " + (dark ? "text-green-400" : "text-green-600")}>{title}</h3>
      <p className={"text-sm leading-relaxed line-clamp-2 " + (dark ? "text-gray-400" : "text-gray-500")}>{item.description}</p>
      <div className="flex flex-wrap gap-2">
        {item.location && <span className={"text-xs " + (dark ? "text-gray-500" : "text-gray-400")}>📍 {item.location}</span>}
        {item.date     && <span className={"text-xs " + (dark ? "text-gray-500" : "text-gray-400")}>📅 {new Date(item.date).toLocaleDateString()}</span>}
        {item._type === "event" && (
  item.isPaid
    ? <span className={"text-xs font-semibold " + (dark ? "text-yellow-400" : "text-yellow-600")}>💰 Paid</span>
    : <span className={"text-xs font-semibold " + (dark ? "text-green-400" : "text-green-600")}>🆓 Free</span>
)}
      </div>
      {isApplied ? (
        <div className={"mt-auto font-bold py-2.5 rounded-full text-sm text-center " + (statusConfig[myApplicationStatus]?.cls || statusConfig.pending.cls)}>
          {statusConfig[myApplicationStatus]?.label || statusConfig.pending.label}
        </div>
      ) : (
        <button onClick={onAction}
          className={"mt-auto font-semibold py-2.5 rounded-full text-sm transition-all shadow-sm " +
            (isLoggedIn ? "bg-green-600 hover:bg-green-700 text-white" : "bg-gray-100 hover:bg-gray-200 text-gray-600 border border-gray-200")}>
          {btnLabels[item._type] || "View"}
        </button>
      )}
    </div>
  );
}

function SkeletonCard({ dark }) {
  return (
    <div className={"rounded-2xl p-5 animate-pulse border " + (dark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-100")}>
      <div className={"h-36 mb-4 rounded-xl " + (dark ? "bg-gray-700" : "bg-gray-200")} />
      <div className={"h-4 w-1/3 mb-3 rounded " + (dark ? "bg-gray-700" : "bg-gray-200")} />
      <div className={"h-5 w-2/3 mb-2 rounded " + (dark ? "bg-gray-700" : "bg-gray-200")} />
      <div className={"h-4 w-full rounded "    + (dark ? "bg-gray-700" : "bg-gray-200")} />
    </div>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const [dark, setDark]                     = useState(false);
  const [user, setUser]                     = useState(null);
  const [query, setQuery]                   = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [allListings, setAllListings]       = useState([]);
  const [loading, setLoading]               = useState(true);
  const [error, setError]                   = useState(null);
  const [myApplications, setMyApplications] = useState({});
  const [detailJob, setDetailJob]           = useState(null);
  const [applyLoading, setApplyLoading]     = useState(false);
  const [applyMsg, setApplyMsg]             = useState(null);
  const [placeDetail, setPlaceDetail]       = useState(null);
  const [rsvpEvent, setRsvpEvent]           = useState(null);
  const [rsvpLoading, setRsvpLoading]       = useState(false);
  const [rsvpMsg, setRsvpMsg]               = useState(null);
  const [detailService, setDetailService]   = useState(null);
  const [requestLoading, setRequestLoading] = useState(false);
  const [requestMsg, setRequestMsg]         = useState(null);
  const [detailItem, setDetailItem]         = useState(null);
  const [interestLoading, setInterestLoading] = useState(false);
  const [interestMsg, setInterestMsg]       = useState(null);
const [ticket, setTicket] = useState(null);
  const isLoggedIn = !!getToken();

  useEffect(() => {
    if (!isLoggedIn) return;
    fetch(API_BASE + "/auth/me", { headers: { Authorization: "Bearer " + getToken() } })
      .then((r) => r.ok ? r.json() : null)
      .then((data) => { if (data) setUser({ id: data._id, name: data.name, email: data.email }); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true); setError(null);
      try {
        const [jobs, items, places, events, services] = await Promise.all([
          fetch(API_BASE + "/jobs").then((r) => r.json()),
          fetch(API_BASE + "/items").then((r) => r.json()),
          fetch(API_BASE + "/places").then((r) => r.json()),
          fetch(API_BASE + "/events").then((r) => r.json()),
          fetch(API_BASE + "/services").then((r) => r.json()),
        ]);
        setAllListings([
          ...(Array.isArray(jobs)     ? jobs     : []).map((j) => ({ ...j, _type: "job" })),
          ...(Array.isArray(items)    ? items    : []).map((i) => ({ ...i, _type: "item" })),
          ...(Array.isArray(places)   ? places   : []).map((p) => ({ ...p, _type: "place" })),
          ...(Array.isArray(events)   ? events   : []).map((e) => ({ ...e, _type: "event" })),
          ...(Array.isArray(services) ? services : []).map((s) => ({ ...s, _type: "service" })),
        ]);
        if (isLoggedIn) {
          try {
            const appsRes = await fetch(API_BASE + "/jobs/applications/my", { headers: authHeaders() });
            if (appsRes.ok) {
              const appsData = await appsRes.json();
              const map = {};
              appsData.forEach((entry) => { if (entry.job?._id && entry.application?.status) map[entry.job._id] = entry.application.status; });
              setMyApplications(map);
            }
          } catch {}
        }
      } catch { setError("Failed to load listings."); }
      finally { setLoading(false); }
    };
    fetchAll();
  }, []);

  const handleCardAction = (item) => {
    if (!isLoggedIn) { navigate("/auth"); return; }
    if (item._type === "job")     { setDetailJob({ ...item, _alreadyApplied: myApplications[item._id] || null }); return; }
    if (item._type === "place")   { setPlaceDetail(item); return; }
    if (item._type === "event")   { setRsvpEvent(item); return; }
  if (item._type === "service") { setDetailService({ ...item, _myRequestStatus: item._myRequestStatus || null }); return; }
    if (item._type === "item")    { setDetailItem(item); return; }
  };

  const handleApplySubmit = async (job, coverLetter) => {
    setApplyLoading(true); setApplyMsg(null);
    try {
      const res  = await fetch(`${API_BASE}/jobs/${job._id}/apply`, { method: "POST", headers: authHeaders(), body: JSON.stringify({ coverLetter, answers })});
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to apply");
      setApplyMsg({ type: "success", text: "Application submitted! 🎉" });
      setMyApplications((prev) => ({ ...prev, [job._id]: "pending" }));

      try {
  const reqRes = await fetch(API_BASE + "/services/requests/my", { headers: authHeaders() });
  if (reqRes.ok) {
    const reqData = await reqRes.json();
    setAllListings((prev) => prev.map((item) => {
      if (item._type !== "service") return item;
      const match = reqData.find((r) => r.service._id === item._id);
      if (!match) return item;
      return {
        ...item,
        _myRequestStatus: match.request.status,
        contactPhone:    match.request.status === "accepted" ? match.service.contactPhone    : null,
        contactWhatsApp: match.request.status === "accepted" ? match.service.contactWhatsApp : null,
        contactEmail:    match.request.status === "accepted" ? match.service.contactEmail    : null,
      };
    }));
  }
} catch {}
      setTimeout(() => { setDetailJob(null); setApplyMsg(null); }, 2500);
    } catch (err) { setApplyMsg({ type: "error", text: err.message }); }
    finally { setApplyLoading(false); }
  };

  const handleSavePlace   = async (id) => { const res = await fetch(`${API_BASE}/places/${id}/save`,   { method: "POST",   headers: authHeaders() }); if (!res.ok) throw new Error((await res.json()).message || "Failed"); };
  const handleUnsavePlace = async (id) => { const res = await fetch(`${API_BASE}/places/${id}/unsave`, { method: "DELETE", headers: authHeaders() }); if (!res.ok) throw new Error((await res.json()).message || "Failed"); };

 const handleRsvp = async (event) => {
  setRsvpLoading(true); setRsvpMsg(null);
  try {
    const res  = await fetch(`${API_BASE}/events/${event._id}/rsvp`, { method: "POST", headers: authHeaders() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed");
    setRsvpMsg({ type: "success", text: "You're going! 🎉" });
    setTicket({
      eventTitle:  event.title,
      location:    event.location,
      date:        event.date,
      ticketCode:  data.ticketCode,
      isPaid:      data.isPaid,
      ticketPrice: data.ticketPrice,
      paymentInfo: data.paymentInfo,
    });
    setTimeout(() => { setRsvpEvent(null); setRsvpMsg(null); }, 1500);
  } catch (err) { setRsvpMsg({ type: "error", text: err.message }); }
  finally { setRsvpLoading(false); }
};

  const handleRequestService = async (service, message, preferredDate) => {
    setRequestLoading(true); setRequestMsg(null);
    try {
      const body = { message }; if (preferredDate) body.preferredDate = preferredDate;
      const res  = await fetch(`${API_BASE}/services/${service._id}/request`, { method: "POST", headers: authHeaders(), body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
    setRequestMsg({ type: "success", text: "Request sent! 🛠️ You'll see contact info here once accepted." });
setTimeout(() => { setDetailService(null); setRequestMsg(null); }, 3000);
    } catch (err) { setRequestMsg({ type: "error", text: err.message }); }
    finally { setRequestLoading(false); }
  };

  const handleItemInterest = async (item) => {
    setInterestLoading(true); setInterestMsg(null);
    try {
      const res  = await fetch(`${API_BASE}/items/${item._id}/interest`, { method: "POST", headers: authHeaders() });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
      setInterestMsg({ type: "success", text: "Interest expressed! 🛒" });
      setTimeout(() => { setDetailItem(null); setInterestMsg(null); }, 2500);
    } catch (err) { setInterestMsg({ type: "error", text: err.message }); }
    finally { setInterestLoading(false); }
  };

  const handleLogout = () => {
    localStorage.removeItem("token"); sessionStorage.removeItem("token");
    setUser(null); navigate("/"); window.location.reload();
  };

  const filtered = allListings.filter((item) => {
    const matchCat =
      activeCategory === "All" ||
      (activeCategory === "Jobs"        && item._type === "job")     ||
      (activeCategory === "Marketplace" && item._type === "item")    ||
      (activeCategory === "Places"      && item._type === "place")   ||
      (activeCategory === "Events"      && item._type === "event")   ||
      (activeCategory === "Skills"      && item._type === "service");
    const q = query.toLowerCase();
    const matchQ = !q || (item.title || item.name || "").toLowerCase().includes(q) || (item.description || "").toLowerCase().includes(q) || (item.category || "").toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  return (
    <div className={dark ? "min-h-screen bg-gray-900" : "min-h-screen bg-gray-50"}>
      <Navbar dark={dark} toggleDark={() => setDark((d) => !d)} user={user} onLogout={handleLogout} />
      <div className="pt-16">
        <Hero onGetStarted={() => navigate(isLoggedIn ? "/dashboard" : "/auth")} isLoggedIn={isLoggedIn} />

        {/* Search */}
        <div className={"py-8 px-6 " + (dark ? "bg-gray-800" : "bg-gray-50")}>
          <div className="max-w-3xl mx-auto flex gap-3">
            <input type="text" value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, description, or category..."
              className={"flex-1 border rounded-full px-5 py-3 text-sm outline-none shadow-sm transition " + (dark ? "border-gray-600 bg-gray-700 text-white placeholder-gray-400" : "border-gray-200 bg-white text-gray-800")} />
            <button className="bg-green-600 hover:bg-green-700 text-white font-semibold px-7 py-3 rounded-full text-sm transition-all shadow-md">Search</button>
          </div>
        </div>

        {/* Category filters */}
        <div className={"flex flex-wrap justify-center gap-3 px-6 pb-6 " + (dark ? "bg-gray-800" : "bg-gray-50")}>
          {CATEGORIES.map((cat) => {
            const isActive = cat === activeCategory;
            const cls = isActive
              ? "px-5 py-2 rounded-full text-sm font-semibold border bg-green-600 text-white border-green-600 shadow-md transition-all"
              : dark ? "px-5 py-2 rounded-full text-sm font-semibold border bg-gray-700 text-gray-300 border-gray-600 hover:border-green-400 hover:text-green-400 transition-all"
              : "px-5 py-2 rounded-full text-sm font-semibold border bg-white text-gray-600 border-gray-300 hover:border-green-400 hover:text-green-600 transition-all";
            return <button key={cat} onClick={() => setActiveCategory(cat)} className={cls}>{cat}</button>;
          })}
        </div>

        {/* Post button */}
        <div className={"flex justify-center pb-8 " + (dark ? "bg-gray-800" : "bg-gray-50")}>
          <button onClick={() => navigate(isLoggedIn ? "/dashboard" : "/auth")}
            className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold px-12 py-3.5 rounded-full text-base shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200">
            {isLoggedIn ? "Post Something" : "Add Item"}
          </button>
        </div>

        {/* Listings */}
        <main className={"max-w-7xl mx-auto px-6 pb-16 " + (dark ? "bg-gray-900" : "bg-gray-50")}>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0,1,2,3,4,5].map((i) => <SkeletonCard key={i} dark={dark} />)}
            </div>
          ) : error ? (
            <div className="text-center py-20 text-red-400">{error}</div>
          ) : filtered.length === 0 ? (
            <div className={"text-center py-20 " + (dark ? "text-gray-500" : "text-gray-400")}>No listings found.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((item) => (
                <ListingCard key={item._type + "-" + item._id} item={item} dark={dark} isLoggedIn={isLoggedIn}
                  onAction={() => handleCardAction(item)}
                  myApplicationStatus={item._type === "job" ? myApplications[item._id] : null} />
              ))}
            </div>
          )}
        </main>
      </div>

      {detailJob && <JobDetailModal job={detailJob} dark={dark} onClose={() => { setDetailJob(null); setApplyMsg(null); }} currentUserId={user?.id} onApply={handleApplySubmit} applyLoading={applyLoading} applyMsg={applyMsg} alreadyApplied={detailJob._alreadyApplied} />}
      {placeDetail && <PlaceDetailModal place={placeDetail} dark={dark} onClose={() => setPlaceDetail(null)} currentUserId={user?.id} onSave={handleSavePlace} onUnsave={handleUnsavePlace} />}
      {rsvpEvent && <RsvpModal event={rsvpEvent} dark={dark} onClose={() => { setRsvpEvent(null); setRsvpMsg(null); }} onRsvp={handleRsvp} rsvpLoading={rsvpLoading} rsvpMsg={rsvpMsg} />}
      {detailService && <ServiceDetailModal service={detailService} dark={dark} onClose={() => { setDetailService(null); setRequestMsg(null); }} currentUserId={user?.id} onRequest={handleRequestService} requestLoading={requestLoading} requestMsg={requestMsg} />}
      {detailItem && <ItemDetailModal item={detailItem} dark={dark} onClose={() => { setDetailItem(null); setInterestMsg(null); }} currentUserId={user?.id} onInterest={handleItemInterest} interestLoading={interestLoading} interestMsg={interestMsg} />}
{ticket && (
  <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)" }}>
    <div className={"rounded-2xl shadow-2xl w-full max-w-md p-6 " + (dark ? "bg-gray-800 border border-gray-700" : "bg-white")}>
      <div className="text-center mb-5">
        <div className="text-4xl mb-2">🎟️</div>
        <h2 className={"text-xl font-extrabold " + (dark ? "text-white" : "text-gray-900")}>
          {ticket.isPaid ? "Payment Required!" : "You're In! 🎉"}
        </h2>
        <p className={"text-sm mt-1 " + (dark ? "text-gray-400" : "text-gray-500")}>
          {ticket.isPaid ? "Complete your payment to confirm your spot." : "Your RSVP is confirmed!"}
        </p>
      </div>
      <div className={"rounded-2xl p-5 mb-5 border-2 border-dashed " + (dark ? "bg-gray-700 border-gray-500" : "bg-green-50 border-green-300")}>
        <h3 className={"font-extrabold text-lg mb-3 " + (dark ? "text-green-400" : "text-green-700")}>{ticket.eventTitle}</h3>
        <div className="space-y-1.5">
          {ticket.date     && <p className={"text-sm " + (dark ? "text-gray-300" : "text-gray-600")}>📅 {new Date(ticket.date).toLocaleDateString()}</p>}
          {ticket.location && <p className={"text-sm " + (dark ? "text-gray-300" : "text-gray-600")}>📍 {ticket.location}</p>}
          {ticket.isPaid   && <p className={"text-sm font-bold " + (dark ? "text-yellow-400" : "text-yellow-600")}>💰 RWF {Number(ticket.ticketPrice).toLocaleString()}</p>}
        </div>
        <div className={"mt-4 pt-3 border-t " + (dark ? "border-gray-500" : "border-green-200")}>
          <p className={"text-xs font-bold mb-1 " + (dark ? "text-gray-400" : "text-gray-500")}>TICKET CODE</p>
          <p className={"text-lg font-black tracking-widest " + (dark ? "text-white" : "text-gray-900")}>{ticket.ticketCode}</p>
        </div>
      </div>
      {ticket.isPaid && ticket.paymentInfo && (
        <div className={"rounded-xl p-4 mb-4 " + (dark ? "bg-yellow-900 border border-yellow-700" : "bg-yellow-50 border border-yellow-200")}>
          <p className={"text-xs font-bold mb-1 " + (dark ? "text-yellow-300" : "text-yellow-700")}>📌 HOW TO PAY</p>
          <p className={"text-sm " + (dark ? "text-yellow-200" : "text-yellow-800")}>{ticket.paymentInfo}</p>
        </div>
      )}
      <p className={"text-xs text-center mb-4 " + (dark ? "text-gray-500" : "text-gray-400")}>
        📸 Screenshot this ticket — you may need it at the event
      </p>
      <button onClick={() => setTicket(null)}
        className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl text-sm transition">
        Done ✓
      </button>
    </div>
  </div>
)}
      <button className="fixed bottom-6 right-6 w-14 h-14 bg-green-500 hover:bg-green-600 rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-110 z-40">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="white" fillOpacity="0.3" />
        </svg>
      </button>
    </div>
  );
}
