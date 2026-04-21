import { useRef, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { readFileAsDataURL, cx } from "../utils";

type Props = {
  value?: string;
  onChange: (dataUrl: string | undefined) => void;
};

const MAX_BYTES = 4 * 1024 * 1024; // 4 MB (raw file) — plenty for previews

export function ImageDropZone({ value, onChange }: Props) {
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file?: File) => {
    if (!file) return;
    setError(null);
    if (!file.type.startsWith("image/")) {
      setError("Only image files are supported.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("Image is too large (max 4 MB).");
      return;
    }
    try {
      const url = await readFileAsDataURL(file);
      onChange(url);
    } catch {
      setError("Could not read image.");
    }
  };

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const f = e.dataTransfer.files?.[0];
          if (f) handleFile(f);
        }}
        className={cx(
          "relative rounded-xl border border-dashed transition overflow-hidden",
          "aspect-[4/3] bg-ink-800/60",
          dragOver ? "border-accent bg-accent/5" : "border-white/10 hover:border-white/20"
        )}
      >
        {value ? (
          <>
            <img
              src={value}
              alt="Preview"
              className="h-full w-full object-cover"
              draggable={false}
            />
            <button
              type="button"
              onClick={() => onChange(undefined)}
              className="absolute top-2 right-2 rounded-md bg-black/60 hover:bg-rose-600 text-white p-1.5 transition"
              title="Remove image"
            >
              <Trash2 size={14} />
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="absolute inset-0 w-full h-full flex flex-col items-center justify-center gap-1 text-slate-400 hover:text-slate-200"
          >
            <ImagePlus size={26} />
            <span className="text-sm font-medium">Click or drop image</span>
            <span className="text-xs text-slate-500">PNG, JPG, WEBP · up to 4 MB</span>
          </button>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0] ?? undefined)}
        />
      </div>
      {error && <p className="mt-2 text-xs text-rose-300">{error}</p>}
    </div>
  );
}
