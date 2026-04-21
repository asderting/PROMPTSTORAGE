import { ImageIcon, Pencil, Trash2, Copy } from "lucide-react";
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

export function SceneListRow({
  scene,
  selected,
  onSelect,
  onEdit,
  onDelete,
  onDuplicate,
}: Props) {
  const { date, time } = formatDateTime(scene.createdAt);
  return (
    <div
      onClick={onSelect}
      className={cx(
        "cursor-pointer flex items-center gap-3 rounded-xl border px-3 py-2 transition",
        selected
          ? "border-accent bg-accent/5"
          : "border-white/5 bg-ink-850/70 hover:border-white/10 hover:bg-ink-800/80"
      )}
    >
      <div className="h-12 w-16 rounded-md bg-ink-800 overflow-hidden shrink-0 grid place-items-center text-slate-600">
        {scene.previewImage ? (
          <img
            src={scene.previewImage}
            alt={scene.title}
            className="h-full w-full object-cover"
            draggable={false}
          />
        ) : (
          <ImageIcon size={18} />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-slate-100 truncate">{scene.title}</h3>
          {scene.character && <span className="chip-primary">{scene.character}</span>}
          {scene.tags.slice(0, 2).map((t) => (
            <span key={t} className="chip-muted">
              {t}
            </span>
          ))}
        </div>
        <div className="mt-1 text-[11px] text-slate-500">
          {date} {time} · {scene.poses.length} pose{scene.poses.length === 1 ? "" : "s"}
        </div>
      </div>
      <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn" title="Duplicate" onClick={onDuplicate}>
          <Copy size={15} />
        </button>
        <button className="icon-btn" title="Edit" onClick={onEdit}>
          <Pencil size={15} />
        </button>
        <button className="icon-btn" title="Delete" onClick={onDelete}>
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
}
