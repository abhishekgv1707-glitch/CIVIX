import Navbar from "@/components/layout/navbar";
import Hero from "@/components/landing/hero";
import Ticker from "@/components/landing/ticker";
export default function Home() {
 return <><a className="skip-link" href="#main">Skip to content</a><Navbar/><main id="main"><Hero/><Ticker/><section className="mission" id="mission"><p className="eyebrow">02 / THE MISSION</p><h2>DON’T JUST LIVE IN IT.<br/>CHANGE IT.</h2><p>CIVIX is a civic reporting prototype designed to connect everyday observations with accountable local action.</p><a href="#explore">Explore example issues ↗</a></section></main><footer className="civix-footer">CIVIX / Civic reporting prototype <span>Built for better cities.</span></footer></>;
}
