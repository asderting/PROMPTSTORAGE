import { useRef } from "react";
import { Download, Upload, Trash2, Database, Info } from "lucide-react";

type Props = {
  sceneCount: number;
  onExportAll: () => void;
  onImportFile: (file: File) => void;
  onClearAll: () => void;
};

export function SettingsPanel({ sceneCount, onExportAll, onImportFile, onClearAll }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div className="h-full overflow-y-auto px-6 py-6">
      <div className="max-w-2xl">
        <h1 className="text-xl font-semibold text-slate-100">Settings</h1>
        <p className="mt-1 text-sm text-slate-400">
          Everything is stored locally in your browser via IndexedDB. There is no backend.
        </p>

        <div className="mt-5 card p-5">
          <div className="flex items-center gap-3">
            <Database size={18} className="text-accent" />
            <div>
              <h2 className="text-sm font-semibold text-slate-100">Local storage</h2>
              <p className="text-xs text-slate-400">
                {sceneCount} scene{sceneCount === 1 ? "" : "s"} saved locally.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 card p-5">
          <h2 className="text-sm font-semibold text-slate-100">Export</h2>
          <p className="mt-1 text-xs text-slate-400">
            Download all scenes as a single JSON file you can back up or move to another machine.
          </p>
          <div className="mt-3 flex gap-2">
            <button className="btn-primary" onClick={onExportAll}>
              <Download size={15} />
              Export All Data
            </button>
          </div>
        </div>

        <div className="mt-4 card p-5">
          <h2 className="text-sm font-semibold text-slate-100">Import</h2>
          <p className="mt-1 text-xs text-slate-400">
            Load scenes from a previously exported JSON file. New scenes will be added; existing
            scenes with the same ID will be replaced.
          </p>
          <div className="mt-3 flex gap-2">
            <button className="btn-secondary" onClick={() => fileRef.current?.click()}>
              <Upload size={15} />
              Choose JSON file…
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onImportFile(f);
                e.target.value = "";
              }}
            />
          </div>
        </div>

        <div className="mt-4 card p-5 border-rose-500/20">
          <h2 className="text-sm font-semibold text-rose-200">Danger Zone</h2>
          <p className="mt-1 text-xs text-slate-400">
            Deletes all scenes from this browser. This cannot be undone.
          </p>
          <div className="mt-3">
            <button className="btn-danger" onClick={onClearAll}>
              <Trash2 size={15} />
              Delete all local data
            </button>
          </div>
        </div>

        <div className="mt-4 card p-5 border-white/5">
          <div className="flex items-start gap-2 text-xs text-slate-400">
            <Info size={14} className="shrink-0 mt-0.5" />
            <p>
              Tip: Press <b>Esc</b> to close dialogs. Drag pose rows to reorder. Click <b>Copy</b>{" "}
              buttons for instant copy-paste.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
