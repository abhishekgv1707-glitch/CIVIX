import Link from "next/link";
import CityRadar from "./city-radar";
export default function Hero() {
 return <section className="civix-hero"><div className="hero-copy"><p className="eyebrow"><span/> THE CITY IS A SHARED RESPONSIBILITY</p><h1>YOUR CITY.<br/><em>YOUR MOVE.</em></h1><p className="hero-description">The streets we walk. The places we share. A better city begins with the people who notice what needs to change.</p><Link className="primary-action" href="/report">Report an issue <span>↗</span></Link><Link href="/city-map" className="mt-3 flex min-h-12 w-fit items-center gap-2 rounded-xl border border-neutral-500 px-4 font-semibold text-[#F5F2E9]">Explore City Pulse map ↗</Link><p className="hero-index">01 — SEE IT. REPORT IT. CHANGE IT.</p></div><CityRadar/></section>;
}
