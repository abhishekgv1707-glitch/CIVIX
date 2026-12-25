"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import {LocateFixed,Camera,ArrowLeft} from "lucide-react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

export default function CityMap(){
 const host=useRef<HTMLDivElement>(null);
 const map=useRef<maplibregl.Map|null>(null);
 const marker=useRef<maplibregl.Marker|null>(null);
 const alive=useRef(false);
 const [ready,setReady]=useState(false);
 const [dark,setDark]=useState(false);
 const [locating,setLocating]=useState(false);
 const [notice,setNotice]=useState("Explore Bengaluru or locate yourself.");
 const [error,setError]=useState("");
 useEffect(()=>{
  alive.current=true;
  if(!host.current)return;
  let instance:maplibregl.Map;
  try{maplibregl.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs?v=6.23.1");instance=new maplibregl.Map({container:host.current,style:"https://tiles.openfreemap.org/styles/liberty",center:[77.5946,12.9716],zoom:11,attributionControl:{compact:true}});}
  catch{setError("Map could not start. Check WebGL support.");return;}
  map.current=instance;
  instance.addControl(new maplibregl.NavigationControl({showCompass:false}),"top-right");
  instance.on("load",()=>{setReady(true);setError("");});
  instance.on("error",()=>setError("Some map data could not load. Check your connection."));
  return()=>{alive.current=false;marker.current?.remove();marker.current=null;instance.remove();map.current=null;};
 },[]);
 function locate(){
  if(!navigator.geolocation){setNotice("Location is not supported on this device.");return;}
  setLocating(true);
  navigator.geolocation.getCurrentPosition(({coords})=>{
   if(!alive.current)return;
   setLocating(false);
   const instance=map.current;if(!instance)return;
   const point:[number,number]=[coords.longitude,coords.latitude];
   marker.current?.remove();
   marker.current=new maplibregl.Marker({color:"#2447FF"}).setLngLat(point).addTo(instance);
   instance.jumpTo({center:point,zoom:15});
   setNotice("Location found · accuracy approximately "+Math.round(coords.accuracy)+" m");
  },()=>{if(!alive.current)return;setLocating(false);setNotice("Location unavailable or denied. You can still explore the map.");},{enableHighAccuracy:true,timeout:15000,maximumAge:30000});
 }
 return <main className="mx-auto min-h-dvh max-w-6xl px-4 py-5 text-[#F5F2E9]">
 <header className="flex items-center justify-between gap-3"><Link href="/dashboard" className="flex min-h-12 items-center gap-2"><ArrowLeft size={20}/> CIVIX</Link><span className="text-xs text-[#F3FF63]">LOCAL DEMO</span></header>
 <h1 className="mt-3 text-4xl font-bold">City <span className="text-[#F3FF63]">Pulse.</span></h1>
 <p className="mt-2 text-sm text-neutral-300">Explore your surroundings. Street map · no live complaint data.</p>
 <div className="relative mt-5 overflow-hidden rounded-2xl border border-[#41454b] bg-[#1b1d20]">
 <div ref={host} aria-label="Interactive city map" className="h-[58dvh] min-h-[300px] w-full"/>
 {!ready&&!error&&<p role="status" className="pointer-events-none absolute left-3 top-3 rounded-lg bg-black p-3 text-sm">Loading map…</p>}
 <button type="button" disabled={!ready} aria-pressed={dark} onClick={()=>{const instance=map.current;if(!instance)return;instance.setStyle(dark?"https://tiles.openfreemap.org/styles/liberty":"https://tiles.openfreemap.org/styles/dark");setDark(!dark);}} className="absolute left-3 top-3 flex min-h-12 items-center rounded-xl border border-[#41454b] bg-[#171717] px-4 text-sm font-semibold text-[#F5F2E9] disabled:opacity-50">{dark?"Light map":"Dark map"}</button>
 <button type="button" onClick={locate} disabled={!ready||locating} aria-label="Locate me" className="absolute bottom-10 right-3 flex min-h-12 items-center gap-2 rounded-xl bg-[#F3FF63] px-3 font-semibold text-black disabled:opacity-50"><LocateFixed size={20}/>{locating?"Locating…":"Locate me"}</button>
 </div>
 {error&&<p role="alert" className="mt-3 text-sm text-orange-300">{error}</p>}
 <p role="status" className="mt-4 rounded-xl border border-[#41454b] p-4 text-sm">{notice}</p>
 <Link href="/report" className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#F3FF63] font-semibold text-black"><Camera size={20}/> Report an issue</Link>
 </main>;
}
