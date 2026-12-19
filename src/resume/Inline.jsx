import { createContext, useContext, useState } from "react";

const Editor = createContext(null);

export function CanvasEditing({ change, children }) {
  return <Editor.Provider value={change}>{children}</Editor.Provider>;
}

export function Inline({ path, value, label, children, limit = 5000 }) {
  const change = useContext(Editor);
  const [original, setOriginal] = useState(null);
  const text = Array.isArray(value) ? value.join(", ") : String(value ?? "");
  if (!change) return children ?? text;
  if (original !== null) {
    const update = v => change(path, Array.isArray(value) ? v.split(",").map(item => item.trimStart()) : v);
    return <textarea className="inline-entry" aria-label={label} rows={1} autoFocus
      defaultValue={original} maxLength={limit} onChange={event => update(event.target.value)}
      onBlur={() => setOriginal(null)}
      onKeyDown={event => {
        if (event.nativeEvent.isComposing) return;
        if (event.key === "Escape") update(original);
        if (event.key === "Escape" || (event.key === "Enter" && !event.shiftKey)) {
          event.preventDefault();
          event.currentTarget.blur();
        }
      }} />;
  }
  return <span className="inline-target" role="button" tabIndex={0} aria-label={'Edit ' + label}
    onClick={event => { event.preventDefault(); setOriginal(text); }}
    onKeyDown={event => { if (["Enter", " "].includes(event.key)) { event.preventDefault(); setOriginal(text); } }}>
    {text ? (children ?? text) : <span className="inline-empty">{label}</span>}
  </span>;
}
