import { useEffect, useState } from "react";
import { readShared } from "../helper/resumeApi";
import Canvas from "../resume/Canvas";
import GeneratePdf from "../components/GeneratePdf";

export default function SharedResume() {
  const [resume, setResume] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let controller;
    async function refresh() {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      const token = location.hash.slice(1);
      if (!/^[a-f0-9-]{36}\.[a-f0-9]{64}$/.test(token)) {
        setResume(null);
        setError("Invalid resume link.");
        return;
      }
      try {
        const data = await readShared(token, signal);
        if (!signal.aborted) { setResume(data); setError(""); }
      } catch (e) {
        if (signal.aborted) return;
        setResume(null);
        setError(e.response?.status === 404 ? "This resume link is unavailable." : "Unable to load this resume. Please try again.");
      }
    }
    const onVisible = () => { if (!document.hidden) refresh(); };
    const onLink = () => { setResume(null); refresh(); };
    refresh();
    window.addEventListener("hashchange", onLink);
    document.addEventListener("visibilitychange", onVisible);
    const timer = setInterval(onVisible, 60000);
    return () => {
      controller?.abort();
      clearInterval(timer);
      window.removeEventListener("hashchange", onLink);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);
  if (!resume) return <main className="min-h-dvh bg-slate-50 grid place-content-center text-slate-700">{error || "Loading resume…"}</main>;
  return <main className="paper-editor flex flex-col h-dvh bg-slate-100">
    <header className="resume-topbar flex justify-between items-center bg-white px-5 py-3">
      <span className="text-sm font-semibold text-slate-700">B2RB · Read only</span><GeneratePdf />
    </header>
    <Canvas template={resume.template} content={resume.content} />
  </main>;
}
