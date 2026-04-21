import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { CheckCircle2, AlertTriangle, Info } from "lucide-react";
import { cx } from "../utils";

type ToastKind = "success" | "error" | "info";
type ToastItem = { id: number; kind: ToastKind; message: string };

type ToastContextValue = {
  show: (message: string, kind?: ToastKind) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const show = useCallback((message: string, kind: ToastKind = "success") => {
    const id = Date.now() + Math.random();
    setItems((prev) => [...prev, { id, kind, message }]);
    setTimeout(() => {
      setItems((prev) => prev.filter((t) => t.id !== id));
    }, 2200);
  }, []);

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <div className="pointer-events-none fixed bottom-6 left-1/2 z-[100] -translate-x-1/2 flex flex-col items-center gap-2">
        {items.map((t) => (
          <ToastCard key={t.id} item={t} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastCard({ item }: { item: ToastItem }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const r = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(r);
  }, []);
  const Icon =
    item.kind === "success" ? CheckCircle2 : item.kind === "error" ? AlertTriangle : Info;
  return (
    <div
      className={cx(
        "pointer-events-auto flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm shadow-lg transition-all",
        "backdrop-blur-md",
        item.kind === "success" && "bg-emerald-500/10 border-emerald-500/30 text-emerald-200",
        item.kind === "error" && "bg-rose-500/10 border-rose-500/30 text-rose-200",
        item.kind === "info" && "bg-white/5 border-white/10 text-slate-200",
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
      )}
      role="status"
    >
      <Icon size={16} />
      <span>{item.message}</span>
    </div>
  );
}
