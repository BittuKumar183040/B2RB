import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Copy, FileText, Plus, Trash2 } from "lucide-react";
import Navbar from "./components/Navbar";
import Share from "../resume/Share";
import { createResume, getResume, deleteResume, listResumes } from "../helper/resumeApi";

const formatDate = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });
const accents = {
  minimal: "bg-slate-100 text-slate-700",
  modern: "bg-blue-50 text-blue-700",
  compact: "bg-amber-50 text-amber-800",
  sharp: "bg-violet-50 text-violet-700",
};

export default function Dashboard() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const refresh = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      setResumes(await listResumes());
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);

  async function duplicate(id) {
    setDeleting(id);
    setDeleteError("");
    try {
      const { title, template, content } = await getResume(id);
      const copy = await createResume({ title: ("Copy of " + title).slice(0, 160), template, content });
      setResumes(items => [copy, ...items]);
    } catch {
      setDeleteError("Could not copy the resume. Please try again.");
    } finally { setDeleting(null); }
  }

  async function remove(resume) {
    if (!window.confirm(`Permanently delete “${resume.title}”?`)) return;
    setDeleting(resume.id);
    setDeleteError("");
    try {
      await deleteResume(resume.id);
      setResumes(items => items.filter(item => item.id !== resume.id));
    } catch {
      setDeleteError(`Could not delete “${resume.title}”. Please try again.`);
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />
      <main className="mx-auto max-w-5xl px-5 pb-16 pt-28 sm:px-8">
        <header className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">My resumes</h1>
            <p className="mt-2 text-sm text-slate-600">Open a draft to keep editing, or start with a new template.</p>
          </div>
          <Link to="/templates" className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800">
            <Plus size={16} /> New resume
          </Link>
        </header>
        {deleteError && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-4 text-red-800">{deleteError}</p>}
        {loading ? (
          <p role="status" className="py-16 text-center text-slate-600">Loading resumes…</p>
        ) : loadError ? (
          <div role="alert" className="rounded-xl border border-red-200 bg-white p-6">
            Your resumes could not be loaded. <button onClick={refresh} className="font-semibold underline">Try again</button>
          </div>
        ) : resumes.length === 0 ? (
          <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <FileText size={32} className="mx-auto text-emerald-700" />
            <h2 className="mt-5 text-xl font-semibold">Create your first resume</h2>
            <p className="mt-2 text-sm text-slate-600">Choose a template to start your draft.</p>
            <Link to="/templates" className="mt-5 inline-block font-semibold text-emerald-700 underline">Browse templates</Link>
          </section>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {resumes.map(resume => (
              <li key={resume.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold capitalize ${accents[resume.template] || accents.minimal}`}>
                    <FileText size={15} /> {resume.template}
                  </span>
                  <span className="ml-auto text-xs font-medium text-slate-500">{resume.shared ? "Link active" : "Private"}</span>
                  <button disabled={deleting !== null} onClick={() => remove(resume)} aria-label={`Delete ${resume.title}`}
                    className="rounded-lg p-3 text-slate-500 hover:bg-red-50 hover:text-red-700"><Trash2 size={16} /></button>
                </div>
                <Link to={`/resume?id=${resume.id}`} className="group mt-4 flex items-center justify-between gap-3 rounded-lg py-2">
                  <div className="min-w-0">
                    <h2 className="break-words text-lg font-semibold group-hover:text-emerald-700">{resume.title}</h2>
                    <p className="mt-1 text-xs text-slate-600">Updated {formatDate.format(new Date(resume.updated_at * 1000))}</p>
                  </div>
                  <ArrowUpRight aria-hidden="true" size={20} className="shrink-0 text-emerald-700" />
                </Link>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                  <Share id={resume.id} saved onAccess={shared => setResumes(items => items.map(item => item.id === resume.id ? { ...item, shared } : item))} />
                  <button className="flex items-center gap-2 text-sm text-slate-600 hover:text-emerald-800" disabled={deleting !== null} onClick={() => duplicate(resume.id)}><Copy size={15} /> Duplicate</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
