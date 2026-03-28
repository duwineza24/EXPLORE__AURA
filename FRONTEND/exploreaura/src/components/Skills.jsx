import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

const API_BASE = "http://localhost:5000/api";
const CATEGORIES = ["All", "Teaching", "Design", "Coding", "Cooking", "Other"];

function getToken() { return localStorage.getItem("token") || sessionStorage.getItem("token"); }
function authHeaders() { return { "Content-Type": "application/json", Authorization: "Bearer " + getToken() }; }

function Modal({ title, onClose, dark, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }}>
      <div className={"rounded-2xl shadow-2xl w-full max-w-lg p-6 relative max-h-[90vh] overflow-y-auto " + (dark ? "bg-gray-800 border border-gray-700" : "bg-white")}>
        <button onClick={onClose} className={"absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center transition " + (dark ? "text-gray-400 hover:bg-gray-700" : "text-gray-500 hover:bg-gray-100")}>✕</button>
        <h3 className={"text-lg font-black mb-5 " + (dark ? "text-white" : "text-gray-900")}>{title}</h3>
        {children}
      </div>
    </div>
  );
}

export default function SkillsPage() {
  const navigate = useNavigate();
  const [dark, setDark] = useState(false);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  // Add service modal
  const [showAdd, setShowAdd] = useState(false);
  const [addImages, setAddImages] = useState([]);
  const [addImagePreviews, setAddImagePreviews] = useState([]);
 const [addForm, setAddForm] = useState({ title: "", description: "", location: "", price: "", category: "Teaching", contactPhone: "", contactWhatsApp: "", contactEmail: "" });
  const [addLoading, setAddLoading] = useState(false);
  const [addMsg, setAddMsg] = useState(null);

  // Request service modal
  const [requestService, setRequestService] = useState(null);
  const [reqMessage, setReqMessage] = useState("");
  const [reqDate, setReqDate] = useState("");
  const [reqLoading, setReqLoading] = useState(false);
  const [reqMsg, setReqMsg] = useState(null);
  const [contactModal, setContactModal] = useState(null); // stores contact info after acceptance

  const isLoggedIn = !!getToken();

  const fetchServices = async () => {
    setLoading(true);
    try {
      const res = await fetch(API_BASE + "/services");
      const data = await res.json();
      setServices(Array.isArray(data) ? data : []);
    } catch { setServices([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchServices(); }, []);

  const handleRequestClick = (svc) => {
    if (!isLoggedIn) { navigate("/auth"); return; }
    setRequestService(svc);
    setReqMessage(""); setReqDate(""); setReqMsg(null);
  };

 const handleRequestSubmit = async (e) => {
  e.preventDefault();
  setReqLoading(true); setReqMsg(null);
  try {
    const res = await fetch(`${API_BASE}/services/${requestService._id}/request`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ message: reqMessage, preferredDate: reqDate || null }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed");
    setReqMsg({ type: "success", text: "Request sent! The provider will review and contact you. 🎉" });
    setTimeout(() => { setRequestService(null); setReqMsg(null); }, 2000);
  } catch (err) { setReqMsg({ type: "error", text: err.message }); }
  finally { setReqLoading(false); }
};
const handleCheckContact = async (svc) => {
  if (!isLoggedIn) { navigate("/auth"); return; }
  try {
    const res = await fetch(`${API_BASE}/services/requests/my`, { headers: authHeaders() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed");
    const match = data.find((entry) => entry.service._id === svc._id);
    if (!match) return;
    if (match.request.status === "accepted") {
      setContactModal({
        title:          match.service.title,
        providerName:   match.service.provider?.name,
        contactPhone:   match.service.contactPhone,
        contactWhatsApp: match.service.contactWhatsApp,
        contactEmail:   match.service.contactEmail,
        status:         match.request.status,
      });
    } else {
      setContactModal({ title: match.service.title, status: match.request.status });
    }
  } catch (err) { alert(err.message); }
};

  // ── Image handler ───────────────────────────────────────────────────────────
  const handleAddImageChange = (e) => {
    const files = Array.from(e.target.files).slice(0, 5);
    setAddImages(files);
    setAddImagePreviews(files.map((f) => URL.createObjectURL(f)));
  };

  const removePreview = (idx) => {
    setAddImages((prev) => prev.filter((_, i) => i !== idx));
    setAddImagePreviews((prev) => prev.filter((_, i) => i !== idx));
  };
  // ────────────────────────────────────────────────────────────────────────────

  // ── Post service — FormData so multer can receive images ────────────────────
  const handleAdd = async (e) => {
    e.preventDefault(); setAddLoading(true); setAddMsg(null);
    try {
      const formData = new FormData();
      formData.append("title",       addForm.title);
      formData.append("description", addForm.description);
      formData.append("location",    addForm.location);
      formData.append("price",       addForm.price);
      formData.append("category",    addForm.category);
      formData.append("contactPhone", addForm.contactPhone);
      formData.append("contactWhatsApp", addForm.contactWhatsApp);
      formData.append("contactEmail", addForm.contactEmail);
      // ⚠️ No Content-Type header — browser sets multipart/form-data + boundary automatically
      addImages.forEach((file) => formData.append("images", file));

      const res = await fetch(API_BASE + "/services", {
        method: "POST",
        headers: { Authorization: "Bearer " + getToken() },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");

      setAddMsg({ type: "success", text: "Service posted!" });
     setAddForm({ title: "", description: "", location: "", price: "", category: "Teaching", contactPhone: "", contactWhatsApp: "", contactEmail: "" });
      setAddImages([]); setAddImagePreviews([]);
      fetchServices();
      setTimeout(() => { setShowAdd(false); setAddMsg(null); }, 1200);
    } catch (err) { setAddMsg({ type: "error", text: err.message }); }
    finally { setAddLoading(false); }
  };
  // ────────────────────────────────────────────────────────────────────────────

  const filtered = services.filter((s) => {
    const matchCat = activeCategory === "All" || (s.category || "").toLowerCase() === activeCategory.toLowerCase();
    const q = query.toLowerCase();
    const matchQ = !q || (s.title || "").toLowerCase().includes(q) || (s.description || "").toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const inputClass = dark
    ? "w-full border border-gray-600 rounded-xl px-4 py-2.5 text-sm bg-gray-700 text-white placeholder-gray-400 outline-none focus:border-green-500 transition"
    : "w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-gray-50 text-gray-800 outline-none focus:border-green-500 transition";
  const labelClass = "block text-xs font-bold mb-1.5 " + (dark ? "text-gray-300" : "text-gray-600");
  const cardClass = dark
    ? "bg-gray-800 rounded-2xl shadow-sm hover:shadow-md border border-gray-700 flex flex-col transition-all duration-200 hover:-translate-y-0.5 overflow-hidden"
    : "bg-white rounded-2xl shadow-sm hover:shadow-md border border-gray-100 flex flex-col transition-all duration-200 hover:-translate-y-0.5 overflow-hidden";

  return (
    <div className={dark ? "min-h-screen bg-gray-900" : "min-h-screen bg-gray-50"}>
      <Navbar dark={dark} toggleDark={() => setDark((d) => !d)} activePage="Skills" />
      <div className="pt-16">

        {/* Hero */}
        <section className="relative min-h-[320px] flex items-center justify-center overflow-hidden"
          style={{ background: "linear-gradient(135deg,#14532d 0%,#16a34a 40%,#22c55e 70%,#4ade80 100%)" }}>
          <div className="absolute top-0 left-0 w-80 h-80 rounded-full opacity-20" style={{ background: "radial-gradient(circle,#86efac,transparent)", transform: "translate(-30%,-30%)" }} />
          <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full opacity-20" style={{ background: "radial-gradient(circle,#bbf7d0,transparent)", transform: "translate(30%,30%)" }} />
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 2px 2px,white 1px,transparent 0)", backgroundSize: "28px 28px" }} />
          <div className="relative z-10 text-center px-6 max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4">Share Your Skills in Rwanda</h1>
            <p className="text-white text-lg mb-8" style={{ opacity: 0.85 }}>Offer your services or find skilled people for any task.</p>
            <button className="bg-white text-green-700 font-bold px-10 py-3.5 rounded-full shadow-lg hover:scale-105 transition-all">Browse Skills</button>
          </div>
        </section>

        {/* Search */}
        <div className={"py-8 px-6 " + (dark ? "bg-gray-800" : "bg-gray-50")}>
          <div className="max-w-3xl mx-auto flex gap-3">
            <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search skills and services..."
              className={"flex-1 border rounded-full px-5 py-3 text-sm outline-none shadow-sm " + (dark ? "border-gray-600 bg-gray-700 text-white placeholder-gray-400" : "border-gray-200 bg-white text-gray-800")} />
            <button className="bg-green-600 hover:bg-green-700 text-white font-semibold px-7 py-3 rounded-full text-sm shadow-md">Search</button>
          </div>
        </div>

        {/* Categories */}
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

        {/* Add Skill button */}
        <div className={"flex justify-center pb-8 " + (dark ? "bg-gray-800" : "bg-gray-50")}>
          <button onClick={() => isLoggedIn ? setShowAdd(true) : navigate("/auth")}
            className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold px-12 py-3.5 rounded-full text-base shadow-lg hover:scale-105 transition-all">
            + Add Skill / Service
          </button>
        </div>

        {/* Cards */}
        <main className={"max-w-7xl mx-auto px-6 pb-16 " + (dark ? "bg-gray-900" : "bg-gray-50")}>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0,1,2,3,4,5].map((i) => (
                <div key={i} className={"animate-pulse rounded-2xl border " + (dark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-100")}>
                  <div className={"h-44 " + (dark ? "bg-gray-700" : "bg-gray-200")} />
                  <div className="p-5 space-y-3">
                    <div className={"h-5 rounded w-2/3 " + (dark ? "bg-gray-700" : "bg-gray-200")} />
                    <div className={"h-4 rounded w-full " + (dark ? "bg-gray-700" : "bg-gray-200")} />
                    <div className={"h-10 rounded-full mt-4 " + (dark ? "bg-gray-700" : "bg-gray-200")} />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className={"text-center py-20 text-sm " + (dark ? "text-gray-500" : "text-gray-400")}>No services found.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((svc) => {
                const imgSrc = svc.images && svc.images[0] ? "http://localhost:5000" + svc.images[0] : null;
                return (
                  <div key={svc._id} className={cardClass}>
                    <div className={"h-44 w-full flex-shrink-0 flex items-center justify-center " + (dark ? "bg-gray-700 text-gray-500" : "bg-gray-100 text-gray-400")}>
                      {imgSrc ? <img src={imgSrc} alt={svc.title} className="w-full h-full object-cover" /> : <span className="text-3xl">🛠</span>}
                    </div>
                    <div className="px-5 pb-5 flex flex-col gap-3 flex-1">
                      <div className="flex justify-between items-center mt-3">
                        {svc.category && (
                          <span className={"text-xs font-semibold px-2.5 py-1 rounded-full " + (dark ? "bg-pink-900 text-pink-300" : "bg-pink-50 text-pink-600")}>
                            {svc.category}
                          </span>
                        )}
                        {svc.price && (
                          <span className="text-sm font-black text-green-500">
                            RWF {Number(svc.price).toLocaleString()}
                          </span>
                        )}
                      </div>
                      <h3 className={"font-bold text-base " + (dark ? "text-green-400" : "text-green-700")}>{svc.title}</h3>
                      <p className={"text-sm line-clamp-2 " + (dark ? "text-gray-400" : "text-gray-500")}>{svc.description}</p>
                      {svc.location && <p className={"text-sm " + (dark ? "text-gray-400" : "text-gray-600")}>📍 {svc.location}</p>}
                      {svc.provider && (
                        <p className={"text-xs " + (dark ? "text-gray-500" : "text-gray-400")}>
                          By: <span className="font-semibold">{svc.provider.name}</span>
                        </p>
                      )}
                      {svc.requests && svc.requests.length > 0 && (
                        <p className={"text-xs " + (dark ? "text-gray-500" : "text-gray-400")}>
                          📋 {svc.requests.length} request{svc.requests.length !== 1 ? "s" : ""}
                        </p>
                      )}
                     <div className="mt-auto flex flex-col gap-2">
  <button onClick={() => handleRequestClick(svc)}
    className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2.5 rounded-full text-sm transition-all shadow-sm">
    {isLoggedIn ? "Request Service" : "Login to Request"}
  </button>
  {isLoggedIn && (
    <button onClick={() => handleCheckContact(svc)}
      className={"font-semibold py-2 rounded-full text-xs transition-all border " +
        (dark ? "border-gray-600 text-gray-300 hover:bg-gray-700" : "border-gray-200 text-gray-600 hover:bg-gray-50")}>
      Check My Request Status
    </button>
  )}
</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* ── REQUEST SERVICE MODAL ────────────────────────────────────────────── */}
      {requestService && (
        <Modal title={"Request: " + requestService.title} onClose={() => setRequestService(null)} dark={dark}>
          <div className={"rounded-xl p-4 mb-4 " + (dark ? "bg-gray-700" : "bg-gray-50")}>
            <p className={"text-sm font-bold mb-1 " + (dark ? "text-white" : "text-gray-800")}>{requestService.title}</p>
            {requestService.price && <p className="text-sm font-black text-green-500 mb-1">RWF {Number(requestService.price).toLocaleString()}</p>}
            {requestService.provider && <p className={"text-xs " + (dark ? "text-gray-400" : "text-gray-500")}>Provider: <span className="font-semibold">{requestService.provider.name}</span></p>}
          </div>
          {reqMsg && (
            <div className={"text-sm px-4 py-3 rounded-xl mb-4 " + (reqMsg.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-600 border border-red-200")}>
              {reqMsg.text}
            </div>
          )}
          <form onSubmit={handleRequestSubmit} className="space-y-4">
            <div>
              <label className={labelClass}>Message <span className={"font-normal " + (dark ? "text-gray-500" : "text-gray-400")}>(optional)</span></label>
              <textarea rows={4} value={reqMessage} onChange={(e) => setReqMessage(e.target.value)}
                placeholder="Describe what you need..." className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Preferred Date <span className={"font-normal " + (dark ? "text-gray-500" : "text-gray-400")}>(optional)</span></label>
              <input type="date" value={reqDate} onChange={(e) => setReqDate(e.target.value)} className={inputClass} />
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={reqLoading}
                className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-bold py-3 rounded-xl text-sm transition">
                {reqLoading ? "Sending..." : "Send Request 🚀"}
              </button>
              <button type="button" onClick={() => setRequestService(null)}
                className={"flex-1 font-bold py-3 rounded-xl text-sm transition border " + (dark ? "border-gray-600 text-gray-300 hover:bg-gray-700" : "border-gray-200 text-gray-600 hover:bg-gray-50")}>
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ── ADD SERVICE MODAL ────────────────────────────────────────────────── */}
      {showAdd && (
        <Modal title="Post a Skill / Service" onClose={() => { setShowAdd(false); setAddImages([]); setAddImagePreviews([]); setAddMsg(null); }} dark={dark}>
          {addMsg && (
            <div className={"text-sm px-4 py-3 rounded-xl mb-4 " + (addMsg.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-600 border border-red-200")}>
              {addMsg.text}
            </div>
          )}
          <form onSubmit={handleAdd} className="space-y-3">
            <div>
              <label className={labelClass}>Service Title *</label>
              <input required type="text" value={addForm.title} onChange={(e) => setAddForm({ ...addForm, title: e.target.value })}
                placeholder="e.g. Web Design" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Description *</label>
              <textarea required rows={3} value={addForm.description} onChange={(e) => setAddForm({ ...addForm, description: e.target.value })}
                placeholder="Describe your skill..." className={inputClass} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Location</label>
                <input type="text" value={addForm.location} onChange={(e) => setAddForm({ ...addForm, location: e.target.value })}
                  placeholder="Kigali" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Price (RWF)</label>
                <input type="number" value={addForm.price} onChange={(e) => setAddForm({ ...addForm, price: e.target.value })}
                  placeholder="5000" className={inputClass} />
              </div>
            </div>
            <div>
              <label className={labelClass}>Category</label>
              <select value={addForm.category} onChange={(e) => setAddForm({ ...addForm, category: e.target.value })} className={inputClass}>
                {["Teaching","Design","Coding","Cooking","Other"].map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
{/* Contact Info */}
<div>
  <label className={labelClass}>Phone Number</label>
  <input type="text" value={addForm.contactPhone}
    onChange={(e) => setAddForm({ ...addForm, contactPhone: e.target.value })}
    placeholder="+250 7XX XXX XXX" className={inputClass} />
</div>
<div className="grid grid-cols-2 gap-3">
  <div>
    <label className={labelClass}>WhatsApp Number</label>
    <input type="text" value={addForm.contactWhatsApp}
      onChange={(e) => setAddForm({ ...addForm, contactWhatsApp: e.target.value })}
      placeholder="+250 7XX XXX XXX" className={inputClass} />
  </div>
  <div>
    <label className={labelClass}>Contact Email</label>
    <input type="email" value={addForm.contactEmail}
      onChange={(e) => setAddForm({ ...addForm, contactEmail: e.target.value })}
      placeholder="you@email.com" className={inputClass} />
  </div>
</div>
            {/* Image Upload */}
            <div>
              <label className={labelClass}>Images <span className="font-normal opacity-60">(up to 5 · jpg/png/webp)</span></label>
              <input type="file" multiple accept="image/*" onChange={handleAddImageChange}
                className={"block w-full text-sm file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:cursor-pointer transition " +
                  (dark ? "text-gray-300 file:bg-gray-600 file:text-gray-200 hover:file:bg-gray-500" : "text-gray-600 file:bg-green-50 file:text-green-700 hover:file:bg-green-100")} />
              {addImagePreviews.length > 0 && (
                <div className="flex gap-2 mt-3 flex-wrap">
                  {addImagePreviews.map((src, i) => (
                    <div key={i} className="relative group w-16 h-16">
                      <img src={src} alt="" className="w-16 h-16 object-cover rounded-lg border" />
                      <button type="button" onClick={() => removePreview(i)}
                        className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition">×</button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-3 pt-1">
              <button type="submit" disabled={addLoading}
                className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-bold py-2.5 rounded-xl text-sm transition">
                {addLoading ? "Posting..." : "Post Service"}
              </button>
              <button type="button" onClick={() => { setShowAdd(false); setAddImages([]); setAddImagePreviews([]); setAddMsg(null); }}
                className={"flex-1 font-bold py-2.5 rounded-xl text-sm border transition " + (dark ? "border-gray-600 text-gray-300 hover:bg-gray-700" : "border-gray-200 text-gray-600 hover:bg-gray-50")}>
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}
{contactModal && (
  <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)" }}>
    <div className={"rounded-2xl shadow-2xl w-full max-w-md p-6 " + (dark ? "bg-gray-800 border border-gray-700" : "bg-white")}>
      <div className="text-center mb-5">
        <div className="text-4xl mb-2">{contactModal.status === "accepted" ? "🎉" : contactModal.status === "rejected" ? "❌" : "⏳"}</div>
        <h2 className={"text-xl font-extrabold " + (dark ? "text-white" : "text-gray-900")}>
          {contactModal.status === "accepted" ? "Request Accepted!" : contactModal.status === "rejected" ? "Request Rejected" : "Still Pending..."}
        </h2>
        <p className={"text-sm mt-1 " + (dark ? "text-gray-400" : "text-gray-500")}>{contactModal.title}</p>
      </div>

      {contactModal.status === "accepted" && (
        <div className={"rounded-2xl p-5 mb-5 border-2 border-dashed space-y-3 " + (dark ? "bg-gray-700 border-gray-500" : "bg-green-50 border-green-300")}>
          <p className={"text-xs font-bold uppercase tracking-wider mb-2 " + (dark ? "text-gray-400" : "text-gray-500")}>Provider Contact</p>
          {contactModal.providerName && (
            <p className={"text-sm font-semibold " + (dark ? "text-white" : "text-gray-800")}>👤 {contactModal.providerName}</p>
          )}
          {contactModal.contactPhone && (
            <p className={"text-sm " + (dark ? "text-gray-300" : "text-gray-700")}>📞 {contactModal.contactPhone}</p>
          )}
          {contactModal.contactWhatsApp && (
            <a href={"https://wa.me/" + contactModal.contactWhatsApp.replace(/\D/g, "")}
              target="_blank" rel="noreferrer"
              className="flex items-center gap-2 text-sm font-bold text-green-600 hover:text-green-700 transition">
              💬 WhatsApp: {contactModal.contactWhatsApp}
            </a>
          )}
          {contactModal.contactEmail && (
            <a href={"mailto:" + contactModal.contactEmail}
              className={"text-sm transition " + (dark ? "text-blue-400 hover:text-blue-300" : "text-blue-600 hover:text-blue-700")}>
              ✉️ {contactModal.contactEmail}
            </a>
          )}
        </div>
      )}

      {contactModal.status === "pending" && (
        <p className={"text-sm text-center mb-5 " + (dark ? "text-gray-400" : "text-gray-500")}>
          The provider hasn't reviewed your request yet. Check back later!
        </p>
      )}
      {contactModal.status === "rejected" && (
        <p className={"text-sm text-center mb-5 " + (dark ? "text-gray-400" : "text-gray-500")}>
          Unfortunately the provider couldn't take this request.
        </p>
      )}

      <button onClick={() => setContactModal(null)}
        className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl text-sm transition">
        Close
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
