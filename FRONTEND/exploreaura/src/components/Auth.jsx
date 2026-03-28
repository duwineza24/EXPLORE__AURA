import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const API_BASE = "http://localhost:5000/api/auth";

export default function AuthPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("login");
  const [loginData, setLoginData] = useState({ email: "", password: "", remember: false });
  const [loginMsg, setLoginMsg] = useState(null);
  const [loginLoading, setLoginLoading] = useState(false);
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [regData, setRegData] = useState({ name: "", email: "", phone: "", password: "", agree: false });
  const [regMsg, setRegMsg] = useState(null);
  const [regLoading, setRegLoading] = useState(false);
  const [showRegPass, setShowRegPass] = useState(false);
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    // Generate floating particles
    const pts = Array.from({ length: 18 }, (_, i) => ({
      id: i,
      size: Math.random() * 60 + 20,
      x: Math.random() * 100,
      y: Math.random() * 100,
      duration: Math.random() * 8 + 6,
      delay: Math.random() * 5,
      opacity: Math.random() * 0.15 + 0.05,
    }));
    setParticles(pts);

    const styleId = "glass-auth-style";
    if (!document.getElementById(styleId)) {
      const style = document.createElement("style");
      style.id = styleId;
      style.innerHTML = `
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        .glass-auth * { font-family: 'Plus Jakarta Sans', sans-serif; }

        @keyframes bgShift {
          0%   { background-position: 0% 50%; }
          50%  { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes floatParticle {
          0%, 100% { transform: translateY(0px) translateX(0px) rotate(0deg); }
          33%       { transform: translateY(-30px) translateX(15px) rotate(120deg); }
          66%       { transform: translateY(15px) translateX(-10px) rotate(240deg); }
        }
        @keyframes cardIn {
          0%   { opacity: 0; transform: translateY(40px) scale(0.95); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes shimmerGold {
          0%   { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        @keyframes iconBounce {
          0%, 100% { transform: scale(1) rotate(0deg); }
          25%       { transform: scale(1.15) rotate(-5deg); }
          75%       { transform: scale(1.15) rotate(5deg); }
        }
        @keyframes slideTab {
          from { opacity: 0; transform: translateX(20px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.6; }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes orb1 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50%       { transform: translate(60px, -40px) scale(1.1); }
        }
        @keyframes orb2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50%       { transform: translate(-50px, 50px) scale(0.9); }
        }
        @keyframes orb3 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50%       { transform: translate(40px, 60px) scale(1.05); }
        }

        .glass-card {
          animation: cardIn 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
          background: rgba(255, 255, 255, 0.12);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          border: 1px solid rgba(255, 255, 255, 0.25);
          box-shadow: 0 32px 64px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.3);
        }
        .glass-input {
          background: rgba(255,255,255,0.12);
          border: 1px solid rgba(255,255,255,0.2);
          color: white;
          transition: all 0.3s ease;
        }
        .glass-input::placeholder { color: rgba(255,255,255,0.4); }
        .glass-input:focus {
          outline: none;
          background: rgba(255,255,255,0.18);
          border-color: rgba(134, 239, 172, 0.7);
          box-shadow: 0 0 0 3px rgba(134,239,172,0.2);
        }
        .glass-btn {
          background: linear-gradient(135deg, #16a34a, #22c55e, #4ade80);
          background-size: 200% 200%;
          animation: bgShift 3s ease infinite;
          box-shadow: 0 8px 32px rgba(34,197,94,0.4);
          transition: all 0.3s ease;
        }
        .glass-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 40px rgba(34,197,94,0.5);
        }
        .glass-btn:active { transform: translateY(0); }
        .social-btn {
          background: rgba(255,255,255,0.1);
          border: 1px solid rgba(255,255,255,0.2);
          backdrop-filter: blur(10px);
          transition: all 0.3s ease;
          color: white;
        }
        .social-btn:hover {
          background: rgba(255,255,255,0.2);
          border-color: rgba(255,255,255,0.4);
          transform: translateY(-2px);
        }
        .tab-indicator {
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          background: rgba(255,255,255,0.2);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255,255,255,0.3);
        }
        .form-slide { animation: slideTab 0.35s ease forwards; }
        .particle { animation: floatParticle var(--dur) ease-in-out infinite; animation-delay: var(--delay); }
        .orb-1 { animation: orb1 12s ease-in-out infinite; }
        .orb-2 { animation: orb2 15s ease-in-out infinite; }
        .orb-3 { animation: orb3 10s ease-in-out infinite; }
        .brand-shimmer {
          background: linear-gradient(90deg, #fff, #86efac, #fff, #4ade80, #fff);
          background-size: 300% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: shimmerGold 4s linear infinite;
        }
        .icon-anim { animation: iconBounce 3s ease-in-out infinite; }
        .spin { animation: spin 1s linear infinite; }
        .label-white { color: rgba(255,255,255,0.85); font-size: 0.8rem; font-weight: 600; display: block; margin-bottom: 6px; }
        .link-green { color: #86efac; font-weight: 700; cursor: pointer; }
        .link-green:hover { text-decoration: underline; }
        .divider-line {
          flex: 1;
          height: 1px;
          background: rgba(255,255,255,0.15);
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginMsg(null);
    setLoginLoading(true);
    try {
      const res = await fetch(API_BASE + "/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginData.email, password: loginData.password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Login failed");
      if (loginData.remember) localStorage.setItem("token", data.token);
      else sessionStorage.setItem("token", data.token);
      setLoginMsg({ type: "success", text: "Welcome back! Redirecting..." });
      setTimeout(() => navigate("/home"), 1500);
    } catch (err) {
      setLoginMsg({ type: "error", text: err.message });
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegMsg(null);
    if (!regData.agree) {
      setRegMsg({ type: "error", text: "Please agree to Terms of Service." });
      return;
    }
    setRegLoading(true);
    try {
      const res = await fetch(API_BASE + "/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: regData.name, email: regData.email, phone: regData.phone, password: regData.password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Registration failed");
      setRegMsg({ type: "success", text: "Account created! Redirecting to login..." });
      setRegData({ name: "", email: "", phone: "", password: "", agree: false });
      setTimeout(() => { setActiveTab("login"); setRegMsg(null); }, 2000);
    } catch (err) {
      setRegMsg({ type: "error", text: err.message });
    } finally {
      setRegLoading(false);
    }
  };

  const EyeIcon = ({ open }) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      {open ? (
        <>
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="rgba(255,255,255,0.6)" strokeWidth="2" />
          <circle cx="12" cy="12" r="3" stroke="rgba(255,255,255,0.6)" strokeWidth="2" />
        </>
      ) : (
        <>
          <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" stroke="rgba(255,255,255,0.6)" strokeWidth="2" strokeLinecap="round" />
          <line x1="1" y1="1" x2="23" y2="23" stroke="rgba(255,255,255,0.6)" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
    </svg>
  );

  return (
    <div
      className="glass-auth min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: "linear-gradient(135deg, #052e16 0%, #14532d 25%, #166534 50%, #15803d 75%, #052e16 100%)" }}
    >
      {/* Animated orbs */}
      <div className="orb-1 absolute top-[-10%] left-[-5%] w-96 h-96 rounded-full" style={{ background: "radial-gradient(circle, rgba(34,197,94,0.35), transparent 70%)" }} />
      <div className="orb-2 absolute bottom-[-15%] right-[-5%] w-[500px] h-[500px] rounded-full" style={{ background: "radial-gradient(circle, rgba(21,128,61,0.4), transparent 70%)" }} />
      <div className="orb-3 absolute top-[40%] right-[20%] w-72 h-72 rounded-full" style={{ background: "radial-gradient(circle, rgba(74,222,128,0.2), transparent 70%)" }} />

      {/* Floating particles */}
      {particles.map((p) => (
        <div
          key={p.id}
          className="particle absolute rounded-full"
          style={{
            width: p.size,
            height: p.size,
            left: p.x + "%",
            top: p.y + "%",
            opacity: p.opacity,
            background: "rgba(134,239,172,0.3)",
            "--dur": p.duration + "s",
            "--delay": p.delay + "s",
            border: "1px solid rgba(134,239,172,0.2)",
          }}
        />
      ))}

      {/* Grid overlay */}
      <div
        className="absolute inset-0 opacity-5"
        style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)", backgroundSize: "50px 50px" }}
      />

      {/* Back button */}
      <button
        onClick={() => navigate("/")}
        className="absolute top-6 left-6 z-50 flex items-center gap-2 px-4 py-2 rounded-full social-btn text-sm font-semibold"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
          <path d="M19 12H5M5 12l7-7M5 12l7 7" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Back
      </button>

      {/* Brand top center */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 z-50">
        <span className="brand-shimmer text-2xl font-black tracking-tight">ExploreAura</span>
      </div>

      {/* Main glass card */}
      <div className="glass-card rounded-3xl w-full max-w-sm mx-4 relative z-10 mt-8">

        {/* Animated icon top */}
        <div className="flex justify-center pt-8 pb-2">
          <div
            className="icon-anim w-16 h-16 rounded-2xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, rgba(34,197,94,0.3), rgba(74,222,128,0.2))", border: "1px solid rgba(134,239,172,0.4)" }}
          >
            {activeTab === "login" ? (
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M10 17l5-5-5-5M15 12H3" stroke="#86efac" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M12 3a4 4 0 110 8 4 4 0 010-8zM19 8v6M22 11h-6" stroke="#86efac" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        </div>

        {/* Heading */}
        <div className="text-center px-8 mb-4">
          <h2 className="text-white text-2xl font-black">
            {activeTab === "login" ? "Welcome back" : "Join us today"}
          </h2>
          <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.82rem", marginTop: "4px" }}>
            {activeTab === "login" ? "Sign in to your account" : "Create your free account"}
          </p>
        </div>

        {/* Tab switcher */}
        <div className="relative mx-6 mb-5 rounded-2xl p-1" style={{ background: "rgba(0,0,0,0.2)" }}>
          <div
            className="tab-indicator absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-xl"
            style={{ left: activeTab === "login" ? "4px" : "calc(50%)" }}
          />
          {["login", "signup"].map((tab) => {
            const isActive = tab === activeTab;
            return (
              <button
                key={tab}
                onClick={() => { setActiveTab(tab); setLoginMsg(null); setRegMsg(null); }}
                className="relative z-10 w-1/2 py-2.5 text-sm font-bold transition-colors"
                style={{ color: isActive ? "white" : "rgba(255,255,255,0.4)" }}
              >
                {tab === "login" ? "Login" : "Sign Up"}
              </button>
            );
          })}
        </div>

        <div className="px-6 pb-7">

          {/* Alert */}
          {(activeTab === "login" ? loginMsg : regMsg) && (
            <div
              className="flex items-center gap-2 text-xs px-3 py-2.5 rounded-xl mb-4"
              style={{
                background: (activeTab === "login" ? loginMsg : regMsg).type === "success" ? "rgba(34,197,94,0.2)" : "rgba(239,68,68,0.2)",
                border: "1px solid " + ((activeTab === "login" ? loginMsg : regMsg).type === "success" ? "rgba(34,197,94,0.4)" : "rgba(239,68,68,0.4)"),
                color: (activeTab === "login" ? loginMsg : regMsg).type === "success" ? "#86efac" : "#fca5a5",
              }}
            >
              <span>{(activeTab === "login" ? loginMsg : regMsg).type === "success" ? "✓" : "✕"}</span>
              <span>{(activeTab === "login" ? loginMsg : regMsg).text}</span>
            </div>
          )}

          {/* Social buttons */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            <button className="social-btn flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold">
              <svg width="16" height="16" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              Google
            </button>
            <button className="social-btn flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="#1877F2">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
              Facebook
            </button>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-5">
            <div className="divider-line" />
            <span style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.72rem", fontWeight: 600, whiteSpace: "nowrap" }}>OR CONTINUE WITH</span>
            <div className="divider-line" />
          </div>

          {/* LOGIN FORM */}
          {activeTab === "login" && (
            <form onSubmit={handleLogin} className="form-slide">
              <div className="mb-3">
                <label className="label-white">Email</label>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
                      <polyline points="22,6 12,13 2,6" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
                    </svg>
                  </div>
                  <input
                    type="email"
                    required
                    value={loginData.email}
                    onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                    placeholder="you@example.com"
                    className="glass-input w-full rounded-xl pl-9 pr-4 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="label-white">Password</label>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <rect x="3" y="11" width="18" height="11" rx="2" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
                      <path d="M7 11V7a5 5 0 0110 0v4" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
                    </svg>
                  </div>
                  <input
                    type={showLoginPass ? "text" : "password"}
                    required
                    value={loginData.password}
                    onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                    placeholder="••••••••"
                    className="glass-input w-full rounded-xl pl-9 pr-10 py-2.5 text-sm"
                  />
                  <button type="button" onClick={() => setShowLoginPass(!showLoginPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2">
                    <EyeIcon open={showLoginPass} />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between mb-5">
                <label className="flex items-center gap-2 cursor-pointer" style={{ color: "rgba(255,255,255,0.55)", fontSize: "0.78rem" }}>
                  <input
                    type="checkbox"
                    checked={loginData.remember}
                    onChange={(e) => setLoginData({ ...loginData, remember: e.target.checked })}
                    className="w-3.5 h-3.5 accent-green-400"
                  />
                  Remember me
                </label>
                <a href="#" style={{ color: "#86efac", fontSize: "0.78rem", fontWeight: 600 }}>Forgot password?</a>
              </div>

              <button
                type="submit"
                disabled={loginLoading}
                className="glass-btn w-full text-white font-black py-3 rounded-xl text-sm disabled:opacity-50"
              >
                {loginLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="spin" width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" strokeWidth="3" />
                      <path d="M12 2a10 10 0 0110 10" stroke="white" strokeWidth="3" strokeLinecap="round" />
                    </svg>
                    Signing in...
                  </span>
                ) : "Sign In →"}
              </button>

              <p className="text-center mt-4" style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.78rem" }}>
                No account?{" "}
                <span className="link-green" onClick={() => setActiveTab("signup")}>Create one free</span>
              </p>
            </form>
          )}

          {/* SIGNUP FORM */}
          {activeTab === "signup" && (
            <form onSubmit={handleRegister} className="form-slide">
              <div className="mb-3">
                <label className="label-white">Full Name</label>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" stroke="rgba(255,255,255,0.4)" strokeWidth="2" strokeLinecap="round" />
                      <circle cx="12" cy="7" r="4" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    required
                    value={regData.name}
                    onChange={(e) => setRegData({ ...regData, name: e.target.value })}
                    placeholder="John Doe"
                    className="glass-input w-full rounded-xl pl-9 pr-4 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="label-white">Email</label>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
                      <polyline points="22,6 12,13 2,6" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
                    </svg>
                  </div>
                  <input
                    type="email"
                    required
                    value={regData.email}
                    onChange={(e) => setRegData({ ...regData, email: e.target.value })}
                    placeholder="you@example.com"
                    className="glass-input w-full rounded-xl pl-9 pr-4 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="label-white">
                  Phone <span style={{ color: "rgba(255,255,255,0.3)", fontWeight: 400 }}>(optional)</span>
                </label>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.22 1.18 2 2 0 012.22 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.09a16 16 0 006 6l.65-.65a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92v2z" stroke="rgba(255,255,255,0.4)" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  </div>
                  <input
                    type="tel"
                    value={regData.phone}
                    onChange={(e) => setRegData({ ...regData, phone: e.target.value })}
                    placeholder="+250 7XX XXX XXX"
                    className="glass-input w-full rounded-xl pl-9 pr-4 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="label-white">Password</label>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <rect x="3" y="11" width="18" height="11" rx="2" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
                      <path d="M7 11V7a5 5 0 0110 0v4" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
                    </svg>
                  </div>
                  <input
                    type={showRegPass ? "text" : "password"}
                    required
                    value={regData.password}
                    onChange={(e) => setRegData({ ...regData, password: e.target.value })}
                    placeholder="••••••••"
                    className="glass-input w-full rounded-xl pl-9 pr-10 py-2.5 text-sm"
                  />
                  <button type="button" onClick={() => setShowRegPass(!showRegPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2">
                    <EyeIcon open={showRegPass} />
                  </button>
                </div>
              </div>

              <div className="flex items-start gap-2.5 mb-5">
                <input
                  type="checkbox"
                  checked={regData.agree}
                  onChange={(e) => setRegData({ ...regData, agree: e.target.checked })}
                  className="w-3.5 h-3.5 mt-0.5 accent-green-400 flex-shrink-0"
                />
                <span style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.75rem" }}>
                  I agree to the{" "}
                  <a href="#" style={{ color: "#86efac", fontWeight: 700 }}>Terms of Service</a>
                  {" "}and{" "}
                  <a href="#" style={{ color: "#86efac", fontWeight: 700 }}>Privacy Policy</a>
                </span>
              </div>

              <button
                type="submit"
                disabled={regLoading}
                className="glass-btn w-full text-white font-black py-3 rounded-xl text-sm disabled:opacity-50"
              >
                {regLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="spin" width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" strokeWidth="3" />
                      <path d="M12 2a10 10 0 0110 10" stroke="white" strokeWidth="3" strokeLinecap="round" />
                    </svg>
                    Creating account...
                  </span>
                ) : "Create Account →"}
              </button>

              <p className="text-center mt-4" style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.78rem" }}>
                Already have an account?{" "}
                <span className="link-green" onClick={() => setActiveTab("login")}>Sign in</span>
              </p>
            </form>
          )}
        </div>
      </div>

      {/* Footer */}
      <p className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10" style={{ color: "rgba(255,255,255,0.25)", fontSize: "0.7rem" }}>
        © 2025 ExploreAura · All rights reserved
      </p>
    </div>
  );
}