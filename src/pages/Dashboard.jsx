import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Clock, FileText, Plus, Trash2 } from "lucide-react";
import Navbar from "./components/Navbar";
import { deleteResume, listResumes } from "../helper/resumeApi";

const Dashboard = () => {
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const refresh = useCallback(async () => { setLoading(true); try { setResumes(await listResumes()); setError(""); } catch { setError("Your resumes could not be loaded. Please retry."); } finally { setLoading(false); } }, []);
  useEffect(() => { refresh(); }, [refresh]);
  const remove = async (id) => { try { await deleteResume(id); setResumes((items) => items.filter((item) => item.id !== id)); } catch { setError("Could not delete that resume. Please retry."); } };
  const date = (timestamp) => new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(timestamp * 1000));

  return <div className="min-h-screen bg-slate-50 font-sans"><Navbar /><main className="max-w-6xl mx-auto px-6 pt-24 pb-16">
    <div className="flex items-center justify-between gap-4 mb-9"><div><p className="text-xs uppercase tracking-widest font-bold text-emerald-600">Dashboard</p><h1 className="text-3xl font-extrabold text-slate-900 mt-2">My resumes</h1><p className="text-sm text-slate-500 mt-1">Your drafts are saved to your account as you work.</p></div><button onClick={() => navigate("/templates")} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white"><Plus size={16} />New resume</button></div>
    {error && <div role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error} <button onClick={refresh} className="underline ml-2">Retry</button></div>}
    {loading ? <p className="py-16 text-center text-slate-500">Loading resumes…</p> : resumes.length ? <div className="grid gap-4">{resumes.map((resume) => <article key={resume.id} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="rounded-xl bg-emerald-50 p-3 text-emerald-700"><FileText size={20} /></div><button onClick={() => navigate(`/resume?id=${resume.id}`)} className="flex-1 min-w-0 text-left"><h2 className="truncate font-bold text-slate-900">{resume.title}</h2><p className="mt-1 flex items-center gap-2 text-xs text-slate-500"><span className="capitalize">{resume.template}</span><span>·</span><Clock size={12} />Updated {date(resume.updated_at)}</p></button><button aria-label={`Delete ${resume.title}`} onClick={() => remove(resume.id)} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button></article>)}</div> : <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white px-6 py-16 text-center"><FileText size={28} className="mx-auto text-slate-300" /><h2 className="mt-4 font-bold text-slate-800">No resumes yet</h2><p className="mt-1 text-sm text-slate-500">Choose a template to create and save your first resume.</p><button onClick={() => navigate("/templates")} className="mt-5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white">Browse templates</button></div>}
  </main></div>;
};
export default Dashboard;
