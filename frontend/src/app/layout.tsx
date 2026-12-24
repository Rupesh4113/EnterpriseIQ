import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "EnterpriseIQ – Autonomous Business Intelligence Agent",
  description: "Multi-agent enterprise BI platform for Supply Chain, Finance, HR, Customer, and Executive Decision Intelligence.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
