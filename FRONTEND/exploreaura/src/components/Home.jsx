import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const API_BASE = "http://localhost:5000/api";

const NAV_LINKS = ["Home", "Jobs", "Marketplace", "Places", "Skills", "Events"];
const CATEGORIES = ["All", "Jobs", "Marketplace", "Places", "Skills", "Events"];
const ANIMATED_WORDS = ["Jobs", "Marketplace", "Places", "Skills", "Events"];

function useAnimatedWord(words, interval) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const timer = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIndex((i) => (i + 1) % words.length);
        setVisible(true);
      }, 400);
    }, interval || 2200);
    return () => clearInterval(timer);
  }, []);
  return { word: words[index], visible };
}

function Navbar({ onGetStarted, dark, toggleDark }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const navBg = dark
    ? scrolled ? "fixed top-0 left-0 right-0 z-50 bg-gray-900 shadow-md transition-all duration-300" : "fixed top-0 left-0 right-0 z-50 bg-gray-900 transition-all duration-300"
    : scrolled ? "fixed top-0 left-0 right-0 z-50 bg-white shadow-md transition-all duration-300" : "fixed top-0 left-0 right-0 z-50 bg-white transition-all duration-300";

  return (
    <nav className={navBg}>
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <span className="text-2xl font-extrabold text-green-600 tracking-tight">ExploreAura</span>

        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => {
            const isActive = link === "Home";
            const base = "text-sm font-medium transition-colors";
            const active = isActive
              ? " text-green-600 border-b-2 border-green-600 pb-0.5"
              : dark
              ? " text-gray-300 hover:text-green-400"
              : " text-gray-700 hover:text-green-600";
            return (
              <a key={link} href="#" className={base + active}>
                {link}
              </a>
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
                <path d="M21 12.79A9 9 0 1111.21 3a7 7 0 009.79 9.79z" fill="#1e3a5f" stroke="#1e3a5f" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>

          <button
            onClick={onGetStarted}
            className="bg-green-500 hover:bg-green-600 text-white font-semibold px-5 py-2 rounded-full text-sm transition-all shadow-md"
          >
            Get Started
          </button>
        </div>
      </div>
    </nav>
  );
}

function Hero({ onGetStarted }) {
  const { word, visible } = useAnimatedWord(ANIMATED_WORDS, 2000);

  useEffect(() => {
    const styleId = "hero-anim-style";
    if (!document.getElementById(styleId)) {
      const style = document.createElement("style");
      style.id = styleId;
      style.innerHTML = `
        @keyframes floatUp {
          0%   { transform: translateY(0px); }
          50%  { transform: translateY(-10px); }
          100% { transform: translateY(0px); }
        }
        @keyframes fadeSlideIn {
          0%   { opacity: 0; transform: translateY(20px) scale(0.95); }
          100% { opacity: 1; transform: translateY(0px) scale(1); }
        }
        @keyframes pulseGlow {
          0%, 100% { box-shadow: 0 0 0px rgba(255,255,255,0.3); }
          50%       { box-shadow: 0 0 20px rgba(255,255,255,0.6); }
        }
        @keyframes shimmer {
          0%   { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        .hero-title {
          animation: fadeSlideIn 0.8s ease forwards;
        }
        .hero-subtitle {
          animation: fadeSlideIn 0.8s ease 0.2s forwards;
          opacity: 0;
        }
        .hero-btn {
          animation: fadeSlideIn 0.8s ease 0.4s forwards;
          opacity: 0;
        }
        .word-pill {
          animation: pulseGlow 2s ease-in-out infinite;
        }
        .float-blob {
          animation: floatUp 4s ease-in-out infinite;
        }
        .float-blob-2 {
          animation: floatUp 5s ease-in-out infinite reverse;
        }
        .shimmer-text {
          background: linear-gradient(90deg, #fde68a, #fbbf24, #f97316, #fbbf24, #fde68a);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: shimmer 3s linear infinite;
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  const wordStyle = {
    opacity: visible ? 1 : 0,
    transform: visible ? "translateY(0px) scale(1)" : "translateY(-12px) scale(0.85)",
    transition: "opacity 0.4s ease, transform 0.4s ease",
    display: "inline-block",
    minWidth: "140px",
    textAlign: "center",
    fontWeight: "800",
    color: "white",
    padding: "4px 20px",
    borderRadius: "9999px",
    background: "rgba(255,255,255,0.2)",
    backdropFilter: "blur(8px)",
    border: "1px solid rgba(255,255,255,0.3)",
    fontSize: "1.2rem",
  };

  return (
    <section
      className="relative min-h-[500px] flex items-center justify-center overflow-hidden"
      style={{ background: "linear-gradient(135deg, #14532d 0%, #16a34a 40%, #22c55e 70%, #4ade80 100%)" }}
    >
      <div
        className="float-blob absolute top-0 left-0 w-80 h-80 rounded-full opacity-25"
        style={{ background: "radial-gradient(circle, #86efac, transparent)", transform: "translate(-30%, -30%)" }}
      />
      <div
        className="float-blob-2 absolute bottom-0 right-0 w-96 h-96 rounded-full opacity-25"
        style={{ background: "radial-gradient(circle, #bbf7d0, transparent)", transform: "translate(30%, 30%)" }}
      />
      <div
        className="float-blob absolute top-1/2 left-1/4 w-48 h-48 rounded-full opacity-10"
        style={{ background: "radial-gradient(circle, white, transparent)" }}
      />
      <div
        className="absolute inset-0 opacity-10"
        style={{ backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)", backgroundSize: "28px 28px" }}
      />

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
          Your one-stop hub for jobs, marketplace, places, skills, and events.
          <br className="hidden md:block" />
          Connect with your community today.
        </p>

        <button
          onClick={onGetStarted}
          className="hero-btn bg-white text-green-700 font-bold px-12 py-4 rounded-full text-base shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-200"
        >
          Get Started
        </button>
      </div>
    </section>
  );
}

function SearchBar({ query, setQuery, dark }) {
  const wrapClass = dark ? "bg-gray-800 py-8 px-6" : "bg-gray-50 py-8 px-6";
  const inputClass = dark
    ? "flex-1 border border-gray-600 rounded-full px-5 py-3 text-sm outline-none bg-gray-700 text-white placeholder-gray-400 shadow-sm transition"
    : "flex-1 border border-gray-200 rounded-full px-5 py-3 text-sm outline-none bg-white text-gray-800 shadow-sm transition";

  return (
    <div className={wrapClass}>
      <div className="max-w-3xl mx-auto flex gap-3">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search items by title, description, or category..."
          className={inputClass}
        />
        <button className="bg-green-600 hover:bg-green-700 text-white font-semibold px-7 py-3 rounded-full text-sm transition-all shadow-md">
          Search
        </button>
      </div>
    </div>
  );
}

function CategoryFilter({ active, setActive, dark }) {
  const wrapClass = dark
    ? "flex flex-wrap justify-center gap-3 px-6 pb-8 bg-gray-800"
    : "flex flex-wrap justify-center gap-3 px-6 pb-8 bg-gray-50";

  return (
    <div className={wrapClass}>
      {CATEGORIES.map((cat) => {
        const isActive = cat === active;
        const btnClass = isActive
          ? "px-5 py-2 rounded-full text-sm font-semibold border bg-green-600 text-white border-green-600 shadow-md transition-all"
          : dark
          ? "px-5 py-2 rounded-full text-sm font-semibold border bg-gray-700 text-gray-300 border-gray-600 hover:border-green-400 hover:text-green-400 transition-all"
          : "px-5 py-2 rounded-full text-sm font-semibold border bg-white text-gray-600 border-gray-300 hover:border-green-400 hover:text-green-600 transition-all";
        return (
          <button key={cat} onClick={() => setActive(cat)} className={btnClass}>
            {cat}
          </button>
        );
      })}
    </div>
  );
}

// ✅ onGetStarted added as prop
function ListingCard({ item, dark, onGetStarted }) {
  const typeColors = {
    job: "bg-blue-50 text-blue-600",
    item: "bg-yellow-50 text-yellow-600",
    place: "bg-purple-50 text-purple-600",
    service: "bg-pink-50 text-pink-600",
    event: "bg-orange-50 text-orange-600",
  };
  const typeColorsDark = {
    job: "bg-blue-900 text-blue-300",
    item: "bg-yellow-900 text-yellow-300",
    place: "bg-purple-900 text-purple-300",
    service: "bg-pink-900 text-pink-300",
    event: "bg-orange-900 text-orange-300",
  };

  const btnLabel = {
    job: "Apply Now",
    item: "Buy Now",
    place: "View Details",
    service: "View Details",
    event: "RSVP Now",
  };

  const title = item.title || item.name;
  const rawImg = item.images && item.images[0] ? item.images[0] : null;
const img = rawImg ? (rawImg.startsWith("http") ? rawImg : "http://localhost:5000" + rawImg) : null;
  const colors = dark ? typeColorsDark : typeColors;
  const badgeClass = "text-xs font-semibold px-2.5 py-1 rounded-full capitalize " + (colors[item._type] || "bg-gray-100 text-gray-500");
  const price = item.price ? "$" + item.price : item.pay ? "$" + item.pay : null;

  const cardClass = dark
    ? "bg-gray-800 rounded-2xl shadow-sm hover:shadow-md border border-gray-700 p-5 flex flex-col gap-3 transition-all duration-200 hover:-translate-y-0.5"
    : "bg-white rounded-2xl shadow-sm hover:shadow-md border border-gray-100 p-5 flex flex-col gap-3 transition-all duration-200 hover:-translate-y-0.5";

  const titleClass = dark ? "font-bold text-green-400 text-base leading-snug" : "font-bold text-green-600 text-base leading-snug";
  const descClass = dark ? "text-gray-400 text-sm leading-relaxed line-clamp-2" : "text-gray-500 text-sm leading-relaxed line-clamp-2";
  const locClass = dark ? "text-sm text-gray-400" : "text-sm text-gray-600";
  const imgBg = dark
    ? "h-36 bg-gray-700 rounded-xl overflow-hidden flex items-center justify-center"
    : "h-36 bg-gray-100 rounded-xl overflow-hidden flex items-center justify-center";

  return (
    <div className={cardClass}>
      <div className={imgBg}>
        {img ? (
          <img src={img} alt={title} className="w-full h-full object-cover" />
        ) : (
          <span className="text-gray-400 text-xs text-center px-2">{title}</span>
        )}
      </div>

      <div className="flex items-center justify-between">
        <span className={badgeClass}>{item._type}</span>
        {price && <span className="text-xs font-bold text-green-500">{price}</span>}
      </div>

      <h3 className={titleClass}>{title}</h3>
      <p className={descClass}>{item.description}</p>

      {item.location && (
        <p className={locClass}>
          <span className="font-semibold">Location:</span> {item.location}
        </p>
      )}

      {/* ✅ onClick now works — sends unauthenticated user to /auth */}
      <button
        onClick={onGetStarted}
        className="mt-auto bg-green-600 hover:bg-green-700 text-white font-semibold py-2.5 rounded-full text-sm transition-all shadow-sm"
      >
        {btnLabel[item._type] || "View"}
      </button>
    </div>
  );
}

function SkeletonCard({ dark }) {
  const cardClass = dark
    ? "bg-gray-800 rounded-2xl p-5 animate-pulse border border-gray-700"
    : "bg-white rounded-2xl p-5 animate-pulse border border-gray-100";
  const blockClass = dark ? "bg-gray-700 rounded" : "bg-gray-200 rounded";
  return (
    <div className={cardClass}>
      <div className={blockClass + " h-36 mb-4"} />
      <div className={blockClass + " h-4 w-1/3 mb-3"} />
      <div className={blockClass + " h-5 w-2/3 mb-2"} />
      <div className={blockClass + " h-4 w-full mb-2"} />
      <div className={blockClass + " h-4 w-3/4"} />
    </div>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [allListings, setAllListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dark, setDark] = useState(false);

  const toggleDark = () => setDark((d) => !d);
  const handleGetStarted = () => navigate("/auth");

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      setError(null);
      try {
        const [jobs, items, places, events, services] = await Promise.all([
          fetch(API_BASE + "/jobs").then((r) => r.json()),
          fetch(API_BASE + "/items").then((r) => r.json()),
          fetch(API_BASE + "/places").then((r) => r.json()),
          fetch(API_BASE + "/events").then((r) => r.json()),
          fetch(API_BASE + "/services").then((r) => r.json()),
        ]);
        const tagged = [
          ...(Array.isArray(jobs) ? jobs : []).map((j) => ({ ...j, _type: "job" })),
          ...(Array.isArray(items) ? items : []).map((i) => ({ ...i, _type: "item" })),
          ...(Array.isArray(places) ? places : []).map((p) => ({ ...p, _type: "place" })),
          ...(Array.isArray(events) ? events : []).map((e) => ({ ...e, _type: "event" })),
          ...(Array.isArray(services) ? services : []).map((s) => ({ ...s, _type: "service" })),
        ];
        setAllListings(tagged);
      } catch (err) {
        setError("Failed to load listings. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const filtered = allListings.filter((item) => {
    const matchCat =
      activeCategory === "All" ||
      (activeCategory === "Jobs" && item._type === "job") ||
      (activeCategory === "Marketplace" && item._type === "item") ||
      (activeCategory === "Places" && item._type === "place") ||
      (activeCategory === "Events" && item._type === "event") ||
      (activeCategory === "Skills" && item._type === "service");

    const title = (item.title || item.name || "").toLowerCase();
    const desc = (item.description || "").toLowerCase();
    const cat = (item.category || "").toLowerCase();
    const q = query.toLowerCase();
    const matchQuery = !q || title.includes(q) || desc.includes(q) || cat.includes(q);

    return matchCat && matchQuery;
  });

  const pageClass = dark ? "min-h-screen bg-gray-900" : "min-h-screen bg-gray-50";
  const mainBg = dark ? "bg-gray-900" : "bg-gray-50";

  return (
    <div className={pageClass}>
      <Navbar onGetStarted={handleGetStarted} dark={dark} toggleDark={toggleDark} />

      <div className="pt-16">
        <Hero onGetStarted={handleGetStarted} />
        <SearchBar query={query} setQuery={setQuery} dark={dark} />
        <CategoryFilter active={activeCategory} setActive={setActiveCategory} dark={dark} />

        <main className={"max-w-7xl mx-auto px-6 pb-16 " + mainBg}>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <SkeletonCard key={i} dark={dark} />
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-20 text-red-400 text-base">{error}</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 text-gray-400 text-lg">No listings found.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((item) => (
                // ✅ onGetStarted passed to every card
                <ListingCard
                  key={item._type + "-" + item._id}
                  item={item}
                  dark={dark}
                  onGetStarted={handleGetStarted}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      <button className="fixed bottom-6 right-6 w-14 h-14 bg-green-500 hover:bg-green-600 rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-110 z-40">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path
            d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="white"
            fillOpacity="0.3"
          />
        </svg>
      </button>
    </div>
  );
}