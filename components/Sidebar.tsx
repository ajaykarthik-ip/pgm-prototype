"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HomeIcon, BuildingIcon, LayersIcon, DoorIcon, UsersIcon, WalletIcon,
  ImageIcon, ChartIcon, SettingsIcon, PanelLeftIcon, LogoMark,
} from "@/components/icons";

const GROUPS: Array<{ label?: string; items: Array<{ href: string; label: string; Icon: typeof HomeIcon }> }> = [
  {
    items: [{ href: "/", label: "Dashboard", Icon: HomeIcon }],
  },
  {
    label: "Manage",
    items: [
      { href: "/buildings", label: "Properties", Icon: BuildingIcon },
      { href: "/floors", label: "Floors", Icon: LayersIcon },
      { href: "/rooms", label: "Rooms", Icon: DoorIcon },
      { href: "/tenants", label: "Tenants", Icon: UsersIcon },
    ],
  },
  {
    label: "Finance",
    items: [
      { href: "/rent", label: "Rent Management", Icon: WalletIcon },
      { href: "/reports", label: "Reports", Icon: ChartIcon },
    ],
  },
  {
    label: "Workspace",
    items: [
      { href: "/gallery", label: "Gallery", Icon: ImageIcon },
      { href: "/settings", label: "Settings", Icon: SettingsIcon },
    ],
  },
];

export default function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const pathname = usePathname();

  return (
    <aside
      className={`hidden lg:flex flex-col fixed inset-y-0 left-0 z-50 bg-[var(--color-side)] text-[var(--color-side-ink)] transition-[width] duration-200 ${collapsed ? "w-[76px]" : "w-[252px]"}`}
    >
      {/* Brand */}
      <div className={`flex items-center gap-3 h-16 flex-shrink-0 ${collapsed ? "justify-center px-0" : "px-5"}`}>
        <LogoMark size={30} />
        {!collapsed && (
          <div className="leading-tight">
            <div className="font-semibold text-[15px] tracking-tight">Stayledger</div>
            <div className="text-[10.5px] text-[var(--color-side-ink-2)] tracking-[0.08em] uppercase">PG &amp; Hostel Suite</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {GROUPS.map((g, gi) => (
          <div key={gi} className="mt-2">
            {g.label && !collapsed && (
              <div className="px-3 pt-4 pb-1.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-[var(--color-side-ink-2)]">
                {g.label}
              </div>
            )}
            {g.label && collapsed && <div className="mx-3 my-3 border-t border-white/8" />}
            <div className="flex flex-col gap-0.5">
              {g.items.map(({ href, label, Icon }) => {
                const active = pathname === href || (href !== "/" && pathname.startsWith(href));
                return (
                  <Link
                    key={href}
                    href={href}
                    title={collapsed ? label : undefined}
                    className={`relative flex items-center gap-3 rounded-[10px] h-10 text-[13.5px] font-medium tap ${
                      collapsed ? "justify-center px-0" : "px-3"
                    } ${
                      active
                        ? "bg-white/[0.09] text-white"
                        : "text-[var(--color-side-ink-2)] hover:text-[var(--color-side-ink)] hover:bg-white/[0.05]"
                    }`}
                  >
                    {active && <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-[#4ade80]" />}
                    <Icon size={18} strokeWidth={active ? 2 : 1.7} className="flex-shrink-0" />
                    {!collapsed && <span className="truncate">{label}</span>}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer: demo badge + collapse */}
      <div className={`flex-shrink-0 border-t border-white/8 p-3 flex flex-col gap-2 ${collapsed ? "items-center" : ""}`}>
        {!collapsed && (
          <div className="rounded-[10px] bg-white/[0.05] px-3 py-2.5">
            <div className="text-[11px] font-semibold text-[#4ade80] tracking-wide uppercase">Demo workspace</div>
            <div className="text-[11.5px] text-[var(--color-side-ink-2)] mt-0.5 leading-snug">Sample data · changes reset on refresh</div>
          </div>
        )}
        <button
          onClick={onToggle}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={`flex items-center gap-2.5 h-9 rounded-[10px] text-[12.5px] font-medium text-[var(--color-side-ink-2)] hover:text-white hover:bg-white/[0.06] tap ${collapsed ? "w-10 justify-center" : "px-3 w-full"}`}
        >
          <PanelLeftIcon size={16} />
          {!collapsed && "Collapse"}
        </button>
      </div>
    </aside>
  );
}
