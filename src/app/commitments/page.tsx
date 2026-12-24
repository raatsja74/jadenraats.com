"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";

const statuses = ["UNTRIAGED", "CONFIRMED", "WAITING ON ME", "WAITING ON THEM", "STALE", "COMPLETED"] as const;
type Status = typeof statuses[number];
type RecordItem = {
  id: string; commitment: string; original: string; project: string; owner: string;
  source: string; sourceType: string; mentioned: string; due: string; dueConfirmed: boolean;
  status: Status; next: string; blocker: string; approval: string; reviewed: string;
  evidence: string; certainty: string; urgent: boolean; related: string[];
};
const KEY = "jaden-commitments-v1";
const today = () => {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-");
};
const blank = (): RecordItem => ({
  id: "", commitment: "", original: "", project: "", owner: "", source: "", sourceType: "Note",
  mentioned: "", due: "", dueConfirmed: false, status: "UNTRIAGED", next: "", blocker: "",
  approval: "Unknown", reviewed: "", evidence: "", certainty: "Unclear", urgent: false, related: []
});
const views = ["Next up", "Inbox", "Time-sensitive", "Waiting on me", "Waiting on them", "Unclear ownership", "Stale", "Completed", "By project", "All"] as const;
type View = typeof views[number];
const words = (s: string) => new Set(s.toLowerCase().match(/[a-z0-9]{3,}/g)?.filter(w => !["the","and","for","with","this","that","will","from","have","you","are"].includes(w)) ?? []);
function overlap(a: RecordItem, b: RecordItem) {
  const x=words(a.commitment || a.original), y=words(b.commitment || b.original);
  const common=[...x].filter(w=>y.has(w)).length;
  return (a.source.trim() !== "" && a.source.trim() === b.source.trim()) ||
    (common >= 2 && common / Math.max(x.size,y.size,1) >= .55) ||
    (a.commitment.trim() !== "" && a.commitment.trim().toLowerCase() === b.commitment.trim().toLowerCase());
}
function dueSoon(r: RecordItem) {
  const d=new Date(); d.setDate(d.getDate()+3);
  const cutoff=[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
  return r.urgent || Boolean(r.dueConfirmed && r.due && r.due <= cutoff);
}
function isStale(r: RecordItem) {
  const d=new Date(); d.setDate(d.getDate()-14);
  const cutoff=[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
  return r.status==="STALE" || Boolean(r.reviewed && r.reviewed <= cutoff);
}
function safeLink(s:string) { try { const u=new URL(s); return ["https:","http:"].includes(u.protocol) ? u.href : ""; } catch { return ""; } }
const box="border border-[var(--site-border)] bg-[var(--site-surface-elevated)] p-4 sm:p-6 [border-radius:var(--modern-radius-inner)] min-w-0";
const field="w-full min-h-[44px] border border-[var(--site-border)] bg-[var(--site-surface)] text-[var(--site-text-primary)] px-3 py-2 [border-radius:var(--modern-radius-inner)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--uds-color-action-primary)]";
const hint="text-sm text-[var(--site-text-secondary)]";
function Field({label,children}: {label:string;children:React.ReactNode}) { return <label className="grid gap-1 min-w-0 text-sm font-medium">{label}{children}</label>; }
export default function CommitmentPage() {
  const [items,setItems]=useState<RecordItem[]>([]);
  const [ready,setReady]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [view,setView]=useState<View>("Next up");
  const [project,setProject]=useState("");
  const [query,setQuery]=useState("");
  const [draft,setDraft]=useState<RecordItem|null>(null);
  const [step,setStep]=useState(0);
  useEffect(()=>{
    try { const raw=localStorage.getItem(KEY); if(raw) {const parsed=JSON.parse(raw); if(!Array.isArray(parsed)) throw Error(); setItems(parsed);} setReady(true); }
    catch {setError("Saved records could not be read. Changes are disabled to avoid overwriting them.");}
  },[]);
  function write(next:RecordItem[]) {
    if(!ready) return false;
    try {localStorage.setItem(KEY,JSON.stringify(next));setItems(next);setError("");return true;}
    catch {setError("Could not save to this browser. Your previous records are unchanged.");return false;}
  }
  const set = <K extends keyof RecordItem>(key:K,value:RecordItem[K]) => setDraft(d=>d?{...d,[key]:value}:null);
  function open(r?:RecordItem) {setDraft(r?{...r,related:[...r.related]}:blank());setStep(0);setNotice("");setError("");}
  function save(e:FormEvent) {
    e.preventDefault(); if(!draft) return;
    if(!draft.original.trim() || !draft.commitment.trim() || !draft.source.trim()) {setError("Original wording, commitment, and source record are required.");setStep(0);return;}
    if(draft.status==="COMPLETED" && !draft.evidence.trim()) {setError("Add verification evidence before manually completing a record.");setStep(2);return;}
    if(["CONFIRMED","WAITING ON ME","WAITING ON THEM"].includes(draft.status) && draft.certainty!=="Confirmed") {setError("Confirm the commitment explicitly before choosing an active status, or keep it untriaged.");setStep(1);return;}
    const record={...draft,id:draft.id || crypto.randomUUID(),due:draft.dueConfirmed?draft.due:"",reviewed:step===2?today():draft.reviewed};
    const next=draft.id?items.map(r=>r.id===record.id?record:r):[record,...items];
    if(write(next)){setDraft(null);setNotice("Record saved. No external actions taken.");setView(record.status==="UNTRIAGED"?"Inbox":record.status==="COMPLETED"?"Completed":"All");}
  }
  const active=(r:RecordItem)=>r.status!=="COMPLETED";
  const tests:Record<View,(r:RecordItem)=>boolean>={
    "Next up":r=>active(r)&&r.status!=="STALE",
    "Inbox":r=>r.status==="UNTRIAGED",
    "Time-sensitive":r=>active(r)&&dueSoon(r),
    "Waiting on me":r=>r.status==="WAITING ON ME",
    "Waiting on them":r=>r.status==="WAITING ON THEM",
    "Unclear ownership":r=>active(r)&&(!r.owner.trim()||r.certainty==="Unclear"),
    "Stale":r=>active(r)&&isStale(r),
    "Completed":r=>r.status==="COMPLETED",
    "By project":()=>true,
    "All":()=>true
  };
  const filtered=items.filter(r=>tests[view](r)&&(!project||r.project===project)&&(!query||[r.commitment,r.original,r.owner,r.source,r.next,r.project].join(" ").toLowerCase().includes(query.toLowerCase())))
    .sort((a,b)=>Number(dueSoon(b))-Number(dueSoon(a)) || Number(b.status==="WAITING ON ME")-Number(a.status==="WAITING ON ME") || (a.due||"9999").localeCompare(b.due||"9999"));
  const projects=[...new Set(items.map(r=>r.project).filter(Boolean))].sort();
  const groups=[...new Set(filtered.map(r=>r.project||"Unassigned"))].sort();
  const matches=draft?items.filter(r=>r.id!==draft.id&&overlap(draft,r)):[];
  function exportRecords() {
    const url=URL.createObjectURL(new Blob([JSON.stringify(items,null,2)],{type:"application/json"}));
    const a=document.createElement("a");a.href=url;a.download="commitments-"+today()+".json";a.click();URL.revokeObjectURL(url);
  }
  function renderRecord(r:RecordItem) {
    const related=items.filter(x=>r.related.includes(x.id)||x.related.includes(r.id));
    const potential=items.filter(x=>x.id!==r.id&&overlap(r,x)&&!related.some(y=>y.id===x.id));
    return <article key={r.id} className={box}>
      <div className="flex flex-wrap justify-between gap-2 items-start"><span className={hint}>{r.project||"Project unknown"} · {r.status}</span><button className="btn btn-secondary" onClick={()=>open(r)}>Review / edit</button></div>
      <h3 className="text-lg font-semibold break-words mt-2">{r.commitment}</h3>
      <p className="mt-2 break-words"><strong>Next:</strong> {r.next||"Not yet established"}</p>
      <p className={hint+" mt-2 break-words"}>{r.owner||"Owner unknown"} · {r.dueConfirmed&&r.due?"Due "+r.due:"No confirmed due date"} · {r.certainty}</p>
      {dueSoon(r)&&active(r)&&<p className="mt-1 text-sm font-semibold">Time-sensitive</p>}
      {isStale(r)&&active(r)&&<p className={hint}>Review needed — not automatically classified stale.</p>}
      {r.blocker&&<p className="mt-2 text-sm break-words"><strong>Blocker:</strong> {r.blocker}</p>}
      {r.approval==="Yes"&&<p className="mt-2 text-sm font-semibold">Approval required</p>}
      {related.length>0&&<p className="mt-2 text-sm break-words"><strong>Related:</strong> {related.map(x=>x.commitment+" ("+(x.project||"Unassigned")+")").join("; ")}</p>}
      {potential.length>0&&<p className={hint+" mt-2"}>Possible overlap: {potential.map(x=>x.commitment).join("; ")}. Review before linking.</p>}
      <details className="mt-3 text-sm"><summary className="min-h-[44px] cursor-pointer py-3">Source and verification</summary>
        <p className="whitespace-pre-wrap break-words">{r.original}</p><p className="mt-2 break-words">{r.sourceType}: {safeLink(r.source)?<a className="underline" href={safeLink(r.source)} target="_blank" rel="noreferrer">{r.source}</a>:r.source}</p>
        <p className={hint+" mt-2"}>Mentioned: {r.mentioned||"Unknown"} · Last reviewed: {r.reviewed||"Not reviewed"}</p><p className="mt-2 whitespace-pre-wrap break-words">Evidence: {r.evidence||"None recorded"}</p>
      </details>
    </article>;
  }
  return <main className="mx-auto max-w-6xl px-4 sm:px-8 py-8 sm:py-14 space-y-6">
    <header className="space-y-3"><a className="underline text-sm" href="/">← jadenraats.com</a><p className="kicker kicker-accent">PERSONAL WORKSPACE / REVIEW</p><h1 className="display text-4xl sm:text-6xl">Commitments.</h1><p className="max-w-2xl text-[var(--site-text-secondary)]">Capture what was promised. Verify what is actually owed. Decide what happens next.</p>
      <p className={hint}>Local to this browser. No account sync, messages, or external edits. Anyone can open the empty page; your entries are not uploaded. Do not use a shared device for confidential records.</p>
    </header>
    {error&&<p role="alert" className={box}>{error}</p>}{notice&&<p role="status" className={hint}>{notice}</p>}
    <div className="flex flex-wrap gap-2"><button disabled={!ready} className="btn btn-primary" onClick={()=>open()}>+ Capture commitment</button><button disabled={!ready} className="btn btn-secondary" onClick={exportRecords}>Export JSON backup</button></div>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">{statuses.slice(1,5).map(s=><div key={s} className={box}><p className="text-xs font-semibold">{s}</p><p className="text-3xl font-semibold mt-2">{items.filter(r=>r.status===s).length}</p></div>)}</div>
    {draft&&<section className={box+" space-y-4"} aria-label="Guided triage"><div className="flex flex-wrap gap-3 justify-between items-center"><div><p className={hint}>STEP {step+1} / 3</p><h2 className="text-xl font-semibold">{["Capture the source","Classify and verify","Decide next action"][step]}</h2></div><button className="btn btn-secondary" onClick={()=>{setDraft(null);setError("");}}>Cancel</button></div>
      <form className="space-y-4" onSubmit={save}>
      {step===0&&<><p className={hint}>Paste exact wording from a note, email, handoff, task or conversation. One commitment per record; preserve the original text.</p><Field label="Original wording"><textarea className={field} rows={4} value={draft.original} onChange={e=>set("original",e.target.value)}/></Field><Field label="Commitment (short description)"><input className={field} value={draft.commitment} onChange={e=>set("commitment",e.target.value)}/></Field><div className="grid sm:grid-cols-2 gap-3"><Field label="Source type"><select className={field} value={draft.sourceType} onChange={e=>set("sourceType",e.target.value)}>{["Note","Email","Agent handoff","Task","Conversation","Other"].map(x=><option key={x}>{x}</option>)}</select></Field><Field label="Source link or record reference"><input className={field} value={draft.source} onChange={e=>set("source",e.target.value)}/></Field><Field label="Date mentioned (if known)"><input type="date" className={field} value={draft.mentioned} onChange={e=>set("mentioned",e.target.value)}/></Field><Field label="Project (blank if unknown)"><input list="commitment-projects" className={field} value={draft.project} onChange={e=>set("project",e.target.value)}/><datalist id="commitment-projects">{projects.map(p=><option key={p} value={p}/>)}</datalist></Field></div></>}
      {step===1&&<><p className={hint}>Was this an explicit promise or accepted request? Suggestions are not commitments. Old plans need reconfirmation; do not infer owner or dates.</p><div className="grid sm:grid-cols-2 gap-3"><Field label="Commitment certainty"><select className={field} value={draft.certainty} onChange={e=>set("certainty",e.target.value)}>{["Unclear","Confirmed","Suggestion / not agreed","Outdated / needs reconfirmation"].map(x=><option key={x}>{x}</option>)}</select></Field><Field label="Status"><select className={field} value={draft.status} onChange={e=>set("status",e.target.value as Status)}>{statuses.map(x=><option key={x}>{x}</option>)}</select></Field><Field label="Owner (blank if unknown)"><input className={field} value={draft.owner} onChange={e=>set("owner",e.target.value)}/></Field><Field label="Approval needed"><select className={field} value={draft.approval} onChange={e=>set("approval",e.target.value)}>{["Unknown","Yes","No"].map(x=><option key={x}>{x}</option>)}</select></Field></div><label className="flex gap-2 items-center min-h-[44px]"><input type="checkbox" checked={draft.dueConfirmed} onChange={e=>set("dueConfirmed",e.target.checked)}/> Due date explicitly confirmed in source</label>{draft.dueConfirmed&&<Field label="Confirmed due date"><input type="date" className={field} value={draft.due} onChange={e=>set("due",e.target.value)}/></Field>}
      <label className="flex gap-2 items-center min-h-[44px]"><input type="checkbox" checked={draft.urgent} onChange={e=>set("urgent",e.target.checked)}/> Flag time-sensitive (even without a due date)</label></>}
      {step===2&&<><p className={hint}>Write a concrete next action. Keep unresolved records open. Completion requires your explicit selection and evidence.</p><Field label="Exact next action"><textarea className={field} rows={2} value={draft.next} onChange={e=>set("next",e.target.value)}/></Field><Field label="Blocker or uncertainty"><textarea className={field} rows={2} value={draft.blocker} onChange={e=>set("blocker",e.target.value)}/></Field><Field label="Verification evidence (quote, link or record)"><textarea className={field} rows={2} value={draft.evidence} onChange={e=>set("evidence",e.target.value)}/></Field><p className={hint}>Last reviewed: {draft.reviewed||"Not yet"} · Saving this step records today as reviewed.</p><details open><summary className="font-semibold cursor-pointer py-2">Related handoffs / possible overlap ({matches.length})</summary><p className={hint}>Choose links manually. Records remain separate; no automatic merging.</p>{items.filter(r=>r.id!==draft.id).map(r=><label key={r.id} className="flex gap-2 items-start py-2 text-sm break-words"><input type="checkbox" checked={draft.related.includes(r.id)} onChange={e=>set("related",e.target.checked?[...draft.related,r.id]:draft.related.filter(x=>x!==r.id))}/><span>{r.commitment} · {r.project||"Unassigned"} {matches.some(x=>x.id===r.id)?" · Possible overlap":""}</span></label>)}</details></>}
      <div className="flex flex-wrap gap-2">{step>0&&<button type="button" className="btn btn-secondary" onClick={()=>setStep(step-1)}>Back</button>}{step<2&&<button type="button" className="btn btn-primary" onClick={()=>{setError("");setStep(step+1);}}>Continue</button>}{step===0&&!draft.id&&<button className="btn btn-secondary" type="submit">Save to inbox</button>}{step===2&&<button className="btn btn-primary" type="submit">Save reviewed record</button>}</div></form>
    </section>}
    <section className="space-y-4" aria-label="Review commitments"><div className="flex flex-wrap justify-between gap-3 items-center"><h2 className="text-2xl font-semibold">Review queue</h2><span className={hint}>{filtered.length} of {items.length} records</span></div><div className="flex flex-wrap gap-2">{views.map(v=><button key={v} aria-pressed={view===v} onClick={()=>setView(v)} className={"chip "+(view===v?"chip-active":"chip-idle")}>{v} ({items.filter(tests[v]).length})</button>)}</div><div className="grid sm:grid-cols-2 gap-3"><Field label="Search records"><input className={field} value={query} onChange={e=>setQuery(e.target.value)} placeholder="Commitment, owner, source…"/></Field><Field label="Filter by project"><select className={field} value={project} onChange={e=>setProject(e.target.value)}><option value="">All projects</option>{projects.map(p=><option key={p}>{p}</option>)}</select></Field></div>
      <p className={hint}>Next up prioritizes time-sensitive items and items waiting on you. Time-sensitive includes flagged items and confirmed deadlines within three days or overdue. Review after 14 days is a flag, not a status change.</p>
      {filtered.length===0?<div className={box}><h3 className="font-semibold">{ready?"Nothing in this view yet":"Loading records…"}</h3><p className={hint+" mt-2"}>Capture a source or change your filters. Open commitments stay here until you review them.</p></div>:view==="By project"?groups.map(p=><section key={p} className="space-y-3"><h3 className="font-semibold text-xl">{p}</h3><div className="grid md:grid-cols-2 gap-3">{filtered.filter(r=>(r.project||"Unassigned")===p).map(renderRecord)}</div></section>):<div className="grid md:grid-cols-2 gap-3">{filtered.map(renderRecord)}</div>}
    </section>
  </main>;
}
