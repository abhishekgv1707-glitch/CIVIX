"use client";
import {useEffect,useRef,useState,useSyncExternalStore} from "react";
import Link from "next/link";
import CitizenMenu from "@/components/citizen/menu";
import {LocateFixed,Camera,ArrowLeft} from "lucide-react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import {trackingReference,type Receipt} from "@/components/citizen/receipt";
const colors:Record<string,string>={"Road damage":"#FF4500",Waste:"#16803c","Street lighting":"#a16207","Water leakage":"#2563eb",Drainage:"#9333ea",Other:"#525252"};
function subscribe(fn:()=>void){window.addEventListener("storage",fn);window.addEventListener("focus",fn);return()=>{window.removeEventListener("storage",fn);window.removeEventListener("focus",fn);};}
function snapshot(){try{const rows:Receipt[]=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k?.startsWith("civix-demo-"))continue;try{const v=JSON.parse(localStorage.getItem(k)||"null");if(v&&["id","category","description","location","date"].every(p=>typeof v[p]==="string"))rows.push(v);}catch{}}return JSON.stringify(rows);}catch{return "[]";}}
function coordinates(location:string):[number,number]|null{const m=location.trim().match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);if(!m)return null;const lat=Number(m[1]),lng=Number(m[2]);return Math.abs(lat)<=90&&Math.abs(lng)<=180?[lng,lat]:null;}
function distance(a:[number,number],b:[number,number]){const rad=Math.PI/180;const h=Math.sin((b[1]-a[1])*rad/2)**2+Math.cos(a[1]*rad)*Math.cos(b[1]*rad)*Math.sin((b[0]-a[0])*rad/2)**2;return 12742*Math.asin(Math.sqrt(Math.min(1,h)));}

export default function CityMap(){
 const host=useRef<HTMLDivElement>(null);
 const map=useRef<maplibregl.Map|null>(null);
 const marker=useRef<maplibregl.Marker|null>(null);
 const alive=useRef(false);
 const watch=useRef<number|null>(null);
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const [manual,setManual]=useState(false);
 const [ready,setReady]=useState(false);
 const raw=useSyncExternalStore(subscribe,snapshot,()=>"[]");
 const [category,setCategory]=useState("");
 const [radius,setRadius]=useState(0);
 const [accuracy,setAccuracy]=useState(0);
 const [group,setGroup]=useState<Receipt[]>([]);
 const [position,setPosition]=useState<[number,number]|null>(null);
 const [selected,setSelected]=useState<Receipt|null>(null);
 const [list,setList]=useState(false);
 const rows:Receipt[]=JSON.parse(raw);
 const visible=rows.flatMap(r=>{const point=coordinates(r.location);return point&&(!category||r.category===category)&&(!radius||!position||distance(position,point)<=radius)?[{r,point}]:[];});
 const visibleKey=JSON.stringify(visible);
 const [dark,setDark]=useState(false);
 const [locating,setLocating]=useState(false);
 const [notice,setNotice]=useState("Explore Bengaluru or locate yourself.");
 const [error,setError]=useState("");
 useEffect(()=>{
  alive.current=true;
  if(!host.current)return;
  let instance:maplibregl.Map;
  let preferred=false;try{preferred=localStorage.getItem("civix-map-theme")==="dark";}catch{}
  try{maplibregl.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs?v=6.23.1");instance=new maplibregl.Map({container:host.current,style:preferred?"https://tiles.openfreemap.org/styles/dark":"https://tiles.openfreemap.org/styles/liberty",center:[77.5946,12.9716],zoom:11,attributionControl:{compact:true}});}
  catch{const failure=setTimeout(()=>setError("Map could not start. Check WebGL support."),0);return()=>{alive.current=false;clearTimeout(failure);};}
  map.current=instance;
  instance.addControl(new maplibregl.NavigationControl({showCompass:false}),"top-right");
  instance.on("load",()=>{setReady(true);setDark(preferred);setError("");});
  instance.on("error",()=>setError("Some map data could not load. Check your connection or use the report list."));
  instance.on("idle",()=>setError(""));
  return()=>{alive.current=false;if(watch.current!==null)navigator.geolocation.clearWatch(watch.current);if(timer.current!==null)clearTimeout(timer.current);marker.current?.remove();marker.current=null;instance.remove();map.current=null;};
 },[]);
 useEffect(()=>{
  const instance=map.current;if(!ready||!instance)return;
  const items:{r:Receipt;point:[number,number]}[]=JSON.parse(visibleKey);
  const groups=new Map<string,typeof items>();for(const item of items){const key=item.point.join(",");const bucket=groups.get(key)||[];bucket.push(item);groups.set(key,bucket);}
  const markers=Array.from(groups.values()).map(bucket=>{const {r,point}=bucket[0];const el=document.createElement("button");el.type="button";el.textContent=bucket.length>1?String(bucket.length):(({"Road damage":"RD",Waste:"WS","Street lighting":"SL","Water leakage":"WL",Drainage:"DR",Other:"OT"} as Record<string,string>)[r.category]||"OT");el.setAttribute("aria-label",r.category+" "+trackingReference(r));Object.assign(el.style,{background:colors[r.category]||colors.Other,color:"white",border:"2px solid white",borderRadius:"50%",width:"48px",height:"48px",fontWeight:"bold",cursor:"pointer"});el.addEventListener("click",()=>{setGroup(bucket.map(v=>v.r));setSelected(r);});return new maplibregl.Marker({element:el}).setLngLat(point).addTo(instance);});
  return()=>markers.forEach(m=>m.remove());
 },[ready,visibleKey]);
 useEffect(()=>{
  const instance=map.current;if(!ready||!instance)return;
  if(!position||!accuracy){for(const id of ["civix-accuracy-line","civix-accuracy-fill"])if(instance.getLayer(id))instance.removeLayer(id);if(instance.getSource("civix-accuracy"))instance.removeSource("civix-accuracy");return;}
  const draw=()=>{if(!instance.getStyle())return;const ring:number[][]=[];const lat=position[1]*Math.PI/180;const lng=position[0]*Math.PI/180;const d=accuracy/6371000;for(let i=0;i<=64;i++){const a=i*2*Math.PI/64;const y=Math.asin(Math.sin(lat)*Math.cos(d)+Math.cos(lat)*Math.sin(d)*Math.cos(a));const x=lng+Math.atan2(Math.sin(a)*Math.sin(d)*Math.cos(lat),Math.cos(d)-Math.sin(lat)*Math.sin(y));ring.push([x*180/Math.PI,y*180/Math.PI]);}const data={type:"Feature" as const,properties:{},geometry:{type:"Polygon" as const,coordinates:[ring]}};const source=instance.getSource("civix-accuracy") as maplibregl.GeoJSONSource|undefined;if(source){source.setData(data);return;}instance.addSource("civix-accuracy",{type:"geojson",data});instance.addLayer({id:"civix-accuracy-fill",type:"fill",source:"civix-accuracy",paint:{"fill-color":"#2447FF","fill-opacity":0.15}});instance.addLayer({id:"civix-accuracy-line",type:"line",source:"civix-accuracy",paint:{"line-color":"#2447FF","line-width":2}});};
  draw();instance.on("style.load",draw);return()=>{instance.off("style.load",draw);};
 },[ready,position,accuracy]);
 function fitReports(){const instance=map.current;if(!instance||!visible.length)return;const bounds=new maplibregl.LngLatBounds();visible.forEach(({point})=>bounds.extend(point));instance.fitBounds(bounds,{padding:60,maxZoom:16,duration:0});}
 function stopLocation(){if(watch.current!==null){navigator.geolocation.clearWatch(watch.current);watch.current=null;}if(timer.current!==null){clearTimeout(timer.current);timer.current=null;}setLocating(false);}
 function locate(){
  if(!navigator.geolocation){setNotice("Location is not supported on this device.");return;}
  stopLocation();setManual(false);setLocating(true);let best=Infinity;
  watch.current=navigator.geolocation.watchPosition(({coords})=>{
   if(!alive.current)return;
   if(coords.accuracy>=best)return;best=coords.accuracy;
   const instance=map.current;if(!instance)return;
   const point:[number,number]=[coords.longitude,coords.latitude];
   marker.current?.remove();
   const dot=document.createElement("div");Object.assign(dot.style,{width:"18px",height:"18px",background:"#2447FF",border:"3px solid white",borderRadius:"50%",boxShadow:"0 0 0 7px #2447FF44"});marker.current=new maplibregl.Marker({element:dot}).setLngLat(point).addTo(instance);setPosition(point);setAccuracy(coords.accuracy);dot.style.pointerEvents="none";
   instance.jumpTo({center:point,zoom:Math.max(instance.getZoom(),17)});
   setNotice("Location found · accuracy approximately "+Math.round(coords.accuracy)+" m"+(coords.accuracy>100?" · Low accuracy. Enable precise location or move outdoors.":""));
   if(best<=30)stopLocation();
  },()=>{if(!alive.current)return;stopLocation();if(best===Infinity)setNotice("Location unavailable or denied. You can still explore the map.");},{enableHighAccuracy:true,timeout:15000,maximumAge:0});
  timer.current=setTimeout(()=>{if(!alive.current)return;stopLocation();if(best===Infinity)setNotice("Location timed out. Try again or choose a map centre.");},20000);
 }
 return <main className="mx-auto min-h-dvh max-w-6xl px-3 py-3 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-4 sm:py-5 text-[#F5F2E9]">
 <header className="flex items-center justify-between gap-3"><Link href="/dashboard" className="flex min-h-12 items-center gap-2"><ArrowLeft size={20}/> CIVIX</Link><div className="flex items-center gap-2"><span className="text-xs text-[#F3FF63]">LOCAL DEMO</span><CitizenMenu/></div></header>
 <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Civic Issue <span className="text-[#F3FF63]">Map.</span></h1>
 <p className="mt-2 text-sm text-neutral-300">Explore your surroundings. Street map · reports saved in this browser only. Reports from other devices are not synced.</p>
 <details className="mt-3 rounded-xl border border-neutral-700 p-3"><summary className="flex min-h-11 cursor-pointer items-center font-semibold">Filters · {category||"All categories"} · {radius?radius+" km":"All distances"}</summary><div className="mt-2 grid grid-cols-2 gap-2"><label className="text-xs">Category<select value={category} onChange={e=>{setCategory(e.target.value);setSelected(null);setGroup([]);}} className="mt-1 block min-h-12 w-full rounded-xl border border-neutral-600 bg-[#24272b] px-2 text-sm"><option value="">All categories</option>{Object.keys(colors).map(v=><option key={v}>{v}</option>)}</select></label><label className="text-xs">Nearby radius<select disabled={!position} value={radius} onChange={e=>{setRadius(Number(e.target.value));setSelected(null);}} className="mt-1 block min-h-12 w-full rounded-xl border border-neutral-600 bg-[#24272b] px-2 text-sm"><option value={0}>All distances</option>{[1,2,5].map(v=><option key={v} value={v}>{v} km</option>)}</select></label></div>{!position&&<p className="mt-2 text-xs text-neutral-400">Locate yourself or choose a map centre to enable radius filtering.</p>}</details>
 <div className="mt-3 flex items-center justify-between gap-2"><p role="status" className="text-sm">{visible.length} mapped reports · {rows.filter(r=>!coordinates(r.location)).length} without coordinates</p><button type="button" onClick={()=>setList(!list)} aria-pressed={list} className="min-h-11 shrink-0 whitespace-nowrap rounded-xl border border-neutral-600 px-3 text-sm">{list?"Hide list":"Show list"}</button></div>
 <div className="mt-2 grid grid-cols-2 gap-2"><button type="button" disabled={!ready||!visible.length} onClick={fitReports} className="min-h-11 rounded-xl border border-neutral-600 px-2 text-xs disabled:opacity-50">Fit reports</button>
 <button type="button" disabled={!ready} onClick={()=>{stopLocation();setManual(true);}} className="min-h-11 rounded-xl border border-neutral-600 px-2 text-xs">Choose centre</button></div>{!visible.length&&<p className="mt-2 text-xs text-neutral-400">{rows.length?"No matching mapped reports. Change filters or check report coordinates.":"No reports saved in this browser yet. Report an issue with GPS to see your first map marker."}</p>}
 <div className="relative mt-5 overflow-hidden rounded-2xl border border-[#41454b] bg-[#1b1d20]">
 <div ref={host} aria-label="Interactive city map" className="h-[62dvh] min-h-[300px] sm:h-[58dvh] w-full"/>
 {manual&&<div className="pointer-events-none absolute inset-0 flex items-center justify-center"><span className="text-3xl font-bold text-blue-700">+</span></div>}
 {manual&&<button type="button" onClick={()=>{const centre=map.current?.getCenter();if(!centre)return;marker.current?.remove();marker.current=null;setPosition([centre.lng,centre.lat]);setAccuracy(0);setManual(false);setNotice("Manual search centre selected · not a GPS fix.");}} className="absolute bottom-24 left-3 min-h-12 rounded-xl bg-[#F3FF63] px-3 font-bold text-black">Use map centre</button>}
 {!ready&&!error&&<p role="status" className="pointer-events-none absolute left-3 top-3 rounded-lg bg-black p-3 text-sm">Loading map…</p>}
 <button type="button" disabled={!ready} aria-pressed={dark} onClick={()=>{const instance=map.current;if(!instance)return;instance.setStyle(dark?"https://tiles.openfreemap.org/styles/liberty":"https://tiles.openfreemap.org/styles/dark");setDark(!dark);try{localStorage.setItem("civix-map-theme",dark?"light":"dark");}catch{}}} className="absolute left-2 top-2 flex min-h-11 items-center rounded-xl border border-[#41454b] bg-[#171717] px-3 text-xs font-semibold text-[#F5F2E9] disabled:opacity-50">{dark?"Light map":"Dark map"}</button>
 <button type="button" onClick={locate} disabled={!ready||locating} aria-label="Locate me" className="absolute bottom-9 right-2 flex min-h-11 items-center gap-2 rounded-xl bg-[#F3FF63] px-3 font-semibold text-black disabled:opacity-50"><LocateFixed size={20}/>{locating?"Locating…":"Locate me"}</button>
 </div>
 {error&&<div role="alert" className="mt-3 text-sm text-orange-300"><p>{error}</p><button type="button" className="min-h-12 underline" onClick={()=>window.location.reload()}>Retry map</button><button type="button" className="ml-4 min-h-12 underline" onClick={()=>setList(true)}>Open report list</button></div>}
 <p role="status" className="mt-3 rounded-xl border border-[#41454b] p-3 text-sm">{notice}</p>
 {selected&&<article className="sticky bottom-2 z-10 mt-4 rounded-2xl border border-neutral-600 bg-[#1b1d20] p-4"><button type="button" onClick={()=>{setSelected(null);setGroup([]);}} className="float-right min-h-12 px-2">Close</button><p className="text-xs text-[#F3FF63]">LOCAL DEMO · {trackingReference(selected)}</p>{group.length>1&&<div className="mt-3 flex flex-wrap gap-2">{group.map(r=><button key={r.id} type="button" aria-pressed={selected.id===r.id} onClick={()=>setSelected(r)} className="min-h-12 rounded-lg border border-neutral-500 px-3 text-xs">{trackingReference(r)}</button>)}</div>}<h2 className="mt-2 text-xl font-bold">{selected.category}</h2><p className="mt-2 break-words text-sm">{selected.description}</p><p className="mt-2 text-xs">{new Date(selected.date).toLocaleString()}</p><Link className="mt-3 inline-flex min-h-12 items-center text-[#F3FF63] underline" href={"/receipt/"+encodeURIComponent(selected.id)}>Open acknowledgement</Link></article>}
 {list&&<section className="mt-4 space-y-2"><h2 className="font-semibold">Mapped reports</h2>{visible.length?visible.map(({r,point})=><button key={r.id} type="button" onClick={()=>{setGroup([]);setSelected(r);map.current?.jumpTo({center:point,zoom:16});}} className="flex min-h-16 w-full items-center gap-3 rounded-xl border border-neutral-600 p-3 text-left"><span className="h-4 w-4 shrink-0 rounded-full" style={{background:colors[r.category]||colors.Other}}/><span>{r.category} · {trackingReference(r)}</span></button>):<p className="text-sm text-neutral-300">No matching reports with coordinates. Capture GPS when reporting to add a marker.</p>}</section>}
 <Link href="/report" className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#F3FF63] font-semibold text-black"><Camera size={20}/> Report an issue</Link>
 </main>;
}
