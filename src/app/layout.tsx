import "./globals.css";
import { Bricolage_Grotesque } from "next/font/google";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
const font = Bricolage_Grotesque({ subsets: ["latin"] });
export const metadata = { title: "Uni Portal" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${font.className} flex min-h-screen flex-col`}>
        <Navbar />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-8 sm:py-8">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
