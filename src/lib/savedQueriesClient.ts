import type { QueryConfig, ScriptType } from "./queryGenerator";

export interface SavedQueryItem {
  id: string;
  name: string;
  tableName: string;
  scriptType: ScriptType;
  config: QueryConfig;
  createdAt: string;
}

export type StorageBackend = "d1" | "local";

const LOCAL_STORAGE_KEY = "sn_queryflow_saved_queries_v1";

function isNextDevServer(): boolean {
  if (typeof window === "undefined") return false;
  const { hostname, port } = window.location;
  return (
    (hostname === "localhost" || hostname === "127.0.0.1") && port === "3000"
  );
}

function readLocalQueries(): SavedQueryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalQueries(items: SavedQueryItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchSavedQueries(): Promise<{
  items: SavedQueryItem[];
  backend: StorageBackend;
}> {
      if (!isNextDevServer()) {
        try {
          const res = await fetch("/api/queries", { method: "GET" });
          if (res.ok) {
            const data = (await res.json()) as { items?: SavedQueryItem[] };
            return { items: data.items ?? [], backend: "d1" };
          }
        } catch {
          // Fall back to localStorage when running without Cloudflare Pages Functions
        }
      }

      return { items: readLocalQueries(), backend: "local" };
    }

    export async function createSavedQuery(
      name: string,
      config: QueryConfig
    ): Promise<{ item: SavedQueryItem; backend: StorageBackend }> {
          if (!isNextDevServer()) {
            try {
              const res = await fetch("/api/queries", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, config }),
              });
              if (res.ok) {
                const data = (await res.json()) as { item: SavedQueryItem };
                return { item: data.item, backend: "d1" };
              }
            } catch {
              // Fall back to localStorage
            }
          }

          const item: SavedQueryItem = {
            id:
              typeof crypto !== "undefined" && "randomUUID" in crypto
                ? crypto.randomUUID()
                : `local-${Date.now()}`,
            name,
            tableName: config.tableName || "incident",
            scriptType: config.scriptType,
            config,
            createdAt: new Date().toISOString(),
          };

          const existing = readLocalQueries();
          writeLocalQueries([item, ...existing].slice(0, 50));
          return { item, backend: "local" };
        }

        export async function removeSavedQuery(id: string): Promise<StorageBackend> {
              if (!isNextDevServer()) {
                try {
                  const res = await fetch(`/api/queries/${encodeURIComponent(id)}`, {
                    method: "DELETE",
                  });
                  if (res.ok) {
                    return "d1";
                  }
                } catch {
                  // Fall back to localStorage
                }
              }

              const existing = readLocalQueries().filter((q) => q.id !== id);
              writeLocalQueries(existing);
              return "local";
            }
