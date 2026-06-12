// Shared stroke icon set — 24px viewBox, consistent 1.8 stroke weight.
import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number; strokeWidth?: number };

function I({ size = 18, strokeWidth = 1.8, children, ...rest }: IconProps) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"
      {...rest}
    >
      {children}
    </svg>
  );
}

export const HomeIcon = (p: IconProps) => (
  <I {...p}><path d="M3 10.5L12 3l9 7.5" /><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" /></I>
);

export const BuildingIcon = (p: IconProps) => (
  <I {...p}><rect x="3" y="5" width="11" height="16" rx="1.5" /><path d="M14 9h4a1 1 0 0 1 1 1v11H14" /><line x1="7" y1="9" x2="9" y2="9" /><line x1="7" y1="12" x2="9" y2="12" /><line x1="7" y1="15" x2="9" y2="15" /></I>
);

export const LayersIcon = (p: IconProps) => (
  <I {...p}><path d="M12 3 2.5 8 12 13l9.5-5L12 3Z" /><path d="m2.5 12.5 9.5 5 9.5-5" /><path d="m2.5 17 9.5 5 9.5-5" /></I>
);

export const DoorIcon = (p: IconProps) => (
  <I {...p}><path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16" /><line x1="2.5" y1="21" x2="21.5" y2="21" /><circle cx="14.5" cy="12.5" r="0.6" fill="currentColor" /></I>
);

export const BedIcon = (p: IconProps) => (
  <I {...p}><path d="M2.5 18v-6.5A2.5 2.5 0 0 1 5 9h14a2.5 2.5 0 0 1 2.5 2.5V18" /><path d="M2.5 18v2M21.5 18v2M2.5 15h19" /><path d="M5.5 9V7a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v2" /></I>
);

export const UsersIcon = (p: IconProps) => (
  <I {...p}><circle cx="9" cy="8" r="3.5" /><path d="M3 20v-1a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v1" /><path d="M16 4.5a3.5 3.5 0 0 1 0 7" /><path d="M17 14h1a5 5 0 0 1 5 5v1" /></I>
);

export const RupeeIcon = (p: IconProps) => (
  <I {...p}><path d="M6 3h12M6 8h12M14.5 21 6 13h3.5a4.5 4.5 0 0 0 0-9" /></I>
);

export const WalletIcon = (p: IconProps) => (
  <I {...p}><rect x="2.5" y="6" width="19" height="13" rx="2" /><path d="M16 12.5h3" /><path d="M18 6V4.5a1.5 1.5 0 0 0-1.5-1.5h-10" /></I>
);

export const ImageIcon = (p: IconProps) => (
  <I {...p}><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" /></I>
);

export const ChartIcon = (p: IconProps) => (
  <I {...p}><path d="M3 3v18h18" /><rect x="7" y="12" width="3" height="6" rx="0.75" /><rect x="12" y="8" width="3" height="10" rx="0.75" /><rect x="17" y="5" width="3" height="13" rx="0.75" /></I>
);

export const SettingsIcon = (p: IconProps) => (
  <I {...p}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" /></I>
);

export const SearchIcon = (p: IconProps) => (
  <I {...p}><circle cx="11" cy="11" r="7" /><line x1="20" y1="20" x2="16.65" y2="16.65" /></I>
);

export const BellIcon = (p: IconProps) => (
  <I {...p}><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></I>
);

export const PlusIcon = (p: IconProps) => (
  <I {...p}><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></I>
);

export const ChevronDownIcon = (p: IconProps) => (
  <I {...p}><polyline points="6 9 12 15 18 9" /></I>
);

export const ChevronRightIcon = (p: IconProps) => (
  <I {...p}><polyline points="9 18 15 12 9 6" /></I>
);

export const ChevronLeftIcon = (p: IconProps) => (
  <I {...p}><polyline points="15 18 9 12 15 6" /></I>
);

export const XIcon = (p: IconProps) => (
  <I {...p}><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></I>
);

export const CheckIcon = (p: IconProps) => (
  <I {...p}><polyline points="20 6 9 17 4 12" /></I>
);

export const PhoneIcon = (p: IconProps) => (
  <I {...p}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></I>
);

export const EditIcon = (p: IconProps) => (
  <I {...p}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></I>
);

export const TrashIcon = (p: IconProps) => (
  <I {...p}><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></I>
);

export const GridIcon = (p: IconProps) => (
  <I {...p}><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></I>
);

export const ListIcon = (p: IconProps) => (
  <I {...p}><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></I>
);

export const FilterIcon = (p: IconProps) => (
  <I {...p}><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" /></I>
);

export const CalendarIcon = (p: IconProps) => (
  <I {...p}><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></I>
);

export const ArrowUpRightIcon = (p: IconProps) => (
  <I {...p}><line x1="7" y1="17" x2="17" y2="7" /><polyline points="7 7 17 7 17 17" /></I>
);

export const ArrowDownRightIcon = (p: IconProps) => (
  <I {...p}><line x1="7" y1="7" x2="17" y2="17" /><polyline points="17 7 17 17 7 17" /></I>
);

export const WhatsAppIcon = ({ size = 14, ...rest }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" {...rest}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

export const MenuIcon = (p: IconProps) => (
  <I {...p}><line x1="4" y1="7" x2="20" y2="7" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="17" x2="20" y2="17" /></I>
);

export const MoreIcon = (p: IconProps) => (
  <I {...p}><circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" /><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none" /></I>
);

export const PanelLeftIcon = (p: IconProps) => (
  <I {...p}><rect x="3" y="4" width="18" height="16" rx="2" /><line x1="9.5" y1="4" x2="9.5" y2="20" /></I>
);

export const LogoMark = ({ size = 28 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden>
    <rect width="32" height="32" rx="8" fill="var(--color-accent)" />
    <path d="M8 22v-8.5A1.5 1.5 0 0 1 9.5 12H17a4 4 0 0 1 4 4v0" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    <path d="M8 19h16v3" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="11.5" cy="14.5" r="1.75" fill="#fff" />
  </svg>
);
