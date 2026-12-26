import Link from "next/link";
import Navbar from "@/components/layout/navbar";
import Hero from "@/components/landing/hero";
import Ticker from "@/components/landing/ticker";
export default function Home() {
 return <><a className="skip-link" href="#main">Skip to content</a><Navbar/><main id="main"><Hero/><Ticker/><section className="mission" id="mission"><p className="eyebrow">02 / THE MISSION</p><h2>DON’T JUST LIVE IN IT.<br/>CHANGE IT.</h2><p>CIVIX is a civic reporting prototype designed to connect everyday observations with accountable local action.</p><a href="#explore">Explore example issues ↗</a></section><section className="mx-auto max-w-6xl px-5 py-12"><p className="eyebrow">03 / NEARBY ISSUES</p><h2 className="mt-3 text-3xl font-bold">See your city differently.</h2><p className="mt-3 text-neutral-300">Explore the street map and complaints saved on this device.</p><Link href="/city-map" className="mt-5 inline-flex min-h-12 items-center rounded-xl bg-[#F3FF63] px-5 font-bold text-black">Explore the Map ↗</Link></section></main><footer className="civix-footer">CIVIX / Civic reporting prototype <span>Built for better cities.</span></footer></>;
}
