import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

const API_BASE = "http://localhost:5000/api";
const CATEGORIES = ["All", "Tech", "Marketing", "Design", "Data", "Other"];
const APPLICATION_FIELDS = [
  { key: "fullName",      label: "Full Name" },
  { key: "phone",         label: "Phone Number" },
  { key: "age",           label: "Age" },
  { key: "experience",    label: "Experience" },
  { key: "availability",  label: "Availability" },
  { key: "languages",     label: "Languages" },
  { key: "references",    label: "References" },
  { key: "cvLink",        label: "CV Link" },
];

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

function JobCard({ job, dark, onApply, isLoggedIn }) {
  const imgSrc = job.images && job.images[0] ? "http://localhost:5000" + job.images[0] : null;
  const cardClass = dark
    ? "bg-gray-800 rounded-2xl shadow-sm hover:shadow-md border border-gray-700 flex flex-col transition-all duration-200 hover:-translate-y-0.5 overflow-hidden"
    : "bg-white rounded-2xl shadow-sm hover:shadow-md border border-gray-100 flex flex-col transition-all duration-200 hover:-translate-y-0.5 overflow-hidden";
  return (
    <div className={cardClass}>
      {/* Card image */}
      <div className={"h-40 w-full flex-shrink-0 flex items-center justify-center " + (dark ? "bg-gray-700 text-gray-500" : "bg-gray-100 text-gray-400")}>
        {imgSrc ? <img src={imgSrc} alt={job.title} className="w-full h-full object-cover" /> : <span className="text-3xl">💼</span>}
      </div>

      <div className="p-5 flex flex-col gap-3 flex-1">
        <div>
          <h3 className={"text-lg font-bold mb-1 " + (dark ? "text-green-400" : "text-green-600")}>{job.title}</h3>
          {job.postedBy && (
            <p className={"text-xs mb-2 " + (dark ? "text-gray-500" : "text-gray-400")}>
              Posted by <span className="font-semibold">{job.postedBy.name}</span>
            </p>
          )}
          <p className={"text-sm leading-relaxed line-clamp-3 " + (dark ? "text-gray-400" : "text-gray-600")}>{job.description}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {job.location && (
            <span className={"text-xs px-2.5 py-1 rounded-full font-semibold " + (dark ? "bg-gray-700 text-gray-300" : "bg-gray-100 text-gray-600")}>
              📍 {job.location}
            </span>
          )}
          {job.pay && (
            <span className={"text-xs font-bold px-2.5 py-1 rounded-full " + (dark ? "bg-green-900 text-green-300" : "bg-green-50 text-green-600")}>
              💰 ${job.pay}
            </span>
          )}
          {job.category && (
            <span className={"text-xs font-semibold px-2.5 py-1 rounded-full " + (dark ? "bg-blue-900 text-blue-300" : "bg-blue-50 text-blue-600")}>
              {job.category}
            </span>
          )}
          {job.date && (
            <span className={"text-xs font-semibold px-2.5 py-1 rounded-full " + (dark ? "bg-gray-700 text-gray-300" : "bg-gray-100 text-gray-500")}>
              📅 {new Date(job.date).toLocaleDateString()}
            </span>
          )}
        </div>

        {job.applications && job.applications.length > 0 && (
          <p className={"text-xs " + (dark ? "text-gray-500" : "text-gray-400")}>
            👤 {job.applications.length} applicant{job.applications.length !== 1 ? "s" : ""}
          </p>
        )}

        <button
          onClick={() => onApply(job)}
          className="mt-auto bg-green-600 hover:bg-green-700 text-white font-semibold py-2.5 rounded-full text-sm transition-all shadow-sm">
          {isLoggedIn ? "Apply Now" : "Login to Apply"}
        </button>
      </div>
    </div>
  );
}

export default function JobsPage() {
  const navigate = useNavigate();
  const [dark, setDark] = useState(false);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  // Add job modal
  const [showAdd, setShowAdd] = useState(false);
  const [addImages, setAddImages] = useState([]);
  const [addImagePreviews, setAddImagePreviews] = useState([]);
  const [addForm, setAddForm] = useState({ title: "", description: "", location: "", pay: "", date: "", category: "Tech", contactEmail: "", requiredFields: [] });
  const [addLoading, setAddLoading] = useState(false);
  const [addMsg, setAddMsg] = useState(null);

  // Apply modal
  const [applyJob, setApplyJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [applyLoading, setApplyLoading] = useState(false);
  const [applyMsg, setApplyMsg] = useState(null);
  const [answers, setAnswers] = useState({}); // for dynamic application fields

  const isLoggedIn = !!getToken();

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const res = await fetch(API_BASE + "/jobs");
      const data = await res.json();
      setJobs(Array.isArray(data) ? data : []);
    } catch { setJobs([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchJobs(); }, []);

  const handleApplyClick = (job) => {
    if (!isLoggedIn) { navigate("/auth"); return; }
    setApplyJob(job);
    setAnswers({});
    setApplyMsg(null);
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    setApplyLoading(true); setApplyMsg(null);
    try {
      const res = await fetch(`${API_BASE}/jobs/${applyJob._id}/apply`, {
        method: "POST",
        headers: authHeaders(),
       body: JSON.stringify({ answers, coverLetter }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to apply");
      setApplyMsg({ type: "success", text: "Application submitted! 🎉" });
      setTimeout(() => { setApplyJob(null); setApplyMsg(null); }, 2000);
    } catch (err) {
      setApplyMsg({ type: "error", text: err.message });
    } finally { setApplyLoading(false); }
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

  // ── Post job — FormData so multer can receive images ────────────────────────
  const handleAddJob = async (e) => {
    e.preventDefault();
    setAddLoading(true); setAddMsg(null);
    try {
      const formData = new FormData();
      formData.append("title",       addForm.title);
      formData.append("description", addForm.description);
      formData.append("location",    addForm.location);
      formData.append("pay",         addForm.pay);
      formData.append("date",        addForm.date);
      formData.append("category",    addForm.category);
      formData.append("contactEmail", addForm.contactEmail);
formData.append("requiredFields", JSON.stringify(addForm.requiredFields));
      // attach images — do NOT set Content-Type, browser handles it
      addImages.forEach((file) => formData.append("images", file));

      const res = await fetch(API_BASE + "/jobs", {
        method: "POST",
        headers: { Authorization: "Bearer " + getToken() },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");

      setAddMsg({ type: "success", text: "Job posted!" });
      setAddForm({ title: "", description: "", location: "", pay: "", date: "", category: "Tech" });
      setAddImages([]); setAddImagePreviews([]);
      fetchJobs();
      setTimeout(() => { setShowAdd(false); setAddMsg(null); }, 1200);
    } catch (err) { setAddMsg({ type: "error", text: err.message }); }
    finally { setAddLoading(false); }
  };
  // ────────────────────────────────────────────────────────────────────────────

  const filtered = jobs.filter((j) => {
    const matchCat = activeCategory === "All" || (j.category || "").toLowerCase() === activeCategory.toLowerCase();
    const q = query.toLowerCase();
    const matchQ = !q || (j.title || "").toLowerCase().includes(q) || (j.description || "").toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const inputClass = dark
    ? "w-full border border-gray-600 rounded-xl px-4 py-2.5 text-sm bg-gray-700 text-white placeholder-gray-400 outline-none focus:border-green-500 transition"
    : "w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-gray-50 text-gray-800 outline-none focus:border-green-500 transition";
  const labelClass = "block text-xs font-bold mb-1.5 " + (dark ? "text-gray-300" : "text-gray-600");

  return (
    <div className={dark ? "min-h-screen bg-gray-900" : "min-h-screen bg-gray-50"}>
      <Navbar dark={dark} toggleDark={() => setDark((d) => !d)} activePage="Jobs" />
      <div className="pt-16">

        {/* Hero */}
        <section className="relative min-h-[320px] flex items-center justify-center overflow-hidden"
          style={{ background: "linear-gradient(135deg,#14532d 0%,#16a34a 40%,#22c55e 70%,#4ade80 100%)" }}>
          <div className="absolute top-0 left-0 w-80 h-80 rounded-full opacity-20" style={{ background: "radial-gradient(circle,#86efac,transparent)", transform: "translate(-30%,-30%)" }} />
          <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full opacity-20" style={{ background: "radial-gradient(circle,#bbf7d0,transparent)", transform: "translate(30%,30%)" }} />
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 2px 2px,white 1px,transparent 0)", backgroundSize: "28px 28px" }} />
          <div className="relative z-10 text-center px-6 max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4 leading-tight">Find Your Dream Job in Rwanda</h1>
            <p className="text-white text-lg mb-8" style={{ opacity: 0.85 }}>Explore exciting career opportunities and connect with top employers.</p>
            <button className="bg-white text-green-700 font-bold px-10 py-3.5 rounded-full shadow-lg hover:scale-105 transition-all">Browse Jobs</button>
          </div>
        </section>

        {/* Search */}
        <div className={"py-8 px-6 " + (dark ? "bg-gray-800" : "bg-gray-50")}>
          <div className="max-w-3xl mx-auto flex gap-3">
            <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search jobs by title, description or category..."
              className={"flex-1 border rounded-full px-5 py-3 text-sm outline-none shadow-sm transition " + (dark ? "border-gray-600 bg-gray-700 text-white placeholder-gray-400" : "border-gray-200 bg-white text-gray-800")} />
            <button className="bg-green-600 hover:bg-green-700 text-white font-semibold px-7 py-3 rounded-full text-sm transition-all shadow-md">Search</button>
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

        {/* Add Job button */}
        <div className={"flex justify-center pb-8 " + (dark ? "bg-gray-800" : "bg-gray-50")}>
          <button onClick={() => isLoggedIn ? setShowAdd(true) : navigate("/auth")}
            className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold px-12 py-3.5 rounded-full text-base shadow-lg hover:scale-105 transition-all">
            + Post a Job
          </button>
        </div>

        {/* Cards */}
        <main className={"max-w-7xl mx-auto px-6 pb-16 " + (dark ? "bg-gray-900" : "bg-gray-50")}>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0,1,2,3,4,5].map((i) => (
                <div key={i} className={"animate-pulse rounded-2xl border " + (dark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-100")}>
                  <div className={"h-40 " + (dark ? "bg-gray-700" : "bg-gray-200")} />
                  <div className="p-5 space-y-3">
                    <div className={"h-5 rounded w-2/3 " + (dark ? "bg-gray-700" : "bg-gray-200")} />
                    <div className={"h-4 rounded w-full " + (dark ? "bg-gray-700" : "bg-gray-200")} />
                    <div className={"h-10 rounded-full mt-4 " + (dark ? "bg-gray-700" : "bg-gray-200")} />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className={"text-center py-20 text-sm " + (dark ? "text-gray-500" : "text-gray-400")}>No jobs found.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((job) => (
                <JobCard key={job._id} job={job} dark={dark} isLoggedIn={isLoggedIn} onApply={handleApplyClick} />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* ── APPLY MODAL ─────────────────────────────────────────────────────── */}
      {applyJob && (
        <Modal title={"Apply for: " + applyJob.title} onClose={() => setApplyJob(null)} dark={dark}>
          <div className={"rounded-xl p-4 mb-4 " + (dark ? "bg-gray-700" : "bg-gray-50")}>
            <p className={"text-xs font-semibold mb-1 " + (dark ? "text-gray-400" : "text-gray-500")}>
              📍 {applyJob.location}{applyJob.pay && <span className="ml-2 text-green-500 font-bold">${applyJob.pay}</span>}
            </p>
            <p className={"text-xs line-clamp-2 " + (dark ? "text-gray-400" : "text-gray-600")}>{applyJob.description}</p>
          </div>

          {applyMsg && (
            <div className={"text-sm px-4 py-3 rounded-xl mb-4 " + (applyMsg.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-600 border border-red-200")}>
              {applyMsg.text}
            </div>
          )}

          <form onSubmit={handleApplySubmit} className="space-y-4">
  {(applyJob.requiredFields && applyJob.requiredFields.length > 0)
    ? applyJob.requiredFields.map((field) => (
        <div key={field}>
          <label className={labelClass}>
            {APPLICATION_FIELDS.find((f) => f.key === field)?.label || field} *
          </label>
          <input required type="text" value={answers[field] || ""}
            onChange={(e) => setAnswers((prev) => ({ ...prev, [field]: e.target.value }))}
            placeholder={APPLICATION_FIELDS.find((f) => f.key === field)?.label}
            className={inputClass} />
        </div>
      ))
    : <div>
        <label className={labelClass}>Cover Letter <span className="font-normal opacity-60">(optional)</span></label>
        <textarea rows={5} value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)}
          placeholder="Tell the employer why you're a great fit..."
          className={inputClass} />
      </div>
  }
  <div className="flex gap-3">
    <button type="submit" disabled={applyLoading}
      className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-bold py-3 rounded-xl text-sm transition">
      {applyLoading ? "Submitting..." : "Submit Application 🚀"}
    </button>
    <button type="button" onClick={() => setApplyJob(null)}
      className={"flex-1 font-bold py-3 rounded-xl text-sm transition border " + (dark ? "border-gray-600 text-gray-300 hover:bg-gray-700" : "border-gray-200 text-gray-600 hover:bg-gray-50")}>
      Cancel
    </button>
  </div>
</form>
        </Modal>
      )}

      {/* ── ADD JOB MODAL ────────────────────────────────────────────────────── */}
      {showAdd && (
        <Modal title="Post a Job Offer" onClose={() => { setShowAdd(false); setAddImages([]); setAddImagePreviews([]); setAddMsg(null); }} dark={dark}>
          {addMsg && (
            <div className={"text-sm px-4 py-3 rounded-xl mb-4 " + (addMsg.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-600 border border-red-200")}>
              {addMsg.text}
            </div>
          )}
          <form onSubmit={handleAddJob} className="space-y-3">
            <div>
              <label className={labelClass}>Job Title *</label>
              <input required type="text" value={addForm.title}
                onChange={(e) => setAddForm({ ...addForm, title: e.target.value })}
                placeholder="e.g. Software Engineer" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Description *</label>
              <textarea required rows={3} value={addForm.description}
                onChange={(e) => setAddForm({ ...addForm, description: e.target.value })}
                placeholder="Describe the role..." className={inputClass} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Location</label>
                <input type="text" value={addForm.location}
                  onChange={(e) => setAddForm({ ...addForm, location: e.target.value })}
                  placeholder="Kigali" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Pay ($)</label>
                <input type="number" value={addForm.pay}
                  onChange={(e) => setAddForm({ ...addForm, pay: e.target.value })}
                  placeholder="500" className={inputClass} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Date</label>
                <input type="date" value={addForm.date}
                  onChange={(e) => setAddForm({ ...addForm, date: e.target.value })}
                  className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Category</label>
                <select value={addForm.category}
                  onChange={(e) => setAddForm({ ...addForm, category: e.target.value })}
                  className={inputClass}>
                  {["Tech","Marketing","Design","Data","Other"].map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
<div>
  <label className={labelClass}>Your Contact Email *</label>
  <input required type="email" value={addForm.contactEmail}
    onChange={(e) => setAddForm({ ...addForm, contactEmail: e.target.value })}
    placeholder="you@email.com" className={inputClass} />
</div>

<div>
  <label className={labelClass}>What info do you need from applicants?</label>
  <div className="grid grid-cols-2 gap-2 mt-1">
    {APPLICATION_FIELDS.map((f) => (
      <label key={f.key} className={"flex items-center gap-2 cursor-pointer px-3 py-2 rounded-xl border transition " +
        ((addForm.requiredFields || []).includes(f.key)
          ? (dark ? "bg-green-900 border-green-600 text-green-300" : "bg-green-50 border-green-400 text-green-700")
          : (dark ? "bg-gray-700 border-gray-600 text-gray-300" : "bg-gray-50 border-gray-200 text-gray-600"))}>
        <input type="checkbox" className="hidden"
          checked={(addForm.requiredFields || []).includes(f.key)}
          onChange={(e) => setAddForm((prev) => ({
            ...prev,
            requiredFields: e.target.checked
              ? [...(prev.requiredFields || []), f.key]
              : (prev.requiredFields || []).filter((k) => k !== f.key)
          }))} />
        <span className="text-xs font-semibold">{(addForm.requiredFields || []).includes(f.key) ? "✅" : "⬜"} {f.label}</span>
      </label>
    ))}
  </div>
</div>
            {/* ── Image Upload ─────────────────────────────────────────── */}
            <div>
              <label className={labelClass}>
                Images <span className="font-normal opacity-60">(up to 5 · jpg/png/webp · max 5 MB each)</span>
              </label>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleAddImageChange}
                className={
                  "block w-full text-sm file:mr-3 file:py-2 file:px-4 file:rounded-full " +
                  "file:border-0 file:text-sm file:font-semibold file:cursor-pointer transition " +
                  (dark
                    ? "text-gray-300 file:bg-gray-600 file:text-gray-200 hover:file:bg-gray-500"
                    : "text-gray-600 file:bg-green-50 file:text-green-700 hover:file:bg-green-100")
                }
              />
              {addImagePreviews.length > 0 && (
                <div className="flex gap-2 mt-3 flex-wrap">
                  {addImagePreviews.map((src, i) => (
                    <div key={i} className="relative group w-16 h-16">
                      <img src={src} alt="" className="w-16 h-16 object-cover rounded-lg border" />
                      <button type="button" onClick={() => removePreview(i)}
                        className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {/* ─────────────────────────────────────────────────────────── */}

            <div className="flex gap-3 pt-1">
              <button type="submit" disabled={addLoading}
                className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-bold py-2.5 rounded-xl text-sm transition">
                {addLoading ? "Posting..." : "Post Job"}
              </button>
              <button type="button" onClick={() => { setShowAdd(false); setAddImages([]); setAddImagePreviews([]); setAddMsg(null); }}
                className={"flex-1 font-bold py-2.5 rounded-xl text-sm border transition " + (dark ? "border-gray-600 text-gray-300 hover:bg-gray-700" : "border-gray-200 text-gray-600 hover:bg-gray-50")}>
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Chat FAB */}
      <button className="fixed bottom-6 right-6 w-14 h-14 bg-green-500 hover:bg-green-600 rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-110 z-40">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="white" fillOpacity="0.3" />
        </svg>
      </button>
    </div>
  );
}
