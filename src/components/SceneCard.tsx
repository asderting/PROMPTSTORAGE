import { useEffect, useRef, useState } from "react";
import { ImageIcon, MoreVertical, Copy, Pencil, Trash2, CheckCircle2 } from "lucide-react";
import type { Scene } from "../types";
import { cx, formatDateTime } from "../utils";

type Props = {
  scene: Scene;
  selected: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
};

export function SceneCard({ scene, selected, onSelect, onEdit, onDelete, onDuplicate }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { date, time } = formatDateTime(scene.createdAt);

  useEffect(() => {
    if (!menuOpen) return;
    const onDoc = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [menuOpen]);

  return (
    <button
      onClick={onSelect}
      className={cx(
        "group relative text-left rounded-xl overflow-hidden transition-all",
        "bg-ink-850/70 border",
        selected
          ? "border-accent shadow-[0_0_0_1px_rgba(124,92,255,0.6),0_10px_30px_-10px_rgba(124,92,255,0.35)]"
          : "border-white/5 hover:border-white/10 hover:bg-ink-800/80"
      )}
    >
      <div className="relative aspect-[4/3] w-full bg-ink-800 overflow-hidden">
        {scene.previewImage ? (
          <img
            src={scene.previewImage}
            alt={scene.title}
            className="h-full w-full object-cover"
            draggable={false}
          />
        ) : (
          <div className="h-full w-full grid place-items-center text-slate-600">
            <ImageIcon size={28} />
          </div>
        )}
        {selected && (
          <div className="absolute top-2 right-2 h-6 w-6 rounded-full bg-accent text-white grid place-items-center shadow-md">
            <CheckCircle2 size={16} />
          </div>
        )}
      </div>
      <div className="px-3 py-2.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-100 truncate">{scene.title}</h3>
          <div className="relative" ref={menuRef}>
            <span
              role="button"
              tabIndex={0}
              className="icon-btn"
              onClick={(e) => {
                e.stopPropagation();
                setMenuOpen((v) => !v);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  e.stopPropagation();
                  setMenuOpen((v) => !v);
                }
              }}
              aria-label="Scene options"
            >
              <MoreVertical size={16} />
            </span>
            {menuOpen && (
              <div
                className="absolute right-0 top-full mt-1 z-20 w-40 rounded-lg border border-white/10 bg-ink-800 shadow-xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <MenuAction
                  icon={Pencil}
                  label="Edit"
                  onClick={() => {
                    setMenuOpen(false);
                    onEdit();
                  }}
                />
                <MenuAction
                  icon={Copy}
                  label="Duplicate"
                  onClick={() => {
                    setMenuOpen(false);
                    onDuplicate();
                  }}
                />
                <MenuAction
                  icon={Trash2}
                  label="Delete"
                  danger
                  onClick={() => {
                    setMenuOpen(false);
                    onDelete();
                  }}
                />
              </div>
            )}
          </div>
        </div>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {scene.character && <span className="chip-primary">{scene.character}</span>}
          {scene.tags.slice(0, 2).map((t) => (
            <span key={t} className="chip-muted">
              {t}
            </span>
          ))}
        </div>
        <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-500">
          <span>{date}</span>
          <span>{time}</span>
        </div>
      </div>
    </button>
  );
}

function MenuAction({
  icon: Icon,
  label,
  onClick,
  danger,
}: {
  icon: React.ElementType;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={cx(
        "w-full flex items-center gap-2 px-3 py-2 text-sm text-left hover:bg-white/5",
        danger ? "text-rose-300 hover:text-rose-200" : "text-slate-200"
      )}
    >
      <Icon size={14} />
      {label}
    </button>
  );
}
