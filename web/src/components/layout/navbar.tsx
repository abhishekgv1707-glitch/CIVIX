import Link from "next/link";
import CitizenMenu from "@/components/citizen/menu";
import Wordmark from "@/components/brand/wordmark";
export default function Navbar() {
  return <header className="civix-nav"><Wordmark/><nav aria-label="Main navigation"><Link href="/#issue-types">Explore</Link><Link href="/#mission">Mission</Link><Link href="/city-map">Nearby Issues</Link></nav><div className="flex items-center gap-2"><Link className="nav-action" href="/report">Report ↗</Link><CitizenMenu/></div></header>;
}
