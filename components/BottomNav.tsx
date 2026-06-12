"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HomeIcon, DoorIcon, UsersIcon, WalletIcon, MoreIcon,
  BuildingIcon, LayersIcon, ImageIcon, ChartIcon, SettingsIcon, XIcon,
} from "@/components/icons";

const TABS = [
  { href: "/", label: "Home", Icon: HomeIcon },
  { href: "/rooms", label: "Rooms", Icon: DoorIcon },
  { href: "/tenants", label: "Tenants", Icon: UsersIcon },
  { href: "/rent", label: "Rent", Icon: WalletIcon },
];

const MORE_ITEMS = [
  { href: "/buildings", label: "Properties", Icon: BuildingIcon, desc: "Buildings & addresses" },
  { href: "/floors", label: "Floors", Icon: LayersIcon, desc: "Floor-wise occupancy" },
  { href: "/gallery", label: "Gallery", Icon: ImageIcon, desc: "Room interior photos" },
  { href: "/reports", label: "Reports", Icon: ChartIcon, desc: "Trends & comparisons" },
  { href: "/settings", label: "Settings", Icon: SettingsIcon, desc: "Workspace preferences" },
];

export default function BottomNav() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const moreActive = MORE_ITEMS.some((m) => pathname.startsWith(m.href));

  return (
    <>
      {/* More sheet */}
      {moreOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40 fade-in" onClick={() => setMoreOpen(false)} />
          <div className="absolute bottom-0 left-0 right-0 bg-[var(--color-surface)] rounded-t-3xl shadow-[var(--shadow-pop)] pb-[calc(env(safe-area-inset-bottom)+84px)] rise">
            <div className="flex items-center justify-between px-5 pt-5 pb-2">
              <div className="text-[15px] font-semibold text-[var(--color-ink)]">More</div>
              <button onClick={() => setMoreOpen(false)} aria-label="Close" className="w-8 h-8 rounded-full bg-[var(--color-line-2)] flex items-center justify-center text-[var(--color-ink-3)] tap">
                <XIcon size={15} />
              </button>
            </div>
            <div className="px-3 pb-3">
              {MORE_ITEMS.map(({ href, label, Icon, desc }) => {
                const active = pathname.startsWith(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMoreOpen(false)}
                    className={`flex items-center gap-3.5 px-3 py-3 rounded-2xl tap ${active ? "bg-[var(--color-accent-soft)]" : "hover:bg-[var(--color-line-2)]"}`}
                  >
                    <span className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${active ? "bg-[var(--color-accent)] text-white" : "bg-[var(--color-line-2)] text-[var(--color-ink-3)]"}`}>
                      <Icon size={18} />
                    </span>
                    <span>
                      <span className={`block text-[14px] font-semibold ${active ? "text-[var(--color-accent-deep)]" : "text-[var(--color-ink)]"}`}>{label}</span>
                      <span className="block text-[12px] text-[var(--color-ink-3)]">{desc}</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--color-surface)]/95 backdrop-blur-xl border-t border-[var(--color-line)]">
        <div className="flex pb-[env(safe-area-inset-bottom)]">
          {TABS.map(({ href, label, Icon }) => {
            const active = pathname === href || (href !== "/" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={`flex-1 flex flex-col items-center justify-center pt-2.5 pb-2 gap-1 tap ${active ? "text-[var(--color-accent-deep)]" : "text-[var(--color-ink-4)]"}`}
              >
                <Icon size={21} strokeWidth={active ? 2.2 : 1.7} />
                <span className={`text-[10px] tracking-tight ${active ? "font-semibold" : "font-medium"}`}>{label}</span>
              </Link>
            );
          })}
          <button
            onClick={() => setMoreOpen(true)}
            className={`flex-1 flex flex-col items-center justify-center pt-2.5 pb-2 gap-1 tap ${moreActive ? "text-[var(--color-accent-deep)]" : "text-[var(--color-ink-4)]"}`}
          >
            <MoreIcon size={21} />
            <span className={`text-[10px] tracking-tight ${moreActive ? "font-semibold" : "font-medium"}`}>More</span>
          </button>
        </div>
      </nav>
    </>
  );
}
