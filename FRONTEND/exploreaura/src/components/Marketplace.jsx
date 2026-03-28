import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

const API_BASE = "http://localhost:5000/api";
const CATEGORIES = ["All", "Electronics", "Clothing", "Food", "Furniture", "Other"];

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

export default function MarketplacePage() {
  const navigate = useNavigate();
  const [dark, setDark] = useState(false);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  // Add item modal
  const [showAdd, setShowAdd] = useState(false);
  const [addImages, setAddImages] = useState([]);
  const [addImagePreviews, setAddImagePreviews] = useState([]);
 const [addForm, setAddForm] = useState({ name: "", description: "", location: "", price: "", category: "Electronics", contactPhone: "", contactWhatsApp: "", contactEmail: "" });
  const [addLoading, setAddLoading] = useState(false);
  const [addMsg, setAddMsg] = useState(null);

  // Buy / interest modal
  const [buyItem, setBuyItem] = useState(null);
  const [buyMessage, setBuyMessage] = useState("");
  const [buyLoading, setBuyLoading] = useState(false);
  const [buyMsg, setBuyMsg] = useState(null);
  const [sellerContact, setSellerContact] = useState(null);

  const isLoggedIn = !!getToken();

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await fetch(API_BASE + "/items");
      const data = await res.json();
      setItems(Array.isArray(data) ? data : []);
    } catch { setItems([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchItems(); }, []);

  const handleBuyClick = async (item) => {
  if (!isLoggedIn) { navigate("/auth"); return; }
  setBuyItem(item);
  setBuyMessage("");
  setBuyMsg(null);
  setSellerContact(null);
  try {
    const res = await fetch(`${API_BASE}/items/${item._id}`, { headers: authHeaders() });
    const full = await res.json();
    const p = JSON.parse(atob(getToken().split(".")[1]));
    const currentId = (p.id || p._id)?.toString();
    const alreadyInterested = full.interestedBuyers?.some(
      (b) => (b._id || b)?.toString() === currentId
    );
    if (alreadyInterested) {
      setSellerContact({ phone: full.contactPhone || null, whatsApp: full.contactWhatsApp || null, email: full.contactEmail || null });
    }
  } catch {}
};

const handleBuySubmit = async (e) => {
  e.preventDefault();
  setBuyLoading(true); setBuyMsg(null);
  try {
    const res = await fetch(`${API_BASE}/items/${buyItem._id}/interest`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ message: buyMessage }),
    });
    const data = await res.json();
    if (!res.ok && !data.message?.includes("already")) throw new Error(data.message || "Failed");
    const itemRes = await fetch(`${API_BASE}/items/${buyItem._id}`, { headers: authHeaders() });
    const full = await itemRes.json();
    setSellerContact({ phone: full.contactPhone || null, whatsApp: full.contactWhatsApp || null, email: full.contactEmail || null });
    setBuyMsg({ type: "success", text: data.message?.includes("already") ? "You already expressed interest." : "Interest sent! 🎉" });
    fetchItems();
  } catch (err) { setBuyMsg({ type: "error", text: err.message }); }
  finally { setBuyLoading(false); }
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

  // ── List item — FormData so multer can receive images ───────────────────────
  const handleAdd = async (e) => {
    e.preventDefault(); setAddLoading(true); setAddMsg(null);
    try {
      const formData = new FormData();
      formData.append("name",        addForm.name);
      formData.append("description", addForm.description);
      formData.append("location",    addForm.location);
      formData.append("price",       addForm.price);
      formData.append("category",    addForm.category);
      formData.append("contactPhone",    addForm.contactPhone);
formData.append("contactWhatsApp", addForm.contactWhatsApp);
formData.append("contactEmail",    addForm.contactEmail);
      // ⚠️ No Content-Type header — browser sets multipart/form-data + boundary automatically
      addImages.forEach((file) => formData.append("images", file));

      const res = await fetch(API_BASE + "/items", {
        method: "POST",
        headers: { Authorization: "Bearer " + getToken() },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");

      setAddMsg({ type: "success", text: "Item listed!" });
      setAddForm({ name: "", description: "", location: "", price: "", category: "Electronics", contactPhone: "", contactWhatsApp: "", contactEmail: "" });
      setAddImages([]); setAddImagePreviews([]);
      fetchItems();
      setTimeout(() => { setShowAdd(false); setAddMsg(null); }, 1200);
    } catch (err) { setAddMsg({ type: "error", text: err.message }); }
    finally { setAddLoading(false); }
  };
  // ────────────────────────────────────────────────────────────────────────────

  const filtered = items.filter((i) => {
    const matchCat = activeCategory === "All" || (i.category || "").toLowerCase() === activeCategory.toLowerCase();
    const q = query.toLowerCase();
    const matchQ = !q || (i.name || "").toLowerCase().includes(q) || (i.description || "").toLowerCase().includes(q);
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
      <Navbar dark={dark} toggleDark={() => setDark((d) => !d)} activePage="Marketplace" />
      <div className="pt-16">

        {/* Hero */}
        <section className="relative min-h-[320px] flex items-center justify-center overflow-hidden"
          style={{ background: "linear-gradient(135deg,#14532d 0%,#16a34a 40%,#22c55e 70%,#4ade80 100%)" }}>
          <div className="absolute top-0 left-0 w-80 h-80 rounded-full opacity-20" style={{ background: "radial-gradient(circle,#86efac,transparent)", transform: "translate(-30%,-30%)" }} />
          <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full opacity-20" style={{ background: "radial-gradient(circle,#bbf7d0,transparent)", transform: "translate(30%,30%)" }} />
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 2px 2px,white 1px,transparent 0)", backgroundSize: "28px 28px" }} />
          <div className="relative z-10 text-center px-6 max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4">Buy & Sell in Rwanda</h1>
            <p className="text-white text-lg mb-8" style={{ opacity: 0.85 }}>Find great deals or list your items for sale in your community.</p>
            <button className="bg-white text-green-700 font-bold px-10 py-3.5 rounded-full shadow-lg hover:scale-105 transition-all">Browse Items</button>
          </div>
        </section>

        {/* Search */}
        <div className={"py-8 px-6 " + (dark ? "bg-gray-800" : "bg-gray-50")}>
          <div className="max-w-3xl mx-auto flex gap-3">
            <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search items..."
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

        {/* Add Item button */}
        <div className={"flex justify-center pb-8 " + (dark ? "bg-gray-800" : "bg-gray-50")}>
          <button onClick={() => isLoggedIn ? setShowAdd(true) : navigate("/auth")}
            className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold px-12 py-3.5 rounded-full text-base shadow-lg hover:scale-105 transition-all">
            + List an Item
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
            <div className={"text-center py-20 text-sm " + (dark ? "text-gray-500" : "text-gray-400")}>No items found.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((item) => {
                const imgSrc = item.images && item.images[0] ? "http://localhost:5000" + item.images[0] : null;
                return (
                  <div key={item._id} className={cardClass}>
                    <div className={"h-44 w-full flex-shrink-0 flex items-center justify-center " + (dark ? "bg-gray-700 text-gray-500" : "bg-gray-100 text-gray-400")}>
                      {imgSrc ? <img src={imgSrc} alt={item.name} className="w-full h-full object-cover" /> : <span className="text-3xl">🛒</span>}
                    </div>
                    <div className="px-5 pb-5 flex flex-col gap-3 flex-1">
                      <div className="flex justify-between items-center mt-3">
                        {item.category && (
                          <span className={"text-xs font-semibold px-2.5 py-1 rounded-full " + (dark ? "bg-yellow-900 text-yellow-300" : "bg-yellow-50 text-yellow-600")}>
                            {item.category}
                          </span>
                        )}
                        {item.price && (
                          <span className="text-sm font-black text-green-500">
                            RWF {Number(item.price).toLocaleString()}
                          </span>
                        )}
                      </div>
                      <h3 className={"font-bold text-base " + (dark ? "text-green-400" : "text-green-700")}>{item.name}</h3>
                      <p className={"text-sm line-clamp-2 " + (dark ? "text-gray-400" : "text-gray-500")}>{item.description}</p>
                      {item.location && <p className={"text-sm " + (dark ? "text-gray-400" : "text-gray-600")}>📍 {item.location}</p>}
                      {item.seller && <p className={"text-xs " + (dark ? "text-gray-500" : "text-gray-400")}>Seller: <span className="font-semibold">{item.seller.name}</span></p>}
                      {item.interestedBuyers && item.interestedBuyers.length > 0 && (
                        <p className={"text-xs " + (dark ? "text-gray-500" : "text-gray-400")}>🛒 {item.interestedBuyers.length} interested</p>
                      )}
                      <button onClick={() => handleBuyClick(item)}
                        className="mt-auto bg-green-600 hover:bg-green-700 text-white font-semibold py-2.5 rounded-full text-sm transition-all shadow-sm">
                        {isLoggedIn ? "Buy Now" : "Login to Buy"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* ── BUY / INTEREST MODAL ─────────────────────────────────────────────── */}
      {buyItem && (
        <Modal title={"Interested in: " + buyItem.name} onClose={() => { setBuyItem(null); setSellerContact(null); setBuyMsg(null); }} dark={dark}>
          <div className={"rounded-xl p-4 mb-4 " + (dark ? "bg-gray-700" : "bg-gray-50")}>
            <p className={"text-sm font-bold mb-1 " + (dark ? "text-white" : "text-gray-800")}>{buyItem.name}</p>
            {buyItem.price && <p className="text-sm font-black text-green-500 mb-1">RWF {Number(buyItem.price).toLocaleString()}</p>}
            {buyItem.seller && <p className={"text-xs " + (dark ? "text-gray-400" : "text-gray-500")}>Seller: <span className="font-semibold">{buyItem.seller.name}</span></p>}
          </div>
          {buyMsg && (
  <div className={"text-sm px-4 py-3 rounded-xl mb-4 " + (buyMsg.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-600 border border-red-200")}>
    {buyMsg.text}
  </div>
)}
{sellerContact && (sellerContact.phone || sellerContact.whatsApp || sellerContact.email) && (
  <div className={"rounded-xl p-4 mb-4 space-y-3 " + (dark ? "bg-gray-700 border border-gray-600" : "bg-yellow-50 border border-yellow-200")}>
    <p className={"text-xs font-bold uppercase " + (dark ? "text-yellow-400" : "text-yellow-700")}>📞 Seller Contact</p>
    {sellerContact.phone    && <a href={"tel:" + sellerContact.phone}    className={"block text-sm font-semibold " + (dark ? "text-white" : "text-gray-800")}>📱 {sellerContact.phone}</a>}
    {sellerContact.whatsApp && (
      <a href={"https://wa.me/" + sellerContact.whatsApp.replace(/\D/g,"")} target="_blank" rel="noreferrer"
        className="block text-center text-sm font-bold text-white bg-green-500 hover:bg-green-600 px-4 py-2.5 rounded-xl transition">
        💬 Chat on WhatsApp
      </a>
    )}
    {sellerContact.email    && <a href={"mailto:" + sellerContact.email} className={"block text-sm font-semibold " + (dark ? "text-blue-300" : "text-blue-600")}>✉️ {sellerContact.email}</a>}
  </div>
)}
          <form onSubmit={handleBuySubmit} className="space-y-4">
            <div>
              <label className={labelClass}>Message to Seller <span className={"font-normal " + (dark ? "text-gray-500" : "text-gray-400")}>(optional)</span></label>
              <textarea rows={4} value={buyMessage} onChange={(e) => setBuyMessage(e.target.value)}
                placeholder="Tell the seller about yourself or ask a question..." className={inputClass} />
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={buyLoading}
                className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-bold py-3 rounded-xl text-sm transition">
                {buyLoading ? "Sending..." : "Express Interest 🛒"}
              </button>
              <button type="button" onClick={() => setBuyItem(null)}
                className={"flex-1 font-bold py-3 rounded-xl text-sm transition border " + (dark ? "border-gray-600 text-gray-300 hover:bg-gray-700" : "border-gray-200 text-gray-600 hover:bg-gray-50")}>
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ── ADD ITEM MODAL ───────────────────────────────────────────────────── */}
      {showAdd && (
        <Modal title="List an Item for Sale" onClose={() => { setShowAdd(false); setAddImages([]); setAddImagePreviews([]); setAddMsg(null); }} dark={dark}>
          {addMsg && (
            <div className={"text-sm px-4 py-3 rounded-xl mb-4 " + (addMsg.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-600 border border-red-200")}>
              {addMsg.text}
            </div>
          )}
          <form onSubmit={handleAdd} className="space-y-3">
            <div>
              <label className={labelClass}>Item Name *</label>
              <input required type="text" value={addForm.name} onChange={(e) => setAddForm({ ...addForm, name: e.target.value })} placeholder="e.g. iPhone 13" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Description *</label>
              <textarea required rows={3} value={addForm.description} onChange={(e) => setAddForm({ ...addForm, description: e.target.value })} placeholder="Describe your item..." className={inputClass} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Location</label>
                <input type="text" value={addForm.location} onChange={(e) => setAddForm({ ...addForm, location: e.target.value })} placeholder="Kigali" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Price (RWF)</label>
                <input type="number" value={addForm.price} onChange={(e) => setAddForm({ ...addForm, price: e.target.value })} placeholder="10000" className={inputClass} />
              </div>
            </div>
            <div>
              <label className={labelClass}>Category</label>
              <select value={addForm.category} onChange={(e) => setAddForm({ ...addForm, category: e.target.value })} className={inputClass}>
                {["Electronics","Clothing","Food","Furniture","Other"].map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            {/* Contact Info */}
<div>
  <label className={labelClass}>Your Phone Number</label>
  <input type="text" value={addForm.contactPhone} onChange={(e) => setAddForm({ ...addForm, contactPhone: e.target.value })} placeholder="+250 7XX XXX XXX" className={inputClass} />
</div>
<div>
  <label className={labelClass}>WhatsApp Number</label>
  <input type="text" value={addForm.contactWhatsApp} onChange={(e) => setAddForm({ ...addForm, contactWhatsApp: e.target.value })} placeholder="+250 7XX XXX XXX" className={inputClass} />
</div>
<div>
  <label className={labelClass}>Contact Email</label>
  <input type="email" value={addForm.contactEmail} onChange={(e) => setAddForm({ ...addForm, contactEmail: e.target.value })} placeholder="you@email.com" className={inputClass} />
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
                {addLoading ? "Listing..." : "List Item"}
              </button>
              <button type="button" onClick={() => { setShowAdd(false); setAddImages([]); setAddImagePreviews([]); setAddMsg(null); }}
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
