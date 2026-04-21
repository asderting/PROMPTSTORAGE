import type { Scene } from "./types";

export function uid(prefix = "") {
  const rand = Math.random().toString(36).slice(2, 10);
  const time = Date.now().toString(36);
  return `${prefix}${time}${rand}`;
}

/** Build the full Main Prompt string from the structured fields. */
export function buildMainPromptText(scene: Scene): string {
  const parts: string[] = [];
  const mp = scene.mainPrompt;
  if (mp.subject?.trim()) parts.push(`Subject: ${mp.subject.trim()}`);
  if (mp.clothing?.trim()) parts.push(`Clothing: ${mp.clothing.trim()}`);
  if (mp.lighting?.trim()) parts.push(`Lighting: ${mp.lighting.trim()}`);
  return parts.join("\n");
}

/** Build a full pose prompt line, prefixed with "Poses:" to match spec. */
export function buildPoseText(promptBody: string): string {
  const body = promptBody.trim();
  if (!body) return "";
  if (/^poses\s*:/i.test(body)) return body;
  return `Poses: ${body}`;
}

export function formatDateTime(ts: number) {
  const d = new Date(ts);
  const date = d.toLocaleDateString(undefined, {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
  const time = d.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
  return { date, time };
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function downloadJSON(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

export function sanitizeFilename(name: string): string {
  return name.replace(/[^a-z0-9_\- ]/gi, "").trim() || "scene";
}

export function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}
