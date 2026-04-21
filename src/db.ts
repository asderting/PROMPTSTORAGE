import { openDB, type IDBPDatabase } from "idb";
import type { Scene } from "./types";

const DB_NAME = "prompt-library";
const DB_VERSION = 1;
const SCENES_STORE = "scenes";

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(SCENES_STORE)) {
          const store = db.createObjectStore(SCENES_STORE, { keyPath: "id" });
          store.createIndex("updatedAt", "updatedAt");
          store.createIndex("createdAt", "createdAt");
        }
      },
    });
  }
  return dbPromise;
}

export async function loadScenes(): Promise<Scene[]> {
  const db = await getDB();
  const all = (await db.getAll(SCENES_STORE)) as Scene[];
  return all;
}

export async function saveScene(scene: Scene): Promise<void> {
  const db = await getDB();
  await db.put(SCENES_STORE, scene);
}

export async function saveScenes(scenes: Scene[]): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(SCENES_STORE, "readwrite");
  await Promise.all(scenes.map((s) => tx.store.put(s)));
  await tx.done;
}

export async function deleteScene(id: string): Promise<void> {
  const db = await getDB();
  await db.delete(SCENES_STORE, id);
}

export async function clearScenes(): Promise<void> {
  const db = await getDB();
  await db.clear(SCENES_STORE);
}
