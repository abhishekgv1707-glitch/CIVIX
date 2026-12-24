"use client";
import { useState, useRef } from "react";
import Link from "next/link";
import { Camera, ImagePlus } from "lucide-react";

type Receipt = { id: string; category: string; description: string; location: string; date: string };
export default function ReportPage() {
 const [photo,setPhoto]=useState("");
 const [category,setCategory]=useState("");
 const [description,setDescription]=useState("");
 const [location,setLocation]=useState("");
 const [notice,setNotice]=useState("");
 const [locating,setLocating]=useState(false);
 const [receipt,setReceipt]=useState<Receipt|null>(null);
 const photoInput=useRef<HTMLInputElement>(null);
 function readPhoto(input: HTMLInputElement){
 const file=input.files?.[0];input.value="";if(!file)return;
 if(!file.type.startsWith("image/")||file.size>15*1024*1024){setNotice("Choose an image under 15 MB.");return;}
 const reader=new FileReader();reader.onload=()=>{setPhoto(String(reader.result));setNotice("");};reader.onerror=()=>setNotice("Unable to read photo.");reader.readAsDataURL(file);
 }
 function locate(){
  if(!navigator.geolocation){setNotice("Location unavailable. Enter it manually.");return;}
  setLocating(true);
  navigator.geolocation.getCurrentPosition(p=>{setLocation(p.coords.latitude.toFixed(5)+", "+p.coords.longitude.toFixed(5));setLocating(false);setNotice("Location captured. Check it before submitting.");},()=>{setLocating(false);setNotice("Could not access location. Enter it manually.");},{timeout:10000,maximumAge:0});
 }
 function download(){
  if(!receipt)return;
  const blob=new Blob(["CIVIX — DEMO ACKNOWLEDGEMENT\n"+Object.entries(receipt).map(([k,v])=>k+": "+v).join("\n")+"\nNot submitted to any authority."],{type:"text/plain;charset=utf-8"});
  const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=receipt.id+".txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 return <main className="quick-report"><header className="report-header"><Link href="/">← CIVIX</Link><span>DEMO / 01</span></header>{receipt?<section className="report-card receipt-card"><p className="report-kicker">DEMONSTRATION ONLY</p><h1>Report captured.</h1><p>Saved on this device only if local storage was available. No municipal submission has occurred.</p><dl>{Object.entries(receipt).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><button className="report-primary" onClick={download}>Download acknowledgement ↓</button><button className="report-secondary" onClick={()=>window.print()}>Print receipt</button><Link href="/">Return home</Link></section>:<><p className="report-kicker">SEE IT. SNAP IT. REPORT IT.</p><h1>Make your move.</h1><p className="report-intro">Snap an issue and confirm its location. Demo only — no reports sent to authorities.</p><form className="report-card" onSubmit={e=>{e.preventDefault();if(!location.trim()){setNotice("Enter the issue location.");return;}if(!photo){setNotice("Please select a photo first.");photoInput.current?.focus();return;}const r={id:"DEMO-"+crypto.randomUUID(),category,description:description.trim() || "No additional details provided.",location:location.trim(),date:new Date().toISOString()};try{localStorage.setItem("civix-demo-"+r.id,JSON.stringify(r));}catch{setNotice("Device storage unavailable. Download your receipt.");}setReceipt(r);}}>
 <label className="report-label" htmlFor="report-photo">01 / Photo</label>
 <div className="capture-actions"><label className="capture-button" htmlFor="report-photo"><Camera size={24} aria-hidden="true"/>Take a photo<input ref={photoInput} id="report-photo" type="file" accept="image/*" capture="environment" onChange={e=>readPhoto(e.target)}/></label><label className="capture-button gallery-button" htmlFor="gallery-photo"><ImagePlus size={24} aria-hidden="true"/>Gallery<input id="gallery-photo" type="file" accept="image/*" onChange={e=>readPhoto(e.target)}/></label></div>
 {photo&&<><div className="report-preview" role="img" aria-label="Selected issue photo" style={{backgroundImage:"url("+photo+")"}}/><button type="button" className="report-secondary" onClick={()=>setPhoto("")}>Remove photo</button></>}
 <fieldset className="category-grid"><legend className="report-label">02 / Issue category</legend>{["Road damage","Waste","Street lighting","Water leakage","Drainage","Other"].map(c=><label key={c} className="category-option"><input type="radio" name="category" required value={c} checked={category===c} onChange={()=>setCategory(c)}/><span>{c}</span></label>)}</fieldset>
 <label className="report-label" htmlFor="report-location">03 / Location</label><button type="button" className="report-secondary" disabled={locating} onClick={locate}>{locating?"Finding location…":"◎ Use current location"}</button><input id="report-location" required maxLength={250} value={location} onChange={e=>setLocation(e.target.value)} placeholder="Address, landmark or coordinates"/>
 <label className="report-label" htmlFor="report-description">04 / Description (optional)</label><textarea id="report-description" maxLength={500} rows={3} value={description} onChange={e=>setDescription(e.target.value)} placeholder="What needs attention?"/>
 <p role="status" className="report-notice">{notice}</p><button className="report-primary" type="submit">Create demo report ↗</button><small>Photo stays in this page. Receipt details are stored locally when available.</small></form></>}</main>;
}
