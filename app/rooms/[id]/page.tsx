"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Avatar from "@/components/Avatar";
import SafeImg from "@/components/SafeImg";
import Lightbox from "@/components/Lightbox";
import { useToast } from "@/components/Toast";
import {
  Button, EmptyState, LinkButton, RentBadge, RoomBadge, SectionHeader, StatCard,
} from "@/components/ui";
import { BedIcon, ChevronLeftIcon, DoorIcon, EditIcon, ImageIcon } from "@/components/icons";
import {
  store, Room, Tenant, Building,
  inr, rentStatus, roomStatus, sharingLabel,
} from "@/lib/store";

export default function RoomDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { toast } = useToast();

  const [room, setRoom] = useState<Room | null>(null);
  const [building, setBuilding] = useState<Building | null>(null);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    Promise.all([store.getRoom(id), store.getTenants()])
      .then(async ([r, t]) => {
        setRoom(r);
        setTenants(t.filter((x) => x.roomId === id).sort((a, b) => a.bed - b.bed));
        if (r) setBuilding(await store.getBuilding(r.buildingId));
      })
      .finally(() => setLoading(false));
  }, [id]);

  const gallery = useMemo(() => {
    if (!room) return [];
    return [room.photo, ...room.photos.filter((p) => p !== room.photo)];
  }, [room]);

  const handleDelete = async () => {
    if (!room || tenants.length > 0) return;
    setDeleting(true);
    await store.deleteRoom(room.id);
    toast(`Room ${room.number} deleted`);
    router.push("/rooms");
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="skeleton h-5 w-24" />
        <div className="skeleton h-56 lg:h-72 w-full !rounded-2xl" />
        <div className="skeleton h-10 w-64" />
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 lg:gap-4">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-28 w-full" />)}
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="flex flex-col gap-6">
        <EmptyState
          icon={<DoorIcon size={22} />}
          title="Room not found"
          message="This room may have been deleted, or the link is no longer valid."
          action={<LinkButton variant="secondary" href="/rooms"><ChevronLeftIcon size={15} /> Back to rooms</LinkButton>}
        />
      </div>
    );
  }

  const occ = tenants.length;
  const potential = room.capacity * room.rentPerBed;
  const current = tenants.reduce((s, t) => s + t.monthlyRent, 0);
  const lightboxTitle = `Room ${room.number} · ${building?.name ?? ""}`;

  return (
    <div className="flex flex-col gap-6">
      {/* Back link */}
      <div className="rise">
        <Link
          href="/rooms"
          className="inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--color-ink-3)] hover:text-[var(--color-ink)] tap"
        >
          <ChevronLeftIcon size={14} /> Rooms
        </Link>
      </div>

      {/* Hero gallery */}
      <div className="rise rise-1 flex flex-col gap-2">
        <button
          onClick={() => setLightboxIdx(0)}
          className="relative h-56 lg:h-72 w-full rounded-2xl overflow-hidden tap group text-left"
          aria-label="Open photo gallery"
        >
          <SafeImg
            src={gallery[0]}
            alt={`Room ${room.number}`}
            className="w-full h-full group-hover:scale-[1.02] transition-transform duration-500"
          />
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-sm text-white text-[11px] font-semibold">
            <ImageIcon size={12} /> {gallery.length} {gallery.length === 1 ? "photo" : "photos"}
          </span>
        </button>
        {gallery.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {gallery.map((src, i) => (
              <button
                key={src}
                onClick={() => setLightboxIdx(i)}
                className="h-16 w-24 flex-shrink-0 rounded-lg overflow-hidden tap opacity-90 hover:opacity-100"
                aria-label={`View photo ${i + 1}`}
              >
                <SafeImg src={src} alt={`Room ${room.number} photo ${i + 1}`} className="w-full h-full" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Header */}
      <div className="rise rise-2 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-display text-[26px] lg:text-[30px] leading-tight">Room {room.number}</h1>
            <RoomBadge status={roomStatus(room, tenants)} />
          </div>
          <p className="text-[13px] text-[var(--color-ink-3)] mt-1">
            {building ? `${building.name} · ` : ""}Floor {room.floor} · {sharingLabel(room)}
          </p>
        </div>
        <LinkButton variant="secondary" href={`/rooms/${room.id}/edit`}>
          <EditIcon size={14} /> Edit
        </LinkButton>
      </div>

      {/* Stats */}
      <div className="rise rise-3 grid grid-cols-2 xl:grid-cols-4 gap-3 lg:gap-4">
        <StatCard label="Monthly rent" value={inr(room.rentPerBed)} sub="per bed" />
        <StatCard
          label="Occupancy"
          value={`${occ}/${room.capacity}`}
          sub={`${occ === room.capacity ? "all" : occ} of ${room.capacity} ${room.capacity === 1 ? "bed" : "beds"} filled`}
          icon={<BedIcon size={15} />}
          tone="accent"
        />
        <StatCard
          label="Potential revenue"
          value={inr(potential)}
          sub={`current ${inr(current)}`}
        />
        <StatCard label="Floor" value={room.floor} sub={building?.name ?? "—"} />
      </div>

      {/* About */}
      <div className="rise rise-4 card p-5">
        <SectionHeader title="About this room" />
        {room.description && (
          <p className="text-[13.5px] text-[var(--color-ink-2)] leading-relaxed mt-3 max-w-2xl">
            {room.description}
          </p>
        )}
        <div className="flex flex-wrap gap-1.5 mt-4">
          {room.amenities.map((a) => (
            <span
              key={a}
              className="text-[11.5px] font-medium px-2.5 py-1 rounded-full bg-[var(--color-line-2)] text-[var(--color-ink-2)]"
            >
              {a}
            </span>
          ))}
        </div>
      </div>

      {/* Beds */}
      <div>
        <SectionHeader title="Beds" hint={`· ${occ} of ${room.capacity} occupied`} className="mb-3" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Array.from({ length: room.capacity }, (_, i) => i + 1).map((n) => {
            const t = tenants.find((x) => x.bed === n);
            if (!t) {
              return (
                <div
                  key={n}
                  className="rounded-[14px] border border-dashed border-[var(--color-line)] bg-[var(--color-surface-2)] p-4 flex items-center gap-3"
                >
                  <span className="w-10 h-10 rounded-full bg-[var(--color-line-2)] text-[var(--color-ink-4)] flex items-center justify-center flex-shrink-0">
                    <BedIcon size={16} />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13.5px] font-semibold text-[var(--color-ink-3)]">Bed {n} · Vacant</div>
                    <div className="text-[11.5px] text-[var(--color-ink-4)] tabular-nums">{inr(room.rentPerBed)}/mo when filled</div>
                  </div>
                  <LinkButton size="sm" variant="secondary" href={`/tenants/new?room=${room.id}&bed=${n}`}>
                    Assign tenant
                  </LinkButton>
                </div>
              );
            }
            return (
              <div key={n} className="card p-4 flex items-center gap-3">
                <Avatar name={t.name} src={t.photo} className="w-10 h-10 rounded-full" textClassName="text-[12px]" />
                <div className="flex-1 min-w-0">
                  <Link href={`/tenants/${t.id}`} className="block text-[13.5px] font-semibold truncate hover:underline">
                    {t.name}
                  </Link>
                  <div className="text-[11.5px] text-[var(--color-ink-3)] tabular-nums">
                    Bed {n} · {inr(t.monthlyRent)}/mo
                  </div>
                </div>
                <RentBadge status={rentStatus(t)} />
              </div>
            );
          })}
        </div>
      </div>

      {/* Danger zone */}
      <div className="card overflow-hidden">
        <div className="px-5 py-3 bg-[var(--color-danger-soft)]">
          <div className="text-[12px] font-semibold text-[var(--color-danger)]">Danger zone</div>
        </div>
        <div className="p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[13.5px] font-semibold text-[var(--color-ink)]">Delete this room</div>
            <div className="text-[12px] text-[var(--color-ink-3)] mt-0.5">
              {occ > 0
                ? `Cannot delete — ${occ} ${occ === 1 ? "tenant is" : "tenants are"} still assigned to this room. Move them out first.`
                : "Removes the room and its photos permanently. This cannot be undone."}
            </div>
          </div>
          {confirming ? (
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => setConfirming(false)}>Cancel</Button>
              <Button variant="danger" size="sm" onClick={handleDelete} disabled={occ > 0 || deleting}>
                {deleting ? "Deleting…" : "Yes, delete room"}
              </Button>
            </div>
          ) : (
            <Button variant="danger" size="sm" onClick={() => setConfirming(true)} disabled={occ > 0}>
              Delete room
            </Button>
          )}
        </div>
      </div>

      {/* Lightbox */}
      {lightboxIdx !== null && (
        <Lightbox
          images={gallery.map((src) => ({ src, title: lightboxTitle, subtitle: sharingLabel(room) }))}
          index={lightboxIdx}
          onClose={() => setLightboxIdx(null)}
          onNavigate={setLightboxIdx}
        />
      )}
    </div>
  );
}
