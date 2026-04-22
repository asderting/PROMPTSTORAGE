import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ExportBundle, Nav, Pose, Scene, SortKey, ViewMode } from "./types";
import { clearScenes, deleteScene, loadScenes, saveScene, saveScenes } from "./db";
import { createSampleScenes } from "./sampleData";
import { uid, downloadJSON } from "./utils";
import { Sidebar } from "./components/Sidebar";
import { ScenesList } from "./components/ScenesList";
import { SceneDetail } from "./components/SceneDetail";
import { SceneFormModal } from "./components/SceneFormModal";
import { PoseFormModal } from "./components/PoseFormModal";
import { BulkPosesModal } from "./components/BulkPosesModal";
import { ConfirmModal } from "./components/ConfirmModal";
import { SettingsPanel } from "./components/SettingsPanel";
import { ToastProvider, useToast } from "./components/Toast";
import { Sparkles } from "lucide-react";

const LS_THEME = "pl_theme";
const LS_VIEW = "pl_view";
const LS_SORT = "pl_sort";
const LS_SAMPLE_LOADED = "pl_sample_loaded";

function applyTheme(theme: "dark" | "light") {
  const root = document.documentElement;
  if (theme === "dark") {
    root.classList.add("dark");
    root.classList.remove("light");
  } else {
    root.classList.add("light");
    root.classList.remove("dark");
  }
}

export default function App() {
  return (
    <ToastProvider>
      <AppInner />
    </ToastProvider>
  );
}

function AppInner() {
  const { show } = useToast();
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [nav, setNav] = useState<Nav>("scenes");

  const [search, setSearch] = useState("");
  const [characterFilter, setCharacterFilter] = useState("");
  const [tagFilter, setTagFilter] = useState("");
  const [sort, setSort] = useState<SortKey>(
    () => (localStorage.getItem(LS_SORT) as SortKey) || "newest"
  );
  const [view, setView] = useState<ViewMode>(
    () => (localStorage.getItem(LS_VIEW) as ViewMode) || "grid"
  );
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    const t = localStorage.getItem(LS_THEME);
    return t === "light" ? "light" : "dark";
  });

  const [sceneModalOpen, setSceneModalOpen] = useState(false);
  const [sceneModalInitial, setSceneModalInitial] = useState<Scene | null>(null);

  const [poseModalOpen, setPoseModalOpen] = useState(false);
  const [poseModalInitial, setPoseModalInitial] = useState<Pose | null>(null);
  const [bulkPosesOpen, setBulkPosesOpen] = useState(false);

  const [confirmState, setConfirmState] = useState<{
    title: string;
    message: React.ReactNode;
    confirmLabel?: string;
    danger?: boolean;
    onConfirm: () => void;
  } | null>(null);

  useEffect(() => applyTheme(theme), [theme]);
  useEffect(() => localStorage.setItem(LS_THEME, theme), [theme]);
  useEffect(() => localStorage.setItem(LS_VIEW, view), [view]);
  useEffect(() => localStorage.setItem(LS_SORT, sort), [sort]);

  // Initial load + one-time sample data seed.
  useEffect(() => {
    (async () => {
      const stored = await loadScenes();
      if (stored.length === 0 && !localStorage.getItem(LS_SAMPLE_LOADED)) {
        const samples = createSampleScenes();
        await saveScenes(samples);
        localStorage.setItem(LS_SAMPLE_LOADED, "1");
        setScenes(samples);
        setSelectedId(samples[0]?.id ?? null);
      } else {
        setScenes(stored);
        setSelectedId(stored[0]?.id ?? null);
      }
      setLoaded(true);
    })();
  }, []);

  const selected = useMemo(
    () => scenes.find((s) => s.id === selectedId) ?? null,
    [scenes, selectedId]
  );

  const allCharacters = useMemo(() => {
    const set = new Set<string>();
    for (const s of scenes) if (s.character) set.add(s.character);
    return Array.from(set).sort();
  }, [scenes]);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    for (const s of scenes) for (const t of s.tags) set.add(t);
    return Array.from(set).sort();
  }, [scenes]);

  const filteredScenes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scenes
      .filter((s) => {
        if (characterFilter && s.character !== characterFilter) return false;
        if (tagFilter && !s.tags.includes(tagFilter)) return false;
        if (!q) return true;
        const haystack = [
          s.title,
          s.character,
          s.tags.join(" "),
          s.mainPrompt.subject,
          s.mainPrompt.clothing,
          s.mainPrompt.lighting,
          ...s.poses.map((p) => `${p.title} ${p.prompt}`),
        ]
          .join("  ")
          .toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => {
        if (sort === "title") return a.title.localeCompare(b.title);
        if (sort === "oldest") return a.createdAt - b.createdAt;
        return b.createdAt - a.createdAt;
      });
  }, [scenes, search, characterFilter, tagFilter, sort]);

  // ---------- mutations ----------

  const persist = useCallback(async (scene: Scene) => {
    await saveScene(scene);
  }, []);

  const upsertScene = useCallback(
    async (scene: Scene) => {
      await persist(scene);
      setScenes((prev) => {
        const idx = prev.findIndex((s) => s.id === scene.id);
        if (idx === -1) return [scene, ...prev];
        const next = prev.slice();
        next[idx] = scene;
        return next;
      });
    },
    [persist]
  );

  const removeScene = useCallback(
    async (id: string) => {
      await deleteScene(id);
      setScenes((prev) => prev.filter((s) => s.id !== id));
      setSelectedId((cur) => {
        if (cur !== id) return cur;
        const remaining = scenes.filter((s) => s.id !== id);
        return remaining[0]?.id ?? null;
      });
    },
    [scenes]
  );

  const handleCreateScene = () => {
    setSceneModalInitial(null);
    setSceneModalOpen(true);
  };

  const handleEditScene = (id: string) => {
    const target = scenes.find((s) => s.id === id);
    if (!target) return;
    setSceneModalInitial(target);
    setSceneModalOpen(true);
  };

  const handleSaveSceneModal = async (
    patch: Pick<Scene, "title" | "character" | "tags" | "mainPrompt" | "previewImage">
  ) => {
    if (sceneModalInitial) {
      const updated: Scene = {
        ...sceneModalInitial,
        ...patch,
        updatedAt: Date.now(),
      };
      await upsertScene(updated);
      show("Scene updated");
    } else {
      const now = Date.now();
      const newScene: Scene = {
        id: uid("s_"),
        ...patch,
        poses: [],
        createdAt: now,
        updatedAt: now,
      };
      await upsertScene(newScene);
      setSelectedId(newScene.id);
      show("Scene created");
    }
    setSceneModalOpen(false);
  };

  const handleDeleteScene = (id: string) => {
    const target = scenes.find((s) => s.id === id);
    if (!target) return;
    setConfirmState({
      title: "Delete scene?",
      message: (
        <>
          <b>{target.title}</b> and its {target.poses.length} pose
          {target.poses.length === 1 ? "" : "s"} will be permanently removed.
        </>
      ),
      confirmLabel: "Delete Scene",
      danger: true,
      onConfirm: async () => {
        await removeScene(id);
        setConfirmState(null);
        show("Scene deleted", "info");
      },
    });
  };

  const handleDuplicateScene = async (id: string) => {
    const src = scenes.find((s) => s.id === id);
    if (!src) return;
    const now = Date.now();
    const dup: Scene = {
      ...src,
      id: uid("s_"),
      title: `${src.title} (Copy)`,
      poses: src.poses.map((p) => ({
        ...p,
        id: uid("p_"),
        createdAt: now,
        updatedAt: now,
      })),
      createdAt: now,
      updatedAt: now,
    };
    await upsertScene(dup);
    setSelectedId(dup.id);
    show("Scene duplicated");
  };

  // ---------- pose mutations ----------

  const updateSelectedScene = async (producer: (s: Scene) => Scene) => {
    if (!selected) return;
    const updated = producer({ ...selected, updatedAt: Date.now() });
    await upsertScene(updated);
  };

  const handleAddPose = () => {
    setPoseModalInitial(null);
    setPoseModalOpen(true);
  };

  const handleEditPose = (pose: Pose) => {
    setPoseModalInitial(pose);
    setPoseModalOpen(true);
  };

  const handleSavePoseModal = async ({ title, prompt }: { title: string; prompt: string }) => {
    if (!selected) return;
    if (poseModalInitial) {
      const now = Date.now();
      await updateSelectedScene((s) => ({
        ...s,
        poses: s.poses.map((p) =>
          p.id === poseModalInitial.id ? { ...p, title, prompt, updatedAt: now } : p
        ),
      }));
      show("Pose updated");
    } else {
      const now = Date.now();
      const newPose: Pose = {
        id: uid("p_"),
        title,
        prompt,
        createdAt: now,
        updatedAt: now,
      };
      await updateSelectedScene((s) => ({ ...s, poses: [...s.poses, newPose] }));
      show("Pose added");
    }
    setPoseModalOpen(false);
  };

  const handleBulkImportPoses = async (
    incoming: Array<{ title: string; prompt: string }>
  ) => {
    if (!selected || incoming.length === 0) return;
    const t0 = Date.now();
    const newPoses: Pose[] = incoming.map((p, i) => ({
      id: uid("p_"),
      title: p.title,
      prompt: p.prompt,
      createdAt: t0 + i,
      updatedAt: t0 + i,
    }));
    await updateSelectedScene((s) => ({ ...s, poses: [...s.poses, ...newPoses] }));
    setBulkPosesOpen(false);
    show(`Imported ${newPoses.length} pose${newPoses.length === 1 ? "" : "s"}`);
  };

  const handleDeletePose = (poseId: string) => {
    if (!selected) return;
    const pose = selected.poses.find((p) => p.id === poseId);
    if (!pose) return;
    setConfirmState({
      title: "Delete pose?",
      message: (
        <>
          <b>{pose.title}</b> will be removed from this scene.
        </>
      ),
      confirmLabel: "Delete Pose",
      danger: true,
      onConfirm: async () => {
        await updateSelectedScene((s) => ({
          ...s,
          poses: s.poses.filter((p) => p.id !== poseId),
        }));
        setConfirmState(null);
        show("Pose deleted", "info");
      },
    });
  };

  const handleDuplicatePose = async (poseId: string) => {
    if (!selected) return;
    const src = selected.poses.find((p) => p.id === poseId);
    if (!src) return;
    const now = Date.now();
    const dup: Pose = {
      ...src,
      id: uid("p_"),
      title: `${src.title} (Copy)`,
      createdAt: now,
      updatedAt: now,
    };
    await updateSelectedScene((s) => {
      const idx = s.poses.findIndex((p) => p.id === poseId);
      const next = s.poses.slice();
      next.splice(idx + 1, 0, dup);
      return { ...s, poses: next };
    });
    show("Pose duplicated");
  };

  const handleReorderPoses = async (orderedIds: string[]) => {
    if (!selected) return;
    await updateSelectedScene((s) => {
      const byId = new Map(s.poses.map((p) => [p.id, p]));
      return { ...s, poses: orderedIds.map((id) => byId.get(id)!).filter(Boolean) };
    });
  };

  const handleAddTag = async (tag: string) => {
    if (!selected) return;
    if (selected.tags.includes(tag)) return;
    await updateSelectedScene((s) => ({ ...s, tags: [...s.tags, tag] }));
  };

  const handleRemoveTag = async (tag: string) => {
    if (!selected) return;
    await updateSelectedScene((s) => ({ ...s, tags: s.tags.filter((t) => t !== tag) }));
  };

  // ---------- stub AI variations ----------

  const handleGenerateVariations = async (pose: Pose) => {
    if (!selected) return;
    const now = Date.now();
    const variants = ["Slight angle variation", "Mirrored variation", "Closer framing"];
    const newPoses: Pose[] = variants.map((tag, i) => ({
      id: uid("p_"),
      title: `${pose.title} — ${tag}`,
      prompt: `${pose.prompt}, ${tag.toLowerCase()}`,
      createdAt: now + i,
      updatedAt: now + i,
    }));
    await updateSelectedScene((s) => {
      const idx = s.poses.findIndex((p) => p.id === pose.id);
      const next = s.poses.slice();
      next.splice(idx + 1, 0, ...newPoses);
      return { ...s, poses: next };
    });
    show(`Added ${newPoses.length} pose variations`);
  };

  // ---------- import / export ----------

  const handleExportAll = () => {
    const bundle: ExportBundle = {
      version: 1,
      exportedAt: new Date().toISOString(),
      scenes,
    };
    downloadJSON(`prompt-library-${new Date().toISOString().slice(0, 10)}.json`, bundle);
    show("All data exported");
  };

  const handleImportFile = async (file: File) => {
    try {
      const text = await file.text();
      const data = JSON.parse(text) as Partial<ExportBundle>;
      const imported = Array.isArray(data.scenes) ? data.scenes : [];
      const valid: Scene[] = imported
        .map((s) => normalizeImportedScene(s))
        .filter((s): s is Scene => !!s);
      if (valid.length === 0) {
        show("No valid scenes found in file", "error");
        return;
      }
      // Merge: replace by id if collision, otherwise append.
      const byId = new Map(scenes.map((s) => [s.id, s]));
      for (const s of valid) byId.set(s.id, s);
      const merged = Array.from(byId.values());
      await saveScenes(valid);
      setScenes(merged);
      if (!selectedId) setSelectedId(merged[0]?.id ?? null);
      show(`Imported ${valid.length} scene${valid.length === 1 ? "" : "s"}`);
    } catch {
      show("Invalid JSON file", "error");
    }
  };

  const handleClearAll = () => {
    setConfirmState({
      title: "Delete all local data?",
      message: "All scenes and poses will be permanently removed from this browser.",
      confirmLabel: "Delete Everything",
      danger: true,
      onConfirm: async () => {
        await clearScenes();
        setScenes([]);
        setSelectedId(null);
        setConfirmState(null);
        show("All local data deleted", "info");
      },
    });
  };

  // ---------- navigation side effects ----------

  const importInputRef = useRef<HTMLInputElement>(null);

  const focusSearchInput = () => {
    requestAnimationFrame(() => {
      const el = document.querySelector<HTMLInputElement>(
        'input[placeholder="Search scenes..."]'
      );
      el?.focus();
      el?.select();
    });
  };

  const handleNav = (n: Nav) => {
    if (n === "exports") {
      handleExportAll();
      return;
    }
    if (n === "imports") {
      importInputRef.current?.click();
      return;
    }
    if (n === "search") {
      setNav("scenes");
      focusSearchInput();
      return;
    }
    if (n === "tags") {
      setNav("scenes");
      requestAnimationFrame(() => {
        const el = document.querySelector<HTMLSelectElement>(
          'select[aria-label="Filter by character"]'
        );
        el?.focus();
      });
      return;
    }
    setNav(n);
  };

  // ---------- render ----------

  return (
    <div className="h-screen w-screen flex overflow-hidden">
      <Sidebar
        nav={nav}
        onNav={handleNav}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
      />
      <input
        ref={importInputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleImportFile(f);
          e.target.value = "";
        }}
      />

      <main className="flex-1 min-w-0 flex overflow-hidden">
        {nav === "scenes" && (
          <section className="shrink-0 w-[420px] xl:w-[480px] min-w-0 border-r border-white/5 bg-ink-900/40 overflow-hidden">
            <ScenesList
              scenes={filteredScenes}
              selectedId={selectedId}
              onSelect={(id) => setSelectedId(id)}
              onCreate={handleCreateScene}
              onEdit={handleEditScene}
              onDelete={handleDeleteScene}
              onDuplicate={handleDuplicateScene}
              search={search}
              onSearch={setSearch}
              characterFilter={characterFilter}
              onCharacterFilter={setCharacterFilter}
              tagFilter={tagFilter}
              onTagFilter={setTagFilter}
              sort={sort}
              onSort={setSort}
              view={view}
              onView={setView}
              allCharacters={allCharacters}
              allTags={allTags}
              totalCount={scenes.length}
            />
          </section>
        )}

        {nav === "settings" ? (
          <section className="flex-1 min-w-0 bg-ink-900/30">
            <SettingsPanel
              sceneCount={scenes.length}
              onExportAll={handleExportAll}
              onImportFile={handleImportFile}
              onClearAll={handleClearAll}
            />
          </section>
        ) : (
          <section className="flex-1 min-w-0 bg-ink-900/30 overflow-hidden">
            {!loaded ? (
              <div className="h-full grid place-items-center text-slate-500 text-sm">
                Loading…
              </div>
            ) : selected ? (
              <SceneDetail
                scene={selected}
                onBack={() => setSelectedId(null)}
                onEdit={() => handleEditScene(selected.id)}
                onDelete={() => handleDeleteScene(selected.id)}
                onDuplicateScene={() => handleDuplicateScene(selected.id)}
                onExportAll={handleExportAll}
                onAddPose={handleAddPose}
                onBulkImportPoses={() => setBulkPosesOpen(true)}
                onEditPose={handleEditPose}
                onDeletePose={handleDeletePose}
                onDuplicatePose={handleDuplicatePose}
                onReorderPoses={handleReorderPoses}
                onAddTag={handleAddTag}
                onRemoveTag={handleRemoveTag}
                onGenerateVariations={handleGenerateVariations}
              />
            ) : (
              <div className="h-full grid place-items-center p-6">
                <div className="text-center max-w-sm">
                  <div className="mx-auto h-12 w-12 rounded-xl bg-accent/15 text-accent grid place-items-center">
                    <Sparkles size={22} />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-100">
                    Select a scene
                  </h3>
                  <p className="mt-1 text-sm text-slate-400">
                    Pick a scene from the list to view its main prompt and poses, or create a new
                    one to get started.
                  </p>
                  <button className="btn-primary mt-4" onClick={handleCreateScene}>
                    New Scene
                  </button>
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      <SceneFormModal
        open={sceneModalOpen}
        initial={sceneModalInitial}
        onClose={() => setSceneModalOpen(false)}
        onSave={handleSaveSceneModal}
      />
      <PoseFormModal
        open={poseModalOpen}
        initial={poseModalInitial}
        onClose={() => setPoseModalOpen(false)}
        onSave={handleSavePoseModal}
      />
      <BulkPosesModal
        open={bulkPosesOpen}
        onClose={() => setBulkPosesOpen(false)}
        onSave={handleBulkImportPoses}
      />
      <ConfirmModal
        open={!!confirmState}
        title={confirmState?.title ?? ""}
        message={confirmState?.message ?? ""}
        confirmLabel={confirmState?.confirmLabel}
        danger={confirmState?.danger}
        onClose={() => setConfirmState(null)}
        onConfirm={() => confirmState?.onConfirm()}
      />
    </div>
  );
}

function normalizeImportedScene(raw: unknown): Scene | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const id = typeof r.id === "string" && r.id ? r.id : uid("s_");
  const title = typeof r.title === "string" ? r.title : "";
  if (!title.trim()) return null;
  const mp = (r.mainPrompt ?? {}) as Record<string, unknown>;
  const character = typeof r.character === "string" ? r.character : "";
  const tags = Array.isArray(r.tags) ? r.tags.filter((t) => typeof t === "string") : [];
  const poses = Array.isArray(r.poses)
    ? r.poses
        .map((p) => {
          if (!p || typeof p !== "object") return null;
          const pr = p as Record<string, unknown>;
          const pTitle = typeof pr.title === "string" ? pr.title : "";
          const pPrompt = typeof pr.prompt === "string" ? pr.prompt : "";
          if (!pTitle.trim() || !pPrompt.trim()) return null;
          return {
            id: typeof pr.id === "string" && pr.id ? pr.id : uid("p_"),
            title: pTitle,
            prompt: pPrompt,
            createdAt: typeof pr.createdAt === "number" ? pr.createdAt : Date.now(),
            updatedAt: typeof pr.updatedAt === "number" ? pr.updatedAt : Date.now(),
          } as Pose;
        })
        .filter(Boolean) as Pose[]
    : [];
  return {
    id,
    title,
    character,
    tags: tags as string[],
    mainPrompt: {
      subject: typeof mp.subject === "string" ? mp.subject : "",
      clothing: typeof mp.clothing === "string" ? mp.clothing : "",
      lighting: typeof mp.lighting === "string" ? mp.lighting : "",
    },
    poses,
    previewImage: typeof r.previewImage === "string" ? r.previewImage : undefined,
    createdAt: typeof r.createdAt === "number" ? r.createdAt : Date.now(),
    updatedAt: typeof r.updatedAt === "number" ? r.updatedAt : Date.now(),
  };
}
