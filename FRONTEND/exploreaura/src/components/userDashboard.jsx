import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const API_BASE = "http://localhost:5000/api";
const NAV_LINKS = [
  { label: "Home",        path: "/" },
  { label: "Jobs",        path: "/jobs" },
  { label: "Marketplace", path: "/marketplace" },
  { label: "Places",      path: "/places" },
  { label: "Skills",      path: "/skills" },
  { label: "Events",      path: "/events" },
];
const SECTIONS = ["All", "Jobs", "Marketplace", "Places", "Skills", "Events", "My Activity"];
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
function getToken() { return localStorage.getItem("token") || sessionStorage.getItem("token"); }
function authHeaders() { return { "Content-Type": "application/json", Authorization: "Bearer " + getToken() }; }

function Navbar({ dark, toggleDark, user, onLogout }) {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifs, setShowNotifs] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    if (!user) return;
    const fetchNotifs = async () => {
      try {
        const res = await fetch(`${API_BASE}/notifications`, { headers: authHeaders() });
        const data = await res.json();
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
      } catch {}
    };
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 30000); // poll every 30s
    return () => clearInterval(interval);
  }, [user]);

  const markAllRead = async () => {
    try {
      await fetch(`${API_BASE}/notifications/read-all`, { method: "PATCH", headers: authHeaders() });
      setUnreadCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch {}
  };

  const typeIcon = { job_application: "💼", application_status: "📋", service_request: "🛠️", item_interest: "🛒", review: "⭐" };

  const navBg = dark
    ? (scrolled ? "fixed top-0 left-0 right-0 z-50 bg-gray-900 shadow-md transition-all duration-300" : "fixed top-0 left-0 right-0 z-50 bg-gray-900 transition-all duration-300")
    : (scrolled ? "fixed top-0 left-0 right-0 z-50 bg-white shadow-md transition-all duration-300" : "fixed top-0 left-0 right-0 z-50 bg-white transition-all duration-300");

  return (
    <nav className={navBg}>
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <span className="text-2xl font-extrabold text-green-600 tracking-tight cursor-pointer" onClick={() => navigate("/")}>ExploreAura</span>
        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <span key={link.label} onClick={() => navigate(link.path)}
              className={"text-sm font-medium transition-colors cursor-pointer " + (dark ? "text-gray-300 hover:text-green-400" : "text-gray-700 hover:text-green-600")}>
              {link.label}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-3">
          {/* Dark mode toggle */}
          <button onClick={toggleDark}
            className={"w-9 h-9 rounded-full border flex items-center justify-center transition-all flex-shrink-0 " + (dark ? "border-gray-600 bg-gray-800 hover:bg-gray-700" : "border-gray-200 bg-gray-50 hover:bg-gray-100")}>
            {dark ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="5" fill="#fbbf24" /><path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" /></svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M21 12.79A9 9 0 1111.21 3a7 7 0 009.79 9.79z" fill="#374151" stroke="#374151" strokeWidth="1.5" strokeLinecap="round" /></svg>
            )}
          </button>

          {/* Notification Bell */}
          {user && (
            <div className="relative flex-shrink-0">
              <button onClick={() => { setShowNotifs(!showNotifs); if (!showNotifs && unreadCount > 0) markAllRead(); }}
                className={"w-9 h-9 rounded-full border flex items-center justify-center transition-all relative " + (dark ? "border-gray-600 bg-gray-800 hover:bg-gray-700" : "border-gray-200 bg-gray-50 hover:bg-gray-100")}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={dark ? "stroke-gray-300" : "stroke-gray-600"} />
                  <path d="M13.73 21a2 2 0 01-3.46 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={dark ? "stroke-gray-300" : "stroke-gray-600"} />
                </svg>
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs font-black rounded-full flex items-center justify-center leading-none">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {/* Dropdown */}
              {showNotifs && (
                <div className={"absolute right-0 top-12 w-80 rounded-2xl shadow-2xl border overflow-hidden z-50 " + (dark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-100")}>
                  <div className={"flex items-center justify-between px-4 py-3 border-b " + (dark ? "border-gray-700" : "border-gray-100")}>
                    <p className={"text-sm font-black " + (dark ? "text-white" : "text-gray-900")}>🔔 Notifications</p>
                    <button onClick={() => setShowNotifs(false)} className={"text-xs font-bold " + (dark ? "text-gray-400 hover:text-gray-200" : "text-gray-400 hover:text-gray-600")}>✕</button>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className={"text-sm text-center py-8 " + (dark ? "text-gray-500" : "text-gray-400")}>No notifications yet</p>
                    ) : (
                      notifications.map((n, i) => (
                        <div key={i} className={"px-4 py-3 border-b transition " + (dark ? "border-gray-700 " + (!n.read ? "bg-gray-700" : "") : "border-gray-50 " + (!n.read ? "bg-green-50" : ""))}>
                          <div className="flex items-start gap-3">
                            <span className="text-lg flex-shrink-0">{typeIcon[n.type] || "🔔"}</span>
                            <div className="flex-1 min-w-0">
                              <p className={"text-xs font-bold " + (dark ? "text-white" : "text-gray-900")}>{n.title}</p>
                              <p className={"text-xs mt-0.5 " + (dark ? "text-gray-400" : "text-gray-500")}>{n.message}</p>
                              <p className={"text-xs mt-1 " + (dark ? "text-gray-600" : "text-gray-400")}>{new Date(n.createdAt).toLocaleDateString()}</p>
                            </div>
                            {!n.read && <div className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0 mt-1" />}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {user ? (
            <div className={"flex items-center gap-0 rounded-full border overflow-hidden flex-shrink-0 " + (dark ? "border-gray-600 bg-gray-800" : "border-gray-200 bg-gray-50")}>
              <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center text-white text-sm font-black flex-shrink-0 ml-1">
                {(user.name || "U").charAt(0).toUpperCase()}
              </div>
              <span className={"text-sm font-semibold px-3 hidden sm:block " + (dark ? "text-gray-200" : "text-gray-700")}>{user.name}</span>
              <div className={"hidden sm:block w-px h-5 " + (dark ? "bg-gray-600" : "bg-gray-300")} />
              <button onClick={onLogout}
                className={"flex items-center gap-1.5 px-3 py-2 text-xs font-bold transition-colors " + (dark ? "text-red-400 hover:text-red-300 hover:bg-gray-700" : "text-red-500 hover:text-red-600 hover:bg-red-50")}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                  <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <button onClick={() => navigate("/auth")} className="bg-green-500 hover:bg-green-600 text-white font-semibold px-5 py-2 rounded-full text-sm transition-all shadow-md flex-shrink-0">
              Get Started
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}

function Hero({ section, dark }) {
  const heroContent = {
    All:           { title: "My Dashboard",        sub: "Manage all your posts — jobs, items, places, skills and events." },
    Jobs:          { title: "My Job Posts",         sub: "View, edit and manage all the job offers you've posted." },
    Marketplace:   { title: "My Marketplace Items", sub: "View, edit and manage all items you've listed for sale." },
    Places:        { title: "My Places",            sub: "View, edit and manage all places you've shared." },
    Skills:        { title: "My Skills & Services", sub: "View, edit and manage all services you've posted." },
    Events:        { title: "My Events",            sub: "View, edit and manage all events you've created." },
    "My Activity": { title: "My Activity",          sub: "Track your job applications, service requests and saved places." },
  };
  const h = heroContent[section] || heroContent["All"];
  return (
    <section className="relative min-h-[280px] flex items-center justify-center overflow-hidden"
      style={{ background: "linear-gradient(135deg,#14532d 0%,#16a34a 40%,#22c55e 70%,#4ade80 100%)" }}>
      <div className="absolute top-0 left-0 w-80 h-80 rounded-full opacity-20" style={{ background: "radial-gradient(circle,#86efac,transparent)", transform: "translate(-30%,-30%)" }} />
      <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full opacity-20" style={{ background: "radial-gradient(circle,#bbf7d0,transparent)", transform: "translate(30%,30%)" }} />
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 2px 2px,white 1px,transparent 0)", backgroundSize: "28px 28px" }} />
      <div className="relative z-10 text-center px-6 max-w-2xl">
        <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-3 leading-tight">{h.title}</h1>
        <p className="text-white text-base md:text-lg leading-relaxed" style={{ opacity: 0.85 }}>{h.sub}</p>
      </div>
    </section>
  );
}

function Modal({ title, onClose, children, dark, wide }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }}>
      <div className={"rounded-2xl shadow-2xl w-full p-6 relative max-h-[90vh] overflow-y-auto " + (wide ? "max-w-2xl " : "max-w-lg ") + (dark ? "bg-gray-800 border border-gray-700" : "bg-white")}>
        <button onClick={onClose} className={"absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center transition " + (dark ? "text-gray-400 hover:bg-gray-700" : "text-gray-500 hover:bg-gray-100")}>X</button>
        <h3 className={"text-lg font-black mb-5 " + (dark ? "text-white" : "text-gray-900")}>{title}</h3>
        {children}
      </div>
    </div>
  );
}

// PostForm with image upload support for both Add and Edit
function PostForm({ type, initial, onSave, onCancel, dark, loading }) {
  const defaults = { title: "", name: "", description: "", location: "", category: "", price: "", pay: "", date: "", cost: "", contactEmail: "", requiredFields: [] };
  const [form, setForm]         = useState(initial ? { ...defaults, ...initial } : defaults);
  const [images, setImages]     = useState([]);
  const [previews, setPreviews] = useState([]);
  const existingImages          = initial?.images || [];

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files).slice(0, 5);
    setImages(files);
    setPreviews(files.map((f) => URL.createObjectURL(f)));
  };
  const removePreview = (idx) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
    setPreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  const inputClass = dark
    ? "w-full border border-gray-600 rounded-xl px-4 py-2.5 text-sm bg-gray-700 text-white placeholder-gray-400 outline-none focus:border-green-500 transition"
    : "w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-gray-50 text-gray-800 outline-none focus:border-green-500 transition";
  const labelClass = "block text-xs font-bold mb-1.5 " + (dark ? "text-gray-300" : "text-gray-600");

  const fieldMap = {
    job: ["title","description","location","pay","date","category","contactEmail","requiredFields"],
    item: ["name","description","location","price","category","contactPhone","contactWhatsApp","contactEmail"],
    place:   ["name","description","location","category"],
   event: ["title","description","location","date","category","isPaid","ticketPrice","paymentInfo"],
   service: ["title","description","location","price","category","contactPhone","contactWhatsApp","contactEmail"],
  };
 const labels = { title:"Title", name:"Name", description:"Description", location:"Location", category:"Category", price:"Price (RWF)", pay:"Pay ($)", date:"Date", cost:"Cost (RWF)", contactEmail:"Contact Email", requiredFields:"Application Fields", contactPhone:"Phone Number", contactWhatsApp:"WhatsApp Number",isPaid: "Is Paid? (true/false)", ticketPrice: "Ticket Price (RWF)", paymentInfo: "Payment Instructions",};

  return (
    <div className="space-y-3">
     {(fieldMap[type] || []).map((f) => (
  <div key={f}>
    <label className={labelClass}>{labels[f]}</label>
    {f === "description" ? (
      <textarea rows={3} value={form[f] || ""} onChange={(e) => set(f, e.target.value)} className={inputClass} placeholder={labels[f]} />
    ) : f === "requiredFields" ? (
      <div className="grid grid-cols-2 gap-2 mt-1">
        {APPLICATION_FIELDS.map((af) => (
          <label key={af.key} className={"flex items-center gap-2 cursor-pointer px-3 py-2 rounded-xl border transition " +
            ((form.requiredFields || []).includes(af.key)
              ? (dark ? "bg-green-900 border-green-600 text-green-300" : "bg-green-50 border-green-400 text-green-700")
              : (dark ? "bg-gray-700 border-gray-600 text-gray-300" : "bg-gray-50 border-gray-200 text-gray-600"))}>
            <input type="checkbox" className="hidden"
              checked={(form.requiredFields || []).includes(af.key)}
              onChange={(e) => set("requiredFields", e.target.checked
                ? [...(form.requiredFields || []), af.key]
                : (form.requiredFields || []).filter((k) => k !== af.key)
              )} />
            <span className="text-xs font-semibold">{(form.requiredFields || []).includes(af.key) ? "✅" : "⬜"} {af.label}</span>
          </label>
        ))}
      </div>
    ) : f === "isPaid" ? (
  <div className="flex gap-3">
    <button type="button"
      onClick={() => set("isPaid", false)}
      className={"flex-1 py-2.5 rounded-xl text-sm font-bold border transition " +
        (!form.isPaid || form.isPaid === "false" ? "bg-green-600 text-white border-green-600" : (dark ? "bg-gray-700 text-gray-300 border-gray-600" : "bg-gray-50 text-gray-600 border-gray-200"))}>
      🆓 Free
    </button>
    <button type="button"
      onClick={() => set("isPaid", true)}
      className={"flex-1 py-2.5 rounded-xl text-sm font-bold border transition " +
        (form.isPaid === true || form.isPaid === "true" ? "bg-yellow-500 text-white border-yellow-500" : (dark ? "bg-gray-700 text-gray-300 border-gray-600" : "bg-gray-50 text-gray-600 border-gray-200"))}>
      💰 Paid
    </button>
  </div>
) : (
  <input type={f === "date" ? "date" : ["price","pay","cost","ticketPrice"].includes(f) ? "number" : "text"} value={form[f] || ""} onChange={(e) => set(f, e.target.value)} className={inputClass} placeholder={labels[f]} />
)}
  </div>
))}

      {/* Image Upload */}
      <div>
        <label className={labelClass}>Images <span className="font-normal opacity-60">(up to 5 - jpg/png/webp)</span></label>

        {/* Show existing images when editing */}
        {existingImages.length > 0 && (
          <div className="mb-2">
            <p className={"text-xs mb-1.5 " + (dark ? "text-gray-400" : "text-gray-500")}>Current images:</p>
            <div className="flex gap-2 flex-wrap">
              {existingImages.map((src, i) => (
                <div key={i} className="relative w-16 h-16">
                  <img src={"http://localhost:5000" + src} alt="" className="w-16 h-16 object-cover rounded-lg border" />
                  <div className="absolute inset-0 rounded-lg bg-green-500/20 flex items-center justify-center">
                    <span className="text-green-600 font-black text-xs">ok</span>
                  </div>
                </div>
              ))}
            </div>
            <p className={"text-xs mt-1 " + (dark ? "text-gray-500" : "text-gray-400")}>Select new images below to replace these.</p>
          </div>
        )}

        <input type="file" multiple accept="image/*" onChange={handleImageChange}
          className={"block w-full text-sm file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:cursor-pointer transition " +
            (dark ? "text-gray-300 file:bg-gray-600 file:text-gray-200 hover:file:bg-gray-500" : "text-gray-600 file:bg-green-50 file:text-green-700 hover:file:bg-green-100")} />

        {previews.length > 0 && (
          <div className="flex gap-2 mt-3 flex-wrap">
            {previews.map((src, i) => (
              <div key={i} className="relative group w-16 h-16">
                <img src={src} alt="" className="w-16 h-16 object-cover rounded-lg border" />
                <button type="button" onClick={() => removePreview(i)}
                  className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition">x</button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex gap-3 pt-2">
        <button onClick={() => onSave(form, images)} disabled={loading}
          className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-bold py-2.5 rounded-xl text-sm transition">
          {loading ? "Saving..." : "Save"}
        </button>
        <button onClick={onCancel}
          className={"flex-1 font-bold py-2.5 rounded-xl text-sm transition border " + (dark ? "border-gray-600 text-gray-300 hover:bg-gray-700" : "border-gray-200 text-gray-600 hover:bg-gray-50")}>
          Cancel
        </button>
      </div>
    </div>
  );
}

function ServiceDetailModal({ service, dark, onClose, currentUserId, onRequest, requestLoading, requestMsg }) {
  const [message, setMessage]             = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const isOwner = (service.postedBy?._id || service.postedBy)?.toString() === currentUserId?.toString();
  const imgSrc  = service.images?.[0] ? "http://localhost:5000" + service.images[0] : null;
  const inputClass = dark
    ? "w-full border border-gray-600 rounded-xl px-4 py-2.5 text-sm bg-gray-700 text-white placeholder-gray-400 outline-none focus:border-green-500 transition"
    : "w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-gray-50 text-gray-800 outline-none focus:border-green-500 transition";
  const labelClass = "block text-xs font-bold mb-1.5 " + (dark ? "text-gray-300" : "text-gray-600");
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)" }}>
      <div className={"rounded-2xl shadow-2xl w-full max-w-2xl relative max-h-[90vh] overflow-y-auto " + (dark ? "bg-gray-800 border border-gray-700" : "bg-white")}>
        <div className="h-40 rounded-t-2xl relative overflow-hidden" style={{ background: "linear-gradient(135deg,#831843,#be185d,#ec4899)" }}>
          {imgSrc && <img src={imgSrc} alt="" className="w-full h-full object-cover opacity-40" />}
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition">X</button>
          <div className="absolute -bottom-6 left-6 w-12 h-12 rounded-xl bg-white shadow-md flex items-center justify-center text-2xl">🛠️</div>
        </div>
        <div className="p-6 pt-10">
          <h2 className={"text-2xl font-extrabold mb-1 " + (dark ? "text-white" : "text-gray-900")}>{service.title}</h2>
          {service.postedBy && <p className={"text-sm mb-4 " + (dark ? "text-gray-400" : "text-gray-500")}>Offered by <span className="font-semibold text-pink-500">{service.postedBy.name}</span></p>}
          <div className="flex flex-wrap gap-2 mb-5">
            {service.location && <span className={"text-xs font-semibold px-3 py-1.5 rounded-full " + (dark ? "bg-gray-700 text-gray-300" : "bg-gray-100 text-gray-600")}>📍 {service.location}</span>}
            {service.price    && <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-pink-100 text-pink-700">💰 RWF {Number(service.price).toLocaleString()}</span>}
            {service.category && <span className={"text-xs font-semibold px-3 py-1.5 rounded-full " + (dark ? "bg-pink-900 text-pink-300" : "bg-pink-50 text-pink-600")}>{service.category}</span>}
          </div>
          <div className={"rounded-xl p-4 mb-5 " + (dark ? "bg-gray-700" : "bg-gray-50")}>
            <p className={"text-sm leading-relaxed " + (dark ? "text-gray-300" : "text-gray-700")}>{service.description}</p>
          </div>
          {isOwner ? (
            <div className={"rounded-xl p-4 text-center " + (dark ? "bg-gray-700" : "bg-pink-50 border border-pink-200")}>
              <p className={"text-sm font-bold " + (dark ? "text-pink-400" : "text-pink-700")}>This is your service — {service.requests?.length || 0} requests</p>
            </div>
          ) : requestMsg ? (
            <div className={"text-sm px-4 py-3 rounded-xl " + (requestMsg.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-600 border border-red-200")}>{requestMsg.text}</div>
          ) : (
            <div className="space-y-3">
              <div><label className={labelClass}>Message (optional)</label><textarea rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Describe what you need..." className={inputClass} /></div>
              <div><label className={labelClass}>Preferred Date (optional)</label><input type="date" value={preferredDate} onChange={(e) => setPreferredDate(e.target.value)} className={inputClass} /></div>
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

function ItemDetailModal({ item, dark, onClose, currentUserId, onInterest, interestLoading, interestMsg, contactInfo }) {
  const isOwner = (item.postedBy?._id || item.addedBy?._id || item.postedBy || item.addedBy)?.toString() === currentUserId?.toString();
  const imgSrc = item.images?.[0] ? "http://localhost:5000" + item.images[0] : null;
  const contact = contactInfo || (item.contactPhone || item.contactWhatsApp || item.contactEmail ? { phone: item.contactPhone, whatsApp: item.contactWhatsApp, email: item.contactEmail } : null);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)" }}>
      <div className={"rounded-2xl shadow-2xl w-full max-w-lg relative max-h-[90vh] overflow-y-auto " + (dark ? "bg-gray-800 border border-gray-700" : "bg-white")}>
        <div className="h-40 rounded-t-2xl relative overflow-hidden" style={{ background: "linear-gradient(135deg,#78350f,#d97706,#fbbf24)" }}>
          {imgSrc && <img src={imgSrc} alt="" className="w-full h-full object-cover opacity-50" />}
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition">X</button>
          <div className="absolute -bottom-6 left-6 w-12 h-12 rounded-xl bg-white shadow-md flex items-center justify-center text-2xl">🛒</div>
        </div>
        <div className="p-6 pt-10">
          <h2 className={"text-2xl font-extrabold mb-1 " + (dark ? "text-white" : "text-gray-900")}>{item.name}</h2>
          {(item.postedBy || item.addedBy) && <p className={"text-sm mb-4 " + (dark ? "text-gray-400" : "text-gray-500")}>Sold by <span className="font-semibold text-yellow-500">{(item.postedBy || item.addedBy)?.name}</span></p>}
          <div className="flex flex-wrap gap-2 mb-4">
            {item.location && <span className={"text-xs font-semibold px-3 py-1.5 rounded-full " + (dark ? "bg-gray-700 text-gray-300" : "bg-gray-100 text-gray-600")}>📍 {item.location}</span>}
            {item.price    && <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-yellow-100 text-yellow-700">💰 RWF {Number(item.price).toLocaleString()}</span>}
            {item.category && <span className={"text-xs font-semibold px-3 py-1.5 rounded-full " + (dark ? "bg-yellow-900 text-yellow-300" : "bg-yellow-50 text-yellow-600")}>{item.category}</span>}
          </div>
          <div className={"rounded-xl p-4 mb-5 " + (dark ? "bg-gray-700" : "bg-gray-50")}>
            <p className={"text-sm leading-relaxed " + (dark ? "text-gray-300" : "text-gray-700")}>{item.description}</p>
          </div>

         {isOwner ? (
            <div className={"rounded-xl p-4 text-center " + (dark ? "bg-gray-700" : "bg-yellow-50 border border-yellow-200")}>
              <p className={"text-sm font-bold " + (dark ? "text-yellow-400" : "text-yellow-700")}>This is your item — {item.interestedBuyers?.length || 0} interested</p>
            </div>
 ) : (
  <div className="space-y-3">
    {!contactInfo && (
      <button onClick={() => onInterest(item)} disabled={interestLoading}
        className="w-full bg-yellow-500 hover:bg-yellow-600 disabled:opacity-60 text-white font-bold py-3 rounded-xl text-sm transition">
        {interestLoading ? "Sending..." : "I'm Interested! 🛒"}
      </button>
    )}
    {contactInfo && (contactInfo.phone || contactInfo.whatsApp || contactInfo.email) && (
      <div className={"rounded-xl p-4 space-y-3 " + (dark ? "bg-gray-700 border border-gray-600" : "bg-yellow-50 border border-yellow-200")}>
        <p className={"text-xs font-bold uppercase " + (dark ? "text-yellow-400" : "text-yellow-700")}>📞 Seller Contact</p>
        {contactInfo.phone    && <a href={"tel:" + contactInfo.phone}    className={"block text-sm font-semibold " + (dark ? "text-white" : "text-gray-800")}>📱 {contactInfo.phone}</a>}
        {contactInfo.whatsApp && <a href={"https://wa.me/" + contactInfo.whatsApp.replace(/\D/g,"")} target="_blank" rel="noreferrer" className="block text-center text-sm font-bold text-white bg-green-500 hover:bg-green-600 px-4 py-2.5 rounded-xl transition">💬 Chat on WhatsApp</a>}
        {contactInfo.email    && <a href={"mailto:" + contactInfo.email} className={"block text-sm font-semibold " + (dark ? "text-blue-300" : "text-blue-600")}>✉️ {contactInfo.email}</a>}
      </div>
    )}
  </div>
)}
        </div>
      </div>
    </div>
  );
}

function StarRating({ value, onChange, size = "md", dark }) {
  const [hovered, setHovered] = useState(0);
  const s = size === "sm" ? "text-lg" : "text-2xl";
  return (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map((star) => (
        <button key={star} type="button"
          className={s + " transition-transform " + (onChange ? "cursor-pointer hover:scale-125" : "cursor-default")}
          onMouseEnter={() => onChange && setHovered(star)}
          onMouseLeave={() => onChange && setHovered(0)}
          onClick={() => onChange && onChange(star)}>
          <span className={(hovered || value) >= star ? "text-yellow-400" : (dark ? "text-gray-600" : "text-gray-300")}>★</span>
        </button>
      ))}
    </div>
  );
}

function PlaceDetailModal({ place: initialPlace, dark, onClose, currentUserId, onSave, onUnsave }) {
  const [reviews, setReviews]         = useState(initialPlace.reviews || []);
  const [rating, setRating]           = useState(0);
  const [comment, setComment]         = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewMsg, setReviewMsg]     = useState(null);
  const [editingReview, setEditingReview] = useState(false);
  const [saving, setSaving]           = useState(false);
  const [saveMsg, setSaveMsg]         = useState(null);
  const [replyText, setReplyText]     = useState("");
  const [replyingTo, setReplyingTo]   = useState(null);
  const [replyLoading, setReplyLoading] = useState(false);

  const place    = initialPlace;
  const isOwner  = (place.addedBy?._id || place.addedBy)?.toString() === currentUserId?.toString();
  const isSaved  = place.savedBy?.some((id) => (id._id || id)?.toString() === currentUserId?.toString());
  const imgSrc   = place.images?.[0] ? "http://localhost:5000" + place.images[0] : null;
  const myReview = reviews.find(r => (r.user?._id || r.user)?.toString() === currentUserId?.toString());
  const avgRating = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) : 0;

  const inputClass = dark
    ? "w-full border border-gray-600 rounded-xl px-4 py-2.5 text-sm bg-gray-700 text-white placeholder-gray-400 outline-none focus:border-green-500 transition"
    : "w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-gray-50 text-gray-800 outline-none focus:border-green-500 transition";
  const labelClass = "block text-xs font-bold mb-1.5 " + (dark ? "text-gray-300" : "text-gray-600");

  useEffect(() => {
    if (myReview && editingReview) { setRating(myReview.rating); setComment(myReview.comment || ""); }
  }, [editingReview]);

  const handleReviewSubmit = async () => {
    if (!rating) { setReviewMsg({ type: "error", text: "Please select a star rating" }); return; }
    setReviewLoading(true); setReviewMsg(null);
    try {
      const res = await fetch(`${API_BASE}/places/${place._id}/review`, { method: "POST", headers: authHeaders(), body: JSON.stringify({ rating, comment }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
      setReviews(data.reviews);
      setReviewMsg({ type: "success", text: myReview ? "Review updated! ✅" : "Review posted! ⭐" });
      setRating(0); setComment(""); setEditingReview(false);
    } catch (err) { setReviewMsg({ type: "error", text: err.message }); }
    finally { setReviewLoading(false); }
  };

  const handleDeleteReview = async () => {
    setReviewLoading(true);
    try {
      const res = await fetch(`${API_BASE}/places/${place._id}/review`, { method: "DELETE", headers: authHeaders() });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
      setReviews(prev => prev.filter(r => (r.user?._id || r.user)?.toString() !== currentUserId?.toString()));
      setReviewMsg({ type: "success", text: "Review deleted." });
    } catch (err) { setReviewMsg({ type: "error", text: err.message }); }
    finally { setReviewLoading(false); }
  };

  const handleReply = async (reviewId) => {
    if (!replyText.trim()) return;
    setReplyLoading(true);
    try {
      const res = await fetch(`${API_BASE}/places/${place._id}/review/reply`, { method: "POST", headers: authHeaders(), body: JSON.stringify({ reviewId, reply: replyText }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
      setReviews(prev => prev.map(r => r._id === reviewId ? { ...r, ownerReply: replyText } : r));
      setReplyingTo(null); setReplyText("");
    } catch (err) { alert(err.message); }
    finally { setReplyLoading(false); }
  };

  const handleSave = async () => {
    setSaving(true); setSaveMsg(null);
    try {
      if (isSaved) { await onUnsave(place._id); setSaveMsg({ type: "info", text: "Removed from saved." }); }
      else         { await onSave(place._id);   setSaveMsg({ type: "success", text: "Place saved! 🔖" }); }
    } catch (err) { setSaveMsg({ type: "error", text: err.message }); }
    finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)" }}>
      <div className={"rounded-2xl shadow-2xl w-full max-w-2xl relative max-h-[90vh] overflow-y-auto " + (dark ? "bg-gray-800 border border-gray-700" : "bg-white")}>
        <div className="h-48 rounded-t-2xl relative overflow-hidden" style={{ background: "linear-gradient(135deg,#14532d,#16a34a,#22c55e)" }}>
          {imgSrc && <img src={imgSrc} alt="" className="w-full h-full object-cover opacity-60" />}
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition">X</button>
          <div className="absolute -bottom-6 left-6 w-12 h-12 rounded-xl bg-white shadow-md flex items-center justify-center text-2xl">📍</div>
        </div>
        <div className="p-6 pt-10">
          <h2 className={"text-2xl font-extrabold mb-1 " + (dark ? "text-white" : "text-gray-900")}>{place.name}</h2>
          {place.addedBy && <p className={"text-sm mb-2 " + (dark ? "text-gray-400" : "text-gray-500")}>Added by <span className="font-semibold text-green-500">{place.addedBy.name}</span></p>}

          {/* Average rating */}
          {reviews.length > 0 && (
            <div className="flex items-center gap-2 mb-3">
              <StarRating value={Math.round(avgRating)} dark={dark} size="sm" />
              <span className={"text-xs font-bold " + (dark ? "text-yellow-400" : "text-yellow-600")}>{avgRating.toFixed(1)}</span>
              <span className={"text-xs " + (dark ? "text-gray-500" : "text-gray-400")}>({reviews.length} review{reviews.length !== 1 ? "s" : ""})</span>
            </div>
          )}

          <div className="flex flex-wrap gap-2 mb-4">
            {place.location && <span className={"text-xs font-semibold px-3 py-1.5 rounded-full " + (dark ? "bg-gray-700 text-gray-300" : "bg-gray-100 text-gray-600")}>📍 {place.location}</span>}
            {place.category && <span className={"text-xs font-semibold px-3 py-1.5 rounded-full " + (dark ? "bg-purple-900 text-purple-300" : "bg-purple-50 text-purple-600")}>{place.category}</span>}
          </div>
          <div className={"rounded-xl p-4 mb-5 " + (dark ? "bg-gray-700" : "bg-gray-50")}>
            <p className={"text-sm leading-relaxed " + (dark ? "text-gray-300" : "text-gray-700")}>{place.description}</p>
          </div>

          {/* Save */}
          {saveMsg && <div className={"text-sm px-4 py-3 rounded-xl mb-3 " + (saveMsg.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : saveMsg.type === "info" ? "bg-blue-50 text-blue-700 border border-blue-200" : "bg-red-50 text-red-600 border border-red-200")}>{saveMsg.text}</div>}
          {isOwner
            ? <div className={"rounded-xl p-3 text-center text-sm font-bold mb-5 " + (dark ? "bg-gray-700 text-green-400" : "bg-green-50 text-green-700 border border-green-200")}>This is your place — {reviews.length} review{reviews.length !== 1 ? "s" : ""}</div>
            : <button onClick={handleSave} disabled={saving} className={"w-full font-bold py-3 rounded-xl text-sm transition mb-5 " + (isSaved ? "bg-gray-100 text-gray-600 hover:bg-gray-200 border border-gray-200" : "bg-green-600 hover:bg-green-700 text-white")}>
                {saving ? "..." : isSaved ? "🔖 Saved — Click to Unsave" : "🔖 Save This Place"}
              </button>
          }

          {/* Reviews section */}
          <div className={"border-t pt-5 " + (dark ? "border-gray-700" : "border-gray-100")}>
            <h3 className={"font-extrabold text-base mb-4 " + (dark ? "text-white" : "text-gray-800")}>
              ⭐ Reviews
              {reviews.length > 0 && <span className={"text-xs font-bold px-2 py-0.5 rounded-full ml-2 " + (dark ? "bg-yellow-900 text-yellow-300" : "bg-yellow-100 text-yellow-700")}>{reviews.length}</span>}
            </h3>

            {/* Write / Edit review — non-owners only */}
            {currentUserId && !isOwner && (
              <div className={"rounded-xl p-4 mb-5 " + (dark ? "bg-gray-700 border border-gray-600" : "bg-gray-50 border border-gray-200")}>
                <p className={"text-xs font-bold mb-3 uppercase tracking-wide " + (dark ? "text-gray-400" : "text-gray-500")}>
                  {myReview && !editingReview ? "Your Review" : myReview ? "Edit Your Review" : "Write a Review"}
                </p>
                {myReview && !editingReview ? (
                  <div>
                    <StarRating value={myReview.rating} dark={dark} size="sm" />
                    {myReview.comment && <p className={"text-sm mt-2 " + (dark ? "text-gray-300" : "text-gray-700")}>{myReview.comment}</p>}
                    {reviewMsg && <div className={"text-sm px-3 py-2 rounded-lg mt-2 " + (reviewMsg.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600")}>{reviewMsg.text}</div>}
                    <div className="flex gap-2 mt-3">
                      <button onClick={() => { setEditingReview(true); setReviewMsg(null); }}
                        className={"text-xs font-bold px-3 py-1.5 rounded-lg transition " + (dark ? "bg-gray-600 text-gray-200 hover:bg-gray-500" : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200")}>✏️ Edit</button>
                      <button onClick={handleDeleteReview} disabled={reviewLoading}
                        className="text-xs font-bold px-3 py-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition border border-red-100">🗑️ Delete</button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div><label className={labelClass}>Your Rating *</label><StarRating value={rating} onChange={setRating} dark={dark} /></div>
                    <div><label className={labelClass}>Comment <span className="font-normal opacity-60">(optional)</span></label>
                      <textarea rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Share your experience..." className={inputClass} /></div>
                    {reviewMsg && <div className={"text-sm px-3 py-2 rounded-lg " + (reviewMsg.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-600 border border-red-200")}>{reviewMsg.text}</div>}
                    <div className="flex gap-2">
                      <button onClick={handleReviewSubmit} disabled={reviewLoading}
                        className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-bold py-2.5 rounded-xl text-sm transition">
                        {reviewLoading ? "Saving..." : myReview ? "Update Review" : "Post Review ⭐"}
                      </button>
                      {editingReview && <button onClick={() => { setEditingReview(false); setRating(0); setComment(""); setReviewMsg(null); }}
                        className={"font-bold py-2.5 px-4 rounded-xl text-sm transition border " + (dark ? "border-gray-600 text-gray-300 hover:bg-gray-700" : "border-gray-200 text-gray-600 hover:bg-gray-50")}>Cancel</button>}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Reviews list */}
            {reviews.length === 0 ? (
              <p className={"text-sm text-center py-8 " + (dark ? "text-gray-500" : "text-gray-400")}>No reviews yet — be the first!</p>
            ) : (
              <div className="space-y-4">
                {reviews.map((r, i) => (
                  <div key={r._id || i} className={"rounded-xl p-4 border " + (dark ? "bg-gray-700 border-gray-600" : "bg-white border-gray-100 shadow-sm")}>
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center text-white text-sm font-black flex-shrink-0">{(r.user?.name || "?").charAt(0).toUpperCase()}</div>
                        <div>
                          <p className={"text-sm font-bold " + (dark ? "text-white" : "text-gray-800")}>{r.user?.name || "User"}</p>
                          <p className={"text-xs " + (dark ? "text-gray-500" : "text-gray-400")}>{new Date(r.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <StarRating value={r.rating} dark={dark} size="sm" />
                    </div>
                    {r.comment && <p className={"text-sm mb-3 " + (dark ? "text-gray-300" : "text-gray-700")}>{r.comment}</p>}
                    {r.ownerReply && (
                      <div className={"rounded-lg p-3 mt-2 " + (dark ? "bg-gray-600 border border-gray-500" : "bg-green-50 border border-green-100")}>
                        <p className={"text-xs font-bold mb-1 " + (dark ? "text-green-400" : "text-green-700")}>🏠 Owner Reply</p>
                        <p className={"text-xs " + (dark ? "text-gray-300" : "text-gray-600")}>{r.ownerReply}</p>
                      </div>
                    )}
                    {isOwner && !r.ownerReply && (
                      replyingTo === (r._id || i) ? (
                        <div className="mt-3 space-y-2">
                          <textarea rows={2} value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder="Write your reply..." className={inputClass} />
                          <div className="flex gap-2">
                            <button onClick={() => handleReply(r._id)} disabled={replyLoading || !replyText.trim()}
                              className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-bold py-2 rounded-lg text-xs transition">
                              {replyLoading ? "Sending..." : "Send Reply"}
                            </button>
                            <button onClick={() => { setReplyingTo(null); setReplyText(""); }}
                              className={"font-bold py-2 px-3 rounded-lg text-xs transition border " + (dark ? "border-gray-500 text-gray-300 hover:bg-gray-600" : "border-gray-200 text-gray-600 hover:bg-gray-50")}>Cancel</button>
                          </div>
                        </div>
                      ) : (
                        <button onClick={() => setReplyingTo(r._id || i)}
                          className={"text-xs font-bold mt-2 px-3 py-1.5 rounded-lg transition " + (dark ? "bg-gray-600 text-gray-200 hover:bg-gray-500" : "bg-gray-100 text-gray-600 hover:bg-gray-200")}>
                          💬 Reply
                        </button>
                      )
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function JobDetailModal({ job, dark, onClose, currentUserId, onApply, applyLoading, applyMsg, alreadyApplied }) {
 
  const [coverLetter, setCoverLetter] = useState("");
const [answers, setAnswers] = useState({});  // add this line
  const isOwner = (job.postedBy?._id || job.postedBy)?.toString() === currentUserId?.toString();
  const imgSrc  = job.images?.[0] ? "http://localhost:5000" + job.images[0] : null;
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
        <div className="h-40 rounded-t-2xl relative overflow-hidden" style={{ background: "linear-gradient(135deg,#14532d,#16a34a,#22c55e)" }}>
          {imgSrc && <img src={imgSrc} alt="" className="w-full h-full object-cover opacity-40" />}
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition">X</button>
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
            <p className={"text-sm leading-relaxed " + (dark ? "text-gray-300" : "text-gray-700")}>{job.description}</p>
          </div>
          {isOwner ? (
            <div className={"rounded-xl p-4 text-center " + (dark ? "bg-gray-700" : "bg-green-50 border border-green-200")}>
              <p className={"text-sm font-bold " + (dark ? "text-green-400" : "text-green-700")}>This is your job post — {job.applications?.length || 0} applicants</p>
            </div>
          ) : alreadyApplied ? (
            <div className={"rounded-xl p-4 text-center text-sm font-bold " + (statusConfig[alreadyApplied]?.cls || statusConfig.pending.cls)}>{statusConfig[alreadyApplied]?.label || statusConfig.pending.label}</div>
          ) : applyMsg ? (
            <div className={"text-sm px-4 py-3 rounded-xl " + (applyMsg.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-600 border border-red-200")}>{applyMsg.text}</div>
          ) : (
            <div className="space-y-3">
  {(job.requiredFields && job.requiredFields.length > 0)
    ? job.requiredFields.map((field) => {
        const af = APPLICATION_FIELDS.find((f) => f.key === field);
        return (
          <div key={field}>
            <label className={"block text-xs font-bold mb-1.5 " + (dark ? "text-gray-300" : "text-gray-600")}>{af?.label || field} *</label>
            <input required type="text" value={answers[field] || ""}
              onChange={(e) => setAnswers((prev) => ({ ...prev, [field]: e.target.value }))}
              placeholder={af?.label || field} className={inputClass} />
          </div>
        );
      })
    : <>
        <label className={"block text-xs font-bold " + (dark ? "text-gray-300" : "text-gray-600")}>Cover Letter (optional)</label>
        <textarea rows={4} value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} placeholder="Tell the employer why you're a great fit..." className={inputClass} />
      </>
  }
  <div className="flex gap-3 pt-1">
    <button onClick={() => onApply(job, coverLetter, answers)} disabled={applyLoading}
                  className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-bold py-3 rounded-xl text-sm transition">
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

function ApplicationsModal({ job, dark, onClose, onUpdateStatus }) {
  const statusColors = { pending: dark ? "bg-yellow-900 text-yellow-300" : "bg-yellow-50 text-yellow-600", accepted: dark ? "bg-green-900 text-green-300" : "bg-green-50 text-green-600", rejected: dark ? "bg-red-900 text-red-300" : "bg-red-50 text-red-600" };
  return (
    <Modal title={`Applications for "${job.title}"`} onClose={onClose} dark={dark} wide>
      {!job.applications?.length ? <p className={"text-sm text-center py-8 " + (dark ? "text-gray-400" : "text-gray-500")}>No applications yet.</p> : (
        <div className="space-y-4">
          {job.applications.map((app, i) => (
            <div key={i} className={"rounded-xl p-4 border " + (dark ? "bg-gray-700 border-gray-600" : "bg-gray-50 border-gray-200")}>
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-green-600 flex items-center justify-center text-white text-sm font-black flex-shrink-0">{(app.applicant?.name || "?").charAt(0).toUpperCase()}</div>
                  <div>
                    <p className={"font-bold text-sm " + (dark ? "text-white" : "text-gray-900")}>{app.applicant?.name}</p>
                    <p className={"text-xs " + (dark ? "text-gray-400" : "text-gray-500")}>{app.applicant?.email}</p>
                    <p className={"text-xs " + (dark ? "text-gray-500" : "text-gray-400")}>Applied: {new Date(app.appliedAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <span className={"text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap " + (statusColors[app.status] || statusColors.pending)}>{app.status}</span>
              </div>
              {app.coverLetter && <p className={"text-xs italic mb-3 p-3 rounded-lg " + (dark ? "bg-gray-600 text-gray-300" : "bg-white text-gray-600 border border-gray-200")}>"{app.coverLetter}"</p>}
{app.answers && Object.keys(app.answers).length > 0 && (
  <div className={"rounded-lg p-3 mb-3 space-y-1.5 " + (dark ? "bg-gray-600" : "bg-white border border-gray-200")}>
    {Object.entries(app.answers).map(([key, value]) => (
      <div key={key} className="flex gap-2 text-xs">
        <span className={"font-bold capitalize min-w-fit " + (dark ? "text-gray-300" : "text-gray-600")}>
          {key.replace(/([A-Z])/g, " $1").trim()}:
        </span>
        <span className={dark ? "text-gray-400" : "text-gray-700"}>{value}</span>
      </div>
    ))}
  </div>
)}
              {app.status === "pending" && (
                <div className="flex gap-2">
                  <button onClick={() => onUpdateStatus(job._id, app.applicant._id, "accepted")} className="flex-1 bg-green-600 hover:bg-green-700 text-white text-xs font-bold py-2 rounded-lg transition">Accept</button>
                  <button onClick={() => onUpdateStatus(job._id, app.applicant._id, "rejected")} className="flex-1 bg-red-500 hover:bg-red-600 text-white text-xs font-bold py-2 rounded-lg transition">Reject</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}

function RequestsModal({ service, dark, onClose, onUpdateStatus }) {
  const statusColors = { pending: dark ? "bg-yellow-900 text-yellow-300" : "bg-yellow-50 text-yellow-600", accepted: dark ? "bg-green-900 text-green-300" : "bg-green-50 text-green-600", rejected: dark ? "bg-red-900 text-red-300" : "bg-red-50 text-red-600", completed: dark ? "bg-blue-900 text-blue-300" : "bg-blue-50 text-blue-600" };
  return (
    <Modal title={`Requests for "${service.title}"`} onClose={onClose} dark={dark} wide>
      {!service.requests?.length ? <p className={"text-sm text-center py-8 " + (dark ? "text-gray-400" : "text-gray-500")}>No requests yet.</p> : (
        <div className="space-y-4">
          {service.requests.map((req, i) => (
            <div key={i} className={"rounded-xl p-4 border " + (dark ? "bg-gray-700 border-gray-600" : "bg-gray-50 border-gray-200")}>
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-pink-600 flex items-center justify-center text-white text-sm font-black flex-shrink-0">{(req.requester?.name || "?").charAt(0).toUpperCase()}</div>
                  <div>
                    <p className={"font-bold text-sm " + (dark ? "text-white" : "text-gray-900")}>{req.requester?.name}</p>
                    <p className={"text-xs " + (dark ? "text-gray-400" : "text-gray-500")}>{req.requester?.email}</p>
                    {req.preferredDate && <p className={"text-xs " + (dark ? "text-gray-500" : "text-gray-400")}>Preferred: {new Date(req.preferredDate).toLocaleDateString()}</p>}
                  </div>
                </div>
                <span className={"text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap " + (statusColors[req.status] || statusColors.pending)}>{req.status}</span>
              </div>
              {req.message && <p className={"text-xs italic mb-3 p-3 rounded-lg " + (dark ? "bg-gray-600 text-gray-300" : "bg-white text-gray-600 border border-gray-200")}>"{req.message}"</p>}
              {(req.status === "pending" || req.status === "accepted") && (
                <div className="flex gap-2 flex-wrap">
                  {req.status === "pending"  && <button onClick={() => onUpdateStatus(service._id, req.requester._id, "accepted")}  className="flex-1 bg-green-600 hover:bg-green-700 text-white text-xs font-bold py-2 rounded-lg transition">Accept</button>}
                  {req.status === "accepted" && <button onClick={() => onUpdateStatus(service._id, req.requester._id, "completed")} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-2 rounded-lg transition">Complete</button>}
                  {req.status !== "rejected" && <button onClick={() => onUpdateStatus(service._id, req.requester._id, "rejected")}  className="flex-1 bg-red-500 hover:bg-red-600 text-white text-xs font-bold py-2 rounded-lg transition">Reject</button>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}

function AttendeesModal({ event, dark, onClose }) {
  return (
    <Modal title={`Attendees for "${event.title}"`} onClose={onClose} dark={dark} wide>
      {event.attendees.map((a, i) => {
  const u = a.user || a;
  return (
    <div key={i} className={"flex items-center justify-between gap-3 p-3 rounded-xl border " + (dark ? "bg-gray-700 border-gray-600" : "bg-gray-50 border-gray-200")}>
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center text-white text-sm font-black">{(u.name || "?").charAt(0).toUpperCase()}</div>
        <div>
          <p className={"text-sm font-semibold " + (dark ? "text-white" : "text-gray-800")}>{u.name}</p>
          <p className={"text-xs " + (dark ? "text-gray-400" : "text-gray-500")}>{u.email}</p>
          {a.rsvpedAt && <p className={"text-xs " + (dark ? "text-gray-500" : "text-gray-400")}>RSVPed: {new Date(a.rsvpedAt).toLocaleDateString()}</p>}
        </div>
      </div>
      <div className="text-right flex-shrink-0">
        {a.ticketCode && <p className={"text-xs font-black tracking-wider " + (dark ? "text-green-400" : "text-green-700")}>{a.ticketCode}</p>}
        {a.paidStatus && <span className={"text-xs font-bold px-2 py-0.5 rounded-full " + (a.paidStatus === "free" ? (dark ? "bg-green-900 text-green-300" : "bg-green-100 text-green-700") : a.paidStatus === "claimed" ? (dark ? "bg-blue-900 text-blue-300" : "bg-blue-100 text-blue-700") : (dark ? "bg-yellow-900 text-yellow-300" : "bg-yellow-100 text-yellow-700"))}>{a.paidStatus}</span>}
      </div>
    </div>
  );
})}
    </Modal>
  );
}

function BuyersModal({ item, dark, onClose }) {
  return (
    <Modal title={`Interested Buyers for "${item.name}"`} onClose={onClose} dark={dark} wide>
      {!item.interestedBuyers?.length ? (
        <p className={"text-sm text-center py-8 " + (dark ? "text-gray-400" : "text-gray-500")}>No interested buyers yet.</p>
      ) : (
        <div className="space-y-3">
          {item.interestedBuyers.map((b, i) => {
            const buyer = b.user || b;
            return (
              <div key={i} className={"rounded-xl p-4 border " + (dark ? "bg-gray-700 border-gray-600" : "bg-gray-50 border-gray-200")}>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-9 h-9 rounded-full bg-yellow-500 flex items-center justify-center text-white text-sm font-black flex-shrink-0">
                    {(buyer.name || "?").charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className={"text-sm font-bold " + (dark ? "text-white" : "text-gray-800")}>{buyer.name}</p>
                    <p className={"text-xs " + (dark ? "text-gray-400" : "text-gray-500")}>{buyer.email}</p>
                    {b.expressedAt && <p className={"text-xs " + (dark ? "text-gray-500" : "text-gray-400")}>📅 {new Date(b.expressedAt).toLocaleDateString()}</p>}
                  </div>
                </div>
                {b.message && (
                  <p className={"text-xs italic p-3 rounded-lg " + (dark ? "bg-gray-600 text-gray-300" : "bg-white text-gray-600 border border-gray-200")}>
                    💬 "{b.message}"
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </Modal>
  );
}
function PostCard({ item, dark, onEdit, onDelete, onViewApplications, onViewRequests, onViewAttendees, onViewBuyers, onViewPlace, onViewService, onViewItem }) {
  const TYPE_COLORS = { job: dark ? "bg-blue-900 text-blue-300" : "bg-blue-50 text-blue-600", item: dark ? "bg-yellow-900 text-yellow-300" : "bg-yellow-50 text-yellow-600", place: dark ? "bg-purple-900 text-purple-300" : "bg-purple-50 text-purple-600", service: dark ? "bg-pink-900 text-pink-300" : "bg-pink-50 text-pink-600", event: dark ? "bg-orange-900 text-orange-300" : "bg-orange-50 text-orange-600" };
  const title = item.title || item.name;
  const imgSrc = item.images?.[0] ? "http://localhost:5000" + item.images[0] : null;
  return (
    <div className={"rounded-2xl shadow-sm hover:shadow-md border p-5 flex flex-col gap-3 transition-all duration-200 hover:-translate-y-0.5 " + (dark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-100")}>
      <div className={"h-32 rounded-xl overflow-hidden flex items-center justify-center cursor-pointer " + (dark ? "bg-gray-700" : "bg-gray-50")}
        onClick={() => { if (item._type === "place") onViewPlace(item); else if (item._type === "service") onViewService(item); else if (item._type === "item") onViewItem(item); }}>
        {imgSrc ? <img src={imgSrc} alt={title} className="w-full h-full object-cover" /> : <span className={"text-4xl opacity-20 " + (dark ? "text-gray-300" : "text-gray-500")}>📷</span>}
      </div>
      <div className="flex items-center justify-between">
        <span className={"text-xs font-semibold px-2.5 py-1 rounded-full capitalize " + (TYPE_COLORS[item._type] || "bg-gray-100 text-gray-500")}>{item._type}</span>
        <span className={"text-xs font-semibold " + (item.isVerified ? "text-green-500" : "text-yellow-500")}>{item.isVerified ? "Verified" : "Pending"}</span>
      </div>
      <div>
        <h3 className={"font-bold text-sm mb-1 " + (dark ? "text-green-400" : "text-green-600")}>{title}</h3>
        <p className={"text-xs line-clamp-2 " + (dark ? "text-gray-400" : "text-gray-500")}>{item.description}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {item.location && <span className={"text-xs " + (dark ? "text-gray-500" : "text-gray-400")}>📍 {item.location}</span>}
        {(item.price || item.pay) && <span className="text-xs font-bold text-green-500">RWF {Number(item.price || item.pay).toLocaleString()}</span>}
        {item.date && <span className={"text-xs " + (dark ? "text-gray-500" : "text-gray-400")}>📅 {new Date(item.date).toLocaleDateString()}</span>}
      </div>
      <div className="flex flex-wrap gap-2">
        {item._type === "job"     && <button onClick={() => onViewApplications(item)} className={"text-xs font-semibold px-2.5 py-1 rounded-full transition " + (dark ? "bg-blue-900 text-blue-300 hover:bg-blue-800" : "bg-blue-50 text-blue-600 hover:bg-blue-100")}>👤 {item.applications?.length || 0} Applications</button>}
        {item._type === "service" && <button onClick={() => onViewRequests(item)}     className={"text-xs font-semibold px-2.5 py-1 rounded-full transition " + (dark ? "bg-pink-900 text-pink-300 hover:bg-pink-800" : "bg-pink-50 text-pink-600 hover:bg-pink-100")}>📋 {item.requests?.length || 0} Requests</button>}
        {item._type === "event"   && <button onClick={() => onViewAttendees(item)}    className={"text-xs font-semibold px-2.5 py-1 rounded-full transition " + (dark ? "bg-orange-900 text-orange-300 hover:bg-orange-800" : "bg-orange-50 text-orange-600 hover:bg-orange-100")}>🎉 {item.attendees?.length || 0} Attendees</button>}
       {item._type === "item" && <button onClick={() => onViewBuyers(item)} className={"text-xs font-semibold px-2.5 py-1 rounded-full transition " + (dark ? "bg-yellow-900 text-yellow-300 hover:bg-yellow-800" : "bg-yellow-50 text-yellow-600 hover:bg-yellow-100")}>🛒 {item.interestedBuyers?.length || 0} Interested</button>}
        {item._type === "place"   && <button onClick={() => onViewPlace(item)}        className={"text-xs font-semibold px-2.5 py-1 rounded-full transition " + (dark ? "bg-purple-900 text-purple-300 hover:bg-purple-800" : "bg-purple-50 text-purple-600 hover:bg-purple-100")}>📍 View Details</button>}
        {item._type === "service" && <button onClick={() => onViewService(item)}      className={"text-xs font-semibold px-2.5 py-1 rounded-full transition " + (dark ? "bg-pink-900 text-pink-300 hover:bg-pink-800" : "bg-pink-50 text-pink-600 hover:bg-pink-100")}>🛠️ View Service</button>}
      </div>
      <div className="flex gap-2 mt-auto">
        {/* Edit button — pencil icon */}
        <button onClick={() => onEdit(item)} title="Edit"
          className={"flex-1 py-2 rounded-full flex items-center justify-center gap-1.5 text-xs font-semibold transition border " + (dark ? "border-gray-600 text-gray-300 hover:bg-gray-700" : "border-gray-200 text-gray-600 hover:bg-gray-50")}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        {/* Delete button — trash icon */}
        <button onClick={() => onDelete(item)} title="Delete"
          className="flex-1 py-2 rounded-full flex items-center justify-center gap-1.5 text-xs font-semibold bg-red-50 text-red-500 hover:bg-red-100 transition border border-red-100">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
            <polyline points="3 6 5 6 21 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M10 11v6M14 11v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>
    </div>
  );
}

function ActivitySection({ dark, activity, activityLoading }) {
  if (activityLoading) return <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{[0,1,2,3].map((i) => <div key={i} className={"animate-pulse rounded-2xl p-5 border h-32 " + (dark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-100")} />)}</div>;
  const { applications, savedPlaces, myRequests } = activity;
  if (!applications.length && !savedPlaces.length && !myRequests.length) return (
    <div className={"text-center py-20 " + (dark ? "text-gray-500" : "text-gray-400")}>
      <p className="text-4xl mb-4">📭</p><p className="text-base font-semibold mb-1">No activity yet</p>
      <p className="text-sm">Apply for jobs, request services or save places to see them here!</p>
    </div>
  );
  const jobStatusColors = { pending: dark ? "bg-yellow-900 text-yellow-300" : "bg-yellow-100 text-yellow-700", accepted: dark ? "bg-green-900 text-green-300" : "bg-green-100 text-green-700", rejected: dark ? "bg-red-900 text-red-300" : "bg-red-100 text-red-600" };
  const reqStatusColors = { pending: dark ? "bg-yellow-900 text-yellow-300" : "bg-yellow-100 text-yellow-700", accepted: dark ? "bg-green-900 text-green-300" : "bg-green-100 text-green-700", rejected: dark ? "bg-red-900 text-red-300" : "bg-red-100 text-red-600", completed: dark ? "bg-blue-900 text-blue-300" : "bg-blue-100 text-blue-700" };
  return (
    <div>
      {applications.length > 0 && <>
        <div className="flex items-center gap-2 mb-4"><span className="text-xl">💼</span><h3 className={"font-extrabold text-base " + (dark ? "text-white" : "text-gray-800")}>My Job Applications</h3><span className={"text-xs font-bold px-2 py-0.5 rounded-full " + (dark ? "bg-blue-900 text-blue-300" : "bg-blue-100 text-blue-700")}>{applications.length}</span></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {applications.map((entry, i) => (
            <div key={i} className={"rounded-2xl p-4 border " + (dark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-100 shadow-sm")}>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div><p className={"font-bold text-sm " + (dark ? "text-green-400" : "text-green-600")}>{entry.job?.title}</p><p className={"text-xs " + (dark ? "text-gray-500" : "text-gray-400")}>Posted by {entry.job?.postedBy?.name}</p></div>
                <span className={"text-xs font-bold px-2.5 py-1 rounded-full capitalize " + (jobStatusColors[entry.application?.status] || jobStatusColors.pending)}>{entry.application?.status || "pending"}</span>
              </div>
              {entry.application?.coverLetter && <p className={"text-xs italic line-clamp-2 p-2 rounded-lg " + (dark ? "bg-gray-700 text-gray-400" : "bg-gray-50 text-gray-500")}>"{entry.application.coverLetter}"</p>}
            </div>
          ))}
        </div>
      </>}
      {myRequests.length > 0 && <>
        <div className="flex items-center gap-2 mb-4"><span className="text-xl">🛠️</span><h3 className={"font-extrabold text-base " + (dark ? "text-white" : "text-gray-800")}>My Service Requests</h3><span className={"text-xs font-bold px-2 py-0.5 rounded-full " + (dark ? "bg-pink-900 text-pink-300" : "bg-pink-100 text-pink-700")}>{myRequests.length}</span></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {myRequests.map((entry, i) => (
            <div key={i} className={"rounded-2xl p-4 border " + (dark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-100 shadow-sm")}>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div><p className={"font-bold text-sm " + (dark ? "text-pink-400" : "text-pink-600")}>{entry.service?.title}</p><p className={"text-xs " + (dark ? "text-gray-500" : "text-gray-400")}>By {entry.service?.postedBy?.name}</p></div>
                <span className={"text-xs font-bold px-2.5 py-1 rounded-full capitalize " + (reqStatusColors[entry.request?.status] || reqStatusColors.pending)}>{entry.request?.status || "pending"}</span>
              </div>
              {entry.request?.message && <p className={"text-xs italic line-clamp-2 p-2 rounded-lg " + (dark ? "bg-gray-700 text-gray-400" : "bg-gray-50 text-gray-500")}>"{entry.request.message}"</p>}
              {entry.request?.status === "accepted" && (entry.service?.contactPhone || entry.service?.contactWhatsApp || entry.service?.contactEmail) && (
  <div className={"mt-2 p-3 rounded-xl space-y-2 " + (dark ? "bg-gray-700 border border-gray-600" : "bg-pink-50 border border-pink-200")}>
    <p className={"text-xs font-bold " + (dark ? "text-pink-400" : "text-pink-700")}>📞 Provider Contact</p>
    {entry.service?.contactPhone    && <a href={"tel:" + entry.service.contactPhone}    className={"block text-xs font-semibold " + (dark ? "text-white" : "text-gray-800")}>📱 {entry.service.contactPhone}</a>}
    {entry.service?.contactWhatsApp && <a href={"https://wa.me/" + entry.service.contactWhatsApp.replace(/\D/g,"")} target="_blank" rel="noreferrer" className="block text-center text-xs font-bold text-white bg-green-500 hover:bg-green-600 px-3 py-2 rounded-lg transition">💬 Chat on WhatsApp</a>}
    {entry.service?.contactEmail    && <a href={"mailto:" + entry.service.contactEmail} className={"block text-xs font-semibold " + (dark ? "text-blue-300" : "text-blue-600")}>✉️ {entry.service.contactEmail}</a>}
  </div>
)}
            </div>
          ))}
        </div>
      </>}
      {savedPlaces.length > 0 && <>
        <div className="flex items-center gap-2 mb-4"><span className="text-xl">📍</span><h3 className={"font-extrabold text-base " + (dark ? "text-white" : "text-gray-800")}>My Saved Places</h3><span className={"text-xs font-bold px-2 py-0.5 rounded-full " + (dark ? "bg-purple-900 text-purple-300" : "bg-purple-100 text-purple-700")}>{savedPlaces.length}</span></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {savedPlaces.map((place, i) => (
            <div key={i} className={"rounded-2xl p-4 border " + (dark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-100 shadow-sm")}>
              <p className={"font-bold text-sm mb-1 " + (dark ? "text-green-400" : "text-green-600")}>{place.name}</p>
              <p className={"text-xs line-clamp-2 mb-2 " + (dark ? "text-gray-400" : "text-gray-500")}>{place.description}</p>
              {place.location && <span className={"text-xs " + (dark ? "text-gray-400" : "text-gray-500")}>📍 {place.location}</span>}
            </div>
          ))}
        </div>
      </>}
    </div>
  );
}

export default function UserDashboard() {
  const navigate = useNavigate();
  const [dark, setDark]                   = useState(false);
  const [user, setUser]                   = useState(null);
  const [activeSection, setActiveSection] = useState("All");
  const [query, setQuery]                 = useState("");
  const [posts, setPosts]                 = useState([]);
  const [loading, setLoading]             = useState(true);
  const [showAdd, setShowAdd]             = useState(false);
  const [addType, setAddType]             = useState("job");
  const [addLoading, setAddLoading]       = useState(false);
  const [addMsg, setAddMsg]               = useState(null);
  const [editItem, setEditItem]           = useState(null);
  const [editLoading, setEditLoading]     = useState(false);
  const [editMsg, setEditMsg]             = useState(null);
  const [deleteItem, setDeleteItem]       = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [applicationsJob, setApplicationsJob] = useState(null);
  const [requestsService, setRequestsService] = useState(null);
  const [attendeesEvent, setAttendeesEvent]   = useState(null);
  const [buyersItem, setBuyersItem]           = useState(null);
  const [placeDetail, setPlaceDetail]         = useState(null);
  const [detailJob, setDetailJob]             = useState(null);
  const [applyLoading, setApplyLoading]       = useState(false);
  const [applyMsg, setApplyMsg]               = useState(null);
  const [detailService, setDetailService]     = useState(null);
  const [requestLoading, setRequestLoading]   = useState(false);
  const [requestMsg, setRequestMsg]           = useState(null);
  const [detailItem, setDetailItem]           = useState(null);
  const [interestLoading, setInterestLoading] = useState(false);
  const [interestMsg, setInterestMsg]         = useState(null);
  const [contactInfo, setContactInfo] = useState(null);
  const [activity, setActivity]               = useState({ applications: [], savedPlaces: [], myRequests: [] });
  const [activityLoading, setActivityLoading] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      const token = getToken();
      if (!token) { navigate("/auth"); return; }
      try {
        const res = await fetch(API_BASE + "/auth/me", { headers: { Authorization: "Bearer " + token } });
        if (res.ok) { const data = await res.json(); setUser({ id: data._id, name: data.name, email: data.email }); }
        else { const p = JSON.parse(atob(token.split(".")[1])); setUser({ id: p.id || p._id, name: p.name || "User", email: p.email || "" }); }
      } catch { navigate("/auth"); }
    };
    fetchUser();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [jobs, items, places, events, services] = await Promise.all([
        fetch(API_BASE + "/jobs/my",     { headers: authHeaders() }).then((r) => r.json()),
        fetch(API_BASE + "/items/my",    { headers: authHeaders() }).then((r) => r.json()),
        fetch(API_BASE + "/places/my",   { headers: authHeaders() }).then((r) => r.json()),
        fetch(API_BASE + "/events/my",   { headers: authHeaders() }).then((r) => r.json()),
        fetch(API_BASE + "/services/my", { headers: authHeaders() }).then((r) => r.json()),
      ]);
      setPosts([
        ...(Array.isArray(jobs)     ? jobs     : []).map((j) => ({ ...j, _type: "job" })),
        ...(Array.isArray(items)    ? items    : []).map((i) => ({ ...i, _type: "item" })),
        ...(Array.isArray(places)   ? places   : []).map((p) => ({ ...p, _type: "place" })),
        ...(Array.isArray(events)   ? events   : []).map((e) => ({ ...e, _type: "event" })),
        ...(Array.isArray(services) ? services : []).map((s) => ({ ...s, _type: "service" })),
      ]);
    } catch { setPosts([]); } finally { setLoading(false); }
  };

  const fetchActivity = async () => {
    setActivityLoading(true);
    try {
      const [a, s, r] = await Promise.all([
        fetch(API_BASE + "/jobs/applications/my",  { headers: authHeaders() }),
        fetch(API_BASE + "/places/saved",          { headers: authHeaders() }),
        fetch(API_BASE + "/services/requests/my",  { headers: authHeaders() }),
      ]);
      const [ad, sd, rd] = await Promise.all([a.ok ? a.json() : [], s.ok ? s.json() : [], r.ok ? r.json() : []]);
      setActivity({ applications: Array.isArray(ad) ? ad : [], savedPlaces: Array.isArray(sd) ? sd : [], myRequests: Array.isArray(rd) ? rd : [] });
    } catch { setActivity({ applications: [], savedPlaces: [], myRequests: [] }); } finally { setActivityLoading(false); }
  };

  useEffect(() => { if (user) { fetchAll(); fetchActivity(); } }, [user]);
useEffect(() => { if (user && activeSection === "My Activity") fetchActivity(); }, [user, activeSection]);

  const EP = { job: "/jobs", item: "/items", place: "/places", event: "/events", service: "/services" };

  // ADD — FormData with images
  const handleAdd = async (form, imageFiles) => {
    setAddLoading(true); setAddMsg(null);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v !== "" && v !== undefined) fd.append(k, v); });
      if (addType === "job" && form.requiredFields) {
  form.requiredFields = JSON.stringify(form.requiredFields);
}
      (imageFiles || []).forEach((f) => fd.append("images", f));
      const res = await fetch(API_BASE + EP[addType], { method: "POST", headers: { Authorization: "Bearer " + getToken() }, body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
      setAddMsg({ type: "success", text: "Posted successfully!" });
      fetchAll();
      setTimeout(() => { setShowAdd(false); setAddMsg(null); }, 1200);
    } catch (err) { setAddMsg({ type: "error", text: err.message }); } finally { setAddLoading(false); }
  };

  // EDIT — FormData with images
  const handleEdit = async (form, imageFiles) => {
    setEditLoading(true); setEditMsg(null);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v !== "" && v !== undefined) fd.append(k, v); });
      if (editItem._type === "job" && form.requiredFields) {
  form.requiredFields = JSON.stringify(form.requiredFields);
}
      (imageFiles || []).forEach((f) => fd.append("images", f));
      const res = await fetch(API_BASE + EP[editItem._type] + "/" + editItem._id, { method: "PUT", headers: { Authorization: "Bearer " + getToken() }, body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
      setEditMsg({ type: "success", text: "Updated successfully!" });
      fetchAll();
      setTimeout(() => { setEditItem(null); setEditMsg(null); }, 1200);
    } catch (err) { setEditMsg({ type: "error", text: err.message }); } finally { setEditLoading(false); }
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try { await fetch(API_BASE + EP[deleteItem._type] + "/" + deleteItem._id, { method: "DELETE", headers: authHeaders() }); setDeleteItem(null); fetchAll(); }
    catch { alert("Failed to delete"); } finally { setDeleteLoading(false); }
  };

  const handleApplySubmit = async (job, coverLetter, answers = {}) => {
  setApplyLoading(true); setApplyMsg(null);
  try {
    const res = await fetch(`${API_BASE}/jobs/${job._id}/apply`, { method: "POST", headers: authHeaders(), body: JSON.stringify({ coverLetter, answers }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
      setApplyMsg({ type: "success", text: "Application submitted! 🎉" });
      fetchAll(); setTimeout(() => { setDetailJob(null); setApplyMsg(null); }, 2500);
    } catch (err) { setApplyMsg({ type: "error", text: err.message }); } finally { setApplyLoading(false); }
  };

  const handleRequestService = async (service, message, preferredDate) => {
    setRequestLoading(true); setRequestMsg(null);
    try {
      const body = { message }; if (preferredDate) body.preferredDate = preferredDate;
      const res = await fetch(`${API_BASE}/services/${service._id}/request`, { method: "POST", headers: authHeaders(), body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
      setRequestMsg({ type: "success", text: "Request sent! 🛠️" });
      fetchAll(); setTimeout(() => { setDetailService(null); setRequestMsg(null); }, 2500);
    } catch (err) { setRequestMsg({ type: "error", text: err.message }); } finally { setRequestLoading(false); }
  };

const handleItemInterest = async (item) => {
  setInterestLoading(true); setInterestMsg(null);
  try {
    const res = await fetch(`${API_BASE}/items/${item._id}/interest`, { method: "POST", headers: authHeaders() });
    const data = await res.json();
    if (!res.ok && !data.message?.includes("already")) throw new Error(data.message || "Failed");
    // Fetch full item to get contact info
    const itemRes = await fetch(`${API_BASE}/items/${item._id}`, { headers: authHeaders() });
    const fullItem = await itemRes.json();
    setContactInfo({ phone: fullItem.contactPhone || null, whatsApp: fullItem.contactWhatsApp || null, email: fullItem.contactEmail || null });
    if (!data.message?.includes("already")) setInterestMsg({ type: "success", text: "Interest expressed! 🛒" });
  } catch (err) { setInterestMsg({ type: "error", text: err.message }); }
  finally { setInterestLoading(false); }
};

  const handleSavePlace   = async (id) => { const res = await fetch(`${API_BASE}/places/${id}/save`,   { method: "POST",   headers: authHeaders() }); if (!res.ok) throw new Error((await res.json()).message); fetchAll(); };
  const handleUnsavePlace = async (id) => { const res = await fetch(`${API_BASE}/places/${id}/unsave`, { method: "DELETE", headers: authHeaders() }); if (!res.ok) throw new Error((await res.json()).message); fetchAll(); };

  const handleUpdateAppStatus = async (jobId, applicantId, status) => {
    try {
      await fetch(`${API_BASE}/jobs/${jobId}/applications/${applicantId}`, { method: "PATCH", headers: authHeaders(), body: JSON.stringify({ status }) });
      const updated = await fetch(`${API_BASE}/jobs/${jobId}/applications`, { headers: authHeaders() }).then((r) => r.json());
      setApplicationsJob((prev) => ({ ...prev, applications: updated.applications })); fetchAll();
    } catch { alert("Failed"); }
  };
  const handleUpdateReqStatus = async (serviceId, requesterId, status) => {
    try {
      await fetch(`${API_BASE}/services/${serviceId}/requests/${requesterId}`, { method: "PATCH", headers: authHeaders(), body: JSON.stringify({ status }) });
      const updated = await fetch(`${API_BASE}/services/${serviceId}/requests`, { headers: authHeaders() }).then((r) => r.json());
      setRequestsService((prev) => ({ ...prev, requests: updated.requests })); fetchAll();
    } catch { alert("Failed"); }
  };

  const handleViewApplications = async (job)     => { try { const d = await fetch(`${API_BASE}/jobs/${job._id}/applications`,       { headers: authHeaders() }).then((r) => r.json()); setApplicationsJob({ ...job,     applications: d.applications || [] }); } catch { setApplicationsJob(job); } };
  const handleViewRequests      = async (service) => { try { const d = await fetch(`${API_BASE}/services/${service._id}/requests`,   { headers: authHeaders() }).then((r) => r.json()); setRequestsService({ ...service, requests:      d.requests      || [] }); } catch { setRequestsService(service); } };
  const handleViewAttendees     = async (event)   => { try { const d = await fetch(`${API_BASE}/events/${event._id}/attendees`,      { headers: authHeaders() }).then((r) => r.json()); setAttendeesEvent({ ...event,    attendees:     d.attendees     || [] }); } catch { setAttendeesEvent(event); } };
  const handleViewBuyers = async (item) => { 
  try { 
    const d = await fetch(`${API_BASE}/items/${item._id}/buyers`, { headers: authHeaders() }).then((r) => r.json());
    console.log("BUYERS DATA:", JSON.stringify(d.buyers));
    setBuyersItem({ ...item, interestedBuyers: d.buyers || [] }); 
  } catch { setBuyersItem(item); } 
};

  const handleViewService = (s) => { const isOwner = (s.postedBy?._id || s.postedBy)?.toString() === user?.id?.toString(); if (isOwner) handleViewRequests(s); else setDetailService(s); };
const handleViewItem = async (i) => {
  const isOwner = (i.postedBy?._id || i.addedBy?._id || i.postedBy || i.addedBy)?.toString() === user?.id?.toString();
  if (isOwner) {
    handleViewBuyers(i);
  } else {
    try {
      const res = await fetch(`${API_BASE}/items/${i._id}`, { headers: authHeaders() });
      const data = await res.json();
      console.log("FULL ITEM:", JSON.stringify(data));
      console.log("contactPhone:", data.contactPhone);
      console.log("contactEmail:", data.contactEmail);
      setDetailItem({ ...data, _type: "item" });
      setContactInfo(null);
      const alreadyInterested = data.interestedBuyers?.some(
        (b) => (b._id || b)?.toString() === user?.id?.toString()
      );
      if (alreadyInterested) {
        setContactInfo({ phone: data.contactPhone || null, whatsApp: data.contactWhatsApp || null, email: data.contactEmail || null });
      }
    } catch { setDetailItem(i); }
  }
};
const handleViewPlace = async (p) => {
  try {
    const res = await fetch(`${API_BASE}/places/${p._id}`);
    const data = await res.json();
    setPlaceDetail(data);
  } catch { setPlaceDetail(p); }
};
  const handleLogout      = ()  => { localStorage.removeItem("token"); sessionStorage.removeItem("token"); navigate("/"); };

  const sectionTypeMap = { Jobs:"job", Marketplace:"item", Places:"place", Skills:"service", Events:"event" };
  const filtered = posts.filter((p) => {
    const matchSection = activeSection === "All" || p._type === sectionTypeMap[activeSection];
    const q = query.toLowerCase();
    return matchSection && (!q || (p.title || p.name || "").toLowerCase().includes(q) || (p.description || "").toLowerCase().includes(q));
  });

  const addBtnLabel = { All:"Add New Post", Jobs:"Add Job Offer", Marketplace:"Add Item", Places:"Add Place", Skills:"Add Service", Events:"Add Event" };
  const addTypeMap  = { All:"job", Jobs:"job", Marketplace:"item", Places:"place", Skills:"service", Events:"event" };
  const isActivity  = activeSection === "My Activity";
  const bg = dark ? "min-h-screen bg-gray-900" : "min-h-screen bg-gray-50";
  const mainBg = dark ? "bg-gray-900" : "bg-gray-50";

  return (
    <div className={bg}>
      <Navbar dark={dark} toggleDark={() => setDark((d) => !d)} user={user} onLogout={handleLogout} />
      <div className="pt-16">
        <Hero section={activeSection} dark={dark} />

        {!isActivity && (
          <div className={"py-8 px-6 " + (dark ? "bg-gray-800" : "bg-gray-50")}>
            <div className="max-w-3xl mx-auto flex gap-3">
              <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search your posts..."
                className={"flex-1 border rounded-full px-5 py-3 text-sm outline-none shadow-sm transition " + (dark ? "border-gray-600 bg-gray-700 text-white placeholder-gray-400" : "border-gray-200 bg-white text-gray-800")} />
              <button className="bg-green-600 hover:bg-green-700 text-white font-semibold px-7 py-3 rounded-full text-sm transition-all shadow-md">Search</button>
            </div>
          </div>
        )}

        <div className={"flex flex-wrap justify-center gap-2 px-6 " + (isActivity ? "py-6 " : "pb-6 ") + (dark ? "bg-gray-800" : "bg-gray-50")}>
          {SECTIONS.map((sec) => {
            const isActive = sec === activeSection;
            const cls = isActive
              ? "px-4 py-2 rounded-full text-sm font-semibold border shadow-md transition-all " + (sec === "My Activity" ? "bg-purple-600 text-white border-purple-600" : "bg-green-600 text-white border-green-600")
              : dark ? "px-4 py-2 rounded-full text-sm font-semibold border bg-gray-700 text-gray-300 border-gray-600 hover:border-green-400 hover:text-green-400 transition-all"
                     : "px-4 py-2 rounded-full text-sm font-semibold border bg-white text-gray-600 border-gray-300 hover:border-green-400 hover:text-green-600 transition-all";
            return <button key={sec} onClick={() => setActiveSection(sec)} className={cls}>{sec === "My Activity" ? "📊 My Activity" : sec}</button>;
          })}
        </div>

        {!isActivity && (
          <div className={"flex justify-center pb-8 " + (dark ? "bg-gray-800" : "bg-gray-50")}>
            <button onClick={() => { setAddType(addTypeMap[activeSection]); setShowAdd(true); }}
              className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold px-12 py-3.5 rounded-full text-base shadow-lg hover:scale-105 transition-all duration-200">
              {addBtnLabel[activeSection]}
            </button>
          </div>
        )}

        {!isActivity && (
          <div className={"max-w-7xl mx-auto px-6 pb-6 " + mainBg}>
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-4 mb-6">
            {[
  { label:"Jobs",     type:"job",     color:"text-blue-500",   bg: dark ? "bg-blue-900"   : "bg-blue-50" },
  { label:"Items",    type:"item",    color:"text-yellow-500", bg: dark ? "bg-yellow-900" : "bg-yellow-50" },
  { label:"Places",   type:"place",   color:"text-purple-500", bg: dark ? "bg-purple-900" : "bg-purple-50" },
  { label:"Services", type:"service", color:"text-pink-500",   bg: dark ? "bg-pink-900"   : "bg-pink-50" },
  { label:"Events",   type:"event",   color:"text-orange-500", bg: dark ? "bg-orange-900" : "bg-orange-50" },
].map((s) => (
  <div key={s.type} className={"rounded-2xl p-4 text-center border " + s.bg + (dark ? " border-gray-700" : " border-transparent shadow-sm")}>
    <p className={"text-2xl font-black " + s.color}>{posts.filter((p) => p._type === s.type).length}</p>
    <p className={"text-xs font-semibold mt-1 " + (dark ? "text-gray-400" : "text-gray-500")}>{s.label}</p>
  </div>
))}
{/* Saved Places count */}
<div className={"rounded-2xl p-4 text-center border " + (dark ? "bg-green-900 border-gray-700" : "bg-green-50 border-transparent shadow-sm")}>
  <p className={"text-2xl font-black text-green-500"}>{activity.savedPlaces?.length || 0}</p>
  <p className={"text-xs font-semibold mt-1 " + (dark ? "text-gray-400" : "text-gray-500")}>🔖 Saved</p>
</div>
            </div>
          </div>
        )}

        <main className={"max-w-7xl mx-auto px-6 pb-16 " + mainBg}>
          {isActivity ? <ActivitySection dark={dark} activity={activity} activityLoading={activityLoading} />
          : loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0,1,2,3,4,5].map((i) => <div key={i} className={"animate-pulse rounded-2xl p-6 border " + (dark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-100")}><div className={"h-32 rounded-xl mb-4 " + (dark ? "bg-gray-700" : "bg-gray-100")} /><div className={"h-4 rounded w-2/3 " + (dark ? "bg-gray-700" : "bg-gray-200")} /></div>)}
            </div>
          ) : filtered.length === 0 ? (
            <div className={"text-center py-20 " + (dark ? "text-gray-500" : "text-gray-400")}>
              <p className="text-4xl mb-4">📋</p><p className="text-base font-semibold mb-1">No posts yet</p>
              <p className="text-sm">Click the yellow button above to add your first post!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((item) => (
                <PostCard key={item._type + "-" + item._id} item={item} dark={dark}
                  onEdit={setEditItem} onDelete={setDeleteItem}
                  onViewApplications={handleViewApplications} onViewRequests={handleViewRequests}
                  onViewAttendees={handleViewAttendees} onViewBuyers={handleViewBuyers}
                  onViewPlace={handleViewPlace} onViewService={handleViewService} onViewItem={handleViewItem}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* ADD */}
      {showAdd && (
        <Modal title={"Add " + addType.charAt(0).toUpperCase() + addType.slice(1)} onClose={() => { setShowAdd(false); setAddMsg(null); }} dark={dark}>
          {addMsg && <div className={"text-sm px-4 py-3 rounded-xl mb-4 " + (addMsg.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-600 border border-red-200")}>{addMsg.text}</div>}
          <PostForm type={addType} onSave={handleAdd} onCancel={() => { setShowAdd(false); setAddMsg(null); }} dark={dark} loading={addLoading} />
        </Modal>
      )}

      {/* EDIT */}
      {editItem && (
        <Modal title="✏️" onClose={() => { setEditItem(null); setEditMsg(null); }} dark={dark}>
          {editMsg && <div className={"text-sm px-4 py-3 rounded-xl mb-4 " + (editMsg.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-600 border border-red-200")}>{editMsg.text}</div>}
          <PostForm type={editItem._type} initial={editItem} onSave={handleEdit} onCancel={() => { setEditItem(null); setEditMsg(null); }} dark={dark} loading={editLoading} />
        </Modal>
      )}

      {/* DELETE */}
      {deleteItem && (
        <Modal title="🗑️ Are you sure?" onClose={() => setDeleteItem(null)} dark={dark}>
          <p className={"text-sm mb-6 " + (dark ? "text-gray-300" : "text-gray-600")}>Are you sure you want to delete <span className="font-bold">"{deleteItem.title || deleteItem.name}"</span>? This cannot be undone.</p>
          <div className="flex gap-3">
            <button onClick={handleDelete} disabled={deleteLoading}
              className="flex-1 bg-red-500 hover:bg-red-600 disabled:opacity-60 text-white font-bold py-2.5 rounded-xl text-sm transition flex items-center justify-center gap-2">
              {deleteLoading ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="animate-spin"><circle cx="12" cy="12" r="10" stroke="white" strokeWidth="3" strokeDasharray="30 70"/></svg>
              ) : (
                <>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                    <polyline points="3 6 5 6 21 6" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M10 11v6M14 11v6" stroke="white" strokeWidth="2.2" strokeLinecap="round"/>
                    <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Confirm
                </>
              )}
            </button>
            <button onClick={() => setDeleteItem(null)}
              className={"flex-1 font-bold py-2.5 rounded-xl text-sm transition border flex items-center justify-center gap-2 " + (dark ? "border-gray-600 text-gray-300 hover:bg-gray-700" : "border-gray-200 text-gray-600 hover:bg-gray-50")}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/>
              </svg>
              Cancel
            </button>
          </div>
        </Modal>
      )}

     {placeDetail && <PlaceDetailModal place={placeDetail} dark={dark} onClose={() => { setPlaceDetail(null); fetchAll(); }} currentUserId={user?.id} onSave={handleSavePlace} onUnsave={handleUnsavePlace} />}
      {detailJob     && <JobDetailModal     job={detailJob}       dark={dark} onClose={() => { setDetailJob(null); setApplyMsg(null); }}   currentUserId={user?.id} onApply={handleApplySubmit}       applyLoading={applyLoading}   applyMsg={applyMsg} />}
      {detailService && <ServiceDetailModal service={detailService} dark={dark} onClose={() => { setDetailService(null); setRequestMsg(null); }} currentUserId={user?.id} onRequest={handleRequestService} requestLoading={requestLoading} requestMsg={requestMsg} />}
    {detailItem && <ItemDetailModal item={detailItem} dark={dark} onClose={() => { setDetailItem(null); setInterestMsg(null); setContactInfo(null); }} currentUserId={user?.id} onInterest={handleItemInterest} interestLoading={interestLoading} interestMsg={interestMsg} contactInfo={contactInfo} />}
      {applicationsJob && <ApplicationsModal job={applicationsJob}     dark={dark} onClose={() => setApplicationsJob(null)} onUpdateStatus={handleUpdateAppStatus} />}
      {requestsService && <RequestsModal     service={requestsService} dark={dark} onClose={() => setRequestsService(null)} onUpdateStatus={handleUpdateReqStatus} />}
      {attendeesEvent  && <AttendeesModal    event={attendeesEvent}    dark={dark} onClose={() => setAttendeesEvent(null)} />}
      {buyersItem      && <BuyersModal       item={buyersItem}         dark={dark} onClose={() => setBuyersItem(null)} />}

      <button className="fixed bottom-6 right-6 w-14 h-14 bg-green-500 hover:bg-green-600 rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-110 z-40">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="white" fillOpacity="0.3" /></svg>
      </button>
    </div>
  );
}
