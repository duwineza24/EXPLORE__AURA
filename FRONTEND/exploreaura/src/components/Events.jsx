import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

const API_BASE = "http://localhost:5000/api";
const CATEGORIES = ["All", "Music", "Sports", "Business", "Culture", "Other"];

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

export default function EventsPage() {
  const navigate = useNavigate();
  const [dark, setDark] = useState(false);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [rsvpStatus, setRsvpStatus] = useState({});
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", location: "", date: "", category: "Music", cost: "", isPaid: false, ticketPrice: "", paymentInfo: "" });
  const [formLoading, setFormLoading] = useState(false);
  const [formMsg, setFormMsg] = useState(null);


  // ── Image upload state ──────────────────────────────────────────────────────
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [ticket, setTicket] = useState(null); // stores ticket after RSVP
  
  // ────────────────────────────────────────────────────────────────────────────

  const isLoggedIn = !!getToken();

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await fetch(API_BASE + "/events");
      const data = await res.json();
      setEvents(Array.isArray(data) ? data : []);
    } catch { setEvents([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchEvents(); }, []);

  // ── Image picker handler ────────────────────────────────────────────────────
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files).slice(0, 5);
    setImages(files);
    setImagePreviews(files.map((f) => URL.createObjectURL(f)));
  };

  const removePreview = (idx) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
    setImagePreviews((prev) => prev.filter((_, i) => i !== idx));
  };
  // ────────────────────────────────────────────────────────────────────────────

  // Direct RSVP
  const handleRSVP = async (event) => {
  if (!isLoggedIn) { navigate("/auth"); return; }
  setRsvpStatus((prev) => ({ ...prev, [event._id]: "loading" }));
  try {
    const res = await fetch(`${API_BASE}/events/${event._id}/rsvp`, {
      method: "POST",
      headers: authHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed");
    setRsvpStatus((prev) => ({ ...prev, [event._id]: "success" }));
    setTicket({
      eventTitle:  event.title,
      location:    event.location,
      date:        event.date,
      ticketCode:  data.ticketCode,
      isPaid:      data.isPaid,
      ticketPrice: data.ticketPrice,
      paymentInfo: data.paymentInfo,
    });
    fetchEvents();
  } catch (err) {
    setRsvpStatus((prev) => ({ ...prev, [event._id]: err.message.includes("already") ? "already" : "error" }));
  }
};

  // ── Create event — uses FormData so multer can receive images ───────────────
  const handleAdd = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormMsg(null);
    try {
      const formData = new FormData();
      formData.append("title",       form.title);
      formData.append("description", form.description);
      formData.append("location",    form.location);
      formData.append("date",        form.date);
      formData.append("category",    form.category);
      formData.append("isPaid",      form.isPaid);
      formData.append("ticketPrice", form.ticketPrice);
      formData.append("paymentInfo", form.paymentInfo);
      if (form.cost) formData.append("cost", form.cost);
      // attach each selected image file
      images.forEach((file) => formData.append("images", file));

      const res = await fetch(API_BASE + "/events", {
        method: "POST",
        // ⚠️  Do NOT set Content-Type — browser sets multipart/form-data + boundary automatically
        headers: { Authorization: "Bearer " + getToken() },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");

      setFormMsg({ type: "success", text: "Event created!" });
      setForm({ title: "", description: "", location: "", date: "", category: "Music", cost: "" ,isPaid: false, ticketPrice: "", paymentInfo: "" });
      setImages([]);
      setImagePreviews([]);
      fetchEvents();
      setTimeout(() => { setShowAdd(false); setFormMsg(null); }, 1200);
    } catch (err) {
      setFormMsg({ type: "error", text: err.message });
    } finally {
      setFormLoading(false);
    }
  };
  // ────────────────────────────────────────────────────────────────────────────

  const filtered = events.filter((ev) => {
    const matchCat = activeCategory === "All" || (ev.category || "").toLowerCase() === activeCategory.toLowerCase();
    const q = query.toLowerCase();
    const matchQ = !q || (ev.title || "").toLowerCase().includes(q) || (ev.description || "").toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const inputClass = dark
    ? "w-full border border-gray-600 rounded-xl px-4 py-2.5 text-sm bg-gray-700 text-white placeholder-gray-400 outline-none focus:border-green-500 transition"
    : "w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-gray-50 text-gray-800 outline-none focus:border-green-500 transition";
  const labelClass = "block text-xs font-bold mb-1.5 " + (dark ? "text-gray-300" : "text-gray-600");
  const cardClass = dark
    ? "bg-gray-800 rounded-2xl shadow-sm hover:shadow-md border border-gray-700 flex flex-col gap-3 transition-all duration-200 hover:-translate-y-0.5 overflow-hidden"
    : "bg-white rounded-2xl shadow-sm hover:shadow-md border border-gray-100 flex flex-col gap-3 transition-all duration-200 hover:-translate-y-0.5 overflow-hidden";

  const getRsvpBtn = (ev) => {
    const status = rsvpStatus[ev._id];
    if (status === "loading") return { text: "RSVPing...", cls: "bg-gray-400 cursor-not-allowed", disabled: true };
    if (status === "success") return { text: "✓ RSVP'd!", cls: "bg-green-500 cursor-default", disabled: true };
    if (status === "already") return { text: "✓ Already RSVP'd", cls: "bg-green-400 cursor-default", disabled: true };
    if (status === "error") return { text: "Try Again", cls: "bg-red-500 hover:bg-red-600", disabled: false };
    return { text: isLoggedIn ? "RSVP Now" : "Login to RSVP", cls: "bg-green-600 hover:bg-green-700", disabled: false };
  };

  return (
    <div className={dark ? "min-h-screen bg-gray-900" : "min-h-screen bg-gray-50"}>
      <Navbar dark={dark} toggleDark={() => setDark((d) => !d)} activePage="Events" />
      <div className="pt-16">

        {/* Hero */}
        <section className="relative min-h-[320px] flex items-center justify-center overflow-hidden"
          style={{ background: "linear-gradient(135deg,#14532d 0%,#16a34a 40%,#22c55e 70%,#4ade80 100%)" }}>
          <div className="absolute top-0 left-0 w-80 h-80 rounded-full opacity-20" style={{ background: "radial-gradient(circle,#86efac,transparent)", transform: "translate(-30%,-30%)" }} />
          <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full opacity-20" style={{ background: "radial-gradient(circle,#bbf7d0,transparent)", transform: "translate(30%,30%)" }} />
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 2px 2px,white 1px,transparent 0)", backgroundSize: "28px 28px" }} />
          <div className="relative z-10 text-center px-6 max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4">Events Happening in Rwanda</h1>
            <p className="text-white text-lg mb-8" style={{ opacity: 0.85 }}>Discover exciting events near you and connect with your community.</p>
            <button className="bg-white text-green-700 font-bold px-10 py-3.5 rounded-full shadow-lg hover:scale-105 transition-all">Browse Events</button>
          </div>
        </section>

        {/* Search */}
        <div className={"py-8 px-6 " + (dark ? "bg-gray-800" : "bg-gray-50")}>
          <div className="max-w-3xl mx-auto flex gap-3">
            <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search events..."
              className={"flex-1 border rounded-full px-5 py-3 text-sm outline-none shadow-sm " + (dark ? "border-gray-600 bg-gray-700 text-white placeholder-gray-400" : "border-gray-200 bg-white text-gray-800")} />
            <button className="bg-green-600 hover:bg-green-700 text-white font-semibold px-7 py-3 rounded-full text-sm shadow-md">Search</button>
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

        {/* Add Event button */}
        <div className={"flex justify-center pb-8 " + (dark ? "bg-gray-800" : "bg-gray-50")}>
          <button onClick={() => isLoggedIn ? setShowAdd(true) : navigate("/auth")}
            className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold px-12 py-3.5 rounded-full text-base shadow-lg hover:scale-105 transition-all">
            + Add Event
          </button>
        </div>

        {/* Event cards */}
        <main className={"max-w-7xl mx-auto px-6 pb-16 " + (dark ? "bg-gray-900" : "bg-gray-50")}>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0,1,2,3,4,5].map((i) => (
                <div key={i} className={"animate-pulse rounded-2xl h-64 border " + (dark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-100")} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className={"text-center py-20 text-sm " + (dark ? "text-gray-500" : "text-gray-400")}>No events found.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((ev) => {
                const btn = getRsvpBtn(ev);
                // images stored as "/uploads/filename.jpg" — prefix with server base URL
                const imgSrc = ev.images && ev.images[0]
                  ? "http://localhost:5000" + ev.images[0]
                  : null;
                return (
                  <div key={ev._id} className={cardClass}>
                    {/* Card image */}
                    <div className={"h-44 w-full flex-shrink-0 flex items-center justify-center " + (dark ? "bg-gray-700 text-gray-500" : "bg-gray-100 text-gray-400")}>
                      {imgSrc
                        ? <img src={imgSrc} alt={ev.title} className="w-full h-full object-cover" />
                        : <span className="text-3xl">🎉</span>
                      }
                    </div>

                    <div className="px-5 pb-5 flex flex-col gap-3 flex-1">
                      <div className="flex justify-between items-center flex-wrap gap-2">
                        {ev.category && (
                          <span className={"text-xs font-semibold px-2.5 py-1 rounded-full " + (dark ? "bg-orange-900 text-orange-300" : "bg-orange-50 text-orange-600")}>
                            {ev.category}
                          </span>
                        )}
                        {ev.date && (
                          <span className={"text-xs font-semibold px-2.5 py-1 rounded-full " + (dark ? "bg-gray-700 text-gray-300" : "bg-gray-100 text-gray-500")}>
                            {new Date(ev.date).toLocaleDateString()}
                          </span>
                        )}
                      </div>

                      <h3 className={"font-bold text-base " + (dark ? "text-green-400" : "text-green-700")}>{ev.title}</h3>
                      <p className={"text-sm line-clamp-2 " + (dark ? "text-gray-400" : "text-gray-500")}>{ev.description}</p>

                      {ev.isPaid ? (
  <p className={"text-sm font-semibold " + (dark ? "text-yellow-400" : "text-yellow-600")}>
    💰 Paid — RWF {Number(ev.ticketPrice).toLocaleString()}
  </p>
) : (
  <p className={"text-sm font-semibold " + (dark ? "text-green-400" : "text-green-600")}>
    🆓 Free Entry
  </p>
)}
                      {ev.cost > 0 && (
                        <p className={"text-sm font-semibold " + (dark ? "text-yellow-400" : "text-yellow-600")}>
                          💰 RWF {ev.cost.toLocaleString()}
                        </p>
                      )}
                      {ev.attendees && ev.attendees.length > 0 && (
                        <p className={"text-xs " + (dark ? "text-gray-500" : "text-gray-400")}>
                          🎟 {ev.attendees.length} attending
                        </p>
                      )}
                      {ev.createdBy && (
                        <p className={"text-xs " + (dark ? "text-gray-500" : "text-gray-400")}>
                          By <span className="font-semibold">{ev.createdBy.name}</span>
                        </p>
                      )}

                      <button
                        onClick={() => handleRSVP(ev)}
                        disabled={btn.disabled}
                        className={"mt-auto text-white font-semibold py-2.5 rounded-full text-sm transition-all shadow-sm " + btn.cls}>
                        {btn.text}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* ── Add Event Modal ─────────────────────────────────────────────────── */}
      {showAdd && (
        <Modal title="Create an Event" onClose={() => { setShowAdd(false); setImages([]); setImagePreviews([]); setFormMsg(null); }} dark={dark}>
          {formMsg && (
            <div className={"text-sm px-4 py-3 rounded-xl mb-4 " + (formMsg.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-600 border border-red-200")}>
              {formMsg.text}
            </div>
          )}
          <form onSubmit={handleAdd} className="space-y-3">

            {/* Title */}
            <div>
              <label className={labelClass}>Event Title *</label>
              <input required type="text" value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Kigali Music Festival" className={inputClass} />
            </div>

            {/* Description */}
            <div>
              <label className={labelClass}>Description *</label>
              <textarea required rows={3} value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe your event..." className={inputClass} />
            </div>

            {/* Location + Date */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Location</label>
                <input type="text" value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="Kigali" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Date</label>
                <input type="date" value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className={inputClass} />
              </div>
            </div>




{/* Free or Paid */}
<div>
  <label className={labelClass}>Entry</label>
  <div className="flex gap-3">
    <button type="button"
      onClick={() => setForm({ ...form, isPaid: false, ticketPrice: "", paymentInfo: "" })}
      className={"flex-1 py-2.5 rounded-xl text-sm font-bold border transition " +
        (!form.isPaid ? "bg-green-600 text-white border-green-600" : (dark ? "bg-gray-700 text-gray-300 border-gray-600" : "bg-gray-50 text-gray-600 border-gray-200"))}>
      🆓 Free
    </button>
    <button type="button"
      onClick={() => setForm({ ...form, isPaid: true })}
      className={"flex-1 py-2.5 rounded-xl text-sm font-bold border transition " +
        (form.isPaid ? "bg-yellow-500 text-white border-yellow-500" : (dark ? "bg-gray-700 text-gray-300 border-gray-600" : "bg-gray-50 text-gray-600 border-gray-200"))}>
      💰 Paid
    </button>
  </div>
</div>

{/* Show ticket price + payment info only if paid */}
{form.isPaid && (
  <div className="space-y-3">
    <div>
      <label className={labelClass}>Ticket Price (RWF) *</label>
      <input type="number" min="0" value={form.ticketPrice}
        onChange={(e) => setForm({ ...form, ticketPrice: e.target.value })}
        placeholder="e.g. 5000" className={inputClass} />
    </div>
    <div>
      <label className={labelClass}>Payment Instructions *</label>
      <input type="text" value={form.paymentInfo}
        onChange={(e) => setForm({ ...form, paymentInfo: e.target.value })}
        placeholder="e.g. Pay at the door — KCB Bank Kigali" className={inputClass} />
    </div>
  </div>
)}
            {/* ── Image Upload ─────────────────────────────────────────── */}
            <div>
              <label className={labelClass}>
                Images <span className="font-normal opacity-60">(up to 5 · jpg/png/webp · max 5 MB each)</span>
              </label>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageChange}
                className={
                  "block w-full text-sm file:mr-3 file:py-2 file:px-4 file:rounded-full " +
                  "file:border-0 file:text-sm file:font-semibold file:cursor-pointer transition " +
                  (dark
                    ? "text-gray-300 file:bg-gray-600 file:text-gray-200 hover:file:bg-gray-500"
                    : "text-gray-600 file:bg-green-50 file:text-green-700 hover:file:bg-green-100")
                }
              />
              {/* Previews */}
              {imagePreviews.length > 0 && (
                <div className="flex gap-2 mt-3 flex-wrap">
                  {imagePreviews.map((src, i) => (
                    <div key={i} className="relative group w-16 h-16">
                      <img src={src} alt="" className="w-16 h-16 object-cover rounded-lg border" />
                      <button
                        type="button"
                        onClick={() => removePreview(i)}
                        className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {/* ─────────────────────────────────────────────────────────── */}

            {/* Buttons */}
            <div className="flex gap-3 pt-1">
              <button
                type="submit"
                disabled={formLoading}
                className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-bold py-2.5 rounded-xl text-sm transition">
                {formLoading ? "Creating..." : "Create Event"}
              </button>
              <button
                type="button"
                onClick={() => { setShowAdd(false); setImages([]); setImagePreviews([]); setFormMsg(null); }}
                className={"flex-1 font-bold py-2.5 rounded-xl text-sm border transition " + (dark ? "border-gray-600 text-gray-300 hover:bg-gray-700" : "border-gray-200 text-gray-600 hover:bg-gray-50")}>
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}
      {ticket && (
  <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)" }}>
    <div className={"rounded-2xl shadow-2xl w-full max-w-md p-6 " + (dark ? "bg-gray-800 border border-gray-700" : "bg-white")}>
      
      {/* Header */}
      <div className="text-center mb-5">
        <div className="text-4xl mb-2">🎟️</div>
        <h2 className={"text-xl font-extrabold " + (dark ? "text-white" : "text-gray-900")}>
          {ticket.isPaid ? "Payment Required!" : "You're In! 🎉"}
        </h2>
        <p className={"text-sm mt-1 " + (dark ? "text-gray-400" : "text-gray-500")}>
          {ticket.isPaid ? "Complete your payment to confirm your spot." : "Your RSVP is confirmed!"}
        </p>
      </div>

      {/* Ticket card */}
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

      {/* Payment info if paid */}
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
      {/* ──────────────────────────────────────────────────────────────────── */}

      {/* Chat FAB */}
      <button className="fixed bottom-6 right-6 w-14 h-14 bg-green-500 hover:bg-green-600 rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-110 z-40">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="white" fillOpacity="0.3" />
        </svg>
      </button>
    </div>
  );
}
