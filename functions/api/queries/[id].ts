import type { PagesContext } from "../../types";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
}

export async function onRequestDelete(context: PagesContext): Promise<Response> {
  const db = context.env.DB;
  if (!db) {
    return jsonResponse({ error: "D1 database binding (DB) not configured." }, 503);
  }

  const id = context.params.id?.trim();
  if (!id) {
    return jsonResponse({ error: "Query id is required." }, 400);
  }

  try {
    await db.prepare("DELETE FROM saved_queries WHERE id = ?").bind(id).run();
    return jsonResponse({ deleted: true, id, backend: "d1" });
  } catch (err) {
    return jsonResponse(
      { error: "Failed to delete query from D1.", detail: String(err) },
      500
    );
  }
}
