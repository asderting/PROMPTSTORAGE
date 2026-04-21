import { useEffect, useState } from "react";
import type { Scene } from "../types";
import { Modal } from "./Modal";
import { ImageDropZone } from "./ImageDropZone";

type Props = {
  open: boolean;
  initial?: Scene | null;
  onClose: () => void;
  onSave: (
    patch: Pick<Scene, "title" | "character" | "tags" | "mainPrompt" | "previewImage">
  ) => void;
};

const empty = {
  title: "",
  character: "",
  tagsInput: "",
  subject: "",
  clothing: "",
  lighting: "",
  previewImage: undefined as string | undefined,
};

export function SceneFormModal({ open, initial, onClose, onSave }: Props) {
  const [form, setForm] = useState(empty);

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setForm({
        title: initial.title,
        character: initial.character,
        tagsInput: initial.tags.join(", "),
        subject: initial.mainPrompt.subject,
        clothing: initial.mainPrompt.clothing,
        lighting: initial.mainPrompt.lighting,
        previewImage: initial.previewImage,
      });
    } else {
      setForm(empty);
    }
  }, [open, initial]);

  const submit = () => {
    const title = form.title.trim();
    if (!title) return;
    const tags = form.tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    onSave({
      title,
      character: form.character.trim(),
      tags,
      mainPrompt: {
        subject: form.subject.trim(),
        clothing: form.clothing.trim(),
        lighting: form.lighting.trim(),
      },
      previewImage: form.previewImage,
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? "Edit Scene" : "New Scene"}
      size="lg"
      footer={
        <>
          <button className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary" onClick={submit} disabled={!form.title.trim()}>
            {initial ? "Save Changes" : "Create Scene"}
          </button>
        </>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-5">
        <div>
          <label className="label block mb-2">Preview Image</label>
          <ImageDropZone
            value={form.previewImage}
            onChange={(v) => setForm((f) => ({ ...f, previewImage: v }))}
          />
        </div>
        <div className="flex flex-col gap-3">
          <div>
            <label className="label block mb-1">Title</label>
            <input
              className="input"
              placeholder="Apartment Night"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              autoFocus
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label block mb-1">Character Tag</label>
              <input
                className="input"
                placeholder="Lana"
                value={form.character}
                onChange={(e) => setForm((f) => ({ ...f, character: e.target.value }))}
              />
            </div>
            <div>
              <label className="label block mb-1">Additional Tags</label>
              <input
                className="input"
                placeholder="Indoor, Bedroom"
                value={form.tagsInput}
                onChange={(e) => setForm((f) => ({ ...f, tagsInput: e.target.value }))}
              />
              <p className="mt-1 text-[11px] text-slate-500">Comma-separated.</p>
            </div>
          </div>
          <div>
            <label className="label block mb-1">Subject</label>
            <textarea
              className="input min-h-[64px] resize-y"
              placeholder="Beautiful young woman, long brown hair, realistic face..."
              value={form.subject}
              onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
            />
          </div>
          <div>
            <label className="label block mb-1">Clothing</label>
            <textarea
              className="input min-h-[56px] resize-y"
              placeholder="Black lace lingerie, no accessories"
              value={form.clothing}
              onChange={(e) => setForm((f) => ({ ...f, clothing: e.target.value }))}
            />
          </div>
          <div>
            <label className="label block mb-1">Lighting</label>
            <textarea
              className="input min-h-[56px] resize-y"
              placeholder="Dim warm apartment lighting, practical lamps, soft shadows"
              value={form.lighting}
              onChange={(e) => setForm((f) => ({ ...f, lighting: e.target.value }))}
            />
          </div>
        </div>
      </div>
    </Modal>
  );
}
