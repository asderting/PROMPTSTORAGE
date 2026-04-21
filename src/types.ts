export type Pose = {
  id: string;
  title: string;
  /** Full pose prompt text (stored as-is). */
  prompt: string;
  createdAt: number;
  updatedAt: number;
};

export type Scene = {
  id: string;
  title: string;
  /** Structured main prompt. The "full" string is assembled on copy. */
  mainPrompt: {
    subject: string;
    clothing: string;
    lighting: string;
  };
  poses: Pose[];
  /** Primary character tag (first-class, used in filter). */
  character: string;
  /** Additional free-form tags. */
  tags: string[];
  /** Optional preview image as data URL. */
  previewImage?: string;
  createdAt: number;
  updatedAt: number;
};

export type ExportBundle = {
  version: 1;
  exportedAt: string;
  scenes: Scene[];
};

export type SortKey = "newest" | "oldest" | "title";
export type ViewMode = "grid" | "list";
export type Nav = "scenes" | "search" | "tags" | "imports" | "exports" | "settings";
