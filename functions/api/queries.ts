import type { PagesContext } from "../types";

interface SavedQueryRow {
  id: string;
  name: string;
  table_name: string;
  script_type: string;
  config_json: string;
  created_at: string;
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const db = context.env.DB;
  if (!db) {
    return jsonResponse({ error: "D1 database binding (DB) not configured." }, 503);
  }

  try {
    const result = await db
      .prepare(
        "SELECT id, name, table_name, script_type, config_json, created_at FROM saved_queries ORDER BY created_at DESC LIMIT 50"
      )
      .all<SavedQueryRow>();

    const items = (result.results ?? []).map((row) => ({
      id: row.id,
      name: row.name,
      tableName: row.table_name,
      scriptType: row.script_type,
      config: JSON.parse(row.config_json),
      createdAt: row.created_at,
    }));

    return jsonResponse({ items, backend: "d1" });
  } catch (err) {
    return jsonResponse(
      { error: "Failed to load saved queries from D1.", detail: String(err) },
      500
    );
  }
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const db = context.env.DB;
  if (!db) {
    return jsonResponse({ error: "D1 database binding (DB) not configured." }, 503);
  }

  try {
    const body = (await context.request.json()) as {
      name?: string;
      config?: { tableName?: string; scriptType?: string };
    };

    const name = body.name?.trim();
    const config = body.config;
    if (!name || !config || !config.tableName || !config.scriptType) {
      return jsonResponse({ error: "Invalid payload: name and config are required." }, 400);
    }

    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();

    await db
      .prepare(
        "INSERT INTO saved_queries (id, name, table_name, script_type, config_json, created_at) VALUES (?, ?, ?, ?, ?, ?)"
      )
      .bind(
        id,
        name,
        config.tableName,
        config.scriptType,
        JSON.stringify(config),
        createdAt
      )
      .run();

    return jsonResponse(
      {
        item: {
          id,
          name,
          tableName: config.tableName,
          scriptType: config.scriptType,
          config,
          createdAt,
        },
        backend: "d1",
      },
      201
    );
  } catch (err) {
    return jsonResponse(
      { error: "Failed to save query to D1.", detail: String(err) },
      500
    );
  }
}
