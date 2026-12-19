import { useLayoutEffect, useRef, useState } from "react";
import { CanvasEditing } from "./Inline";
import { DocumentPreview } from "./Document";
import Builder from "./Builder";
import { layout, papers } from "./layout";
import "./studio.css";

export default function Canvas({ content, template, change, zoom, onFit, webpage, hidden }) {
  const view = useRef(null);
  const [fit, setFit] = useState(1);
  const design = layout(template, content.style);
  const width = papers[design.paper][2];
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      if (!entry.contentRect.width) return;
      const next = Math.min(1, Math.floor(100 * entry.contentRect.width / width) / 100);
      setFit(next);
      onFit?.(next);
    });
    observer.observe(view.current);
    return () => observer.disconnect();
  }, [width, onFit]);
  const scale = zoom ?? fit;
  return <div ref={view} className={'resume-divider items-start min-w-0 flex-1 relative overflow-auto shadow-inner p-3 md:p-8 ' + (hidden ? "hidden md:flex" : "flex")}>
    <CanvasEditing change={change}>
      {["folio", "executive"].includes(template)
        ? <DocumentPreview template={template} design={design} zoom={scale} blocks={content.blocks ?? []} editing={!!change} />
        : <Builder {...content} template={template} design={design} zoom={scale} webpage={webpage} />}
    </CanvasEditing>
  </div>;
}
