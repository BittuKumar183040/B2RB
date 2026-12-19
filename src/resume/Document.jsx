import { createElement, useLayoutEffect, useMemo, useRef, useState } from "react";
import { GithubFilled, LinkedinFilled, MailFilled } from "@ant-design/icons";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import "@fontsource/lato/400-italic.css";
import "@fontsource/lato/700-italic.css";
import "@fontsource-variable/ibarra-real-nova/wght-italic.css";
import { labels, paginate } from "./blocks";
import "./document.css";
import { Inline, CanvasEditing } from "./Inline";
import { papers } from "./layout";

export function BlockEditor({ blocks, setBlocks }) {
  const [removed, setRemoved] = useState(null);
  const change = (index, patch) => setBlocks(blocks.map((b, i) => i === index ? { ...b, ...patch } : b));
  const insert = (index, kind) => setBlocks(blocks.toSpliced(index, 0, { kind, text: "", date: "" }));
  const move = (i, offset) => setBlocks(blocks.toSpliced(i, 1).toSpliced(i + offset, 0, blocks[i]));
  return <div className="space-y-3 pt-3 text-sm text-slate-700">
    <p className="leading-5 text-xs">Use **bold**, *italic* or [label](https://example.com). Separate contacts with |. Use + to insert a row, then choose its type.</p>
    {removed && <button className="sticky top-0 z-10 rounded bg-slate-800 px-3 py-2 text-white" onClick={() => { setBlocks(blocks.toSpliced(removed.i, 0, removed.block)); setRemoved(null); }}>Undo row removal</button>}
    {blocks.map((block, i) => <div key={i} className="rounded-lg border border-slate-200 p-2 focus-within:border-emerald-600">
      <div className="flex items-center gap-1">
        <select aria-label={'Row type ' + (i + 1)} value={block.kind} onChange={e => change(i, { kind: e.target.value })} className="mr-auto min-w-0 flex-1 font-semibold text-xs">
          {Object.entries(labels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
        {[[ArrowUp, "Move up", () => move(i, -1), !i], [ArrowDown, "Move down", () => move(i, 1), i === blocks.length - 1],
          [Plus, "Insert below", () => insert(i + 1, "bullet")], [Trash2, "Remove row", () => { setRemoved({ i, block }); setBlocks(blocks.toSpliced(i, 1)); }]]
          .map(([Icon, title, click, disabled]) => <button key={title} title={title} aria-label={title} disabled={disabled} className="rounded p-1.5 hover:bg-slate-100 disabled:opacity-25" onClick={click}>{createElement(Icon, { size: 14 })}</button>)}
      </div>
      {block.kind !== "break" && <>
        <textarea className="block w-full mt-1 rounded bg-slate-50 px-2 py-1.5 leading-5" style={{ fieldSizing: "content" }}
          aria-label={labels[block.kind]} placeholder={labels[block.kind]} rows={2} maxLength={5000} value={block.text} onChange={e => change(i, { text: e.target.value })} />
        {(["role", "project", "location", "school"].includes(block.kind) || block.date) &&
          <input className="w-full text-xs px-2 pt-2" aria-label="Right column" placeholder="Date or location (optional)" maxLength={160} value={block.date} onChange={e => change(i, { date: e.target.value })} />}
      </>}
    </div>)}
    <div className="flex gap-4 font-semibold text-emerald-700">
      <button onClick={() => insert(blocks.length, "section")}>+ Section</button>
      <button onClick={() => insert(blocks.length, "break")}>+ Page break</button>
    </div>
  </div>;
}

function inline(text) {
  return text.split(/(\[[^\]]+\]\(https?:\/\/[^\s)]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/g).map((s, i) => {
    const link = s.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (link) return <a key={i} href={link[2]} target="_blank" rel="noreferrer">{link[1]}</a>;
    if (s.startsWith("**") && s.length > 4 && s.endsWith("**")) return <strong key={i}>{s.slice(2, -2)}</strong>;
    if (s.startsWith("*") && s.length > 2 && s.endsWith("*")) return <em key={i}>{s.slice(1, -1)}</em>;
    return s;
  });
}

function Row({ block, folio, editing }) {
  const { kind, text, date } = block;
  if (kind === "break") return <div />;
  return <div className={'line line-' + kind}>
    <div><Inline path={["blocks", block.index, "text"]} label={labels[kind]} value={text}>{kind === "contact" ? text.split("|").map((item, i) => {
      const value = item.trim();
      const email = /^[^\s@]+@[^\s@]+$/.test(value);
      const Icon = email ? MailFilled : value.includes("github.com") ? GithubFilled : value.includes("linkedin.com") ? LinkedinFilled : null;
      return <span key={i}>{!folio && i > 0 && " | "}{folio && Icon && <Icon />} {email ? <a href={'mailto:' + value}>{value}</a> : inline(value)}</span>;
    }) : inline(text)}</Inline></div>
    {(date || (editing && ["role", "location", "project", "school"].includes(kind))) && <time><Inline path={["blocks", block.index, "date"]} label="Date or location" value={date} limit={160} /></time>}
  </div>;
}

export function DocumentPreview({ blocks, template, zoom, design, editing }) {
  const measure = useRef(null);
  const folio = template === "folio";
  const [pages, setPages] = useState([[]]);
  const visible = useMemo(() => blocks.map((block, index) => ({ ...block, index }))
    .filter(b => editing || b.kind === "break" || b.text.trim() || b.date), [blocks, editing]);
  const [width, height] = papers[design.paper];
  useLayoutEffect(() => {
    const el = measure.current;
    const compute = () => {
      if (!el.clientHeight || el.parentElement.querySelector(".inline-entry:focus")) return;
      const heights = Array.from(el.children, row => row.getBoundingClientRect().height);
      const next = paginate(visible, heights, el.clientHeight - 2);
      setPages(old => JSON.stringify(old) === JSON.stringify(next) ? old : next);
    };
    const observer = new ResizeObserver(compute);
    for (const row of el.children) observer.observe(row);
    observer.observe(el);
    const afterEdit = () => requestAnimationFrame(compute);
    const root = el.parentElement;
    root.addEventListener("focusout", afterEdit);
    compute();
    return () => { root.removeEventListener("focusout", afterEdit); observer.disconnect(); };
  }, [visible]);
  return <div className={'paper-stack paper-' + template} style={{
    "--w": width, "--h": height, fontFamily: '"' + design.font + '", sans-serif',
    fontSize: design.size + "pt", lineHeight: design.spacing, "--accent": design.accent,
    ...(design.margin && { "--x": design.margin + "pt", "--y": design.margin + "pt" }),
  }}>
    <style>{'@page { size: ' + design.paper + '; margin: 0; }'}</style>
    <CanvasEditing change={null}><div aria-hidden="true" inert className="paper-measure" ref={measure}>{visible.map((block, i) => <Row key={i} block={block} folio={folio} />)}</div></CanvasEditing>
    <div className="paper-zoom" style={{ zoom }}>
      {pages.map((page, p) => <div className="paper-wrap" key={p}>
        <div className="paper-number">Page {p + 1} of {pages.length}</div>
        <article className="paper-sheet">{page.map(i => visible[i] && <Row key={i} block={visible[i]} folio={folio} editing={editing} />)}</article>
      </div>)}
    </div>
  </div>;
}
