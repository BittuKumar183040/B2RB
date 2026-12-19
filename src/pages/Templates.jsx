import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle, FileText } from "lucide-react";
import Navbar from "./components/Navbar";
import { listTemplates } from "../helper/resumeApi";

const accentStyles = { slate: "bg-slate-50 border-slate-100 bg-slate-700", blue: "bg-blue-50 border-blue-100 bg-blue-600", violet: "bg-violet-50 border-violet-100 bg-violet-600", amber: "bg-amber-50 border-amber-100 bg-amber-500" };

function PaperSample({ executive }) {
  return <div aria-hidden="true" className="h-52 overflow-hidden rounded-xl border border-slate-100 bg-slate-100 pt-4">
    <div className="mx-auto h-56 w-40 bg-white px-3 pt-3 shadow-md text-[5px] leading-normal text-slate-800" style={{ fontFamily: executive ? "Lato" : "Ibarra Real Nova Variable" }}>
      <div className="text-center text-[9px] font-bold tracking-wide">ALEX MORGAN</div>
      <div className="text-center text-[4px] mb-2">London · Email · Portfolio · GitHub</div>
      {(executive ? ["Professional summary", "Technical skills", "Experience"] : ["Product engineer", "Projects", "Technical skills"]).map((title, i) =>
        <div key={title} className="mb-2">
          <div className={executive ? "uppercase border-b border-slate-600 font-bold" : "font-bold uppercase"}>{title}</div>
          {!executive && <div className="italic">Design systems · React · TypeScript</div>}
          {[100, 88, 94, 72, ...(i === 2 ? [94, 83] : [])].map((width, j) => <div key={j} className="mt-[3px] h-[2px] bg-slate-300" style={{ width: width + "%" }} />)}
        </div>)}
    </div>
  </div>;
}

const Templates = () => {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [selected, setSelected] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { listTemplates().then((items) => { setTemplates(items); setSelected(items[0]?.id ?? ""); }).catch(() => setError("Templates could not be loaded. Please try again.")); }, []);

  return <div className="min-h-screen bg-slate-50 font-sans"><Navbar /><main className="max-w-6xl mx-auto px-6 pt-28 pb-16">
    <div className="text-center mb-10"><p className="text-xs font-bold uppercase tracking-widest text-emerald-600 mb-3">Resume templates</p><h1 className="text-4xl font-extrabold text-slate-900">Choose a starting point</h1><p className="mt-3 text-slate-500">Every layout supports long resumes and prints across as many pages as your content needs.</p></div>
    {error && <p role="alert" className="text-center text-red-600">{error}</p>}
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{templates.map((item) => <button key={item.id} onClick={() => setSelected(item.id)} className={`text-left p-5 rounded-2xl border-2 bg-white transition ${selected === item.id ? "border-emerald-500 shadow-lg" : "border-slate-200 hover:border-emerald-300"}`}>
      {["folio", "executive"].includes(item.id) ? <PaperSample executive={item.id === "executive"} /> : <div className={`h-52 rounded-xl p-5 ${accentStyles[item.accent]?.split(" ").slice(0, 2).join(" ") ?? "bg-slate-50 border-slate-100"} border`}><div className={`h-4 w-2/3 ${accentStyles[item.accent]?.split(" ")[2] ?? "bg-slate-700"} rounded mb-2`} /><div className="h-2 w-1/2 bg-slate-300 rounded mb-6" />{[70, 95, 58, 84, 73].map((width, index) => <div key={index} className="h-1.5 bg-slate-200 rounded mb-3" style={{ width: `${width}%` }} />)}</div>}
      <div className="flex items-center justify-between mt-4"><h2 className="font-bold text-slate-900">{item.name}</h2>{selected === item.id && <CheckCircle size={18} className="text-emerald-600" />}</div><p className="text-xs text-slate-500 mt-1">{item.category}</p><p className="text-sm text-slate-600 mt-3">{item.description}</p>
    </button>)}</div>
    {!templates.length && !error && <div className="flex justify-center p-10"><FileText className="animate-pulse text-emerald-600" /></div>}
    <div className="flex justify-center mt-9"><button disabled={!selected} onClick={() => navigate(`/resume?template=${selected}`)} className="px-8 py-3 rounded-xl bg-emerald-600 text-white font-bold disabled:opacity-40">Create resume</button></div>
  </main></div>;
};
export default Templates;
