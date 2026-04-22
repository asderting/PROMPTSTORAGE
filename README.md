# Prompt Library

A polished, local-first web app to organize AI image prompts and copy them into
other tools in one click. Everything lives in your browser — no accounts, no
backend.

## Features

- **Scenes** — each scene has a Main Prompt (Subject / Clothing / Lighting), an
  optional preview image, tags, and its own list of poses.
- **Poses** — each pose is stored as its own full prompt string. Scenes don't
  share poses.
- **One-click copy**
  - Copy the **Main Prompt** of any scene.
  - Every pose has **two** copy buttons:
    - **Title** copies the pose title (use it as an img-to-video prompt).
    - **Pose** copies the pose prompt body as-is (no `Poses:` prefix — raw text).
  - No auto-combining, no builders — just fast storage and fast copy buttons.
- **Bulk Import poses** — paste a block of poses and the app parses them into
  individual entries. Accepted header formats include `Pose 1 — title`,
  `Pose 1 - title`, `Pose 1: title`, `Scene 1 — title`, and `1. title`. An
  optional literal `text` separator line is ignored. Example:
  ```
  Pose 1 — she walks on the side of the road
  text
  woman 1 walking on the side of the road
  Pose 2 — she sits on the curb
  text
  woman 1 sitting on the curb, the side of the road
  ```
- **Grid & list views**, with search, character filter, tag filter, and sort
  (Newest / Oldest / Title).
- **Scene detail pane** with large prompt display and visible copy buttons.
- **Add / edit / delete / duplicate** scenes and poses. Drag poses to reorder.
- **Image upload** with drag-and-drop for scene previews (PNG/JPG/WEBP, up to
  4 MB).
- **Tags** — character tag (first-class) plus free-form tags. Add/remove from
  the detail pane.
- **Export / Import JSON** — per-scene or all-data export; import merges by id.
- **Dark / light mode** toggle in the sidebar.
- **Stub AI "Generate pose variations"** — instantly appends a few variant
  poses based on the selected one (no external API needed).
- **Fully offline** — data is persisted in IndexedDB and survives refresh.

## Prompt structure

The app stores the structured parts and assembles the strings on copy:

```
Subject: <character description>
Clothing: <outfit description>
Lighting: <scene lighting>
```

Each pose stores both a **title** (copyable as an img-to-video prompt) and a
**prompt body** (copyable as the pose text). Nothing is prefixed on copy.

## Run locally

Requirements: **Node 18+** and **npm**.

```bash
npm install
npm run dev
```

Then open the URL shown (default `http://localhost:5173`).

On first run, the app seeds a few example scenes so you can see the UI
populated. Delete them whenever you like from the per-scene menu, or wipe
everything from **Settings → Danger Zone → Delete all local data**.

### Production build

```bash
npm run build       # type-check + build to ./dist
npm run preview     # serve the built bundle locally
```

The `dist/` folder is a fully static site — host it anywhere (or just open it
from disk with a static server).

## Data storage

- Scenes are stored in the browser's **IndexedDB** (`prompt-library` database).
- Preview images are stored as data URLs inside the scene record.
- Data persists across browser sessions and survives refresh.
- UI preferences (theme, sort, view) live in `localStorage`.

### Export / import format

```json
{
  "version": 1,
  "exportedAt": "2025-01-01T12:00:00.000Z",
  "scenes": [ /* Scene[] */ ]
}
```

Import **merges by scene id**: existing ids are replaced, new ids are appended.

## Tech stack

- **React 18** + **TypeScript** + **Vite**
- **Tailwind CSS** for styling
- **IndexedDB** via `idb`
- **lucide-react** icons
- No state-management library — just React hooks

## Keyboard shortcuts

- `Esc` closes any dialog.

## Project structure

```
src/
  App.tsx                    # App shell + state + all wiring
  db.ts                      # IndexedDB access
  types.ts                   # Scene / Pose / ExportBundle types
  utils.ts                   # prompt assembly, copy, file helpers
  sampleData.ts              # seed data on first run
  components/
    Sidebar.tsx
    ScenesList.tsx           # search, filter, sort, grid/list
    SceneCard.tsx
    SceneListRow.tsx
    SceneDetail.tsx          # main prompt + poses + copy buttons
    SceneFormModal.tsx       # create/edit scene
    PoseFormModal.tsx        # create/edit pose
    ImageDropZone.tsx        # drag & drop image upload
    ConfirmModal.tsx
    Modal.tsx
    Select.tsx
    SettingsPanel.tsx        # export / import / wipe
    Toast.tsx                # copy-feedback toasts
```
