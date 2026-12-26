import "./globals.css";
import { Bricolage_Grotesque } from "next/font/google";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
const font = Bricolage_Grotesque({ subsets: ["latin"] });
export const metadata = { title: "Uni Portal" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={font.className}>
        <Navbar />
        <main className="mx-auto max-w-7xl p-4 sm:p-8">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
