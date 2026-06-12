"use client";
import { createContext, useCallback, useContext, useRef, useState } from "react";
import { CheckIcon, XIcon } from "@/components/icons";

type ToastKind = "success" | "error";
interface Toast { id: number; kind: ToastKind; message: string; }

const Ctx = createContext<{ toast: (message: string, kind?: ToastKind) => void }>({ toast: () => {} });

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const idRef = useRef(0);

  const toast = useCallback((message: string, kind: ToastKind = "success") => {
    const id = ++idRef.current;
    setToasts((t) => [...t, { id, kind, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  return (
    <Ctx.Provider value={{ toast }}>
      {children}
      <div className="fixed z-[90] bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 lg:left-auto lg:translate-x-0 lg:right-6 flex flex-col items-center lg:items-end gap-2 pointer-events-none px-4">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className="toast-in pointer-events-auto flex items-center gap-2.5 rounded-xl px-4 py-3 shadow-[var(--shadow-pop)] border text-[13px] font-medium bg-[var(--color-ink)] text-white border-transparent"
          >
            <span className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${t.kind === "success" ? "bg-[var(--color-success)]" : "bg-[var(--color-danger)]"}`}>
              {t.kind === "success" ? <CheckIcon size={11} strokeWidth={3} /> : <XIcon size={11} strokeWidth={3} />}
            </span>
            {t.message}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export const useToast = () => useContext(Ctx);
