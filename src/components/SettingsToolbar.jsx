import { Undo2, Redo2, Minus, Plus, Scan, RotateCcw, PencilLine, Check } from "lucide-react";
import { FONTS } from "../data/fonts";

export default function SettingsToolbar({ undo, redo, design, update, zoom, setZoom, editing, toggleEdit, webpage, toggleWebpage }) {
  const select = (key, value) => update(prev => ({ ...prev, [key]: value }));
  const step = by => setZoom(Math.min(2, Math.max(0.25, Math.round((zoom + by) * 100) / 100)));
  return <div className="studio-controls resume-toolbar">
    <button className="mode" aria-pressed={editing} onClick={toggleEdit}>
      {editing ? <Check size={16} /> : <PencilLine size={16} />}{editing ? "Done editing" : "Edit canvas"}
    </button>
    <div className="tool-group">
      <button disabled={!undo} onClick={undo} aria-label="Undo" title="Undo"><Undo2 size={16} /></button>
      <button disabled={!redo} onClick={redo} aria-label="Redo" title="Redo"><Redo2 size={16} /></button>
    </div>
    <div className="tool-group">
      <select aria-label="Font family" value={design.font} onChange={e => select("font", e.target.value)} className="font-list">
        {["Serif", "Sans Serif", "Mono"].map(group => <optgroup key={group} label={group}>
          {FONTS.filter(f => f.category === group && f.value !== "Ibarra Real Nova").map(f =>
            <option key={f.value} value={f.value} style={{ fontFamily: f.value }}>{f.label.replace(" Variable", "")}</option>)}
        </optgroup>)}
      </select>
      <select aria-label="Font size" title="Body font size" value={design.size} onChange={e => select("size", Number(e.target.value))}>
        {[8, 9, 9.5, 9.7, 10, 10.5, 11, 11.5, 12, 13, 14, 15, 16].map(n => <option key={n} value={n}>{n} pt</option>)}
      </select>
      <label className="color-tool" title="Heading color">A<input type="color" aria-label="Heading color" value={design.accent ?? "#172d40"} onChange={e => select("accent", e.target.value)} /></label>
    </div>
    <div className="tool-group">
      <select aria-label="Page size" value={design.paper} onChange={e => select("paper", e.target.value)}>
        <option value="a4">A4</option><option value="letter">Letter</option><option value="legal">Legal</option>
      </select>
      <select aria-label="Line spacing" value={[1, 1.15, 1.3, 1.5, 1.75, 2].includes(design.spacing) ? design.spacing : ""} onChange={e => select("spacing", e.target.value ? Number(e.target.value) : undefined)}>
        <option value="">Line spacing</option>
        {[1, 1.15, 1.3, 1.5, 1.75, 2].map(v => <option key={v} value={v}>Line {v}</option>)}
      </select>
      <select aria-label="Margins" value={design.margin ?? ""} onChange={e => select("margin", e.target.value ? Number(e.target.value) : undefined)}>
        <option value="">Margins</option><option value="14">Narrow</option><option value="28">Normal</option><option value="44">Wide</option>
      </select>
      <button aria-label="Reset styling" title="Reset styling" onClick={() => update({})}><RotateCcw size={15} /></button>
    </div>
    <div className="tool-group ml-auto">
      {toggleWebpage && <button aria-pressed={webpage} onClick={toggleWebpage}>Webpage</button>}
      <button aria-label="Zoom out" onClick={() => step(-0.1)}><Minus size={16} /></button>
      <button title="Actual size" onClick={() => setZoom(1)} className="tabular-nums">{Math.round(zoom * 100)}%</button>
      <button aria-label="Zoom in" onClick={() => step(0.1)}><Plus size={16} /></button>
      <button aria-label="Fit to width" title="Fit to width" onClick={() => setZoom(null)}><Scan size={16} /></button>
    </div>
  </div>;
}
