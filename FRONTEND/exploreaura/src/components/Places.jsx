import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

const API_BASE = "http://localhost:5000/api";
const CATEGORIES = ["All", "Restaurant", "Hotel", "Park", "Shopping", "Other"];

function getToken() { return localStorage.getItem("token") || sessionStorage.getItem("token"); }
function authHeaders() { return { "Content-Type": "application/json", Authorization: "Bearer " + getToken() }; }
function getCurrentUserId() {
  const token = getToken();
  if (!token) return null;
  try { const p = JSON.parse(atob(token.split(".")[1])); return p.id || p._id; } catch { return null; }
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

function StarDisplay({ value, count, dark, size = "sm" }) {
  const avg = value || 0;
  return (
    <div className="flex items-center gap-1.5">
      <StarRating value={Math.round(avg)} size={size} dark={dark} />
      <span className={"text-xs font-bold " + (dark ? "text-yellow-400" : "text-yellow-600")}>
        {avg > 0 ? avg.toFixed(1) : "No ratings"}
      </span>
      {count > 0 && <span className={"text-xs " + (dark ? "text-gray-500" : "text-gray-400")}>({count})</span>}
    </div>
  );
}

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

function PlaceDetailModal({ place, dark, onClose, currentUserId, onSave, onUnsave }) {
  const [reviews, setReviews] = useState(place.reviews || []);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewMsg, setReviewMsg] = useState(null);
  const [editingReview, setEditingReview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyLoading, setReplyLoading] = useState(false);

  const isOwner = (place.addedBy?._id || place.addedBy)?.toString() === currentUserId?.toString();
  const isSaved = place.savedBy?.some((id) => (id._id || id)?.toString() === currentUserId?.toString());
  const imgSrc = place.images?.[0] ? "http://localhost:5000" + place.images[0] : null;
  const myReview = reviews.find(r => (r.user?._id || r.user)?.toString() === currentUserId?.toString());
  const avgRating = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) : 0;

  const inputClass = dark
    ? "w-full border border-gray-600 rounded-xl px-4 py-2.5 text-sm bg-gray-700 text-white placeholder-gray-400 outline-none focus:border-green-500 transition"
    : "w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-gray-50 text-gray-800 outline-none focus:border-green-500 transition";
  const labelClass = "block text-xs font-bold mb-1.5 " + (dark ? "text-gray-300" : "text-gray-600");

  useEffect(() => {
    if (myReview && editingReview) {
      setRating(myReview.rating);
      setComment(myReview.comment || "");
    }
  }, [editingReview]);

  const handleReviewSubmit = async () => {
    if (!rating) { setReviewMsg({ type: "error", text: "Please select a star rating" }); return; }
    setReviewLoading(true); setReviewMsg(null);
    try {
      const res = await fetch(`${API_BASE}/places/${place._id}/review`, {
        method: "POST", headers: authHeaders(),
        body: JSON.stringify({ rating, comment }),
      });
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
      const res = await fetch(`${API_BASE}/places/${place._id}/review/reply`, {
        method: "POST", headers: authHeaders(),
        body: JSON.stringify({ reviewId, reply: replyText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
      // Update that review's ownerReply locally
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

        {/* Header */}
        <div className="h-48 rounded-t-2xl relative overflow-hidden" style={{ background: "linear-gradient(135deg,#14532d,#16a34a,#22c55e)" }}>
          {imgSrc && <img src={imgSrc} alt="" className="w-full h-full object-cover opacity-60" />}
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition">✕</button>
          <div className="absolute -bottom-6 left-6 w-12 h-12 rounded-xl bg-white shadow-md flex items-center justify-center text-2xl">📍</div>
        </div>

        <div className="p-6 pt-10">
          <h2 className={"text-2xl font-extrabold mb-1 " + (dark ? "text-white" : "text-gray-900")}>{place.name}</h2>
          {place.addedBy && <p className={"text-sm mb-3 " + (dark ? "text-gray-400" : "text-gray-500")}>Added by <span className="font-semibold text-green-500">{place.addedBy.name}</span></p>}

          <div className="mb-4">
            <StarDisplay value={avgRating} count={reviews.length} dark={dark} size="md" />
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            {place.location && <span className={"text-xs font-semibold px-3 py-1.5 rounded-full " + (dark ? "bg-gray-700 text-gray-300" : "bg-gray-100 text-gray-600")}>📍 {place.location}</span>}
            {place.category && <span className={"text-xs font-semibold px-3 py-1.5 rounded-full " + (dark ? "bg-purple-900 text-purple-300" : "bg-purple-50 text-purple-600")}>{place.category}</span>}
          </div>

          <div className={"rounded-xl p-4 mb-5 " + (dark ? "bg-gray-700" : "bg-gray-50")}>
            <p className={"text-sm leading-relaxed " + (dark ? "text-gray-300" : "text-gray-700")}>{place.description}</p>
          </div>

          {/* Save button */}
          {!isOwner && currentUserId && (
            <div className="mb-6">
              {saveMsg && <div className={"text-sm px-4 py-2 rounded-xl mb-2 " + (saveMsg.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : saveMsg.type === "info" ? "bg-blue-50 text-blue-700 border border-blue-200" : "bg-red-50 text-red-600 border border-red-200")}>{saveMsg.text}</div>}
              <button onClick={handleSave} disabled={saving}
                className={"w-full font-bold py-3 rounded-xl text-sm transition " + (isSaved ? "bg-gray-100 text-gray-600 hover:bg-gray-200 border border-gray-200" : "bg-green-600 hover:bg-green-700 text-white")}>
                {saving ? "..." : isSaved ? "🔖 Saved — Click to Unsave" : "🔖 Save This Place"}
              </button>
            </div>
          )}
          {isOwner && (
            <div className={"rounded-xl p-3 text-center text-sm font-bold mb-6 " + (dark ? "bg-gray-700 text-green-400" : "bg-green-50 text-green-700 border border-green-200")}>
              This is your place — {reviews.length} review{reviews.length !== 1 ? "s" : ""}
            </div>
          )}

          {/* Reviews Section */}
          <div className={"border-t pt-5 " + (dark ? "border-gray-700" : "border-gray-100")}>
            <h3 className={"font-extrabold text-base mb-4 " + (dark ? "text-white" : "text-gray-800")}>
              ⭐ Reviews
              {reviews.length > 0 && <span className={"text-xs font-bold px-2 py-0.5 rounded-full ml-2 " + (dark ? "bg-yellow-900 text-yellow-300" : "bg-yellow-100 text-yellow-700")}>{reviews.length}</span>}
            </h3>

            {/* Write review form — only for non-owners */}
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
                        className={"text-xs font-bold px-3 py-1.5 rounded-lg transition " + (dark ? "bg-gray-600 text-gray-200 hover:bg-gray-500" : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200")}>
                        ✏️ Edit
                      </button>
                      <button onClick={handleDeleteReview} disabled={reviewLoading}
                        className="text-xs font-bold px-3 py-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition border border-red-100">
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div>
                      <label className={labelClass}>Your Rating *</label>
                      <StarRating value={rating} onChange={setRating} dark={dark} />
                    </div>
                    <div>
                      <label className={labelClass}>Comment <span className="font-normal opacity-60">(optional)</span></label>
                      <textarea rows={3} value={comment} onChange={(e) => setComment(e.target.value)}
                        placeholder="Share your experience of this place..." className={inputClass} />
                    </div>
                    {reviewMsg && <div className={"text-sm px-3 py-2 rounded-lg " + (reviewMsg.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-600 border border-red-200")}>{reviewMsg.text}</div>}
                    <div className="flex gap-2">
                      <button onClick={handleReviewSubmit} disabled={reviewLoading}
                        className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-bold py-2.5 rounded-xl text-sm transition">
                        {reviewLoading ? "Saving..." : myReview ? "Update Review" : "Post Review ⭐"}
                      </button>
                      {editingReview && (
                        <button onClick={() => { setEditingReview(false); setRating(0); setComment(""); setReviewMsg(null); }}
                          className={"font-bold py-2.5 px-4 rounded-xl text-sm transition border " + (dark ? "border-gray-600 text-gray-300 hover:bg-gray-700" : "border-gray-200 text-gray-600 hover:bg-gray-50")}>
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Reviews list */}
            {reviews.length === 0 ? (
              <p className={"text-sm text-center py-8 " + (dark ? "text-gray-500" : "text-gray-400")}>No reviews yet — be the first to review!</p>
            ) : (
              <div className="space-y-4">
                {reviews.map((r, i) => (
                  <div key={r._id || i} className={"rounded-xl p-4 border " + (dark ? "bg-gray-700 border-gray-600" : "bg-white border-gray-100 shadow-sm")}>
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center text-white text-sm font-black flex-shrink-0">
                          {(r.user?.name || "?").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className={"text-sm font-bold " + (dark ? "text-white" : "text-gray-800")}>{r.user?.name || "User"}</p>
                          <p className={"text-xs " + (dark ? "text-gray-500" : "text-gray-400")}>{new Date(r.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <StarRating value={r.rating} dark={dark} size="sm" />
                    </div>

                    {r.comment && <p className={"text-sm mb-3 " + (dark ? "text-gray-300" : "text-gray-700")}>{r.comment}</p>}

                    {/* Owner reply display */}
                    {r.ownerReply && (
                      <div className={"rounded-lg p-3 mt-2 " + (dark ? "bg-gray-600 border border-gray-500" : "bg-green-50 border border-green-100")}>
                        <p className={"text-xs font-bold mb-1 " + (dark ? "text-green-400" : "text-green-700")}>🏠 Owner Reply</p>
                        <p className={"text-xs " + (dark ? "text-gray-300" : "text-gray-600")}>{r.ownerReply}</p>
                      </div>
                    )}

                    {/* Owner reply form */}
                    {isOwner && !r.ownerReply && (
                      replyingTo === (r._id || i) ? (
                        <div className="mt-3 space-y-2">
                          <textarea rows={2} value={replyText} onChange={(e) => setReplyText(e.target.value)}
                            placeholder="Write your reply..." className={inputClass} />
                          <div className="flex gap-2">
                            <button onClick={() => handleReply(r._id)} disabled={replyLoading || !replyText.trim()}
                              className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-bold py-2 rounded-lg text-xs transition">
                              {replyLoading ? "Sending..." : "Send Reply"}
                            </button>
                            <button onClick={() => { setReplyingTo(null); setReplyText(""); }}
                              className={"font-bold py-2 px-3 rounded-lg text-xs transition border " + (dark ? "border-gray-500 text-gray-300 hover:bg-gray-600" : "border-gray-200 text-gray-600 hover:bg-gray-50")}>
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button onClick={() => setReplyingTo(r._id || i)}
                          className={"text-xs font-bold mt-2 px-3 py-1.5 rounded-lg transition " + (dark ? "bg-gray-600 text-gray-200 hover:bg-gray-500" : "bg-gray-100 text-gray-600 hover:bg-gray-200")}>
                          💬 Reply to this review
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

export default function PlacesPage() {
  const navigate = useNavigate();
  const [dark, setDark] = useState(false);
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [detailPlace, setDetailPlace] = useState(null);

  const [showAdd, setShowAdd] = useState(false);
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [form, setForm] = useState({ name: "", description: "", location: "", category: "Restaurant", website: "" });
  const [formLoading, setFormLoading] = useState(false);
  const [formMsg, setFormMsg] = useState(null);

  const isLoggedIn = !!getToken();
  const currentUserId = getCurrentUserId();

  const fetchPlaces = async () => {
    setLoading(true);
    try {
      const res = await fetch(API_BASE + "/places");
      const data = await res.json();
      setPlaces(Array.isArray(data) ? data : []);
    } catch { setPlaces([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchPlaces(); }, []);

  const handleViewPlace = async (place) => {
    if (!isLoggedIn) { navigate("/auth"); return; }
    try {
      const res = await fetch(`${API_BASE}/places/${place._id}`);
      const data = await res.json();
      setDetailPlace(data);
    } catch { setDetailPlace(place); }
  };

  const handleSavePlace   = async (id) => { const res = await fetch(`${API_BASE}/places/${id}/save`,   { method: "POST",   headers: authHeaders() }); if (!res.ok) throw new Error((await res.json()).message); fetchPlaces(); };
  const handleUnsavePlace = async (id) => { const res = await fetch(`${API_BASE}/places/${id}/unsave`, { method: "DELETE", headers: authHeaders() }); if (!res.ok) throw new Error((await res.json()).message); fetchPlaces(); };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files).slice(0, 5);
    setImages(files);
    setImagePreviews(files.map((f) => URL.createObjectURL(f)));
  };
  const removePreview = (idx) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
    setImagePreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleAdd = async (e) => {
    e.preventDefault(); setFormLoading(true); setFormMsg(null);
    try {
      const formData = new FormData();
      formData.append("name",        form.name);
      formData.append("description", form.description);
      formData.append("location",    form.location);
      formData.append("category",    form.category);
      if (form.website) formData.append("website", form.website);
      images.forEach((file) => formData.append("images", file));
      const res = await fetch(API_BASE + "/places", {
        method: "POST", headers: { Authorization: "Bearer " + getToken() }, body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
      setFormMsg({ type: "success", text: "Place added!" });
      setForm({ name: "", description: "", location: "", category: "Restaurant", website: "" });
      setImages([]); setImagePreviews([]);
      fetchPlaces();
      setTimeout(() => { setShowAdd(false); setFormMsg(null); }, 1200);
    } catch (err) { setFormMsg({ type: "error", text: err.message }); }
    finally { setFormLoading(false); }
  };

  const filtered = places.filter((p) => {
    const matchCat = activeCategory === "All" || (p.category || "").toLowerCase() === activeCategory.toLowerCase();
    const q = query.toLowerCase();
    return matchCat && (!q || (p.name || "").toLowerCase().includes(q) || (p.description || "").toLowerCase().includes(q));
  });

  const inputClass = dark
    ? "w-full border border-gray-600 rounded-xl px-4 py-2.5 text-sm bg-gray-700 text-white placeholder-gray-400 outline-none focus:border-green-500 transition"
    : "w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-gray-50 text-gray-800 outline-none focus:border-green-500 transition";
  const labelClass = "block text-xs font-bold mb-1.5 " + (dark ? "text-gray-300" : "text-gray-600");
  const cardClass = dark
    ? "bg-gray-800 rounded-2xl shadow-sm hover:shadow-md border border-gray-700 flex flex-col transition-all duration-200 hover:-translate-y-0.5 overflow-hidden"
    : "bg-white rounded-2xl shadow-sm hover:shadow-md border border-gray-100 flex flex-col transition-all duration-200 hover:-translate-y-0.5 overflow-hidden";
  const categoryEmoji = { Restaurant: "🍽", Hotel: "🏨", Park: "🌳", Shopping: "🛍", Other: "📍" };

  return (
    <div className={dark ? "min-h-screen bg-gray-900" : "min-h-screen bg-gray-50"}>
      <Navbar dark={dark} toggleDark={() => setDark((d) => !d)} activePage="Places" />
      <div className="pt-16">

        <section className="relative min-h-[320px] flex items-center justify-center overflow-hidden"
          style={{ background: "linear-gradient(135deg,#14532d 0%,#16a34a 40%,#22c55e 70%,#4ade80 100%)" }}>
          <div className="absolute top-0 left-0 w-80 h-80 rounded-full opacity-20" style={{ background: "radial-gradient(circle,#86efac,transparent)", transform: "translate(-30%,-30%)" }} />
          <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full opacity-20" style={{ background: "radial-gradient(circle,#bbf7d0,transparent)", transform: "translate(30%,30%)" }} />
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 2px 2px,white 1px,transparent 0)", backgroundSize: "28px 28px" }} />
          <div className="relative z-10 text-center px-6 max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4">Discover Places in Rwanda</h1>
            <p className="text-white text-lg mb-8" style={{ opacity: 0.85 }}>Explore restaurants, hotels, parks and hidden gems across Rwanda.</p>
            <button className="bg-white text-green-700 font-bold px-10 py-3.5 rounded-full shadow-lg hover:scale-105 transition-all">Explore Places</button>
          </div>
        </section>

        <div className={"py-8 px-6 " + (dark ? "bg-gray-800" : "bg-gray-50")}>
          <div className="max-w-3xl mx-auto flex gap-3">
            <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search places..."
              className={"flex-1 border rounded-full px-5 py-3 text-sm outline-none shadow-sm " + (dark ? "border-gray-600 bg-gray-700 text-white placeholder-gray-400" : "border-gray-200 bg-white text-gray-800")} />
            <button className="bg-green-600 hover:bg-green-700 text-white font-semibold px-7 py-3 rounded-full text-sm shadow-md">Search</button>
          </div>
        </div>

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

        <div className={"flex justify-center pb-8 " + (dark ? "bg-gray-800" : "bg-gray-50")}>
          <button onClick={() => isLoggedIn ? setShowAdd(true) : navigate("/auth")}
            className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold px-12 py-3.5 rounded-full text-base shadow-lg hover:scale-105 transition-all">
            + Add a Place
          </button>
        </div>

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
            <div className={"text-center py-20 text-sm " + (dark ? "text-gray-500" : "text-gray400")}>No places found.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((place) => {
                const imgSrc = place.images && place.images[0] ? "http://localhost:5000" + place.images[0] : null;
                const avgRating = place.reviews?.length ? (place.reviews.reduce((s, r) => s + r.rating, 0) / place.reviews.length) : 0;
                return (
                  <div key={place._id} className={cardClass}>
                    <div className={"h-44 w-full flex-shrink-0 flex items-center justify-center " + (dark ? "bg-gray-700 text-gray-500" : "bg-gray-100 text-gray-400")}>
                      {imgSrc ? <img src={imgSrc} alt={place.name} className="w-full h-full object-cover" /> : <span className="text-3xl">{categoryEmoji[place.category] || "📍"}</span>}
                    </div>
                    <div className="px-5 pb-5 flex flex-col gap-2 flex-1">
                      {place.category && (
                        <span className={"text-xs font-semibold px-2.5 py-1 rounded-full w-fit mt-3 " + (dark ? "bg-purple-900 text-purple-300" : "bg-purple-50 text-purple-600")}>
                          {categoryEmoji[place.category]} {place.category}
                        </span>
                      )}
                      <h3 className={"font-bold text-base " + (dark ? "text-green-400" : "text-green-700")}>{place.name}</h3>
                      <StarDisplay value={avgRating} count={place.reviews?.length || 0} dark={dark} />
                      <p className={"text-sm line-clamp-2 " + (dark ? "text-gray-400" : "text-gray-500")}>{place.description}</p>
                      {place.location && <p className={"text-sm " + (dark ? "text-gray-400" : "text-gray-600")}>📍 {place.location}</p>}
                      {place.addedBy && <p className={"text-xs " + (dark ? "text-gray-500" : "text-gray-400")}>Added by <span className="font-semibold">{place.addedBy.name}</span></p>}
                      <button onClick={() => handleViewPlace(place)}
                        className="mt-auto bg-green-600 hover:bg-green-700 text-white font-semibold py-2.5 rounded-full text-sm transition-all shadow-sm">
                        View Details & Reviews
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {detailPlace && (
        <PlaceDetailModal
          place={detailPlace}
          dark={dark}
          onClose={() => { setDetailPlace(null); fetchPlaces(); }}
          currentUserId={currentUserId}
          onSave={handleSavePlace}
          onUnsave={handleUnsavePlace}
        />
      )}

      {showAdd && (
        <Modal title="Add a Place" onClose={() => { setShowAdd(false); setImages([]); setImagePreviews([]); setFormMsg(null); }} dark={dark}>
          {formMsg && (
            <div className={"text-sm px-4 py-3 rounded-xl mb-4 " + (formMsg.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-600 border border-red-200")}>
              {formMsg.text}
            </div>
          )}
          <form onSubmit={handleAdd} className="space-y-3">
            <div>
              <label className={labelClass}>Place Name *</label>
              <input required type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Kigali Convention Centre" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Description *</label>
              <textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe this place..." className={inputClass} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Location</label>
                <input type="text" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Kigali" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Category</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputClass}>
                  {["Restaurant","Hotel","Park","Shopping","Other"].map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className={labelClass}>Website <span className="font-normal opacity-60">(optional)</span></label>
              <input type="url" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="https://example.com" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Images <span className="font-normal opacity-60">(up to 5 · jpg/png/webp)</span></label>
              <input type="file" multiple accept="image/*" onChange={handleImageChange}
                className={"block w-full text-sm file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:cursor-pointer transition " +
                  (dark ? "text-gray-300 file:bg-gray-600 file:text-gray-200 hover:file:bg-gray-500" : "text-gray-600 file:bg-green-50 file:text-green-700 hover:file:bg-green-100")} />
              {imagePreviews.length > 0 && (
                <div className="flex gap-2 mt-3 flex-wrap">
                  {imagePreviews.map((src, i) => (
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
              <button type="submit" disabled={formLoading}
                className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-bold py-2.5 rounded-xl text-sm transition">
                {formLoading ? "Adding..." : "Add Place"}
              </button>
              <button type="button" onClick={() => { setShowAdd(false); setImages([]); setImagePreviews([]); setFormMsg(null); }}
                className={"flex-1 font-bold py-2.5 rounded-xl text-sm border transition " + (dark ? "border-gray-600 text-gray-300 hover:bg-gray-700" : "border-gray-200 text-gray-600 hover:bg-gray-50")}>
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}

      <button className="fixed bottom-6 right-6 w-14 h-14 bg-green-500 hover:bg-green-600 rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-110 z-40">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="white" fillOpacity="0.3" />
        </svg>
      </button>
    </div>
  );
}
