import { useRef, useState } from "react";
import { Link2, X } from "lucide-react";
import { shareAccess } from "../helper/resumeApi";

export default function Share({ id, saved, onAccess }) {
  const modal = useRef(null);
  const field = useRef(null);
  const [token, setToken] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [loaded, setLoaded] = useState(false);
  const url = token && window.location.origin + "/share#" + token;

  async function run(method) {
    setBusy(true);
    setNotice("");
    try {
      const value = await shareAccess(id, method);
      setToken(value);
      onAccess?.(!!value);
      setLoaded(true);
      if (method === "DELETE") setNotice("Access revoked. The old link has stopped working.");
    } catch {
      setLoaded(false);
      setNotice("Could not verify sharing. Close and try again.");
    } finally { setBusy(false); }
  }
  async function copy() {
    try { await navigator.clipboard.writeText(url); setNotice("Link copied."); }
    catch { field.current.select(); setNotice("Select Copy to copy the highlighted link."); }
  }
  return <>
    <button className="share-btn" disabled={!id || busy} onClick={() => { setLoaded(false); modal.current.showModal(); run("GET"); }}>
      <Link2 size={16} /> Share
    </button>
    <dialog ref={modal} className="share-modal">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Share resume</h2>
        <button aria-label="Close" onClick={() => modal.current.close()}><X size={20} /></button>
      </div>
      <p className="my-4 text-sm leading-6 text-slate-600">Anyone with the link can read and print your saved resume, including contact details and future updates. They cannot edit it.</p>
      {busy ? <p>Checking access…</p> : loaded && (url ? <>
        <input ref={field} readOnly aria-label="Share link" className="w-full rounded-lg border border-slate-300 p-3 text-sm" value={url} onFocus={e => e.target.select()} />
        <div className="my-4 flex flex-wrap gap-4 items-center text-sm font-semibold">
          <button className="share-primary" onClick={copy}>Copy link</button>
          <a target="_blank" rel="noreferrer" href={url}>Preview</a>
          <button onClick={() => run("POST")} title="Disables the previous link">Replace link</button>
          <button className="text-red-700" onClick={() => run("DELETE")}>Revoke</button>
        </div>
      </> : <button className="share-primary" disabled={!saved} onClick={() => run("POST")}>Create public link</button>)}
      {!saved && <p className="mt-3 text-sm">Only saved changes are visible.</p>}
      <p role="status" className="mt-2 text-sm text-emerald-800">{notice}</p>
    </dialog>
  </>;
}
