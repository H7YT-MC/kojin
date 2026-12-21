// Cloudflare Pages Function: Steal an Egg public server list proxy.
// Direct browser fetch to games.roblox.com is blocked by CORS,
// so the page calls /api/servers and this function fetches Roblox server-side.
const PLACE_ID = "107778070777162"; // Steal an Egg

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const cursor = url.searchParams.get("cursor") || "";

  if (cursor.length > 2000) {
    return json({ error: "cursor が長すぎるよ" }, 400);
  }

  const api = new URL(
    `https://games.roblox.com/v1/games/${PLACE_ID}/servers/Public`
  );
  api.searchParams.set("sortOrder", "Asc"); // fewest players first
  api.searchParams.set("limit", "100");
  if (cursor) api.searchParams.set("cursor", cursor);

  // Roblox rate-limits this API hard, so cache each page briefly at the edge.
  const cache = caches.default;
  const cacheKey = new Request(api.toString());
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  let res;
  try {
    res = await fetch(api.toString(), {
      headers: { accept: "application/json" },
    });
  } catch {
    return json({ error: "Roblox APIに届かなかった。少し待って再試行して" }, 502);
  }

  if (res.status === 429) {
    return json(
      { error: "Roblox APIの制限に当たった。1分くらい待ってね" },
      429
    );
  }
  if (!res.ok) {
    return json({ error: `Roblox APIエラー (${res.status})` }, 502);
  }

  const data = await res.json();
  const out = json(
    {
      data: (data.data || []).map((s) => ({
        id: s.id,
        playing: s.playing,
        maxPlayers: s.maxPlayers,
        ping: s.ping,
        fps: s.fps,
      })),
      nextPageCursor: data.nextPageCursor || null,
    },
    200,
    { "cache-control": "public, max-age=20" }
  );
  context.waitUntil(cache.put(cacheKey, out.clone()));
  return out;
}

function json(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...extraHeaders },
  });
}
