import type { Metadata } from "next";
import { Inter, Space_Grotesk, Geist_Mono } from "next/font/google";
import "./globals.css";
const geistSans = Inter({variable:"--font-geist-sans",subsets:["latin"]});
const display = Space_Grotesk({variable:"--font-display",subsets:["latin"]});
const geistMono = Geist_Mono({variable:"--font-geist-mono",subsets:["latin"]});
export const metadata: Metadata = {title:"CIVIX — Your city. Your move.",description:"A civic reporting prototype for better cities.",icons:{icon:"/civix.svg"}};
export default function RootLayout({children}: LayoutProps<"/">) {
 return <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${display.variable} h-full antialiased`}><body className="min-h-full">{children}</body></html>;
}
