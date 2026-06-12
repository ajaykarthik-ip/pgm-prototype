"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { store, Building } from "@/lib/store";

export const ALL_PROPERTIES = "all";

interface PropertyCtx {
  propertyId: string; // "all" or a building id
  setPropertyId: (id: string) => void;
  buildings: Building[];
  /** The selected building, or null when "All properties". */
  building: Building | null;
  loading: boolean;
}

const Ctx = createContext<PropertyCtx>({
  propertyId: ALL_PROPERTIES,
  setPropertyId: () => {},
  buildings: [],
  building: null,
  loading: true,
});

export function PropertyProvider({ children }: { children: React.ReactNode }) {
  const [propertyId, setPropertyIdState] = useState<string>(ALL_PROPERTIES);
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem("sl-property") : null;
    if (saved) setPropertyIdState(saved);
    store.getBuildings().then((b) => {
      setBuildings(b);
      if (saved && saved !== ALL_PROPERTIES && !b.some((x) => x.id === saved)) {
        setPropertyIdState(ALL_PROPERTIES);
      }
    }).finally(() => setLoading(false));
  }, []);

  const setPropertyId = (id: string) => {
    setPropertyIdState(id);
    localStorage.setItem("sl-property", id);
  };

  const value = useMemo<PropertyCtx>(() => ({
    propertyId,
    setPropertyId,
    buildings,
    building: buildings.find((b) => b.id === propertyId) ?? null,
    loading,
  }), [propertyId, buildings, loading]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useProperty = () => useContext(Ctx);

/** Filter any list of {buildingId} records down to the selected property. */
export function byProperty<T extends { buildingId: string }>(list: T[], propertyId: string): T[] {
  return propertyId === ALL_PROPERTIES ? list : list.filter((x) => x.buildingId === propertyId);
}
