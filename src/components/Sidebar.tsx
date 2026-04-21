import { Box, Layers, Search, Tag, Download, Upload, Settings, Moon, Sun } from "lucide-react";
import type { Nav } from "../types";
import { cx } from "../utils";

type Props = {
  nav: Nav;
  onNav: (n: Nav) => void;
  theme: "dark" | "light";
  onToggleTheme: () => void;
};

const items: Array<{ key: Nav; label: string; icon: React.ElementType }> = [
  { key: "scenes", label: "Scenes", icon: Layers },
  { key: "search", label: "Search", icon: Search },
  { key: "tags", label: "Tags", icon: Tag },
  { key: "imports", label: "Imports", icon: Upload },
  { key: "exports", label: "Exports", icon: Download },
  { key: "settings", label: "Settings", icon: Settings },
];

export function Sidebar({ nav, onNav, theme, onToggleTheme }: Props) {
  return (
    <aside className="shrink-0 w-[84px] h-full flex flex-col items-center border-r border-white/5 bg-ink-900/60 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-1 pt-4 pb-3">
        <div className="h-10 w-10 rounded-xl bg-accent/20 text-accent grid place-items-center border border-accent/30">
          <Box size={20} />
        </div>
      </div>
      <nav className="flex-1 flex flex-col items-stretch gap-1 px-2 w-full">
        {items.map((it) => {
          const active = nav === it.key;
          const Icon = it.icon;
          return (
            <button
              key={it.key}
              onClick={() => onNav(it.key)}
              className={cx(
                "group flex flex-col items-center gap-1 rounded-xl px-2 py-2.5 text-[11px] font-medium transition-colors",
                active
                  ? "bg-accent/15 text-accent"
                  : "text-slate-400 hover:text-slate-100 hover:bg-white/5"
              )}
              aria-current={active ? "page" : undefined}
              title={it.label}
            >
              <Icon size={18} />
              <span>{it.label}</span>
            </button>
          );
        })}
      </nav>
      <div className="pb-4 pt-2">
        <button
          onClick={onToggleTheme}
          className="flex flex-col items-center gap-1 rounded-xl px-2 py-2.5 text-[11px] font-medium text-slate-400 hover:text-slate-100 hover:bg-white/5 transition-colors"
          title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
          {theme === "dark" ? <Moon size={18} /> : <Sun size={18} />}
          <span>{theme === "dark" ? "Dark Mode" : "Light Mode"}</span>
        </button>
      </div>
    </aside>
  );
}
