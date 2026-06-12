"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useProperty, ALL_PROPERTIES } from "@/components/PropertyContext";
import { BellIcon, BuildingIcon, CheckIcon, ChevronDownIcon, LogoMark, SearchIcon } from "@/components/icons";

const SECTION_TITLES: Array<[string, string]> = [
  ["/buildings", "Properties"],
  ["/floors", "Floors"],
  ["/rooms", "Rooms"],
  ["/tenants", "Tenants"],
  ["/rent", "Rent Management"],
  ["/gallery", "Gallery"],
  ["/reports", "Reports"],
  ["/settings", "Settings"],
];

function sectionTitle(pathname: string): string {
  for (const [prefix, title] of SECTION_TITLES) {
    if (pathname.startsWith(prefix)) return title;
  }
  return "Dashboard";
}

export function PropertySwitcher({ compact = false }: { compact?: boolean }) {
  const { propertyId, setPropertyId, buildings, building } = useProperty();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const label = building ? building.name : "All properties";

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 h-9 pl-2.5 pr-2 rounded-[10px] border border-[var(--color-line)] bg-[var(--color-surface)] hover:bg-[var(--color-line-2)] tap focus-ring max-w-[180px] sm:max-w-[240px]"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="w-5.5 h-5.5 rounded-[7px] bg-[var(--color-accent-soft)] text-[var(--color-accent)] flex items-center justify-center flex-shrink-0">
          <BuildingIcon size={13} strokeWidth={2} />
        </span>
        <span className={`font-semibold text-[13px] text-[var(--color-ink)] truncate ${compact ? "hidden xs:block" : ""}`}>{label}</span>
        <ChevronDownIcon size={14} className={`text-[var(--color-ink-4)] flex-shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute left-0 top-11 z-50 w-64 card !rounded-xl shadow-[var(--shadow-pop)] py-1.5 fade-in" role="listbox">
          <div className="px-3.5 pt-2 pb-1.5 text-[10.5px] font-semibold tracking-[0.1em] uppercase text-[var(--color-ink-4)]">
            Switch property
          </div>
          {[{ id: ALL_PROPERTIES, name: "All properties", address: `${buildings.length} properties · portfolio view` }, ...buildings].map((b) => {
            const selected = propertyId === b.id;
            return (
              <button
                key={b.id}
                role="option"
                aria-selected={selected}
                onClick={() => { setPropertyId(b.id); setOpen(false); }}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 text-left hover:bg-[var(--color-line-2)] tap ${selected ? "bg-[var(--color-accent-soft)]/60" : ""}`}
              >
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-semibold text-[var(--color-ink)] truncate">{b.name}</div>
                  <div className="text-[11.5px] text-[var(--color-ink-3)] truncate">{"address" in b ? b.address : ""}</div>
                </div>
                {selected && <CheckIcon size={15} strokeWidth={2.5} className="text-[var(--color-accent)] flex-shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function Topbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 bg-[var(--color-bg)]/85 backdrop-blur-md border-b border-[var(--color-line)]">
      <div className="flex items-center gap-3 h-16 px-4 sm:px-6 lg:px-8">
        {/* Mobile brand */}
        <div className="lg:hidden flex items-center gap-2 mr-1">
          <LogoMark size={28} />
        </div>

        {/* Section title (desktop) */}
        <div className="hidden lg:block text-[14px] font-semibold text-[var(--color-ink)] mr-2 min-w-[110px]">
          {sectionTitle(pathname)}
        </div>

        <PropertySwitcher compact />

        <div className="flex-1" />

        {/* Search (visual affordance for the demo) */}
        <div className="hidden md:flex items-center gap-2 h-9 w-56 px-3 rounded-[10px] border border-[var(--color-line)] bg-[var(--color-surface)] text-[var(--color-ink-4)]">
          <SearchIcon size={15} />
          <span className="text-[13px] flex-1">Search…</span>
          <kbd className="text-[10px] font-semibold border border-[var(--color-line)] rounded px-1.5 py-0.5 bg-[var(--color-line-2)] text-[var(--color-ink-3)]">⌘K</kbd>
        </div>

        <button aria-label="Notifications" className="relative w-9 h-9 rounded-[10px] border border-[var(--color-line)] bg-[var(--color-surface)] hover:bg-[var(--color-line-2)] flex items-center justify-center text-[var(--color-ink-3)] tap focus-ring">
          <BellIcon size={17} />
          <span className="absolute top-2 right-2.5 w-1.5 h-1.5 rounded-full bg-[var(--color-danger)] ring-2 ring-[var(--color-surface)]" />
        </button>

        {/* Owner chip */}
        <div className="flex items-center gap-2.5 pl-1">
          <div className="w-9 h-9 rounded-full bg-[var(--color-accent)] text-white flex items-center justify-center text-[12px] font-bold tracking-tight">
            AK
          </div>
          <div className="hidden xl:block leading-tight">
            <div className="text-[13px] font-semibold text-[var(--color-ink)]">Anil Kumar</div>
            <div className="text-[11px] text-[var(--color-ink-3)]">Owner</div>
          </div>
        </div>
      </div>
    </header>
  );
}
