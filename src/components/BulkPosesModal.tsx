import { useMemo, useState } from "react";
import { Modal } from "./Modal";
import { parseBulkPoses } from "../utils";

type Props = {
  open: boolean;
  onClose: () => void;
  onSave: (poses: Array<{ title: string; prompt: string }>) => void;
};

const EXAMPLE = `Pose 1 — she walks on the side of the road
text
woman 1 walking on the side of the road

Pose 2 — she sits on the curb
text
woman 1 sitting on the curb, the side of the road

Pose 3 — she is running on the side of the road, jogging
text
woman 1 running on the side of the road, ipod on hand`;

export function BulkPosesModal({ open, onClose, onSave }: Props) {
  const [text, setText] = useState("");

  const parsed = useMemo(() => parseBulkPoses(text), [text]);
  const canSave = parsed.length > 0;

  const handleSave = () => {
    if (!canSave) return;
    onSave(parsed);
    setText("");
  };

  const handleClose = () => {
    setText("");
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Bulk Import Poses"
      size="lg"
      footer={
        <>
          <button className="btn-ghost" onClick={handleClose}>
            Cancel
          </button>
          <button className="btn-primary" onClick={handleSave} disabled={!canSave}>
            Add {parsed.length} pose{parsed.length === 1 ? "" : "s"}
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <div>
          <label className="label block mb-1">Paste your poses</label>
          <p className="text-[11px] text-slate-500 mb-2">
            Each pose starts with a header like{" "}
            <code className="text-accent">Pose 1 — title</code>, followed by an optional{" "}
            <code className="text-accent">text</code> separator line and the prompt body. The
            title becomes the img-to-video prompt; the body becomes the pose prompt.
          </p>
          <textarea
            className="input min-h-[260px] resize-y font-mono text-xs leading-relaxed"
            placeholder={EXAMPLE}
            value={text}
            onChange={(e) => setText(e.target.value)}
            autoFocus
            spellCheck={false}
          />
          <div className="mt-1 flex items-center justify-between">
            <p className="text-[11px] text-slate-500">
              {text.trim() ? (
                parsed.length > 0 ? (
                  <>
                    Detected <span className="text-emerald-300">{parsed.length}</span> pose
                    {parsed.length === 1 ? "" : "s"} ready to import.
                  </>
                ) : (
                  <span className="text-rose-300">
                    No poses detected. Check the header format (e.g. "Pose 1 — title").
                  </span>
                )
              ) : (
                <>Paste a block of poses to see a live preview.</>
              )}
            </p>
            <button
              type="button"
              className="text-[11px] text-slate-400 hover:text-slate-200"
              onClick={() => setText(EXAMPLE)}
            >
              Load example
            </button>
          </div>
        </div>

        {parsed.length > 0 && (
          <div>
            <label className="label block mb-1">Preview</label>
            <div className="rounded-lg border border-white/5 divide-y divide-white/5 max-h-[240px] overflow-y-auto">
              {parsed.map((p, i) => (
                <div key={i} className="px-3 py-2">
                  <div className="text-sm font-semibold text-slate-100">
                    <span className="text-slate-500 mr-2">{i + 1}.</span>
                    {p.title}
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5 whitespace-pre-wrap">
                    {p.prompt}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
