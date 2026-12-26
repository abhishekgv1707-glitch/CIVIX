"use client";
import Link from "next/link";
import CitizenMenu from "@/components/citizen/menu";
import { useState, useSyncExternalStore } from "react";
import { useParams } from "next/navigation";
export type Receipt={id:string;reference?:string;category:string;description:string;location:string;date:string};
export function trackingReference(r:Receipt){return r.reference||r.id;}
export function createReference(category:string):string{
 const prefixes:Record<string,string>={"Road damage":"RD","Waste":"WS","Street lighting":"SL","Water leakage":"WL","Drainage":"DR","Other":"OT"};
 const alphabet="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
 const used=new Set<string>();
 for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(!key?.startsWith("civix-demo-"))continue;try{const r=JSON.parse(localStorage.getItem(key)||"null");if(typeof r?.reference==="string")used.add(r.reference.toUpperCase());}catch{}}
 for(let attempt=0;attempt<128;attempt++){const code=(prefixes[category]||"OT")+Array.from(crypto.getRandomValues(new Uint8Array(4)),n=>alphabet[n%32]).join("");if(!used.has(code))return code;}
 throw new Error("Unable to allocate tracking reference");
}
const subscribe=(fn:()=>void)=>{window.addEventListener("storage",fn);return()=>window.removeEventListener("storage",fn);};
export function ReceiptView({receipt:r,saved}:{receipt:Receipt;saved:boolean}){
const [notice,setNotice]=useState("");
const date=new Date(r.date).toLocaleString();
const reference=trackingReference(r);
const fields=[["Reference",reference],["Category",r.category],["Date and time",date],["Location",r.location],["Description",r.description]];
async function download(){try{const {jsPDF}=await import("jspdf");const pdf=new jsPDF();pdf.setFont("helvetica","bold");pdf.setFontSize(28);pdf.text("CIVI",18,24);pdf.setTextColor(255,69,0);pdf.text("X",18+pdf.getTextWidth("CIVI"),24);pdf.setTextColor(17,17,17);pdf.setDrawColor(255,69,0);pdf.setLineWidth(1);pdf.line(18,30,192,30);pdf.setFontSize(21);pdf.text("Complaint acknowledgement",18,43);pdf.setFont("helvetica","normal");pdf.setFontSize(10);pdf.setTextColor(90,90,90);pdf.text("DEMONSTRATION ONLY - No municipal submission",18,52);pdf.setTextColor(17,17,17);let y=66;for(const [label,value] of fields){pdf.setFont("helvetica","bold");pdf.setFontSize(10);pdf.setTextColor(85,85,85);pdf.text(label.toUpperCase(),18,y);y+=6;pdf.setFont("helvetica","normal");pdf.setFontSize(12);pdf.setTextColor(17,17,17);const lines:string[]=pdf.splitTextToSize(value,174);for(const line of lines){if(y>275){pdf.addPage();y=20;}pdf.text(line,18,y);y+=5;}y+=8;}if(y>265){pdf.addPage();y=20;}pdf.text(saved?"Saved on this device.":"Not saved on this device.",18,y);pdf.save(reference+".pdf");setNotice("PDF generated.");}catch{setNotice("PDF unavailable. Use Print receipt instead.");}}
async function copy(){try{await navigator.clipboard.writeText(reference);setNotice("Reference copied.");}catch{setNotice("Select and copy the reference manually.");}}
async function share(){try{if(!navigator.share){await copy();return;}await navigator.share({title:"CIVIX demo acknowledgement",text:"CIVIX demo reference: "+reference+" — "+r.category});}catch(e){if(!(e instanceof Error&&e.name==="AbortError"))setNotice("Sharing unavailable. Copy the reference instead.");}}
return <section className="report-card receipt-card"><p className="report-kicker">DEMONSTRATION ONLY</p><h1>Report captured.</h1><p>{saved?"Saved on this device.":"Device storage unavailable. Download this receipt now."} No municipal submission has occurred.</p><div className="rounded-2xl border border-[#41454b] bg-[#1b1d20] p-5 print:bg-white"><p className="text-xs tracking-widest text-[#F3FF63] print:text-black">YOUR TRACKING ID</p><p className="my-3 break-all font-mono text-3xl font-bold text-[#F3FF63] print:text-black">{reference}</p><p className="mb-4 text-sm">Keep this reference to find your report.</p><dl>{fields.slice(1).map(([label,value])=><div key={label}><dt>{label}</dt><dd className="break-words">{value}</dd></div>)}</dl></div><div className="grid grid-cols-2 gap-3 print:hidden"><button className="report-secondary" onClick={copy}>Copy reference</button><button className="report-secondary" onClick={share}>Share reference</button></div><button className="report-primary print:hidden" onClick={download}>Download PDF ↓</button><button className="report-secondary print:hidden" onClick={()=>window.print()}>Print receipt</button><p role="status" className="print:hidden">{notice}</p><Link className="print:hidden underline" href="/dashboard">Return to dashboard</Link></section>;
}
export default function StoredReceipt(){const {id}=useParams<{id:string}>();const raw=useSyncExternalStore(subscribe,()=>{try{return localStorage.getItem("civix-demo-"+id)||"";}catch{return "";}},()=>"loading");let receipt:Receipt|null=null;try{const v=JSON.parse(raw);if(v?.id===id&&["id","category","description","location","date"].every(k=>typeof v[k]==="string"))receipt=v;}catch{}return <main className="quick-report"><header className="report-header print:hidden"><Link href="/dashboard">← CIVIX</Link><div className="flex items-center gap-2"><span>DEMO / RECEIPT</span><CitizenMenu/></div></header>{receipt?<ReceiptView receipt={receipt} saved/>:<p>{raw==="loading"?"Loading receipt…":"Receipt not available on this device."} <Link href="/my-reports">View reports</Link></p>}</main>;}
