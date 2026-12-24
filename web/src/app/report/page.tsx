"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Camera, ImagePlus } from "lucide-react";

import { ReceiptView, type Receipt } from "@/components/citizen/receipt";
type Draft={photo:string;category:string;description:string;location:string};
function draftDB():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{const req=indexedDB.open("civix-drafts",1);req.onupgradeneeded=()=>req.result.createObjectStore("drafts");req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
async function draftIO(value?:Draft|null):Promise<Draft|undefined>{const db=await draftDB();try{return await new Promise((resolve,reject)=>{const tx=db.transaction("drafts",value===undefined?"readonly":"readwrite");const store=tx.objectStore("drafts");const req=value===undefined?store.get("report"):value===null?store.delete("report"):store.put(value,"report");tx.oncomplete=()=>resolve(value===undefined?req.result:undefined);tx.onabort=()=>reject(tx.error);tx.onerror=()=>reject(tx.error);});}finally{db.close();}}
async function compress(file:File):Promise<string>{const url=URL.createObjectURL(file);try{const img=new Image();img.src=url;await img.decode();const scale=Math.min(1,1600/Math.max(img.width,img.height));const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));const ctx=canvas.getContext("2d");if(!ctx)throw Error("Canvas unavailable");ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);return canvas.toDataURL("image/jpeg",.82);}finally{URL.revokeObjectURL(url);}}
export default function ReportPage() {
 const [photo,setPhoto]=useState("");
 const [category,setCategory]=useState("");
 const [description,setDescription]=useState("");
 const [location,setLocation]=useState("");
 const [notice,setNotice]=useState("");
 const [locating,setLocating]=useState(false);
 const [receipt,setReceipt]=useState<Receipt|null>(null);
 const [saved,setSaved]=useState(false);
 const [ready,setReady]=useState(false);
 const [draftStatus,setDraftStatus]=useState("");
 const [online,setOnline]=useState(true);
 const [processing,setProcessing]=useState(false);
 const queue=useRef<Promise<unknown>>(Promise.resolve());
 useEffect(()=>{let active=true;const update=()=>setOnline(navigator.onLine);update();window.addEventListener("online",update);window.addEventListener("offline",update);draftIO().then(d=>{if(!active)return;if(d){setPhoto(d.photo);setCategory(d.category);setDescription(d.description);setLocation(d.location);setDraftStatus("Previous draft restored.");}}).catch(()=>{if(active)setDraftStatus("Draft storage unavailable.");}).finally(()=>{if(active)setReady(true);});return()=>{active=false;window.removeEventListener("online",update);window.removeEventListener("offline",update);};},[]);
 useEffect(()=>{if(!ready||receipt)return;let active=true;const d={photo,category,description,location};queue.current=queue.current.catch(()=>{}).then(()=>draftIO(photo||category||description||location?d:null)).then(()=>{if(active)setDraftStatus(photo||category||description||location?"Draft saved on this device.":"");}).catch(()=>{if(active)setDraftStatus("Draft could not be saved.");});return()=>{active=false;};},[ready,receipt,photo,category,description,location]);
 const photoInput=useRef<HTMLInputElement>(null);
 async function readPhoto(input: HTMLInputElement){
 const file=input.files?.[0];input.value="";if(!file)return;
 if(!file.type.startsWith("image/")||file.size>15*1024*1024){setNotice("Choose an image under 15 MB.");return;}
 setProcessing(true);try{setPhoto(await compress(file));setNotice("Photo prepared for reporting.");}catch{setNotice("Unable to decode photo. Try a JPEG or PNG.");}finally{setProcessing(false);}
 }
 function locate(){
  if(!navigator.geolocation){setNotice("Location unavailable. Enter it manually.");return;}
  setLocating(true);
  navigator.geolocation.getCurrentPosition(p=>{setLocation(p.coords.latitude.toFixed(5)+", "+p.coords.longitude.toFixed(5));setLocating(false);setNotice("Location captured. Check it before submitting.");},()=>{setLocating(false);setNotice("Could not access location. Enter it manually.");},{timeout:10000,maximumAge:0});
 }
 return <main className="quick-report"><header className="report-header"><Link href="/">← CIVIX</Link><span>{online?"ONLINE":"OFFLINE"} / DEMO</span></header>{receipt?<ReceiptView receipt={receipt} saved={saved}/>:<><p className="report-kicker">SEE IT. SNAP IT. REPORT IT.</p><h1>Make your move.</h1><p className="report-intro">Snap an issue and confirm its location. Demo only — no reports sent to authorities.</p><p role="status" className="report-notice">{!ready?"Loading saved draft…":draftStatus}</p><form className="report-card" onSubmit={e=>{e.preventDefault();if(!ready||processing||locating)return;if(!location.trim()){setNotice("Enter the issue location.");return;}if(!photo){setNotice("Please select a photo first.");photoInput.current?.focus();return;}const r={id:"DEMO-"+crypto.randomUUID(),category,description:description.trim() || "No additional details provided.",location:location.trim(),date:new Date().toISOString()};try{localStorage.setItem("civix-demo-"+r.id,JSON.stringify(r));setSaved(true);queue.current=queue.current.catch(()=>{}).then(()=>draftIO(null)).catch(()=>{});}catch{setNotice("Device storage unavailable. Download your receipt.");}setReceipt(r);}}>
 <fieldset disabled={!ready||processing} className="contents"><label className="report-label" htmlFor="report-photo">01 / Photo</label>
 <div className="capture-actions"><label className="capture-button" htmlFor="report-photo"><Camera size={24} aria-hidden="true"/>Take a photo<input ref={photoInput} id="report-photo" type="file" accept="image/*" capture="environment" onChange={e=>readPhoto(e.target)}/></label><label className="capture-button gallery-button" htmlFor="gallery-photo"><ImagePlus size={24} aria-hidden="true"/>Gallery<input id="gallery-photo" type="file" accept="image/*" onChange={e=>readPhoto(e.target)}/></label></div>
 {photo&&<><div className="report-preview" role="img" aria-label="Selected issue photo" style={{backgroundImage:"url("+photo+")"}}/><button type="button" className="report-secondary" onClick={()=>setPhoto("")}>Remove photo</button></>}
 <fieldset className="category-grid"><legend className="report-label">02 / Issue category</legend>{["Road damage","Waste","Street lighting","Water leakage","Drainage","Other"].map(c=><label key={c} className="category-option"><input type="radio" name="category" required value={c} checked={category===c} onChange={()=>setCategory(c)}/><span>{c}</span></label>)}</fieldset>
 <label className="report-label" htmlFor="report-location">03 / Location</label><button type="button" className="report-secondary" disabled={locating} onClick={locate}>{locating?"Finding location…":"◎ Use current location"}</button><input id="report-location" required maxLength={250} value={location} onChange={e=>setLocation(e.target.value)} placeholder="Address, landmark or coordinates"/>
 <label className="report-label" htmlFor="report-description">04 / Description (optional)</label><textarea id="report-description" maxLength={500} rows={3} value={description} onChange={e=>setDescription(e.target.value)} placeholder="What needs attention?"/>
 </fieldset><p role="status" className="report-notice">{processing?"Preparing photo…":notice}</p><button className="report-primary" type="submit" disabled={!ready||processing||locating}>Create demo report ↗</button><button type="button" className="report-secondary" disabled={!ready||processing||locating} onClick={()=>{if(window.confirm("Discard this draft?")){setPhoto("");setCategory("");setDescription("");setLocation("");setNotice("");}}}>Discard draft</button><small>Draft photos and details are saved locally when available. Submitted demo receipts retain details only. No municipal submission.</small></form></>}</main>;
}
