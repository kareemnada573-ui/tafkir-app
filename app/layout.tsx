 import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "العلاج بالتفكير - منهج تغيير" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="ar" dir="rtl"><body className="bg-[#F7F3EB] text-slate-900 antialiased">{children}</body></html>);
}
