"use client";
import { useEffect, useMemo, useState } from "react";
import SafeImg from "@/components/SafeImg";
import Lightbox, { LightboxImage } from "@/components/Lightbox";
import { useProperty, byProperty } from "@/components/PropertyContext";
import {
  EmptyState, LinkButton, PageHeader, SectionHeader, Segmented, SkeletonGrid,
} from "@/components/ui";
import { ImageIcon } from "@/components/icons";
import { store, Room, sharingLabel } from "@/lib/store";

type SharingFilter = "all" | "1" | "2" | "3" | "4" | "5";

const SHARING_OPTIONS: Array<{ value: SharingFilter; label: React.ReactNode }> = [
  { value: "all", label: "All" },
  { value: "1", label: "1 Sharing" },
  { value: "2", label: "2 Sharing" },
  { value: "3", label: "3 Sharing" },
  { value: "4", label: "4 Sharing" },
  { value: "5", label: "5 Sharing" },
];

export default function GalleryPage() {
  const { propertyId, buildings } = useProperty();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [sharing, setSharing] = useState<SharingFilter>("all");
  const [floorFilter, setFloorFilter] = useState("all");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    store.getRooms()
      .then(setRooms)
      .finally(() => setLoading(false));
  }, []);

  const bldName = useMemo(() => new Map(buildings.map((b) => [b.id, b.name])), [buildings]);

  const propertyRooms = useMemo(() => byProperty(rooms, propertyId), [rooms, propertyId]);

  const floorOptions = useMemo(
    () => [...new Set(propertyRooms.map((r) => r.floor))].sort((a, b) => a - b),
    [propertyRooms]
  );

  const visibleRooms = useMemo(
    () =>
      propertyRooms
        .filter((r) => r.photos.length > 0)
        .filter((r) => sharing === "all" || r.capacity === Number(sharing))
        .filter((r) => floorFilter === "all" || r.floor === Number(floorFilter))
        .sort((a, b) =>
          a.buildingId === b.buildingId
            ? a.number.localeCompare(b.number, undefined, { numeric: true })
            : a.buildingId.localeCompare(b.buildingId)
        ),
    [propertyRooms, sharing, floorFilter]
  );

  // Flat photo list across the current filtered set (Lightbox navigates all of it),
  // plus each room's starting offset into that list.
  const { flatImages, offsets } = useMemo(() => {
    const flat: LightboxImage[] = [];
    const offs = new Map<string, number>();
    for (const r of visibleRooms) {
      offs.set(r.id, flat.length);
      for (const src of r.photos) {
        flat.push({
          src,
          title: `Room ${r.number} · ${bldName.get(r.buildingId) ?? ""}`,
          subtitle: sharingLabel(r),
        });
      }
    }
    return { flatImages: flat, offsets: offs };
  }, [visibleRooms, bldName]);

  const subtitle = loading
    ? "Loading photos…"
    : `${flatImages.length} ${flatImages.length === 1 ? "photo" : "photos"} across ${visibleRooms.length} ${visibleRooms.length === 1 ? "room" : "rooms"}`;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader className="rise" title="Gallery" subtitle={subtitle} />

      {/* Filters */}
      <div className="rise rise-1 flex flex-wrap items-center gap-3">
        <div className="max-w-full overflow-x-auto">
          <Segmented options={SHARING_OPTIONS} value={sharing} onChange={setSharing} />
        </div>
        <select
          value={floorFilter}
          onChange={(e) => setFloorFilter(e.target.value)}
          aria-label="Filter by floor"
          className="input h-9.5 w-auto"
        >
          <option value="all">All floors</option>
          {floorOptions.map((f) => (
            <option key={f} value={f}>Floor {f}</option>
          ))}
        </select>
      </div>

      {/* Content */}
      {loading ? (
        <SkeletonGrid count={8} height="h-36" className="rise rise-2" />
      ) : visibleRooms.length === 0 ? (
        <EmptyState
          className="rise rise-2"
          icon={<ImageIcon size={22} />}
          title="No photos uploaded"
          message="Interior photos added to rooms will appear here."
          action={<LinkButton href="/rooms" variant="secondary">Go to rooms</LinkButton>}
        />
      ) : (
        <div className="rise rise-2 flex flex-col gap-6">
          {visibleRooms.map((r) => {
            const offset = offsets.get(r.id) ?? 0;
            return (
              <section key={r.id} className="flex flex-col gap-3">
                <SectionHeader
                  title={`Room ${r.number}`}
                  hint={`· ${bldName.get(r.buildingId) ?? ""} · ${sharingLabel(r)}`}
                />
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
                  {r.photos.map((src, i) => (
                    <button
                      key={src + i}
                      onClick={() => setLightboxIndex(offset + i)}
                      aria-label={`View Room ${r.number} photo ${i + 1}`}
                      className="relative overflow-hidden rounded-xl group tap focus-ring"
                    >
                      <SafeImg
                        src={src}
                        alt={`Room ${r.number} photo ${i + 1}`}
                        className="h-36 w-full rounded-xl object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent px-2.5 pb-2 pt-8 text-left pointer-events-none">
                        <span className="text-[11px] font-medium text-white">
                          Room {r.number} · Photo {i + 1}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {lightboxIndex !== null && (
        <Lightbox
          images={flatImages}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
        />
      )}
    </div>
  );
}
