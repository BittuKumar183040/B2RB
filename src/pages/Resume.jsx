import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { history, changeHistory } from "../resume/history";
import { startingBlocks } from "../resume/blocks";
import { BlockEditor } from "../resume/Document";
import Canvas from "../resume/Canvas";
import Share from "../resume/Share";
import { layout, replaceAt } from "../resume/layout";
import Header from "../userInput/Header";
import Experience from "../userInput/Experience";
import Projects from "../userInput/Projects";
import Skills from "../userInput/Skills";
import Education from "../userInput/Education";
import Certification from "../userInput/Certification";
import { createEmptyResume } from "../data/ResumeData";
import SettingsToolbar from "../components/SettingsToolbar";
import { createResume, getResume, updateResume } from "../helper/resumeApi";
import { ArrowLeft, Check, LoaderCircle, Menu, TextAlignStart } from "lucide-react";
import GeneratePdf from "../components/GeneratePdf";

const normalizeContent = (savedContent) => {
  const defaults = createEmptyResume();
  const savedHeader = savedContent?.header ?? {};
  const savedLinks = savedHeader.links ?? {};
  const savedItems = savedLinks.items ?? [];
  const items = defaults.header.links.items.map((defaultItem) => {
    const savedItem = savedItems.find((item) => item.key === defaultItem.key);
    return savedItem ? { ...defaultItem, ...savedItem, icon: typeof savedItem.icon === "string" ? savedItem.icon : defaultItem.icon } : defaultItem;
  });
  const defaultKeys = new Set(defaults.header.links.items.map((item) => item.key));
  items.push(...savedItems.filter((item) => !defaultKeys.has(item.key)));
  return {
    ...defaults,
    ...savedContent,
    header: {
      ...defaults.header,
      ...savedHeader,
      contacts: { ...defaults.header.contacts, ...savedHeader.contacts, icon: typeof savedHeader.contacts?.icon === "string" ? savedHeader.contacts.icon : defaults.header.contacts.icon },
      links: { ...defaults.header.links, ...savedLinks, items },
    },
  };
};

function Resume () {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const idFromUrl = searchParams.get("id");
  const templateFromUrl = searchParams.get("template") || "minimal";
  const [template, setTemplate] = useState(templateFromUrl);
  const isDocument = ["folio", "executive"].includes(template);
  const [zoom, setZoom] = useState(null);
  const [fit, setFit] = useState(1);
  const [editing, setEditing] = useState(false);
  const [webpage, setWebpage] = useState(false);
  const [mobileView, setMobileView] = useState("edit");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const createdId = useRef(null);
  const [sidePanelCollapse, setSidePanelCollapse] = useState(false);
  const [resumeId, setResumeId] = useState(idFromUrl);
  const [title, setTitle] = useState("Untitled resume");
  const [{ content, past, future }, dispatch] = useReducer(changeHistory, null, () => history(createEmptyResume()));
  const setContent = value => dispatch({ type: "load", value });
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const saving = useRef(false);
  const revision = useRef(0);
  const edit = action => {
    revision.current += 1;
    if (!saving.current) setStatus("ready");
    dispatch({ ...action, time: Date.now() });
  };
  const editCanvas = (path, value) => edit({ group: path.join("."), update: prev => replaceAt(prev, path, value) });

  useEffect(() => {
    if (idFromUrl && createdId.current === idFromUrl) {
      createdId.current = null;
      return;
    }
    let active = true;
    setEditing(false);
    setZoom(null);
    setWebpage(false);
    setError("");
    setTemplate(templateFromUrl);
    if (!idFromUrl) { setResumeId(null); setTitle("Untitled resume"); setContent(["folio", "executive"].includes(templateFromUrl) ? { ...createEmptyResume(), blocks: startingBlocks(templateFromUrl) } : createEmptyResume()); setStatus("ready"); return () => { active = false; }; }
    setStatus("loading");
    getResume(idFromUrl).then((resume) => {
      if (!active) return;
      setResumeId(resume.id); setTemplate(resume.template); setTitle(resume.title); setContent(normalizeContent(resume.content));
      setStatus("saved");
    }).catch(() => { if (active) { setError("This resume could not be loaded."); setStatus("loadError"); } });
    return () => { active = false; };
  }, [idFromUrl, loadAttempt, templateFromUrl]);

  const save = useCallback(async () => {
    if (saving.current || status === "loading") return false;
    const savedRevision = revision.current;
    saving.current = true; setStatus("saving"); setError("");
    try {
      const payload = { title: title.trim() || "Untitled resume", template, content };
      const resume = resumeId ? await updateResume(resumeId, payload) : await createResume(payload);
      const upToDate = revision.current === savedRevision;
      setResumeId(resume.id);
      if (upToDate) setTitle(resume.title);
      setStatus(upToDate ? "saved" : "ready");
      if (!idFromUrl) {
        createdId.current = resume.id;
        navigate(`/resume?id=${resume.id}`, { replace: true });
      }
      return upToDate;
    } catch (saveError) { setStatus("error"); setError(saveError.response?.data?.message || "Could not save your resume. Please retry."); }
    finally { saving.current = false; }
  }, [content, idFromUrl, navigate, resumeId, status, template, title]);

  const sectionSetter = key => value => edit({
    group: document.activeElement?.matches("input,textarea,[contenteditable=true]") ? document.activeElement : null,
    update: prev => ({ ...prev, [key]: typeof value === "function" ? value(prev[key]) : value }),
  });
  const header = content.header;
  const setHeader = sectionSetter("header");
  useEffect(() => {
    function shortcut(event) {
      if (!(event.ctrlKey || event.metaKey) || status === "loadError" || status === "loading") return;
      if (event.key.toLowerCase() === "s") {
        event.preventDefault();
        save();
      }
    }
    function warn(event) {
      if (["ready", "saving", "error"].includes(status)) {
        event.preventDefault();
        event.returnValue = true;
      }
    }
    window.addEventListener("keydown", shortcut);
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("keydown", shortcut);
      window.removeEventListener("beforeunload", warn);
    };
  }, [save, status]);
  const handleBack = async () => {
    if ((status === "ready" || status === "error") && !(await save())) return;
    navigate("/dashboard");
  };

  useEffect(() => {
    if (status !== "ready") return undefined;
    const timer = window.setTimeout(save, 1800);
    return () => window.clearTimeout(timer);
  }, [content, title, save, status]);

  if (status === "loadError") return (
    <main className="grid min-h-dvh place-content-center gap-4 bg-slate-50 p-6 text-center">
      <h1 role="alert" className="text-xl font-semibold text-slate-900">{error}</h1>
      <div className="flex justify-center gap-4">
        <button onClick={() => navigate("/dashboard")} className="text-slate-600 underline">My resumes</button>
        <button onClick={() => setLoadAttempt(value => value + 1)} className="rounded-lg bg-emerald-700 px-4 py-2 text-white">Try again</button>
      </div>
    </main>
  );
  if (status === "loading") return <div className="h-dvh flex items-center justify-center text-slate-500">Loading resume…</div>;
  return <div className="paper-editor flex flex-col h-dvh w-full bg-slate-100">
    <div className="flex items-center gap-1 md:gap-3 bg-white border-b border-slate-200 px-2 md:px-4 py-2 resume-topbar">
      <button disabled={status === "saving"} onClick={handleBack} className="p-2 text-slate-600 hover:text-emerald-600" aria-label="Back to dashboard"><ArrowLeft size={18} /></button>
      <input maxLength={160} value={title} onChange={(event) => { revision.current += 1; setTitle(event.target.value); if (!saving.current) setStatus("ready"); }} aria-label="Resume title" className="min-w-0 flex-1 font-semibold text-slate-800 outline-none" />
      <span role="status" className="text-xs text-slate-500 hidden md:flex items-center gap-1">{status === "saving" ? <><LoaderCircle className="animate-spin" size={14} />Saving…</> : status === "saved" ? <><Check size={14} className="text-emerald-600" />Saved</> : status === "error" ? "Save failed" : "Unsaved changes"}</span>
      <Share key={resumeId} id={resumeId} saved={status === "saved"} />
      <button onClick={save} disabled={status === "saving"} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Save</button>
    </div>
    <SettingsToolbar undo={past.length ? () => edit({ type: "undo" }) : null} redo={future.length ? () => edit({ type: "redo" }) : null} design={layout(template, content.style)} update={sectionSetter("style")} zoom={zoom ?? fit} setZoom={setZoom}
      editing={editing} toggleEdit={() => { setEditing(!editing); setMobileView("preview"); }}
      webpage={webpage} toggleWebpage={!isDocument && (() => setWebpage(!webpage))} />
    {error && <div role="alert" className="bg-red-50 px-4 py-2 text-sm text-red-700">{error}</div>}
    <div aria-label="Editor view" className="resume-topbar flex gap-1 border-b border-slate-200 bg-white px-3 py-2 md:hidden">
      {["edit", "preview"].map(view => (
        <button key={view} aria-pressed={mobileView === view} onClick={() => setMobileView(view)}
          className={`flex-1 rounded-lg py-2 text-sm font-semibold ${mobileView === view ? "bg-emerald-50 text-emerald-800" : "text-slate-600"}`}>
          {view === "edit" ? "Edit resume" : "Preview"}
        </button>
      ))}
    </div>
    <div className="relative flex-1 flex justify-between overflow-hidden">
      <aside className={`resume-sidebar ${mobileView === "preview" ? "hidden md:block" : ""} relative shrink-0 space-y-2 shadow overflow-y-auto overflow-x-hidden transition-all bg-white ${sidePanelCollapse ? "w-full md:w-10 p-1" : "xl:w-110 md:w-82 w-full p-4"}`}>
        <div className="flex items-center justify-between border-b border-gray-300 pb-2">{!sidePanelCollapse && <img src="/logo.png" alt="Logo" className="h-6" />}<button className="hidden md:block p-2" onClick={() => setSidePanelCollapse(!sidePanelCollapse)} aria-label="Toggle editor panel">{sidePanelCollapse ? <TextAlignStart size={18} /> : <Menu size={18} />}</button></div>
        <div className={sidePanelCollapse ? "md:hidden" : ""}>{isDocument ? <BlockEditor blocks={content.blocks ?? []} setBlocks={sectionSetter("blocks")} /> : <><Header header={header} setHeader={setHeader} /><Experience experiences={content.experiences} setExperiences={sectionSetter("experiences")} /><Projects projects={content.projects} setProjects={sectionSetter("projects")} /><Skills skills={content.skills} setSkills={sectionSetter("skills")} /><Education education={content.education} setEducation={sectionSetter("education")} /><Certification certifications={content.certifications} setCertifications={sectionSetter("certifications")} /></>}</div>
      </aside>
      <Canvas content={content} template={template} zoom={zoom} onFit={setFit} webpage={webpage} hidden={mobileView === "edit"} change={editing ? editCanvas : null} />
    </div>
    <div className="resume-toolbar flex items-center justify-between border-t border-slate-200 bg-white px-4 py-2 gap-2">
      <span className="text-xs text-slate-600">{editing ? "Click text to edit · Enter to finish · Esc to cancel" : <><span className="capitalize">{template}</span> · {status === "saved" ? "Saved" : status === "saving" ? "Saving…" : "Unsaved changes"}</>}</span>
      <GeneratePdf beforePrint={() => { setEditing(false); setMobileView("preview"); }} />
    </div>
  </div>;
}
export default Resume;
