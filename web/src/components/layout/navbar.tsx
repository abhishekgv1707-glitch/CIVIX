import Link from "next/link";
import Wordmark from "@/components/brand/wordmark";
export default function Navbar() {
  return <header className="civix-nav"><Wordmark/><nav aria-label="Main navigation"><a href="#explore">Explore</a><a href="#mission">Mission</a></nav><Link className="nav-action" href="/report">Report ↗</Link></header>;
}
