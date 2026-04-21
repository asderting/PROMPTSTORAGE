import { useMemo } from "react";
import { Plus, LayoutGrid, List, Search, X } from "lucide-react";
import type { Scene, SortKey, ViewMode } from "../types";
import { Select } from "./Select";
import { SceneCard } from "./SceneCard";
import { SceneListRow } from "./SceneListRow";
import { cx } from "../utils";

type Props = {
  scenes: Scene[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;

  search: string;
  onSearch: (v: string) => void;
  characterFilter: string;
  onCharacterFilter: (v: string) => void;
  tagFilter: string;
  onTagFilter: (v: string) => void;
  sort: SortKey;
  onSort: (v: SortKey) => void;
  view: ViewMode;
  onView: (v: ViewMode) => void;

  allCharacters: string[];
  allTags: string[];
  totalCount: number;
};

export function ScenesList(props: Props) {
  const {
    scenes,
    selectedId,
    onSelect,
    onCreate,
    onEdit,
    onDelete,
    onDuplicate,
    search,
    onSearch,
    characterFilter,
    onCharacterFilter,
    tagFilter,
    onTagFilter,
    sort,
    onSort,
    view,
    onView,
    allCharacters,
    allTags,
    totalCount,
  } = props;

  const hasActiveFilters = Boolean(search || characterFilter || tagFilter);

  const sortOptions = useMemo(
    () => [
      { value: "newest", label: "Newest" },
      { value: "oldest", label: "Oldest" },
      { value: "title", label: "Title" },
    ],
    []
  );

  return (
    <div className="flex h-full flex-col min-w-0">
      <div className="px-6 pt-6 pb-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold text-slate-100 leading-tight">Prompt Library</h1>
            <p className="text-xs text-slate-400 mt-0.5">Local</p>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
            />
            <input
              value={search}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Search scenes..."
              className="input pl-9 pr-9"
            />
            {search && (
              <button
                onClick={() => onSearch("")}
                className="icon-btn absolute right-1.5 top-1/2 -translate-y-1/2"
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <button className="btn-primary" onClick={onCreate}>
            <Plus size={16} />
            New Scene
          </button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400">Filter by tag:</span>
          <Select
            ariaLabel="Filter by character"
            value={characterFilter}
            onChange={onCharacterFilter}
            options={[
              { value: "", label: "All Characters" },
              ...allCharacters.map((c) => ({ value: c, label: c })),
            ]}
          />
          <Select
            ariaLabel="Filter by tag"
            value={tagFilter}
            onChange={onTagFilter}
            options={[
              { value: "", label: "All Tags" },
              ...allTags.map((t) => ({ value: t, label: t })),
            ]}
          />
          {hasActiveFilters && (
            <button
              className="btn-ghost text-xs"
              onClick={() => {
                onSearch("");
                onCharacterFilter("");
                onTagFilter("");
              }}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="px-6 pb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-200">
          Scenes <span className="text-slate-500 font-normal">({scenes.length})</span>
        </h2>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Sort by:</span>
          <Select
            ariaLabel="Sort"
            value={sort}
            onChange={(v) => onSort(v as SortKey)}
            options={sortOptions}
          />
          <div className="flex rounded-lg border border-white/5 overflow-hidden">
            <button
              className={cx(
                "px-2 py-2 transition",
                view === "grid" ? "bg-accent text-white" : "text-slate-400 hover:bg-white/5"
              )}
              onClick={() => onView("grid")}
              title="Grid view"
              aria-pressed={view === "grid"}
            >
              <LayoutGrid size={15} />
            </button>
            <button
              className={cx(
                "px-2 py-2 transition",
                view === "list" ? "bg-accent text-white" : "text-slate-400 hover:bg-white/5"
              )}
              onClick={() => onView("list")}
              title="List view"
              aria-pressed={view === "list"}
            >
              <List size={15} />
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-6">
        {scenes.length === 0 ? (
          <EmptyState hasFilters={hasActiveFilters} total={totalCount} onCreate={onCreate} />
        ) : view === "grid" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {scenes.map((s) => (
              <SceneCard
                key={s.id}
                scene={s}
                selected={s.id === selectedId}
                onSelect={() => onSelect(s.id)}
                onEdit={() => onEdit(s.id)}
                onDelete={() => onDelete(s.id)}
                onDuplicate={() => onDuplicate(s.id)}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {scenes.map((s) => (
              <SceneListRow
                key={s.id}
                scene={s}
                selected={s.id === selectedId}
                onSelect={() => onSelect(s.id)}
                onEdit={() => onEdit(s.id)}
                onDelete={() => onDelete(s.id)}
                onDuplicate={() => onDuplicate(s.id)}
              />
            ))}
          </div>
        )}
      </div>

      <div className="px-6 py-2 border-t border-white/5 text-xs text-slate-500">
        {totalCount} scene{totalCount === 1 ? "" : "s"} in total
      </div>
    </div>
  );
}

function EmptyState({
  hasFilters,
  total,
  onCreate,
}: {
  hasFilters: boolean;
  total: number;
  onCreate: () => void;
}) {
  if (total === 0) {
    return (
      <div className="h-full grid place-items-center py-16">
        <div className="text-center max-w-sm">
          <div className="mx-auto h-12 w-12 rounded-xl bg-accent/15 text-accent grid place-items-center">
            <Plus size={22} />
          </div>
          <h3 className="mt-4 text-base font-semibold text-slate-100">Create your first scene</h3>
          <p className="mt-1 text-sm text-slate-400">
            Scenes hold a main prompt and as many poses as you need. Everything lives in your
            browser.
          </p>
          <button className="btn-primary mt-4" onClick={onCreate}>
            <Plus size={16} />
            New Scene
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="h-full grid place-items-center py-16">
      <div className="text-center">
        <h3 className="text-base font-semibold text-slate-100">
          {hasFilters ? "No scenes match your filters" : "No scenes yet"}
        </h3>
        <p className="mt-1 text-sm text-slate-400">Try clearing your search or filters.</p>
      </div>
    </div>
  );
}
