"use client";
import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import BottomNav from "@/components/BottomNav";
import { PropertyProvider } from "@/components/PropertyContext";
import { ToastProvider } from "@/components/Toast";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setCollapsed(localStorage.getItem("sl-sidebar") === "collapsed");
    setMounted(true);
  }, []);

  const toggle = () => {
    setCollapsed((c) => {
      localStorage.setItem("sl-sidebar", c ? "open" : "collapsed");
      return !c;
    });
  };

  return (
    <PropertyProvider>
      <ToastProvider>
        <Sidebar collapsed={collapsed} onToggle={toggle} />
        <div className={`min-h-screen flex flex-col transition-[padding] duration-200 ${mounted ? (collapsed ? "lg:pl-[76px]" : "lg:pl-[252px]") : "lg:pl-[252px]"}`}>
          <Topbar />
          <main className="flex-1 w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 pb-28 lg:pb-12">
            {children}
          </main>
        </div>
        <BottomNav />
      </ToastProvider>
    </PropertyProvider>
  );
}
