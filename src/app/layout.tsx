import type { Metadata } from "next";
import Script from "next/script";
import Link from "next/link";
import { Header } from "../components/layout";
import "./globals.css";

export const metadata:Metadata={title:{default:"BREAKCHAIN AI — Before you pay",template:"%s · BREAKCHAIN AI"},description:"Recognize digital arrest scams, verify suspicious claims and take safe action before you pay."};
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="en" suppressHydrationWarning><body>
  <Script id="theme" strategy="beforeInteractive">{`try { const theme = localStorage.getItem("breakchain-theme"); if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme; } catch {}`}</Script>
  <a className="skip" href="#main">Skip to content</a><Header/>
  <main id="main">{children}</main>
  <footer><div className="shell footer-inner"><strong>BREAKCHAIN AI</strong><div className="actions"><Link href="/resources">Official resources</Link><Link href="/resources#privacy">Privacy</Link><Link href="/resources#limitations">AI limitations</Link></div></div></footer>
 </body></html>;
}
