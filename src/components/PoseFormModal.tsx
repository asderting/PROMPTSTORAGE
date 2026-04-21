import { useEffect, useState } from "react";
import type { Pose } from "../types";
import { Modal } from "./Modal";

type Props = {
  open: boolean;
  initial?: Pose | null;
  onClose: () => void;
  onSave: (patch: { title: string; prompt: string }) => void;
};

export function PoseFormModal({ open, initial, onClose, onSave }: Props) {
  const [title, setTitle] = useState("");
  const [prompt, setPrompt] = useState("");

  useEffect(() => {
    if (!open) return;
    setTitle(initial?.title ?? "");
    setPrompt(initial?.prompt ?? "");
  }, [open, initial]);

  const submit = () => {
    const t = title.trim();
    const p = prompt.trim();
    if (!t || !p) return;
    onSave({ title: t, prompt: p });
  };

  const canSubmit = title.trim() && prompt.trim();

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? "Edit Pose" : "Add Pose"}
      footer={
        <>
          <button className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary" onClick={submit} disabled={!canSubmit}>
            {initial ? "Save Changes" : "Add Pose"}
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <div>
          <label className="label block mb-1">Pose Title</label>
          <input
            className="input"
            placeholder="Lying on Bed"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
          />
        </div>
        <div>
          <label className="label block mb-1">Pose Prompt</label>
          <textarea
            className="input min-h-[120px] resize-y"
            placeholder="Lying on her stomach on the bed, legs bent at the knees, looking forward"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          <p className="mt-1 text-[11px] text-slate-500">
            Pose text only. The app will prepend <code className="text-accent">Poses:</code> when
            you copy.
          </p>
        </div>
      </div>
    </Modal>
  );
}
