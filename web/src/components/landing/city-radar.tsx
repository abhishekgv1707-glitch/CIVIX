"use client";
import { useState } from "react";
const issues = [{name:"Road damage",detail:"Example: pothole on a neighborhood road",x:30,y:36},{name:"Waste",detail:"Example: missed waste collection",x:70,y:28},{name:"Street lighting",detail:"Example: nonfunctional streetlight",x:62,y:72}];
export default function CityRadar() {
 const [active,setActive]=useState(0);
 return <div className="radar-panel" id="explore"><div className="radar-label"><span>01 / CITY SIGNAL</span><span>DEMO MODE</span></div><div className="radar"><div className="radar-sweep" aria-hidden="true"/><div className="radar-cross" aria-hidden="true"/>{issues.map((issue,i)=><button key={issue.name} className="radar-point" style={{left:issue.x+"%",top:issue.y+"%"}} aria-label={issue.name} aria-pressed={active===i} onClick={()=>setActive(i)}>{String(i+1).padStart(2,"0")}</button>)}</div><div className="radar-readout" aria-live="polite"><strong>{issues[active].name}</strong><p>{issues[active].detail}</p></div><p className="radar-note">Illustrative signals · not live city data</p></div>;
}
