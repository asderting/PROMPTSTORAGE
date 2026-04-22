import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Calendar,
  Copy,
  Pencil,
  Plus,
  Trash2,
  Sparkles,
  Download,
  GripVertical,
  MoreVertical,
  FileText,
  ImageIcon,
  ImagePlus,
  X,
  Film,
  ClipboardPaste,
} from "lucide-react";
import type { Pose, Scene } from "../types";
import {
  buildMainPromptText,
  buildPoseText,
  copyText,
  cx,
  downloadJSON,
  formatDateTime,
  sanitizeFilename,
} from "../utils";
import { useToast } from "./Toast";

type Props = {
  scene: Scene;
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onDuplicateScene: () => void;
  onExportAll: () => void;
  onAddPose: () => void;
  onBulkImportPoses: () => void;
  onEditPose: (pose: Pose) => void;
  onDeletePose: (poseId: string) => void;
  onDuplicatePose: (poseId: string) => void;
  onReorderPoses: (orderedIds: string[]) => void;
  onAddTag: (tag: string) => void;
  onRemoveTag: (tag: string) => void;
  onGenerateVariations: (pose: Pose) => void;
};

export function SceneDetail(props: Props) {
  const {
    scene,
    onBack,
    onEdit,
    onDelete,
    onDuplicateScene,
    onExportAll,
    onAddPose,
    onBulkImportPoses,
    onEditPose,
    onDeletePose,
    onDuplicatePose,
    onReorderPoses,
    onAddTag,
    onRemoveTag,
    onGenerateVariations,
  } = props;

  const { date, time } = formatDateTime(scene.createdAt);
  const mainPromptText = useMemo(() => buildMainPromptText(scene), [scene]);
  const { show } = useToast();

  const [addingTag, setAddingTag] = useState(false);
  const [newTag, setNewTag] = useState("");

  const handleCopyMain = async () => {
    if (!mainPromptText.trim()) {
      show("Main prompt is empty", "error");
      return;
    }
    const ok = await copyText(mainPromptText);
    show(ok ? "Main prompt copied" : "Copy failed", ok ? "success" : "error");
  };

  const handleExportScene = () => {
    downloadJSON(`${sanitizeFilename(scene.title)}.json`, {
      version: 1 as const,
      exportedAt: new Date().toISOString(),
      scenes: [scene],
    });
    show("Scene exported");
  };

  const submitTag = () => {
    const t = newTag.trim();
    if (!t) {
      setAddingTag(false);
      return;
    }
    onAddTag(t);
    setNewTag("");
    setAddingTag(false);
  };

  return (
    <div className="flex h-full flex-col min-w-0">
      <div className="flex items-center justify-between px-6 pt-6 pb-3">
        <button onClick={onBack} className="btn-ghost -ml-2">
          <ArrowLeft size={16} />
          Back to Scenes
        </button>
        <div className="flex items-center gap-2">
          <button className="btn-outline" onClick={onEdit}>
            <Pencil size={15} />
            Edit Scene
          </button>
          <button
            className="btn-outline text-rose-300 border-rose-500/30 hover:bg-rose-500/10"
            onClick={onDelete}
          >
            <Trash2 size={15} />
            Delete Scene
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-24">
        <div className="flex items-start gap-5">
          <div className="h-40 w-56 shrink-0 rounded-xl overflow-hidden bg-ink-800 border border-white/5 grid place-items-center text-slate-600">
            {scene.previewImage ? (
              <img
                src={scene.previewImage}
                alt={scene.title}
                className="h-full w-full object-cover"
                draggable={false}
              />
            ) : (
              <div className="text-center text-slate-500 text-xs">
                <ImageIcon size={28} className="mx-auto mb-1" />
                No preview
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1 pt-1">
            <h1 className="text-3xl font-bold text-slate-100 leading-tight break-words">
              {scene.title}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {scene.character && <span className="chip-primary text-sm px-2.5 py-1">{scene.character}</span>}
              {scene.tags.map((t) => (
                <span
                  key={t}
                  className="chip-muted text-sm px-2.5 py-1 inline-flex items-center gap-1"
                >
                  {t}
                  <button
                    className="text-slate-500 hover:text-rose-300"
                    onClick={() => onRemoveTag(t)}
                    title="Remove tag"
                  >
                    <X size={11} />
                  </button>
                </span>
              ))}
              {addingTag ? (
                <input
                  autoFocus
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onBlur={submitTag}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") submitTag();
                    if (e.key === "Escape") {
                      setNewTag("");
                      setAddingTag(false);
                    }
                  }}
                  placeholder="Tag name"
                  className="input py-1 px-2 text-sm w-32"
                />
              ) : (
                <button
                  className="chip-muted inline-flex items-center gap-1 text-sm px-2.5 py-1 hover:bg-white/10"
                  onClick={() => setAddingTag(true)}
                >
                  <Plus size={12} />
                  Add Tag
                </button>
              )}
            </div>
            <div className="mt-3 flex items-center gap-2 text-sm text-slate-400">
              <Calendar size={14} />
              <span className="text-slate-300">{date}</span>
              <span className="text-slate-300">{time}</span>
              <span className="text-slate-500 ml-1">Created</span>
            </div>
          </div>
        </div>

        <section className="mt-6 card">
          <div className="px-5 py-3.5 border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText size={16} className="text-accent" />
              <h2 className="text-sm font-semibold text-slate-100">Main Prompt</h2>
            </div>
            <button className="btn-primary" onClick={handleCopyMain}>
              <Copy size={15} />
              Copy Main Prompt
            </button>
          </div>
          <div className="px-5 py-4 text-sm leading-relaxed">
            {mainPromptText.trim() ? (
              <div className="space-y-2 text-slate-200">
                {scene.mainPrompt.subject && (
                  <p>
                    <span className="text-accent font-semibold">Subject:</span>{" "}
                    {scene.mainPrompt.subject}
                  </p>
                )}
                {scene.mainPrompt.clothing && (
                  <p>
                    <span className="text-accent font-semibold">Clothing:</span>{" "}
                    {scene.mainPrompt.clothing}
                  </p>
                )}
                {scene.mainPrompt.lighting && (
                  <p>
                    <span className="text-accent font-semibold">Lighting:</span>{" "}
                    {scene.mainPrompt.lighting}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-slate-500 italic text-sm">
                No main prompt set. Click <b>Edit Scene</b> to add one.
              </p>
            )}
          </div>
        </section>

        <section className="mt-5 card">
          <div className="px-5 py-3.5 border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ImagePlus size={16} className="text-accent" />
              <h2 className="text-sm font-semibold text-slate-100">
                Poses <span className="text-slate-500 font-normal">({scene.poses.length})</span>
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button className="btn-secondary" onClick={onBulkImportPoses} title="Paste a block of poses">
                <ClipboardPaste size={15} />
                Bulk Import
              </button>
              <button className="btn-primary" onClick={onAddPose}>
                <Plus size={15} />
                Add Pose
              </button>
            </div>
          </div>
          <div className="divide-y divide-white/5">
            {scene.poses.length === 0 ? (
              <div className="px-5 py-10 text-center text-slate-400">
                <p className="text-sm">No poses yet.</p>
                <div className="mt-3 flex items-center justify-center gap-2">
                  <button className="btn-secondary" onClick={onAddPose}>
                    <Plus size={14} />
                    Add a pose
                  </button>
                  <button className="btn-secondary" onClick={onBulkImportPoses}>
                    <ClipboardPaste size={14} />
                    Bulk Import
                  </button>
                </div>
              </div>
            ) : (
              scene.poses.map((pose, idx) => (
                <PoseRow
                  key={pose.id}
                  pose={pose}
                  index={idx}
                  totalCount={scene.poses.length}
                  onEdit={() => onEditPose(pose)}
                  onDelete={() => onDeletePose(pose.id)}
                  onDuplicate={() => onDuplicatePose(pose.id)}
                  onGenerateVariations={() => onGenerateVariations(pose)}
                  onReorder={(from, to) => {
                    const ids = scene.poses.map((p) => p.id);
                    const [moved] = ids.splice(from, 1);
                    ids.splice(to, 0, moved);
                    onReorderPoses(ids);
                  }}
                />
              ))
            )}
          </div>
        </section>
      </div>

      <div className="sticky bottom-0 flex items-center justify-between gap-2 px-6 py-3 border-t border-white/5 bg-ink-900/70 backdrop-blur-md">
        <button className="btn-secondary" onClick={onDuplicateScene}>
          <Copy size={15} />
          Duplicate Scene
        </button>
        <div className="flex items-center gap-2">
          <button className="btn-primary" onClick={handleExportScene}>
            <Download size={15} />
            Export Scene (JSON)
          </button>
          <button className="btn-secondary" onClick={onExportAll}>
            <Download size={15} />
            Export All Data
          </button>
        </div>
      </div>
    </div>
  );
}

function PoseRow({
  pose,
  index,
  totalCount,
  onEdit,
  onDelete,
  onDuplicate,
  onGenerateVariations,
  onReorder,
}: {
  pose: Pose;
  index: number;
  totalCount: number;
  onEdit: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onGenerateVariations: () => void;
  onReorder: (from: number, to: number) => void;
}) {
  const { show } = useToast();
  const [menuOpen, setMenuOpen] = useState(false);

  const onCopyPose = async () => {
    const text = buildPoseText(pose.prompt);
    if (!text) {
      show("Pose prompt is empty", "error");
      return;
    }
    const ok = await copyText(text);
    show(ok ? `Copied pose: ${pose.title || "Pose"}` : "Copy failed", ok ? "success" : "error");
  };

  const onCopyTitle = async () => {
    const text = pose.title.trim();
    if (!text) {
      show("Title is empty", "error");
      return;
    }
    const ok = await copyText(text);
    show(ok ? `Copied title: ${text}` : "Copy failed", ok ? "success" : "error");
  };

  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/pose-index", String(index));
        e.dataTransfer.effectAllowed = "move";
      }}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
      }}
      onDrop={(e) => {
        e.preventDefault();
        const from = Number(e.dataTransfer.getData("text/pose-index"));
        if (!Number.isNaN(from) && from !== index) onReorder(from, index);
      }}
      className="group flex items-center gap-3 px-3 py-2.5 hover:bg-white/[0.03] transition-colors"
    >
      <span
        className="cursor-grab active:cursor-grabbing text-slate-500 px-1"
        title="Drag to reorder"
      >
        <GripVertical size={14} />
      </span>
      <span className="w-5 text-center text-sm text-slate-500 tabular-nums">{index + 1}</span>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold text-slate-100 truncate">
          {pose.title || "Untitled pose"}
        </div>
        <div className="text-xs text-slate-400 truncate">{pose.prompt}</div>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <button
          className="btn-secondary px-2 py-1.5"
          onClick={onCopyTitle}
          title="Copy title (img-to-video prompt)"
        >
          <Film size={14} />
          <span className="hidden sm:inline text-xs">Title</span>
        </button>
        <button
          className="btn-primary px-2.5 py-1.5"
          onClick={onCopyPose}
          title="Copy pose prompt"
        >
          <Copy size={14} />
          <span className="hidden sm:inline text-xs">Pose</span>
        </button>
        <button className="icon-btn" onClick={onEdit} title="Edit pose">
          <Pencil size={14} />
        </button>
        <div className="relative">
          <button
            className="icon-btn"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="More actions"
          >
            <MoreVertical size={14} />
          </button>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-full mt-1 z-20 w-52 rounded-lg border border-white/10 bg-ink-800 shadow-xl overflow-hidden">
                <MenuAction
                  icon={Copy}
                  label="Duplicate"
                  onClick={() => {
                    setMenuOpen(false);
                    onDuplicate();
                  }}
                />
                <MenuAction
                  icon={Sparkles}
                  label="Generate variations"
                  onClick={() => {
                    setMenuOpen(false);
                    onGenerateVariations();
                  }}
                />
                {index > 0 && (
                  <MenuAction
                    icon={ArrowUp}
                    label="Move up"
                    onClick={() => {
                      setMenuOpen(false);
                      onReorder(index, index - 1);
                    }}
                  />
                )}
                {index < totalCount - 1 && (
                  <MenuAction
                    icon={ArrowDown}
                    label="Move down"
                    onClick={() => {
                      setMenuOpen(false);
                      onReorder(index, index + 1);
                    }}
                  />
                )}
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
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ArrowUp({ size }: { size?: number }) {
  return (
    <svg
      width={size ?? 14}
      height={size ?? 14}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="12" y1="19" x2="12" y2="5" />
      <polyline points="5 12 12 5 19 12" />
    </svg>
  );
}

function ArrowDown({ size }: { size?: number }) {
  return (
    <svg
      width={size ?? 14}
      height={size ?? 14}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <polyline points="19 12 12 19 5 12" />
    </svg>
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
